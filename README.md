# Fabulous Beads 101: Landing Page

A static, responsive, SEO-optimized landing page for **Fabulous Beads 101** (Christina Scribner), covering custom gifts, craft parties and business & bulk orders across Maryland, DC & Virginia.

## Files
| Path | Purpose |
|---|---|
| `index.html` | Landing page with full meta, Open Graph and JSON-LD (LocalBusiness, Person, OfferCatalog, FAQPage) |
| `css/styles.css` | Brand palette (black `#141012`, blush `#f4b6c8`, rose `#e88aa6`), responsive layout |
| `js/main.js` | Mobile nav, form that sends by email or text, CTA click events (GA4/Meta Pixel ready) |
| `robots.txt`, `sitemap.xml`, `llms.txt` | Crawl and AI-discovery files |
| `images/` | **Placeholder images: replace with real photos using the same filenames** |

## Replace these images (keep the same filenames)
| File | Size | What to use |
|---|---|---|
| `images/hero-custom-gifts.jpg` | 1200×1400 | Best product flat-lay (tees, bling hats, tumblers) |
| `images/christina-scribner.jpg` | 800×1000 | Christina's headshot from the flyer |
| `images/gallery-*.jpg` (6) | 800×800 | Product / party photos per caption |
| `images/og-fabulous-beads-101.jpg` | 1200×630 | Social share image |

Compress them (for example at squoosh.app) to under 200 KB each.

## Before launch
1. Swap the Facebook search links in `index.html` for the real Facebook page URL, and add it to `sameAs` in the JSON-LD.
2. Add a city/street address to the JSON-LD `address` if Christina wants local map visibility.
3. Optional: add GA4 / Meta Pixel. The CTA buttons already fire `cta_click` events.
4. Optional: point the form at Formspree or Netlify Forms instead of mailto/SMS.
5. Create or claim a **Google Business Profile** (service-area business, MD/DC/VA) and link it to this site.

## Preview locally
```
python3 -m http.server 8000
```
