// Accessibility audit (WCAG 2.2 AA rules from axe-core) of public pages, at phone and desktop width.
// Usage: node scripts/a11y-audit.mjs <baseUrl> [path …]
import { AxeBuilder } from '@axe-core/playwright'
import { chromium } from '@playwright/test'

const [base, ...given] = process.argv.slice(2)
const paths = given.length
  ? given
  : ['/', '/collection', '/collection?view=dealer', '/gems/aquamarine', '/sellers', '/trade', '/sell', '/our-story', '/gem-guide', '/journal', '/policies', '/policies/buyer-protection', '/contact', '/private-viewing', '/secure-deal', '/how-to-pay', '/search?q=ruby', '/account/sign-in', '/account/sign-up', '/cart', '/this-does-not-exist']

const browser = await chromium.launch()
let total = 0
for (const width of [390, 1440]) {
  const context = await browser.newContext({ viewport: { width, height: 900 }, reducedMotion: 'reduce' })
  for (const p of paths) {
    const page = await context.newPage()
    await page.goto(base + p, { waitUntil: 'load', timeout: 180_000 })
    await page.waitForTimeout(800)
    const result = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze()
    for (const v of result.violations) {
      total++
      console.log(`[${width}] ${p}  ${v.impact}  ${v.id}: ${v.help}`)
      for (const n of v.nodes.slice(0, 3)) console.log(`      ${n.target.join(' ')}  ${n.failureSummary?.split('\n')[1]?.trim() ?? ''}`)
    }
    await page.close()
  }
  await context.close()
}
await browser.close()
console.log(total ? `${total} issue(s)` : 'No issues found')
