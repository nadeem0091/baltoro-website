// Screenshots of the seller area, messages, offers and storefronts (SAMPLE accounts only).
// Usage: node scripts/screenshots-selling.mjs <baseUrl> <outDir> <demo.json>
import fs from 'node:fs'
import path from 'node:path'
import { chromium } from '@playwright/test'

const [base, outDir, demoFile] = process.argv.slice(2)
const demo = JSON.parse(fs.readFileSync(demoFile, 'utf8'))
const host = new URL(base).hostname
fs.mkdirSync(outDir, { recursive: true })

const shots = [
  ['selling-overview', '/account/selling', 'seller'],
  ['selling-listings', '/account/selling/listings', 'seller'],
  ['selling-new', '/account/selling/listings/new', 'seller'],
  ['selling-edit', `/account/selling/listings/${demo.stoneId}`, 'seller'],
  ['selling-offers', '/account/selling/offers', 'seller'],
  ['selling-deals', '/account/selling/deals', 'seller'],
  ['selling-earnings', '/account/selling/earnings', 'seller'],
  ['selling-storefront', '/account/selling/storefront', 'seller'],
  ['selling-payout', '/account/selling/payout', 'seller'],
  ['selling-help', '/account/selling/help', 'seller'],
  ['messages', '/account/messages', 'buyer'],
  ['thread', `/account/messages/${demo.threadId}`, 'buyer'],
  ['offers', '/account/offers', 'buyer'],
  ['apply', '/account/selling/apply', 'buyer'],
  ['report', `/account/report?kind=seller&target=${demo.sellerSlug}`, 'buyer'],
  ['sellers', '/sellers', null],
  ['storefront', `/sellers/${demo.sellerSlug}`, null],
]

const only = process.argv[5]?.split(',')
const browser = await chromium.launch()
for (const width of [390, 768, 1440]) {
  for (const [name, url, who] of shots) {
    if (only && !only.includes(name)) continue
    const context = await browser.newContext({ viewport: { width, height: width < 768 ? 844 : 900 } })
    if (who) await context.addCookies([{ name: 'payload-token', value: who === 'seller' ? demo.token : demo.buyerToken, domain: host, path: '/' }])
    const page = await context.newPage()
    await page.goto(base + url, { waitUntil: 'load', timeout: 180_000 })
    await page.evaluate(() => document.fonts.ready)
    await page.waitForTimeout(1500)
    await page.screenshot({ path: path.join(outDir, `${name}-${width}.png`), fullPage: true })
    await context.close()
  }
  console.log('done', width)
}
await browser.close()
