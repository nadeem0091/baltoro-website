# BALTORO — Update 02 + 03 (combined)

> Launch fixes and performance, gem sub-types, a much richer color system, a living worldwide origins map, a deep researched Gem Guide, and upgrades from the live-site review.
> The website is built and live at https://baltoro-website.vercel.app and I like it. Keep everything that isn't mentioned here as it is.

---

## 0. How to work

1. Read this whole file first. Save it as `docs/UPDATE_02_03.md` and add one line to `CLAUDE.md`: "Update 02+03 (launch fixes, sub-types, colors, origins map, Gem Guide, new features): read `docs/UPDATE_02_03.md` before working on these areas."
2. **Back up the database before any data change.** Every migration must be reversible. Keep all existing stones, listings, users, deals and URLs working (old URLs → 301 to the new ones). Show me before/after counts after each migration.
3. Reply with a plan first: the performance plan, the taxonomy model, the color model, the origins & map model, the Gem Guide data model, the migrations, the research workflow, the batch list and the order of work (section 10). **Wait for my OK.**
4. Everything in `docs/BUILD_SPEC.md` still applies: design system, quality bar (4.9), "never invent facts", simple-English updates for me, tests and screenshot reviews at 390 / 768 / 1440 px at the end of each part.
5. Measure performance before and after every change that affects it, using Lighthouse (mobile and desktop), and keep the numbers in `docs/PERF.md`. New features in this update (map, color explorer, guides) must not push us below the targets in Part A.
6. All research in this update follows the rules in section 9. This is a long job across many sessions: keep progress in `docs/research/STATUS.md` (done, next, open questions) so any new session can continue where the last one stopped.

---

## 1. What the live-site review found (31 Oct 2026)

I had the live site reviewed on desktop and mobile, measured with PageSpeed Insights, and compared it with the best marketplaces for valuable goods (Chrono24, 1stDibs, Catawiki, Gem Rock Auctions, Etsy) and with Baymard Institute's e-commerce UX research.

**Working well, keep it:**
- The look is premium and consistent: dark "vault" design, serif headlines, facet-cut buttons, SVG gem illustrations, ivory reading sections.
- Accessibility 100, Best Practices 100, SEO 100 in PageSpeed Insights. Titles, descriptions, canonicals, sitemap, robots.txt and Product JSON-LD are in place.
- The stone page is strong: true-size viewer, Gem Passport with PDF, treatment and nature badges, "Sold by" card, report link, Secure Deal explanation.
- Rich collection filters and a Gallery/Dealer toggle; typo-tolerant search ("aquamarin" finds aquamarine).
- The mobile menu is clear and elegant; "How Secure Deal works" explains buyer protection in four simple steps.

**Problems found:**
- **Performance 64 (mobile and desktop).** First and largest paint are fast (mobile 1.2 s, desktop 0.3 s), but **Total Blocking Time is 22,370 ms on mobile and 25,410 ms on desktop**, and Lighthouse warned: "The page loaded too slowly to finish within the time limit." Flagged audits: render-blocking requests, forced reflow, network dependency tree, legacy JavaScript, minimize main-thread work, reduce JavaScript execution time, reduce unused JavaScript.
- **Heavy HTML:** `/collection` is about 615 KB of HTML for only 21 stones; category and origin pages are about 250–310 KB; a stone page is about 240 KB.
- **Footer shows admin placeholders to the public:** WhatsApp, Email, Phone and Address all say "Add in Site Settings".
- **Sample data looks real:** the three sample sellers (Atelier Mira Gems, Indus Mineral House, Karakoram Cutting Works) have no "sample" mark on the home page.
- **Accessible text:** the home H1 reads "Born wherethe mountainsmeet." (split-line spans without spaces); the seller page H1 reads "Indus Mineral HouseVerified Seller".
- **No search in the mobile header** (only Menu and Bag).
- **Search misses common queries:** "pakistan", "unheated" and "pink stone" return no results.
- **No shipping cost or delivery time on stone pages.**
- **Sign-in is email + password only.**
- **Gem Guide shows 14 "Guide in preparation" tiles and an empty Journal publicly.**
- **Colors:** the menu shows only 9 colors and the filters 13.
- **Collection header takes about a third of the first screen**, so products start low.
- **Mobile announcement bar is cut off** ("…INSURED W…").
- **Mobile sticky Buy bar:** in the test it stayed below the screen after scrolling past the main button. Verify on a real phone.
- The new pages from this update (`/origins`, `/colors`, `/gems`) don't exist yet.

