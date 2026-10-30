// Screenshots of signed-in pages, using a session token from a SAMPLE demo account.
// Usage: node scripts/screenshots-account.mjs <baseUrl> <outDir> <demo.json> <cartStoneId>
import fs from 'node:fs'
import path from 'node:path'
import { chromium } from '@playwright/test'

const [base, outDir, demoFile, cartId] = process.argv.slice(2)
const { token, orderNumber } = JSON.parse(fs.readFileSync(demoFile, 'utf8'))
const host = new URL(base).hostname
fs.mkdirSync(outDir, { recursive: true })

const shots = [
  ['account', '/account', true],
  ['order', `/account/orders/${orderNumber}`, true],
  ['settings', '/account/settings', true],
  ['cart-signed-in', '/cart', true],
  ['cart-guest', '/cart', false],
  ['sign-in', '/account/sign-in', false],
  ['sign-up', '/account/sign-up', false],
  ['how-to-pay', '/how-to-pay', false],
  ['secure-deal', '/secure-deal', false],
]

const browser = await chromium.launch()
for (const width of [390, 768, 1440]) {
  for (const [name, url, signedIn] of shots) {
    const context = await browser.newContext({ viewport: { width, height: width < 768 ? 844 : 900 } })
    const cookies = [{ name: 'baltoro-cart', value: JSON.stringify([Number(cartId)]), domain: host, path: '/' }]
    if (signedIn) cookies.push({ name: 'payload-token', value: token, domain: host, path: '/' })
    if (name.startsWith('cart')) await context.addCookies(cookies)
    else if (signedIn) await context.addCookies(cookies.slice(1))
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
