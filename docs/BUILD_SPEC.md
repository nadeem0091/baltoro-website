# BALTORO — Website Build Brief for Claude Code (v2: marketplace)

> Fine & wholesale gemstones from Gilgit-Baltistan, Pakistan, and a trusted marketplace where verified sellers and buyers from around the world trade gemstones.
> Goal: the most beautiful and most trusted gemstone website in the world.

---

## 0. How to work (read this first)

1. Read this entire brief before doing anything. Save it as `docs/BUILD_SPEC.md` (if I gave it to you as a file, move it there). If you already started from an earlier version of this brief, list what changes and update your plan.
2. Reply with a short plan: final stack with current versions, folder structure, data model summary, the roles & access-control model, the deal state machine (as a simple diagram), the third-party accounts I'll need, and the phases in section 14. **Wait for my OK before writing any code.**
3. Create a concise `CLAUDE.md` in the project root with the rules every future session must follow: brand, design tokens, stack, coding conventions, security rules, and "re-read the relevant section of `docs/BUILD_SPEC.md` before starting each phase".
4. Build phase by phase (section 14). Finish one phase completely before starting the next.
5. At the end of every phase:
   - run typecheck, lint, tests and a production build, and fix every error;
   - take full-page Playwright screenshots of every new page at 390 px, 768 px and 1440 px wide, look at them yourself, critique them honestly against the quality bar (section 4.9), fix what falls short, then screenshot again;
   - tell me in simple words what is done, how to preview it, and what comes next.
6. Make good decisions yourself. Ask me only for accounts/credentials or real business decisions. Log every important choice in `docs/DECISIONS.md`.
7. If the official **frontend-design** plugin/skill is installed, use it for all UI work.
8. Check current versions and docs on npm and official sites; don't rely on memory. Secrets only in `.env` (provide `.env.example`). All scripts must work on Windows (my laptop) and on Linux servers.
9. Talk to me in simple English (Roman Urdu is fine too). I'm not a professional developer: whenever I need to create an account (database, media, email, hosting, domain), give me click-by-click steps.
10. Write real, polished copy in American English (color, jewelry). **Never invent facts about my business** (years in business, awards, certifications, testimonials, team, numbers). Use clearly marked placeholders that I can fill in from the admin panel.
11. Other people's money, identity documents and stones pass through this site. Access control, the deal/payment logic and privacy come first (section 13). Never cut corners there to save time.

---

## 1. The business

- I'm a gemstone dealer from Gilgit-Baltistan, Pakistan. I sell every kind of gemstone: faceted stones, cabochons, rough, crystal/mineral specimens, calibrated parcels and lots, beads and carvings.
- **The site is also a marketplace.** Anyone can open a free account to buy. Approved, verified sellers can open a seller account and list their own stones. BALTORO runs the marketplace, sells its own stones on it, and earns a commission on other sellers' sales.
- I also buy stones directly from miners and sellers ("Sell to BALTORO").
- Buyers: collectors and private clients worldwide; jewelers and designers; dealers, cutters and manufacturers (trade). Key markets: USA, Europe, UAE/Gulf, Hong Kong/China, Thailand, India, and Pakistan.
- I will upload BALTORO's photos, videos, prices and sizes myself, so the admin must be extremely simple and work well from my phone. Sellers will also upload from their phones, often on slow mobile internet in northern Pakistan, so the seller side must be just as simple.
- Success = a buyer in New York, Dubai or Hong Kong feels safe buying a stone they have never touched, from BALTORO or from another seller, because BALTORO stands in the middle.

---

## 2. Brand

