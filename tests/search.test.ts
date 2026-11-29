import { describe, it, expect } from 'vitest'
import {
  searchCorpus,
  normalizeSearchText,
  tokenizeSearchText,
  highlightParts,
  searchHref,
  type SearchDoc,
} from '@/lib/search-core'
import { mapSearchRows } from '@/lib/search-server'

const docs: SearchDoc[] = [
  { id: 'species-1', type: 'species', title: 'Guppy', scientificName: 'Poecilia reticulata', slug: 'guppy' },
  { id: 'plant-1', type: 'plant', title: 'Java Fern', slug: 'java-fern' },
  { id: 'equipment-1', type: 'equipment', title: 'Fluval 107 Canister Filter', slug: 'fluval-107' },
  { id: 'post-1', type: 'post', title: 'Nitrogen Cycle Explained', excerpt: 'Ammonia and nitrite.', slug: 'nitrogen-cycle' },
]

describe('search core', () => {
  it('returns no results for an empty or whitespace query', () => {
    for (const q of ['', '   ', '\t\n']) {
      const result = searchCorpus(docs, q, 'all', 10)
      expect(result.results).toEqual([])
      expect(result.total).toBe(0)
    }
  })

  it('normalizes case, accents and punctuation for matching', () => {
    expect(normalizeSearchText('  CO₂ Décor! ')).toBe('co decor')
    expect(tokenizeSearchText('Java-Fern')).toEqual(['java', 'fern'])
  })

  it('treats special characters as text rather than executable GROQ/RegExp', () => {
    for (const q of ["'", '"', '\\', '*', '$', ';--', '<script>alert(1)</script>']) {
      expect(() => searchCorpus(docs, q, 'all', 10)).not.toThrow()
      expect(() => highlightParts('Guppy', q)).not.toThrow()
    }
  })

  it('finds a species by common name and by scientific name', () => {
    expect(searchCorpus(docs, 'guppy', 'all', 10).results[0]?.id).toBe('species-1')
    const scientific = searchCorpus(docs, 'poecilia reticulata', 'all', 10)
    expect(scientific.results.some((hit) => hit.id === 'species-1')).toBe(true)
  })

  it('filters by type without leaking other collections', () => {
    expect(searchCorpus(docs, 'java', 'plant', 10).results.every((hit) => hit.type === 'plant')).toBe(true)
    expect(searchCorpus(docs, 'java', 'post', 10).results).toHaveLength(0)
  })

  it('offers a bounded typo-tolerant match for short queries', () => {
    const result = searchCorpus(docs, 'guppi', 'all', 10)
    expect(result.results.some((hit) => hit.id === 'species-1')).toBe(true)
  })

  it('builds canonical result links per type', () => {
    expect(searchHref({ type: 'species', slug: 'guppy' })).toBe('/species/guppy')
    expect(searchHref({ type: 'plant', slug: 'java-fern' })).toBe('/plants/java-fern')
    expect(searchHref({ type: 'post', slug: 'nitrogen-cycle' })).toBe('/posts/nitrogen-cycle')
    expect(searchHref({ type: 'equipment', slug: 'fluval-107' })).toBe('/equipment/fluval-107')
  })

  it('highlights only normalized token matches', () => {
    const parts = highlightParts('Nitrogen cycle guide', 'nitrogen')
    expect(parts.some((part) => part.match && part.text.toLowerCase() === 'nitrogen')).toBe(true)
    expect(highlightParts('', 'nitrogen')).toEqual([])
  })
})

describe('search corpus mapping', () => {
  it('excludes drafts and unpublished posts, and requires a display name', () => {
    const mapped = mapSearchRows([
      { _id: 'drafts.species-1', _type: 'species', name: 'Draft Fish', slug: 'draft-fish' },
      { _id: 'post-1', _type: 'post', title: 'Unpublished Post', slug: 'unpublished-post' },
      { _id: 'post-2', _type: 'post', title: 'Published Post', publishedAt: '2026-01-01', slug: 'published-post' },
      { _id: 'species-2', _type: 'species', name: '  ', slug: 'blank' },
      { _id: 'species-3', _type: 'species', name: 'Live Fish', slug: 'live-fish' },
    ])
    expect(mapped.map((doc) => doc.title)).toEqual(['Published Post', 'Live Fish'])
  })
})
