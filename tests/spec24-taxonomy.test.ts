import { describe, it, expect } from 'vitest'
import fs from 'node:fs'
import path from 'node:path'
import { createRequire } from 'node:module'
import {
  ADDITIONAL_TAXONOMY_CASES,
  PROPOSED_TAXONOMY_MAPPINGS,
  PROPOSED_TAXONOMY_SLUGS,
  categoryCounts,
  getProposedTaxonomyMapping,
  isDuplicateIchTopic,
  normalizeProblemCategory,
  problemCategoryIcon,
  problemCategoryLabel,
  validateTaxonomyMapping,
  type TaxonomyRecord,
} from '@/lib/problem-taxonomy'

const ROOT = process.cwd()
const read = (p: string) => fs.readFileSync(path.join(ROOT, p), 'utf8')
const require = createRequire(import.meta.url)
const { planTaxonomyMigration } = require('../scripts/spec24-taxonomy-dry-run.cjs') as {
  planTaxonomyMigration: (records: any[], mappings: any[]) => any
}
const mapping = JSON.parse(read('lib/pilots/spec24-taxonomy-mapping.json'))
const exported = JSON.parse(read('lib/pilots/spec24-problem-export.json')) as TaxonomyRecord[]

describe('SPEC 24 — taxonomy vocabulary', () => {
  it('targets exactly the seven proposed slugs', () => {
    expect(PROPOSED_TAXONOMY_SLUGS).toEqual([
      'problem-coral-bleaching',
      'problem-brown-jelly-disease',
      'problem-rapid-tissue-necrosis-rtn',
      'problem-slow-tissue-necrosis-stn',
      'problem-aiptasia-infestation',
      'hydra-infestation',
      'planaria-infestation',
    ])
    expect(PROPOSED_TAXONOMY_MAPPINGS.filter((item) => item.to === 'coral')).toHaveLength(4)
    expect(PROPOSED_TAXONOMY_MAPPINGS.filter((item) => item.to === 'pest')).toHaveLength(3)
  })

  it('keeps legacy water and plants readable', () => {
    expect(normalizeProblemCategory('water')).toBe('water_quality')
    expect(normalizeProblemCategory('plants')).toBe('plant')
    expect(problemCategoryLabel('water')).toBe('Water quality')
    expect(problemCategoryLabel('plants')).toBe('Plants')
  })

  it('maps legacy categories in counts without dropping records', () => {
    const counts = categoryCounts([
      { slug: 'a', category: 'water' },
      { slug: 'b', category: 'water_quality' },
      { slug: 'c', category: 'plants' },
      { slug: 'd', category: 'coral' },
    ])
    expect(counts.water_quality).toBe(2)
    expect(counts.plant).toBe(1)
    expect(counts.coral).toBe(1)
  })

  it('documents cyanobacteria as primary algae with a water-quality tag', () => {
    const cyanobacteria = ADDITIONAL_TAXONOMY_CASES.find((item) => item.slug === 'cyanobacteria')
    expect(cyanobacteria?.from).toBe('water')
    expect(cyanobacteria?.primary).toBe('algae')
    expect(cyanobacteria?.tags).toContain('water_quality')
    expect(PROPOSED_TAXONOMY_SLUGS).not.toContain('cyanobacteria')
    expect(normalizeProblemCategory('algae')).toBe('algae')
  })

  it('keeps the duplicate Ich topics flagged and untouched', () => {
    expect(isDuplicateIchTopic('white-spot-disease')).toBe(true)
    expect(isDuplicateIchTopic('ich-white-spot-disease')).toBe(true)
    for (const slug of ['white-spot-disease', 'ich-white-spot-disease']) {
      const duplicate = ADDITIONAL_TAXONOMY_CASES.find((item) => item.slug === slug)
      expect(duplicate?.flag).toBe('DUPLICATE_TOPIC')
    }
    expect(PROPOSED_TAXONOMY_SLUGS).not.toContain('white-spot-disease')
    expect(PROPOSED_TAXONOMY_SLUGS).not.toContain('ich-white-spot-disease')
  })

  it('uses human-readable coral and pest labels', () => {
    expect(problemCategoryLabel('coral')).toBe('Corals')
    expect(problemCategoryLabel('pest')).toBe('Pests')
    expect(problemCategoryIcon('coral')).toBe('🪸')
    expect(problemCategoryIcon('pest')).toBe('🪱')
  })
})

