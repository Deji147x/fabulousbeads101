# Fabulous Beads 101: Landing Page

A static, responsive, SEO-optimized landing page for **Fabulous Beads 101** (Christina Scribner): handmade gifts, custom creations, craft parties and business & bulk orders across Maryland, DC & Virginia.

## Files
| Path | Purpose |
|---|---|
| `index.html` | Landing page: offers, shop (24 products), beaded treasures, services, about, FAQ, order form. JSON-LD for LocalBusiness, Person, OfferCatalog, FAQPage and a Product ItemList |
| `terms.html` | Terms & Conditions (custom orders, craft parties, bulk, offers, IP, Maryland law) |
| `privacy-policy.html` | Privacy Policy (form/SMS/Shopify data, sharing, rights, cookies) |
| `css/styles.css` | Flyer palette (black `#141012`, blush `#f4b6c8`, rose `#e88aa6`) plus store palette (gray `#6b666a`, orchid `#ec9fd6`) |
| `js/main.js` | Mobile nav, shop filters, email/text order form, CTA events (GA4/Meta Pixel ready) |
| `js/chat.js`, `js/kb.js` | Live chat widget and its product/policy knowledge base (shared with the server) |
| `api/chat.js`, `api/lead.js`, `api/_lib/` | Vercel functions: Claude-powered chat, lead and appointment delivery (webhook / email) |
| `tests/` | `npm test`: server tests with mocked API and email |
| `images/products/` | 24 product photos cropped from the fabulousbeads101.com shop |
| `images/logo-*-gold.png`, `logo-gold-640.png` | Gold logo with transparent background (full lockup and FB monogram) |
| `favicon.ico`, `images/icon-512.png`, `images/apple-touch-icon.png` | Browser tab and home-screen icons from the FB monogram |
| `robots.txt`, `sitemap.xml` (with image sitemap), `llms.txt` | Crawl and AI-discovery files |

## To-do before launch
1. **Social links.** Search `index.html` for `data-social=` and replace each `href="#"` with the real profile URL (Facebook, Instagram, X, Pinterest, LinkedIn). Remove any platform you don't use. Then add the URLs to a `"sameAs": [...]` array in the LocalBusiness JSON-LD.
2. **Christina's photo.** Replace `images/christina-scribner.jpg` (800×1000) with a clear headshot. The flyer photo is too pixelated to reuse.
3. **Legal placeholders.** In `terms.html`, confirm the bracketed values: `[7] days` (damage claims), `[72 hours]` (final guest count) and `[7 days']` (party reschedule notice). Have both legal pages reviewed. They are templates, not legal advice.
4. **Product links.** "Shop Now" buttons go to `/collections/all`. For deep links, swap in each product's Shopify URL (`/products/<handle>`). Update prices in both the cards and the ItemList JSON-LD when they change.
5. Optional: add GA4 / Meta Pixel, point the form at Formspree or Netlify Forms, and create a Google Business Profile (service-area business, MD/DC/VA).

## Preview locally
```
python3 -m http.server 8000
```

## Live chat assistant

A chat button sits at the bottom right of the home page. It:

- Answers questions about every product, offer, craft party, bulk order, shipping and payment, using `js/kb.js` (the one place to update products, prices and policies).
- Notices which product a visitor lingers on (scroll, hover or click) and asks them a question about it, e.g. "Is this a gift? Whose name should go on it?"
- Takes leads (name plus phone or email, product, quantity, date needed) and appointment requests (phone consultation, craft party planning, bulk consult, pickup), each with a reference number like `FB-K3J9QZ`.
- Remembers returning visitors on the same device and welcomes them back.
- Is also opened by the "Book My Party", "Get My Free Quote" and "Book a free call" buttons.

**Two modes**
- **AI mode** (when deployed on Vercel with an API key): Claude answers in natural conversation through `api/chat.js`.
- **Guided mode** (automatic fallback, e.g. on a plain static host or if the API is down): scripted answers from the same knowledge base, with the same lead and booking forms. If lead delivery isn't set up, visitors get one-tap "Send by text" / "Send by email" buttons with their details filled in.

**Vercel environment variables** (Project → Settings → Environment Variables; never commit these):

| Variable | Required | Purpose |
|---|---|---|
| `ANTHROPIC_API_KEY` | For AI mode | Claude API key from console.anthropic.com |
| `CLAUDE_MODEL` | No | Override the model (default `claude-opus-5-5`) |
| `LEAD_WEBHOOK_URL` | One of these two | Leads POSTed as JSON (Zapier, Make, n8n, Google Sheets, a CRM) |
| `RESEND_API_KEY` + `LEAD_EMAIL_TO` | One of these two | Leads emailed via Resend; `LEAD_EMAIL_FROM` optional (verified domain sender) |

Appointment requests are *requests*: Christina confirms the time by text or email. To book straight into a calendar later, point `LEAD_WEBHOOK_URL` at a Zapier/Make flow that creates a Google Calendar event, or swap in a Calendly link.

**Tests:** `npm install && npm test` (server logic, with the Claude API and email mocked; no key needed).
