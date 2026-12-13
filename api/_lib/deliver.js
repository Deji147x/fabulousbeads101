// Validates and delivers leads / appointment requests.
// Destinations (set any in Vercel > Project > Settings > Environment Variables):
//   LEAD_WEBHOOK_URL  - POSTs JSON to n8n, Zapier, Make, a Google Apps Script, a CRM...
//   RESEND_API_KEY + LEAD_EMAIL_TO (+ optional LEAD_EMAIL_FROM) - emails Christina via Resend.

const clip = (v, n = 500) => (typeof v === "string" ? v.trim().slice(0, n) : "");
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const APPOINTMENT_TYPES = ["consultation_call", "craft_party_planning", "bulk_order_consult", "pickup"];
export const TIME_WINDOWS = ["morning", "afternoon", "evening"];
export const INTERESTS = ["custom_order", "ready_made_item", "craft_party", "bulk_or_business", "beaded_items", "other"];

export function normalizeLead(input = {}, kind = "lead") {
  const lead = {
    kind: kind === "appointment" ? "appointment" : "lead",
    name: clip(input.name, 120),
    phone: clip(input.phone, 40),
    email: clip(input.email, 160).toLowerCase(),
    interest: INTERESTS.includes(input.interest) ? input.interest : "other",
    product_interest: clip(input.product_interest, 200),
    details: clip(input.details || input.notes, 1500),
    quantity: clip(String(input.quantity ?? ""), 60),
    needed_by: clip(input.needed_by, 40),
    best_time_to_contact: clip(input.best_time_to_contact, 80),
    follow_up_consent: input.follow_up_consent === true,
    appointment_type: APPOINTMENT_TYPES.includes(input.appointment_type) ? input.appointment_type : "",
    preferred_date: /^\d{4}-\d{2}-\d{2}$/.test(input.preferred_date || "") ? input.preferred_date : "",
    preferred_time: TIME_WINDOWS.includes(input.preferred_time) ? input.preferred_time : "",
    page: clip(input.page, 300),
    source: clip(input.source, 40) || "website-chat",
  };
  const errors = [];
  if (!lead.name) errors.push("name");
  const digits = lead.phone.replace(/\D/g, "");
  if (lead.phone && (digits.length < 10 || digits.length > 15)) errors.push("phone");
  if (lead.email && !EMAIL.test(lead.email)) errors.push("email");
  if (!lead.phone && !lead.email) errors.push("phone_or_email");
  if (lead.kind === "appointment" && (!lead.appointment_type || !lead.preferred_date || !lead.preferred_time)) errors.push("appointment_details");
  return { lead, errors };
}

function summary(l) {
  const rows = [
    ["Type", l.kind === "appointment" ? `Appointment request: ${l.appointment_type.replace(/_/g, " ")}` : "New lead"],
    ["Name", l.name], ["Phone", l.phone], ["Email", l.email],
    ["Interest", l.interest.replace(/_/g, " ")], ["Product", l.product_interest],
    ["Quantity", l.quantity], ["Needed by", l.needed_by],
    ["Preferred date", l.preferred_date], ["Preferred time", l.preferred_time],
    ["Best time to contact", l.best_time_to_contact],
    ["Follow-up OK", l.follow_up_consent ? "Yes" : "No"],
    ["Details", l.details], ["Page", l.page], ["Reference", l.ref], ["Received", l.received_at],
  ];
  return rows.filter(([, v]) => v).map(([k, v]) => `${k}: ${v}`).join("\n");
}

export async function deliverLead(lead, env = process.env, fetchImpl = fetch) {
  lead.ref = "FB-" + (Date.now().toString(36).slice(-4) + Math.random().toString(36).slice(2, 4)).toUpperCase();
  lead.received_at = new Date().toISOString();
  const delivered = [];
  const failures = [];

  if (env.LEAD_WEBHOOK_URL) {
    try {
      const r = await fetchImpl(env.LEAD_WEBHOOK_URL, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ ...lead, summary: summary(lead) }),
      });
      r.ok ? delivered.push("webhook") : failures.push(`webhook ${r.status}`);
    } catch (e) { failures.push("webhook " + e.message); }
  }

  if (env.RESEND_API_KEY && env.LEAD_EMAIL_TO) {
    try {
      const r = await fetchImpl("https://api.resend.com/emails", {
        method: "POST",
        headers: { authorization: `Bearer ${env.RESEND_API_KEY}`, "content-type": "application/json" },
        body: JSON.stringify({
          from: env.LEAD_EMAIL_FROM || "Fabulous Beads 101 Website <onboarding@resend.dev>",
          to: env.LEAD_EMAIL_TO.split(",").map((s) => s.trim()),
          reply_to: lead.email || undefined,
          subject: `${lead.kind === "appointment" ? "Appointment request" : "New lead"}: ${lead.name}${lead.product_interest ? " – " + lead.product_interest : ""}`,
          text: summary(lead),
        }),
      });
      r.ok ? delivered.push("email") : failures.push(`email ${r.status}`);
    } catch (e) { failures.push("email " + e.message); }
  }

  if (failures.length) console.error("lead delivery issues", lead.ref, failures);
  console.log("lead", lead.ref, lead.kind, delivered.join(",") || "not delivered");
  return { ok: delivered.length > 0, ref: lead.ref, delivered };
}
