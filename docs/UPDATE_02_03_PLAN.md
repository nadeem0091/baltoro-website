# Update 02+03: the plan

Status: **waiting for the owner's OK** (31 Oct 2026). Nothing in this plan has been built yet.
The update itself is in [UPDATE_02_03.md](UPDATE_02_03.md). Progress will be kept in `docs/research/STATUS.md` and `docs/PERF.md`.

---

## 1. What I found in the current code (before planning)

| Problem from the review | What actually causes it |
|---|---|
| Total Blocking Time 22–25 s | Lighthouse's test browser has no graphics card. It draws WebGL in software ("SwiftShader"). Our check `canRun3D()` only asks "is WebGL there?", so the glass-like 3D gem (a very heavy material) runs on the CPU and blocks the page for many seconds. Real phones are much less affected, but Google scores what Lighthouse sees. |
| Heavy HTML (home 450 KB, collection 597 KB locally) | Two things. (1) Every stone card draws its gem picture as a big inline SVG (up to 800 small polygons per page). (2) Next.js sends the same content twice: once as HTML and once as data for React (~45% of the page). |
| No migration files | The live database got its tables by "auto-push" (fine in development). Update 02+03 changes the database a lot, so we must switch to proper, reversible migration files **first**. |

Good news: pagination ("Load more", 24 per page) and the off-screen pause for the 3D gem already exist; the nested-docs plugin needed for the gem tree is already installed.

---

## 2. Performance plan (Part A1)

Measure first: Lighthouse mobile + desktop on the live site and locally, 3 runs each, median, written to `docs/PERF.md`. Repeat after every change that affects speed.

1. **3D gem only on real graphics hardware.**
   - Read the GPU name (`WEBGL_debug_renderer_info`). Never start 3D on SwiftShader, llvmpipe or "Basic Render".
   - Add a safety check: if the first frames take too long, stop and keep the still picture.
   - Load the 3D only after the page is idle, as now. Keep the existing rules: no Save-Data, no reduced-motion, enough CPU cores and memory.
2. **Cheaper 3D.**
   - Render on demand, capped at 30 fps.
   - Pixel ratio at most 1.5.
   - Stop when off screen or when the tab is hidden.
   - On phones, use a simpler glass material and no post-processing.
   - The still poster we just made becomes the normal view for every device that doesn't get 3D.
3. **Lighter HTML.**
   - Gem pictures become small cached SVG files (one per shape and color, made at build time), referenced by the cards instead of being drawn inline.
   - Cards render on the server, and only the fields a card needs are sent.
   - Menu and filter data are trimmed.
   - Target: under 100 KB of HTML per listing page.
4. **JavaScript.**
   - Modern browsers only, so no legacy polyfills.
   - three.js and R3F only on the home page.
   - GSAP plugins only where used; map and PDF code only on their pages.
   - Remove unused code, and turn on production source maps.
   - Check GSAP/Lenis code for layout reads inside scroll loops.
5. **Fonts and CSS.** Subset the fonts, preload the two that are visible above the fold, and check that no CSS blocks rendering.

Targets (Part A): mobile Performance ≥ 90, TBT < 200 ms, LCP < 2.5 s, CLS < 0.1, no "loaded too slowly" warning; Accessibility, Best Practices and SEO stay at 100.

---

## 3. Taxonomy model (Part B)

- **Keep the existing `gem-types` collection** (every stone already points to it) and turn it into a tree using the nested-docs plugin. It is renamed "Gems & types" in the admin.
- **New fields:**
  - `level`: family / gem / type / sub-type
  - `parent`
  - `aliases`: trade names and spellings
  - `menuGem`: whether it shows as a first-class gem in the menu
  - `foundInPakistan`
  - `colors`: links to color shades
  - `guide`: link
  - `showInMenu`, `order`, image, short description
