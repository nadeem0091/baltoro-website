# Putting BALTORO online

Two ways. Pick one:

- **A. Vercel (recommended).** Easiest. No server to look after. Needs the paid Vercel **Pro** plan, because the site runs a small job every 5 minutes (check the current price on vercel.com/pricing).
- **B. Your own server (VPS) with Docker.** Cheaper at scale, but you look after the server.

Both use the same outside services you already set up: **Neon** (database), **Cloudinary** (photos and video), **Cloudflare R2** (private files), **Resend** (email) and **Cloudflare Turnstile** (anti-bot).

---

## Before you start (both ways)

### 1. A separate database for the live site

Your tests write to the database. **Never run the tests against the live database.**

1. Open https://console.neon.tech and choose your project.
2. Click **Branches** in the left menu, then **Create branch**. Name it `production`, and create it from `main`.
3. Open the new branch, click **Connect**, choose **Pooled connection**, and copy the connection string.
4. This string is the live site's `DATABASE_URL`. Keep the old one in your own computer's `.env` for testing.

**Backups.** Neon keeps a history you can restore from. In Neon: **Settings → Storage** set the history retention as long as your plan allows (the free plan keeps only a short history; paid plans keep it longer). To restore: **Branches → production → Restore** and pick a time. For an extra copy once a day, see "Daily backup file" at the end of this guide.

### 2. Your domain

You need a domain, for example `baltoro.com`. If you don't have one yet, buy it at Cloudflare (**Domain Registration → Register Domains**). Having the domain in Cloudflare makes the email and Turnstile steps easier.

### 3. Email from your domain (Resend)

Right now Resend can only email *you*. To email buyers and sellers, verify your domain:

1. Open https://resend.com → **Domains → Add Domain**. Type your domain (for example `baltoro.com`), region **EU (Ireland)** or **US East**, click **Add**.
2. Resend shows 3 or 4 DNS records (types `MX` and `TXT`).
3. In Cloudflare: your domain → **DNS → Records → Add record**. Copy each record exactly (type, name, value). For `MX`, set the priority shown. Turn the orange cloud **off** (grey, "DNS only").
4. Back in Resend click **Verify DNS Records**. It can take a few minutes up to a few hours.
5. When it says **Verified**, set in your settings: `EMAIL_FROM=BALTORO <hello@baltoro.com>` (use your own address on your domain).

### 4. Turnstile keys (anti-bot on forms)

1. Cloudflare dashboard → **Turnstile → Add widget**.
2. Name `BALTORO`, add your domain (and `localhost` if you want), widget mode **Managed**. Click **Create**.
3. Copy the **Site Key** into `NEXT_PUBLIC_TURNSTILE_SITE_KEY` and the **Secret Key** into `TURNSTILE_SECRET_KEY`.

Without real keys, live forms refuse to send (on purpose).

### 5. Secrets you make up yourself

`PAYLOAD_SECRET`, `CRON_SECRET` and `PREVIEW_SECRET` must each be a long random text that nobody can guess. To make one, run this on your computer and copy the result:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

Run it three times, one for each. Never share them.

### 6. Analytics (optional)

1. Make a free account at https://cloud.umami.is.
2. **Settings → Websites → Add website**, type your domain.
3. Copy the **Website ID** into `NEXT_PUBLIC_UMAMI_WEBSITE_ID`. Leave it empty to turn analytics off.

---

## A. Vercel

1. Put the code on GitHub: create a **private** repository at https://github.com/new and push this folder to it (`git remote add origin …` then `git push -u origin main`).
2. Open https://vercel.com → **Add New → Project** → **Import** your repository.
3. Framework: **Next.js** (found automatically). Leave the build settings as they are.
4. Open **Environment Variables** and add every line from your `.env` (see the table in README.md), with these live values:
   - `DATABASE_URL`: the **production branch** string from step 1.
   - `NEXT_PUBLIC_SERVER_URL`: `https://your-domain` (no slash at the end).
   - `PAYLOAD_SECRET`, `CRON_SECRET`, `PREVIEW_SECRET`: new random values from step 5.
