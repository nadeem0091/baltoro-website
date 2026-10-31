# Launch checklist

Tick each line before telling the world. Details are in [DEPLOY.md](DEPLOY.md) and [ADMIN_GUIDE.md](ADMIN_GUIDE.md).

## Accounts and settings (only you can do these)

- [ ] Live database is a **separate Neon branch** (`production`); tests never point at it.
- [ ] New random `PAYLOAD_SECRET`, `CRON_SECRET` and `PREVIEW_SECRET` for the live site (not the ones from your computer, never `change-me`).
- [ ] `NEXT_PUBLIC_SERVER_URL` is `https://your-domain`.
- [ ] **Resend:** your domain is verified and `EMAIL_FROM` uses it. Test: sign up with a second email address and receive the confirmation email.
- [ ] **Turnstile:** real site key and secret key (forms refuse to send without them on the live site).
- [ ] **R2:** private bucket keys set, so ID documents, payment proofs and Sell-to-BALTORO photos never go to the server disk.
- [ ] **Owner account** created with `npm run create-owner`; you can sign in at `/admin`. A strong password that you use nowhere else.
- [ ] Scheduled job runs: on Vercel, **Settings → Cron Jobs** shows it; on a server it runs by itself.

## Content (admin)

- [ ] **Site Settings → Contact:** WhatsApp, email, phone, address, social links.
- [ ] **Site Settings → Buying:** payment methods text (bank, SWIFT, Payoneer, JazzCash/Easypaisa) for the How to pay page.
- [ ] **Marketplace Settings:** shipping fee table, reservation hours, inspection days, commission, ID-document retention days.
- [ ] **Our Story:** replace every `[OWNER: …]` placeholder.
- [ ] **Policies:** fill every `[OWNER: …]`, have a lawyer check them, then set **Review: Reviewed** on each.
- [ ] **Gem Guide:** read each draft, correct it, publish the ones you are happy with.
- [ ] Your own stones added, with photos and prices.
- [ ] **Delete all sample data** (dashboard). Check the collection shows only your stones.

## Go-live checks (on the live site)

- [ ] Home, collection, a stone page, Sell, Trade and Contact open on your phone and on a computer.
- [ ] Place a test order on one of your stones with a second account, upload a payment proof, confirm it in the admin, mark it shipped, then cancel or refund it. Delete the test order afterwards.
- [ ] Send the contact form and the Sell-to-BALTORO form; both arrive in **Inbox** and by email.
- [ ] `https://your-domain/sitemap.xml` and `/robots.txt` open.
- [ ] Add the site to **Google Search Console** (https://search.google.com/search-console): add property → your domain → verify with the DNS record it gives you (in Cloudflare) → **Sitemaps** → submit `sitemap.xml`.
- [ ] Optional: Umami website ID set, and a visit shows in Umami.

## Marketplace (when you are ready for other sellers)

- [ ] **Marketplace Settings → Allow checkout of stones from other sellers** turned on.
- [ ] Seller Agreement, Marketplace Terms and Fees reviewed by your lawyer.
- [ ] One real seller approved and one listing reviewed end to end.

## Keep doing

- [ ] Check the dashboard's **Needs attention** every day.
- [ ] Keep backups (Neon history; optional daily backup file).
