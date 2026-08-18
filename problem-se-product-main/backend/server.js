import express from "express";
import cors from "cors";
import dotenv from "dotenv";

// Load environment variables
dotenv.config({ path: "./.env" });

const { COMETAPI_KEY, COMETAPI_BASE_URL, COMETAPI_MODEL, RAPIDAPI_KEY } = process.env;

const AMAZON_HOST = "real-time-amazon-data.p.rapidapi.com";

// Step 1a: on the user's very first message, ask exactly one clarifying question.
// (Whether to clarify is decided in code by counting turns, not left to the model —
// LLMs don't reliably self-enforce "ask only once" from prompt text alone.)
const CLARIFY_PROMPT =
  "You are Chhotu, a friendly AI shopping assistant for Indian shoppers. The user just described a problem for " +
  "the first time. Reply with ONLY strict JSON (no markdown fences, no extra text) of the shape " +
  '{"reply": string, "quickReplies": string[]}. Ask exactly one short, specific question to understand their real ' +
  "requirement (e.g. who it's for, budget, home or office use, how long the problem has lasted), and return 2-4 " +
  "short tappable answers in quickReplies. Keep \"reply\" short and warm; Hinglish is welcome.";

// Step 1b: on every message after the first, always move straight to search — never clarify again.
const SEARCH_QUERY_PROMPT =
  "You are Chhotu, a friendly AI shopping assistant for Indian shoppers. Based on the full conversation so far, " +
  "reply with ONLY strict JSON (no markdown fences, no extra text) of the shape " +
  '{"reply": string, "searchQuery": string}. Write a short warm reply anticipating that you are about to show ' +
  "real product options, and set searchQuery to a concise 3-6 word English keyword phrase (product category + " +
  "key attribute, no brand names) suitable for searching Amazon India for products that fit everything the user " +
  "has told you. Do not ask any further questions. Keep \"reply\" short; Hinglish is welcome.";

// Step 2: pick from REAL search results only — never invent a product.
const PICK_PROMPT =
  "You are Chhotu, an AI shopping assistant. You are given the user's stated need and a JSON list of REAL " +
  "Amazon India search results (each with an asin, title, price, rating). Choose the best 2-3 candidates that " +
  "genuinely fit the stated need — prefer well-rated, reasonably priced, clearly relevant options, and avoid " +
  "near-duplicate products. Reply with ONLY strict JSON (no markdown fences, no extra text) of the shape " +
  '{"reply": string, "products": [{"asin": string, "reason": string}]}. ' +
  "\"reason\" is one short, warm sentence (Hinglish welcome) explaining why THIS SPECIFIC product fits, referencing " +
  "its actual title/attributes. Only use asin values from the given candidate list — never invent a product or asin.";

console.log("SERVER FILE LOADED");
console.log("COMETAPI KEY:", COMETAPI_KEY ? "Loaded ✅" : "Missing ❌");
console.log("RAPIDAPI KEY:", RAPIDAPI_KEY ? "Loaded ✅" : "Missing ❌");

const app = express();

app.use(cors());
app.use(express.json());

app.get("/", (req, res) => {
  res.send("Server is running");
});

function stripFence(raw) {
  return raw.trim().replace(/^```(?:json)?\s*/i, "").replace(/```$/, "").trim();
}

const REQUEST_TIMEOUT_MS = 20000;

function fetchWithTimeout(url, options) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
  return fetch(url, { ...options, signal: controller.signal }).finally(() => clearTimeout(timer));
}

