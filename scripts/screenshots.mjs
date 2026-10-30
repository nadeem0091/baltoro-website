// Full-page screenshots at the three review widths (CLAUDE.md: end of every phase).
// Usage: node scripts/screenshots.mjs <baseUrl> <outDir> [path ...]
import fs from 'node:fs'
import path from 'node:path'
import { chromium } from '@playwright/test'

const [base = 'http://localhost:3000', outDir = 'docs/screenshots', ...paths] = process.argv.slice(2)
const pages = paths.length ? paths : ['/']
const widths = [390, 768, 1440]

fs.mkdirSync(outDir, { recursive: true })
const browser = await chromium.launch()

for (const width of widths) {
  const context = await browser.newContext({
    viewport: { width, height: width < 768 ? 844 : 900 },
    deviceScaleFactor: 1,
    reducedMotion: 'no-preference',
  })
  const page = await context.newPage()
  for (const p of pages) {
    await page.goto(base + p, { waitUntil: 'load', timeout: 120_000 })
    await page.evaluate(() => document.fonts.ready)
    await page.waitForTimeout(1800) // let the page-load sequence finish
    const name = (p === '/' ? 'home' : p.replace(/^\//, '').replace(/[/?=&]/g, '_')) + `-${width}.png`
    await page.screenshot({ path: path.join(outDir, name), fullPage: true })
    console.log('saved', name)
  }

  // Menus: mega menu on desktop, full-screen menu on phones
  await page.goto(base + '/', { waitUntil: 'load' })
  await page.waitForTimeout(1500)
  if (width >= 1024) {
    await page.getByRole('button', { name: /collection/i }).click()
  } else {
    await page.getByRole('button', { name: /menu/i }).first().click()
  }
  await page.waitForTimeout(700)
  await page.screenshot({ path: path.join(outDir, `menu-${width}.png`) })
  console.log('saved', `menu-${width}.png`)
  await context.close()
}
await browser.close()
