import { expect, test } from '@playwright/test'

// Videos and the Journal (owner request, 6 Nov 2026). With no published video, the pages
// must not exist (A6); with one, YouTube loads only after the visitor presses play.

test('videos: no empty page, and YouTube loads only on play', async ({ page, request }) => {
  const list = await request.get('/videos')
  if (list.status() === 404) {
    // Nothing published yet: no menu or footer link to it either
    const home = await (await request.get('/')).text()
    expect(home).not.toContain('href="/videos"')
    return
  }
  expect(list.status()).toBe(200)

  await page.goto('/videos')
  await page.locator('a[href^="/videos/"]').first().click()
  await expect(page).toHaveURL(/\/videos\/[^/]+$/)

  const play = page.getByRole('button', { name: /^Play video:/ })
  if (!(await play.count())) return // an uploaded video: the browser's own player
  await expect(page.locator('iframe[src*="youtube"]')).toHaveCount(0)
  await expect(async () => {
    await play.click()
    await expect(page.locator('iframe[src^="https://www.youtube-nocookie.com/embed/"]')).toHaveCount(1, { timeout: 2_000 })
  }).toPass({ timeout: 20_000 })
})

test('YouTube is allowed by the security policy, and only in privacy mode', async ({ request }) => {
  const csp = (await request.get('/')).headers()['content-security-policy'] ?? ''
  expect(csp).toMatch(/frame-src[^;]*https:\/\/www\.youtube-nocookie\.com/)
  expect(csp).not.toMatch(/frame-src[^;]*https:\/\/www\.youtube\.com/)
  expect(csp).toMatch(/img-src[^;]*https:\/\/i\.ytimg\.com/)
})