5. Click **Deploy**. The first build takes a few minutes.
6. **Domain:** Project → **Settings → Domains → Add**, type your domain. Vercel shows a DNS record; add it in Cloudflare (**DNS → Records**, cloud **grey**). Wait until Vercel shows a green tick.
7. **Scheduled jobs:** the file `vercel.json` already asks Vercel to run the site's job every 5 minutes (reservations, deadlines, reminders, auto-accept, currency rates, deleting old ID documents). Vercel sends your `CRON_SECRET` with each call. Check it under **Settings → Cron Jobs**.
   - **On the free Hobby plan** Vercel runs it only once a day. Add a free 5-minute schedule at https://cron-job.org: URL `https://your-domain/api/payload-jobs/run?allQueues=true`, every 5 minutes, with the header `Authorization: Bearer YOUR_CRON_SECRET`. Note: Vercel Hobby is for non-commercial use; use Pro for the real launch.
8. Open `https://your-domain/admin` and create your Owner account (see "Your Owner account" below).

Every time you push to GitHub, Vercel builds and publishes the new version.

---

## B. Your own server (VPS) with Docker

You need a Linux server (Ubuntu 24.04, at least 2 GB memory; for example Hetzner, DigitalOcean or Contabo) and its IP address.

1. **Point the domain to the server.** In Cloudflare: **DNS → Records → Add record**: type `A`, name `@`, value = your server's IP, cloud **grey**. Add another `A` record with name `www` and the same IP.
2. **Log in to the server** and install Docker:

```bash
curl -fsSL https://get.docker.com | sh
```

3. **Copy the site** to the server (for example `git clone` your private GitHub repository), then go into its folder.
4. **Settings:** copy `.env.example` to `.env` and fill it in (same live values as in the Vercel steps). Keep this file only on the server.
5. **Domain for HTTPS:** open `Caddyfile` and replace `baltoro.example` with your domain (both places).
6. **Build and start:**

```bash
DOCKER_BUILDKIT=1 docker compose build
```

```bash
docker compose up -d
```

Caddy gets the HTTPS certificate by itself. After a minute, open `https://your-domain`.

7. **Scheduled jobs** run inside the site itself on a server (no extra cron needed).
8. **Updating later:** `git pull`, then the two commands in step 6 again.

---

## Your Owner account

The admin's "create first user" screen does not appear while sample accounts exist. Create your Owner account from your own computer (with `.env` pointing at the database you want, for example the production branch):

```bash
npm run create-owner
```

It asks for your email, name and a password (at least 12 characters; nothing shows while you type). Then sign in at `/admin`.

---

## Daily backup file (optional, extra safety)

On a computer or server with PostgreSQL tools installed (`pg_dump`), this saves the whole database to a file:

```bash
pg_dump "YOUR_PRODUCTION_DATABASE_URL" --format=custom --file=baltoro-backup.dump
```

Run it once a day (Windows: Task Scheduler; Linux: `crontab -e`). Keep the files somewhere safe and private: they contain customers' details.

---

## Database changes (migration files)

Since Update 02+03, every change to the database's tables is a **migration file** in `src/migrations` (each one can be undone). Nothing changes the tables automatically any more, not even on your computer.

**One time, on the live database** (before the first new migration):

```bash
npm run db:check:production
```

It only reads. It should say "The database matches the code". Then:

```bash
npm run db:baseline:production
```

This marks the live database as already having the starting migration (`baseline`). It refuses if the tables differ from the code.

**Each time a new migration file arrives:**

1. Make a backup branch in Neon: https://console.neon.tech → your project → **Branches** → **New branch** → parent: **production** → name: `backup-YYYY-MM-DD` (today's date) → **Create**.
2. Run the migration on the live database:

   ```bash
   npm run migrate:production
   ```

3. Check: `npm run migrate:status:production` shows every file with **Ran: Yes**, and `npm run db:check:production` says the database matches the code.
4. If something looks wrong, tell Claude. Each file can be undone, and the backup branch has the data from before.

**Some updates also need a data step.** The update note will say so, for example `npm run seed:taxonomy:production` for the gem tree, `npm run seed:colors:production` for the colors and `npm run seed:origins:production` for the origins map. It takes about 15 minutes from Pakistan and is safe to run again if it stops.

Delete old backup branches after a few weeks (Neon's free plan has a branch limit).