---

## 2. Part A — Must fix before launch

**A1. Performance (top priority).** Targets: Lighthouse mobile Performance ≥ 90, Total Blocking Time < 200 ms, LCP < 2.5 s, INP < 200 ms, CLS < 0.1, and no "loaded too slowly" warning.
- Profile the home page and a stone page (Chrome Performance panel and Lighthouse). Find every long task and its source.
- **Living Gem hero:**
  - Render on demand. Stop the loop when the canvas is off-screen (IntersectionObserver) or the tab is hidden (visibilitychange).
  - Cap at about 30 fps, keep DPR ≤ 1.5, use simpler materials, and no post-processing on mobile.
  - Load it only after the page is idle, and only on capable devices: no Save-Data, no reduced-motion, reasonable `hardwareConcurrency`/`deviceMemory`, and not a software WebGL renderer (SwiftShader, llvmpipe). Otherwise show the static SVG/poster.
- **Scroll and animation code:** no layout reads (`getBoundingClientRect`, `offset*`) inside scroll or requestAnimationFrame loops. Animate only transforms and opacity. Batch reads and writes, and follow GSAP ScrollTrigger performance guidance.
- **JavaScript:**
  - Ship modern JavaScript only (no legacy polyfills).
  - Code-split so three.js/R3F load only where the 3D appears, GSAP plugins only where used, and map/PDF code only on their pages.
  - Remove unused JavaScript and add production source maps.
- **Render-blocking:** subset and preload fonts, inline critical CSS, and defer the rest.
- **Payload size:** paginate listings (e.g. 24 per page with "Load more"). Send only the fields a card needs, and don't serialize whole documents into the page. Target under 100 KB of HTML for a listing page.

**A2. Never show admin hints to the public.** Hide any empty contact field (WhatsApp, email, phone, address, socials) instead of printing "Add in Site Settings". Show a warning on the admin dashboard instead: "Your contact details are missing on the live site."

**A3. Sample data guard.** Make sure the one-click "Delete all sample data" removes every sample stone, seller, user, image, message and deal. Until it's done, show a red banner in the admin: "Sample data is still live."

**A4. Accessible names.** Fix the home H1, either by putting real spaces between line spans or by giving the H1 an `aria-label` with the full sentence and `aria-hidden` on the decorative spans. Do the same for every split-text heading. Move the "Verified Seller" badge out of the seller H1, or add a visually hidden separator. Add a test that heading text contains normal spaces.

**A5. Mobile sticky Buy bar.** It must slide in once the main "Buy with Secure Deal" button scrolls out of view, and slide out when it's visible again. Add a Playwright test at 390 px.

**A6. Gem Guide and Journal placeholders.** Never show "Guide in preparation" tiles or an empty Journal to the public. Show only published guides, plus at most one quiet "More guides coming soon" line (see Part F).

**A7. 404 page.** Make sure the branded 404 renders on the server with an H1 ("This stone hasn't been found yet."), a search box and links to Collection and Gem Guide.

---

## 3. Part B — Gem families and sub-types in the Collection

Mineral dealers' sites (for example Fine Art Minerals) list sub-types inside each mineral: under Quartz you find Amethyst, Agate, Chlorite Quartz, Faden Quartz, Gwindel Quartz and many more. I want the same depth, done the BALTORO way. Use such sites only as a reference for the idea; build our lists from authoritative sources (section 9).

