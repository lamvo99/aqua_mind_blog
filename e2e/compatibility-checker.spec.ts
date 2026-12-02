import { test, expect } from '@playwright/test'
import { expectNoPageIssues, gotoRoute, trackPageIssues } from './helpers'

test.describe('compatibility checker', () => {
  test('conditional pairs use qualified wording, conditions and confidence', async ({ page }) => {
    const issues = trackPageIssues(page)
    await gotoRoute(
      page,
      '/tools/compatibility-checker?tank=100&fish=hemigrammus-bleheri:6,nannostomus-beckfordi:6'
    )

    await expect(page.getByRole('heading', { level: 1, name: 'Compatibility Checker' })).toBeVisible()
    await expect(page.getByText('Firehead Tetra').first()).toBeVisible()
    await expect(page.getByText('Golden Pencilfish').first()).toBeVisible()

    await page.getByRole('button', { name: 'Calculate', exact: true }).click()

    await expect(page.getByText(/are listed as compatible in our database, but only under these conditions:/)).toBeVisible()
    await expect(page.getByText(/Confidence: Medium/).first()).toBeVisible()
    await expect(page.getByText(/are marked as known compatible in our database/)).toHaveCount(0)
    await expect(page.getByText('Firehead Tetra × Golden Pencilfish')).toBeVisible()
    expectNoPageIssues(issues)
  })

  test('the checker page itself has no malformed links', async ({ page }) => {
    const issues = trackPageIssues(page)
    await gotoRoute(page, '/tools/compatibility-checker')
    const hrefs = await page
      .locator('a[href]')
      .evaluateAll((elements) => elements.map((element) => element.getAttribute('href') || ''))
    expect(hrefs.filter((href) => /undefined|null/i.test(href))).toEqual([])
    expectNoPageIssues(issues)
  })
})
