import { test, expect } from '@playwright/test'
import { expectHealthyAnchors, expectNoPageIssues, gotoRoute, trackPageIssues } from './helpers'

test.describe('relationship sections', () => {
  test('invertebrate parent link renders and routes to the parent species', async ({ page }) => {
    const issues = trackPageIssues(page)
    await gotoRoute(page, '/invertebrates/caridina-cantonensis-taiwan-bee')

    await expect(page.getByText('Variant of:')).toBeVisible()
    await expect(page.getByRole('link', { name: 'Crystal Red Shrimp' })).toHaveAttribute(
      'href',
      '/invertebrates/caridina-cantonensis'
    )
    await expectHealthyAnchors(page)
    expectNoPageIssues(issues)
  })

  test('invertebrate compatible species show confidence', async ({ page }) => {
    const issues = trackPageIssues(page)
    await gotoRoute(page, '/invertebrates/lysmata-amboinensis')

    await expect(page.getByRole('heading', { name: 'Compatible Species' })).toBeVisible()
    await expect(page.getByText('Confidence: Medium').first()).toBeVisible()
    await expect(page.getByRole('link', { name: 'Ocellaris Clownfish' })).toHaveAttribute(
      'href',
      '/species/amphiprion-ocellaris'
    )
    expectNoPageIssues(issues)
  })

  test('invertebrate predator/prey section keeps the prey label and note', async ({ page }) => {
    const issues = trackPageIssues(page)
    await gotoRoute(page, '/invertebrates/hymenocera-picta')

    await expect(page.getByRole('heading', { name: 'Predator & prey' })).toBeVisible()
    await expect(
      page.getByText(
        'Species this invertebrate is documented as preying on. Size notes describe when predation is most likely.'
      )
    ).toBeVisible()
    await expect(page.getByText('Prey', { exact: true }).first()).toBeVisible()
    await expect(page.getByRole('link', { name: 'Chocolate Chip Starfish' })).toHaveAttribute(
      'href',
      '/invertebrates/chocolate-chip-starfish'
    )
    await expect(page.getByText('Prefers smaller, more sedentary starfish.')).toBeVisible()
    // Invertebrate pages do not opt in to the evidence line.
    await expect(page.getByText(/^Evidence:/)).toHaveCount(0)
    expectNoPageIssues(issues)
  })

  test('equipment page renders Common Problems', async ({ page }) => {
    const issues = trackPageIssues(page)
    await gotoRoute(page, '/equipment/canister-filter')

    await expect(page.getByRole('heading', { name: 'Common Problems' })).toBeVisible()
    await expect(page.getByRole('link', { name: 'Low Filter Flow' })).toHaveAttribute(
      'href',
      '/problems/low-filter-flow'
    )
    expectNoPageIssues(issues)
  })

  test('equipment page renders Compatible Equipment', async ({ page }) => {
    const issues = trackPageIssues(page)
    await gotoRoute(page, '/equipment/air-pump')

    await expect(page.getByRole('heading', { name: 'Compatible Equipment' })).toBeVisible()
    await expect(page.getByRole('link', { name: 'Air Stone' })).toHaveAttribute(
      'href',
      '/equipment/air-stone'
    )
    await expect(page.getByRole('link', { name: 'Sponge Filter' })).toHaveAttribute(
      'href',
      '/equipment/sponge-filter'
    )
    expectNoPageIssues(issues)
  })

  test('species page renders the parent link', async ({ page }) => {
    const issues = trackPageIssues(page)
    await gotoRoute(page, '/species/black-moor-goldfish')

    await expect(page.getByText('Variant of:')).toBeVisible()
    await expect(page.getByRole('link', { name: 'Common Goldfish' })).toHaveAttribute(
      'href',
      '/species/carassius-auratus-common'
    )
    // This document has no author-prey edges, so the section must stay hidden.
    await expect(page.getByRole('heading', { name: 'Predator & prey' })).toHaveCount(0)
    expectNoPageIssues(issues)
  })

  test('species page renders conditional compatibility with conditions and confidence', async ({ page }) => {
    const issues = trackPageIssues(page)
    await gotoRoute(page, '/species/hemigrammus-bleheri')

    await expect(page.getByRole('heading', { name: 'Compatible Species' })).toBeVisible()
    await expect(page.getByText('Confidence: Medium').first()).toBeVisible()
    await expect(page.getByText(/Listed as compatible only under these conditions:/).first()).toBeVisible()
    await expect(page.getByRole('link', { name: 'Golden Pencilfish' })).toHaveAttribute(
      'href',
      '/species/nannostomus-beckfordi'
    )
    expectNoPageIssues(issues)
  })

  test('species predator/prey edges render prey targets with evidence', async ({ page }) => {
    const issues = trackPageIssues(page)
    await gotoRoute(page, '/species/oscar')

    await expect(page.getByRole('heading', { name: 'Predator & prey' })).toBeVisible()
    await expect(
      page.getByText(
        'Organisms this species is documented as preying on. Size notes describe when predation is most likely.'
      )
    ).toBeVisible()
    await expect(page.getByText('Prey', { exact: true })).toHaveCount(6)
    await expect(page.getByRole('link', { name: 'Neon Tetra', exact: true })).toHaveAttribute(
      'href',
      '/species/paracheirodon-innesi'
    )
    await expect(page.getByRole('link', { name: 'Cherry Shrimp' })).toHaveAttribute(
      'href',
      '/invertebrates/neocaridina-davidi-cherry'
    )
    await expect(page.getByText(/^Evidence: Seriously Fish/).first()).toBeVisible()
    await expect(page.getByText(/Predators? of/i)).toHaveCount(0)
    await expectHealthyAnchors(page)
    expectNoPageIssues(issues)
  })
})
