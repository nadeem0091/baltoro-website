# BALTORO: handover for a new Claude session

> **Owner, read this first:** start a new chat in Claude (Code tab) with the folder `E:\website gems stone` open, and paste this one line:
>
> **"Read docs/HANDOVER.md and CLAUDE.md fully, then continue the BALTORO work from there. Explain to me in simple Roman Urdu/English."**
>
> Claude will read everything below and carry on by itself.

Written 10 Nov 2026 by the previous Claude session, when the owner moved to their own Claude account. Everything below was true on that date.

---

## 1. Who and what

- **Owner:** runs BALTORO; not a professional developer.
  - Wants simple English or Roman Urdu and click-by-click steps for anything done in an outside account.
  - Is often away and has said: **"continue the next phase yourself, don't ask"**. Ask only about accounts, passwords, payments and real business decisions.
- **BALTORO:** a fine & wholesale gemstone house from Gilgit-Baltistan, Pakistan, plus a marketplace where verified sellers sell worldwide. BALTORO stands in the middle of every deal ("Secure Deal").
- **Rules for all work:** `CLAUDE.md` (brand, design tokens, security, stack, Windows gotchas). Read it fully.
- **The spec:** `docs/BUILD_SPEC.md`. The current update is `docs/UPDATE_02_03.md`, and how it is being done is in `docs/UPDATE_02_03_PLAN.md`.
- **Every past decision and its reason:** `docs/DECISIONS.md`. Read the latest entries first.
- **Admin how-tos for the owner:** `docs/ADMIN_GUIDE.md`. **Deploy steps:** `docs/DEPLOY.md`. **Research progress:** `docs/research/STATUS.md`.

## 2. Where things are

