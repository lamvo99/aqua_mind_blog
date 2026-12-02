import { describe, it, expect, vi, beforeEach } from 'vitest'
import {
  buildCounts,
  totalDatabaseCount,
  DATABASE_COUNT_KEYS,
  type DatabaseCounts,
} from '@/lib/database-counts-core'
import { sanitizeEventProps, trackDatabaseEvent } from '@/lib/analytics'
import { findMatches, shortlistMatches, type FinderItem, type FinderIntent } from '@/lib/finder'

vi.mock('@/lib/database', () => ({
  getDatabaseCompareItems: vi.fn(),
}))

import { getDatabaseCompareItems } from '@/lib/database'
import { getCollections, UNPUBLISHED_COLLECTIONS } from '@/lib/collections'

const mockedItems = vi.mocked(getDatabaseCompareItems)

describe('SPEC 22 — data truth counts', () => {
  it('builds counts from authoritative query results', () => {
    const entries: Array<[any, unknown]> = [
      ['species', 218],
      ['plant', 62],
      ['coral', 48],
      ['invertebrate', 56],
      ['equipment', 46],
      ['problem', 43],
    ]
    const counts = buildCounts(entries)
    expect(counts).toEqual({ species: 218, plant: 62, coral: 48, invertebrate: 56, equipment: 46, problem: 43 })
    expect(totalDatabaseCount(counts)).toBe(473)
  })

  it('changes the total when fixture data changes', () => {
    const base = buildCounts(DATABASE_COUNT_KEYS.map((key) => [key, 1]))
    expect(totalDatabaseCount(base)).toBe(6)
    const changed = buildCounts(DATABASE_COUNT_KEYS.map((key) => [key, key === 'species' ? 5 : 1]))
    expect(totalDatabaseCount(changed)).toBe(10)
  })

  it('returns null instead of a stale total when any count is unavailable', () => {
    const counts = buildCounts([['species', 218], ['plant', null]]) as DatabaseCounts
    expect(counts.species).toBe(218)
    expect(counts.plant).toBeNull()
    expect(totalDatabaseCount(counts)).toBeNull()
    expect(totalDatabaseCount(null)).toBeNull()
  })

  it('ignores invalid count values', () => {
    const counts = buildCounts([['species', -1], ['plant', Number.NaN], ['coral', '48']])
    expect(counts.species).toBeNull()
    expect(counts.plant).toBeNull()
    expect(counts.coral).toBeNull()
  })
})

describe('SPEC 22 — analytics interface', () => {
  beforeEach(() => {
    vi.unstubAllGlobals()
  })

  it('is inert when no provider is attached', () => {
    expect(trackDatabaseEvent('database_search_submitted', { page_type: 'search', query_length: 5 })).toBe(false)
  })

  it('sends only allow-listed, bounded properties', () => {
    const track = vi.fn()
    vi.stubGlobal('window', { __AQUAMIND_ANALYTICS__: { track } })
    expect(
      trackDatabaseEvent('database_filter_changed', {
        page_type: 'category',
        database_type: 'species',
        filter_count: 2,
        result_count: 54,
        query_length: 3,
      })
    ).toBe(true)
    expect(track).toHaveBeenCalledWith('database_filter_changed', {
      page_type: 'category',
      database_type: 'species',
      filter_count: 2,
      result_count: 54,
      query_length: 3,
    })
  })

  it('never forwards raw query text or unknown fields', () => {
    const clean = sanitizeEventProps({
      page_type: 'search',
      query_length: 12,
      query: 'my private search text',
      email: 'person@example.com',
    } as any)
    expect(clean).toEqual({ page_type: 'search', query_length: 12 })
  })

  it('does not throw when the provider throws', () => {
    vi.stubGlobal('window', {
      __AQUAMIND_ANALYTICS__: {
        track: () => {
          throw new Error('provider down')
        },
      },
    })
    expect(trackDatabaseEvent('database_search_no_results', { query_length: 4 })).toBe(false)
  })
})

function item(overrides: Partial<FinderItem> & { _id: string; name: string; _type: FinderItem['_type'] }): FinderItem {
  return {
    slug: { current: overrides._id },
    ...overrides,
  } as FinderItem
}

