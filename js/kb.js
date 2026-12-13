// Shared knowledge base for the chat widget (browser) and /api/chat (server).
// Edit products, offers and policies here; both sides update together.
const KB = {
 "business": {
  "name": "Fabulous Beads 101",
  "owner": "Christina Scribner",
  "tagline": "Making every gift a little more fabulous!",
  "signature": "Handcrafted elegance, one bead at a time",
  "phone": "443-273-6694",
  "phoneE164": "+14432736694",
  "email": "fabulousbeads101@gmail.com",
  "website": "https://fabulousbeads101.com/",
  "shopUrl": "https://fabulousbeads101.com/collections/all",
  "serviceArea": "Maryland, Washington DC and Virginia (the DMV); online orders ship",
  "payments": "Visa, Mastercard, American Express, Discover, Diners Club, Apple Pay, Google Pay, Shop Pay, PayPal, Venmo"
 },
 "services": [
  {
   "name": "Custom Creations",
   "details": "Personalized gifts, accessories and merchandise: custom t-shirts, rhinestone bling and junk hats, personalized tumblers and mugs, wooden signs and letters, beaded jewelry, gift sets."
  },
  {
   "name": "Beaded Treasures",
   "details": "Signature handcrafted beaded pens, keychains and bag charms, bottle openers, wine stoppers, badge reels and lanyards; great as party favors in bulk."
  },
  {
   "name": "Creative Experiences (Craft Parties)",
   "details": "Hands-on craft parties for all ages: birthdays, showers, girls' nights, team building, church and group events. Christina brings supplies and guidance; every guest takes home their creation."
  },
  {
   "name": "Business & Bulk Orders",
   "details": "Custom gifts and merchandise for professionals and businesses: client and employee appreciation, event giveaways, team apparel. Volume pricing from 10 pieces."
  }
 ],
 "offers": [
  {
   "name": "15% off first custom order",
   "details": "New customers get 15% off their first custom/personalized order plus a free design mockup before production. Once per customer; excludes tax, shipping and party bookings; not combinable."
  },
  {
   "name": "Host crafts free",
   "details": "Book a craft party with 8 or more paid guests and the host's craft is free."
  },
  {
   "name": "Free 24-hour bulk quote",
   "details": "Bulk/business orders get a free quote within 24 hours and volume pricing from 10 pieces."
  }
 ],
 "process": [
  "Share your idea (occasion, names, colors, deadline, quantity)",
  "Christina sends a free design mockup and quote; nothing is made until you approve",
  "Your piece is handmade and ready for pickup or shipping"
 ],
 "policies": {
  "custom": "Custom items start after mockup and quote approval. Deposits may be required as stated in the quote. Personalized items are final sale unless damaged or made with an error on our part (report within 7 days with photos). Timelines depend on design and quantity and are confirmed in the quote; rush may be possible for a fee.",
  "parties": "Date reserved once booking is confirmed and any deposit received. Final guest count due 72 hours before. Reschedule with 7 days' notice. Kids must be supervised; small parts not for under 3.",
  "shipping_refunds": "Ready-made shop orders follow the Shopify refund and shipping policies at fabulousbeads101.com/policies/refund-policy and /policies/shipping-policy.",
  "affiliation": "Greek-inspired and sports-themed items are handmade fan pieces, not affiliated with or endorsed by any fraternity, sorority or team."
 },
 "unknowns": "Exact turnaround times, party per-person pricing, shipping rates and bulk unit prices are not published: offer a free quote from Christina instead of guessing.",
 "products": [
  {
   "slug": "mug-good-day-coffee-wine",
   "name": "\"A Good Day Starts with Coffee & Ends with Wine\" Mug",
   "price": 12.5,
   "soldOut": false,
   "categories": [
    "mugs"
   ],
   "description": "White ceramic mug with black coffee-cup and red wine-glass script design. The perfect gift for coffee lovers and wine-night friends.",
   "image": "images/products/mug-good-day-coffee-wine.jpg",
   "customizable": true,
   "questions": [
    "Is this a gift, or a treat for yourself?",
    "Want it as-is, or personalized with a name, date or short message?",
    "Just one, or a set for a group?"
   ]
  },
  {
   "slug": "mug-always-stay-humble-kind",
   "name": "\"Always Stay Humble & Kind\" Inspirational Mug",
   "price": 12.5,
   "soldOut": false,
   "categories": [
    "mugs"
   ],
   "description": "Black and gold script on a white ceramic mug. A gentle daily reminder for teachers, coworkers and friends.",
   "image": "images/products/mug-always-stay-humble-kind.jpg",
   "customizable": true,
   "questions": [
    "Is this a gift, or a treat for yourself?",
    "Want it as-is, or personalized with a name, date or short message?",
    "Just one, or a set for a group?"
   ]
  },
  {
   "slug": "mug-boujee-mama",
   "name": "\"Boujee Mama\" Sassy & Chic Mug",
   "price": 12.5,
   "soldOut": false,
   "categories": [
    "mugs"
   ],
   "description": "Rose-gold script over leopard-print \"MAMA\" lettering. A chic gift for Mother's Day, birthdays and baby showers.",
   "image": "images/products/mug-boujee-mama.jpg",
   "customizable": true,
   "questions": [
    "Is this a gift, or a treat for yourself?",
    "Want it as-is, or personalized with a name, date or short message?",
    "Just one, or a set for a group?"
   ]
  },
  {
   "slug": "mug-luxury-success-fashionista",
   "name": "\"Luxury & Success\" Chic Fashionista Mug",
   "price": 12.5,
   "soldOut": false,
   "categories": [
    "mugs"
   ],
   "description": "Fashion illustration of stacked books, a designer handbag and red-bottom heels. For the boss lady with style.",
   "image": "images/products/mug-luxury-success-fashionista.jpg",
   "customizable": true,
   "questions": [
    "Is this a gift, or a treat for yourself?",
    "Want it as-is, or personalized with a name, date or short message?",
    "Just one, or a set for a group?"
   ]
  },
  {
   "slug": "mug-powered-by-black-women",
   "name": "\"Powered by the Black Women Before Me\" Mug",
   "price": 12.5,
   "soldOut": false,
   "categories": [
    "mugs"
   ],
   "description": "Bold afro-puff silhouette with empowering lettering, honoring the women who paved the way.",
   "image": "images/products/mug-powered-by-black-women.jpg",
   "customizable": true,
   "questions": [
    "Is this a gift, or a treat for yourself?",
    "Want it as-is, or personalized with a name, date or short message?",
    "Just one, or a set for a group?"
   ]
  },
  {
   "slug": "mug-crazy-grandma",
   "name": "\"The Crazy Grandma Everyone Warned You About\" Fun Mug",
   "price": 12.5,
   "soldOut": false,
   "categories": [
    "mugs"
   ],
   "description": "Full-color floral illustration of a fun-loving grandma. A guaranteed laugh for Grandparents Day or birthdays.",
   "image": "images/products/mug-crazy-grandma.jpg",
   "customizable": true,
   "questions": [
    "Is this a gift, or a treat for yourself?",
    "Want it as-is, or personalized with a name, date or short message?",
    "Just one, or a set for a group?"
   ]
  },
  {
   "slug": "mug-ultimate-power",
   "name": "\"The Ultimate Power Mug\" for the Educated, Strong & Fearless",
   "price": 12.5,
   "soldOut": false,
   "categories": [
    "mugs"
   ],
   "description": "Silhouette design listing Educated, Strong, Blessed, Amazing, Fearless, Intelligent, Independent, Confident, Beautiful, Humble, Warrior, Proud.",
   "image": "images/products/mug-ultimate-power.jpg",
   "customizable": true,
   "questions": [
    "Is this a gift, or a treat for yourself?",
    "Want it as-is, or personalized with a name, date or short message?",
    "Just one, or a set for a group?"
   ]
  },
  {
   "slug": "hat-god-stronger-than-cancer",
   "name": "\"My God Is Stronger Than Any Cancer\" Blue Denim Junk Hat",
   "price": 25.0,
   "soldOut": true,
   "categories": [
    "hats",
    "awareness"
   ],
   "description": "Blue denim cap with a faith-and-cancer-awareness patch, pink rhinestones, a pink bow and pink boxing gloves.",
   "image": "images/products/hat-god-stronger-than-cancer.jpg",
   "customizable": true,
   "questions": [
    "What colors, team or organization should it rep?",
    "Is it for an event, a party, or everyday wear?",
    "Do you need one, or matching hats for a group?"
   ]
  },
  {
   "slug": "pillow-delta-natural-choice",
   "name": "\"I Made The Natural Choice\" Delta Sorority-Inspired Pillow (12 x 12 in)",
   "price": 18.0,
   "soldOut": false,
   "categories": [
    "greek",
    "decor"
   ],
   "description": "12-inch square accent pillow with a natural-hair illustration and \"I Made The Natural Choice\" in crimson and black.",
   "image": "images/products/pillow-delta-natural-choice.jpg",
   "customizable": true,
   "questions": [
    "Which organization is it for, and any line name, number or year to add?",
    "Is it a gift for a crossing, graduation or anniversary?",
    "What name, letter or colors would you like?"
   ]
  },
  {
   "slug": "sign-welcome-butterfly",
   "name": "13-Inch Handcrafted Wooden Welcome Sign",
   "price": 20.0,
   "soldOut": true,
   "categories": [
    "decor"
   ],
   "description": "Round wooden \"Welcome\" script sign in navy with 3D blue butterflies. Perfect for the front door or entryway.",
   "image": "images/products/sign-welcome-butterfly.jpg",
   "customizable": true,
   "questions": [
    "What name, letter or colors would you like?",
    "Where will it hang — front door, office, dorm or a gift?"
   ]
  },
  {
   "slug": "sign-ravens-season",
   "name": "\"Ravens Season\" Baltimore Football Sign (14 in)",
   "price": 25.0,
   "soldOut": false,
   "categories": [
    "decor"
   ],
   "description": "Hand-painted 14-inch round helmet sign in purple, black and gold. Ask about a sign for your own team.",
   "image": "images/products/sign-ravens-season.jpg",
   "customizable": true,
   "questions": [
    "What name, letter or colors would you like?",
    "Where will it hang — front door, office, dorm or a gift?"
   ]
  },
  {
   "slug": "paddle-alpha-phi-alpha",
   "name": "Alpha Phi Alpha Fraternity-Inspired Paddle (15 in)",
   "price": 18.0,
   "soldOut": false,
   "categories": [
    "greek",
    "decor"
   ],
   "description": "15-inch black wooden paddle with raised gold Greek letters and lettering. Other fraternities and sororities available on request.",
   "image": "images/products/paddle-alpha-phi-alpha.jpg",
   "customizable": true,
   "questions": [
    "Which organization is it for, and any line name, number or year to add?",
    "Is it a gift for a crossing, graduation or anniversary?",
    "What name, letter or colors would you like?"
   ]
  },
  {
   "slug": "sign-hello",
   "name": "15-Inch Handcrafted Wooden Hello Sign",
   "price": 20.0,
   "soldOut": false,
   "categories": [
    "decor"
   ],
   "description": "Wooden \"hello\" script on a hand-painted orange and red abstract background in a natural wood ring.",
   "image": "images/products/sign-hello.jpg",
   "customizable": true,
   "questions": [
    "What name, letter or colors would you like?",
    "Where will it hang — front door, office, dorm or a gift?"
   ]
  },
  {
   "slug": "letter-l-aka",
   "name": "18-Inch \"L\" AKA-Inspired Wooden Letter",
   "price": 30.0,
   "soldOut": false,
   "categories": [
    "greek",
    "decor"
   ],
   "description": "Pink and green 18-inch letter trimmed with pearls. All letters and all sororities and fraternities available.",
   "image": "images/products/letter-l-aka.jpg",
   "customizable": true,
   "questions": [
    "Which organization is it for, and any line name, number or year to add?",
    "Is it a gift for a crossing, graduation or anniversary?",
    "What name, letter or colors would you like?"
   ]
  },
  {
   "slug": "letter-c-red-crystals-pearls",
   "name": "18-Inch Red Letter \"C\" with Crystals & Pearls",
   "price": 20.0,
   "soldOut": false,
   "categories": [
    "decor"
   ],
   "description": "Red wooden 18-inch letter covered in crystals and pearls. Any letter can be made in your colors.",
   "image": "images/products/letter-c-red-crystals-pearls.jpg",
   "customizable": true,
   "questions": [
    "What name, letter or colors would you like?",
    "Where will it hang — front door, office, dorm or a gift?"
   ]
  },
  {
   "slug": "magnet-breast-cancer-resin",
   "name": "Handmade Resin Breast Cancer Awareness Magnet (4 in)",
   "price": 8.0,
   "soldOut": false,
   "categories": [
    "accessories",
    "awareness"
   ],
   "description": "4-inch octagon resin magnet with pink boxing gloves, a pink bow and rhinestones. Great for awareness events and support gifts.",
   "image": "images/products/magnet-breast-cancer-resin.jpg",
   "customizable": true,
   "questions": [
    "How many do you need — a few, or favors for an event?",
    "Is this for an awareness walk, a fundraiser or a loved one? We can do group quantities."
   ]
  },
  {
   "slug": "bag-tag-aka-pink-green",
   "name": "AKA-Inspired Pink & Green Bag Tag",
   "price": 5.0,
   "soldOut": false,
   "categories": [
    "greek",
    "accessories"
   ],
   "description": "Pink and green word-art bag tag with sorority-inspired words and dates.",
   "image": "images/products/bag-tag-aka-pink-green.jpg",
   "customizable": true,
   "questions": [
    "Which organization is it for, and any line name, number or year to add?",
    "Is it a gift for a crossing, graduation or anniversary?",
    "How many do you need — a few, or favors for an event?"
   ]
  },
  {
   "slug": "bag-tag-aka-pretty-in-pink",
   "name": "AKA-Inspired \"Pretty in Pink & Green\" Bag Tag",
   "price": 5.0,
   "soldOut": false,
   "categories": [
    "greek",
    "accessories"
   ],
   "description": "Bag tag with a natural-hair profile illustration in a pink headband and hoop earrings.",
   "image": "images/products/bag-tag-aka-pretty-in-pink.jpg",
   "customizable": true,
   "questions": [
    "Which organization is it for, and any line name, number or year to add?",
    "Is it a gift for a crossing, graduation or anniversary?",
    "How many do you need — a few, or favors for an event?"
   ]
  },
  {
   "slug": "hat-aka-trucker-junk",
   "name": "AKA-Inspired Trucker Junk Hat",
   "price": 30.0,
   "soldOut": false,
   "categories": [
    "hats",
    "greek"
   ],
   "description": "Pink trucker hat with a distressed denim pocket, 1908 and \"lil bougie\" patches, rhinestones and chain trim.",
   "image": "images/products/hat-aka-trucker-junk.jpg",
   "customizable": true,
   "questions": [
    "What colors, team or organization should it rep?",
    "Is it for an event, a party, or everyday wear?",
    "Do you need one, or matching hats for a group?"
   ]
  },
  {
   "slug": "hat-bad-bougie-blessed",
   "name": "\"Bad, Bougie & Blessed\" AKA-Inspired Trucker Junk Hat",
   "price": 35.0,
   "soldOut": false,
   "categories": [
    "hats",
    "greek"
   ],
   "description": "Green trucker hat with \"Bad Bougie & Blessed Since 1908\" and \"She Is Fearless\" patches and a brim covered in pearls.",
   "image": "images/products/hat-bad-bougie-blessed.jpg",
   "customizable": true,
   "questions": [
    "What colors, team or organization should it rep?",
    "Is it for an event, a party, or everyday wear?",
    "Do you need one, or matching hats for a group?"
   ]
  },
  {
   "slug": "tote-tumbler-betty-olive",
   "name": "Betty in Luxury Olive Tote Bag & Matching 20 oz Tumbler",
   "price": 25.0,
   "soldOut": false,
   "categories": [
    "tumblers"
   ],
   "description": "Matching tote bag and 20 oz tumbler featuring a glam cowgirl illustration. A ready-made gift set.",
   "image": "images/products/tote-tumbler-betty-olive.jpg",
   "customizable": true,
   "questions": [
    "Want a name or a different design on it?",
    "Is it a gift? A tote-and-tumbler set makes a great one."
   ]
  },
  {
   "slug": "tumbler-betty-pink-purse",
   "name": "Betty \"Pretty in Luxury\" Pink Purse Tumbler (20 oz)",
   "price": 27.0,
   "soldOut": false,
   "categories": [
    "tumblers"
   ],
   "description": "20 oz purse-style tumbler with a chain handle and a decorated, ice-look lid.",
   "image": "images/products/tumbler-betty-pink-purse.jpg",
   "customizable": true,
   "questions": [
    "Want a name or a different design on it?",
    "Is it a gift? A tote-and-tumbler set makes a great one."
   ]
  },
  {
   "slug": "hat-denim-cowgirl-pearls",
   "name": "Blue Denim Patchwork Cowgirl Hat with Pearls",
   "price": 35.0,
   "soldOut": false,
   "categories": [
    "hats"
   ],
   "description": "Patchwork denim cowgirl hat finished with pearls and a denim flower. Perfect for trail rides, birthdays and line-dance nights.",
   "image": "images/products/hat-denim-cowgirl-pearls.jpg",
   "customizable": true,
   "questions": [
    "What colors, team or organization should it rep?",
    "Is it for an event, a party, or everyday wear?",
    "Do you need one, or matching hats for a group?"
   ]
  },
  {
   "slug": "hat-boots-on-the-ground",
   "name": "\"Boots on the Ground\" Party Hats",
   "price": 25.0,
   "soldOut": true,
   "categories": [
    "hats"
   ],
   "description": "White cowgirl party hat with a black lace band, a jeweled brooch and rhinestones. Ask about matching hats for your group.",
   "image": "images/products/hat-boots-on-the-ground.jpg",
   "customizable": true,
   "questions": [
    "What colors, team or organization should it rep?",
    "Is it for an event, a party, or everyday wear?",
    "Do you need one, or matching hats for a group?"
   ]
  }
 ]
};
export default KB;
