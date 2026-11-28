import express from "express";
import rateLimit from "express-rate-limit";

const E = process.env;
const P = (E.PROVIDER || "gemini").toLowerCase();       // gemini | groq | openrouter | mistral | anthropic
const KEY = E.API_KEY || E.ANTHROPIC_API_KEY;
const BASES = {groq: "https://api.groq.com/openai/v1", openrouter: "https://openrouter.ai/api/v1", mistral: "https://api.mistral.ai/v1"};
const DEFAULTS = {groq: "openai/gpt-oss-120b", openrouter: "openrouter/free", anthropic: "claude-sonnet-5-5"};
const MODEL = E.MODEL || DEFAULTS[P];                   // gemini dan mistral: isi MODEL sendiri (salin ID dari konsol)
const DAILY = Number(E.DAILY || 40);                    // batas pesan per IP per hari
const used = new Map();

async function ask(prompt) {
  if (!KEY) throw new Error("API_KEY belum diisi");
  if (!MODEL) throw new Error("MODEL belum diisi");
  let r, j;
  if (P === "gemini") {
    r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent`, {
      method: "POST", headers: {"content-type": "application/json", "x-goog-api-key": KEY},
      body: JSON.stringify({contents: [{parts: [{text: prompt}]}], generationConfig: {maxOutputTokens: 4000}})});
    j = await r.json();
    if (!r.ok) throw new Error(j.error?.message || "Gemini error");
    return (j.candidates?.[0]?.content?.parts || []).map(p => p.text || "").join("");
  }
  if (P === "anthropic") {
    r = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST", headers: {"content-type": "application/json", "x-api-key": KEY, "anthropic-version": "2023-06-01"},
      body: JSON.stringify({model: MODEL, max_tokens: 3500, messages: [{role: "user", content: prompt}]})});
    j = await r.json();
    if (!r.ok) throw new Error(j.error?.message || "Anthropic error");
    return (j.content || []).map(c => c.text || "").join("");
  }
  if (!BASES[P]) throw new Error("PROVIDER tidak dikenal");
  r = await fetch(BASES[P] + "/chat/completions", {
    method: "POST", headers: {"content-type": "application/json", authorization: "Bearer " + KEY},
    body: JSON.stringify({model: MODEL, max_tokens: 4000, messages: [{role: "user", content: prompt}]})});
  j = await r.json();
  if (!r.ok) throw new Error(j.error?.message || "Provider error");
  return j.choices?.[0]?.message?.content || "";
}

const app = express();
app.set("trust proxy", 1);
app.use(express.json({limit: "200kb"}));
app.use((q, s, n) => {
  s.set("Access-Control-Allow-Origin", E.ALLOW_ORIGIN || "*");
  s.set("Access-Control-Allow-Headers", "content-type");
  s.set("Access-Control-Allow-Methods", "POST,OPTIONS");
  if (q.method === "OPTIONS") return s.sendStatus(204);
  n();
});
app.use("/api/", rateLimit({windowMs: 60000, limit: Number(E.RPM || 6)}));
app.post("/api/chat", async (req, res) => {
  const prompt = String(req.body.prompt || "").slice(0, 16000);
  if (!prompt) return res.status(400).json({error: "Pesan kosong"});
  const day = new Date().toISOString().slice(0, 10), u = used.get(req.ip);
  const n = u && u.day === day ? u.n : 0;
  if (n >= DAILY) return res.status(429).json({error: "Batas harian tercapai"});
  used.set(req.ip, {day, n: n + 1});
  try { res.json({text: await ask(prompt)}); }
  catch (e) { console.error(e.message); res.status(502).json({error: "Layanan AI sedang sibuk atau kuota habis"}); }
});
app.use(express.static("public"));
app.listen(E.PORT || 3000, () => console.log("Nakano AI berjalan, provider:", P, "model:", MODEL));
