import { describe, it, expect } from 'vitest'
import fs from 'node:fs'
import path from 'node:path'
import { articleSchema } from '@/lib/seo/jsonld'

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
    expect(schema.publisher.logo).toBe('https://www.aquamind.life/logo-3d.png')
  })

  it('emits a clean ItemList for the first article page only', () => {
    const page = read('app/posts/page.tsx')
    expect(page).toContain('collectionPageSchema')
    expect(page).toContain('initialPage === 1 && !categorySlug && !group && !search')
  })

  it('keeps the featured badge readable on article cards', () => {
    expect(read('app/components/PostCard.tsx')).toContain('bg-aqua-700 text-white')
  })
})\n