- **Name: BALTORO.** Wordmark "BALTORO" with the descriptor "Fine & Wholesale Gemstones". Keep name, tagline, logo and contact details in an admin "Site Settings" global so they can change without code.
- **Meaning:** the Baltoro Glacier in Baltistan leads to Concordia, the "Throne Room of the Mountain Gods", beneath K2 (8,611 m), the world's second-highest peak. Unmistakably Gilgit-Baltistan, easy to say in any language, and "oro" means gold in Italian and Spanish.
- **Tagline:** "Born where the mountains meet."
- **Origin facts you may use** (don't add other factual claims without asking me):
  - Gilgit-Baltistan is where the Karakoram, Himalaya and Hindu Kush ranges meet.
  - Its pegmatites (in the Shigar Valley and around Skardu, Haramosh, Braldu and Nagar) produce aquamarine, tourmaline, topaz, morganite, apatite and museum-grade mineral specimens.
  - Hunza is known for ruby and spinel found in marble.
  - Aquamarine is often called the jewel of Gilgit-Baltistan.
- **Voice:** quiet confidence. Expert, honest and warm, with the hospitality of the mountains. Short sentences. Facts over adjectives. No hype. Every treatment disclosed.
- **Logo:** design an SVG wordmark + monogram. Idea: the K2 silhouette whose ridgeline doubles as the crown facets of a cut gem. It must stay crisp at 16 px (favicon). Add a small secondary signature, the name in Urdu Nastaliq **بلتورو**, rendered as an inline SVG (don't load a whole Nastaliq font for one word). Use it sparingly (footer, Our Story, loading screen), never instead of the English name.

---

## 3. What the world's best gem sites and marketplaces do (my research: apply it)

- **Quiet luxury:** restraint, generous space, the product is the hero (Tiffany & Co., Cartier, Graff).
- **Proof on every stone:** HD photos + a 360° video + the lab certificate, with report numbers buyers can verify on the lab's website (GIA, SSEF, Gübelin, GRS, AGL…).
- **True scale:** macro photos hide size, and serious buyers ask for a scale reference.
- **Dark UI** signals premium; **video on the product page** sells better than stills; a **discreet sticky action bar** appears once the buyer engages.
- Award-winning jewelry sites on Awwwards use **one strong WebGL/3D brand moment**, not 3D everywhere.
- Top dealers offer **private live viewings** and **private/trade client tiers** with their own prices.
- **Treatment disclosure and real provenance** are expected, not optional.
- **Marketplaces:** leading gem marketplaces (e.g. Gem Rock Auctions) accept only approved, verified sellers, check listings, and let buyers and sellers rate each other. Fraud is common in the gem trade, so trust is the product.
- **Escrow-style protection** is the norm for valuable goods: the seller ships only after the buyer's payment is secured; the buyer gets an inspection period after delivery (long enough for a lab test) to accept or reject; the seller is paid on acceptance or when the period ends. Payment-hold terms must be disclosed to sellers up front.
- **Constraint:** Escrow.com doesn't serve Pakistan and Stripe doesn't support Pakistan-registered businesses, so BALTORO runs its own "Secure Deal" process, with manual payment confirmation and payouts at first.
- References to study for inspiration only (never copy): Tiffany & Co., Cartier, Graff, Awwwards jewelry entries such as Floema Jewelry (WebGL brand experience) and Sova Jewelry House, and Gem Rock Auctions for marketplace mechanics (not its look).

---

## 4. Design direction

### 4.1 Concept: "The Vault in the Mountain"
A private gem vault carved into a Karakoram glacier at night: deep obsidian darkness, each stone lit by a single spotlight, glacial blue and moonlight silver in the air, warm gold for welcome. Dark-first, cinematic, calm. Light "ivory gallery" surfaces are used for long reading (Gem Guide, Journal, policies) and to give the home page rhythm.

### 4.2 Color tokens (CSS variables + Tailwind theme)

| Token | Hex | Use |
|---|---|---|
| `--obsidian` | `#0A0A0C` | page background |
| `--basalt` | `#121216` | raised surfaces |
| `--graphite` | `#1D1D22` | cards, borders |
| `--ivory` | `#F3EEE5` | main text on dark; light surface |
| `--mist` | `#A9A9B4` | secondary text on dark |
| `--gold` | `#C6A15B` | accent on dark: hairlines, labels, focus rings, primary button. Use sparingly. |
| `--gold-deep` | `#7A5C26` | gold text on ivory surfaces (for contrast) |
| `--glacier` | `#9FD8DF` | cool accent: links, highlights, altitude UI, Verified Seller mark |

Gem colors are only for color swatches and soft glows behind stones: ruby `#9B1B30`, sapphire `#1F4FA3`, emerald `#0F7A4F`, aquamarine `#7FCFD6`, pink tourmaline `#D9548A`, peridot `#9DBA3A`, spinel `#C2335A`, imperial topaz `#D98A3D`, amethyst `#6E3FA3`, citrine `#E3A428`, garnet `#7A1E2B`.
All text must meet WCAG AA contrast.

### 4.3 Typography (free; load with next/font)
- **Display:** Cormorant Garamond (300/400 + italic): large, airy headlines with tight leading (0.95–1.05).
- **Text & UI:** Jost for body, navigation and buttons.
- **Data:** IBM Plex Mono for carat weights, dimensions, SKUs, per-carat prices, deal amounts and the Gem Passport (a lab-report feel).
- Small-caps labels with wide tracking (0.18–0.24em). Fluid sizes with `clamp()`; hero headline up to ~9rem on large screens; body 17–18 px, line-height 1.6.

### 4.4 Layout & shape language
- 12-column grid, content max ~1440 px, full-bleed media moments, generous negative space.
- Editorial, asymmetric compositions: offset images, overlapping captions, oversized numerals.
- **Facet motif:** a small 45° chamfer on one corner of buttons, image frames, tags and cards (CSS `clip-path`). Subtle and consistent: our signature shape. No pill-shaped "app" UI.
- Hairline dividers (1 px, gold at ~20% opacity), like a jeweler's display case.
- Texture: very subtle film grain; soft radial "spotlight" gradients behind stones; faint **Karakoram topographic contour lines** (SVG) as a brand pattern in the hero, section breaks and footer.

### 4.5 Signature moments (what makes it unforgettable)
1. **Living Gem hero.** A real-time 3D faceted gem (React Three Fiber + drei refraction/transmission material) that turns slowly, catches a light that follows the cursor, and changes species as you scroll or tap: aquamarine → ruby → emerald → sapphire. The headline is the LCP element, not the canvas. Load 3D only after first paint and only on capable devices (WebGL2, no Save-Data, no reduced-motion); otherwise show a poster image or short loop. The admin can switch the hero to a full-screen video of my own footage.
2. **Jeweler's loupe.** On stone images (desktop) the cursor becomes a round 10× loupe that magnifies the stone. Pinch-zoom on mobile.
3. **True-size viewer.** From the stone's mm dimensions, draw its outline to scale next to a fingertip and a coin. Optional "actual size on my screen" mode with a one-time calibration (hold a bank card to the screen; card = 85.6 × 53.98 mm), saved in the browser.
4. **Altitude gauge.** On Our Story, the scroll-progress indicator is an altitude meter climbing from the valley floor to K2's 8,611 m while the Mine-to-Market story plays in pinned scroll scenes. Use only verified elevations; if unsure, show chapter names without numbers.
5. **Color spectrum explorer.** A horizontal band of gem colors; hover or tap a hue to reveal stones of that color.
6. **Gem Passport.** Every stone gets a spec sheet styled like a gemological lab report, plus a downloadable PDF with a QR code linking back to the listing (dealers love sharing these).
7. **Gallery / Dealer view toggle.** The catalog switches between a beautiful image gallery (collectors) and a dense, sortable table (trade buyers).
8. **Origin map.** A stylized dark terrain map of Gilgit-Baltistan (peaks, rivers, valleys, **no political border lines**) with glowing markers for gem localities (Hunza, Nagar, Shigar, Skardu, Haramosh, Braldu), each linking to its stones.

### 4.6 Motion
- One orchestrated page-load sequence (wordmark → headline lines rise in → media settles from scale 1.06 to 1), not random animations everywhere.
- GSAP + ScrollTrigger + SplitText for scroll storytelling (GSAP and all its plugins are free, including for commercial use). Motion (Framer Motion) for UI state. Lenis smooth scroll on the public site only.
- Hover: a soft specular sheen sweeps across product cards following the cursor; images ease-zoom slightly; primary buttons are subtly magnetic. Custom cursor on desktop only.
- Card → stone page: shared-element image transition (View Transitions API where supported, graceful fallback).
- Durations 300–900 ms with custom easing, e.g. `cubic-bezier(0.22, 1, 0.36, 1)`. Nothing bouncy or cartoonish.
- Respect `prefers-reduced-motion` everywhere (fades only, no auto-rotation, no scroll hijacking). Animation must never hide content from search engines or delay first paint.

### 4.7 Product imagery (photos won't be perfect)
BALTORO and other sellers will upload phone photos and videos with mixed backgrounds (white, black, grey, in hand, on tweezers). The site must still look premium:
- Fixed aspect ratios (4:5 cards, 1:1 thumbnails), `object-fit: cover`, a consistent dark "stage".
- A subtle unifying treatment (vignette + grain) so mixed photos feel like one collection.
- Auto-optimized sizes and formats (AVIF/WebP), blur placeholders, lazy loading.
- **Strip GPS/EXIF metadata** from every upload (security: gem dealers and sellers are targets for theft).
- Optional subtle logo watermark on all listing images (on/off in Site Settings); it also protects sellers' photos from being copied.
- Videos come straight from phones (MP4/MOV, including iPhone HEVC). They must play in every browser, start fast, loop muted on the stone page, and get an automatic poster frame, so use a media service that transcodes (section 5).
- Stones without photos get an elegant faceted SVG placeholder tinted in the gem's color. Never a broken image.

### 4.8 Never
- The generic "AI template" look: purple/blue gradients, glassmorphism everywhere, Inter/Roboto/system fonts, pill buttons, emoji icons, chunky stock icons.
- Auto-advancing carousels, pop-ups on arrival, fake countdowns or fake scarcity, fake reviews, invented trust badges or "as seen in" logos.
- Copying another brand's logo, photos, text or signature design. References are inspiration only.
- Clutter. If a section doesn't help a buyer trust us or find a stone, cut it.

### 4.9 Quality bar: check every screen against this
- Would it sit comfortably next to Cartier, Graff or Tiffany & Co.? Could it win an Awwwards Site of the Day?
- Is the stone the hero on every screen?
- Within 5 seconds, is it clear what we sell, where we're from, and how to buy or sell safely?
- Mobile-first: flawless at 390 px, thumb-friendly, sticky bottom action bar on stone pages.
- Lighthouse mobile ≥ 90 for Performance, Accessibility, Best Practices and SEO; LCP < 2.5 s; CLS < 0.1; INP < 200 ms.
- WCAG 2.2 AA: full keyboard navigation, visible focus states, alt text on every image.

### 4.10 A marketplace that still feels like a jewelry house
- Every listing uses the same card, stage and typography whoever the seller is. Seller attribution is quiet ("Sold by [shop name]" + a small mark), never louder than the stone.
- Three custom SVG marks, used consistently: **Verified Seller** (glacier), **BALTORO stone** (gold monogram), **BALTORO Verified** (gold seal: physically inspected by us).
- Seller storefronts look like boutique pages inside BALTORO (banner, story, collection), not like a classifieds profile.
- Buyer and seller dashboards use the same tokens but are calm and functional: lighter motion, larger tap targets, clear step trackers.
- Default sort favors listings with video, verified sellers and BALTORO Verified stones (configurable), so the site stays beautiful as it grows.

---

## 5. Tech stack (verify current stable versions first)
- **Next.js (App Router) + TypeScript + Tailwind CSS v4.**
- **Payload CMS 3**, installed inside the same Next.js app, as my admin panel at `/admin` and the backend for users, listings, deals and messages. Start with `npx create-payload-app@latest` and PostgreSQL; check which official template fits best (the website template is a good base; borrow only what we need from the ecommerce template/plugin).
- **PostgreSQL** (Neon or Supabase).
- **Auth:** Payload auth on a `users` collection: email + password, email verification, password reset; optional "Continue with Google" if it integrates cleanly. Roles and per-document access control in Payload (section 9.1).
- **Media:** Cloudinary for images and video (auto format/quality, video transcoding including HEVC, posters, watermark overlays), or a better-integrated alternative for Payload if you find one. Explain the trade-off in `DECISIONS.md`.
- **Private files:** ID documents, payment proofs and payout details live in private storage with short-lived signed URLs and owner-only access. Never on the public CDN.
- **Messaging:** database-backed threads; near-real-time via polling or server-sent events is enough.
- **Scheduled jobs:** Payload jobs queue (or platform cron) for reservation/payment deadlines, inspection-period reminders and auto-accept, saved-search alerts, and daily currency rates.
- **Notifications:** email via Resend (branded templates) + an in-site notification center. Design it so a WhatsApp channel can be added later.
- **Animation & 3D:** GSAP (+ ScrollTrigger, SplitText), Motion, Lenis, React Three Fiber + drei (+ subtle postprocessing bloom).
- **Forms:** zod validation, Cloudflare Turnstile, rate limiting.
- **i18n-ready:** next-intl + Payload localization. Launch in English. Every string in the seller area and the Sell hub must be translatable, because an Urdu (RTL) version comes soon after launch; Arabic and Simplified Chinese for buyers later.
- **PDF:** server-generated Gem Passport, buyer invoices and seller payout statements (e.g. @react-pdf/renderer), with QR codes where useful.
- **Analytics:** privacy-friendly (Plausible or Umami) with events for WhatsApp click, message sent, offer made, checkout started, payment proof uploaded, seller application, listing submitted.
- **Hosting:** deploy-ready for **Vercel Pro** (Vercel's free Hobby plan doesn't allow commercial use) **or** a VPS with Docker. Document both.
- **Payments:** see section 8.

---

## 6. Site map
- **Home** (6.1)
- **Collection:** all stones with filters (7.3), plus landing pages per gem type (`/gems/aquamarine`), color (`/color/blue`), origin (`/origin/shigar-valley`) and form (faceted, cabochons, rough, specimens, parcels, beads & carvings).
- **Stone page** (7.2)
- **Sellers:** directory of verified sellers + a storefront per seller (9.8)
- **Sell:** hub with two paths: open a seller account, or sell directly to BALTORO (section 11)
- **Trade:** wholesale landing, application, trade catalog (section 10)
- **Our Story:** Gilgit-Baltistan, Mine-to-Market, altitude gauge, origin map, responsible sourcing (content from me)
- **Gem Guide:** one rich page per gem (properties, colors, origins, treatments, care, birthstone, buying tips) + Journal articles, in the ivory reading layout. Write drafts from reliable sources (e.g. GIA's Gem Encyclopedia), keep facts conservative, and save them as drafts for my review.
- **Private Viewing:** book a live video viewing of BALTORO stones (WhatsApp/Zoom) with a time-zone-aware picker
- **Cart & checkout** (section 8)
- **Account:** buyer area (9.2) and seller area (9.5)
- **Contact:** WhatsApp, email, phone, address (from Site Settings) + form
- **Policies (drafts for my review; I'll have a lawyer check them):** shipping, returns, authenticity, treatment disclosure, privacy (including ID verification data), terms, Marketplace Terms, Seller Agreement (including payment-hold and inspection terms), Buyer Protection (Secure Deal), Fees, Prohibited Items, Disputes
- **Search:** instant search across stones, sellers and guides
- **404:** on-brand ("This stone hasn't been found yet.")

### 6.1 Home (top to bottom)
1. Slim announcement bar (editable), e.g. "Secure Deal buyer protection · Insured worldwide shipping".
2. Header: centered BALTORO wordmark; Collection (mega-menu with gem types, color spectrum, forms), Sellers, Trade, Sell, Our Story, Gem Guide; on the right: search, currency, wishlist, cart, messages (when signed in), account. Transparent over the hero, solid obsidian with blur on scroll. Elegant full-screen menu on mobile.
3. Hero: Living Gem + "Born where the mountains meet." + "Fine and wholesale gemstones from Gilgit-Baltistan, and a trusted marketplace for verified sellers worldwide." + buttons "Explore the Collection" / "Start Selling".
4. Trust line (items editable in Site Settings; I will confirm each claim is true before launch): Verified sellers only · Secure Deal buyer protection · Every treatment disclosed · Insured worldwide shipping.
5. Shop by Gem: horizontal gallery of gem types with counts.
6. Color spectrum explorer.
7. New Arrivals: cards, with video playing on hover.
8. "From the Roof of the World": story teaser with contour lines + origin map, linking to Our Story.
9. "How Secure Deal works": four calm steps (pay BALTORO → seller ships → you inspect → seller gets paid).
10. Featured verified sellers (hidden until there are some).
11. Trade band: "For jewelers & dealers: calibrated parcels, rough and specimens at trade prices."
12. Sell band: "Have stones to sell? Open a seller account and reach buyers worldwide, or sell directly to BALTORO."
13. Gem Guide / Journal highlights.
14. Testimonials: admin-managed, real ones only; hidden when empty.
15. Newsletter "New arrivals, first look" + WhatsApp channel link.
16. Footer: contour pattern, Nastaliq signature, contacts, links, policies, socials.

---

## 7. Stones (listings)

### 7.1 Data (Payload collection `stones`, grouped in admin tabs)
- **Basics:** title (auto-suggested from specs, e.g. "4.21 ct Oval Aquamarine"), slug, SKU (auto, e.g. `BAL-AQ-00012`), seller (relation; default BALTORO), listing status (Draft / Pending review / Changes requested / Live / Paused / Reserved / Sold / Rejected / Hidden), featured, new arrival, short description, rich description.
- **Media:** images (multi-upload, drag to reorder, first = cover), videos, "360° video" flag, optional daylight vs warm-light images, certificate PDF.
- **Specs:** gem type, variety, form (Faceted / Cabochon / Rough / Specimen / Parcel / Bead / Carving), shape (Round, Oval, Cushion, Emerald, Pear, Marquise, Heart, Trillion, Square, Baguette, Asscher, Radiant, Fancy, Freeform), carat weight (2 decimals), grams (rough/specimens), dimensions L × W × D (mm), pieces + total weight (parcels), main color + hex swatch, clarity (Loupe clean / Eye clean / Slightly included / Included / Opaque), transparency/luster (optional).
- **Nature (required):** Natural / Lab-created / Imitation. By default the marketplace allows natural stones only; a setting can allow clearly labeled lab-created stones. Imitations are never allowed.
- **Treatment (required, always shown):** None / Heated / Oiled / Resin or polymer filled / Glass filled / Diffused / Irradiated / Dyed / Coated / Other, plus notes.
- **Origin:** country, region, locality (relation to `origins`), mine (optional). "Unknown" is allowed; origin is never guessed.
- **Certificate:** lab (GIA, SSEF, Gübelin, GRS, AGL, Lotus, IGI, local lab, other), report number, PDF, verification link.
- **BALTORO Verified:** inspected-by-BALTORO flag, date, inspector, notes, inspection photos, optional lab report.
- **Pricing:** price + currency (USD or PKR, so local sellers can price in rupees; buyers see their chosen display currency); pricing unit (per stone / per carat / per gram / per kg / per lot); auto price-per-carat; quantity available (parcels/beads); "Accept offers" + private minimum offer (offers below it are auto-declined); "Price on request" (BALTORO and Trusted sellers only); optional compare-at price (only for genuine reductions).
- **Trade:** trade prices per tier, MOQ, trade-only flag.
- **Shipping from:** country and city.
- **Stats** (shown to the seller): views, saves, messages, offers.
- **SEO:** meta title/description (auto defaults), OG image (auto-generated if empty).

Supporting collections: `gemTypes` (name, optional Urdu name, image, accent color, Mohs hardness, birthstone, guide content), `origins` (name, map position, story, photos), `testimonials`, `posts` (Journal), `pages`, plus the marketplace collections in sections 8–9 (orders, deals, offers, threads, messages, reviews, payouts, disputes, reports, seller applications, notifications).
Wherever practical, I must be able to add new choices myself (e.g. a new gem type or treatment) without code.

### 7.2 Stone page
- **Media stage:** spotlight background; gallery with jeweler's loupe; video (autoplays muted when in view); 360° video; true-size viewer; certificate preview.
- **Action panel** (sticky on desktop, bottom bar on mobile): title; key specs in mono ("4.21 ct · 11.2 × 9.1 mm · Oval"); origin; nature and treatment badges; marks; price in the selected currency + per-carat price, or "Price on request"; status.
  Actions: **Buy with Secure Deal** (primary; adds to cart) · **Make an offer** (if enabled) · **Message seller** · **Request a video** · wishlist · share. BALTORO stones also get **Ask on WhatsApp** (pre-filled with SKU + link) and **Book a private viewing**.
- **Sold by** card: logo, shop name, Verified Seller mark, location, rating, completed sales, typical response time, "Visit shop".
- **Buyer protection note:** "Pay BALTORO, not the seller. The seller is paid only after you accept the stone. N-day inspection period after delivery." (N from settings.)
- Third-party sellers' phone numbers, emails and WhatsApp are never shown. WhatsApp buttons always go to BALTORO.
- **Gem Passport** (lab-report style) + "Download Passport (PDF)". On other sellers' stones it says "Details declared by the seller" unless the stone is BALTORO Verified.
- Origin block (locality, map pin, short story) + a gem education snippet from the gem type.
- More from this seller, related stones, recently viewed.
- **Sold stones stay online** marked "Sold" (a track record builds trust) with a "Find me a similar stone" button; they are excluded from default listings.

### 7.3 Collection page
- Filters: gem type, color (swatches), form, shape, carat range, price range, origin, nature, treatment (incl. "untreated only"), certified only, seller (BALTORO / verified sellers / a specific seller), BALTORO Verified only, ships from, availability. Sort: recommended, newest, price, carat.
- Instant, URL-synced filtering (shareable links), result count, removable filter chips, elegant mobile filter sheet.
- Gallery view (default) / Dealer view (sortable table) toggle.
- Card: 4:5 media with facet corner, second image or video on hover, cursor sheen, serif name, mono specs, origin, treatment badge, quiet "Sold by" line with marks, price, quick wishlist / cart.
- "Load more" with SEO-friendly paginated URLs.

---

## 8. Buying & Secure Deal (how money moves)

Phase 1 has no card checkout. Escrow.com and Stripe aren't options for a Pakistan-based business, so BALTORO is the trusted middle: buyers pay BALTORO, and sellers are paid by BALTORO after the buyer accepts the stone.

- **Cart & checkout:** the cart groups stones by seller. Checkout creates one **Order** (what the buyer pays) split into one **Deal** per seller (what each seller fulfils and is paid for), with combined shipping for several stones from the same seller. Buying, offers and messaging need an account with a verified email; guests can still ask about BALTORO stones via WhatsApp or the contact form.
- **Secure Deal steps** (a server-side state machine; every step notifies buyer, seller and me, and shows in a step tracker on the order/deal page):
  1. **Awaiting payment.** Stones are reserved for N hours (setting). The buyer pays BALTORO using the methods on the "How to pay" page (from Site Settings, e.g. bank wire/SWIFT, Payoneer, local bank transfer, JazzCash/Easypaisa) and uploads the payment proof/reference.
  2. **Paid.** I confirm the money has arrived. Only now is the seller told to ship.
  3. **Shipping.** *Route A (default):* the seller sends the stone to BALTORO; we inspect it against the listing (photos, notes, optional lab test) and ship it insured to the buyer. *Route B (Trusted sellers, only if I allow it):* the seller ships directly to the buyer, insured and with tracking. Shipping fees come from an admin table (by destination and declared value) for Route A; Route B sellers set their own.
  4. **Delivered.** The inspection period (default 7 days, setting) starts at delivery, not during transit. The buyer clicks **Accept** or **Report a problem**. No response → a reminder 24 h before the end → auto-accept.
  5. **Completed.** Payout due to the seller = price − commission − agreed fees. I pay through the seller's payout method and record the reference; the seller sees it in Earnings and gets a payout statement.
  - **Dispute:** the buyer explains with photos/video; I mediate in the deal thread; outcome is a refund after the stone comes back in the same condition, a partial refund, or release to the seller. The payout stays on hold until it's resolved.
  - **Timeouts:** unpaid orders auto-cancel and the stones go live again; if a seller doesn't ship within N days, the deal is cancelled and the buyer refunded.
- **BALTORO's own stones** use the same flow, without the commission and payout steps.
- **Offers:** the buyer offers a price with an expiry; the seller accepts, counters or declines; offers below the private minimum are auto-declined; an accepted offer can be checked out at that price for N hours.
- **Documents:** auto-generated PDF invoice for the buyer (wording to be confirmed with my accountant) and payout statements for sellers.
- **Money handling:** amounts stored as integers in minor units with a currency code, calculated only on the server; every money or status change is written to an audit log.
- **Ready for automation later:** a payment-provider interface for the order payment step and the payout step, so a gateway can be plugged in when one is available to my business (e.g. a Pakistan-supported gateway such as PayFast or Safepay for card payments, Payoneer for payouts; check their current terms). Don't build it now.
- **Currency:** display currencies USD, EUR, GBP, AED, HKD, CNY, THB, INR, PKR, with daily rates from a free API that covers all of them (including PKR and AED) and manual override in the admin. Deals settle in the listing's currency unless I change it. Note on the page: "Prices in other currencies are approximate."
- **Shipping:** insured worldwide shipping information, editable in the admin.

---

## 9. Marketplace: accounts, sellers, listings, trust

### 9.1 Accounts & roles
- One `users` collection with roles: Owner, Staff, Buyer (everyone), Seller (after approval), Trade (after approval). A user can hold several roles.
- Sign-up: email + password with email verification; optional Google sign-in. A phone/WhatsApp number is required for sellers and at checkout.

### 9.2 Buyer area (`/account`)
- Overview; orders & deals (step tracker, documents, Accept / Report a problem); messages; offers; wishlist; **saved searches with email alerts** ("tell me when an unheated 3–5 ct aquamarine is listed"); reviews; addresses; settings (currency, language); "Start selling".

### 9.3 Becoming a seller
- Application: shop name, about, city and country, phone/WhatsApp, seller type (miner / dealer / cutter / collector / company), specialties, ID document (CNIC or passport) + a selfie holding it, optional business documents, payout method (bank IBAN, JazzCash/Easypaisa, Payoneer, international wire), and acceptance of the Seller Agreement and fees.
- I approve (Verified Seller mark), reject with a reason, or ask for more information. Emails at each step.
- Seller levels: **New** (every listing is reviewed by me before going live; limit on active listings; Route A only) → **Trusted** (auto-publish; Route B if I enable it). I can suspend or ban; a suspended seller's listings disappear.

### 9.4 Listing rules & moderation
- Sellers add stones with a mobile-first wizard: photos & video → what is it → size → nature & treatment → price → review. Before publishing it shows "You'll receive $X after BALTORO's commission".
- Required: at least 3 photos (setting), gem type, form, weight, dimensions (cut stones), nature, treatment disclosure, price.
- New sellers' listings, and key-fact edits by non-trusted sellers (gem type, nature, treatment, weight, photos), go to my review queue: approve / request changes (with notes) / reject.
- Fraud checks: flag photos that duplicate other listings (perceptual hash), price outliers, and brand-new accounts listing high-value stones.
- "Report this listing" on every stone.

### 9.5 Seller area (`/account/selling`)
- Overview (live and pending listings, views, messages, open offers, deals in progress, earnings pending and paid), Listings (add, edit, duplicate, pause, mark sold), Messages, Offers, Deals (actions: mark shipped + tracking, upload documents), Earnings & payouts, Reviews, Storefront (logo, banner, story, specialties), Payout details, Help (photo/video guide, disclosure rules, fees).
- Very simple English, every string translatable (Urdu version soon after launch).
- Must work on cheap Android phones and weak connections: compressed, chunked/resumable uploads with retry.

### 9.6 Messages
- Buyer ↔ seller threads per stone and per deal, with photos and videos; unread badges; email notifications (throttled into digests).
- Until a deal is paid, phone numbers, emails, WhatsApp/Telegram links and URLs in messages are automatically masked (setting), with a gentle note: "Deals outside BALTORO aren't protected."
- I can read threads when handling a dispute or report (stated in the terms). Report button on messages and users.

### 9.7 Reviews & reputation
- After a completed deal, buyer and seller rate each other (1–5 + comment; buyers rate accuracy of description, communication and shipping). Seller ratings are public; buyer ratings are visible to sellers only. Sellers can reply once.
- Only completed deals can be reviewed. I can hide reviews that break the rules but never edit them.
- Seller profile shows rating, completed sales, member since, response time, Verified Seller mark and location.

### 9.8 Sellers directory & storefronts
- `/sellers`: verified sellers with filters (country, specialty, rating).
- `/sellers/[slug]`: banner, logo, name, marks, location, story, specialties, stats, reviews, and live stones with filters.

### 9.9 Commission & fees
- Commission % with a global default plus overrides per seller level, per seller and per category (e.g. rough vs cut). Shown to sellers before they list and on every deal.
- Built but switched off: paid featured listings and seller subscription plans, so I can turn them on later.
- Reports: sales volume, commission earned, payouts due and paid, by month, with CSV export.

---

## 10. Trade (wholesale) portal
- Landing page: who it's for, what they get (trade prices, calibrated parcels, rough, first look at new arrivals, priority viewings), how to apply.
- Application: business name, type (jeweler / designer / dealer / cutter / manufacturer / retailer), country, website/social, expected monthly volume, gems of interest, optional documents.
- I approve or reject in the admin → automatic welcome email → Trade role on their account.
- Approved buyers see trade prices, trade-only stones and parcels, MOQs, Dealer view by default, downloadable price lists (CSV/PDF) of what they're allowed to see, and new-arrival alerts by gem type.
- Trade tiers (e.g. Trade, Trade Plus) with different prices, managed in the admin. Sellers can optionally set trade prices on their own listings.
- **Request-a-quote basket:** a request with stones from several sellers splits into one request per seller.
- **Trade prices must never leak:** enforce access on the server/API, and keep them out of page source, sitemaps, structured data and OG images.

---

## 11. Sell hub (`/sell`)
Two clear paths on one beautiful page:
- **Open a seller account:** list your stones on BALTORO. How it works, fees, Secure Deal, what sellers must disclose, seller protection, FAQ, "Apply now".
- **Sell directly to BALTORO:** a fast-offer form for miners, dealers and collectors (name, WhatsApp/phone, email, country/region, gem type, form, approximate weight and quantity, asking price (optional), notes, photos + videos, consent). Submissions land in the admin with a status (New / Reviewing / Offer made / Bought / Declined) and notify me.
- Works on basic phones and slow connections; Urdu version soon after launch.

---

## 12. Admin panel (for me: must be dead simple)
- Payload admin at `/admin`, branded BALTORO (logo, dark theme, gold accent).
- **Dashboard queues:** seller applications, listings to review, payments to confirm, stones arriving at BALTORO for inspection, disputes, reports, payouts due, Sell-to-BALTORO submissions, trade applications. Plus a big "Add stone" button.
- **Deals ledger** with filters and one-click actions: confirm payment, mark received at BALTORO, record inspection, mark shipped (tracking), refund, release payout (record reference).
- Adding a BALTORO stone from my phone should take under 2 minutes. Required: gem type, form, weight, price or "Price on request", nature, treatment, one photo. Everything else is optional; title, SKU, alt text and SEO are auto-filled.
- "Duplicate stone", quick status changes from the list view, bulk CSV import/export.
- Drag-and-drop multi-upload, reorder images, video upload with a progress bar. Uploads must survive slow, unstable mobile internet (I'm in Gilgit-Baltistan): chunked/resumable uploads with clear retry.
- **Users:** roles, seller level, suspend/ban, internal notes, verification documents (private).
- **Site Settings** (global): brand name, tagline, logo, WhatsApp, email, phone, address, socials, WhatsApp channel, announcement bar, trust-line items, payment-methods text, shipping text, watermark on/off, currency overrides, hero mode (3D gem / video) + hero video.
- **Marketplace Settings** (global): commission rules, inspection period, auto-accept, payment and shipping deadlines, reservation hours, message masking, natural-only, minimum photos, new-seller limits, shipping-fee table, Route B permission, retention period for ID documents.
- Roles in the admin: Owner (everything), Staff (stones, moderation, messages; no payouts or settings).
- Audit log of every money and status change (who, what, when).
- Saving updates the live site within seconds (on-demand revalidation).
- Write `docs/ADMIN_GUIDE.md` in very simple English: add a stone, upload a video, approve a seller, review a listing, confirm a payment, record an inspection, release a payout, handle a dispute, change the WhatsApp number, plus photo/video tips for gems.

---

## 13. SEO, performance, accessibility, security
- **SEO:** server-rendered pages; clean URLs (`/gems/aquamarine/4-21-ct-oval-aquamarine-bal-aq-00012`); metadata + canonicals; `sitemap.xml` + `robots.txt`; JSON-LD (Organization, Product + Offer with availability, BreadcrumbList, Article, FAQ on guides); auto-generated branded OG images per stone; hreflang once languages are added.
- **Performance:** next/image with correct sizes; font subsetting/preload; lazy video and 3D; code-split heavy libraries; aggressive caching; zero layout shift.
- **Access control everywhere** (Payload access functions + server checks): sellers see and edit only their own listings, deals, payouts and messages; buyers only their own orders and messages. Prove it with tests.
- **Deals are a server-side state machine:** only valid transitions; prices, commission and payouts are computed on the server, never trusted from the browser.
- **Private data:** ID documents, payment proofs and payout details in private storage with short-lived signed URLs, owner-only access, retention period from settings, never written to logs.
- Email verification before messaging, buying or selling; rate limits on sign-up, login, messages and offers; new accounts can't post links; Turnstile on public forms; upload type/size limits; secure headers (CSP, HSTS); secrets only in env; documented daily database backups.
- 2FA (authenticator app) for Owner and Staff accounts, if feasible.
- Trade prices and sellers' minimum offers must never leak (server-side checks; not in page source, sitemaps, structured data or OG images).
- **Privacy:** consent banner only if the analytics require it; privacy policy covering ID verification.
- **Tests (Playwright end-to-end):**
  - browse → filter → stone → buy a BALTORO stone → payment confirmed → shipped → accepted;
  - seller journey: apply → approve → list → approve listing → buyer makes an offer → accept → checkout → payment confirmed → stone received and inspected at BALTORO → shipped → delivered → accepted → payout recorded;
  - dispute path; auto-accept after the inspection period; message masking;
  - access control: seller A can't see seller B's deals or payouts; a buyer can't see another buyer's orders;
  - trade apply → approve → see trade prices; Sell-to-BALTORO submission; admin adds a stone.

---

## 14. Build phases
0. **Plan:** read, plan (including the roles/access model and the deal state machine as a diagram), wait for my OK. Init git, `CLAUDE.md`, `docs/`.
1. **Foundation:** Next.js + Payload + Postgres + media service; users and roles skeleton; design tokens, fonts, textures (grain, contour lines), header/footer/menus, core components with facet corners, motion setup. Seed ~24 realistic sample stones across gem types (some from 2–3 sample sellers) with SVG placeholders, clearly marked as samples and easy to delete. **Show me screenshots and get my feedback on the look before continuing.**
2. **Catalog:** collection page (filters incl. seller filters, gallery/dealer views), stone page (media stage, loupe, video, true-size viewer, Sold-by card, marks, Gem Passport + PDF), gem-type/color/origin/form landing pages, search.
3. **Home & story:** Living Gem hero with fallbacks, color spectrum, all home sections, Our Story with altitude gauge, origin map. **Show me screenshots of the home page before continuing.**
4. **Accounts & buying:** sign-up/login, buyer area, wishlist, saved-search alerts, cart & checkout, Secure Deal for BALTORO's own stones, "How to pay", notifications, currency switcher, WhatsApp. **We can go live at this point with BALTORO's own stones while the marketplace is being built.**
5. **Marketplace selling:** seller applications & verification, seller area, listing wizard & moderation, storefronts & sellers directory, messages & offers, third-party deals (Routes A and B), inspection period & auto-accept, disputes, commission, payouts ledger, reviews, reports, fraud checks.
6. **Trade portal:** applications, approval, tiers, trade pricing, trade catalog, price lists, alerts, quote requests.
7. **Sell hub, Gem Guide, Journal, policies (incl. marketplace drafts), contact, 404.**
8. **Polish & hardening:** start with a security review of access control and money flows; then SEO, performance, accessibility audit, analytics, the full test suite, and a final screenshot review of every page at all three sizes.
9. **Launch kit:** deployment guides (Vercel Pro and VPS/Docker), domain + email setup steps, `docs/ADMIN_GUIDE.md`, `docs/SELLER_GUIDE.md` (very simple, ready for Urdu translation), launch checklist.

---

## 15. Definition of done
- Every page in section 6 works beautifully on mobile and desktop and passes the quality bar (4.9).
- I can add a stone with photos, video, price and size from my phone and see it live within seconds.
- A seller can apply, get approved, list a stone from a phone, sell it through Secure Deal and see the payout recorded. A buyer can buy, track the deal, and accept or report a problem.
- Messages, offers, reservations, trade applications and Sell-to-BALTORO submissions reach the right people by email and in the admin.
- Access-control and deal-flow tests pass.
- `README.md` (setup on Windows, env vars, run, deploy), `docs/ADMIN_GUIDE.md`, `docs/SELLER_GUIDE.md` and `docs/DECISIONS.md` are complete and accurate.
