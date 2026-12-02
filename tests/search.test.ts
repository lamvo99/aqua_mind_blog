import { describe, it, expect } from 'vitest'
import {
  SEARCH_TYPE_LABEL,
  editDistance,
  highlightParts,
  normalizeSearchText,
  scoreDocument,
  searchCorpus,
  type SearchDoc,
} from '@/lib/search-core'

const docs: SearchDoc[] = [
  {
    id: 'coral-xenia',
    type: 'coral',
    title: 'Xenia Coral',
    scientificName: 'Xenia spp.',
    aliases: ['Pulsing Xenia'],
    excerpt: 'A soft coral known for pulsing polyps.',
    slug: 'xenia-spp',
  },
  {
    id: 'species-neon',
    type: 'species',
    title: 'Neon Tetra',
    scientificName: 'Paracheirodon innesi',
    excerpt: 'A small schooling tetra.',
    slug: 'paracheirodon-innesi',
  },
  {
    id: 'species-blue-tang',
    type: 'species',
    title: 'Blue Tang',
    scientificName: 'Paracanthurus hepatus',
    aliases: ['Regal Tang', 'Dory'],
    slug: 'paracanthurus-hepatus',
  },
  {
    id: 'species-firehead',
    type: 'species',
    title: 'Firehead Tetra',
    scientificName: 'Hemigrammus bleheri',
    slug: 'hemigrammus-bleheri',
  },
]

describe('search core', () => {
  it('normalizes case, accents and punctuation', () => {
    expect(normalizeSearchText('Cá Rồng')).toBe('ca rong')
    expect(normalizeSearchText('  Neon-TETRA! ')).toBe('neon tetra')
  })

  it('computes a bounded Damerau-Levenshtein distance', () => {
    expect(editDistance('tetra', 'tetrra')).toBe(1)
    expect(editDistance('tetra', 'tetra')).toBe(0)
    expect(editDistance('xenia', 'zzzzz', 1)).toBeGreaterThan(1)
  })

  it('ranks exact name before prefix, substring and fuzzy matches', () => {
    expect(scoreDocument(docs[1], 'Neon Tetra')?.score).toBe(0)
    expect(scoreDocument(docs[0], 'xenia')?.score).toBe(3)
    expect(scoreDocument(docs[1], 'neon tetrra')?.score).toBe(6)
  })

  it('matches scientific names and stored aliases', () => {
    expect(scoreDocument(docs[1], 'Paracheirodon innesi')?.matchedField).toBe('scientific')
    const aliasResult = searchCorpus(docs, 'Regal Tang')
    expect(aliasResult.results[0]?.title).toBe('Blue Tang')
    expect(aliasResult.results[0]?.score).toBe(2)
  })

  it('finds the required queries', () => {
    const cases: Array<[string, string]> = [
      ['xenia', 'Xenia Coral'],
      ['neon tetra', 'Neon Tetra'],
      ['Paracheirodon innesi', 'Neon Tetra'],
      ['neon tetrra', 'Neon Tetra'],
      ['Regal Tang', 'Blue Tang'],
    ]
    for (const [query, expected] of cases) {
      const result = searchCorpus(docs, query)
      expect(result.results[0]?.title, query).toBe(expected)
    }
  })

  it('exact matches outrank fuzzy matches', () => {
    const result = searchCorpus(docs, 'neon tetra')
    expect(result.results[0].title).toBe('Neon Tetra')
    const fuzzy = searchCorpus(docs, 'neon tetrra')
    expect(fuzzy.results[0].title).toBe('Neon Tetra')
    expect(fuzzy.results[0].score).toBeGreaterThan(result.results[0].score)
  })

  it('returns no results for an unmatched query', () => {
    expect(searchCorpus(docs, 'zzzzqqq').total).toBe(0)
  })

  it('filters by type and preserves the total beyond the limit', () => {
    const all = searchCorpus(docs, 'tetra', 'all', 1)
    expect(all.results).toHaveLength(1)
    expect(all.total).toBeGreaterThan(1)
    expect(all.hasMore).toBe(true)
    const corals = searchCorpus(docs, 'tetra', 'coral')
    expect(corals.total).toBe(0)
  })

  it('highlights literal query tokens accessibly', () => {
    const parts = highlightParts('Neon Tetra', 'neon')
    expect(parts.some((part) => part.match && part.text.toLowerCase() === 'neon')).toBe(true)
  })

  it('exposes type labels', () => {
    expect(SEARCH_TYPE_LABEL.post).toBe('Article')
    expect(SEARCH_TYPE_LABEL.equipment).toBe('Equipment')
  })
})