- **Families become nodes too:** Beryl, Corundum, Quartz… Amethyst sits under Quartz but has `menuGem` ticked, so it still appears in the menu by itself.
- **Mineral names:** IMA-valid names are checked on Mindat. Trade names (rubellite, tsavorite, sphene) are stored as aliases.
- **Specimens:** extra fields on stones of form "specimen":
  - associated minerals / matrix
  - L × W × H in cm
  - weight in grams
  - size class (thumbnail → museum, with ranges from a cited source)
- **URLs.** Every node has a unique slug and lives at `/gems/[slug]`, for example `/gems/beryl`, `/gems/aquamarine` and `/gems/padparadscha`.
  - Stone pages **keep their current address** `/gems/[gem]/[stone]`. Here "gem" is the stone's menu-gem ancestor, so no stone URL changes.
  - Any slug that ever changes gets a 301 redirect from a `redirects` table.
- **Moderation.** "Suggest a type" (seller wizard) creates a pending node that only staff can see. You approve, merge (stones move over and the old slug redirects) or reject it.

## 4. Color model (Part C)

- **Two new collections.**
  - `color-families`: about 15 families. They keep today's slugs so `/color/red` etc. still work, and add grey, teal and color-change.
  - `color-shades`: name, family, swatch (hex or two-stop gradient), synonyms, description, typical gems, sources, and a **lab-only** flag.
