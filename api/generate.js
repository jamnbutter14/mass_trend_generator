// Vercel serverless function: keeps your API key on the server.
export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).json({ error: "POST only" });

  const need = process.env.ACCESS_CODE;
  if (need && req.headers["x-access-code"] !== need)
    return res.status(401).json({ error: "Wrong access code" });

  const prompt = req.body && req.body.prompt;
  if (!prompt || typeof prompt !== "string" || prompt.length > 8000)
    return res.status(400).json({ error: "Bad prompt" });

  const provider = (process.env.PROVIDER || "gemini").toLowerCase();
  try {
    let text = "";
    if (provider === "gemini") {
      const model = process.env.MODEL || "gemini-2.5-flash";
      const r = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json", "x-goog-api-key": process.env.GEMINI_API_KEY },
          body: JSON.stringify({
            contents: [{ parts: [{ text: prompt }] }],
            generationConfig: { temperature: 1, maxOutputTokens: 8192 },
          }),
        }
      );
      const j = await r.json();
      if (!r.ok) throw new Error(j.error?.message || "Gemini error");
      text = (j.candidates?.[0]?.content?.parts || []).map((p) => p.text || "").join("");
    } else if (provider === "openai") {
      const r = await fetch("https://api.openai.com/v1/chat/completions", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${process.env.OPENAI_API_KEY}` },
        body: JSON.stringify({
          model: process.env.MODEL || "gpt-4o-mini",
          temperature: 1,
          messages: [{ role: "user", content: prompt }],
        }),
      });
      const j = await r.json();
      if (!r.ok) throw new Error(j.error?.message || "OpenAI error");
      text = j.choices?.[0]?.message?.content || "";
    } else if (provider === "anthropic") {
      const r = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-api-key": process.env.ANTHROPIC_API_KEY,
          "anthropic-version": "2023-06-01",
        },
        body: JSON.stringify({
          model: process.env.MODEL || "claude-haiku-5-5",
          max_tokens: 8000,
          messages: [{ role: "user", content: prompt }],
        }),
      });
      const j = await r.json();
      if (!r.ok) throw new Error(j.error?.message || "Anthropic error");
      text = (j.content || []).map((c) => c.text || "").join("");
    } else {
      throw new Error("Unknown PROVIDER");
    }
    return res.status(200).json({ text });
  } catch (e) {
    return res.status(500).json({ error: e.message || "Generation failed" });
  }
}
