import { test, expect } from '@playwright/test'

test.describe('SPEC 26 — knowledge hubs and article journeys', () => {
  test('hub index lists the qualified hubs', async ({ page }) => {
    await page.goto('/hubs')
    await expect(page.getByRole('heading', { name: 'Knowledge hubs', level: 1 })).toBeVisible()
    await expect(page.getByRole('link', { name: /Water parameters/ })).toBeVisible()
    await expect(page.getByRole('link', { name: /Planted tank/ })).toBeVisible()
    await expect(page.getByRole('link', { name: /Aquarium problems/ })).toBeVisible()
    await expect(page.getByRole('link', { name: /Aquarium equipment/ })).toBeVisible()
  })

  test('water hub shows articles, database links and a next step', async ({ page }) => {
    await page.goto('/hubs/water-parameters')
    await expect(page.getByRole('heading', { name: 'Water parameters', level: 1 })).toBeVisible()
    await expect(page.getByRole('heading', { name: 'Start with these articles' })).toBeVisible()
    await expect(page.getByRole('heading', { name: 'Explore the database' })).toBeVisible()
    await expect(page.getByRole('heading', { name: /Diagnose a water problem/ })).toBeVisible()
  })

  test('article page links to its database entries and a matching hub', async ({ page }) => {
    await page.goto('/posts/the-nitrogen-cycle-the-foundation-of-every-aquarium')
    await expect(page.getByRole('heading', { name: 'Explore the database' })).toBeVisible()
    await expect(page.getByRole('heading', { name: 'Continue learning' })).toBeVisible()
    await expect(page.getByRole('link', { name: /Water parameters/ })).toBeVisible()
  })

  test('database detail links back to a related article and hub', async ({ page }) => {
    await page.goto('/equipment/master-test-kit')
    await expect(page.getByRole('heading', { name: 'Related articles' })).toBeVisible()
    await expect(page.getByRole('link', { name: /Aquarium equipment/ })).toBeVisible()
  })

  test('hub page keeps its content visible on mobile', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 })
    await page.goto('/hubs/planted-tank')
    await expect(page.getByRole('heading', { name: 'Planted tank', level: 1 })).toBeVisible()
    await expect(page.getByRole('heading', { name: 'Explore the database' })).toBeVisible()
  })
})