- **New stone fields:**
  - family (required) and shade (optional, filtered by family, suggested by the gem)
  - secondary hue, tone (light/medium/dark), saturation (soft/moderate/vivid)
  - distribution (even/zoned/bi-color/parti)
  - color change (daylight / incandescent)
  - phenomena (star, cat's eye, play-of-color…)
- **Lab-only shades** (pigeon's blood, royal blue, padparadscha, Paraíba): sellers can't pick them. They appear only when staff tick "stated on the lab report", and the page shows "per lab report".
- **Migration.** Today's 13 values map to the new families, and "yellow-green" becomes green with the secondary hue "yellowish". The old field stays (hidden) until the counts are confirmed, which keeps the migration reversible.

## 5. Origins & map model (Part D)

- **Turn the existing `origins` collection into a tree.**
  - Fields: `kind` (country / region / locality), parent, aliases (Shigar / Shiger), latitude and longitude.
  - Localities are **rounded to 0.1°** (about 10 km), so no exact mine points are stored or shown.
  - Status: approved or pending.
- **Migration.** The current GB origins stay as localities with the **same slugs**, so `/origin/...` URLs keep working. "Pakistan" and "Gilgit-Baltistan" are added above them.
- **World map.**
  - Natural Earth land and coastline data (public domain), Equal Earth projection, and no political borders.
  - Drawn once at build time into a static SVG, so it's tiny and needs no tile service.
  - The interactive layer (zoom, pan, clustering, popovers) is loaded only on map pages, after the page is idle.
  - Every marker is a real link, and a "List view" button shows the same data as a list.
- **GB detail view.** Exactly today's hand-drawn look. Markers now come from coordinates instead of hand-set x/y positions; an override is kept for fine-tuning.
- **Layers:** Available now (live stones), Known localities (from Gem Guide research), Our sellers (country level only).
- **Sellers can add a locality** in the listing wizard: name, country, region, and a place search or a tap on the map. It goes to your moderation queue. "Origin unknown" is allowed and never mapped.

## 6. Gem Guide data model (Part F)

- **New collection `gem-guides`** linked to a taxonomy node. It holds every field in section F1 of the update:
  - at a glance, properties, and type sections
  - locality rows (linked to origins, so they feed the map)
  - treatment rows, synthetics and look-alikes
  - price rows (type, origin, tier, size band, treated or untreated, low/high per carat, retail or wholesale, as-of date, confidence, sources)
  - quality tips, care, folklore (labeled), FAQ, sources
  - status, last reviewed, review-again date, reviewer
- **Existing drafts.** The 14 guide drafts in the gem-types `guide` group move into `gem-guides` as Drafts.
- **New settings:**
  - Price guide visibility, global and per guide (Public / Trade members only / Hidden).
  - The minimum number of deals before "BALTORO market data" shows (default 10).

## 7. Migrations and safety

1. **Before anything else:** create a baseline migration file that matches today's live database exactly, and check it against a copy of production. After that, auto-push is turned off for production.
2. **Every schema change:** a migration file with `up` **and** `down`.
3. **Every data change:** a script with a dry run that prints before/after counts. Old fields are kept until the counts are confirmed, then removed in a later migration.
4. **Before each production migration:** a Neon backup branch (for example `backup-2026-11-02`), plus a check that it opens.
5. **Order on the live site:** backup → migrate → count check → you see the counts → keep or roll back.
6. Tests keep running only against the development branch.

## 8. Research workflow (Parts B, C, F)

- **One notes file per gem:** `docs/research/gems/<slug>.md`. Every fact has its source URL and access date. Key facts need 2 independent sources, and every price range needs 2 sources plus a confidence level.
- **Parallel research.** Helper agents may research several gems at once, but they must return every claim with its source. I open and check the sources before anything is written.
- **Into the admin.** Content goes in as **Draft** through a script that reads a structured data file next to the notes. You publish.
- **If a source can't be read** (some sites block automated reading), I note that and use another source or write "not well documented". Nothing is invented.
- **Progress:** `docs/research/STATUS.md`, with done, next and open questions.

## 9. Batches

1. **Sample:** Aquamarine, complete. Then I wait for your approval of depth, tone, layout and price format.
2. **Batch 1:**
   - The Beryl family: emerald, morganite, heliodor, goshenite, red beryl
   - Tourmaline, Topaz, Corundum (ruby, sapphire), Spinel, Peridot, Apatite, Garnet
   - Quartz, all types including the chalcedony group
3. **Batch 2:** Zoisite (tanzanite), Chrysoberyl, Spodumene, Zircon, Opal, Feldspar, Fluorite, Titanite, Lapis lazuli, Jade, Turquoise, plus any gem sellers list.
4. **Batch 3:** short guides for collector mineral species, Pakistan/GB minerals first.

## 10. Order of work

Each step ends with typecheck, lint, tests, build, screenshots at 390/768/1440 and a short report.

1. **Migrations baseline** (section 7), so later steps are safe.
2. **Part A:** performance (with before/after in PERF.md), A2–A7.
   - Report to you, then push live.
3. **Parts B, C, D:** taxonomy, colors, origins and maps.
   - Migrations shown with counts.
   - **Wait for your OK.**
4. **Part E:** shipping estimate, bag total, mobile search, smarter search, lighter sign-in, listing and stone-page extras, photo guide.
5. **Part F:**
   - Guide system, then the Aquamarine sample. **Wait for your approval.**
   - Then batches 1–3, continuing in later sessions alongside Part G.
6. **Part G:** G1–G4 and G6, then G5, G7, G8. G9 later.

This is many sessions of work. Every session starts by reading STATUS.md and this plan.

## 11. Things only you can decide or set up

| When | What | My suggested default |
|---|---|---|
| Now | **Backups before live migrations:** you click "Create branch" in Neon each time (I give the steps), **or** you create a Neon API key so I can make the backup branch myself. | You click it. No new key to protect. |
| Now | **Price guide default visibility** | **Hidden** until you approve the Aquamarine sample, then you choose. |
| Part E | **Google sign-in** needs a Google Cloud account and an OAuth client. | I'll give click-by-click steps then. |
| Part E | **Delivery times** ("arrives in N–M business days") per shipping zone. The fee table exists, but the days don't. | Empty fields in Marketplace Settings. The line is hidden until you fill them. |
| Part G | Labs and prices for the optional lab test; the wording of every BALTORO Promise. | Placeholders, hidden until you confirm. |
