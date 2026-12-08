import { describe, it, expect } from 'vitest'
import fs from 'node:fs'
import path from 'node:path'
import { createRequire } from 'node:module'
import { SITE_URL } from '@/lib/site'
import { estimateReadingTimeFromText } from '@/lib/utils'

const require = createRequire(import.meta.url)
const root = process.cwd()
const read = (file: string) => fs.readFileSync(path.join(root, file), 'utf8')

function walk(dir: string): string[] {
  const out: string[] = []
  for (const entry of fs.readdirSync(path.join(root, dir), { withFileTypes: true })) {
    const rel = path.join(dir, entry.name)
    if (entry.isDirectory()) out.push(...walk(rel))
    else if (/\.(ts|tsx)$/.test(entry.name)) out.push(rel)
  }
  return out
}

describe('master audit P0 — canonical host and metadata', () => {
  it('uses one www canonical origin', () => {
    expect(SITE_URL).toBe('https://www.aquamind.life')
    for (const file of [...walk('app'), ...walk('lib')]) {
      const source = read(file)
      if (!/canonical|SITE_URL|siteUrl|aquamind\.life/.test(source)) continue
      expect(source, file).not.toMatch(/https:\/\/aquamind\.life(?!\/)/)
      expect(source, file).not.toMatch(/http:\/\/www\.aquamind\.life/)
    }
  })

  it('does not ship a sitewide meta keywords list', () => {
    const layout = read('app/layout.tsx')
    expect(layout).not.toMatch(/\bkeywords\s*:/)
  })

  it('provides a default social image', () => {
    expect(fs.existsSync(path.join(root, 'app/opengraph-image.tsx'))).toBe(true)
    expect(read('app/opengraph-image.tsx')).toContain('ImageResponse')
  })

  it('sets baseline security headers without breaking inline styles', () => {
    const nextConfig = require('../next.config.js')
    expect(typeof nextConfig.headers).toBe('function')
    return nextConfig.headers().then((groups: any[]) => {
      const headers = groups.flatMap((group) => group.headers).map((header) => header.key)
      expect(headers).toContain('X-Content-Type-Options')
      expect(headers).toContain('Referrer-Policy')
      expect(headers).toContain('Permissions-Policy')
      expect(headers).toContain('Strict-Transport-Security')
    })
  })

  it('forces blocking metadata into <head> for every user agent', () => {
    const nextConfig = require('../next.config.js')
    expect(nextConfig.htmlLimitedBots).toBeInstanceOf(RegExp)
    expect('anything'.match(nextConfig.htmlLimitedBots)).toBeTruthy()
  })

  it('consolidates the legacy diagnostic route with a permanent redirect', () => {
    const nextConfig = require('../next.config.js')
    return nextConfig.redirects().then((redirects: any[]) => {
      const diagnostic = redirects.find((redirect) => redirect.source === '/tools/diagnostic')
      expect(diagnostic).toMatchObject({
        destination: '/problems/diagnose',
        permanent: true,
      })
    })
  })

  it('ships single-hop remediation redirects for merged and de-prefixed slugs', () => {
    const nextConfig = require('../next.config.js')
    return nextConfig.redirects().then((redirects: any[]) => {
      const remediation = redirects.filter(
        (redirect) => redirect.statusCode === 301 && !redirect.permanent
      )
      expect(remediation.length).toBeGreaterThanOrEqual(38)
      const sources = new Set(redirects.map((redirect) => redirect.source))
      expect(sources.size).toBe(redirects.length)
      for (const redirect of remediation) {
        expect(sources.has(redirect.destination), `${redirect.destination} must not be a redirect source`).toBe(false)
        expect(redirect.destination).not.toBe(redirect.source)
      }
      expect(remediation.some((redirect) => redirect.source === '/equipment/co-cylinder')).toBe(true)
    })
  })

  it('handles the malformed post slug in middleware because Next cannot match its space in a static redirect', () => {
    const middleware = read('middleware.ts')
    expect(middleware).toContain('/posts/Slug neocaridina-shrimp-reproduction-cycle')
    expect(middleware).toContain('/posts/neocaridina-shrimp-reproduction-cycle')
  })

  it('does not present the one-inch-per-gallon rule as capacity', () => {
    const page = read('app/tools/stocking/page.tsx')
    const calculator = read('lib/calculators/stocking.ts')
    expect(page).not.toMatch(/1 inch .* per (US )?gallon/i)
    expect(calculator).not.toContain('INCHES_PER_GALLON')
    expect(calculator).toContain('not a fish-count guarantee')
  })
})

