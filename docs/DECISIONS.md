# Decisions log

Newest at the bottom. Each entry: what we chose, why, and what we gave up.

## 2026-10-30: Phase 0

**Stack versions (checked on npm 2026-10-30).** Next.js 16.4.3, React 19.3.1, Payload 3.92.1 (v4 is still beta, so not used), Tailwind 4.3.3, TypeScript 5.7.3 (the version Payload's template is tested with; TS 7 is too new), GSAP 3.15, Motion 14.8, Lenis 1.3.27, three 0.187 + R3F 9.8 + drei 10.7, next-intl 4.14, zod 4.6, @react-pdf/renderer 4.9.

**Node.js ≥ 24.22.1 required.** Payload 3.92 requires `^22.23.4 || >=24.22.1`. The owner's laptop had 24.18.0 and needs an update.

**Starting template: Payload "website" template, copied from the v3.92.1 tag.** It gives us SEO, redirects, search, live preview, on-demand revalidation and Lexical rich text. Its visual layer (Geist font, shadcn styling, theme switcher) will be replaced with the BALTORO design system. The interactive `create-payload-app` CLI could not run in this environment, so the template was copied from the official repo at the same version and switched to Postgres by hand.

**No Payload ecommerce plugin.** It assumes card checkout (Stripe-style). Secure Deal needs orders split into per-seller deals, manual payment confirmation, inspection, inspection periods and payouts, so `orders`/`deals` are custom collections driven by our own state machine in `src/domain/deal`.

**Database: PostgreSQL on Neon.** Serverless, free tier to start, database branches for testing, works from Windows with no local install. Docker isn't needed for development.

**Public media: Cloudinary.** One service handles images (AVIF/WebP, sizes, watermark overlays) and phone video (HEVC/MOV transcoding, posters, adaptive streaming), plus resumable chunked uploads for slow mobile internet. The alternative (Mux for video + S3/R2 for images + Next image optimization) means two services and more glue code. Payload has no official Cloudinary adapter, so we write a small adapter of our own. Originals are protected with Cloudinary "strict transformations", and EXIF/GPS is stripped before upload.

**Private files: Cloudflare R2 private bucket** via `@payloadcms/storage-s3`, with signed short-lived URLs, used only by private collections (ID documents, payment proofs, payout details).

**No extra services for search and rate limiting.** Postgres full-text search + trigram for instant search; a Postgres table for rate limits. Fewer accounts for the owner to manage.

**Currency rates: open.er-api.com** (free, daily, covers PKR and AED; requires attribution). Frankfurter/ECB doesn't cover PKR/AED.

**Analytics: Umami Cloud** (cookieless, so no consent banner needed).

**Package manager: npm.** Nothing extra to install on the owner's Windows laptop.

**Default staff permissions.** Only the Owner role can confirm payments, issue refunds, release payouts, change settings, and view ID documents or payout details. Staff handle stones, moderation, messages, and receiving/inspecting/shipping steps. This can be changed later.

## 2026-10-30: Phase 1 (in progress)

**Fonts are bundled, not loaded from Google.** Downloads from fonts.gstatic.com timed out on the owner's connection and broke the dev server. Cormorant Garamond, Jost and IBM Plex Mono (SIL OFL) now live in `src/app/fonts` via `next/font/local`. This is also faster and keeps visitor data from Google.

**Logo outlines are generated from fonts** (`scripts/brand/build-type.mjs`, HarfBuzz shaping). The Urdu بلتورو is correctly shaped Nastaliq as an inline SVG path, so no Nastaliq web font is loaded.

**Template content access tightened.** The template allowed any signed-in user to edit pages, posts and media. All of it is now staff-only (media: staff, or sellers for their own uploads).

**Cloudinary connected through our own adapter** (`src/lib/cloudinary`). Payload stores one file per upload; sizes and AVIF/WebP come from Cloudinary on delivery through a next/image loader, so images are never processed twice. Verified end to end: a test photo carrying GPS EXIF arrived on Cloudinary with no EXIF (sharp re-encodes the original via `resizeOptions`). Videos are transcoded to MP4 with a poster at upload. Still open for Phase 2: stripping GPS from phone *video* originals, and Cloudinary "strict transformations" (an account setting).

**Database schema changes in development** are pushed automatically. When a change could lose data, Payload asks a question that scripts cannot answer, which made scripts hang. Before launch (Phase 9) we switch to proper migration files for production.

**Security fix: first-user rule.** "The first account becomes Owner" now applies only to the admin's create-first-user screen. The seed script had accidentally made a sample seller an Owner; that was corrected in the database and a test now guards it.

**Sitemap generation removed until Phase 8.** The template's sitemap step pointed at sitemaps that no longer exist; Phase 8 (SEO) builds the real ones.

## 2026-10-30: Phase 2 (Catalog)

**Stone URLs** follow spec 13: `/gems/aquamarine/4-21-ct-oval-aquamarine-bal-aq-00024`. A wrong gem segment redirects permanently to the canonical URL.

**Filters live in the URL** (`src/lib/catalog/filters.ts`), parsed with a whitelist (unknown values are dropped) and turned into a Payload query that always keeps the public status rule. Pages re-render on the server; the client only changes the URL. "Load more" uses crawlable `?page=N` links (page N shows 1…N).

**Calculated fields on stones**, refreshed on every save and by `npm run reindex`: `colorFamily` (defaults from the gem type), `priceUsd` (total in USD cents across units and currencies, for price filters and sorting), `priceSortAsc/Desc` ("price on request" sorts last both ways), `rankScore` (recommended sort: video, verified seller, BALTORO Verified, featured; weights in Marketplace Settings) and `hasVideo`. A seller becoming verified later is picked up on the next save or reindex.

**Currency rates** come from open.er-api.com, stored in the `currency-rates` global and refreshed when older than a day; Site Settings overrides win. If the service is unreachable, the last stored rates are used. No made-up fallback rates.

**Loupe magnification is 3×**, not literally 10×; "10× loupe" is the jeweler's name for the tool. True 10× of a web photo would only show pixels.

**True-size viewer**: comparison objects are a fingertip (about 16 mm, labeled approximate) and a US quarter (24.26 mm). "Actual size" uses a one-time bank-card calibration (85.6 × 53.98 mm), stored in the visitor's browser only.

**Gem Passport PDF** (`/passport/[SKU]`) uses @react-pdf/renderer with the brand fonts. IBM Plex Mono's WOFF made the PDF library crash, so it is converted to TTF (`scripts/brand/woff-to-ttf.mjs`). The passport states it is not a laboratory report and marks samples "not for sale".

**Safe views extended** to the stone page (`src/lib/views/stone-detail.ts`), which also feeds the PDF, share image and JSON-LD. A unit test feeds them a document full of private data and checks none of it comes out.

**Actions that belong to later phases** (Buy, Make an offer, Message, Save, Private viewing, Report) link to the routes those phases will build (`/cart`, `/account/…`, `/private-viewing`, `/contact`). They are placeholders until Phases 4–7.

**Database connection** uses keep-alive and timeouts, because builds on the owner's connection kept failing with `ECONNRESET` mid-query.

## 2026-10-30: Phase 3 (Home & Our Story)

**Living Gem.** A round-brilliant cut is built facet by facet in code (`src/components/three/brilliant.ts`, 57 facets in classic proportions) and rendered with drei's transmission material: refraction, a little dispersion, and a studio of light panels created in code, so no environment file is downloaded. The light follows the cursor; the species changes with scroll (aquamarine → ruby → emerald → sapphire) or a tap/click. It loads after first paint, only with WebGL2, no Save-Data, no reduced-motion, and at least 4 GB memory and 4 cores; it pauses off-screen. Everyone else sees the drawn gem, which is also what the 3D fades in over, so the headline stays the LCP. No bloom post-processing: it cost too much on phones for little gain.

**Hero video mode.** In Site Settings → Home hero, "Full-screen video" swaps the gem for the owner's footage (Cloudinary MP4 with a poster).

**Altitude gauge.** It shows only "Valley floor" and "K2 · 8,611 m" (the one elevation in the brief); chapters in between show names, not numbers, as spec 4.5 asks when an elevation isn't verified. Scenes stay in place with CSS `sticky` rather than GSAP pinning, so scrolling never feels hijacked. GSAP, ScrollTrigger and SplitText load only on that page.

**Our Story content** lives in an editable global (`our-story`). Defaults use only facts from the brief; personal parts are clearly marked `[OWNER: …]` and display as dashed placeholders until replaced.

**Origin map** is a stylized drawing (contour terrain, schematic Indus, Shigar and Hunza rivers, the Baltoro Glacier towards K2), labeled "not to scale", with no political borders. Locality markers are real links positioned from each origin's map position (admin-editable).

**Home sections hide when empty:** journal highlights (no posts yet), testimonials (none yet; each needs a "permission given" tick), featured sellers (only verified sellers with stones on sale).

**Newsletter** sign-ups are stored as "waiting for confirmation"; the confirmation email (double opt-in) comes with Resend in Phase 4. The form answers identically whether or not an address is already subscribed, and has a hidden bot trap. Rate limits and Turnstile come in Phase 4.

**Local builds and stale servers.** On Windows, a production server left running while rebuilding rewrote cached pages with old file names (unstyled pages). Always stop servers before `npm run build`.

## 2026-10-30: Phase 4 (Accounts & buying)

**Secure Deal rulebook** (`src/domain/deal.ts`): one table lists every allowed step, who may take it, and whether it applies to BALTORO stones, other sellers, Route A or B. The deal service (`src/lib/commerce/deal-service.ts`) is the only code that moves a deal: it checks the rulebook, applies the change with compare-and-set (two clicks can't both win), writes the audit log, updates stone status (reserved → sold, or back to live) and notifies people. Unit tests cover the rules; an integration test walks a real order end to end, including auto-accept with a simulated clock.

**Only the Owner confirms payments, rejects proofs and records refunds and payouts.** Staff can ship, mark delivered and inspect.

**Orders and deals:** one order per currency (what the buyer pays), split into one deal per seller. Prices, shipping, commission and payouts are computed on the server from the server's copy of each stone; the bag cookie holds only stone ids.

**Checkout of other sellers' stones is off** (Marketplace Settings → "Allow checkout of stones from other sellers") until Phase 5 builds the seller side.

**Shipping fees:** a table in Marketplace Settings (countries, value band, fee in USD). If no rule matches, the order waits for the owner's quote ("awaiting quote") instead of inventing a fee; the reservation clock still runs.

**Reservations, deadlines, reminders, auto-accept and daily rates** run in one scheduled job (`tick`, every 5 minutes) through Payload's job queue. On a normal server the queue runs itself; on Vercel a platform cron will call the jobs endpoint (Phase 9).

**Sign-in uses Payload's own session cookie**, set by server actions; the admin and the site share it. Google sign-in is not added: it does not integrate cleanly with Payload 3 auth without a custom strategy, and email + password with verification covers launch.

**Bot and abuse protection:** Turnstile on sign-up, password reset and newsletter (Cloudflare's test keys until the owner's keys are set; production refuses forms without a real secret). Rate limits are stored in Postgres (`rate-limits`). The newsletter loads Turnstile only after someone focuses the field, to keep the home page light.

**Private files:** payment proofs are a private upload collection: Cloudflare R2 with 5-minute signed links once configured; until then a non-public folder (`private-uploads/`, git-ignored). Payload checks read access on every download; only the Owner and the uploader can open a proof.

**Per-visitor state without losing caching:** public pages stay cached for everyone; the header asks `/next/me` (no-store) for sign-in state, bag count and unread notifications. The display currency is chosen in the header and stored in the browser; converted prices show "≈" and a note that you pay in the stone's own currency.

**Sequential numbers** for orders and stone SKUs come from a `counters` collection with compare-and-set increments, seeded from the highest existing number. Counting documents was unsafe after deletions (duplicates).

**WhatsApp:** a quiet corner button to BALTORO only, hidden on stone pages (which have "Ask on WhatsApp" with the SKU) and in the account and checkout flow.

**Phase 1 checks.** Typecheck, lint, 18 tests (money + access control against the real database) and the production build all pass. Screenshots at 390/768/1440 are in `docs/screenshots/phase-1`; two phone-width overflow bugs in the stone card were found from them and fixed.

## 2026-10-30: Phase 5 (Marketplace selling)

**Every marketplace change goes through a service** (`src/lib/marketplace/*`): applications, listings, moderation, messages, offers, reviews, reports, storefronts and payout details. The raw API can read (with access rules) but never create or change these records; sellers cannot even edit their own shop profile through the API (name, level and Verified mark stay with BALTORO).

**Seller applications** keep ID documents and selfies in a private upload collection (`id-documents`: R2, signed links, Owner and the applicant only, never Staff). Photos are shrunk in the browser first (weak connections) and re-encoded by sharp on the server, which drops EXIF/GPS. Payout details are stored once and shown everywhere else only as a masked label ("JazzCash ••• 4567"). A changed payout account notifies the Owner, since that is a classic fraud move.

**Listings:** the wizard runs photos & video → what → size → nature & treatment → price → review, with a live "ticket" showing what buyers will see and the payout after commission (computed on the server). New sellers' listings, and key-fact edits by them, go to review; Trusted sellers publish directly. Choices (gem types, treatments, shapes, origins) come from the Owner's collections. A seller's private minimum offer is used only on the server; offers below it are declined automatically without revealing it.

**Direct uploads:** sellers' photos and videos go straight from the phone to Cloudinary in 2 MB pieces, each retried with growing waits, then registered by the server (which checks the file belongs to that user). The server only signs the request. Cloudinary re-encodes each file on arrival (incoming transformation), so stored originals carry no metadata; the browser also re-encodes photos before sending.

**Fraud checks:** a small perceptual hash (dHash) of each photo flags near-copies of other sellers' photos; per-carat price outliers (5× the median of at least 5 similar stones); and brand-new accounts listing $5,000+. Flags show on the review panel; they never block automatically.

**Messages** are plain conversations per buyer and stone, refreshed every 8 seconds while open (no sockets: cheap, works everywhere). Phone numbers, emails, links and handles are masked until money has changed hands between that buyer and seller; the original text is kept for staff only (disputes and reports, stated in the terms). Emails are a digest: at most one per conversation per 15 minutes.

**Offers:** accept, decline or counter; an accepted offer lets that buyer check out at that price for the hours set in Marketplace Settings, and checkout applies it on the server.

**Reports** never take raw ids from the browser: the server finds the stone (by SKU), shop (by slug) or the other side of the reporter's own conversation.

**Payout ledger:** "Record payout sent" needs a reference and creates a `payouts` record (gross, commission, amount, method name only, reference). Sellers see their own; Staff cannot.

**Admin:** a "Needs attention" panel on the dashboard counts payments to confirm, quotes to set, applications, listings to review, stones arriving and to inspect, disputes, reports, payouts and refunds due (money queues are Owner-only), and offers a sales and commission CSV. Listings and applications have decision panels at the top.

**Translations:** all seller-area and marketplace strings are in `en.json` (namespaces `account`, `selling`, `market`), ready for Urdu. `node scripts/check-i18n.mjs` checks no key is missing.

**Server action uploads** (payment proofs, ID documents) allow up to 12 MB per request (`next.config.ts`); each action still checks type and size. Note for Vercel: its functions accept about 4.5 MB per request, which is why the browser shrinks photos first.

## 2026-10-30: Phase 6 (Trade portal)

**Trade tiers are a collection the Owner manages** (`trade-tiers`: name, rank, optional description). Two starting tiers, "Trade" and "Trade Plus", are created by the seed with no discounts; the Owner sets everything else. A buyer in a higher tier also gets a lower tier's price when that is cheaper, never the other way round.

**Trade prices live on each stone, per tier** (Trade tab → Trade prices), in the same unit as the listed price. Sellers can set their own in the listing wizard (optional). A tier's optional "house discount" applies only to BALTORO's own stones that have no trade price; it is never applied to other sellers' stones, because it would cut their payout without their agreement. A "trade price" that is not below the listed price is ignored.

**Trade prices never leave the server raw.** The stone's trade fields stay readable only by its seller and staff (the trade buyer cannot read them through the API either). The trade catalog, trade stone page, bag, checkout and price lists compute the one price for the signed-in buyer's tier on the server; other tiers' prices never reach the browser. Public pages, sitemaps (Phase 8), structured data and share images use the public safe views, which have no trade fields.

**Trade-only stones** are hidden by the stones access rule from everyone except approved trade buyers, their seller and staff. Public catalog pages are computed as an anonymous visitor, so they never include them; checkout refuses them for non-trade buyers.

**Checkout charges trade prices automatically** to approved trade buyers (the order line says "trade price"). Commission is taken from the price actually paid.

**Quote requests** (the "request-a-quote basket"): trade buyers collect stones in a quote list (a cookie of stone ids, like the bag) and send one request, which is split into one request per seller. The seller (or BALTORO staff for BALTORO's own stones) answers on the site with a total price per listing and a validity period. Each answered price is stored as an accepted offer for that buyer, so the existing checkout applies it with no new payment path. Listings are still sold whole; "quantity or size you need" is a note to the seller.

**Price lists** (CSV and PDF) are generated on request for the signed-in trade buyer only, with the catalog's filters, never cached, marked confidential and named for the buyer.

**New-arrival emails for trade buyers** by gem type (chosen at application, editable on the trade catalog page) run in the same job as saved-search alerts when a stone goes live.

**Old trade price columns kept.** Phase 1 had two fixed fields (`tradePrice`, `tradePlusPrice`). They are kept hidden and unused instead of being dropped, so no data is deleted; a later migration can remove them.

**Tests:** `server-only` is aliased to an empty module in Vitest so server data code can be tested directly.

## 2026-10-31: Phase 7 (Sell hub, Gem Guide, Journal, policies, contact)

**Sell hub** (`/sell`): one page, two paths (spec 11). "Open a seller account" explains steps, disclosure, protection and FAQ, with the commission and deadlines read live from Marketplace Settings. "Sell to BALTORO" (`/sell#direct`) is a short form that needs no account. Photos (up to 6) are shrunk in the browser first (weak connections), sent with the form and stored in a private, staff-only collection (R2 when configured); sharp re-encodes them, so no EXIF/GPS is kept. Videos are a link (or sent on WhatsApp): uploading video through a public form is too heavy for slow connections and hosting limits. Submissions arrive in the admin as New / Reviewing / Offer made / Bought / Declined and email the Owner. All Sell hub text is in `en.json` (`sell`), ready for Urdu.

**Gem Guide** lives on each gem type (admin: Gem types → Gem Guide), as plain-text sections (about, colors, origins, treatments, care, buying tips). 14 drafts were written from standard gemology, conservative, with Pakistan named only where the brief's origin facts allow it. They start as **Draft (not on the site)**; the Owner previews each one ("Preview this guide on the site", staff only) and switches it to Published.

**Policies** are a collection of plain-text pages ("## " heading, "- " bullet), so the Owner and a lawyer can edit them without code. 12 drafts describe how the site really works, and numbers like the inspection period are written as `{inspectionDays}` so they always match Marketplace Settings. Facts only the Owner can give appear as visible "To be added: …" placeholders (legal name, governing law, returns terms). Drafts are shown on the site with a "draft, being reviewed" note and are not indexed by search engines: checkout and seller sign-up link to them, so they must exist. When reviewed, the Owner sets "Reviewed".

**Journal** uses the existing Posts collection at `/journal` on the ivory reading surface; only published posts appear, and the admin's preview button opens drafts. No stories were invented.

**Contact and private viewing** go to one staff-only inbox (`inquiries`) and email the team. The viewing form shows the visitor's own time zone and the matching Pakistan time for each slot; times are stored in UTC with the visitor's zone. No business hours are promised.

**All public forms** use a hidden bot field, a rate limit per connection, and Turnstile.

**Search** now also finds published guides, Journal stories and policies.

**Policy and guide text** is rendered by a tiny formatter that never interprets HTML, so text pasted in the admin cannot inject markup.

## 2026-10-31: Phase 8 (Polish & hardening)

**Security review, findings fixed:**
- ID-document retention was promised (Privacy, Seller Agreement) but not done. Now a daily step deletes identity and business documents `idRetentionDays` after an application is rejected or a shop is banned (Marketplace Settings, default 365). Active and suspended sellers keep theirs. Each run is written to the audit log.
- Checkout now charges the lowest price a buyer is entitled to (agreed offer or quote, trade price, or listed price) and says on the order line which one applied. Before, an agreed price could win even when the buyer's trade price was lower.
- Stone cards crashed when a stone had a real photo (Phase 6 fix), and dealer tables widened phone pages (Phase 6 fix).

**Secure headers:** Content-Security-Policy allowing only what the site uses (Cloudinary, Turnstile, the private R2 bucket, Umami when switched on), `nosniff`, a strict referrer policy, same-origin framing, a Permissions-Policy that turns off camera, microphone, location and payment APIs, and no `X-Powered-By`. HSTS and `upgrade-insecure-requests` are sent only when `NEXT_PUBLIC_SERVER_URL` is https, so local testing keeps working. Inline scripts are allowed because Next.js and the Payload admin need them; nonces would make every page dynamic and lose caching.

**SEO:** `sitemap.xml` built as an anonymous visitor (so it can only list public pages: no trade-only stones, prices, drafts or account pages); `robots.txt` keeps private and per-person pages out; structured data for the Organization (home), Product + Offer and breadcrumbs (stones, already), Article (published guides), BlogPosting (Journal) and FAQPage (Sell hub). Draft policies are `noindex` until reviewed.

**Accessibility:** an axe-core audit (`node scripts/a11y-audit.mjs <url>`) of 21 public pages at phone and desktop width now reports no WCAG 2.2 AA issues. Fixed: links inside text are underlined (not color alone), the sort menu has a label, two low-contrast texts on ivory, a definition list, and unknown addresses now show the BALTORO 404 inside the site (with the page language set).

**Analytics:** Umami (as planned in Phase 0): cookieless, so no consent banner. Off until `NEXT_PUBLIC_UMAMI_WEBSITE_ID` is set. Query strings are never sent (reset links carry tokens there) and only the real domain is counted.

**Owner account:** because sample accounts exist, Payload's "create first user" screen no longer appears. `npm run create-owner` creates the Owner (or gives the Owner role to an existing non-sample account), asking for the password in the terminal with hidden input.

## 2026-10-31: Phase 9 (Launch kit)

**Two ways to go live**, both in `docs/DEPLOY.md`: Vercel Pro (recommended: no server to maintain; `vercel.json` runs the 5-minute job through Vercel Cron with `CRON_SECRET`) or a VPS with Docker (`Dockerfile` builds a standalone image, reading `.env` only as a build secret so no password is stored in the image; `docker-compose.yml` adds Caddy for automatic HTTPS; jobs run inside the server).

**The job runner** (`/api/payload-jobs/run`) now accepts only BALTORO staff or the cron secret. Before, any signed-in user could trigger it. A placeholder secret (`change-me`) is refused.

**Live data stays apart from tests:** the guide sets up a separate Neon `production` branch, because the database tests write data.

**Admin dashboard** gets the big "+ Add a stone" button the spec asks for.

**Guides:** `README.md` (setup on Windows, every setting and where to get it, commands, tests), `docs/ADMIN_GUIDE.md` (the jobs in spec 12, with the exact button names), `docs/SELLER_GUIDE.md` (short sentences, ready for Urdu translation), `docs/LAUNCH_CHECKLIST.md`.

**Not tested here:** the Docker image (Docker is not installed on this computer) and the Vercel deployment. Both follow the official Next.js and Payload setups; the checklist includes a live end-to-end test order.

## 2026-10-31: Update 02+03, step 0 (migration files)

**Migration files everywhere.** Automatic schema push is off (`push: false`), in development too, so every table change is a reviewed file in `src/migrations` with `up` and `down`, tested on the development branch before it runs on the live one.

**Baseline.** `20261031_184458_baseline` is the whole schema as it was on 31 Oct 2026. Existing databases are only *marked* as having it (`npm run db:baseline`, which first checks that the tables match the code). Its `down` refuses to run: undoing it would drop every table, so the way back from a disaster is a Neon backup branch.

**Schema check.** `npm run db:check` (and `:production`) asks Drizzle what it would change, without changing anything. Drizzle re-reports every numeric column default on each run, even when the database already has it; those lines are filtered out as noise.

**Live database commands** (`npm run migrate:production` and friends) run on the owner's computer through `scripts/production.mjs`, which reads `vercel-production.env`. Migrations do not run automatically during Vercel builds, so a live migration always follows a backup branch and is checked by hand.

## 2026-11-01: Update 02+03, Part A (launch fixes and performance)

**Why the score was 64.** Lighthouse's test browser has no graphics card and draws WebGL in software (SwiftShader). The hero's glass material then ran on the CPU: one script took 29 s of processor time in our baseline run. The 3D scene now starts only when the browser reports real graphics hardware (`failIfMajorPerformanceCaveat`, and the GPU name is not SwiftShader, llvmpipe or "Basic Render"), and only after the visitor first moves, touches, scrolls or types (then when the browser is idle). Even on a real graphics card, loading the 3D library is seconds of work on a phone, and the still picture is the same gem, so nothing is lost by waiting. It also has to prove itself: the first frames are timed and, if they are slow, the 3D is dropped for that visit and the still picture stays. Otherwise it renders on demand at 30 fps, at most 1.5× pixel ratio, pauses off screen or in a hidden tab, and phones get a lighter material (fewer samples, no back-face pass, no chromatic aberration). `?gem3d=force` skips the checks, only for `scripts/capture-hero-poster.mjs`.

**Lighter pages.** Listing pages carried every gem drawing inline (up to 800 polygons) and React sends page content twice (HTML plus its own data copy). Now:
- gem drawings are cached SVG files at `/art/v1/…` (same drawing code; bump `ART_VERSION` when it changes);
- the monogram and trust marks are drawn once per page in a hidden sprite (`BrandSprite`) and reused with `<use>`; the large wordmark and Urdu outlines live in the cached `/marks.svg?v=1`;
- client components get only the message sections they use (`ClientMessages`): the account area, the Sell form;
- the header's mega menu, the phone menu and the phone filter sheet are built the first time they open;
- markup repeated on every card or filter row uses short CSS classes (`tag`, `card-*`, `check-*`) instead of long utility lists.
Collection page: 615 KB → 169 KB raw (83 KB of it HTML markup, the rest React's page data), 21 KB compressed. Stone page: 240 KB → 106 KB.

**Not inlined: critical CSS.** Next.js can only inline the whole stylesheet, which would add about 100 KB to every page and undo the work above. The CSS stays one cached file (Lighthouse estimated 150 ms for it).

**Lenis** (smooth scroll) is loaded only on mouse/trackpad devices: it leaves touch scrolling native anyway, so phones no longer download it.

**Source maps** for browser code are on (`productionBrowserSourceMaps`). They contain only client code, which is public anyway.

**Fixed while measuring:** stone cards showed no keyboard focus ring (the focus style keyed off the `<article>`, which never takes focus).

**Launch fixes:**
- The footer shows only contact details that are filled in. Admin pages show a gold banner listing the missing ones, and a red "Sample data is still live" banner while sample stones, shops or accounts exist.
- "Delete all sample data" now also removes conversations, offers, reviews, payouts and reports tied to sample shops or sample stones (before, some were only removed when sample *accounts* existed), and refreshes the public pages.
- Sample shops carry a "Sample" tag on the home page, the sellers list and their storefront.
- Home H1 has real spaces between its animated lines; the storefront H1 holds only the shop name (the Verified Seller mark sits beside it).
- The Gem Guide lists only published guides plus one "More guides coming soon" line; the Journal page returns 404 (and leaves the sitemap) until the first story is published.
- The 404 page has a search box (a plain form, works without JavaScript) and links to the Collection and the Gem Guide.
- The phone Buy bar was checked with a Playwright test at 390 px (`tests/e2e/launch-fixes.e2e.spec.ts`); it slides in and out as specified. A real-phone check is still on the owner's list.

**Playwright config:** runs against `npm start` (it said `pnpm dev`) and uses the installed headless browser.

**Cached listing and stone pages (after the first Part A deploy).** On the live site, the collection, every gem, color, form and origin listing, stone pages and storefronts were rebuilt for every visitor (`Cache-Control: private, no-store`), about 0.8 s before the first byte from Pakistan. Now:
- Stone pages and storefronts have an empty `generateStaticParams`, so each is built on its first visit and then served from the CDN. Saving a stone or shop refreshes them through the existing cache tags.
- Listing pages read their filters from the query (`?gem=ruby`), which Next.js never caches. `src/proxy.ts` rewrites them to the internal route `/l/[kind]/[key]/[query]` with the filters normalized into the path:
  - unknown parameters such as `utm_…` are dropped;
  - the order is fixed and defaults are left out;
  - so each real filter combination is one cached page.
- The browser keeps the public address. `/l/` is in robots.txt and the canonical links point to the public addresses.
- The five listing pages now live in `src/components/catalog/Listings.tsx`.
- After an edit, the first visitor may still see the old version for one page view while it rebuilds (stale-while-revalidate).

## 2026-11-05: Update 02+03, Part B (gem families and types)

**One tree, same collection.** `gem-types` stays the collection (stones already link to it) and becomes a tree through the nested-docs plugin: Family → Gem → Type (→ Sub-type). 165 nodes: the 14 existing gems plus research.

**No doubled names.** Where a family and a gem share a name (Quartz, Tourmaline, Garnet, Topaz, Spinel, Apatite, Zircon, Fluorite, Titanite, Opal, Lapis lazuli, Turquoise), they are one node, so breadcrumbs never read "Quartz › Quartz". Existing slugs are kept.

**Addresses.** Every node has a unique slug and lives at `/gems/[slug]`. A stone's address uses its gem's stored `urlGem`: the nearest menu gem at or above it. A Rubellite stone stays at `/gems/tourmaline/…`, so linking a stone to a more specific type never changes its address. If a menu flag changes later, the old address redirects (the stone page already sends a 301). A renamed or merged gem's address redirects through the `redirects` collection.

**The menu.** The menu lists nodes ticked "A gem of its own in the shop menu" (the same 14 for now). Hovering, focusing or tapping one replaces the Form and Color columns with its types, so nothing floats over the panel. Only types with stones show unless Marketplace Settings says show all. Phones get a drill-down with a back button.

**"Found in Pakistan" is a public claim, so it has a stricter rule than the research file.** It is ticked only with the owner's origin facts (BUILD_SPEC section 2) or a source that was opened and read. Mindat blocks automated reading (and shows a bot check in a browser, which we do not try to get past), so 70 claims resting on its search excerpts are listed in `docs/research/pakistan-review.md` for the owner to confirm by hand. A family is marked if something beneath it is.

**Specimens.** Collector species not already in the tree sit under a "Mineral specimens" family. Specimens reuse the stone's dimensions (stored in mm, shown in cm), plus matrix, associated minerals and a size class.

**Size classes (owner may change):** thumbnail up to 2.5 cm, miniature up to 5 cm, small cabinet up to 10 cm, cabinet up to 30 cm, museum above. Sources disagree and none gives a number for museum; see `src/domain/specimen.ts` and `docs/research/taxonomy.md`. They only fill the field when it is left empty.

**Seller suggestions** are created hidden (`status: pending`), appear in the dashboard queue and can be approved, merged or deleted. A listing cannot link to an unapproved type. The name stays on the listing as its variety meanwhile.

**Merging** moves stones, children and every saved reference, keeps the old name as an alias and redirects the old address.

**Seed:** `npm run seed:taxonomy` can run twice safely, keeps existing gems' colors, order and guides, moves a stone to a type only when its variety names a type within its own gem, and exits with an error if any stone's address changed. `scripts/build-taxonomy-seed.mjs` turns the research into `src/seed/taxonomy-data.json`.

**Swatch colors and color families on new nodes** are for display until Part C replaces them with the researched color system.

## 2026-11-05: Update 02+03, Part C (the color system)

**Two collections, editable in the admin.** `color-families` (14) and `color-shades` (111 researched names). Families keep today's slugs, so `/color/red` and saved searches still work. Old or everyday names redirect: `/color/yellow-green` → green, `violet` → purple, `teal` → blue-green, `white` → colorless, `gray` → grey.

**Old column kept.** The old single color on stones stays hidden and untouched until the owner confirms the counts, so the change can be undone. Yellow-green stones become green with the secondary hue "yellowish".

**Lab-only terms (11)** can never be chosen by a seller: the wizard does not offer them, the server refuses them, and the collection refuses any stone without the staff-only tick "The lab report states this color term". The stone page then shows the name with "per lab report". They are kept out of the menu until a stone carries one. Kashmir-type and Burma-type are not shades: no lab definition was found, and they describe origin rather than color.

**Held back from the seed: Fanta, Chocolate, Grape.** Sources flag them as possible trademarks. Seafoam stays because the owner's brief names it, though one dealer shows it with a registered mark. The owner decides (`docs/research/STATUS.md`).

**Shade names are not origin claims.** Some recall places (Persian, Siberian, Santa Maria, Muzo). The `/colors` page says so.

**Scales are not presented as GIA's.** Tone and saturation follow the lab approach, but the research read an open textbook and trade pages, not a GIA chart, so no public page attributes them to GIA.

**Speed.** Families (14) are on every page; the 100+ shades load from a cached `/menu-shades.json` the first time the menu opens.

**Unusual colors.** Each gem stores the families it occurs in (110 from research, with their nearest parent used when empty). The wizard lists those first; another color is allowed after the seller ticks a confirmation.

**Seed:** `npm run seed:colors` can run twice safely, never overwrites edits, and exits with an error if a stone ends up without a family.

## 2026-11-06: Videos, Journal articles, and more types (owner request)

**Videos are their own collection** (`videos`, admin group Content), not a field on posts, so one video can sit on /videos, inside any article and later on gem pages. A video is a YouTube link or an uploaded file (Cloudinary, existing media collection). Drafts stay private (`staffOrPublished`).

**YouTube in privacy mode, loaded on press.** Pages show only the thumbnail (i.ytimg.com) and a play button. The player (youtube-nocookie.com) loads after the click, so there is no third-party script or cookie before the visitor asks, and no cost to first paint. CSP opened only for those two hosts. Links are checked by `src/domain/youtube.ts` (watch, youtu.be, shorts, embed, live); anything else is refused in the admin.

**Articles use the existing Journal (posts).** A new **Video** block in the editor puts a video inside a story. The Journal shows the newest videos above the stories.

**No link to an empty page (A6).** The header shows Journal, and the footer Journal and Videos, only once something is published; /journal and /videos return 404 while empty. Counts are cached and refreshed on save.

**VideoObject JSON-LD** only when there is a thumbnail (Google requires one). Video pages are in the sitemap.

**More gem types from fineartminerals.com categories (17).** The site sits behind a bot check that was not bypassed, so only the category names visible in search results were read (`docs/research/taxonomy-extra.json`). Six types (Achroite, Chromium dravite, Actinolite quartz, Aqua-morganite, Alkali-rich beryl, Bowtie epidote) and 11 mineral specimens (Afghanite, Anatase, Anglesite, Apophyllite, Chondrodite, Danburite, Diaspore, Gold, Herderite, Lazulite, Väyrynenite). None is marked Found in Pakistan: that needs a checked source. The complete category list still needs reading in a real browser.

**Footer WhatsApp link fixed.** The number cleanup removed the letter D instead of non-digits; a number saved with spaces or + gave a broken wa.me link.

## 2026-11-06: Part D, the origins map

**Origins become a tree, in the same collection.** `origins` gets `kind` (country / region / locality), a parent (nested-docs plugin, as for the gem tree), aliases, latitude and longitude, "gems found here", sources, and a seller-suggestion `status`. Existing places keep their slugs, so every `/origin/…` address still works. Pakistan and Gilgit-Baltistan were added above the six localities. Country and region are filled in from the tree when a place is saved, and children follow when a parent is renamed.

**Area level only.** Every coordinate is rounded to 0.1° (about 10 km) when saved, whoever enters it, so no exact mine point can be stored or shown. The starting coordinates are town or valley centers from the Wikipedia articles listed in each origin's Sources. "Gems found here" is filled only where spec section 2 says it about one place (Hunza: ruby, spinel). The pegmatite gems are named for the area as a whole, so they are not assigned to single valleys. The map adds the gems of stones on sale automatically.

**The world map is a static drawing.** Natural Earth 1:110m land (public domain, via the `world-atlas` package), Equal Earth projection, no political borders, Antarctica left out. It is drawn once by `npm run map:build` into `public/maps/world.svg` (57 KB, 22 KB compressed), with no tile service. Pages reference it with SVG `<use>`, so zooming only changes the viewBox, lines stay hairline-thin, and the drawing is cached once for every map on the site. `d3-geo`, `topojson-client` and `world-atlas` are dev-only (d3-geo pinned to 3.1.1, because 3.1.2 was published three days ago). The projection math lives in `src/domain/geo.ts` and is tested against d3-geo.

**Explorer behavior.** Markers are real links to the origin page. A plain click opens a small popover (place, gems, stones on sale, View stones), and Ctrl/⌘-click opens the page. Close markers cluster on screen when zoomed out, and a cluster zooms to its places. Drag, pinch, double-click, + / − buttons and keys (+ − 0 and arrows) all work. The mouse wheel zooms only with Ctrl/⌘, so the page still scrolls. On phones, one finger scrolls the page until the map is zoomed in. Reduced motion means no zoom animation. There are two layers: "Available now" (places with stones on sale, the default when any exist) and "All known places". "Our sellers" is left out until seller locations are mapped: a seller profile has a city and country but no coordinates. A Map / List toggle and a full Country → Region → Locality list give the same data without the map.

**Where maps appear.** `/origins` (world explorer, the Gilgit-Baltistan drawing in detail, all origins). The home page and Our Story keep the hand-drawn Gilgit-Baltistan map, now placed from coordinates (each marker's old hand-set position is kept as an override, so nothing moved), with a link to `/origins`. Origin pages get a small still map and breadcrumbs (Origins › Pakistan › Gilgit-Baltistan). Stone pages show the same small map in the Origin block. Gem Guide maps wait for Part F, whose locality research will feed "Known localities".

**A country includes its places.** Filtering by Pakistan or Gilgit-Baltistan also shows stones from the valleys inside it, as a gem includes its types.

**Sellers can add a place.** In the listing form: "Not in the list? Add a place" (place, country, optional region, and an optional tap-twice world map for the rough area). Missing country and region levels are created too. Everything new is hidden (`pending`) until the Owner approves it. It appears in the admin queue "Places added by sellers", and Merge a duplicate moves stones, videos and child places, keeps the old name as a spelling and redirects the old address. The listing's free-text "Country of origin" box is replaced by this. Old values stay on existing stones. Place-name search was not added: it would need an outside geocoding service.

**Data step for the live site.** `npm run seed:origins:production` (after `migrate:production`). It is safe to run again, never overwrites the Owner's edits, prints before/after counts, and fails if any stone loses its origin.

## 2026-11-06: Parts B, C, D live; Part E built

**Live update.** The owner made the Neon backup branch `backup-2026-11-06`. The baseline was marked from a temporary copy of the live code: the baseline check compares against the code that is checked out, and the local code already had the new tables. Then the 5 migrations ran, followed by the gem tree, colors and origins data steps.
- Stones: 26 before and after, and no stone address changed.
- Two stones moved to a more specific type (garnet → spessartine, tourmaline → rubellite). Their addresses stayed the same.
- All 26 stones have a color family, and all 15 stones with an origin kept it.
- After the push, the key pages answer 200. /videos and /journal answer 404 until something is published.

**E1 shipping under the price.** The line shows "Insured shipping to [country]: $X · Arrives in N–M business days", plus a duties note. It reads the owner's existing shipping table, which gained "Arrives in, from / to" business-day columns.
- The days are shown only when both are filled.
- The whole line is hidden until the table has rows.
- The country comes from Vercel's `x-vercel-ip-country` header through the existing per-visitor `/next/me` call, so stone pages stay cached for everyone. A visitor's own choice is remembered on their device.
- It is shown only where BALTORO ships: house stones and Route A. A Route B (trusted seller ships) stone shows nothing. One matching function in `src/domain/shipping.ts` now serves checkout, the bag and the stone page.

**E2 bag total before sign-in.** The bag shows stones + insured shipping = total for the chosen country, one shipment per seller (as checkout makes one deal each).
- Shipping that the table cannot price shows "Quoted before you pay".
- The bag says "No other fees from BALTORO", which is true of checkout: the buyer pays the stones plus shipping, and commission is the seller's. Checkout on the server stays the source of truth.

**E3 phone search.** A search icon next to the bag opens a full-screen search with a real Search button, recent searches (kept only on that device, saved on submit or when leaving the box, not for every letter typed) and the most-stocked gems. It is rendered on the page itself, because the header's blur traps fixed panels inside it.

**E4 smarter search.** `src/domain/query.ts` reads the query against a vocabulary built from the database: gem names and trade names, color families with the synonyms in their names, shades and synonyms, places and spellings, and treatments.
- Filler words (stone, gem…) are ignored.
- "unheated / no heat / untreated" means untreated, and "heated" is the Heated treatment.
- "3-5 ct" is a range. "3 ct" means about 3 carats (±10%).
- When something is understood, the search page shows the collection itself (filters, removable chips, counts) with "Understood as …". Leftover words are kept as free text only if they still give results.
- When nothing is understood, the typed text is searched exactly as before, which keeps stock numbers like BAL-AQ-00024 working.
- The spec's tests ("pakistan", "unheated", "pink stone") are covered by unit and browser tests.

**E6 listings.**
- Compact header: smaller title, intro clamped to 3 lines on phones, and the side picture only on large screens. Stones now show in the first screen.
- Shape, origin and treatment filters show counts of stones on sale, and options with none are greyed out unless already chosen. An origin counts the places inside it. The counts are site-wide, not recomputed for each combination of filters: per-combination faceting can come later if the catalog grows.
- Back from a stone page returns to the same place in the list. The position is saved when a stone is opened, restored only on Back, and kept for 30 minutes in that tab.

**E7 stone page.**
- "Verify certificate" button (with the lab's name and the report number) next to the other actions. "Ask on WhatsApp" already existed for BALTORO stones.
- "What happens after I pay?": four steps, closed by default, different for BALTORO stones and marketplace stones (pay BALTORO → payment confirmed / seller sends to BALTORO → inspected and shipped insured → inspection period, then the seller is paid). Payment methods are linked ("How to pay" page) rather than listed, because the Site Settings field holds account details.
- Seller reply time is now calculated: the median over 90 days from a buyer's first message to the first answer, shown only after 3 answered conversations, updated whenever a seller or BALTORO replies. It is shown as words ("Usually replies within a few hours").

**E8.** On phones the announcement bar shows a short line: the new optional "Text on phones" field, or the text up to the first "·". No rotation.

**E9 photos.**
- A "How to photograph a stone" guide in the listing form: face up, daylight, side, scale, short video, inclusions. It uses line drawings, with no stock photos.
- Each photo is checked in the browser for size (long side under 1,200 px) and softness (variance of the Laplacian on the middle half of the photo, where the stone usually is, so a plain background does not count as blur). The result is advice only; the photo is never refused.
- A nudge to add a 10–15 s video once photos exist. It is true, because video already lifts the Recommended sort.
- Real photos now add to the ranking (new "Real photos" weight, default 3, in Marketplace Settings). `npm run rerank` (`rerank:production`) re-saves stones so their ranking follows. It touches no other data, unlike `reindex`, which also re-seeds reference lists.

**E5 lighter sign-in: email codes.** "Email me a code" on the sign-in page, and in the bag "Check out with your email" (the code form comes first). How it works:
- The code is 6 digits. Only a SHA-256 hash of email + code + server secret is kept, in a `login-codes` collection that nobody can read through the API or admin.
- A code works for 10 minutes and allows 5 tries. A new code replaces the old one.
- Sending is rate-limited per email (5 an hour) and per connection (20 an hour), with the Turnstile check. Tries are rate-limited per connection.
- The right code signs in through Payload's own session system (`addSessionToUser` + `jwtSign`, the same steps as a password login), with the same cookie and expiry.
- If the email is new, a buyer account is created on the spot, already verified (the code proved the address), with a random password the buyer can replace with "Forgot password". The form notes the terms and privacy policy.
- Suspended and banned accounts are refused.

Tests: the code is hashed and unreadable, wrong codes lock it, the right code makes a verified buyer whose token Payload accepts, the code works once, and suspended accounts are refused.

**Still waiting on the owner:**
- "Continue with Google" needs a Google Cloud OAuth client.
- Phone/WhatsApp codes for sellers need an SMS provider, which is not chosen yet.

## 2026-11-06: Brand shown as "BALTORO GEMS" (owner request)

The owner asked for the name "BALTORO GEMS" on the site, because baltoro.com belongs to someone else (baltorogems.com was unregistered on 6 Nov). Site Settings → Brand name is now "BALTORO GEMS" on both databases, so page titles, social previews and the footer use it.
- The logo outline stays "BALTORO" exactly as designed. Any words the brand name adds after BALTORO follow it as a small gold label (`Wordmark`), so the name can change again in the admin without code.
- The Urdu signature بلتورو and the Baltoro Glacier story are unchanged.
- Emails still send as "BALTORO <onboarding@resend.dev>" until a real domain is verified in Resend. Resend's test sender only reaches the account owner's own address.

## 2026-11-06: Part F, the Gem Guide system and the Aquamarine sample

**A collection of its own.** `gem-guides` (Content → Gem Guides) holds one guide per gem, linked to its node in the gem tree (unique). It has every F1 part as structured fields: at a glance, the properties table, type sections, locality rows (linked to Origins), price rows, treatments, synthetics and look-alikes, quality, care, folklore, questions and sources. Status is Draft / In review / Published.
- **Only the Owner publishes.** Staff can save Drafts and set In review; the server refuses Published from anyone else.
- **Review dates.** Publishing stamps "Last reviewed" (shown on the page as "Last reviewed November 2026", only once published) and sets "Review again by" to 12 months later.
- **The address stays.** The guide's slug is the gem's slug, so `/gem-guide/aquamarine` keeps working.

**Citations by key.** Every row has a "Sources" box with short keys (`gia-aquamarine, igs-info`) from the guide's own source list. The server refuses a key that is not in the list, so no fact on the page can point to nothing. The page numbers the sources in the order they are first cited and shows small linked footnotes; a run like 4, 5, 6, 7 shows as 4–7.

**Price guide visibility.** A new Marketplace Settings tab "Gem Guide": Public / Trade members only / Hidden (default Hidden), which a guide can override. The rule sits in the price rows' field access, so it holds for the page, the raw `/api` and any future use: anonymous and buyer reads get no rows unless Public; trade members get them when Trade only; staff always. A "Trade only" page stays cached for everyone and loads the table for a signed-in trade member from `/next/guide-prices` (never cached). Price rows are integers in cents with a currency code, per carat, gram or kg, retail or wholesale, as-of month, confidence, and at least 2 sources (checked by the import script).

**BALTORO market data.** Median and range per carat of completed deals for the gem and its types, in USD, single-stone lines only. It appears when at least N deals exist (setting, default 10), and never below 3 whatever the setting, so no single sale can be read off the range. No deal is shown on its own. Today there are none, so the block does not appear.

**Map and places.** The guide page reuses the origins `WorldMap` with both layers: "Available now" (stones of this gem on sale, by place) and "All known places" (the guide's locality rows). Published guides also add their gems to those places on `/origins`. Places a research import needs that are not in Origins yet are created at area level (0.1°) as hidden ("waiting"), with a note, and approved automatically when the Owner publishes the guide. The staff preview shows them. Coordinates come from Wikipedia infoboxes (each place lists its source); the CIA World Factbook was the first choice but was retired in February 2026.

**Locality table.** Pakistan rows are highlighted with a gold edge and tint, and Gilgit-Baltistan rows carry a small "Gilgit-Baltistan" label. The flag is worked out from the row's country and region rather than stored, so it cannot disagree with them.

**The 14 old drafts.** `npm run guides:move` (dry run with `DRY_RUN=1`) copies the old guide text from each gem into a Draft guide, skips gems that already have one, and prints the counts. Development: 14 drafts before, 14 created, 14 drafts after. The old fields on gem types are hidden in the admin and kept until the live counts are confirmed; a later migration removes them. The content seed now writes to Gem Guides.

**Research into the admin.** `GUIDE=aquamarine npm run guides:import` reads `docs/research/gems/aquamarine.json` (written from the notes file next to it), checks every citation and price row first, and saves the guide as a Draft. It never overwrites a Published guide, and running it again changes nothing else.

**Aquamarine sample.** About 2,700 words plus tables: 4 types (trade color categories and specimens; aquamarine has no sub-types in the tree), 16 localities (5 in Pakistan), 5 price rows, 3 treatments, 7 look-alikes, 8 questions, 41 sources. A helper gathered sourced notes; I reopened the key sources (GIA, IGS, GIA's 2018 Pakistan and 2025 Chumar Bakhoor notes, GemsWorld 2026, Bonhams lots, Gemdat) before writing. Left out where only one source exists: Chitral as a locality, top "Santa Maria" at $2,000+/ct, medium colors at $50–70/ct wholesale (both from one publication), rough per gram. No Pakistan-specific price data exists publicly, and the page says so. Folklore is under a "Folklore" heading with a line saying the legends are not claims of fact.

**Migration.** `20261106_080313_gem_guides`: new tables and two settings columns only; the down uses IF EXISTS throughout (tested on development: down then up). `scripts/migration-down-if-exists.mjs` makes a generated down safe this way.

**Not done yet (later in Part F):** the guide index filters (color, hardness, birthstone, found in Pakistan) and search on `/gem-guide`; stone pages pulling their education snippet from the type-level guide; origin pages linking to guides. The index is grouped by family and shows only published guides.
