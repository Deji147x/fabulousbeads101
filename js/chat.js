// Fabulous Beads 101 live chat assistant (browser side).
// AI mode: POST /api/chat (Claude). If that endpoint isn't available (static preview, no API key),
// it switches to a guided mode that answers from the same knowledge base.
import KB from "./kb.js";

{
  const $ = (s, r = document) => r.querySelector(s);
  const store = {
    get(k, d, s = localStorage) { try { return JSON.parse(s.getItem(k)) ?? d; } catch { return d; } },
    set(k, v, s = localStorage) { try { s.setItem(k, JSON.stringify(v)); } catch { /* private mode */ } },
  };
  const S = sessionStorage;
  const money = (n) => "$" + n.toFixed(2);
  const bySlug = Object.fromEntries(KB.products.map((p) => [p.slug, p]));
  const today = () => { const d = new Date(); return new Date(d - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10); };

  const state = {
    open: false,
    mode: store.get("fb101-mode", "ai", S),
    history: store.get("fb101-chat", [], S),       // [{role, text}]
    viewing: null,
    asked: new Set(store.get("fb101-asked", [], S)),
    teasers: store.get("fb101-teasers", 0, S),
    lastNudge: 0,
    lead: store.get("fb101-lead", null),          // {name, phone, email, ref}
    lastViewed: store.get("fb101-last-viewed", null),
    busy: false,
  };
  const save = () => {
    store.set("fb101-chat", state.history.slice(-40), S);
    store.set("fb101-asked", [...state.asked], S);
    store.set("fb101-teasers", state.teasers, S);
    store.set("fb101-mode", state.mode, S);
  };

  // ---------- UI ----------
  const root = document.createElement("div");
  root.className = "fbchat";
  root.innerHTML = `
    <div class="fbchat-teaser" hidden role="status">
      <button type="button" class="fbchat-teaser-x" aria-label="Dismiss">×</button>
      <button type="button" class="fbchat-teaser-body"><img alt="" width="44" height="44"><span></span></button>
    </div>
    <button type="button" class="fbchat-launch" aria-expanded="false" aria-controls="fbchat-panel" aria-label="Chat with Fabulous Beads 101" data-cta="chat-open">
      <img src="images/logo-fb-monogram-gold.png" alt="" width="40" height="19"><span>Chat with us</span>
    </button>
    <section id="fbchat-panel" class="fbchat-panel" role="dialog" aria-label="Chat with Fabulous Beads 101" hidden>
      <header class="fbchat-head">
        <img src="images/logo-fb-monogram-gold.png" alt="" width="52" height="25">
        <div><strong>Fabulous Beads 101</strong><small>AI assistant · Christina follows up personally</small></div>
        <button type="button" class="fbchat-close" aria-label="Close chat">×</button>
      </header>
      <div class="fbchat-log" role="log" aria-live="polite"></div>
      <div class="fbchat-chips"></div>
      <form class="fbchat-input">
        <label class="sr-only" for="fbchat-text">Message</label>
        <input id="fbchat-text" autocomplete="off" maxlength="600" placeholder="Ask about any item, party or order...">
        <button type="submit" aria-label="Send">➤</button>
      </form>
    </section>`;
  document.body.appendChild(root);
  const panel = $(".fbchat-panel", root), log = $(".fbchat-log", root), input = $("#fbchat-text", root);
  const launch = $(".fbchat-launch", root), teaser = $(".fbchat-teaser", root), chips = $(".fbchat-chips", root);

  function bubble(role, text, extra) {
    const el = document.createElement("div");
    el.className = "fbchat-msg " + (role === "user" ? "me" : "bot");
    if (text) { const p = document.createElement("p"); p.textContent = text; el.appendChild(p); }
    if (extra) el.appendChild(extra);
    log.appendChild(el);
    log.scrollTop = log.scrollHeight;
    return el;
  }
  function say(text, { extra, record = true } = {}) {
    bubble("assistant", text, extra);
    if (record && text) { state.history.push({ role: "assistant", text }); save(); }
  }
  function productCard(p) {
    const a = document.createElement("div");
    a.className = "fbchat-prod";
    const img = document.createElement("img"); img.src = p.image; img.alt = ""; img.width = 56; img.height = 56;
    const t = document.createElement("div");
    const n = document.createElement("strong"); n.textContent = p.name;
    const m = document.createElement("span"); m.textContent = `${money(p.price)} · ${p.soldOut ? "Sold out, can be made to order" : "In stock"}`;
    t.append(n, m); a.append(img, t);
    return a;
  }
  function setChips(list) {
    chips.replaceChildren(...list.map(([label, fn]) => {
      const b = document.createElement("button"); b.type = "button"; b.textContent = label;
      b.addEventListener("click", fn); return b;
    }));
  }
  const defaultChips = () => setChips([
    ["Book a call", () => appointmentForm("consultation_call")],
    ["Custom order", () => send("I'd like a custom order")],
    ["Craft party", () => send("Tell me about craft parties")],
    ["Bulk quote", () => send("I need a bulk or business order")],
    ["Share my details", () => leadForm()],
  ]);

  function openChat(seed) {
    if (!state.open) {
      state.open = true; panel.hidden = false; launch.setAttribute("aria-expanded", "true");
      root.classList.add("is-open"); hideTeaser();
      if (!log.children.length) restore();
    }
    if (seed) say(seed);
    setTimeout(() => input.focus(), 50);
  }
  function closeChat() {
    state.open = false; panel.hidden = true; launch.setAttribute("aria-expanded", "false");
    root.classList.remove("is-open"); launch.focus();
  }
  launch.addEventListener("click", () => (state.open ? closeChat() : openChat()));
  $(".fbchat-close", root).addEventListener("click", closeChat);
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && state.open) closeChat(); });

  function restore() {
    if (state.history.length) {
      state.history.forEach((m) => bubble(m.role, m.text));
    } else {
      const p = state.viewing && bySlug[state.viewing];
      const last = !p && state.lastViewed && bySlug[state.lastViewed];
      if (state.lead?.name && last) say(`Welcome back, ${state.lead.name}! Still thinking about the ${last.name}? I can help you customize it or set up a quick call with Christina.`);
      else if (state.lead?.name) say(`Welcome back, ${state.lead.name}! What are we creating today?`);
      else if (p) say(`Hi! I'm the Fabulous Beads 101 assistant. I see you're looking at the ${p.name}. ${p.questions[0] || "What's the occasion?"}`, { extra: productCard(p) });
      else say("Hi! I'm the Fabulous Beads 101 assistant. I can help you pick a gift, design something custom, plan a craft party or get a bulk quote. What are you shopping for today?");
    }
    defaultChips();
  }

  // ---------- product tracking: ask about what they're viewing ----------
  const cards = [...document.querySelectorAll(".product")];
  cards.forEach((c) => { const m = c.querySelector("img")?.getAttribute("src")?.match(/products\/([^/.]+)\.jpg/); if (m) c.dataset.slug = m[1]; });
  const timers = new Map();
  function viewed(slug) {
    if (!bySlug[slug] || state.viewing === slug) return;
    state.viewing = slug; store.set("fb101-last-viewed", slug);
    nudge(slug);
  }
  function nudge(slug) {
    const p = bySlug[slug], now = Date.now();
    if (state.asked.has(slug) || now - state.lastNudge < 20000) return;
    const q = p.questions[0] || "Want it customized?";
    if (state.open) {
      state.asked.add(slug); state.lastNudge = now;
      say(`Nice pick! The ${p.name} is ${money(p.price)}${p.soldOut ? " and currently sold out, but Christina can make one for you" : ""}. ${q}`, { extra: productCard(p) });
    } else if (state.teasers < 3) {
      state.asked.add(slug); state.lastNudge = now; state.teasers++;
      showTeaser(p, q);
    }
    save();
  }
  function showTeaser(p, q) {
    const b = $(".fbchat-teaser-body", teaser);
    $("img", b).src = p.image; $("span", b).textContent = `Eyeing ${p.name}? ${q}`;
    teaser.hidden = false;
    teaser.onclick = null;
    b.onclick = () => openChat(`The ${p.name} is ${money(p.price)}${p.soldOut ? " (sold out, but it can be made to order)" : ""}. ${q}`);
  }
  function hideTeaser() { teaser.hidden = true; }
  $(".fbchat-teaser-x", teaser).addEventListener("click", hideTeaser);

  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver((entries) => entries.forEach((en) => {
      const s = en.target.dataset.slug;
      if (en.isIntersecting) timers.set(s, setTimeout(() => viewed(s), 2500));
      else { clearTimeout(timers.get(s)); timers.delete(s); }
    }), { threshold: 0.6 });
    cards.forEach((c) => io.observe(c));
  }
  cards.forEach((c) => {
    c.addEventListener("pointerenter", () => { c._t = setTimeout(() => viewed(c.dataset.slug), 1200); });
    c.addEventListener("pointerleave", () => clearTimeout(c._t));
    c.addEventListener("click", () => { state.viewing = null; viewed(c.dataset.slug); });
  });
  const sectionNow = () => {
    const s = [...document.querySelectorAll("main section[id]")].find((x) => { const r = x.getBoundingClientRect(); return r.top < innerHeight / 2 && r.bottom > innerHeight / 2; });
    return s?.id || "";
  };

  // ---------- conversation ----------
  $(".fbchat-input", root).addEventListener("submit", (e) => { e.preventDefault(); const t = input.value.trim(); if (t) { input.value = ""; send(t); } });

  async function send(text) {
    if (state.busy) return;
    openChat();
    bubble("user", text); state.history.push({ role: "user", text }); save();
    if (state.mode === "ai") {
      state.busy = true;
      const typing = bubble("assistant", "", Object.assign(document.createElement("span"), { className: "fbchat-typing", textContent: "•••" }));
      try {
        const r = await fetch("api/chat", {
          method: "POST", headers: { "content-type": "application/json" },
          body: JSON.stringify({ messages: state.history, context: { viewing: state.viewing, section: sectionNow(), page: location.pathname, today: today(), returning: !!state.lead, leadSaved: !!state.lead?.ref } }),
        });
        typing.remove();
        if (r.ok) {
          const data = await r.json();
          say(data.reply);
          (data.captured || []).forEach(onCaptured);
          state.busy = false; return;
        }
        if (r.status === 429) { say("I'm getting a lot of messages right now. Give me a moment and try again, or text Christina at " + KB.business.phone + "."); state.busy = false; return; }
        state.mode = "guided"; save();
      } catch { typing.remove(); state.mode = "guided"; save(); }
      state.busy = false;
    }
    guided(text);
  }

  function onCaptured(c) {
    if (!c.saved) return;
    const lead = { ...(state.lead || {}), name: c.name, ref: c.ref };
    if (c.phone) lead.phone = c.phone;
    if (c.email) lead.email = c.email;
    state.lead = lead; store.set("fb101-lead", lead);
    const card = document.createElement("div"); card.className = "fbchat-ok";
    card.textContent = c.kind === "appointment"
      ? `✓ Appointment request sent · ${c.preferred_date} (${c.preferred_time}) · Ref ${c.ref}`
      : `✓ Details sent to Christina · Ref ${c.ref}`;
    bubble("assistant", "", card);
    track("chat_lead", c.kind);
  }

  // ---------- guided mode (no AI) ----------
  const has = (t, ...w) => w.some((x) => t.includes(x));
  function findProducts(t) {
    const words = t.toLowerCase().split(/[^a-z0-9]+/).filter((w) => w.length > 3 && !["want","need","like","with","that","this","have","your","what","about","price","much","does","cost"].includes(w));
    return KB.products.map((p) => [p, words.filter((w) => (p.name + " " + p.description + " " + p.categories.join(" ")).toLowerCase().includes(w)).length])
      .filter(([, s]) => s > 0).sort((a, b) => b[1] - a[1]).slice(0, 3).map(([p]) => p);
  }
  function guided(raw) {
    const t = raw.toLowerCase();
    const p = state.viewing && bySlug[state.viewing];
    if (has(t, "appointment", "schedule", "book a call", "call me", "consult", "meet")) { say("Happy to set that up! Pick a day and time window and Christina will confirm."); return appointmentForm("consultation_call"); }
    if (has(t, "party", "parties", "girls night", "shower", "birthday")) {
      say("Craft parties are hands-on and fun for all ages. Christina brings the supplies and guidance, and every guest takes home their creation. Book 8+ guests and the host crafts free! How many guests are you thinking, and roughly when?");
      return setChips([["Plan my party", () => appointmentForm("craft_party_planning")], ["Share my details", () => leadForm("craft_party")]]);
    }
    if (has(t, "bulk", "business", "corporate", "wholesale", "team", "employees", "favors", "client")) {
      say("We love business and bulk orders: client gifts, staff appreciation, event favors and team apparel. Volume pricing starts at 10 pieces, and you'll get a free quote within 24 hours. How many pieces do you need, and by when?");
      return setChips([["Get my free quote", () => leadForm("bulk_or_business")], ["Book a consult", () => appointmentForm("bulk_order_consult")]]);
    }
    if (has(t, "aka", "delta", "alpha", "sorority", "fraternity", "greek", "zeta", "sigma", "omega", "kappa")) {
      say("We make Greek-inspired pieces for every organization: letters, paddles, bag tags, pillows and bling junk hats (fan designs, not officially affiliated). Which organization, and should we add a line name, number or year?");
      return setChips([["Start custom order", () => leadForm("custom_order")]]);
    }
    if (has(t, "ship", "deliver", "pickup", "pick up", "local")) { say(`We're based in Maryland and serve the whole DMV. Shop orders ship, and custom orders can be picked up or shipped; shipping details are on the shop's shipping policy page. Where are you located?`); return defaultChips(); }
    if (has(t, "pay", "venmo", "paypal", "apple pay", "card")) { say(`We accept ${KB.business.payments}. Never share card details in chat; you'll pay at checkout or by Christina's invoice. Anything I can help you pick out?`); return defaultChips(); }
    if (has(t, "discount", "coupon", "deal", "offer", "sale")) { say("Current offers: 15% off your first custom order plus a free design mockup, host crafts free with 8+ party guests, and a free 24-hour bulk quote. Which one fits what you're planning?"); return defaultChips(); }
    if (has(t, "how long", "turnaround", "rush", "when can", "timeline")) { say("Timing depends on the design and quantity, and Christina confirms it in your free quote (rush may be possible). When do you need it by?"); return setChips([["Share my details", () => leadForm("custom_order")]]); }
    if (has(t, "contact", "phone", "number", "email", "talk to", "human", "christina")) { say(`You can call or text Christina at ${KB.business.phone} or email ${KB.business.email}. Or leave your details and she'll reach out.`); return setChips([["Share my details", () => leadForm()], ["Book a call", () => appointmentForm("consultation_call")]]); }
    if (has(t, "custom", "personaliz", "name on", "design", "make me", "idea")) {
      say("Love it! Here's how it works: share your idea, Christina sends a free mockup and quote, and nothing is made until you approve. New customers get 15% off their first custom order. What's the occasion, and who's it for?");
      return setChips([["Start my order", () => leadForm("custom_order")], ["Book a call", () => appointmentForm("consultation_call")]]);
    }
    if (has(t, "price", "cost", "how much") && p) { say(`The ${p.name} is ${money(p.price)}${p.soldOut ? ", currently sold out, but Christina can make one for you" : " and in stock"}. ${p.questions[1] || p.questions[0] || "Want it personalized?"}`, { extra: productCard(p) }); return productChips(p); }
    if (has(t, "sold out") && p) { say(`The ${p.name} is sold out right now, but it can be made to order, even in your colors. ${p.questions[0] || ""}`); return productChips(p); }
    const found = findProducts(t);
    if (found.length) {
      const f = found[0]; state.viewing = f.slug;
      say(`${found.length > 1 ? "Here's a great match" : "Yes, we have that"}: ${f.description} ${f.questions[0] || "Want it customized?"}`, { extra: productCard(f) });
      return productChips(f);
    }
    if (p) { say(`Great question! Christina can answer that personally. While you're looking at the ${p.name}: ${p.questions[0] || "want it customized?"}`); return productChips(p); }
    say("Great question! Christina can answer that personally. Tell me what you're shopping for (a gift, custom piece, craft party or bulk order) and I'll point you in the right direction.");
    defaultChips();
  }
  function productChips(p) {
    setChips([
      ...(p.soldOut ? [] : [["Buy in shop", () => window.open(KB.business.shopUrl, "_blank", "noopener")]]),
      ["Customize it", () => leadForm("custom_order", p.name)],
      ["Book a call", () => appointmentForm("consultation_call", p.name)],
    ]);
  }

  // ---------- inline forms (both modes) ----------
  function field(label, name, attrs = {}) {
    const l = document.createElement("label"); l.textContent = label;
    const i = document.createElement(attrs.tag || "input");
    i.name = name; Object.entries(attrs).forEach(([k, v]) => k !== "tag" && k !== "options" && (i[k] = v));
    if (attrs.options) attrs.options.forEach(([v, t]) => i.add(new Option(t, v)));
    l.appendChild(i); return l;
  }
  function baseForm(title) {
    const f = document.createElement("form"); f.className = "fbchat-form"; f.noValidate = true;
    const h = document.createElement("strong"); h.textContent = title; f.appendChild(h);
    f.append(
      field("Name", "name", { required: true, autocomplete: "name", value: state.lead?.name || "" }),
      field("Phone", "phone", { type: "tel", autocomplete: "tel", value: state.lead?.phone || "" }),
      field("Email", "email", { type: "email", autocomplete: "email", value: state.lead?.email || "" }),
    );
    const hp = field("Website", "website", { tabIndex: -1, autocomplete: "off" }); hp.className = "fbchat-hp"; hp.setAttribute("aria-hidden", "true"); f.appendChild(hp);
    return f;
  }
  function finishForm(f, kind, extraLines) {
    const c = document.createElement("label"); c.className = "fbchat-consent";
    const cb = document.createElement("input"); cb.type = "checkbox"; cb.name = "follow_up_consent"; cb.checked = true;
    c.append(cb, " Christina may follow up by text or email about my request.");
    const b = document.createElement("button"); b.type = "submit"; b.textContent = kind === "appointment" ? "Request appointment" : "Send to Christina";
    const note = document.createElement("p"); note.className = "fbchat-note"; note.setAttribute("role", "status");
    f.append(c, b, note);
    f.addEventListener("submit", async (e) => {
      e.preventDefault();
      const d = Object.fromEntries(new FormData(f)); d.follow_up_consent = cb.checked; d.kind = kind;
      d.page = location.pathname; d.source = "website-chat-form";
      if (!d.name.trim() || (!d.phone.trim() && !d.email.trim())) { note.textContent = "Please add your name and a phone number or email."; return; }
      if (kind === "appointment" && !d.preferred_date) { note.textContent = "Please pick a date."; return; }
      b.disabled = true; note.textContent = "Sending...";
      state.lead = { ...(state.lead || {}), name: d.name.trim(), phone: d.phone.trim(), email: d.email.trim() };
      store.set("fb101-lead", state.lead);
      try {
        const r = await fetch("api/lead", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(d) });
        const out = await r.json().catch(() => ({}));
        if (r.ok && out.ok) {
          f.remove(); onCaptured({ kind, saved: true, ref: out.ref, name: d.name, preferred_date: d.preferred_date, preferred_time: d.preferred_time });
          say(kind === "appointment"
            ? `You're on Christina's list, ${d.name.split(" ")[0]}! She'll confirm your ${d.preferred_time} time on ${d.preferred_date}. Anything else you'd like her to prepare for the call?`
            : `Thank you, ${d.name.split(" ")[0]}! Christina will reach out with your free mockup or quote. Would you like to schedule a quick call too?`);
          if (kind !== "appointment") setChips([["Yes, book a call", () => appointmentForm("consultation_call", d.product_interest)], ["Keep shopping", () => { closeChat(); document.getElementById("shop")?.scrollIntoView(); }]]);
          return;
        }
      } catch { /* fall through to manual hand-off */ }
      b.disabled = false; note.textContent = "";
      handoff(d, kind, extraLines);
    });
    bubble("assistant", "", f);
    f.querySelector("input[name=name]").focus();
  }
  function leadForm(interest = "custom_order", product = "") {
    openChat();
    const p = product || (state.viewing && bySlug[state.viewing]?.name) || "";
    const f = baseForm("Get your free mockup or quote");
    f.append(
      field("I'm interested in", "interest", { tag: "select", options: [["custom_order", "Custom order (15% off first order)"], ["ready_made_item", "A shop item"], ["craft_party", "Craft party"], ["bulk_or_business", "Business / bulk order"], ["beaded_items", "Beaded pens, keychains, favors"], ["other", "Something else"]] }),
      field("Item", "product_interest", { value: p, placeholder: "e.g. Boujee Mama mug" }),
      field("Quantity / guests", "quantity", { placeholder: "e.g. 1, 12 guests, 50 pieces" }),
      field("Needed by", "needed_by", { type: "date", min: today() }),
      field("Details", "details", { tag: "textarea", rows: 2, placeholder: "Names, colors, organization, theme..." }),
    );
    f.querySelector("select").value = interest;
    finishForm(f, "lead");
  }
  function appointmentForm(type = "consultation_call", product = "") {
    openChat();
    const f = baseForm("Request an appointment");
    const tomorrow = new Date(Date.now() + 864e5); const min = new Date(tomorrow - tomorrow.getTimezoneOffset() * 6e4).toISOString().slice(0, 10);
    f.append(
      field("Type", "appointment_type", { tag: "select", options: [["consultation_call", "Phone consultation"], ["craft_party_planning", "Craft party planning"], ["bulk_order_consult", "Bulk / business consult"], ["pickup", "Order pickup"]] }),
      field("Preferred date", "preferred_date", { type: "date", min, required: true }),
      field("Time", "preferred_time", { tag: "select", options: [["morning", "Morning"], ["afternoon", "Afternoon"], ["evening", "Evening"]] }),
      field("Notes", "details", { tag: "textarea", rows: 2, placeholder: "Guest count, items, questions..." }),
    );
    const hidden = document.createElement("input"); hidden.type = "hidden"; hidden.name = "product_interest"; hidden.value = product || (state.viewing && bySlug[state.viewing]?.name) || ""; f.appendChild(hidden);
    f.querySelector("select[name=appointment_type]").value = type;
    finishForm(f, "appointment");
  }
  function handoff(d) {
    const lines = Object.entries({ "Request": d.kind === "appointment" ? "Appointment: " + d.appointment_type.replace(/_/g, " ") : d.interest?.replace(/_/g, " "), Name: d.name, Phone: d.phone, Email: d.email, Item: d.product_interest, Quantity: d.quantity, "Needed by": d.needed_by, Date: d.preferred_date, Time: d.preferred_time, Details: d.details })
      .filter(([, v]) => v).map(([k, v]) => `${k}: ${v}`).join("\n");
    const msg = "Hi Christina! From fabulousbeads101.com chat:\n" + lines;
    const wrap = document.createElement("div"); wrap.className = "fbchat-handoff";
    const sms = Object.assign(document.createElement("a"), { href: `sms:${KB.business.phoneE164}?&body=${encodeURIComponent(msg)}`, textContent: "Send by text" });
    const mail = Object.assign(document.createElement("a"), { href: `mailto:${KB.business.email}?subject=${encodeURIComponent("Website request: " + d.name)}&body=${encodeURIComponent(msg)}`, textContent: "Send by email" });
    wrap.append(sms, mail);
    say(`One last tap: send this to Christina by text or email (${KB.business.phone} · ${KB.business.email}) and she'll take it from there.`, { extra: wrap });
  }

  function track(evt, label) {
    if (typeof window.gtag === "function") window.gtag("event", evt, { label });
    if (typeof window.fbq === "function") window.fbq("trackCustom", evt, { label });
  }

  // Other page buttons can open the chat: <a data-chat="appointment">
  document.addEventListener("click", (e) => {
    const el = e.target.closest("[data-chat]"); if (!el) return;
    e.preventDefault();
    const v = el.dataset.chat;
    v === "appointment" ? appointmentForm(el.dataset.type) : v === "lead" ? leadForm(el.dataset.interest) : openChat();
  });

  // First-visit nudge after 25s if nothing else has prompted them.
  setTimeout(() => {
    if (!state.open && !state.history.length && teaser.hidden && state.teasers < 3) {
      state.teasers++; save();
      $("img", teaser).src = "images/products/hat-bad-bougie-blessed.jpg";
      $(".fbchat-teaser-body span", teaser).textContent = state.lead?.name ? `Welcome back, ${state.lead.name}! Need help finishing your order?` : "Hi! Looking for a gift or something custom? I can help.";
      teaser.hidden = false;
      $(".fbchat-teaser-body", teaser).onclick = () => openChat();
    }
  }, 25000);
}
