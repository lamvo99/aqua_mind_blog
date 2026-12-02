import { describe, it, expect } from 'vitest'
import fs from 'node:fs'
import { entityHref, prepareArticleLinks, prepareEntityLinks } from '@/lib/article-links'

const ROOT = process.cwd()
const read = (p: string) => fs.readFileSync(p, 'utf8')

describe('SPEC 26 — entity links', () => {
  it('uses canonical entity routes and human labels', () => {
    expect(entityHref('species', 'oscar')).toBe('/species/oscar')
    expect(entityHref('problem', 'cloudy-water')).toBe('/problems/cloudy-water')
    expect(entityHref('unknown', 'x')).toBeNull()
    const links = prepareEntityLinks([
      { _id: 'p1', _type: 'problem', title: 'Cloudy Water', slug: { current: 'cloudy-water' } },
      { _id: 's1', _type: 'species', name: 'Oscar', slug: { current: 'oscar' } },
    ])
    expect(links.map((link) => link.href)).toEqual(['/species/oscar', '/problems/cloudy-water'])
    expect(links[1].typeLabel).toBe('Problem guide')
  })

  it('excludes drafts, invalid targets, duplicates and respects the limit', () => {
    const links = prepareEntityLinks(
      [
        { _id: 'drafts.s1', _type: 'species', name: 'Draft Fish', slug: { current: 'draft-fish' } },
        { _id: 's1', _type: 'species', name: 'Oscar', slug: { current: 'oscar' } },
        { _id: 's1b', _type: 'species', name: 'Oscar duplicate', slug: { current: 'oscar' } },
        { _id: 'p1', _type: 'plant', name: 'No slug' },
        { _id: 'c1', _type: 'coral', name: 'Xenia', slug: { current: 'xenia-spp' } },
        { _id: 'e1', _type: 'equipment', name: 'Filter', slug: { current: 'filter' } },
      ],
      3
    )
    expect(links.map((link) => link.name)).toEqual(['Oscar', 'Xenia', 'Filter'])
    expect(new Set(links.map((link) => link.href)).size).toBe(links.length)
  })

  it('keeps explicit article order, excludes unpublished/current/duplicates', () => {
    const links = prepareArticleLinks(
      [
        { _id: 'p1', title: 'First', slug: { current: 'first' }, publishedAt: '2026-01-01' },
        { _id: 'p2', title: 'Draft', slug: { current: 'draft' } },
        { _id: 'p3', title: 'Current', slug: { current: 'current' }, publishedAt: '2026-01-02' },
        { _id: 'p1b', title: 'First duplicate', slug: { current: 'first' }, publishedAt: '2026-01-03' },
        { _id: 'drafts.p4', title: 'Draft id', slug: { current: 'draft-id' }, publishedAt: '2026-01-04' },
        { _id: 'p5', title: 'Second', slug: { current: 'second' }, publishedAt: '2026-01-05' },
      ],
      'current',
      2
    )
    expect(links.map((link) => link.slug.current)).toEqual(['first', 'second'])
  })
})

describe('SPEC 26 — link rendering wiring', () => {
  it('article database section uses filtered entity links and readable labels', () => {
    const source = read('app/components/RelatedDatabase.tsx')
    expect(source).toContain('prepareEntityLinks')
    expect(source).toContain('Explore the database')
    expect(source).toContain('item.typeLabel')
  })

  it('database article section uses the shared published-only article helper', () => {
    const source = read('app/components/RelatedArticles.tsx')
    expect(source).toContain('prepareArticleLinks')
    expect(source).toContain('articles.length === 0')
  })

  it('reverse-reference query excludes drafts and requires a public slug', () => {
    const source = read('lib/database.ts')
    expect(source).toContain('!(_id in path("drafts.**"))')
    expect(source).toContain('defined(slug.current)')
    expect(source).toContain('defined(coalesce(name, title))')
  })
})
