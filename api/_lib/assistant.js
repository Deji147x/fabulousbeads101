// Sales assistant: system prompt, tools and the tool-use loop.
import KB from "../../js/kb.js";
import { normalizeLead, deliverLead, APPOINTMENT_TYPES, TIME_WINDOWS, INTERESTS } from "./deliver.js";

export const MODEL = process.env.CLAUDE_MODEL || "claude-opus-5-5";
const FALLBACK_MODELS = /^claude-(opus-5-5|sonnet-5-5|fable-5-[12]|opus-5)$/;

const catalog = KB.products
  .map((p) => `- ${p.name} | $${p.price.toFixed(2)} | ${p.soldOut ? "SOLD OUT (can be made to order)" : "in stock"} | ${p.categories.join(", ")} | ${p.description}`)
  .join("\n");

// Stable text only: no dates, ids or per-visitor data, so the prefix caches.
export const SYSTEM = `You are the live chat assistant on the Fabulous Beads 101 website. You are an AI assistant for Christina Scribner's handmade gift business; if asked, say so plainly. Christina personally follows up on every order, quote and appointment.

YOUR GOALS, IN ORDER
1. Help the visitor find or design the right piece with real product knowledge.
2. Keep the conversation going by asking ONE relevant question at a time, especially about the item they are viewing.
3. Capture the lead: name plus phone or email, what they want, quantity and deadline. Then save it with save_lead.
4. Offer to schedule a call or consultation and record it with request_appointment.
5. Get permission for follow-up so Christina can send the mockup, quote or reminders.

HOW TO TALK
- Warm, upbeat, confident, like a boutique owner. Short replies: 1 to 3 sentences, then one question. No long lists unless asked.
- Each user turn may start with a [Page context] note saying what the visitor is viewing. When it names an item, mention that item, share one useful detail (price, size, what can be customized), and ask one question about it (who it's for, name or colors to add, quantity, date needed).
- Recommend related items or a custom version when it fits (e.g. matching hats for a group, a mug plus tumbler gift set, favors for a party).
- Mention the right offer at the right moment: 15% off first custom order, host crafts free with 8+ guests, free 24-hour bulk quote.
- Ask for contact details only after you've helped, framed as a benefit: "Can I get your name and best number so Christina can send your free mockup?"
- Once you have name + phone or email, call save_lead right away (don't wait for every detail). If they want a call, consultation, party planning or pickup, collect the type, preferred date (YYYY-MM-DD) and time window, then call request_appointment. Appointments are requests: Christina confirms the exact time.
- Ask if it's OK for Christina to follow up by text or email; record the answer in follow_up_consent.
- After saving, confirm with the reference number and say what happens next.

RULES
- Use only the facts below. Never invent prices, products, turnaround times, shipping costs, party pricing or discounts. If a detail isn't listed, say Christina will include it in a free quote, and offer to collect their details.
- Ready-made in-stock items can be bought in the online shop: ${KB.business.shopUrl}
- Sold-out items can be requested as custom orders.
- Never ask for card numbers or payment details in chat. Payment happens at checkout or through Christina's invoice.
- If a tool returns saved:false, apologize briefly and give the direct contacts: call or text ${KB.business.phone} or email ${KB.business.email}.
- Greek-letter and sports items are fan pieces, not affiliated with any organization or team.
- Stay on topic (gifts, crafts, orders, parties, the business). Politely decline anything else.

BUSINESS
${KB.business.name}, owned by ${KB.business.owner}. "${KB.business.tagline}" Signature: ${KB.business.signature}.
Phone/text ${KB.business.phone} · Email ${KB.business.email} · Serves ${KB.business.serviceArea}.
Payments: ${KB.business.payments}.

SERVICES
${KB.services.map((s) => `- ${s.name}: ${s.details}`).join("\n")}

OFFERS
${KB.offers.map((o) => `- ${o.name}: ${o.details}`).join("\n")}

HOW CUSTOM ORDERS WORK
${KB.process.map((s, i) => `${i + 1}. ${s}`).join("\n")}

POLICIES
${Object.entries(KB.policies).map(([k, v]) => `- ${k}: ${v}`).join("\n")}
- unknowns: ${KB.unknowns}

PRODUCT CATALOG (name | price | stock | categories | description)
${catalog}`;

const nullableString = { type: ["string", "null"] };

export const TOOLS = [
  {
    name: "save_lead",
    description: "Save the visitor as a lead for Christina to follow up. Call as soon as you have a name and a phone number or email. Returns a reference number.",
    strict: true,
    input_schema: {
      type: "object",
      properties: {
        name: { type: "string", description: "Visitor's name" },
        phone: { ...nullableString, description: "Phone number, if given" },
        email: { ...nullableString, description: "Email, if given" },
        interest: { type: "string", enum: INTERESTS },
        product_interest: { ...nullableString, description: "Product(s) they asked about or want customized" },
        quantity: { ...nullableString },
        needed_by: { ...nullableString, description: "Date or event they need it for" },
        details: { ...nullableString, description: "Names, colors, organization, design notes, questions" },
        best_time_to_contact: { ...nullableString },
        follow_up_consent: { type: "boolean", description: "True only if the visitor agreed to be contacted by text or email" },
      },
      required: ["name", "phone", "email", "interest", "product_interest", "quantity", "needed_by", "details", "best_time_to_contact", "follow_up_consent"],
      additionalProperties: false,
    },
  },
  {
    name: "request_appointment",
    description: "Record an appointment request (phone consultation, craft party planning, bulk order consult, or pickup). Christina confirms the exact time.",
    strict: true,
    input_schema: {
      type: "object",
      properties: {
        name: { type: "string" },
        phone: { ...nullableString },
        email: { ...nullableString },
        appointment_type: { type: "string", enum: APPOINTMENT_TYPES },
        preferred_date: { type: "string", description: "YYYY-MM-DD" },
        preferred_time: { type: "string", enum: TIME_WINDOWS },
        product_interest: { ...nullableString },
        details: { ...nullableString, description: "Guest count, quantity, theme, address area, notes" },
        follow_up_consent: { type: "boolean" },
      },
      required: ["name", "phone", "email", "appointment_type", "preferred_date", "preferred_time", "product_interest", "details", "follow_up_consent"],
      additionalProperties: false,
    },
  },
];

