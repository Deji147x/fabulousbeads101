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
