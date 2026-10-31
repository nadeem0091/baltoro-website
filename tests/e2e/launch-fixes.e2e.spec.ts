import { expect, test } from '@playwright/test'

// Update 02+03, Part A: launch fixes that must stay fixed.

test('home H1 reads as a normal sentence (A4)', async ({ page }) => {
  await page.goto('/')
  await expect(page.getByRole('heading', { level: 1 })).toHaveAccessibleName('Born where the mountains meet.')
})

test('headings never glue words together (A4)', async ({ page }) => {
  const pages = ['/', '/collection', '/sellers', '/gem-guide']
  // A seller storefront too, when there is one
  await page.goto('/sellers')
  const shop = await page.locator('a[href^="/sellers/"]').first().getAttribute('href')
  if (shop) pages.push(shop)
  for (const path of pages) {
    await page.goto(path)
    for (const heading of await page.getByRole('heading', { level: 1 }).all()) {
      const name = (await heading.textContent())?.trim() ?? ''
      // "HouseVerified", "wherethe": a lowercase letter followed by a capital means a missing space
      expect(name, `H1 on ${path}`).not.toMatch(/[a-z][A-Z]/)
    }
  }
})

test('no admin hints or placeholders in public (A2, A6)', async ({ page }) => {
  for (const path of ['/', '/gem-guide', '/contact']) {
    await page.goto(path)
    await expect(page.locator('body')).not.toContainText('Add in Site Settings')
    await expect(page.locator('body')).not.toContainText('Guide in preparation')
  }
})

test('branded 404 renders on the server with search and links (A7)', async ({ request, page }) => {
  const res = await request.get('/this-stone-does-not-exist')
  expect(res.status()).toBe(404)
  const html = await res.text()
  expect(html).toContain('This stone hasn’t been found yet.')
  await page.goto('/this-stone-does-not-exist')
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('This stone hasn’t been found yet.')
  await expect(page.getByRole('searchbox')).toBeVisible()
  await expect(page.getByRole('link', { name: 'Explore the Collection' })).toBeVisible()
  await expect(page.getByRole('link', { name: 'Gem Guide' }).last()).toBeVisible()
})

test.describe('phone', () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true })

  test('sticky Buy bar slides in once the main button scrolls away, and out again (A5)', async ({ page }) => {
    await page.goto('/collection')
    const href = await page.locator('article a[href^="/gems/"]').first().getAttribute('href')
    expect(href).toBeTruthy()
    await page.goto(href!)

    const main = page.locator('#primary-actions')
    const bar = page.locator('[data-mobile-action-bar]')
    // On a phone the main buttons sit below the photos: while they are on screen, no bar
    await main.scrollIntoViewIfNeeded()
    await expect(main).toBeInViewport()
    await expect(bar).not.toBeInViewport()

    // Scroll until the main buttons are above the screen
    await main.evaluate((el) => window.scrollTo(0, el.getBoundingClientRect().bottom + window.scrollY + 200))
    await expect(bar).toBeInViewport({ ratio: 0.9 })
    // Once the slide-in has finished, it sits fully on screen at the bottom edge
    await expect.poll(async () => {
      const box = await bar.boundingBox()
      return box ? Math.round(box.y + box.height) : null
    }).toBe(844)

    // Back to the main buttons: the bar leaves again
    await main.scrollIntoViewIfNeeded()
    await expect(bar).not.toBeInViewport()
  })
})
