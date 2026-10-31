// Screenshots of the Sell hub, Gem Guide, Journal, policies, contact and private viewing.
// Usage: node scripts/screenshots-phase7.mjs <baseUrl> <outDir> <staff.json>
import fs from 'node:fs'
import path from 'node:path'
import { chromium } from '@playwright/test'

const [base, outDir, staffFile] = process.argv.slice(2)
const { token } = JSON.parse(fs.readFileSync(staffFile, 'utf8'))
const host = new URL(base).hostname
fs.mkdirSync(outDir, { recursive: true })

const shots = [
  ['sell', '/sell', false],
  ['gem-guide', '/gem-guide', false],
  ['guide-preview', '/gem-guide/aquamarine/preview', true],
  ['journal', '/journal', false],
  ['policies', '/policies', false],
  ['policy', '/policies/buyer-protection', false],
  ['contact', '/contact?subject=trade', false],
  ['private-viewing', '/private-viewing?stone=BAL-AQ-00024', false],
  ['not-found', '/this-does-not-exist', false],
  ['search', '/search?q=aqua', false],
]

const browser = await chromium.launch()
for (const width of [390, 768, 1440]) {
  for (const [name, url, staff] of shots) {
    const context = await browser.newContext({ viewport: { width, height: width < 768 ? 844 : 900 }, timezoneId: 'America/New_York' })
    if (staff) await context.addCookies([{ name: 'payload-token', value: token, domain: host, path: '/' }])
    const page = await context.newPage()
    await page.goto(base + url, { waitUntil: 'load', timeout: 180_000 })
    await page.evaluate(() => document.fonts.ready)
    await page.waitForTimeout(1500)
    await page.screenshot({ path: path.join(outDir, `${name}-${width}.png`), fullPage: true })
    const w = await page.evaluate(() => document.documentElement.scrollWidth)
    if (w > width) console.log(`WIDE: ${name} at ${width}px is ${w}px`)
    await context.close()
  }
  console.log('done', width)
}
await browser.close()
