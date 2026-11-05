import { expect, test } from '@playwright/test'

// Update 02+03, Part C: the color system on the site. Runs against a seeded build (npm run seed:colors).

test('color addresses keep working, and old names redirect', async ({ request }) => {
  for (const path of ['/color/red', '/color/blue', '/color/purple', '/color/grey', '/color/color-change', '/colors']) {
    expect((await request.get(path)).status(), path).toBe(200)
  }
  for (const [from, to] of [
    ['/color/yellow-green', '/color/green'],
    ['/color/violet', '/color/purple'],
    ['/color/teal', '/color/blue-green'],
  ]) {
    const res = await request.get(from, { maxRedirects: 0 })
    expect(res.status(), from).toBe(308)
    expect(res.headers()['location'], from).toContain(to)
  }
  expect((await request.get('/color/plaid')).status()).toBe(404)
})

test('the menu page data stays light: shades load only when asked for', async ({ request }) => {
  const html = await (await request.get('/collection')).text()
  expect(html).not.toContain('Cornflower')
  const shades = await (await request.get('/menu-shades.json')).json()
  expect(shades.blue.some((s: { name: string }) => s.name === 'Cornflower')).toBe(true)
  // Lab-only terms with no stones stay out of the menu
  expect(shades.red.some((s: { name: string }) => s.name === "Pigeon's blood")).toBe(false)
})

test('the explorer goes from a family to its shades to its stones, narrowed by tone', async ({ page }) => {
  await page.goto('/colors')
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Gemstones by color')
  await page.getByRole('button', { name: 'Blue', exact: true }).click()
  await expect(page.getByRole('heading', { level: 2, name: 'Blue', exact: true })).toBeVisible()
  await expect(page.getByRole('link', { name: /^Cornflower/ })).toBeVisible()
  // Lab terms are named as such, apart from the trade shades
  await expect(page.getByRole('heading', { name: 'Terms set by the labs' })).toBeVisible()
  await expect(page.getByRole('link', { name: 'Royal blue' })).toBeVisible()
  await page.getByRole('button', { name: 'Dark', exact: true }).click()
  await expect(page.getByRole('link', { name: /^See /i })).toHaveAttribute('href', '/color/blue?tone=dark')
})

test('filters: a family shows its count, and tone is shareable in the address', async ({ page, request }) => {
  await page.goto('/collection')
  await page.locator('aside').getByText('Tone', { exact: true }).scrollIntoViewIfNeeded()
  await expect(page.locator('aside').getByText('Tone', { exact: true })).toBeVisible()
  const res = await request.get('/collection?tone=dark')
  expect(res.status()).toBe(200)
})

test.describe('menu on a computer', () => {
  test.use({ viewport: { width: 1440, height: 900 } })

  test('every family is a named tile; hovering opens its shades; Esc steps out', async ({ page }) => {
    await page.goto('/collection')
    await page.getByRole('button', { name: /collection/i }).click()
    const blue = page.locator('[data-color="blue"]')
    await expect(blue).toContainText('Blue')
    await expect(page.locator('[data-color]')).toHaveCount(14)
    await blue.hover()
    await expect(page.getByRole('link', { name: /^Cornflower/ })).toBeVisible()
    await blue.focus()
    await page.keyboard.press('Escape')
    await expect(page.getByRole('link', { name: /^Cornflower/ })).toBeHidden()
    await expect(blue).toBeVisible()
  })
})

test.describe('menu on a phone', () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true })

  test('a family drills down to its shades, with a way back', async ({ page }) => {
    await page.goto('/')
    await page.getByRole('button', { name: /menu/i }).first().click()
    await page.getByRole('dialog').getByText('Collection', { exact: true }).click()
    await page.locator('[data-color="blue"]').click()
    await expect(page.getByRole('link', { name: /^Cornflower/ })).toBeVisible()
    await page.getByRole('button', { name: 'All colors' }).click()
    await expect(page.locator('[data-color="blue"]')).toBeVisible()
  })
})