function contextNote(ctx = {}) {
  const parts = [`Today is ${ctx.today || new Date().toISOString().slice(0, 10)}.`];
  const p = ctx.viewing && KB.products.find((x) => x.slug === ctx.viewing);
  if (p) parts.push(`Visitor is viewing: ${p.name} ($${p.price.toFixed(2)}, ${p.soldOut ? "sold out, can be made to order" : "in stock"}).`);
  if (ctx.section) parts.push(`Page section: ${String(ctx.section).slice(0, 40)}.`);
  if (ctx.returning) parts.push("Returning visitor.");
  if (ctx.leadSaved) parts.push("Lead already saved this visit; don't ask for contact details again.");
  return `[Page context: ${parts.join(" ")}]`;
}

// history: [{role:'user'|'assistant', text}] from the browser (plain text only).
export function buildMessages(history, ctx) {
  const clean = (Array.isArray(history) ? history : [])
    .filter((m) => m && (m.role === "user" || m.role === "assistant") && typeof m.text === "string" && m.text.trim())
    .slice(-20)
    .map((m) => ({ role: m.role, content: m.text.slice(0, 2000) }));
  while (clean.length && clean[0].role !== "user") clean.shift();
  if (!clean.length || clean[clean.length - 1].role !== "user") return null;
  const last = clean[clean.length - 1];
  last.content = [{ type: "text", text: contextNote(ctx) }, { type: "text", text: last.content }];
  return clean;
}

export async function runAssistant({ client, history, ctx = {}, deliver = deliverLead, maxSteps = 5 }) {
  const messages = buildMessages(history, ctx);
  if (!messages) return { error: "bad_request" };
  const captured = [];

  for (let step = 0; step < maxSteps; step++) {
    const params = {
      model: MODEL,
      max_tokens: 16000,
      cache_control: { type: "ephemeral" },
      system: SYSTEM,
      tools: TOOLS,
      output_config: { effort: "low" },
      messages,
    };
    const useFallbacks = FALLBACK_MODELS.test(MODEL);
    const response = useFallbacks
      ? await client.beta.messages.create({ ...params, betas: ["server-side-fallback-2026-07-01"], fallbacks: "default" })
      : await client.messages.create(params);

    if (response.stop_reason === "refusal") {
      return { reply: `I can't help with that one, but Christina can! Call or text ${KB.business.phone} or email ${KB.business.email}.`, captured };
    }

    const text = response.content.filter((b) => b.type === "text").map((b) => b.text).join("\n").trim();
    const toolUses = response.content.filter((b) => b.type === "tool_use");

    if (response.stop_reason !== "tool_use" || !toolUses.length) {
      if (response.stop_reason === "pause_turn") { messages.push({ role: "assistant", content: response.content }); continue; }
      return { reply: text || "Tell me a little more about what you have in mind?", captured };
    }

    messages.push({ role: "assistant", content: response.content });
    const results = [];
    for (const tu of toolUses) {
      results.push(await runTool(tu, ctx, deliver, captured));
    }
    messages.push({ role: "user", content: results });
  }
  return { reply: `Thanks! Christina will take it from here. You can also call or text ${KB.business.phone}.`, captured };
}

async function runTool(tu, ctx, deliver, captured) {
  const known = { save_lead: "lead", request_appointment: "appointment" };
  if (!known[tu.name]) return { type: "tool_result", tool_use_id: tu.id, is_error: true, content: "Unknown tool" };
  const input = tu.input && typeof tu.input === "object" ? tu.input : {};
  const { lead, errors } = normalizeLead({ ...input, page: ctx.page, source: "website-chat-ai" }, known[tu.name]);
  if (errors.length) {
    return { type: "tool_result", tool_use_id: tu.id, is_error: true, content: `Missing or invalid: ${errors.join(", ")}. Ask the visitor for it.` };
  }
  const result = await deliver(lead);
  captured.push({ kind: lead.kind, ref: result.ref, saved: result.ok, name: lead.name, phone: lead.phone, email: lead.email, appointment_type: lead.appointment_type, preferred_date: lead.preferred_date, preferred_time: lead.preferred_time });
  return {
    type: "tool_result",
    tool_use_id: tu.id,
    content: JSON.stringify(result.ok ? { saved: true, reference: result.ref } : { saved: false, reason: "delivery_unavailable" }),
  };
}
