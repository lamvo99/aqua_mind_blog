// @vitest-environment jsdom
import { describe, it, expect, afterEach, vi } from 'vitest'
import fs from 'node:fs'
import path from 'node:path'
import { render, screen, cleanup } from '@testing-library/react'
import PredatorPreySection from '@/app/components/database/PredatorPreySection'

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

describe('SPEC 19 — species predatorPrey schema direction', () => {
  it('defines the reference target as prey and the field as predator -> prey', () => {
    const entry = read('sanity/schemaTypes/knowledgeStructures.ts')
    expect(entry).toContain("name: 'ref', title: 'Prey', type: 'reference'")
    expect(entry).toContain("to: [{ type: 'species' }, { type: 'invertebrate' }]")

    for (const file of ['sanity/schemaTypes/species.ts', 'sanity/schemaTypes/invertebrate.ts']) {
      const src = read(file)
      expect(src, file).toMatch(/name: 'predatorPrey'[\s\S]{0,260}predatorPreyEntry/)
      expect(src, file).toContain(
        "description: 'Predator -> prey typed references with size condition and evidence note.'"
      )
    }
  })

  it('requires an evidence note for every edge', () => {
    const entry = read('sanity/schemaTypes/knowledgeStructures.ts')
    expect(entry).toMatch(/name: 'evidenceNote'[\s\S]{0,240}Rule\.required\(\)/)
  })
})

describe('SPEC 19 — species predatorPrey projection and wiring', () => {
  it('keeps target type, slug, size condition and evidence in the shared projection', () => {
    const db = read('lib/database.ts')
    expect(db).toContain(
      '"predatorPrey": predatorPrey[]{ ref->{ _id, _type, name, slug }, sizeCondition, evidenceNote }'
    )
  })

  it('renders the section on species pages with species-accurate wording', () => {
    const page = read('app/species/[slug]/page.tsx')
    expect(page).toContain('PredatorPreySection')
    expect(page).toContain('items={item.predatorPrey || []}')
    expect(page).toContain('showEvidence')
    expect(page).toContain('Organisms this species is documented as preying on.')
  })

  it('leaves the invertebrate render path unchanged', () => {
    expect(read('app/invertebrates/[slug]/page.tsx')).toContain(
      '<PredatorPreySection items={item.predatorPrey || []} />'
    )
  })
})

describe('SPEC 19 — PredatorPreySection behaviour', () => {
  const items = [
    {
      ref: {
        _id: 'prey-1',
        _type: 'species',
        name: 'Neon Tetra',
        slug: { current: 'paracheirodon-innesi' },
      },
      sizeCondition: 'prey much smaller than adult oscar',
      evidenceNote: 'Seriously Fish - Astronotus ocellatus (Oscar)',
    },
    {
      ref: {
        _id: 'prey-2',
        _type: 'invertebrate',
        name: 'Cherry Shrimp',
        slug: { current: 'neocaridina-davidi-cherry' },
      },
      sizeCondition: 'adult oscar; shrimp are prey-sized crustaceans',
      evidenceNote: 'Seriously Fish - Astronotus ocellatus (Oscar)',
    },
    {
      // Duplicate target — must not render twice.
      ref: {
        _id: 'prey-1-duplicate',
        _type: 'species',
        name: 'Neon Tetra',
        slug: { current: 'paracheirodon-innesi' },
      },
    },
    { ref: { _id: 'prey-3', _type: 'species', name: 'No Slug', slug: null } },
    { ref: null },
  ]

  it('labels targets as prey, routes by target type and de-duplicates', () => {
    render(
      <PredatorPreySection
        items={items}
        description="Organisms this species is documented as preying on."
        showEvidence
      />
    )

    expect(screen.getByRole('heading', { name: 'Predator & prey' })).toBeTruthy()
    expect(screen.getAllByText('Prey')).toHaveLength(2)
    expect(screen.getByRole('link', { name: 'Neon Tetra' }).getAttribute('href')).toBe(
      '/species/paracheirodon-innesi'
    )
    expect(screen.getByRole('link', { name: 'Cherry Shrimp' }).getAttribute('href')).toBe(
      '/invertebrates/neocaridina-davidi-cherry'
    )
    expect(screen.getAllByRole('link', { name: 'Neon Tetra' })).toHaveLength(1)
    expect(screen.queryByText('No Slug')).toBeNull()
    expect(screen.getByText('prey much smaller than adult oscar')).toBeTruthy()
    expect(screen.getAllByText(/Evidence: Seriously Fish/)).toHaveLength(2)
  })

  it('never uses a directional label that the stored data does not support', () => {
    render(<PredatorPreySection items={items} />)
    expect(screen.queryByText(/Predators? of/i)).toBeNull()
    expect(screen.queryByText(/predator of this species/i)).toBeNull()
    expect(screen.queryByText('Predator')).toBeNull()
  })

  it('keeps the invertebrate default copy and hides evidence unless asked', () => {
    render(<PredatorPreySection items={items} />)

    expect(
      screen.getByText(
        'Species this invertebrate is documented as preying on. Size notes describe when predation is most likely.'
      )
    ).toBeTruthy()
    expect(screen.queryByText(/Evidence:/)).toBeNull()
  })

  it('renders nothing for an empty or unresolved list', () => {
    const { container } = render(
      <PredatorPreySection
        items={[{ ref: { _id: 'x', _type: 'species', name: 'No Slug', slug: null } }]}
      />
    )
    expect(container.firstChild).toBeNull()
    expect(screen.queryByRole('heading', { name: 'Predator & prey' })).toBeNull()
  })
})
