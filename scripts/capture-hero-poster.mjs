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
await page.goto(base + '/', { waitUntil: 'load', timeout: 180_000 })

// The species label appears on the scene's first frame
await page.locator('p[aria-live="polite"]', { hasText: 'Aquamarine' }).first().waitFor({ timeout: 120_000 })
await page.waitForTimeout(250) // let the transmission pass settle

// Keep only the canvas: everything else invisible, every background transparent
await page.addStyleTag({
  content: `*{background:transparent!important;background-image:none!important;box-shadow:none!important;filter:none!important}
            body *{visibility:hidden!important} canvas{visibility:visible!important}
            html,body{background:transparent!important}`,
})
const canvas = page.locator('canvas').first()
const png = await canvas.screenshot({ omitBackground: true })
const { width, height } = await sharp(png).metadata()
await sharp(png).webp({ quality: 88, alphaQuality: 90 }).toFile(out)
console.log(`saved ${out} (${width}x${height})`)
await browser.close()
