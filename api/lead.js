// POST /api/lead  - lead or appointment request submitted from the chat's inline forms.
import { normalizeLead, deliverLead } from "./_lib/deliver.js";

export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).json({ ok: false, error: "method_not_allowed" });
  const body = typeof req.body === "string" ? safeJson(req.body) : req.body || {};
  if (body.website) return res.status(200).json({ ok: true, ref: "FB-0" }); // honeypot: bots fill hidden field
  const { lead, errors } = normalizeLead(body, body.kind);
  if (errors.length) return res.status(400).json({ ok: false, errors });
  const result = await deliverLead(lead);
  return res.status(result.ok ? 200 : 503).json(result);
}

function safeJson(s) { try { return JSON.parse(s); } catch { return {}; } }
