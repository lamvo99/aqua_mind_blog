// @vitest-environment jsdom
import { describe, it, expect, afterEach, vi } from 'vitest'
import fs from 'node:fs'
import path from 'node:path'
import { createRequire } from 'node:module'
import { render, screen, cleanup } from '@testing-library/react'
import {
  confidenceLabel,
  entityHref,
  filterNavigableItems,
} from '@/lib/relationships'
import { compatibilityEntries } from '@/lib/species-facts'
import ParentLink from '@/app/components/database/ParentLink'
import CompatibilityList from '@/app/components/database/CompatibilityList'
import PredatorPreySection from '@/app/components/database/PredatorPreySection'
import RelationshipSection from '@/app/components/database/RelationshipSection'

vi.mock('next/link', async () => {
  const React = await import('react')
  return {
    default: ({ href, children, ...rest }: any) =>
      React.createElement('a', { href, ...rest }, children),
  }
})

const ROOT = process.cwd()
const read = (p: string) => fs.readFileSync(path.join(ROOT, p), 'utf8')

afterEach(() => {
  cleanup()
})

describe('SPEC 17 — parentSpecies projection and rendering', () => {
  it('dereferences parentSpecies with display and slug fields', () => {
    const db = read('lib/database.ts')
    expect(db).toContain('parentSpecies->{ _id, _type, name, slug }')
  })

  it('wires a parent link into species and invertebrate pages', () => {
    for (const page of ['app/species/[slug]/page.tsx', 'app/invertebrates/[slug]/page.tsx']) {
      const src = read(page)
      expect(src, page).toContain('ParentLink')
      expect(src, page).toContain('parent={item.parentSpecies}')
    }
  })

  it('routes a parent link by target type and suppresses missing slugs', () => {
    const { rerender } = render(
      <ParentLink
        parent={{
          _id: 'p1',
          _type: 'species',
          name: 'Common Goldfish',
          slug: { current: 'carassius-auratus-common' },
        }}
      />
    )
    expect(screen.getByText('Variant of:')).toBeTruthy()
    expect(screen.getByRole('link', { name: 'Common Goldfish' }).getAttribute('href')).toBe(
      '/species/carassius-auratus-common'
    )

    rerender(<ParentLink parent={{ _id: 'p2', _type: 'species', name: 'No Slug', slug: null }} />)
    expect(screen.queryByRole('link')).toBeNull()
    expect(screen.queryByText('No Slug')).toBeNull()
  })
})

describe('SPEC 17 — equipment relationship sections', () => {
  it('queries compatibleEquipment and keeps relatedProblems in the shared projection', () => {
    const db = read('lib/database.ts')
    expect(db).toContain('"compatibleEquipment": compatibleEquipment[]->{ _id, _type, name, slug, category, brand }')
    expect(db).toContain('relatedProblems[]->{ _id, title, slug, excerpt, category }')
  })

  it('renders problems and compatible equipment with the correct route prefixes', () => {
    const page = read('app/equipment/[slug]/page.tsx')
    expect(page).toContain(
      '<RelationshipSection title="Common Problems" items={item.relatedProblems || []} hrefPrefix="/problems" />'
    )
    expect(page).toContain(
      '<RelationshipSection title="Compatible Equipment" items={item.compatibleEquipment || []} hrefPrefix="/equipment" />'
    )
  })
})

describe('SPEC 17 — predator/prey routing and labels', () => {
  it('labels the referenced target as prey and routes by target _type', () => {
    render(
      <PredatorPreySection
        items={[
          {
            ref: {
              _id: 'prey-1',
              _type: 'invertebrate',
              name: 'Chocolate Chip Starfish',
              slug: { current: 'chocolate-chip-starfish' },
            },
            sizeCondition: 'Prefers smaller, more sedentary starfish.',
          },
          {
            ref: {
              _id: 'prey-2',
              _type: 'species',
              name: 'Small Fish',
              slug: { current: 'small-fish' },
            },
          },
          {
            ref: { _id: 'prey-3', _type: 'invertebrate', name: 'No Slug', slug: null },
          },
        ]}
      />
    )

    expect(screen.getAllByText('Prey')).toHaveLength(2)
    expect(screen.getByRole('link', { name: 'Chocolate Chip Starfish' }).getAttribute('href')).toBe(
      '/invertebrates/chocolate-chip-starfish'
    )
    expect(screen.getByRole('link', { name: 'Small Fish' }).getAttribute('href')).toBe(
      '/species/small-fish'
    )
    expect(screen.queryByText('No Slug')).toBeNull()
    expect(screen.getByText('Prefers smaller, more sedentary starfish.')).toBeTruthy()
  })

  it('wires the predator/prey section into the invertebrate page', () => {
    expect(read('app/invertebrates/[slug]/page.tsx')).toContain('PredatorPreySection')
  })
})

