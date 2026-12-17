import { describe, it, expect } from 'vitest'
import fs from 'node:fs'
import path from 'node:path'
import { articleSchema, databaseArticleSchema, organizationSchema, taxonArticleSchema } from '@/lib/seo/jsonld'

const root = process.cwd()
const read = (file: string) => fs.readFileSync(path.join(root, file), 'utf8')

describe('growth UX and social discovery', () => {
  it('funnels the homepage to SOS and the stocking finder as well as browsing', () => {
    const home = read('app/page.tsx')
    expect(home).toContain('href: "/problems/diagnose"')
    expect(home).toContain('label: "Aquarium SOS"')
    expect(home).toContain('href: "/finder"')
    expect(home).toContain('label: "Stocking Finder"')
    expect(home).toContain('Open Stocking Finder')
  })

  it('renders an article-specific Open Graph image route', () => {
    const file = path.join(root, 'app/posts/[slug]/opengraph-image.tsx')
    expect(fs.existsSync(file)).toBe(true)
    const source = fs.readFileSync(file, 'utf8')
    expect(source).toContain('ImageResponse')
    expect(source).toContain('params: Promise<{ slug: string }>')
    expect(source).toContain('1200')
    expect(source).toContain('630')
  })

  it('does not suppress the file-based OG image when a post has no image', () => {
    const page = read('app/posts/[slug]/page.tsx')
    expect(page).toContain('const ogImage = metaImage')
    expect(page).toContain('images: ogImage')
    expect(page).toContain('modifiedTime: post.updatedAt || post.publishedAt')
  })

  it('exposes a crawlable author archive and links the article byline to it', () => {
    expect(fs.existsSync(path.join(root, 'app/authors/[slug]/page.tsx'))).toBe(true)
    const author = read('app/authors/[slug]/page.tsx')
    expect(author).toContain('ProfilePage')
    expect(author).toContain('"@type": "Person"')
    expect(read('app/sitemap.ts')).toContain('/authors/')
    expect(read('app/posts/[slug]/page.tsx')).toContain('/authors/${post.author.slug.current}')
  })

  it('adds the author profile URL to BlogPosting schema', () => {
    const schema = articleSchema({
      title: 'Test',
      slug: { current: 'test' },
      excerpt: 'Test excerpt',
      publishedAt: '2026-01-01',
      author: { name: 'Xing Zhuang', slug: { current: 'xing-zhuang' } },
    })
    expect(schema.author.url).toBe('https://www.aquamind.life/authors/xing-zhuang')
    expect(schema.publisher.logo.url).toBe('https://www.aquamind.life/logo-3d.png')
  })

  it('defines the brand entity once with real social profiles', () => {
    const org = organizationSchema()
    expect(org.name).toBe('AquaMind')
    expect(org.alternateName).toBe('AquaMind Blog')
    expect(org.sameAs).toContain('https://www.youtube.com/channel/UCk9QAmT0dzEr4HWZPuSQG3Q/')
    expect(org.logo.url).toBe('https://www.aquamind.life/logo-3d.png')
  })

  it('renders quick answers, FAQs and the real update date on articles', () => {
    const page = read('app/posts/[slug]/page.tsx')
    expect(page).toContain('Quick answer')
    expect(page).toContain('Frequently asked questions')
    expect(page).not.toContain('faqSchema')
    expect(page).not.toContain('FAQPage')
    expect(page).toContain('Updated ${formatDate(updatedAt)}')
  })

  it('ships the filter finder and algae identifier tools', () => {
    expect(fs.existsSync(path.join(root, 'app/tools/filter-finder/page.tsx'))).toBe(true)
    expect(fs.existsSync(path.join(root, 'app/tools/algae-identifier/page.tsx'))).toBe(true)
    expect(read('lib/navigation.ts')).toContain('/tools/filter-finder')
    expect(read('lib/navigation.ts')).toContain('/tools/algae-identifier')
    expect(read('app/sitemap.ts')).toContain('/tools/filter-finder')
    expect(read('app/sitemap.ts')).toContain('/tools/algae-identifier')
  })

  it('adds Article and Taxon schema to database detail pages', () => {
    expect(read('app/species/[slug]/page.tsx')).toContain('taxonArticleSchema')
    expect(read('app/invertebrates/[slug]/page.tsx')).toContain('taxonArticleSchema')
    expect(read('app/plants/[slug]/page.tsx')).toContain('databaseArticleSchema')
    expect(read('app/corals/[slug]/page.tsx')).toContain('databaseArticleSchema')
    expect(read('app/equipment/[slug]/page.tsx')).toContain('databaseArticleSchema')
    expect(read('app/problems/[slug]/page.tsx')).toContain('databaseArticleSchema')
  })

  it('leads the homepage title with the brand', () => {
    expect(read('app/page.tsx')).toContain('AquaMind — Aquarium Fish, Plant & Problem Database')
  })

  it('emits Taxon + Article for species and Article for the rest of the database', () => {
    const nodes = taxonArticleSchema(
      { name: 'Oscar', scientificName: 'Astronotus ocellatus', excerpt: 'Large cichlid', _updatedAt: '2026-12-01' },
      { url: 'https://www.aquamind.life/species/oscar', typeLabel: 'Fish' }
    )
    expect(nodes.map((node) => node['@type'])).toEqual(['Taxon', 'Article'])
    expect(nodes[1].dateModified).toBe('2026-12-01')

    const plant = databaseArticleSchema(
      { name: 'Anubias', excerpt: 'Slow grower', _updatedAt: '2026-12-01' },
      { url: 'https://www.aquamind.life/plants/anubias', section: 'Aquatic Plant Care', aboutType: 'Taxon' }
    )
    expect(plant['@type']).toBe('Article')
    expect(plant.about['@type']).toBe('Taxon')
    expect(plant.dateModified).toBe('2026-12-01')
  })

  it('does not emit restricted FAQPage structured data from article, problem or tool templates', () => {
    const source = read('lib/seo/jsonld.tsx')
    expect(source).not.toContain('FAQPage')
    expect(read('app/posts/[slug]/page.tsx')).not.toContain('FAQPage')
    expect(read('app/problems/[slug]/page.tsx')).not.toContain('FAQPage')
    expect(read('app/components/tools/CalculatorLayout.tsx')).not.toContain('FAQPage')
  })

  it('supports verified references on articles and renders the block only when references exist', () => {
    const schema = read('sanity/schemaTypes/post.ts')
    expect(schema).toContain("name: 'references'")
    expect(schema).toContain("name: 'accessedAt'")
    const posts = read('lib/posts.ts')
    expect(posts).toContain('"references": references[]{title, publisher, url, accessedAt}')
    const page = read('app/posts/[slug]/page.tsx')
    expect(page).toContain('Array.isArray(post.references) && post.references.length > 0')
    expect(page).toContain('id="article-references"')
  })

  it('supports source lists on all database detail templates', () => {
    for (const type of ['species', 'plant', 'coral', 'invertebrate', 'equipment', 'problem']) {
      expect(read(`sanity/schemaTypes/${type}.ts`)).toContain("name: 'sources'")
    }
    expect(read('lib/database.ts')).toContain('sources[]{ title, publisher, url, accessedAt, supports }')
    expect(fs.existsSync(path.join(root, 'app/components/database/SourcesBlock.tsx'))).toBe(true)
  })

  it('adds author sameAs to BlogPosting schema from author social links', () => {
    const schema = articleSchema({
      title: 'Test',
      slug: { current: 'test' },
      excerpt: 'Test excerpt',
      publishedAt: '2026-01-01',
      author: { name: 'Xing Zhuang', slug: { current: 'xing-zhuang' }, socialLinks: { youtube: 'https://www.youtube.com/channel/test' } },
    })
    expect(schema.author.sameAs).toEqual(['https://www.youtube.com/channel/test'])
  })

  it('emits a clean ItemList for the first article page only', () => {
    const page = read('app/posts/page.tsx')
    expect(page).toContain('collectionPageSchema')
    expect(page).toContain('initialPage === 1 && !categorySlug && !group && !search')
  })

  it('keeps the featured badge readable on article cards', () => {
    expect(read('app/components/PostCard.tsx')).toContain('bg-aqua-700 text-white')
  })
})
