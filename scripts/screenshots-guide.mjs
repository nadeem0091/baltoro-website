// Screenshots of the Gem Guide (Update 02+03 F) at the three review widths.
// Usage: node scripts/screenshots-guide.mjs <baseUrl> <outDir> <staff.json> [widths]
// staff.json holds {"token": "..."} for a staff test account (the draft preview needs it).
import fs from 'node:fs'
import path from 'node:path'
import { chromium } from '@playwright/test'

const [base, outDir, staffFile, widthArg] = process.argv.slice(2)
const { token } = JSON.parse(fs.readFileSync(staffFile, 'utf8'))
const host = new URL(base).hostname
const widths = widthArg ? widthArg.split(',').map(Number) : [390, 768, 1440]
fs.mkdirSync(outDir, { recursive: true })

const shots = [
  ['guide-aquamarine-preview', '/gem-guide/aquamarine/preview', true],
  ['gem-guide-index', '/gem-guide', false],
]

const browser = await chromium.launch()
for (const width of widths) {
  for (const [name, url, staff] of shots) {
    const context = await browser.newContext({ viewport: { width, height: width < 768 ? 844 : 900 }, timezoneId: 'America/New_York' })
    if (staff) await context.addCookies([{ name: 'payload-token', value: token, domain: host, path: '/' }])
    const page = await context.newPage()
    const res = await page.goto(base + url, { waitUntil: 'load', timeout: 240_000 })
    await page.evaluate(() => document.fonts.ready)
    // Scroll through once so lazy images load before the full-page shot
    await page.evaluate(async () => {
      for (let y = 0; y < document.body.scrollHeight; y += 700) {
        window.scrollTo(0, y)
        await new Promise((r) => setTimeout(r, 120))
      }
      window.scrollTo(0, 0)
    })
    await page.waitForTimeout(2000)
    await page.screenshot({ path: path.join(outDir, `${name}-${width}.png`), fullPage: true })
    const w = await page.evaluate(() => document.documentElement.scrollWidth)
    console.log(`${name} ${width}px: HTTP ${res?.status()}${w > width ? `, WIDE ${w}px` : ''}`)
    await context.close()
  }
}
await browser.close()
