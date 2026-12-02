import { describe, it, expect } from 'vitest'
import coral from '../sanity/schemaTypes/coral'
import problem from '../sanity/schemaTypes/problem'
import species from '../sanity/schemaTypes/species'
import { evidenceSource, careBasisEntry, careConfidenceEntry } from '../sanity/schemaTypes/careEvidence'
import { schemaTypes } from '../sanity/schemaTypes'

const fieldsOf = (type: any) => Object.fromEntries((type.fields || []).map((field: any) => [field.name, field]))
const listValues = (field: any): string[] =>
  (field?.options?.list || []).map((value: any) => (typeof value === 'string' ? value : value.value))

function isRequired(field: any): boolean {
  if (!field || typeof field.validation !== 'function') return false
  let required = false
  const rule: any = new Proxy(
    {},
    {
      get(_target, property) {
        if (property === 'required') {
          return () => {
            required = true
            return rule
          }
        }
        return () => rule
      },
    }
  )
  try {
    field.validation(rule)
  } catch {
    return false
  }
  return required
}

describe('SPEC 24 — schema additions', () => {
  it('registers the reusable evidence source and claim object types', () => {
    const names = schemaTypes.map((type: any) => type.name)
    expect(names).toEqual(
      expect.arrayContaining(['evidenceSource', 'careBasisEntry', 'careConfidenceEntry', 'careDisagreement'])
    )
    expect(evidenceSource.name).toBe('evidenceSource')
    expect(careBasisEntry.name).toBe('careBasisEntry')
    expect(careConfidenceEntry.name).toBe('careConfidenceEntry')
  })

  it('adds optional coral evidence/difficulty fields without removing legacy fields', () => {
    const fields = fieldsOf(coral)
    for (const name of [
      'reefSafetyMeaning',
      'careBasis',
      'careConfidence',
      'evidenceSources',
      'lastReviewedAt',
      'reviewStatus',
      'reviewedBy',
      'suitabilityConditions',
      'notRecommendedFor',
      'growthRisk',
      'growthRiskNote',
      'parBasis',
      'difficultyContext',
      'difficultyConfidence',
    ]) {
      expect(fields[name], name).toBeTruthy()
      expect(isRequired(fields[name]), `${name} optional`).toBe(false)
    }
    expect(fields.reefCompatibility.type).toBe('boolean')
    expect(fields.parMin.type).toBe('number')
    expect(listValues(fields.growthRisk)).toEqual(['LOW', 'MODERATE', 'HIGH', 'UNKNOWN'])
    expect(listValues(fields.reviewStatus)).toEqual(['UNREVIEWED', 'IN_REVIEW', 'REVIEWED', 'NEEDS_REVIEW'])
  })

  it('adds optional problem taxonomy/triage fields and keeps legacy categories', () => {
    const fields = fieldsOf(problem)
    for (const name of [
      'tags',
      'affectedTypes',
      'severity',
      'timeSensitivity',
      'whenToSeekHelp',
      'claimConfidence',
      'evidenceSources',
      'lastReviewedAt',
      'reviewStatus',
      'reviewedBy',
    ]) {
      expect(fields[name], name).toBeTruthy()
      expect(isRequired(fields[name]), `${name} optional`).toBe(false)
    }
    const categories = listValues(fields.category)
    for (const category of [
      'fish', 'algae', 'water_quality', 'equipment', 'plant', 'coral', 'pest', 'invertebrate', 'other', 'water', 'plants',
    ]) {
      expect(categories, category).toContain(category)
    }
    expect(listValues(fields.severity)).toEqual(['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'])
    expect(listValues(fields.timeSensitivity)).toEqual(['MONITOR', 'ACT_SOON', 'ACT_NOW'])
  })

  it('adds optional difficulty context to species without changing the enum', () => {
    const fields = fieldsOf(species)
    for (const name of ['difficultyContext', 'notRecommendedFor', 'difficultyConfidence']) {
      expect(fields[name], name).toBeTruthy()
      expect(isRequired(fields[name]), `${name} optional`).toBe(false)
    }
    expect(listValues(fields.difficulty)).toEqual(['Beginner', 'Intermediate', 'Advanced', 'Expert'])
  })

  it('requires absolute URLs and an access date on evidence sources', () => {
    const fields = fieldsOf(evidenceSource)
    expect(fields.url.type).toBe('url')
    expect(isRequired(fields.url)).toBe(true)
    expect(isRequired(fields.accessedAt)).toBe(true)
    expect(isRequired(fields.sourceId)).toBe(true)
    expect(listValues(fields.sourceType)).toEqual([
      'PEER_REVIEWED',
      'AUTHORITATIVE_INSTITUTION',
      'SPECIALIST_REFERENCE',
      'MANUFACTURER',
      'ENCYCLOPEDIA',
      'HOBBYIST',
    ])
  })

  it('rejects HIGH confidence without source IDs in the claim validator', () => {
    const confidence = fieldsOf(careConfidenceEntry).confidence
    const rule: any = {}
    rule.required = () => rule
    rule.custom = (fn: any) => {
      expect(fn('HIGH', { parent: { sourceIds: [] } })).toBe('HIGH confidence requires at least one source ID')
      expect(fn('HIGH', { parent: { sourceIds: ['S1'] } })).toBe(true)
      return rule
    }
    const result = confidence.validation(rule)
    expect(result).toBeTruthy()
  })
})
