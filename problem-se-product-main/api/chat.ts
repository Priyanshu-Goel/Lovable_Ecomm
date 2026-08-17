export default async function handler(req: any, res: any) {
  try {
    const { message } = req.body;

    if (!message) {
      return res.status(400).json({ error: "Message is required" });
    }

    const { COMETAPI_KEY, COMETAPI_BASE_URL, COMETAPI_MODEL } = process.env;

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

    return res.status(200).json({ text });
  } catch (error: any) {
    console.error("SERVER ERROR:", error);

    return res.status(500).json({
      error: error.message || "Unknown error",
    });
  }
}
