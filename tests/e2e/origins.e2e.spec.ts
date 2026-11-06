import { expect, test } from '@playwright/test'

// The origins map (Update 02+03 D): markers are real links, a click opens a popover, the list
// view shows the same places, and no exact coordinates or private data reach the page.

test('origins: map markers, popover and list view', async ({ page }) => {
  await page.goto('/origins')
  await expect(page.getByRole('heading', { level: 1, name: 'Origins' })).toBeVisible()

  // The full list is plain links, with or without the map's script
  const list = page.getByRole('region', { name: /World map of gem origins/ })
  await expect(list).toBeVisible()
  await expect(page.locator('section[aria-labelledby="all-origins"] a[href="/origin/pakistan"]')).toBeVisible()

  // Show every known place, then open a marker or zoom into a cluster until one is reachable
  await page.getByRole('button', { name: /All known places/ }).click()
  for (let i = 0; i < 5; i++) {
    const cluster = list.getByRole('button', { name: /places: .*(Zoom in|Show the list)/ })
    if (!(await cluster.count()) || (await page.getByRole('dialog').count())) break
    await cluster.first().click()
    await page.waitForTimeout(900)
  }
  const popover = page.getByRole('dialog')
  if (await popover.count()) {
    // Places too close to separate on screen are listed instead
    await expect(popover.locator('a[href^="/origin/"]').first()).toBeVisible()
  } else {
    await list.locator('a[href^="/origin/"]').first().click()
    await expect(popover).toBeVisible()
    await expect(popover.getByRole('link', { name: /View stones|About / })).toHaveAttribute('href', /^\/origin\//)
  }
  await page.keyboard.press('Escape')
  await expect(popover).toHaveCount(0)

  await page.getByRole('button', { name: 'Show as a list' }).click()
  await expect(page.getByRole('list', { name: 'Places on the map' }).getByRole('link').first()).toBeVisible()
})

test('origins: the page carries no more than area-level data', async ({ request }) => {
  const html = await (await request.get('/origins')).text()
  // Coordinates are stored to one decimal; nothing finer may appear
  // (inside the page's data the quotes are escaped: \"lat\":35.4)
  expect(html).not.toMatch(/lat\\?":-?\d+\.\d{2,}/)
  expect(html).not.toMatch(/lng\\?":-?\d+\.\d{2,}/)
  for (const secret of ['minimumOffer', 'suggestedBy', 'suggestionNote']) expect(html).not.toContain(`"${secret}"`)
})