| What | Where |
|---|---|
| Code (this folder) | `E:\website gems stone` (Windows 11, Git Bash and PowerShell) |
| GitHub | `nadeem0091/baltoro-website`, branch `main`. Every push to `main` deploys to Vercel. |
| Live site | https://baltorogems-website.vercel.app (Vercel project `baltorogems-website`). The old `baltoro-website.vercel.app` redirects here. Admin: `/admin` |
| Database | Neon Postgres. Development DB in `.env`; live DB in `vercel-production.env`. **Both files are secret and git-ignored. Never print them or commit them.** |
| Images/video | Cloudinary. Private files are in a Cloudflare R2 bucket. |
| Email | Resend. The sender is still `onboarding@resend.dev`, which only reaches the Resend account owner's own inbox, until a real domain is verified. |
| Security check | Cloudflare Turnstile widget "BALTORO". Hostnames: `localhost` and `baltorogems-website.vercel.app`. |
| Claude memory backup | `E:\baltoro-claude-backup` (copy `memory\*` into `C:\Users\nadee\.claude\projects\E--website-gems-stone\memory\` if memory is empty) |

## 3. Status of Update 02+03 (all of A–F are LIVE)

- **A**: performance and launch fixes. Live.
- **B**: gem tree (family → gem → type), 182 nodes, `/gems/<slug>`. Live.
- **C**: 14 color families and 111 shades, `/colors`, lab-only terms. Live.
- **D**: origins tree (country → region → locality, coordinates rounded to 0.1°), world map at `/origins`, "Origins" in the header menu. Live.
- **Videos + Journal**: `videos` collection, Video block in posts. The pages stay hidden until the first video or post is published (by design). Live.
- **E**: shipping line under the price, bag total, phone search, smart search, email-code sign-in, filter counts, verify-certificate button, reply time, photo checks, photo ranking. Live.
- **F**: `gem-guides` collection and guide pages. 14 old drafts were moved, and the full researched Aquamarine guide was imported. **All are Drafts on live**: the owner publishes them in admin → Gem Guides. Price guide visibility defaults to Hidden.
- **Brand:** Site Settings → Brand name = **"BALTORO GEMS"** on both databases. The logo outline stays "BALTORO", with "GEMS" as a small gold label. **The live header may still show "BALTORO"**, because the settings cache only refreshes on an admin save. The owner must open admin → Site Settings → **Save** once.

### Gem Guide research (Part F batches)
- **Done and committed, imported only into the DEVELOPMENT admin, not yet live:** emerald, topaz, tourmaline, morganite, heliodor, goshenite, red-beryl. Files are in `docs/research/gems/<slug>.md` + `.json`.
  - To put one on live (no migration needed): `GUIDE=<slug> npm run guides:import:production`. It arrives as a Draft and adds any new origins hidden.
  - Run a `DRY_RUN=1` first.
- **In progress, not finished, may be partial:** ruby, plus uncommitted edits to topaz files. Check `git status`, then finish or redo them.
- **Still to do (Batch 1):** sapphire, spinel, peridot, apatite, garnet, quartz and its types, amethyst, citrine, then Batches 2–3 (plan section 9).
- **Research rules (plan section 8):** every fact has a URL and an access date, key facts need 2 sources, and price ranges need 2 sources plus a confidence level. Never invent anything; write "not well documented" when sources are thin.

## 4. What is next

1. **Owner's small tasks** (remind them; do not do these for them):
   - Admin → Site Settings → **Save** (for "BALTORO GEMS").
   - Read and **Publish** the Aquamarine guide.
   - Fill **Marketplace Settings → Insured shipping fees** (zones, fees, "Arrives in" days); the shipping line stays hidden until then.
   - Publish the first video or post if they want Videos/Journal visible.
2. **Finish the Gem Guide Batch 1 research** (above), then import the finished guides to live as Drafts and tell the owner.
3. **Part G** (`docs/UPDATE_02_03.md` section 8): first G1 Top Seller badge, G2 optional lab test at checkout, G3 market price note, G4 compare stones, G6 alerts; then G5 Wanted board, G7 honest social proof, G8 BALTORO Promise page (the owner confirms every promise). G9 comes later.
4. **Waiting on the owner:**
   - **Domain:** baltorogems.com was unregistered on 6 Nov. The owner buys it themselves. Then: add it in Vercel, set `NEXT_PUBLIC_SERVER_URL`, add it to Turnstile, verify it in Resend (this fixes email delivery), and change `EMAIL_FROM`.
   - **"Continue with Google"** needs the owner's Google Cloud OAuth client.
   - **Seller phone/WhatsApp codes** need an SMS provider.

## 5. How to work safely (learned the hard way)

- **Live database changes:** the owner makes a Neon backup branch first (give click steps: Neon → Branches → Create branch, parent = production). Then: `npm run migrate:production` → any data step (with `DRY_RUN=1` first) → `npm run migrate:status:production` shows "Ran: Yes" → push. **Never push a commit with a new migration before migrating live:** Vercel deploys on every push and the site would break.
- **The baseline is done.** Never run `db:baseline:production` again.
- **Commits with no schema change** (docs, research, UI) can be pushed directly.
- **If another Claude session shares this folder**, never push the shared `main` while it has unfinished work. Push from a temporary worktree:
  1. `git worktree add <dir> origin/main`, cherry-pick or commit the change there.
  2. Link `node_modules` as a junction (remove it afterwards with `[System.IO.Directory]::Delete(path,$false)`, never `rm -rf`, which deletes the real packages).
  3. Copy the env files in only if needed, and delete them afterwards.
- **Settings changed by a script** don't show on the site until the matching cache tag refreshes: an admin "Save" does it, a redeploy does not. Prefer telling the owner to change Site Settings in admin.
- **`payload run` scripts:**
  - Use top-level await.
  - Pass `context: { disableRevalidate: true }` when writing.
  - `DRY_RUN=1` style env flags work; argv flags don't.
  - Temporary scripts go in `src/seed/_tmp-*.ts`; delete them afterwards.
- **Builds:** stop any `next start`/`next dev` before `npm run build`. A build takes ~10 min, so run it in the background. Preview configs `baltoro-dev` and `baltoro-prod` are in `.claude/launch.json`.
- **Screenshots** (needed after every phase, at 390/768/1440): `MSYS_NO_PATHCONV=1 node scripts/screenshots.mjs http://localhost:3000 docs/screenshots/<name> /path1 /path2`
- **Checks before saying "done":** `npx tsc --noEmit`, `npm run lint`, unit tests (`vitest run tests/unit`), the relevant integration tests (`tests/int/*`, dev DB only), `npm run build`, and Playwright e2e against `next start`.
- **Watching a deploy:** `gh` is not installed. Poll a URL on the live site until the new content appears.
- **Windows:** never edit source with PowerShell Get-Content/Set-Content (it breaks UTF-8). Use the editor or Node. In Git Bash, avoid backticks and `${}` inside `node -e "..."`.
- **Security:** follow CLAUDE.md's security rules. Public data only goes through safe-view mappers, money is integers, every access rule is in `src/access`, and secrets never appear in output.

## 6. Owner preferences

- Simple language, short steps, Roman Urdu is welcome.
- Before any live database change, ask for the Neon backup and wait for "done".
- Never enter their passwords or card details; they sign in and pay themselves.
- They like seeing proof: live page checks and screenshots.
- Never invent business facts (years, awards, numbers, testimonials). Use placeholders the owner can edit.