describe('SPEC 17 — compatibility metadata', () => {
  it('preserves conditions and confidence through the entry mapper', () => {
    const entries = compatibilityEntries<any>([
      { ref: { _id: 'a', name: 'A' }, conditions: ['peaceful community tank'], confidence: 'MEDIUM' },
      { ref: { _id: 'b', name: 'B' } },
      { ref: null },
      undefined,
    ])

    expect(entries).toHaveLength(2)
    expect(entries[0]).toEqual({
      ref: { _id: 'a', name: 'A' },
      conditions: ['peaceful community tank'],
      confidence: 'MEDIUM',
    })
    expect(entries[1]).toEqual({ ref: { _id: 'b', name: 'B' }, conditions: [] })
  })

  it('renders conditions and confidence as a qualifier, never as unconditional compatibility', () => {
    render(
      <CompatibilityList
        title="Compatible Species"
        items={[
          {
            ref: {
              _id: 'c1',
              _type: 'species',
              name: 'Sterbai Corydoras',
              slug: { current: 'corydoras-sterbai' },
            },
            conditions: ['peaceful community tank', 'avoid large, boisterous or aggressive tankmates'],
            confidence: 'MEDIUM',
          },
          {
            ref: { _id: 'c2', _type: 'species', name: 'No Slug', slug: null },
          },
        ]}
      />
    )

    expect(screen.getByRole('link', { name: 'Sterbai Corydoras' }).getAttribute('href')).toBe(
      '/species/corydoras-sterbai'
    )
    expect(screen.getByText(/Confidence: Medium/)).toBeTruthy()
    expect(screen.getByText(/only under these conditions/)).toBeTruthy()
    expect(screen.getByText(/peaceful community tank/)).toBeTruthy()
    expect(screen.queryByText('No Slug')).toBeNull()
  })

  it('does not invent confidence labels for empty or unknown values', () => {
    expect(confidenceLabel(null)).toBeNull()
    expect(confidenceLabel('')).toBeNull()
    expect(confidenceLabel('MEDIUM')).toBe('Medium')
    expect(confidenceLabel('HIGH')).toBe('High')
    expect(confidenceLabel('LOW')).toBe('Low')
    expect(confidenceLabel('UNVERIFIED')).toBe('Unverified')
  })
})

describe('SPEC 17 — setup planner route alias', () => {
  it('redirects /tools/setup-planner to the canonical /setup-planner page', async () => {
    const nodeRequire = createRequire(path.join(ROOT, 'package.json'))
    const config = nodeRequire('./next.config.js')
    const redirects = await config.redirects()
    expect(redirects).toContainEqual({
      source: '/tools/setup-planner',
      destination: '/setup-planner',
      permanent: true,
    })
    expect(fs.existsSync(path.join(ROOT, 'app/setup-planner/page.tsx'))).toBe(true)
    expect(read('app/setup-planner/page.tsx')).toContain(
      'https://www.aquamind.life/setup-planner'
    )
  })
})

describe('SPEC 17 — slugless relationship safety', () => {
  it('maps only known entity types with non-empty slugs', () => {
    expect(entityHref('species', { current: 'neon-tetra' })).toBe('/species/neon-tetra')
    expect(entityHref('invertebrate', 'caridina-cantonensis')).toBe(
      '/invertebrates/caridina-cantonensis'
    )
    expect(entityHref('equipment', { current: 'air-stone' })).toBe('/equipment/air-stone')
    expect(entityHref('problem', { current: 'low-filter-flow' })).toBe('/problems/low-filter-flow')
    expect(entityHref('species', { current: '' })).toBeNull()
    expect(entityHref('species', { current: '   ' })).toBeNull()
    expect(entityHref('species', undefined)).toBeNull()
    expect(entityHref('unknown', { current: 'x' })).toBeNull()
  })

  it('drops slugless items before slicing in RelationshipSection', () => {
    render(
      <RelationshipSection
        title="Suitable Equipment"
        items={[
          { _id: 'ok', name: 'Air Stone', slug: { current: 'air-stone' } },
          { _id: 'empty', name: 'Empty Slug', slug: { current: '' } },
          { _id: 'missing', name: 'Missing Slug' } as any,
        ]}
        hrefPrefix="/equipment"
      />
    )

    const links = screen.getAllByRole('link')
    expect(links).toHaveLength(1)
    expect(links[0].getAttribute('href')).toBe('/equipment/air-stone')
    expect(screen.queryByText('Empty Slug')).toBeNull()
    expect(screen.queryByText('Missing Slug')).toBeNull()
    expect(screen.queryByText('/undefined', { exact: false })).toBeNull()
  })

  it('filterNavigableItems tolerates non-arrays and empty slugs', () => {
    expect(filterNavigableItems(null)).toEqual([])
    expect(filterNavigableItems(undefined)).toEqual([])
    expect(
      filterNavigableItems([
        { slug: { current: 'a' } },
        { slug: { current: '' } },
        { slug: null },
      ])
    ).toEqual([{ slug: { current: 'a' } }])
  })
})
