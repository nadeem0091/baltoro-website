# BALTORO

Fine & wholesale gemstones from Gilgit-Baltistan, and a marketplace where verified sellers sell to buyers worldwide, with BALTORO in the middle of every deal (Secure Deal).

| Document | What is in it |
|---|---|
| [docs/BUILD_SPEC.md](docs/BUILD_SPEC.md) | The full brief |
| [docs/DECISIONS.md](docs/DECISIONS.md) | Every important choice and why |
| [docs/DEPLOY.md](docs/DEPLOY.md) | Putting the site online (Vercel or your own server), domain, email, backups |
| [docs/ADMIN_GUIDE.md](docs/ADMIN_GUIDE.md) | Using the admin, step by step |
| [docs/SELLER_GUIDE.md](docs/SELLER_GUIDE.md) | Guide for sellers (simple English, ready for Urdu) |
| [docs/LAUNCH_CHECKLIST.md](docs/LAUNCH_CHECKLIST.md) | Everything to tick before going live |

## Run it on your computer (Windows)

1. Install **Node.js 24** (LTS, version 24.22.1 or newer) from https://nodejs.org. Choose the Windows installer and click through it.
2. Install **Git** from https://git-scm.com if you don't have it.
3. Copy `.env.example` to a new file named `.env` in the same folder, and fill it in (the table below says where each value comes from).
4. Open a terminal in this folder and run:

```bash
npm install
```

```bash
npm run dev
```

5. Open http://localhost:3000 for the site and http://localhost:3000/admin for the admin.
6. First time only: create your Owner account with `npm run create-owner`.

The same commands work on Linux and macOS.

## Settings (`.env`)

Never share this file and never put it on GitHub (it is already ignored).

| Name | What it is | Where to get it |
|---|---|---|
| `DATABASE_URL` | The database | Neon → your project → **Connect** → Pooled connection |
| `PAYLOAD_SECRET` | Signs logins | Make one: `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"` |
| `NEXT_PUBLIC_SERVER_URL` | The site address, no slash at the end | `http://localhost:3000` on your computer; `https://your-domain` live |
| `CRON_SECRET` | Lets the scheduler run the 5-minute job | Make one (same command as above) |
| `PREVIEW_SECRET` | Lets the admin preview Journal drafts | Make one (same command) |
| `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`, `NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME` | Public photos and videos | Cloudinary → **Settings → API Keys** |
| `R2_ACCOUNT_ID`, `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY`, `R2_PRIVATE_BUCKET` | Private files: ID documents, payment proofs, Sell-to-BALTORO photos | Cloudflare → **R2** → your bucket; **Manage API tokens** |
| `RESEND_API_KEY`, `EMAIL_FROM` | Sending email | Resend → **API Keys**; `EMAIL_FROM` after verifying your domain (DEPLOY.md) |
| `NEXT_PUBLIC_TURNSTILE_SITE_KEY`, `TURNSTILE_SECRET_KEY` | Anti-bot check on forms | Cloudflare → **Turnstile** (DEPLOY.md) |
| `NEXT_PUBLIC_UMAMI_WEBSITE_ID` | Visitor statistics (optional, no cookies) | cloud.umami.is → **Settings → Websites** |
| `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` | Not used yet | Leave empty |

## Useful commands

| Command | What it does |
|---|---|
| `npm run dev` | Start the site on your computer |
| `npm run build` then `npm run start` | Build and run the production version (stop `dev`/`start` before building) |
| `npm run create-owner` | Create the Owner account, or make an existing account the Owner |
| `npm run seed` | Add catalog choices, sample stones and sellers, Gem Guide and policy drafts |
| `npm run seed:content` | Add only missing Gem Guide and policy drafts (never overwrites your edits) |
| `npm run samples:delete` | Delete every sample stone, seller and account (do this before launch) |
| `npm run typecheck` | Check the TypeScript types |
| `npm run lint` | Check code style |
| `npm run test:int` | Run all tests (unit tests and database tests) |
| `npm run generate:types` | Refresh the data types after changing the admin structure |
| `npm run generate:importmap` | Refresh the admin's component list after adding admin components |

Helper scripts (in `scripts/`): `check-i18n.mjs` (no missing text in `en.json`), `a11y-audit.mjs <url>` (accessibility check), `check-overflow.mjs` (pages wider than a phone), and the `screenshots*.mjs` scripts used at the end of each phase.

## Tests

`npm run test:int` runs 96 tests. The database tests create and delete only their own test accounts and data. **They write to the database: run them only against a development database, never the live one** (DEPLOY.md shows how to keep a separate production branch).

## How it is built

Next.js 16 (App Router) and React 19 with TypeScript; Payload CMS 3 in the same app (admin at `/admin`); PostgreSQL on Neon; Tailwind CSS 4; Cloudinary; Cloudflare R2; Resend; next-intl; Vitest and Playwright. The code layout and rules are in [CLAUDE.md](CLAUDE.md).
