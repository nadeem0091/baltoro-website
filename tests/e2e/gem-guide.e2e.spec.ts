import { expect, test } from '@playwright/test'

// Gem Guide (Update 02+03 F): drafts never reach the public, not through pages and not through
// the raw API, and price rows never leave the server unless the guide's price guide is Public.

test('gem guide: the raw API shows only published guides, and no hidden prices', async ({ request }) => {
  const res = await request.get('/api/gem-guides?limit=100&depth=0')
  expect(res.status()).toBe(200)
  const body = (await res.json()) as { docs: { status: string; priceVisibility?: string | null; prices?: unknown[]; researchNotes?: unknown; reviewer?: unknown }[] }
  for (const d of body.docs) {
    expect(d.status).toBe('published')
    expect(d.researchNotes).toBeUndefined()
    expect(d.reviewer).toBeUndefined()
    if (d.priceVisibility !== 'public') expect(d.prices ?? []).toEqual([])
  }
})

test('gem guide: a draft has no public page, and trade prices need a trade account', async ({ request }) => {
  const api = (await (await request.get('/api/gem-guides?where[slug][equals]=aquamarine&depth=0')).json()) as { docs: unknown[] }
  if (!api.docs.length) {
    // Aquamarine is a Draft until the Owner publishes it
    expect((await request.get('/gem-guide/aquamarine')).status()).toBe(404)
    expect((await request.get('/gem-guide/aquamarine/preview')).status()).toBe(404)
  }
  expect((await request.get('/next/guide-prices?slug=aquamarine')).status()).toBe(401)
})

test('gem guide: the index lists only published guides', async ({ page }) => {
  await page.goto('/gem-guide')
  await expect(page.getByRole('heading', { level: 1, name: 'Gem Guide' })).toBeVisible()
  const links = await page.locator('a[href^="/gem-guide/"]').evaluateAll((as) => as.map((a) => a.getAttribute('href')))
  const published = ((await (await page.request.get('/api/gem-guides?limit=100&depth=0')).json()) as { docs: { slug: string }[] }).docs.map((d) => `/gem-guide/${d.slug}`)
  for (const href of links) expect(published).toContain(href)
})
