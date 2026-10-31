# BALTORO: rules for every session

BALTORO is a fine & wholesale gemstone house from Gilgit-Baltistan, Pakistan, and a marketplace where verified sellers sell to buyers worldwide. BALTORO stands in the middle of every deal ("Secure Deal").

**Before starting any phase or feature, re-read the relevant section of `docs/BUILD_SPEC.md`.** Log every important choice in `docs/DECISIONS.md`.

Update 02+03 (launch fixes, sub-types, colors, origins map, Gem Guide, new features): read `docs/UPDATE_02_03.md` before working on these areas.

## Working with the owner
- The owner is not a professional developer. Explain in simple English (Roman Urdu is fine). Give click-by-click steps for any account setup.
- Ask only about accounts/credentials or real business decisions. Decide everything else and log it.
- Build phase by phase (spec section 14). At the end of each phase: typecheck, lint, tests, production build, then Playwright full-page screenshots at 390 / 768 / 1440 px. Critique them against spec 4.9, fix, re-shoot, then report simply.
- Use the frontend-design skill for all UI work.
- Check current versions/docs on npm and official sites; don't rely on memory.

## Brand
- Name **BALTORO**, descriptor "Fine & Wholesale Gemstones", tagline "Born where the mountains meet." These and all contact details come from the `site-settings` global. Never hard-code them in components.
- Voice: quiet confidence, short sentences, facts over adjectives, no hype, every treatment disclosed. American English (color, jewelry).
- **Never invent business facts** (years, awards, certifications, testimonials, team, numbers, elevations). Use clearly marked placeholders editable in the admin. Only use the origin facts listed in spec section 2.
- Urdu signature بلتورو is an inline SVG, used sparingly, never instead of the English name.
- Never: purple/blue gradients, glassmorphism everywhere, Inter/Roboto/system fonts, pill buttons, emoji icons, auto-advancing carousels, arrival pop-ups, fake scarcity/reviews/badges.

## Design tokens (CSS variables + Tailwind theme, defined once in globals.css)
| Token | Hex | Use |
|---|---|---|
| `--obsidian` | #0A0A0C | page background |
| `--basalt` | #121216 | raised surfaces |
| `--graphite` | #1D1D22 | cards, borders |
| `--ivory` | #F3EEE5 | text on dark; light reading surface |
| `--mist` | #A9A9B4 | secondary text on dark |
| `--gold` | #C6A15B | accent on dark, sparingly (hairlines, labels, focus, primary button) |
| `--gold-deep` | #7A5C26 | gold text on ivory |
| `--glacier` | #9FD8DF | links, highlights, Verified Seller mark |
Gem colors (swatches/glows only): ruby #9B1B30, sapphire #1F4FA3, emerald #0F7A4F, aquamarine #7FCFD6, pink tourmaline #D9548A, peridot #9DBA3A, spinel #C2335A, imperial topaz #D98A3D, amethyst #6E3FA3, citrine #E3A428, garnet #7A1E2B.
- Fonts (next/font): Cormorant Garamond (display, 300/400 + italic, leading 0.95–1.05), Jost (body/UI), IBM Plex Mono (carats, mm, SKUs, prices, deal amounts, Gem Passport). Labels: small caps, tracking 0.18–0.24em. Body 17–18 px / 1.6.
- Shape: 45° **facet chamfer** on one corner (clip-path) for buttons, frames, tags, cards. No pills. Hairlines are 1 px gold at ~20% opacity.
- Motion: easing `cubic-bezier(0.22, 1, 0.36, 1)`, 300–900 ms, nothing bouncy. Always respect `prefers-reduced-motion`. Animation never hides content from SEO or delays first paint. Lenis on the public site only.
- WCAG 2.2 AA contrast, visible focus, full keyboard support, alt text on every image. Mobile-first at 390 px.
- Use logical CSS properties (`ms-`/`me-`, `start`/`end`) so Urdu/Arabic RTL works later.

## Stack
Next.js 16 App Router + React 19 + TypeScript (strict) · Payload CMS 3 (in the same app, admin at `/admin`) · PostgreSQL on Neon (`@payloadcms/db-postgres`) · Tailwind CSS v4 · Cloudinary (public images/video) · Cloudflare R2 private bucket (ID docs, payment proofs, payout details) · Resend email · GSAP + ScrollTrigger + SplitText, Motion, Lenis, React Three Fiber + drei · next-intl · zod · @react-pdf/renderer · Vitest + Playwright. Package manager: **npm**. All scripts must work on Windows and Linux (use cross-env, no bash-only commands in npm scripts).

## Code conventions
- `src/collections`, `src/globals`: Payload schema. `src/access`: all access helpers (one place). `src/domain`: pure business logic (deal state machine, money, commission, masking), with no Payload or React imports, unit-tested. `src/jobs`: scheduled tasks. `src/lib`: integrations. `src/components/{ui,brand,stone,three,motion,account}`.
- Server Components by default. Client components only where interaction needs them. Heavy libraries (three, GSAP plugins, PDF) are dynamically imported.
- Every user-facing string in the seller area, Sell hub, account area and emails goes through next-intl (`src/i18n/messages/en.json`).
- Never hard-code options the owner may want to change (gem types, treatments, labs, shapes, fees): they come from collections or settings.
- Images: fixed aspect ratios (4:5 cards, 1:1 thumbs), dark stage, faceted SVG placeholder when there is no photo. Never a broken image.

## Windows gotchas (learned the hard way)
- Never edit source files with PowerShell `Get-Content`/`Set-Content`: Windows PowerShell 5 reads UTF-8 as ANSI and garbles characters (it broke `DealerTable.tsx` once). Use the editor or Node.
- In Git Bash, never put backticks or `${…}` inside `node -e "…"` replacements: the shell eats them. Use the editor for template strings.
- The file system ignores letter case: `Button.tsx` and `button.tsx` are the same file here but not on Linux. Rename with `git mv`.
- Stop any running `next start`/`next dev` before `npm run build`, or old pages get re-cached with stale file names.

## Security rules (never cut corners)
- **Access control:** every collection and every sensitive field has explicit Payload access functions from `src/access`. Sellers see only their own listings, deals, offers, payouts and messages. Buyers see only their own. Prove it with tests that hit the raw `/api` as different users.
- **Public data goes through "safe view" mappers** that pick allowed fields. Never send raw Payload docs to the browser. Trade prices, minimum offers, third-party contact details and buyer addresses must never appear in page source, sitemaps, JSON-LD or OG images.
- **Money:** integers in minor units + ISO currency code. Calculated only on the server, never trusted from the client. Every money or status change writes to `audit-log`.
- **Deals:** only valid state-machine transitions (`src/domain/deal`), checked server-side against role, state and deadlines.
- **Private files** (ID docs, payment proofs, payout details) live only in the private R2 bucket, use short-lived signed URLs with owner/Owner-role access, and are never logged or put on the public CDN.
- Strip EXIF/GPS from every upload. Validate upload type and size.
- Email verification before buying, messaging or selling. Rate limits on auth, messages, offers and forms. Turnstile on public forms. Secure headers (CSP, HSTS).
- Secrets only in `.env` (keep `.env.example` current). Never commit `.env`.
- **Integration tests write to the database.** Never run them against the production database. Tests create and delete only their own data, and any simulated clock (`runScheduledChecks(payload, future, { orderIds })`) must be scoped to the test's own orders.
