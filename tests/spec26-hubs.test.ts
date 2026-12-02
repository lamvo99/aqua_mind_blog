import { describe, it, expect } from 'vitest'
import fs from 'node:fs'
import { HUB_SLUGS, buildHubsFromPosts, hubLink, type HubArticle } from '@/lib/hubs'

const ROOT = process.cwd()
const read = (p: string) => fs.readFileSync(p, 'utf8')

function post(
  slug: string,
  options: { tags?: string[]; categories?: string[]; publishedAt?: string } = {}
): HubArticle {
  return {
    _id: `post-${slug}`,
    title: slug,
    slug: { current: slug },
    excerpt: `${slug} excerpt`,
    publishedAt: options.publishedAt || '2026-01-01',
    tags: options.tags || [],
    categories: (options.categories || []).map((category) => ({
      title: category,
      slug: { current: category },
    })),
  }
}

function basePosts(): HubArticle[] {
  return [
    post('water-1', { tags: ['water quality'], publishedAt: '2026-01-01' }),
    post('water-2', { tags: ['pH'], publishedAt: '2026-02-01' }),
    post('water-3', { tags: ['nitrogen cycle'], publishedAt: '2026-03-01' }),
    post('planted-1', { tags: ['planted aquarium'], publishedAt: '2026-01-01' }),
    post('planted-2', { tags: ['CO2'], publishedAt: '2026-02-01' }),
    post('planted-3', { categories: ['aquatic-plants'], publishedAt: '2026-03-01' }),
    post('problem-1', { categories: ['pest-and-problems'], publishedAt: '2026-01-01' }),
    post('problem-2', { categories: ['pest-and-problems'], publishedAt: '2026-02-01' }),
    post('problem-3', { categories: ['pest-and-problems'], publishedAt: '2026-03-01' }),
    post('equipment-1', { categories: ['equipment'], publishedAt: '2026-01-01' }),
  ]
}

describe('SPEC 26 — knowledge hub qualification', () => {
  it('defines exactly four qualifying hubs and no beginner duplicate', () => {
    expect(HUB_SLUGS).toEqual([
      'water-parameters',
      'planted-tank',
      'aquarium-problems',
      'aquarium-equipment',
    ])
    expect(HUB_SLUGS).not.toContain('beginner-aquarium')
  })

  it('does not create a hub from insufficient content', () => {
    const hubs = buildHubsFromPosts([post('only-one', { tags: ['planted aquarium'] })])
    expect(hubs).toEqual([])
  })

  it('qualifies article hubs and defers equipment until it has two articles', () => {
    const hubs = buildHubsFromPosts(basePosts())
    expect(hubs.map((hub) => hub.slug)).toEqual([
      'water-parameters',
      'planted-tank',
      'aquarium-problems',
    ])
    const withEquipment = buildHubsFromPosts([
      ...basePosts(),
      post('equipment-2', { tags: ['filter'], publishedAt: '2026-02-01' }),
    ])
    expect(withEquipment.map((hub) => hub.slug)).toContain('aquarium-equipment')
  })

  it('sorts articles deterministically newest first and limits the list', () => {
    const water = buildHubsFromPosts(basePosts()).find((hub) => hub.slug === 'water-parameters')
    expect(water?.articles.map((article) => article.slug.current)).toEqual([
      'water-3',
      'water-2',
      'water-1',
    ])
  })

  it('produces canonical hub links', () => {
    const hub = buildHubsFromPosts(basePosts())[0]
    expect(hubLink(hub)).toEqual({
      href: '/hubs/water-parameters',
      label: 'Water parameters',
      description: hub.description,
    })
  })
})

describe('SPEC 26 — hub routes and discovery wiring', () => {
  it('hub detail route has canonical metadata and no dynamic fallback', () => {
    const source = read('app/hubs/[slug]/page.tsx')
    expect(source).toContain('dynamicParams = false')
    expect(source).toContain('/hubs/${hub.slug}')
    expect(source).toContain('generateStaticParams')
    expect(source).toContain('collectionPageSchema')
  })

  it('hub index, sitemap and navigation expose the new surface', () => {
    expect(read('app/hubs/page.tsx')).toContain('getAllHubs')
    const sitemap = read('app/sitemap.ts')
    expect(sitemap).toContain('HUB_SLUGS')
    expect(sitemap).toContain('/hubs')
    expect(read('lib/navigation.ts')).toContain('/hubs')
  })

  it('article and database pages surface contextual hub links', () => {
    expect(read('app/posts/[slug]/page.tsx')).toContain('getHubLinksForPost')
    expect(read('app/posts/[slug]/page.tsx')).toContain('KnowledgeHubLinks')
    expect(read('app/plants/[slug]/page.tsx')).toContain('getHubLinksForEntity("plant")')
    expect(read('app/equipment/[slug]/page.tsx')).toContain('getHubLinksForEntity("equipment")')
    expect(read('app/problems/[slug]/page.tsx')).toContain('getHubLinksForEntity("problem")')
  })
})
