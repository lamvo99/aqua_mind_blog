import { describe, expect, it } from 'vitest'
import fs from 'node:fs'
import path from 'node:path'

const ROOT = path.resolve(__dirname, '..')
const P = path.join(ROOT, 'reports', 'SPEC29')

function parseCsv(text: string) {
  const rows: string[][] = []
  for (const line of text.trim().split(/\r?\n/)) {
    const out: string[] = []
    let cur = ''
    let q = false
    for (let i = 0; i < line.length; i++) {
      const ch = line[i]
      if (q) {
        if (ch === '"') {
          if (line[i + 1] === '"') { cur += '"'; i++ } else q = false
        } else cur += ch
      } else if (ch === '"') q = true
      else if (ch === ',') { out.push(cur); cur = '' }
      else cur += ch
    }
    out.push(cur)
    rows.push(out)
  }
  return rows
}
const readCsv = (file: string) => {
  const rows = parseCsv(fs.readFileSync(file, 'utf8'))
  const header = rows[0]
  return rows.slice(1).map((row) => Object.fromEntries(header.map((k, i) => [k, row[i]])))
}
const count = (rows: Record<string, string>[], key: string) =>
  rows.reduce<Record<string, number>>((a, r) => { a[r[key]] = (a[r[key]] || 0) + 1; return a }, {})

const impact = readCsv(path.join(P, 'spec29-phase8-production-impact-assessment.csv'))
const validation = JSON.parse(fs.readFileSync(path.join(P, 'spec29-phase8-production-impact-validation.json'), 'utf8'))
const final = readCsv(path.join(P, 'spec29-aquamind-editorial-decision-worksheet-v2-final.csv'))
const master = readCsv(path.join(P, 'spec29-master-adjudication-register.csv'))
const finalIds = new Set(final.filter((r) => r.decision_applied === 'YES').map((r) => r.claim_id))
const masterById = new Map(master.map((r) => [r.claim_id, r]))

describe('SPEC29 Phase 8 Production impact assessment', () => {
  it('assesses exactly the 54 editorial claims', () => {
    expect(impact).toHaveLength(54)
    expect(new Set(impact.map((r) => r.claim_id)).size).toBe(54)
    expect(new Set(impact.map((r) => r.claim_id))).toEqual(finalIds)
    expect(impact.every((r) => masterById.get(r.claim_id)?.specialist_route === 'EDITORIAL')).toBe(true)
  })

  it('records the impact classification counts', () => {
    expect(count(impact, 'impact_classification')).toEqual({
      ALREADY_MATCHES_APPROVED_TEXT: 4,
      PRODUCTION_UPDATE_REQUIRED: 23,
      NO_PUBLIC_TEXT_INTERNAL_METADATA_ONLY: 15,
      DEFER_NO_CHANGE: 2,
      MANUAL_REVIEW_REQUIRED: 10,
    })
  })

  it('has exact replacements for updates and no text for internal/defer/manual', () => {
    const updates = impact.filter((r) => r.impact_classification === 'PRODUCTION_UPDATE_REQUIRED')
    expect(updates).toHaveLength(23)
    expect(updates.every((r) => r.change_required === 'YES')).toBe(true)
    expect(updates.every((r) => r.proposed_replacement_text === r.approved_final_text && r.proposed_replacement_text !== '')).toBe(true)
    for (const cls of ['NO_PUBLIC_TEXT_INTERNAL_METADATA_ONLY', 'DEFER_NO_CHANGE', 'MANUAL_REVIEW_REQUIRED', 'ALREADY_MATCHES_APPROVED_TEXT']) {
      const rows = impact.filter((r) => r.impact_classification === cls)
      expect(rows.every((r) => r.proposed_replacement_text === ''), cls).toBe(true)
      expect(rows.every((r) => r.change_required === 'NO'), cls).toBe(true)
    }
  })

  it('keeps current Production values and no missing target', () => {
    expect(impact.every((r) => r.sanity_document_id && r.sanity_rev)).toBe(true)
    expect(impact.every((r) => r.current_production_value !== '')).toBe(true)
    expect(impact.filter((r) => r.impact_classification === 'MISSING_OR_UNRESOLVED_PRODUCTION_TARGET')).toHaveLength(0)
    expect(impact.every((r) => r.production_write_authorization === 'NO')).toBe(true)
    expect(impact.every((r) => r.source_text_independently_verified === 'NO')).toBe(true)
  })

  it('preserves Batch A and specialist safeguards', () => {
    expect(validation.batchA).toEqual({ totalClaims: 12, matchedFields: 12, mismatches: [] })
    const batchARows = impact.filter((r) => r.batch_a_overlap === 'YES')
    expect(batchARows).toHaveLength(1)
    expect(batchARows[0].claim_id).toBe('problem:pop-eye-exophthalmia:whatNotToDo')
    expect(batchARows[0].batch_a_match).toBe('YES')
    expect(batchARows[0].impact_classification).toBe('DEFER_NO_CHANGE')
    expect(impact.filter((r) => masterById.get(r.claim_id)?.specialist_route === 'SPECIALIST')).toHaveLength(0)
  })

  it('records validation and zero production writes', () => {
    expect(validation.valid).toBe(true)
    expect(validation.errors).toEqual([])
    expect(validation.status).toBe('PRODUCTION_IMPACT_ASSESSMENT_COMPLETED_PENDING_WRITE_AUTHORIZATION')
    expect(validation.counts).toMatchObject({
      claims: 54,
      alreadyMatches: 4,
      productionUpdates: 23,
      internalMetadataOnly: 15,
      deferNoChange: 2,
      manualReview: 10,
      missingTargets: 0,
      batchAFieldsMatched: 12,
      specialistClaimsExcluded: 44,
      productionWrites: 0,
    })
    expect(validation.productionSnapshot.documentCount).toBe(15)
  })
})