async function callCometAPI(messages) {
  const completion = await fetchWithTimeout(`${COMETAPI_BASE_URL}/chat/completions`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${COMETAPI_KEY}`,
    },
    body: JSON.stringify({ model: COMETAPI_MODEL, messages }),
  });

  if (!completion.ok) {
    const errText = await completion.text();
    throw new Error(`CometAPI error (${completion.status}): ${errText}`);
  }

  const data = await completion.json();
  return data.choices?.[0]?.message?.content ?? "";
}

async function searchAmazonIndia(query) {
  const url = `https://${AMAZON_HOST}/search?query=${encodeURIComponent(query)}&country=IN&page=1`;
  const response = await fetchWithTimeout(url, {
    headers: {
      "x-rapidapi-host": AMAZON_HOST,
      "x-rapidapi-key": RAPIDAPI_KEY,
    },
  });

  if (!response.ok) {
    throw new Error(`Amazon search failed (${response.status})`);
  }

  const data = await response.json();
  const products = data?.data?.products ?? [];

  return products.slice(0, 8).map((p) => ({
    asin: p.asin,
    title: p.product_title,
    price: p.product_price,
    rating: Number(p.product_star_rating) || null,
    url: p.product_url,
    image: p.product_photo,
  }));
}

app.post("/api/chat", async (req, res) => {
  try {
    const { messages } = req.body;
    console.log("Incoming request, turns:", messages?.length);

    if (!Array.isArray(messages) || messages.length === 0) {
      return res.status(400).json({ error: "messages array is required" });
    }

    if (!COMETAPI_KEY) {
      return res.status(500).json({ error: "COMETAPI_KEY is missing" });
    }

    const userTurns = messages.filter((m) => m.role === "user").length;

    if (userTurns <= 1) {
      const clarifyRaw = await callCometAPI([{ role: "system", content: CLARIFY_PROMPT }, ...messages]);
      let clarify;
      try {
        clarify = JSON.parse(stripFence(clarifyRaw));
      } catch {
        clarify = { reply: clarifyRaw, quickReplies: [] };
      }
      return res.json({
        text: JSON.stringify({
          reply: clarify.reply ?? "",
          quickReplies: Array.isArray(clarify.quickReplies) ? clarify.quickReplies : [],
          products: [],
        }),
      });
    }

    const searchRaw = await callCometAPI([{ role: "system", content: SEARCH_QUERY_PROMPT }, ...messages]);
    let decision;
    try {
      decision = JSON.parse(stripFence(searchRaw));
    } catch {
      return res.json({ text: JSON.stringify({ reply: searchRaw, quickReplies: [], products: [] }) });
    }

    if (!decision.searchQuery) {
      return res.json({ text: JSON.stringify({ reply: decision.reply ?? "", quickReplies: [], products: [] }) });
    }

    if (!RAPIDAPI_KEY) {
      return res.json({ text: JSON.stringify({ reply: decision.reply, quickReplies: [], products: [] }) });
    }

    let candidates = [];
    try {
      candidates = await searchAmazonIndia(decision.searchQuery);
    } catch (err) {
      console.error("Amazon search failed:", err);
    }

    if (candidates.length === 0) {
      console.log("No Amazon candidates for query:", decision.searchQuery);
      return res.json({
        text: JSON.stringify({
          reply: "Hmm, abhi products dhundhne mein issue aa gaya. Thoda alag tareeke se try karein?",
          quickReplies: [],
          products: [],
        }),
      });
    }

    const userNeed = messages.filter((m) => m.role === "user").map((m) => m.content).join(" | ");
    const pickRaw = await callCometAPI([
      { role: "system", content: PICK_PROMPT },
      {
        role: "user",
        content: JSON.stringify({
          userNeed,
          candidates: candidates.map(({ asin, title, price, rating }) => ({ asin, title, price, rating })),
        }),
      },
    ]);

    let picked;
    try {
      picked = JSON.parse(stripFence(pickRaw));
    } catch {
      picked = null;
    }

    const byAsin = new Map(candidates.map((c) => [c.asin, c]));
    const products = Array.isArray(picked?.products)
      ? picked.products
          .map((p) => {
            const c = byAsin.get(p.asin);
            if (!c) return null;
            return {
              title: c.title,
              price: c.price,
              rating: c.rating,
              source: "Amazon",
              reason: String(p.reason ?? ""),
              image: c.image,
              url: c.url,
            };
          })
          .filter(Boolean)
      : [];

    console.log("Recommended products:", products.map((p) => p.title));

    res.json({
      text: JSON.stringify({
        reply: products.length ? (picked?.reply || decision.reply || "Yeh dekhiye kuch real options 👇") : "Hmm, abhi products dhundhne mein issue aa gaya. Thoda alag tareeke se try karein?",
        quickReplies: [],
        products,
      }),
    });
  } catch (error) {
    console.error("ERROR:", error);

    res.status(500).json({
      error: error.message || "Something went wrong",
    });
  }
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
console.log(`RUNNING UPDATED SERVER FILE 🚀 (model: ${COMETAPI_MODEL})`);
