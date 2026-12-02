import { describe, expect, it } from 'vitest'
import fs from 'node:fs'
import path from 'node:path'

const ROOT = path.resolve(__dirname, '..')
const P5 = path.join(ROOT, 'reports', 'SPEC29')
const REVIEW = path.join(P5, 'specialist-review')
const DIR = path.join(ROOT, 'reports', 'SPEC28_DATABASE_TRANSFORMATION')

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

const register = readCsv(path.join(P5, 'spec29-phase6-adjudication-register.csv'))
const research = readCsv(path.join(P5, 'spec29-phase5-claim-research-review.csv'))
const escalation = readCsv(path.join(P5, 'spec29-phase6-reviewer-escalation-list.csv'))
const dispositions = readCsv(path.join(DIR, 'record-dispositions.csv'))
const primaryBySlug = new Map(dispositions.map((r) => [r.slug, r.primaryDisposition]))
const reviewByClaim = new Map(research.map((r) => [r.claim_id, r]))

describe('SPEC29 Phase 6 adjudication register', () => {
  it('covers all 98 claims and 15 records exactly once', () => {
    expect(register).toHaveLength(98)
    expect(new Set(register.map((r) => r.claim_id)).size).toBe(98)
    expect(new Set(register.map((r) => r.record_slug)).size).toBe(15)
  })

  it('keeps every decision PENDING with no approvals or reviewers', () => {
    expect(register.every((r) => r.decision_status === 'PENDING')).toBe(true)
    expect(register.every((r) => r.approved_claim === 'NOT_APPROVED')).toBe(true)
    expect(register.every((r) => r.reviewer === 'NOT_ASSIGNED')).toBe(true)
    expect(register.every((r) => r.decision_date === 'NOT_SUPPLIED')).toBe(true)
    expect(register.every((r) => r.required_revision === 'PENDING_AQUAMIND_DECISION')).toBe(true)
    expect(register.every((r) => r.blocks_record_release === 'YES_PENDING_DECISION')).toBe(true)
  })

  it('preserves the Phase 5 research fields and 44 specialist flags', () => {
    for (const row of register) {
      const source = reviewByClaim.get(row.claim_id)!
      expect(row.original_claim).toBe(source.original_claim)
      expect(row.original_evidence_status).toBe(source.original_evidence_status)
      expect(row.research_disposition).toBe(source.research_disposition)
      expect(row.specialist_confirmation_required).toBe(source.specialist_confirmation_required)
      expect(row.supporting_source_ids).toBe(source.supporting_source_ids)
      expect(row.exact_source_locator).toBe(source.exact_source_locator)
    }
    expect(register.filter((r) => r.specialist_confirmation_required === 'YES')).toHaveLength(44)
    expect(register.filter((r) => r.specialist_confirmation_required === 'NO')).toHaveLength(54)
    expect(register.filter((r) => r.decision_route === 'SPECIALIST')).toHaveLength(44)
    expect(register.filter((r) => r.decision_route === 'EDITORIAL')).toHaveLength(54)
  })

  it('routes the 16 highest-priority claims and keeps record holds', () => {
    expect(register.filter((r) => r.priority_bucket === 'P1_SPECIALIST_CONFIRMATION_REQUIRED')).toHaveLength(16)
    expect(register.filter((r) => r.priority_bucket === 'P2_MEDICATION_OR_CHEMICAL')).toHaveLength(11)
    expect(register.filter((r) => r.priority_bucket === 'P3_CONFLICT_OR_UNSUPPORTED')).toHaveLength(2)
    expect(register.filter((r) => r.priority_bucket === 'P4_SYNDROME_OR_SIGN')).toHaveLength(9)
    expect(register.filter((r) => r.priority_bucket === 'P5_OTHER_SPECIALIST')).toHaveLength(6)
    expect(register.filter((r) => r.priority_bucket === 'P6_EDITORIAL')).toHaveLength(54)
    for (const slug of new Set(register.map((r) => r.record_slug))) {
      expect(primaryBySlug.get(slug), slug).toBe('NEEDS_SPECIALIST_REVIEW')
    }
  })

  it('has a 44-row escalation list and a 15-record summary', () => {
    expect(escalation).toHaveLength(44)
    expect(new Set(escalation.map((r) => r.claim_id)).size).toBe(44)
    expect(escalation.every((r) => r.current_decision_status === 'PENDING')).toBe(true)
    expect(escalation.every((r) => r.specialist_approval_status === 'NOT_APPROVED')).toBe(true)
    const summary = fs.readFileSync(path.join(P5, 'spec29-phase6-record-decision-summary.md'), 'utf8')
    for (const slug of new Set(register.map((r) => r.record_slug))) {
      expect(summary).toContain(`\`${slug}\``)
    }
  })

  it('does not change the original evidence statuses', () => {
    const original = readCsv(path.join(REVIEW, 'claim-review-register.csv'))
    const status = new Map(original.map((c) => [c.claim_id, c.current_status]))
    for (const row of register) expect(row.original_evidence_status).toBe(status.get(row.claim_id))
  })
})
