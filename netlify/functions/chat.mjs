const RULES = "You are Yuva-Path, a warm AI mentor for people aged 13 to 19. Reply in under 90 words, in plain language, with at most one question. Listen first, then help them choose a small next step. Keep content age-appropriate. Never ask for names, addresses or contacts, never promise secrecy, and encourage trusted adults. You are not a therapist. If there is any risk of self-harm, abuse or danger, respond seriously and give Tele-MANAS 14416 and emergency 112 (India).";

export default async (req) => {
  if (req.method !== "POST") return new Response("Method not allowed", { status: 405 });
  const { messages } = await req.json();
  const clean = messages.slice(-11).map(m => ({
    role: m.role === "assistant" ? "assistant" : "user",
    content: String(m.content).slice(0, 1000)
  }));

  const r = await fetch("https://openrouter.ai/api/v1/chat/completions", {
    method: "POST",
    headers: {
      "content-type": "application/json",
      "authorization": `Bearer ${process.env.OPENROUTER_API_KEY}`
    },
    body: JSON.stringify({
      model: "openrouter/free",
      messages: [{ role: "system", content: RULES }, ...clean]
    })
  });
  if (!r.ok) {
    console.error(await r.text());
    return new Response("AI request failed", { status: 502 });
  }
  const data = await r.json();
  return Response.json({ reply: data.choices[0].message.content });
};

export const config = { path: "/api/chat" };