describe('SPEC 22 — Finder shortlist', () => {
  const intent: FinderIntent = {
    waterType: 'freshwater',
    tankRange: 'small',
    difficulty: 'beginner',
    light: 'low',
  }

  it('caps the visible shortlist at 20 and reports the true total', () => {
    const items = Array.from({ length: 45 }, (_, index) =>
      item({
        _id: `fish-${index}`,
        _type: 'species',
        name: `Fish ${index}`,
        waterType: 'freshwater',
        difficulty: 'Beginner',
        tankSizeMinL: 30 + index,
      })
    )
    const results = findMatches(items, intent)
    const shortlist = shortlistMatches(results, intent, 20)
    expect(shortlist.items).toHaveLength(20)
    expect(shortlist.total).toBe(results.length)
    expect(shortlist.total).toBeGreaterThan(20)
  })

  it('groups the shortlist by type without discarding the total', () => {
    const items = [
      item({ _id: 'fish-1', _type: 'species', name: 'Fish', waterType: 'freshwater', difficulty: 'Beginner', tankSizeMinL: 40 }),
      item({ _id: 'plant-1', _type: 'plant', name: 'Plant', difficulty: 'Beginner', light: 'Low' }),
      item({ _id: 'coral-1', _type: 'coral', name: 'Coral', difficulty: 'Beginner', light: 'Low', reefCompatibility: true }),
    ]
    const results = findMatches(items, intent)
    const shortlist = shortlistMatches(results, intent)
    expect(shortlist.total).toBe(results.length)
    expect(shortlist.groups.map((group) => group.type)).toEqual(['species', 'plant', 'coral'])
  })

  it('does not treat missing data as a suitability claim', () => {
    const bare = item({ _id: 'bare', _type: 'species', name: 'Bare', waterType: 'freshwater' })
    const results = findMatches([bare], intent)
    expect(results).toHaveLength(1)
    expect(results[0].constraints.some((constraint) => constraint.status === 'unknown')).toBe(true)
  })
})

function mockCorpus() {
  mockedItems.mockImplementation(async (type: string) => {
    switch (type) {
      case 'species':
        return [
          { _id: 's1', _type: 'species', name: 'Beginner Fish', slug: { current: 'beginner-fish' }, waterType: 'freshwater', difficulty: 'Beginner', tankSizeMinL: 30 },
          { _id: 's2', _type: 'species', name: 'Advanced Fish', slug: { current: 'advanced-fish' }, waterType: 'freshwater', difficulty: 'Advanced', tankSizeMinL: 200 },
          { _id: 's3', _type: 'species', name: 'Nano Marine', slug: { current: 'nano-marine' }, waterType: 'saltwater', difficulty: 'Intermediate', tankSizeMinL: 80 },
        ] as any
      case 'plant':
        return [
          { _id: 'p1', _type: 'plant', name: 'Low Tech Plant', slug: { current: 'low-tech' }, co2: 'None', light: 'Low', difficulty: 'Beginner', growth: 'Slow' },
          { _id: 'p2', _type: 'plant', name: 'High Tech Plant', slug: { current: 'high-tech' }, co2: 'High', light: 'High', difficulty: 'Advanced', growth: 'Fast' },
        ] as any
      case 'coral':
        return [
          { _id: 'c1', _type: 'coral', name: 'Beginner Soft Coral', slug: { current: 'soft' }, difficulty: 'Beginner', coralType: 'soft', reefCompatibility: true },
          { _id: 'c2', _type: 'coral', name: 'Advanced Coral', slug: { current: 'advanced-coral' }, difficulty: 'Advanced', coralType: 'sps', reefCompatibility: true },
        ] as any
      case 'invertebrate':
        return [
          { _id: 'i1', _type: 'invertebrate', name: 'Cherry Shrimp', slug: { current: 'cherry' }, waterType: 'freshwater', group: 'shrimp', difficulty: 'Beginner', sizeCm: 2.5 },
        ] as any
      case 'equipment':
        return [{ _id: 'e1', _type: 'equipment', name: 'Nano Filter', slug: { current: 'nano-filter' }, tankSizeMinL: 20, category: 'Filter' }] as any
      default:
        return []
    }
  })
}

describe('SPEC 22 — collections', () => {
  beforeEach(() => {
    mockedItems.mockReset()
    mockCorpus()
  })

  it('publishes collections whose criteria match real records', async () => {
    const collections = await getCollections()
    const slugs = collections.map((collection) => collection.slug)
    expect(slugs).toEqual(
      expect.arrayContaining([
        'beginner-freshwater',
        'nano-aquarium',
        'low-tech-planted',
        'shrimp-aquarium',
        'beginner-reef',
        'soft-coral',
        'nano-marine',
        'beginner-invertebrates',
      ])
    )
    expect(collections.every((collection) => collection.total > 0)).toBe(true)
  })

  it('applies the documented criteria, not a name match', async () => {
    const collections = await getCollections()
    const lowTech = collections.find((collection) => collection.slug === 'low-tech-planted')
    expect(lowTech?.groups[0].items.map((entry) => entry.name)).toEqual(['Low Tech Plant'])

    const beginner = collections.find((collection) => collection.slug === 'beginner-freshwater')
    expect(beginner?.groups[0].items.map((entry) => entry.name)).toEqual(['Beginner Fish'])

    const nano = collections.find((collection) => collection.slug === 'nano-aquarium')
    expect(nano?.groups.find((group) => group.type === 'species')?.items.map((entry) => entry.name)).toEqual(['Beginner Fish'])
  })

  it('does not publish the unsupported FOWLR collection', async () => {
    expect(UNPUBLISHED_COLLECTIONS.some((entry) => entry.slug === 'fowlr')).toBe(true)
    const collections = await getCollections()
    expect(collections.some((collection) => collection.slug === 'fowlr')).toBe(false)
  })

  it('returns no collection when the data source fails', async () => {
    mockedItems.mockRejectedValue(new Error('unavailable'))
    await expect(getCollections()).resolves.toEqual([])
  })
})
