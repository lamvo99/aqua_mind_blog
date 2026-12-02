import { test, expect } from '@playwright/test'

test.describe('/tools/setup-planner redirect', () => {
  test('responds with a permanent redirect to /setup-planner', async ({ request }) => {
    const response = await request.get('/tools/setup-planner', { maxRedirects: 0 })
    expect(response.status()).toBe(308)
    expect(response.headers()['location']).toContain('/setup-planner')
  })

  test('follows to the canonical planner without a redirect loop', async ({ page }) => {
    const documentUrls: string[] = []
    page.on('response', (response) => {
      if (response.request().resourceType() === 'document') {
        documentUrls.push(response.url())
      }
    })

    const response = await page.goto('/tools/setup-planner')
    expect(response?.status()).toBe(200)
    expect(new URL(page.url()).pathname).toBe('/setup-planner')
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Aquarium Setup Planner')
    expect(documentUrls.length).toBeLessThanOrEqual(3)
  })
})
