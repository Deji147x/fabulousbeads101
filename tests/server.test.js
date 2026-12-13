import { test } from "node:test";
import assert from "node:assert/strict";
import { runAssistant, buildMessages, TOOLS, SYSTEM } from "../api/_lib/assistant.js";
import { normalizeLead, deliverLead } from "../api/_lib/deliver.js";
import KB from "../js/kb.js";

function fakeClient(responses) {
  const calls = [];
  const create = async (p) => { calls.push(structuredClone(p)); return responses.shift(); };
  return { calls, messages: { create }, beta: { messages: { create } } };
}

test("knowledge base covers all 24 products with questions", () => {
  assert.equal(KB.products.length, 24);
  for (const p of KB.products) { assert.ok(p.name && p.price && p.image && p.questions.length, p.slug); }
  for (const p of KB.products) assert.ok(SYSTEM.includes(p.name), "catalog in prompt: " + p.name);
});

test("tools are strict with every property required", () => {
  for (const t of TOOLS) {
    assert.equal(t.strict, true);
    assert.deepEqual(new Set(t.input_schema.required), new Set(Object.keys(t.input_schema.properties)));
    assert.equal(t.input_schema.additionalProperties, false);
  }
});

test("page context goes into the last user turn, not the system prompt", () => {
  const m = buildMessages([{ role: "assistant", text: "hi" }, { role: "user", text: "How much is the tumbler?" }],
    { viewing: "mug-good-day-coffee-wine", today: "2026-12-13" });
  assert.equal(m[0].role, "user");
  assert.match(m[0].content[0].text, /Page context/);
  assert.match(m[0].content[0].text, /Visitor is viewing/);
  assert.equal(buildMessages([{ role: "assistant", text: "hi" }], {}), null);
});

test("plain reply, request shape", async () => {
  const c = fakeClient([{ stop_reason: "end_turn", content: [{ type: "text", text: "It's $25!" }] }]);
  const r = await runAssistant({ client: c, history: [{ role: "user", text: "price?" }], ctx: {} });
  assert.equal(r.reply, "It's $25!");
  const p = c.calls[0];
  assert.equal(p.model, "claude-opus-5-5");
  assert.equal(p.output_config.effort, "low");
  assert.equal(p.thinking, undefined);
  assert.equal(p.tool_choice, undefined);
  assert.equal(p.fallbacks, "default");
});

test("tool loop saves an appointment and returns a reference", async () => {
  const c = fakeClient([
    { stop_reason: "tool_use", content: [{ type: "tool_use", id: "t1", name: "request_appointment", input: {
      name: "Ana", phone: "(410) 555-0101", email: null, appointment_type: "craft_party_planning",
      preferred_date: "2027-01-09", preferred_time: "afternoon", notes: "12 kids", follow_up_consent: true } }] },
    { stop_reason: "end_turn", content: [{ type: "text", text: "Booked! Christina will confirm." }] },
  ]);
  const delivered = [];
  const r = await runAssistant({ client: c, history: [{ role: "user", text: "book a party" }], ctx: { page: "/" },
    deliver: async (l) => { delivered.push(l); return { ok: true, ref: "FB-TEST01" }; } });
  assert.equal(r.reply, "Booked! Christina will confirm.");
  assert.equal(delivered[0].kind, "appointment");
  assert.equal(r.captured[0].ref, "FB-TEST01");
  assert.equal(r.captured[0].phone, "(410) 555-0101"); // widget reuses it so forms don't ask again
  const toolResult = c.calls[1].messages.at(-1).content[0];
  assert.equal(toolResult.type, "tool_result");
  assert.match(toolResult.content, /FB-TEST01/);
});

test("invalid tool input comes back as an error for the model to fix", async () => {
  const c = fakeClient([
    { stop_reason: "tool_use", content: [{ type: "tool_use", id: "t1", name: "save_lead", input: { name: "Bo", phone: null, email: null } }] },
    { stop_reason: "end_turn", content: [{ type: "text", text: "What's the best number to reach you?" }] },
  ]);
  const r = await runAssistant({ client: c, history: [{ role: "user", text: "I'm Bo" }], deliver: async () => assert.fail("should not deliver") });
  assert.match(c.calls[1].messages.at(-1).content[0].content, /phone_or_email/);
  assert.equal(r.captured.length, 0);
});

test("refusal falls back to contact info", async () => {
  const c = fakeClient([{ stop_reason: "refusal", content: [] }]);
  const r = await runAssistant({ client: c, history: [{ role: "user", text: "x" }] });
  assert.match(r.reply, /443-273-6694/);
});

test("normalizeLead validates", () => {
  assert.deepEqual(normalizeLead({ name: "A", email: "a@b.co" }).errors, []);
  assert.ok(normalizeLead({ name: "A", phone: "12" }).errors.includes("phone"));
  assert.ok(normalizeLead({ name: "A", email: "a@b.co" }, "appointment").errors.includes("appointment_details"));
});

test("deliverLead posts to webhook and Resend", async () => {
  const sent = [];
  const f = async (url, opts) => { sent.push({ url, body: JSON.parse(opts.body), auth: opts.headers.authorization }); return { ok: true, status: 200 }; };
  const { lead } = normalizeLead({ name: "Cy", email: "cy@x.org", product_interest: "Hat" });
  const r = await deliverLead(lead, { LEAD_WEBHOOK_URL: "https://hook.test/x", RESEND_API_KEY: "test", LEAD_EMAIL_TO: "a@b.co" }, f);
  assert.equal(r.ok, true);
  assert.deepEqual(r.delivered, ["webhook", "email"]);
  assert.match(r.ref, /^FB-[A-Z0-9]{6}$/);
  assert.match(sent[1].body.subject, /New lead: Cy/);
  const none = await deliverLead(normalizeLead({ name: "Cy", email: "cy@x.org" }).lead, {}, f);
  assert.equal(none.ok, false);
});

test("HTTP handlers", async () => {
  const mkRes = () => { const r = { headers: {}, status(c) { r.code = c; return r; }, json(b) { r.body = b; return r; }, setHeader(k, v) { r.headers[k] = v; } }; return r; };
  const { default: lead } = await import("../api/lead.js");
  let res = mkRes(); await lead({ method: "GET", headers: {} }, res); assert.equal(res.code, 405);
  res = mkRes(); await lead({ method: "POST", headers: {}, body: { kind: "lead", name: "" } }, res); assert.equal(res.code, 400);
  res = mkRes(); await lead({ method: "POST", headers: {}, body: { name: "Bot", email: "a@b.co", website: "spam" } }, res); assert.equal(res.code, 200);
  delete process.env.ANTHROPIC_API_KEY;
  const { default: chat } = await import("../api/chat.js");
  res = mkRes(); await chat({ method: "POST", headers: {}, body: { messages: [{ role: "user", text: "hi" }] } }, res); assert.equal(res.code, 503);
});
