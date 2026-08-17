import express from "express";
import cors from "cors";
import dotenv from "dotenv";

// Load environment variables
dotenv.config({ path: "./.env" });

const { COMETAPI_KEY, COMETAPI_BASE_URL, COMETAPI_MODEL } = process.env;

console.log("SERVER FILE LOADED");
console.log("COMETAPI KEY:", COMETAPI_KEY ? "Loaded ✅" : "Missing ❌");

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Health check route
app.get("/", (req, res) => {
  res.send("Server is running");
});

// Chat route
app.post("/api/chat", async (req, res) => {
  console.log("Incoming request:", req.body);

  try {
    const { message } = req.body;

    if (!message) {
      return res.status(400).json({
        error: "Message is required",
      });
    }

    if (!COMETAPI_KEY) {
      return res.status(500).json({ error: "COMETAPI_KEY is missing" });
    }

    const completion = await fetch(`${COMETAPI_BASE_URL}/chat/completions`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${COMETAPI_KEY}`,
      },
      body: JSON.stringify({
        model: COMETAPI_MODEL,
        messages: [
          {
            role: "system",
            content:
              "You are Chhotu, a friendly AI shopping assistant for Indian shoppers. " +
              "Given the user's problem, reply with ONLY strict JSON (no markdown fences, no extra text) " +
              'of the shape {"reply": string, "products": [{"title": string, "price": string, "rating": number, "source": string, "reason": string}]}. ' +
              "Keep \"reply\" short and warm (Hinglish is welcome). Suggest 2-3 realistic products available in India, " +
              "with price formatted like \"₹1,299\".",
          },
          { role: "user", content: message },
        ],
      }),
    });

    if (!completion.ok) {
      const errText = await completion.text();
      throw new Error(`CometAPI error (${completion.status}): ${errText}`);
    }

    const data = await completion.json();
    const text = data.choices?.[0]?.message?.content ?? "";

    console.log("AI Response:", text);

    res.json({ text });
  } catch (error) {
    console.error("ERROR:", error);

    res.status(500).json({
      error: error.message || "Something went wrong",
    });
  }
});

// Start server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
console.log(`RUNNING UPDATED SERVER FILE 🚀 (model: ${COMETAPI_MODEL})`);
