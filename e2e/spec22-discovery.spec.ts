import { test, expect } from '@playwright/test'
import type { Page } from '@playwright/test'

async function dismissCookies(page: Page) {
  const decline = page.getByRole('button', { name: 'Decline' })
  if (await decline.waitFor({ state: 'visible', timeout: 4000 }).then(() => true).catch(() => false)) {
    await decline.click({ force: true }).catch(() => {})
  }
}

test.describe('SPEC 22 — search', () => {
  test('required queries return the expected record', async ({ request }) => {
    const cases: Array<[string, string | null]> = [
      ['xenia', 'Xenia Coral'],
      ['neon tetra', 'Neon Tetra'],
      ['Paracheirodon innesi', 'Neon Tetra'],
      ['neon tetrra', 'Neon Tetra'],
      ['Regal Tang', 'Blue Tang'],
      ['zzzzqqq', null],
    ]

    for (const [query, expected] of cases) {
      const response = await request.get(`/api/search?q=${encodeURIComponent(query)}&limit=10`)
      expect(response.status(), query).toBe(200)
      const body = await response.json()
      if (expected === null) {
        expect(body.total, query).toBe(0)
      } else {
        expect(body.results[0]?.title, query).toBe(expected)
      }
    }
  })

  test('exact matches outrank fuzzy matches', async ({ request }) => {
    const exact = await (await request.get('/api/search?q=neon%20tetra')).json()
    const fuzzy = await (await request.get('/api/search?q=neon%20tetrra')).json()
    expect(exact.results[0].title).toBe('Neon Tetra')
    expect(fuzzy.results[0].title).toBe('Neon Tetra')
    expect(fuzzy.results[0].score).toBeGreaterThan(exact.results[0].score)
  })

  test('search page and modal use the same service', async ({ page }) => {
    await page.goto('/search?q=xenia')
    await expect(page.getByRole('link', { name: /Xenia Coral/ })).toBeVisible()

    await page.goto('/')
    await page.keyboard.press('Control+K')
    const dialog = page.getByRole('dialog', { name: 'Search articles' })
    await expect(dialog).toBeVisible()
    await dialog.locator('input').fill('xenia')
    await expect(page.getByRole('option').filter({ hasText: 'Xenia Coral' })).toBeVisible()
  })

  test('no-results state offers recovery', async ({ page }) => {
    await page.goto('/search?q=zzzzqqq')
    await expect(page.getByText(/No results for/i)).toBeVisible()
    const main = page.getByRole('main')
    await expect(main.getByRole('link', { name: 'Fish', exact: true })).toBeVisible()
    await expect(main.getByRole('link', { name: 'Collections' })).toBeVisible()
  })
})

test.describe('SPEC 22 — data truth', () => {
  test('database counts are dynamic and consistent', async ({ page }) => {
    await page.goto('/database')
    await expect(page.getByText(/473 published entries/i)).toBeVisible()
    await expect(page.getByText(/444 curated entries/i)).toHaveCount(0)
    await expect(page.getByText(/404 aquarium/i)).toHaveCount(0)
    const fishCard = page.locator('a[href="/species"]').first()
    await expect(fishCard.getByText('218', { exact: true })).toBeVisible()
  })
})

test.describe('SPEC 22 — collections', () => {
  test('collection index publishes data-backed collections', async ({ page }) => {
    await page.goto('/collections')
    const cards = page.locator('main a[href^="/collections/"]')
    await expect(cards.first()).toBeVisible()
    expect(await cards.count()).toBeGreaterThanOrEqual(6)
    await expect(page.getByText(/Every collection lists the stored fields/i)).toBeVisible()
  })

  test('a collection page shows criteria and results', async ({ page }) => {
    await page.goto('/collections/beginner-freshwater')
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Beginner freshwater aquarium')
    await expect(page.getByText('Included when')).toBeVisible()
    await expect(page.getByText(/Limits of this collection/)).toBeVisible()
    expect(await page.locator('main a[href^="/species/"]').count()).toBeGreaterThan(0)
  })

  test('all published collection routes resolve', async ({ request }) => {
    const index = await request.get('/collections')
    expect(index.status()).toBe(200)
    const html = await index.text()
    const slugs = [...html.matchAll(/href="\/collections\/([a-z0-9-]+)"/g)].map((match) => match[1])
    expect(slugs.length).toBeGreaterThanOrEqual(6)
    for (const slug of new Set(slugs)) {
      expect((await request.get(`/collections/${slug}`)).status(), slug).toBe(200)
    }
  })
})

test.describe('SPEC 22 — Finder shortlist', () => {
  test('a completed intent returns at most 20 visible matches with the true total', async ({ page }) => {
    await page.goto('/finder')
    await dismissCookies(page)
    await page.getByRole('button', { name: /^Freshwater/ }).click()
    await page.getByRole('button', { name: /^Nano — under 30 L/ }).click()
    await page.getByRole('button', { name: /^Beginner/ }).click()
    await page.getByRole('button', { name: /^Low/ }).click()

    await expect(page.getByRole('heading', { name: /Your matches/ })).toBeVisible()
    await expect(page.getByText(/Showing \d+ ranked match/)).toBeVisible()
    const cards = page.locator('main h4')
    expect(await cards.count()).toBeLessThanOrEqual(20)
    await expect(page.getByRole('button', { name: 'Edit criteria' })).toBeVisible()
  })
})

test.describe('SPEC 22 — Wiki and diagnosis', () => {
  test('wiki starts as a discovery layer rather than a duplicate index', async ({ page }) => {
    await page.goto('/wiki')
    await expect(page.getByRole('heading', { name: 'Start with a type' })).toBeVisible()
    expect(await page.locator('main a[href^="/species/"]').count()).toBe(0)
    await page.getByLabel('Search wiki').fill('xenia')
    await expect(page.getByRole('link', { name: /Xenia Coral/ })).toBeVisible()
  })

  test('problems exposes the diagnosis CTA and the duplicate tool route links back', async ({ page }) => {
    await page.goto('/problems')
    const cta = page.getByRole('link', { name: 'Start symptom diagnosis' })
    await expect(cta).toHaveAttribute('href', '/problems/diagnose')
    await page.goto('/tools/diagnostic')
    await expect(page.getByRole('link', { name: 'open it in Problems' })).toHaveAttribute('href', '/problems/diagnose')
  })
})

test.describe('SPEC 22 — mobile', () => {
  test.use({ viewport: { width: 390, height: 844 } })

  test('counts, search and collections are usable on mobile', async ({ page }) => {
    await page.goto('/database')
    await expect(page.getByText(/473 published entries/i)).toBeVisible()
    const scrollWidth = await page.evaluate(() => document.documentElement.scrollWidth)
    const innerWidth = await page.evaluate(() => window.innerWidth)
    expect(scrollWidth).toBe(innerWidth)

    await page.goto('/search?q=xenia')
    await expect(page.getByRole('link', { name: /Xenia Coral/ })).toBeVisible()

    await page.goto('/collections')
    const collectionCards = page.locator('main a[href^="/collections/"]')
    await expect(collectionCards.first()).toBeVisible()
    expect(await collectionCards.count()).toBeGreaterThanOrEqual(6)
  })
})
