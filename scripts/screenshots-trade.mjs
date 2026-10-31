// Screenshots of the trade portal (SAMPLE trade account only).
// Usage: node scripts/screenshots-trade.mjs <baseUrl> <outDir> <demo.json>
import fs from 'node:fs'
import path from 'node:path'
import { chromium } from '@playwright/test'

const [base, outDir, demoFile] = process.argv.slice(2)
const demo = JSON.parse(fs.readFileSync(demoFile, 'utf8'))
const host = new URL(base).hostname
fs.mkdirSync(outDir, { recursive: true })

const shots = [
  ['trade', '/trade', false],
  ['trade-apply-guest', '/trade/apply', false],
  ['trade-catalog', '/trade/catalog', true],
  ['trade-stone', `/trade/stones/${demo.tradeOnlySku}`, true],
  ['trade-quote-list', '/trade/quote', true],
  ['quotes', '/account/quotes', true],
  ['quote', `/account/quotes/${demo.quoteId}`, true],
]

const browser = await chromium.launch()
for (const width of [390, 768, 1440]) {
  for (const [name, url, signedIn] of shots) {
    const context = await browser.newContext({ viewport: { width, height: width < 768 ? 844 : 900 } })
    if (signedIn) await context.addCookies([{ name: 'payload-token', value: demo.token, domain: host, path: '/' }])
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
