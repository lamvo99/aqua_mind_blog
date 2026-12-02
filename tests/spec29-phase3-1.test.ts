import { describe, expect, it } from 'vitest'
import fs from 'node:fs'
import path from 'node:path'

const ROOT = path.resolve(__dirname, '..')
const REVIEW = path.join(ROOT, 'reports', 'SPEC29', 'specialist-review')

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

const claims = readCsv(path.join(REVIEW, 'claim-review-register.csv'))
const dims = readCsv(path.join(REVIEW, 'clinical-dimension-matrix.csv'))
const index = readCsv(path.join(REVIEW, 'record-review-index.csv'))

describe('SPEC29 Phase 3.1 consistency corrections', () => {
  it('retains 15 records, 98 claims and 120 dimension rows', () => {
    expect(index).toHaveLength(15)
    expect(claims).toHaveLength(98)
    expect(dims).toHaveLength(120)
    expect(new Set(claims.map((c) => c.claim_id)).size).toBe(98)
    expect(claims.reduce((a, c) => { a[c.current_status] = (a[c.current_status] || 0) + 1; return a }, {} as Record<string, number>)).toEqual({
      PARTIALLY_SUPPORTED: 55,
      NEEDS_EVIDENCE: 43,
    })
  })

  it('gives every NOT_APPLICABLE dimension an explicit rationale', () => {
    const notApplicable = dims.filter((d) => d.status === 'NOT_APPLICABLE')
    expect(notApplicable).toHaveLength(10)
    for (const row of notApplicable) {
      expect(row.applicability_rationale.length, `${row.record_slug}:${row.dimension}`).toBeGreaterThan(20)
    }
  })

  it('maps non-clinical algae/reef dimensions to the correct reviewers and states', () => {
    const get = (slug: string, dimension: string) => dims.find((d) => d.record_slug === slug && d.dimension === dimension)!
    for (const slug of ['black-beard-algae', 'brown-diatom-algae', 'staghorn-algae']) {
      expect(get(slug, 'differential_diagnosis').status).toBe('PARTIAL_REVIEW_REQUIRED')
      expect(get(slug, 'diagnostic_methods_limitations').status).toBe('PARTIAL_REVIEW_REQUIRED')
      expect(get(slug, 'treatment_evidence_quality').status).toBe('REQUIRES_SPECIALIST_INPUT')
      expect(get(slug, 'recovery_monitoring').status).toBe('PARTIAL_REVIEW_REQUIRED')
      expect(get(slug, 'water_type_applicability').status).toBe('PARTIAL_REVIEW_REQUIRED')
      expect(get(slug, 'immediate_safety_stabilization').status).toBe('NOT_APPLICABLE')
      expect(get(slug, 'medication_contraindications_species').status).toBe('NOT_APPLICABLE')
      expect(get(slug, 'escalation_veterinary_referral').status).toBe('NOT_APPLICABLE')
    }
    expect(get('dinoflagellates', 'medication_contraindications_species').status).toBe('NOT_APPLICABLE')
    expect(get('dinoflagellates', 'immediate_safety_stabilization').status).toBe('REQUIRES_SPECIALIST_INPUT')
    expect(get('dinoflagellates', 'escalation_veterinary_referral').status).toBe('REQUIRES_SPECIALIST_INPUT')
  })

  it('replaces stale S189/S190/S191 locators with precise passages', () => {
    const targets = claims.filter((c) => ['S189', 'S190', 'S191'].some((id) => (c.canonical_source_ids || '').includes(id)))
    expect(targets).toHaveLength(9)
    for (const claim of targets) {
      expect(claim.source_locator, claim.claim_id).not.toMatch(/no authoritative source/i)
      expect(claim.source_locator, claim.claim_id).toContain('[')
      expect(claim.evidence_limitations, claim.claim_id).not.toMatch(/no peer-reviewed or institutional source/i)
    }
  })

  it('keeps all decisions pending and all reviewer fields unsupplied', () => {
    expect(claims.every((c) => c.final_decision === 'PENDING')).toBe(true)
    expect(claims.every((c) => c.reviewer_notes === '')).toBe(true)
    expect(index.every((r) => r.reviewer_status === 'NOT_ASSIGNED')).toBe(true)
    expect(index.every((r) => r.approval_status === 'NOT_APPROVED')).toBe(true)
  })
})
