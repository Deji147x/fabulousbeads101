// POST /api/chat  - live sales assistant powered by Claude.
// Needs ANTHROPIC_API_KEY in Vercel environment variables. Optional: CLAUDE_MODEL.
import Anthropic from "@anthropic-ai/sdk";
import { runAssistant } from "./_lib/assistant.js";

let client;
const hits = new Map(); // best-effort per-instance rate limit

export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).json({ error: "method_not_allowed" });
  if (!process.env.ANTHROPIC_API_KEY) return res.status(503).json({ error: "assistant_not_configured" });

  const ip = String(req.headers["x-forwarded-for"] || "").split(",")[0] || "anon";
  const now = Date.now();
  const recent = (hits.get(ip) || []).filter((t) => now - t < 60_000);
  if (recent.length >= 20) return res.status(429).json({ error: "slow_down" });
  hits.set(ip, [...recent, now]);

  const body = typeof req.body === "string" ? safeJson(req.body) : req.body || {};
  client ||= new Anthropic();
  try {
    const out = await runAssistant({ client, history: body.messages, ctx: body.context || {} });
    if (out.error) return res.status(400).json(out);
    return res.status(200).json(out);
  } catch (err) {
    if (err instanceof Anthropic.RateLimitError) return res.status(429).json({ error: "busy" });
    if (err instanceof Anthropic.APIError) {
      console.error("anthropic error", err.status, err.message);
      return res.status(502).json({ error: "assistant_unavailable" });
    }
    console.error(err);
    return res.status(500).json({ error: "server_error" });
  }
}

function safeJson(s) { try { return JSON.parse(s); } catch { return {}; } }
