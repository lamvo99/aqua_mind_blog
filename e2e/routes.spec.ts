import { test, expect } from '@playwright/test'
import { expectHealthyAnchors, expectNoPageIssues, gotoRoute, trackPageIssues } from './helpers'

const ROUTES: Array<{ path: string; h1: string }> = [
  { path: '/species/black-moor-goldfish', h1: 'Black Moor Goldfish' },
  { path: '/species/hemigrammus-bleheri', h1: 'Firehead Tetra' },
  { path: '/invertebrates/hymenocera-picta', h1: 'Harlequin Shrimp' },
  { path: '/invertebrates/caridina-cantonensis-taiwan-bee', h1: 'Taiwan Bee Shrimp' },
  { path: '/invertebrates/lysmata-amboinensis', h1: 'Cleaner Shrimp' },
  { path: '/equipment/canister-filter', h1: 'Canister Filter' },
  { path: '/equipment/air-pump', h1: 'Air Pump' },
  { path: '/tools/compatibility-checker', h1: 'Compatibility Checker' },
  { path: '/setup-planner', h1: 'Aquarium Setup Planner' },
]

test.describe('critical routes', () => {
  for (const route of ROUTES) {
    test(`${route.path} renders with a meaningful H1 and clean links`, async ({ page }) => {
      const issues = trackPageIssues(page)
      await gotoRoute(page, route.path)

      await expect(page.getByRole('heading', { level: 1 })).toHaveText(route.h1)
      await expectHealthyAnchors(page)
      expectNoPageIssues(issues)
    })
  }
})

const TARGETS = [
  '/invertebrates/chocolate-chip-starfish',
  '/invertebrates/melanoides-tuberculata',
  '/invertebrates/caridina-cantonensis',
  '/invertebrates/neocaridina-davidi',
  '/equipment/air-stone',
  '/equipment/sponge-filter',
  '/problems/low-filter-flow',
  '/species/carassius-auratus-common',
  '/species/nannostomus-beckfordi',
  '/species/paracheirodon-innesi',
  '/invertebrates/neocaridina-davidi-cherry',
]

test.describe('known relationship targets', () => {
  for (const target of TARGETS) {
    test(`${target} resolves successfully`, async ({ request }) => {
      const response = await request.get(target)
      expect(response.status(), target).toBe(200)
    })
  }
})
