import { describe, expect, it } from 'vitest'
import { buildDetailMetadata, nonEmptySeoString } from '@/lib/seo/detail-metadata'

const base = {
  name: 'Green Neon Tetra',
  excerpt: 'A peaceful schooling tetra.',
  mainImage: null,
}

const options = {
  pathPrefix: 'species',
  slug: 'paracheirodon-simulans',
  profileLabel: 'Fish Profile',
  imageAltSuffix: 'fish species profile',
}

describe('shared detail SEO metadata', () => {
  it('prefers valid Sanity SEO values and preserves canonical/OG/Twitter', () => {
    const md = buildDetailMetadata({
      ...base,
      seo: {
        metaTitle: 'Green Neon Tetra: care, tank size and water parameters',
        metaDescription: 'A valid Sanity description for this species.',
      },
    }, options)

    expect(md.title).toEqual({ absolute: 'Green Neon Tetra: care, tank size and water parameters' })
    expect(md.description).toBe('A valid Sanity description for this species.')
    expect(md.alternates?.canonical).toBe('https://www.aquamind.life/species/paracheirodon-simulans')
    expect(md.openGraph?.title).toBe('Green Neon Tetra: care, tank size and water parameters')
    expect(md.openGraph?.description).toBe('A valid Sanity description for this species.')
    expect(md.openGraph?.url).toBe('https://www.aquamind.life/species/paracheirodon-simulans')
    expect(md.twitter?.title).toBe('Green Neon Tetra: care, tank size and water parameters')
    expect(md.twitter?.description).toBe('A valid Sanity description for this species.')
  })

  it('falls back to name/excerpt when SEO is absent or blank', () => {
    const absent = buildDetailMetadata(base, options)
    expect(absent.title).toBe('Green Neon Tetra \u2014 Fish Profile')
    expect(absent.description).toBe('A peaceful schooling tetra.')

    const blank = buildDetailMetadata({
      ...base,
      seo: { metaTitle: '   ', metaDescription: '' },
    }, options)
    expect(blank.title).toBe('Green Neon Tetra \u2014 Fish Profile')
    expect(blank.description).toBe('A peaceful schooling tetra.')
  })

  it('uses domain-specific fallback descriptions for plants and corals', () => {
    const plant = buildDetailMetadata({ name: 'Anubias barteri', excerpt: '', mainImage: null }, {
      pathPrefix: 'plants',
      slug: 'anubias-barteri',
      profileLabel: 'Plant Profile',
      imageAltSuffix: 'aquatic plant profile',
      fallbackDescription: (name) => `Plant care guide for ${name}`,
    })
    expect(plant.title).toBe('Anubias barteri \u2014 Plant Profile')
    expect(plant.description).toBe('Plant care guide for Anubias barteri')

    const coral = buildDetailMetadata({ name: 'Alveopora Coral', excerpt: '', mainImage: null }, {
      pathPrefix: 'corals',
      slug: 'alveopora-coral',
      profileLabel: 'Coral Profile',
      imageAltSuffix: 'coral profile',
      fallbackDescription: (name) => `Coral care guide for ${name}`,
    })
    expect(coral.title).toBe('Alveopora Coral \u2014 Coral Profile')
    expect(coral.description).toBe('Coral care guide for Alveopora Coral')
  })

  it('detects only non-empty SEO strings', () => {
    expect(nonEmptySeoString('x')).toBe(true)
    expect(nonEmptySeoString('   ')).toBe(false)
    expect(nonEmptySeoString(null)).toBe(false)
    expect(nonEmptySeoString(12)).toBe(false)
  })
})
