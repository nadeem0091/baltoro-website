import { expect, test } from '@playwright/test'

// Update 02+03, Part B: the gem tree on the site. Runs against a seeded build (npm run seed:taxonomy).

test('gem page: breadcrumbs through the family, and BreadcrumbList data', async ({ request, page }) => {
  await page.goto('/gems/aquamarine')
  const crumbs = page.getByRole('navigation', { name: 'Breadcrumb' })
  await expect(crumbs).toContainText('Collection')
  await expect(crumbs).toContainText('Beryl')
  await expect(crumbs).toContainText('Aquamarine')
  expect(await (await request.get('/gems/aquamarine')).text()).toContain('BreadcrumbList')
})

test('current gem addresses keep working, and families and types have pages', async ({ request }) => {
  for (const path of ['/gems/quartz', '/gems/aquamarine', '/gems/beryl', '/gems/rubellite', '/gems']) {
    expect((await request.get(path)).status(), path).toBe(200)
  }
  expect((await request.get('/gems/not-a-gem')).status()).toBe(404)
})

test('a family page shows the stones of everything beneath it', async ({ request }) => {
  const count = async (path: string) => ((await (await request.get(path)).text()).match(/<article/g) ?? []).length
  const aquamarine = await count('/gems/aquamarine')
  expect(aquamarine).toBeGreaterThan(0)
  expect(await count('/gems/beryl')).toBeGreaterThanOrEqual(aquamarine)
})

test('an empty type page is not a dead end', async ({ page }) => {
  await page.goto('/gems/gwindel-quartz')
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Gwindel quartz')
  await expect(page.getByText('on the site right now')).toBeVisible()
  await expect(page.getByRole('link', { name: 'Notify me when one is listed' })).toBeVisible()
})

test('every stone address on the collection opens without a redirect', async ({ request, page }) => {
  await page.goto('/collection')
  const hrefs = await page.locator('article a[href^="/gems/"]').evaluateAll((els) => els.map((e) => e.getAttribute('href')!))
  expect(hrefs.length).toBeGreaterThan(0)
  for (const href of hrefs.slice(0, 8)) {
    const res = await request.get(href, { maxRedirects: 0 })
    expect(res.status(), href).toBe(200)
  }
})

test('A–Z index filters by letter and by Pakistan', async ({ page }) => {
  await page.goto('/gems')
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('All gems A–Z')
  const links = page.locator('main a[href^="/gems/"]')
  const all = await links.count()
  expect(all).toBeGreaterThan(50)
  await page.getByRole('button', { name: 'Q', exact: true }).click()
  await expect(page.getByRole('link', { name: /^Quartz/ })).toBeVisible()
  await expect.poll(() => links.count()).toBeLessThan(all)
  await page.getByRole('button', { name: 'All', exact: true }).click()
  await page.getByText('Found in Pakistan', { exact: true }).click()
  await expect(page.getByRole('link', { name: /^Aquamarine/ })).toBeVisible()
  await expect(page.getByRole('link', { name: /^Tanzanite/ })).toHaveCount(0)
})

test.describe('menu on a computer', () => {
  test.use({ viewport: { width: 1440, height: 900 } })

  test('hovering a gem opens its types, Esc steps out, and the keyboard works', async ({ page }) => {
    await page.goto('/collection')
    await page.getByRole('button', { name: /collection/i }).click()
    const tourmaline = page.locator('[data-gem="tourmaline"]')
    await tourmaline.hover()
    await expect(page.getByRole('link', { name: /^All Tourmaline/ })).toBeVisible()
    await expect(page.getByRole('link', { name: 'All gems A–Z' })).toBeVisible()

    await tourmaline.focus()
    await page.keyboard.press('ArrowRight')
    await expect(page.getByRole('link', { name: /^All Tourmaline/ })).toBeFocused()
    await page.keyboard.press('ArrowLeft')
    await expect(tourmaline).toBeFocused()
    await page.keyboard.press('Escape')
    await expect(page.getByRole('link', { name: /^All Tourmaline/ })).toBeHidden()
    await expect(tourmaline).toBeVisible()
    await page.keyboard.press('Escape')
    await expect(tourmaline).toBeHidden()
  })
})

test.describe('menu on a phone', () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true })

  test('a gem drills down to its types, with a way back', async ({ page }) => {
    await page.goto('/')
    await page.getByRole('button', { name: /menu/i }).first().click()
    await page.getByRole('dialog').getByText('Collection', { exact: true }).click()
    await page.locator('[data-gem="tourmaline"]').click()
    await expect(page.getByRole('link', { name: /^All Tourmaline/ })).toBeVisible()
    await page.getByRole('button', { name: 'All gems' }).click()
    await expect(page.locator('[data-gem="tourmaline"]')).toBeVisible()
  })
})