describe('master audit P0 — crawlable rendering', () => {
  it('contains no "Loading finder/species" fallback in server JSX', () => {
    for (const file of walk('app')) {
      const source = read(file)
      expect(source, file).not.toMatch(/>\s*Loading (finder|species)/i)
    }
  })

  it('does not wrap server-fetched tool data in a loading Suspense fallback', () => {
    for (const file of [
      'app/finder/page.tsx',
      'app/tools/compatibility-checker/page.tsx',
      'app/tools/aquarium-water-test-interpreter/page.tsx',
    ]) {
      expect(read(file), file).not.toMatch(/Loading (finder|species)/i)
    }
  })

  it('separates the home H1 from the tagline', () => {
    const home = read('app/page.tsx')
    const h1 = home.slice(home.indexOf('<h1'), home.indexOf('</h1>') + 5)
    expect(h1).toContain('Diagnose, plan, and stock your aquarium')
    expect(h1).not.toContain('heroTagline')
  })

  it('does not claim daily publishing when the cadence does not support it', () => {
    const strings = read('lib/i18n/strings.ts')
    expect(strings).not.toMatch(/knowledge every day/i)
  })

  it('renames the finder to an explicit stocking finder', () => {
    expect(read('app/finder/page.tsx')).toContain('Aquarium Stocking Finder')
    expect(read('lib/navigation.ts')).toContain('Stocking Finder')
  })

  it('keeps a Suspense boundary so the stocking finder still prerenders its H1 shell', () => {
    expect(read('app/finder/page.tsx')).toContain('<Suspense')
  })

  it('adds an "All database" link to the desktop database menu', () => {
    const navbar = read('app/components/navbar.tsx')
    expect(navbar).toContain('href="/database"')
    expect(navbar).toContain('All database')
    expect(navbar).toContain('aria-expanded={dbOpen}')
  })
})

describe('master audit P0 — content and UI correctness', () => {
  it('has no Windows-1252/UTF-8 mojibake in app or lib source', () => {
    const bad = /\u00e2[\u201a\u20ac]|\u00c3[\u0080-\u00bf]/
    for (const file of [...walk('app'), ...walk('lib')]) {
      const source = read(file)
      expect(bad.test(source), file).toBe(false)
    }
  })

  it('computes reading time from body text and omits unknown values', () => {
    expect(estimateReadingTimeFromText(undefined)).toBeNull()
    expect(estimateReadingTimeFromText('   ')).toBeNull()
    expect(estimateReadingTimeFromText('word '.repeat(400))).toBe(2)
    expect(estimateReadingTimeFromText('short article')).toBe(1)
  })

  it('does not render a fake "1 min read" when the body is unavailable', () => {
    const card = read('app/components/PostCard.tsx')
    expect(card).toContain('estimateReadingTimeFromText')
    expect(card).toContain('readingTime !== null')
  })

  it('does not expose internal draft wording on detail pages', () => {
    for (const file of [...walk('app'), ...walk('lib')]) {
      const source = read(file)
      expect(source, file).not.toMatch(/Draft context|not approved|Stored difficulty remains|stored record/i)
    }
  })

  it('uses an entity-specific fallback icon on database cards', () => {
    const card = read('app/components/database/DatabaseCard.tsx')
    expect(card).toContain('item._type')
    expect(card).toContain('<Wrench')
  })

  it('hides advertising consent until advertising scripts exist', () => {
    for (const file of ['app/components/CookieConsentBanner.tsx', 'app/components/CookieSettings.tsx']) {
      expect(read(file), file).not.toMatch(/'advertising' as const/)
    }
    expect(read('lib/cookie-consent.ts')).toContain('advertising: false')
  })

  it('renders one newsletter form and links the footer to it', () => {
    const footer = read('app/components/footer.tsx')
    expect(footer).toContain('href="/#newsletter"')
    expect(footer).not.toContain('<form')
    expect(read('app/components/NewsletterSection.tsx')).toContain('id="newsletter"')
    // The email field and submit button stack on narrow screens so the CTA
    // cannot push the newsletter card wider than a 320 px viewport.
    expect(read('app/components/NewsletterSection.tsx')).toContain('flex-col gap-2 sm:flex-row')
  })
})
