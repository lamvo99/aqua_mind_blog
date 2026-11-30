import { describe, it, expect } from 'vitest'
import {
  TAXONOMY_TARGETS,
  TEXT_FIXES,
  SLUG_FIXES,
  SCIENTIFIC_NAME_FIXES,
  applyStringFix,
  replaceReferences,
  changedTopLevelKeys,
  appendUnique,
  redirectFor,
  planMerge,
} from '@/lib/migrations/remediation'

describe('remediation plan', () => {
  it('maps the seven audited problem records to coral or pest', () => {
    expect(Object.keys(TAXONOMY_TARGETS)).toHaveLength(7)
    expect(TAXONOMY_TARGETS['problem-coral-bleaching']).toBe('coral')
    expect(TAXONOMY_TARGETS['problem-brown-jelly-disease']).toBe('coral')
    expect(TAXONOMY_TARGETS['problem-rapid-tissue-necrosis-rtn']).toBe('coral')
    expect(TAXONOMY_TARGETS['problem-slow-tissue-necrosis-stn']).toBe('coral')
    expect(TAXONOMY_TARGETS['problem-aiptasia-infestation']).toBe('pest')
    expect(TAXONOMY_TARGETS['hydra-infestation']).toBe('pest')
    expect(TAXONOMY_TARGETS['planaria-infestation']).toBe('pest')
  })

  it('contains only mechanical text and slug fixes', () => {
    expect(TEXT_FIXES).toHaveLength(6)
    expect(SLUG_FIXES).toEqual([
      { type: 'post', from: 'Slug neocaridina-shrimp-reproduction-cycle', to: 'neocaridina-shrimp-reproduction-cycle' },
      { type: 'equipment', from: 'co-cylinder', to: 'co2-cylinder' },
    ])
    expect(SCIENTIFIC_NAME_FIXES).toHaveLength(3)
  })

  it('applies a text fix only when the exact string is present', () => {
    expect(applyStringFix('Excellent for nutrient 吸收 and cover', 'nutrient 吸收', 'nutrient uptake')).toEqual({
      value: 'Excellent for nutrient uptake and cover',
      changed: true,
    })
    expect(applyStringFix('Already clean', 'nutrient 吸收', 'nutrient uptake')).toEqual({
      value: 'Already clean',
      changed: false,
    })
    expect(applyStringFix(null, 'a', 'b')).toEqual({ value: '', changed: false })
  })

  it('rewrites references recursively without mutating the input', () => {
    const before = {
      name: 'Keep',
      compatible: [{ _ref: 'drop' }, { _ref: 'other' }],
      nested: { predatorPrey: [{ _ref: 'drop', sizeCondition: 'small' }] },
    }
    const result = replaceReferences(before, 'drop', 'keep')
    expect(result.changed).toBe(true)
    expect(result.value.compatible[0]._ref).toBe('keep')
    expect(result.value.compatible[1]._ref).toBe('other')
    expect(result.value.nested.predatorPrey[0]).toEqual({ _ref: 'keep', sizeCondition: 'small' })
    expect(before.compatible[0]._ref).toBe('drop')
  })

  it('reports no change when the drop id is absent', () => {
    const before = { compatible: [{ _ref: 'other' }] }
    expect(replaceReferences(before, 'drop', 'keep').changed).toBe(false)
  })

  it('diffs only changed top-level fields', () => {
    const before = { a: 1, b: { x: 1 }, c: [1, 2] }
    const after = { ...before, b: { x: 2 } }
    expect(changedTopLevelKeys(before, after)).toEqual(['b'])
  })

  it('appends aliases once', () => {
    expect(appendUnique(['A'], 'B')).toEqual(['A', 'B'])
    expect(appendUnique(['A', 'B'], 'B')).toEqual(['A', 'B'])
    expect(appendUnique(null, 'B')).toEqual(['B'])
  })

  it('builds single-hop redirects for every collection', () => {
    expect(redirectFor('species', 'old', 'new')).toEqual({ source: '/species/old', destination: '/species/new', statusCode: 301 })
    expect(redirectFor('invertebrate', 'old', 'new').source).toBe('/invertebrates/old')
    expect(redirectFor('problem', 'old', 'new').source).toBe('/problems/old')
    expect(redirectFor('post', 'old', 'new').source).toBe('/posts/old')
    expect(redirectFor('coral', 'old', 'new').source).toBe('/corals/old')
  })

  it('plans a merge with alias retention, delete id and redirect', () => {
    const plan = planMerge({
      type: 'plant',
      keep: { id: 'keep', slug: 'rotala-rotundifolia', name: 'Rotala rotundifolia', aliases: [] },
      drop: { id: 'drop', slug: 'red-rotala', name: 'Red Rotala', references: 32 },
    })
    expect(plan.keepPatch.aliases).toEqual(['Red Rotala'])
    expect(plan.deleteId).toBe('drop')
    expect(plan.redirect).toEqual({ source: '/plants/red-rotala', destination: '/plants/rotala-rotundifolia', statusCode: 301 })
  })
})
