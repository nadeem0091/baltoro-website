// Finds what makes a page wider than a 390 px phone screen (signed in with a SAMPLE account token).
// Usage: node scripts/check-overflow.mjs <url> <demo.json with {token}>
import fs from 'node:fs'
import { chromium } from '@playwright/test'
const [url, demo] = process.argv.slice(2)
const { token } = JSON.parse(fs.readFileSync(demo, 'utf8'))
const browser = await chromium.launch()
const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } })
await ctx.addCookies([{ name: 'payload-token', value: token, domain: 'localhost', path: '/' }])
const page = await ctx.newPage()
await page.goto(url, { waitUntil: 'load' })
const res = await page.evaluate(() => {
  const out = []
  for (const el of document.querySelectorAll('body *')) {
    const r = el.getBoundingClientRect()
    if (r.right > 400 && !el.closest('.overflow-x-auto'))
      out.push(`${el.tagName}.${String(el.className).slice(0, 80)} right=${Math.round(r.right)} parent=${el.parentElement.tagName}.${String(el.parentElement.className).slice(0, 60)} overflowX=${getComputedStyle(el.parentElement).overflowX} width=${Math.round(el.parentElement.getBoundingClientRect().width)}`)
  }
  return { scrollWidth: document.documentElement.scrollWidth, out: out.slice(0, 10) }
})
console.log(JSON.stringify(res, null, 1))
await browser.close()
