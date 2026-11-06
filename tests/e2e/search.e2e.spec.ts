import { expect, test } from '@playwright/test'

// Update 02+03 E3/E4: search understands places, treatments and colors, shows the
// collection's filters, and is reachable from the phone header.

for (const q of ['pakistan', 'unheated', 'pink stone']) {
  test(`search "${q}" returns stones, with filters`, async ({ page }) => {
    await page.goto(`/search?q=${encodeURIComponent(q)}`)
    await expect(page.getByRole('heading', { level: 1 })).toContainText(q)
    await expect(page.getByText(/Understood as/)).toBeVisible()
    await expect(page.locator('a[href^="/gems/"][href*="-bal-"]').first()).toBeVisible()
  })
}

test.describe('on a phone', () => {
  test.use({ viewport: { width: 390, height: 844 } })

  test('the header search opens a full-screen search with a submit button', async ({ page }) => {
    await page.goto('/collection')
    await page.getByRole('button', { name: 'Search', exact: true }).click()
    const dialog = page.getByRole('dialog', { name: 'Search' })
    await expect(dialog).toBeVisible()
    const box = await dialog.boundingBox()
    expect(box!.height).toBeGreaterThan(700) // covers the screen, not just the header
    await dialog.getByRole('searchbox').fill('unheated')
    await dialog.getByRole('button', { name: 'Search', exact: true }).click()
    await expect(page).toHaveURL(/\/search\?q=unheated/)
  })
})
