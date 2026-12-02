import { test, expect } from '@playwright/test'

test.describe('SPEC 24 — care experience smoke', () => {
  test('legacy coral page keeps its care parameters and qualifies reef safety', async ({ page }) => {
    await page.goto('/corals/xenia-spp')
    await expect(page.getByRole('heading', { name: 'Care Parameters' })).toBeVisible()
    await expect(page.getByText('Reef safe')).toBeVisible()
    await expect(page.getByText(/meaning not established/i)).toBeVisible()
  })

  test('a second legacy coral page still renders', async ({ page }) => {
    await page.goto('/corals/candy-cane-coral')
    await expect(page.getByRole('heading', { name: 'Care Parameters' })).toBeVisible()
    await expect(page.getByText(/meaning not established/i)).toBeVisible()
  })

  test('problem detail renders safe triage fallbacks and order', async ({ page }) => {
    await page.goto('/problems/problem-coral-bleaching')
    await expect(page.getByRole('heading', { name: 'Symptoms' })).toBeVisible()
    await expect(page.getByRole('heading', { name: 'What to check' })).toBeVisible()
    await expect(page.getByText('Urgency not yet classified')).toBeVisible()
    await expect(page.getByText(/Treatment not yet verified/)).toBeVisible()
    await expect(page.getByText(/general guidance, not a definitive diagnosis/)).toBeVisible()
  })

  test('problems filter uses the shared canonical category label', async ({ page }) => {
    await page.goto('/problems')
    await expect(page.getByRole('button', { name: /Water quality/ })).toBeVisible()
  })

  test('mobile coral page keeps the reef-safety caveat visible', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 })
    await page.goto('/corals/xenia-spp')
    await expect(page.getByText(/meaning not established/i)).toBeVisible()
  })
})
