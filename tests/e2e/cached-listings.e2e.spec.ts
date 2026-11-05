import { expect, test } from '@playwright/test'

// Update 02+03 A1: listing pages are cached through the proxy (src/proxy.ts). Filters must
// still work from the address bar and by clicking, and the address must stay the public one.

test('listing and stone pages are cacheable', async ({ request }) => {
  for (const path of ['/collection', '/collection?gem=ruby', '/gems/aquamarine', '/color/blue']) {
    const res = await request.get(path)
    expect(res.status(), path).toBe(200)
    expect(res.headers()['cache-control'], path).toContain('s-maxage')
  }
  expect((await request.get('/gems/not-a-gem')).status()).toBe(404)
})

test('filters in the address change the results', async ({ request }) => {
  const count = async (path: string) => ((await (await request.get(path)).text()).match(/<article/g) ?? []).length
  const all = await count('/collection')
  const ruby = await count('/collection?gem=ruby')
  expect(ruby).toBeGreaterThan(0)
  expect(ruby).toBeLessThan(all)
})

test('clicking a filter updates the results and keeps the public address', async ({ page }) => {
  await page.goto('/collection')
  const before = await page.locator('article').count()
  // On a busy machine the first click can land before the page's JavaScript has started
  await expect(async () => {
    await page.locator('aside').getByText('Ruby', { exact: true }).first().click()
    await expect(page).toHaveURL(/\/collection\?gem=ruby$/, { timeout: 3000 })
  }).toPass({ timeout: 30_000 })
  await expect.poll(() => page.locator('article').count()).toBeLessThan(before)
  await expect(page).not.toHaveURL(/\/l\//)
})
