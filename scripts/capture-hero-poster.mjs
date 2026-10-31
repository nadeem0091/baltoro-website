// Saves a still picture of the 3D hero gem (first frame, transparent background),
// used as the hero's poster so the switch to the live 3D scene is seamless.
// Usage: node scripts/capture-hero-poster.mjs [baseUrl]   (re-run after changing the 3D scene)
import { chromium } from '@playwright/test'
import sharp from 'sharp'

const base = process.argv[2] ?? 'http://localhost:3000'
const out = 'public/brand/hero-gem-poster.webp'

const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] })
const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2, reducedMotion: 'no-preference' })
const page = await context.newPage()
// gem3d=force: this browser draws in software, which the site normally refuses for 3D
await page.goto(base + '/?gem3d=force', { waitUntil: 'load', timeout: 180_000 })

// The species label appears on the scene's first frame
await page.locator('p[aria-live="polite"]', { hasText: 'Aquamarine' }).first().waitFor({ timeout: 120_000 })
await page.waitForTimeout(250) // let the transmission pass settle

// Keep only the canvas: everything else invisible, every background transparent
await page.addStyleTag({
  content: `*{background:transparent!important;background-image:none!important;box-shadow:none!important;filter:none!important}
            body *{visibility:hidden!important} canvas{visibility:visible!important}
            html,body{background:transparent!important}`,
})
// The canvas may still be fading in: capture it fully opaque
await page.evaluate(() => {
  for (let el = document.querySelector('canvas'); el; el = el.parentElement) {
    el.style.setProperty('transition', 'none', 'important')
    el.style.setProperty('opacity', '1', 'important')
  }
})
await page.waitForTimeout(100)
const clip = await page.locator('canvas').first().boundingBox()
const png = await page.screenshot({ clip, omitBackground: true })
// The software renderer leaves a faint white haze (alpha ~2-14) over the empty background,
// which shows as a light box on the dark page: clear it and rescale the alpha above it.
const HAZE = 16
const { data, info } = await sharp(png).ensureAlpha().raw().toBuffer({ resolveWithObject: true })
for (let i = 3; i < data.length; i += 4) {
  data[i] = data[i] <= HAZE ? 0 : Math.round(((data[i] - HAZE) * 255) / (255 - HAZE))
}
const { width, height } = info
await sharp(data, { raw: info }).webp({ quality: 88, alphaQuality: 90 }).toFile(out)
console.log(`saved ${out} (${width}x${height})`)
await browser.close()