describe('SPEC 24 — taxonomy mapping matches the read-only export', () => {
  it('keeps every slug and title unchanged', () => {
    expect(validateTaxonomyMapping(exported)).toEqual([])
    for (const proposed of PROPOSED_TAXONOMY_MAPPINGS) {
      const record = exported.find((item) => item.slug === proposed.slug)
      expect(record?.title, proposed.slug).toBe(proposed.title)
    }
  })

  it('does not target any other record', () => {
    expect(exported.map((item) => item.slug).sort()).toEqual([...PROPOSED_TAXONOMY_SLUGS].sort())
  })
})

describe('SPEC 24 — migration dry run', () => {
  it('plans exactly seven changes and preserves unrelated fields', () => {
    const plan = planTaxonomyMigration(exported, mapping.proposedMappings)
    expect(plan.ok).toBe(true)
    expect(plan.errors).toEqual([])
    expect(plan.changes).toHaveLength(7)
    expect(plan.targeted).toHaveLength(7)
    for (const change of plan.changes) {
      expect(change.before.category).toBe('algae')
      expect(['coral', 'pest']).toContain(change.after.category)
      expect(change.preservedFields).toEqual(
        expect.arrayContaining(['_id', 'title', 'waterType', 'excerpt'])
      )
      const original = exported.find((record) => record.slug === change.slug)
      expect(change.recordAfter.title).toBe(original?.title)
    }
  })

  it('is idempotent when the seven changes are applied', () => {
    const plan = planTaxonomyMigration(exported, mapping.proposedMappings)
    const migrated = exported.map((record) => {
      const change = plan.changes.find((item: any) => item.slug === record.slug)
      return change ? change.recordAfter : record
    })
    const again = planTaxonomyMigration(migrated, mapping.proposedMappings)
    expect(again.ok).toBe(true)
    expect(again.changes).toEqual([])
    expect(again.alreadyMigrated).toHaveLength(7)
  })

  it('fails closed on a missing target', () => {
    const records = exported.filter((record) => record.slug !== 'hydra-infestation')
    const plan = planTaxonomyMigration(records, mapping.proposedMappings)
    expect(plan.ok).toBe(false)
    expect(plan.errors.join(' ')).toContain('hydra-infestation resolved to zero records')
  })

  it('fails closed on a duplicate target', () => {
    const records = [...exported, { ...exported[0], _id: 'duplicate' }]
    const plan = planTaxonomyMigration(records, mapping.proposedMappings)
    expect(plan.ok).toBe(false)
    expect(plan.errors.join(' ')).toContain('resolved to multiple records')
  })
})

describe('SPEC 24 — taxonomy UI consistency', () => {
  it('shares the vocabulary between filters, cards, detail and diagnosis', () => {
    const grid = read('app/components/database/ProblemsGrid.tsx')
    const detail = read('app/problems/[slug]/page.tsx')
    const diagnosis = read('app/components/problems/DiagnosisWizard.tsx')
    for (const source of [grid, detail, diagnosis]) {
      expect(source).toContain('@/lib/problem-taxonomy')
    }
    expect(grid).toContain('normalizeProblemCategory')
    expect(detail).toContain('problemCategoryLabel')
    expect(diagnosis).toContain('problemCategoryLabel')
  })

  it('extends the problem schema with canonical values while keeping legacy values', () => {
    const schema = read('sanity/schemaTypes/problem.ts')
    for (const category of ['water_quality', 'plant', 'coral', 'pest', 'invertebrate', 'other']) {
      expect(schema).toContain(`'${category}'`)
    }
    for (const legacy of ['water', 'plants']) {
      expect(schema).toContain(`'${legacy}'`)
    }
    expect(getProposedTaxonomyMapping('problem-coral-bleaching')?.to).toBe('coral')
  })
})