### B1. Taxonomy model
- One tree for the whole site (Payload's official nested-docs plugin or equivalent): **Family** (mineral species or group, e.g. Beryl, Corundum, Quartz, Tourmaline, Garnet) → **Gem** (trade name, e.g. Aquamarine, Ruby) → **Type** (variety or sub-type, e.g. Padparadscha, Watermelon, Gwindel). Add a 4th level only where it's really needed.
- Each node: name, slug, level, parent, aliases & trade names (e.g. rubellite, bixbite, sphene = titanite, tsavorite), short description, the colors it occurs in (Part C), image, found-in-Pakistan flag, menu visibility & order, linked guide (Part F).
- Use valid mineral names (IMA-approved; check on Mindat) and keep trade names as aliases.
- Buyers shop by trade names, so some types also appear as their own gems in the menu. Amethyst and Citrine sit under Quartz, Aquamarine, Emerald and Morganite under Beryl, Ruby and Sapphire under Corundum, but all of them are first-class in the menu. Breadcrumbs show the family: Collection › Quartz › Amethyst.
- A stone links to its most specific node; any parent page shows all the stones beneath it.
- Starter shape (research must verify and complete it):
  - **Quartz:** rock crystal, smoky, rose, amethyst, citrine, ametrine, prasiolite, rutilated, tourmalinated, phantom, chlorite-included, faden, gwindel, scepter, plus the chalcedony group (agate, chalcedony, carnelian, onyx…)
  - **Beryl:** aquamarine, emerald, morganite, heliodor, goshenite, red beryl
  - **Corundum:** ruby; sapphire → blue, pink, yellow, padparadscha, star, color-change…
  - **Tourmaline:** rubellite, indicolite, Paraíba (copper-bearing), verdelite, chrome, watermelon, bi-color, schorl, dravite…
  - **Garnet:** almandine, pyrope, rhodolite, spessartine, grossular (tsavorite, hessonite), andradite (demantoid)…
  - **Topaz:** imperial, golden/sherry, pink, blue (natural vs irradiated), colorless
  - Also feldspar (moonstone, sunstone, labradorite, amazonite), spodumene (kunzite, hiddenite), chrysoberyl (alexandrite, cat's-eye), zoisite (tanzanite), spinel, peridot, apatite, zircon, fluorite, titanite, opal, jade, lapis lazuli, turquoise…
- **Mineral specimens:** a long A–Z list of the mineral species collectors buy (like the category lists on mineral dealer sites), prioritizing minerals found in Pakistan and Gilgit-Baltistan. Extra specimen fields: associated minerals / matrix (e.g. "Aquamarine on Muscovite"), size in cm (L × W × H), weight in grams, and collector size class (thumbnail, miniature, small cabinet, cabinet, museum; take the size ranges from a reliable source).

### B2. Menu
- Keep the current mega-menu look (BY GEM / BY FORM / BY COLOR).
- BY GEM: hovering or focusing a gem (desktop), or tapping it (touch), opens a flyout with its types, live stone counts and "All [gem]". Long lists scroll inside the panel and get a small "Find a type…" search box. Add "All gems A–Z", linking to a full index page.
- Mobile: drill-down (gem → types) with a back button and big tap targets.
- Keyboard accessible (arrow keys, Esc), proper ARIA, nothing hover-only.
- By default the shop menu shows only types that have live stones (setting: show all). The Gem Guide always shows all of them.

### B3. Collection pages & filters
- `/gems/[gem]` shows all stones of the gem and its types, with a row of type chips (with counts) at the top. Each type has its own page. Breadcrumbs everywhere.
- Collection filters: Gem → dependent Type facet (multi-select, counts), URL-synced and shareable.
- An empty type page is never a dead end: a short guide snippet, "Notify me when one is listed" (saved-search alert) and similar stones.
- `/gems` A–Z index: every family, gem and type, filterable by letter, color and found-in-Pakistan.
- SEO: unique titles and descriptions, BreadcrumbList, canonicals, old URLs redirected.

### B4. Admin and seller forms
- Stone form and seller wizard: Gem → Type dependent dropdown with search. "Not listed? Suggest a type" sends a suggestion to my moderation queue, where I approve, merge or reject it.
- Admin: manage the tree (ordering, merging duplicates, counts per node).

### B5. Migration
- Move the current flat gem types into the tree without breaking any stone links (Amethyst and Citrine under Quartz; Aquamarine, Emerald and Morganite under Beryl; Ruby and Sapphire under Corundum; and so on). Verify counts before and after. Current URLs like `/gems/quartz` and `/gems/aquamarine` must keep working.

---

## 4. Part C — A much richer color system

Right now the menu shows 9 colors and the filters 13. Research how the gem trade and the labs describe color, and build a deep color system.

- **Research:** how labs and dealers describe gem color (hue, tone from light to dark, and saturation from soft to vivid, as in GIA's approach), the trade's common shade names, and lab-defined trade terms. The LMHC (the labs' harmonisation committee) publishes information sheets with definitions, e.g. for "Paraíba" tourmaline; check which other terms (pigeon's blood, royal blue, padparadscha…) have lab definitions.
- **Two levels in admin:** color families → named shades.
  - Families, at least: red, pink, orange, yellow, green, blue-green (teal), blue, violet/purple, brown, black, white/colorless, grey, multicolor (bi-color, parti, watermelon), color-change.
  - Shades: as many as research supports, but only names really used in the gem trade, no invented poetic names. Likely 80–150 in total. E.g. blue → sky, ice, cornflower, cobalt, denim, navy/midnight, neon…; green → mint, seafoam, emerald green, forest, olive, lime, chartreuse…; pink → baby pink, peach, salmon, hot pink, fuchsia, magenta…
  - Each shade: name, family, representative swatch (hex or a subtle gradient), synonyms, short description, which gems commonly show it, sources.
- **Lab-only terms** (e.g. pigeon's blood, royal blue, padparadscha, Paraíba): shown only when the stone's lab report states it, labeled "per lab report". Sellers can't pick them freely.
- **Stone fields:** color family (required); shade (optional, filtered by family and suggested by the chosen gem); secondary hue (e.g. "greenish"); tone (light / medium / dark); saturation (soft / moderate / vivid); distribution (even / zoned / bi-color / parti); color-change colors (daylight vs incandescent); phenomena (star, cat's eye, play-of-color, adularescence, aventurescence…).
- Each gem/type stores the colors it naturally occurs in, so the listing wizard suggests realistic colors (others are allowed after a confirmation) and the Gem Guide shows each gem's color range.
- **UI:** BY COLOR in the mega menu shows all families as swatch tiles; hover or tap a family → its shades flyout. A new `/colors` explorer: a beautiful interactive spectrum (or wheel) → family → shades → stones, with tone and saturation filters. Collection filters: family, shade, tone, saturation (URL-synced). Color names are always visible (never color-only).
- Migrate existing stones' colors into the new families.

---

## 5. Part D — A living origins map

The Gilgit-Baltistan map on the home page (contour lines, gold diamond markers with stone counts, the K2 marker) looks beautiful. Keep exactly that look, make it data-driven, and extend it to the whole world, so that when a trader from any country lists a stone, its origin appears on the map.

- **Origins data:** a tree Country → Region → Locality (mine area), with approximate coordinates, aliases and spellings (Shigar / Shiger), a short description, the gems found there (from research and from listings) and photos.
- **Safety:** show localities at area level (rounded coordinates). Never show exact mine GPS points.
- **New locations from sellers:** the listing wizard has an origin picker with search (country → region → locality). If the locality isn't there: "Add a new locality" (name, country, region, approximate location by searching a place name or tapping on the map). It goes to my moderation queue, where I fix spelling, merge duplicates and approve. Once approved it appears on every map automatically, with its live stone count. "Origin unknown" is allowed and is never mapped.
- **World map in the same design language:** dark background, fine contour/coastline lines, **no political borders** (use public-domain Natural Earth land/coastline data and a pleasing projection, e.g. Equal Earth), gold diamond markers with labels and live counts, clustering when zoomed out, smooth zoom and pan. Click a marker → popover (locality, gems found there, live stones, "View stones") → the collection filtered by that origin. No paid map-tile services.
- Zooming into Gilgit-Baltistan shows the current detailed map. Other regions get a clean detail view generated from the data.
- **Layers:** "Available now" (live stones), "Known localities" (from Gem Guide research, Part F) and, optionally, "Our sellers" (country level only).
- **Where maps appear:** the home teaser (GB view, now from data), Our Story, a new `/origins` page (world explorer + list of all origins), origin landing pages, Gem Guide pages (where each gem is found) and a small map pin on stone pages.
- **Performance:** lazy-load maps (they must not affect the Part A targets); keyboard-accessible markers; a list-view alternative; reduced motion respected; pinch-zoom and a list toggle on mobile.

---

## 6. Part E — Make buying and selling easier (research-backed)

**E1. Shipping cost and delivery time on every stone page.** Add a line right under the price: "Insured shipping to [country]: $X · Arrives in N–M business days." The country is detected automatically and can be changed. Mention that import duties may apply in the buyer's country. Use the shipping-fee table from Marketplace Settings. (Baymard: 64% of users look for shipping costs on the product page, and 43% of sites don't show any.)

**E2. Full total before sign-in.** The bag shows item + insured shipping + any fee = total, before the buyer has to sign in. (Baymard: extra costs are the top reason for abandoning checkout.)

**E3. Search visible on mobile.** Add a search icon next to the bag in the mobile header. It opens a full-screen search with a real submit button, `type="search"`, recent searches and popular gems.

**E4. Smarter search.**
- Use the taxonomy aliases and trade names (Part B), color families, shades and their synonyms (Part C: teal ↔ blue-green, violet ↔ purple, cognac, champagne…) and origins (Part D: Pakistan, Gilgit-Baltistan, Shigar, Sri Lanka…).
- Ignore filler words: stone, stones, gem, gems, gemstone.
- Understand treatment synonyms (unheated / no heat / untreated; heated), color + gem combinations ("pink stone", "blue sapphire") and carat phrases ("3 ct", "3-5 carat").
- Show filters on the results page.
- Tests: "pakistan", "unheated" and "pink stone" must return results.

**E5. Lighter sign-in.**
- Add "Continue with Google" and email one-time codes (passwordless) for buyers.
- Let a buyer start checkout with just an email: create and verify the account with a code during checkout, so Secure Deal tracking still works.
- Prepare phone/WhatsApp OTP for sellers (provider to be chosen later).

(Baymard: 19% abandon when forced to create an account.)

**E6. Listing pages.**
- Make the page header compact so stones are visible in the first screen on desktop and mobile.
- Show applied filters as removable chips.
- Show counts next to filter options and disable options that would give zero results.
- Return users to the same scroll position when they come back from a stone page.

**E7. Stone page extras.**
- "Ask on WhatsApp" for BALTORO stones (number from Site Settings).
- A "Verify certificate" button that opens the lab's online report check with the report number.
- The seller's typical response time.
- A tiny "What happens after I pay?" timeline next to the button.
- The accepted payment methods.

**E8. Mobile announcement bar.** Use shorter copy on small screens, or rotate the messages slowly.

**E9. Photography system** (the biggest visual upgrade once real stones arrive):
- Photo and video guide inside the seller wizard: example shots, plain background, daylight, a scale photo, a 10–15 s turning video.
- Automatic checks for low resolution and blur.
- An "Add a video" nudge.
- Listings with real photos and video rank above illustrations.

---

## 7. Part F — A deep Gem Guide

Every gem and its types get a deep, well-researched guide: what types exist, where each is found, and what price to expect by origin and quality.

### F1. Data (structured, so the site can reuse it)
A `gemGuides` collection linked to the taxonomy: one main guide per gem (or family), with a section for each type (a type gets its own page when there's enough to say). Fields:
- **At a glance:** family, types, color range, Mohs hardness, birthstone/anniversary, main origins, price range overview, durability for daily wear, found-in-Pakistan.
- **Properties:** chemical formula, crystal system, hardness, toughness, refractive index, birefringence, specific gravity, luster, cleavage/fracture, pleochroism, fluorescence, phenomena.
- **Types:** description, colors, how to tell it apart, rarity; linked to its collection page.
- **Localities (rows):** country, region, locality, what it produces (colors, sizes, quality), active or historic, market reputation, Pakistan/GB flag, sources. These rows feed the "Known localities" map layer (Part D).
- **Treatments (rows):** treatment, how common, stability, whether it's detectable and by whom, effect on value, care impact.
- **Synthetics, simulants and look-alikes.**
- **Price guide (rows):** type, origin, quality tier (commercial / good / fine / exceptional), size band (e.g. under 1 ct, 1–3, 3–5, 5–10, 10+ ct), treated or untreated, low and high per carat, currency, retail or wholesale, as-of date, confidence (high / medium / low), sources. Rough priced per gram/kg where sources exist.
- Quality factors & buying tips, care & cleaning, folklore (clearly labeled as folklore), FAQs, sources (title, publisher, URL, date accessed).
- Status (Draft / In review / Published), last reviewed, review-again date (default 12 months), reviewer.

### F2. Guide page design
- The ivory reading layout from the design system, with a sticky table of contents.
- At-a-glance card; properties in the mono lab-report table; a types gallery (swatches and our own stone photos, linking to each type's collection page); the gem's color range strip (Part C); a "Where it's found" map (Part D, both layers) plus a locality table with Pakistan/GB highlighted.
- **Price guide:** the price factors explained, then a table by origin, quality tier and size, with the as-of date, confidence and this note: "Indicative ranges for education, not an appraisal or an offer. Prices vary with quality and the market." Visibility setting, per guide and globally: **Public / Trade members only / Hidden**.
- **BALTORO market data:** once at least N completed deals exist for a gem, type or origin (setting, default 10), show the median and range per carat from our own sales, aggregated and anonymous. Never show individual deals. (Part G3 reuses this data on listings.)
- Treatments table, synthetics, how to judge quality, care, FAQ (with FAQPage schema), "Shop [gem]" with live stones (no auto-advance), sources, and "Last reviewed [month year]" (only after I approve).
- Stone pages pull their education snippet from the type-level guide; origin pages link to the gems found there.
- `/gem-guide` index: grouped by family with types; search; filters by color, hardness, birthstone month and found-in-Pakistan. Unpublished guides are not shown, only a quiet "More guides coming soon" line (Part A6).

---

## 8. Part G — New features (learned from the best marketplaces)

**G1. Top Seller badge** (like Etsy's Star Seller). Earned automatically when, over the last 3 months:
- at least 95% of first messages get a reply within 24 h;
- at least 95% of deals ship on time with tracking;
- the average rating is 4.8 or higher.

Show it on seller cards, storefronts and stone pages, along with the response time.

**G2. Optional lab test at checkout** (like Chrono24's optional certification at checkout). The buyer can add "Independent lab test before shipping" for a fee; I set the labs and prices in admin. The stone ships after the report arrives, and the report is attached to the deal and the Gem Passport.

**G3. Market price note on listings** (like Chrono24's market data). Using the BALTORO market data from Part F, show a quiet note on listings: "Priced below / near / above recent BALTORO sales of similar stones." Show it only when there's enough data.

**G4. Compare stones.** Buyers pick up to 4 stones and see weight, size, price per carat, origin, treatment, certificate and seller side by side.

**G5. "Wanted" requests board.** Buyers post what they're looking for (gem, size, color, budget, deadline), and verified sellers answer with offers through messages. I moderate the board. This is good for trade buyers and for miners in Gilgit-Baltistan.

**G6. Alerts.** Send an email on a price drop for wishlist items, and when a new stone matches a saved search. Prepare for WhatsApp alerts later.

**G7. Honest social proof.** Show "Rated X from N completed deals" only when N reaches a minimum (setting). Never show invented numbers or reviews.

**G8. "BALTORO Promise" page** (like the 1stDibs Promise): one clear page that lists every protection: verified sellers, Secure Deal escrow, inspection period, BALTORO inspection, insured shipping and treatment disclosure. Link it from the stone pages and the footer. I'll confirm every promise before it goes live.

**G9. Later, after the marketplace has volume:**
- weekly timed auctions for rough and parcels, with reserve prices and Secure Deal settlement (like Gem Rock Auctions and Catawiki);
- Urdu for the seller area, then Arabic and Chinese for buyers.

---

## 9. Research rules (for every part of this update)

- **Source priority:**
  1. Labs and journals: GIA (Gem Encyclopedia, Gems & Gemology), Gem-A (The Journal of Gemmology), SSEF, Gübelin, GRS, Lotus Gemology, LMHC information sheets, peer-reviewed papers.
  2. Mineral data and localities: Mindat.org and Gemdat.org (IMA for valid names).
  3. Treatments and disclosure: CIBJO Blue Books, AGTA's Gemstone Information Manual.
  4. Pakistan and Gilgit-Baltistan: PGJDC, the Geological Survey of Pakistan, Pakistani university papers.
  5. Prices: the International Gem Society price guide (check each page's update date, as some values may be old), auction results (Christie's, Sotheby's, Bonhams, Heritage), Gemfields auction reports for rough, and reputable dealers' sold prices. Asking prices are weak signals: use only several independent ones, and say so.
- Every fact has a source in the guide's source list. Key facts (properties, localities) need at least 2 independent sources. Every price range needs at least 2 independent sources and a confidence level. If sources disagree, say so. If nothing reliable exists, write "not well documented". **Never invent a number, a locality or a property.**
- Prices in USD per carat, by quality tier and size band, labeled retail or wholesale, with the month and year researched. Prefer recent data (last 3 years). Explain origin premiums only where they're documented, and say clearly that some origins can only be confirmed by advanced labs.
- Write everything in your own words: no copied sentences, at most a short attributed quote. Never copy images from other sites; use our own listing photos, or properly licensed images with the license and attribution saved in the admin.
- No health, healing or metaphysical claims as facts; folklore is labeled as folklore. Neutral wording about regions.
- Keep research notes per gem in `docs/research/gems/<slug>.md` (every fact with its source URL and access date) so I can check them. Then enter the content into Payload as **Draft**. I publish.
- You may use subagents to research several gems in parallel, but every claim must come back with its source, and you check them before writing.
- Depth: a main guide should be roughly 2,500–4,000 words plus tables, and each type section 150–400 words. Accuracy matters more than length.

---

## 10. Order of work

1. **Part A** (launch fixes and performance) → Lighthouse before/after in `docs/PERF.md` → screenshots → short report to me.
2. **Parts B, C and D** (sub-types, colors, origins map) → screenshots at 390 / 768 / 1440 px → **my OK**.
3. **Part E** (it uses the new taxonomy, colors and origins for search and filters).
4. **Part F:**
   1. Build the guide system, then make one sample guide: **Aquamarine** (our signature gem), with every section, research notes and the price table. Wait for my approval of depth, tone, layout and price format.
   2. **Batch 1** (Pakistan/GB gems and our current catalog): the Beryl family (emerald, morganite, heliodor, goshenite…), Tourmaline, Topaz, Corundum (ruby, sapphire), Spinel, Peridot, Apatite, Garnet, Quartz (all types, including amethyst and citrine).
   3. **Batch 2** (other major gems): Zoisite (tanzanite), Chrysoberyl (alexandrite), Spodumene (kunzite), Zircon, Opal, Feldspar, Fluorite, Titanite, Lapis lazuli, Jade, Turquoise, and any other gem our sellers list.
   4. **Batch 3:** short guides for the collector mineral species (specimens).
   5. After each batch, list the drafts and anything uncertain (e.g. low-confidence prices) for my review, and update `docs/research/STATUS.md`. The research batches can continue in later sessions while Part G is built.
5. **Part G:** first G1–G4 and G6, then G5, G7 and G8. G9 later.

---

## 11. Definition of done

- **Performance:** PageSpeed Insights mobile Performance ≥ 90 with no "loaded too slowly" warning; Total Blocking Time < 200 ms; Accessibility, Best Practices and SEO stay at 100. Listing pages send under 100 KB of HTML.
- **Launch fixes:** no admin placeholder text and no sample data on the live site. Headings have correct accessible text, the mobile sticky Buy bar works, and the 404 page renders properly.
- **Sub-types:** every gem in the menu opens its types (desktop flyout, mobile drill-down). Type pages, filters, the A–Z index and redirects work. Sellers and admin can pick types and suggest new ones.
- **Colors:** families and researched shades with swatches. Filters, the color explorer and the wizard's color suggestions work, and lab-only terms are protected.
- **Origins map:** shows every approved origin worldwide with live counts, in the same style as the GB map. Sellers can add new localities through moderation.
- **Buying:**
  - Mobile search is visible, and "pakistan", "unheated" and "pink stone" return results.
  - Every stone page shows an insured shipping estimate and delivery time, and the bag shows the full total before sign-in.
  - Google sign-in and email one-time codes work.
- **Gem Guide:** the Aquamarine guide is approved; all batch guides exist as drafts with research notes and sources; published guides show "Last reviewed"; no "in preparation" tiles are public.
- **New features:** Part G features each have tests and a short note in `docs/ADMIN_GUIDE.md`.
- Migrations verified with counts; all tests pass; screenshots at 390 / 768 / 1440 px reviewed for every changed page.
