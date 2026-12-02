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

const final = readCsv(path.join(P, 'spec29-aquamind-editorial-decision-worksheet-v2-final.csv'))
const decisions = readCsv(path.join(P, 'spec29-aquamind-editorial-final-decisions-54.csv'))
const v2 = readCsv(path.join(P, 'spec29-aquamind-editorial-decision-worksheet-v2.csv'))
const approved = readCsv(path.join(P, 'spec29-aquamind-editorial-decision-worksheet-v2-APPROVED-54.csv'))
const validation = JSON.parse(fs.readFileSync(path.join(P, 'spec29-aquamind-editorial-decision-application-validation.json'), 'utf8'))

const DbyId = new Map(decisions.map((r) => [r.claim_id, r]))
const V2byId = new Map(v2.map((r) => [r.claim_id, r]))
const FbyId = new Map(final.map((r) => [r.claim_id, r]))
const AbyId = new Map(approved.map((r) => [r.claim_id, r]))

describe('SPEC29 AquaMind editorial decision application', () => {
  it('applies 54 decisions to the 98-row final worksheet', () => {
    expect(final).toHaveLength(98)
    expect(FbyId.size).toBe(98)
    expect(final.filter((r) => r.decision_applied === 'YES')).toHaveLength(54)
    expect(final.filter((r) => r.decision_applied === 'NO')).toHaveLength(44)
    expect(count(final.filter((r) => r.decision_applied === 'YES'), 'final_decision')).toEqual({
      ACCEPT: 4,
      ACCEPT_WITH_QUALIFICATION: 48,
      DEFER: 2,
    })
  })

  it('applies approved values exactly', () => {
    for (const d of decisions) {
      const f = FbyId.get(d.claim_id)!
      expect(f, d.claim_id).toBeTruthy()
      expect(f.final_decision).toBe(d.final_decision)
      expect(f.approved_final_text).toBe(d.approved_final_text)
      expect(f.required_qualification).toBe(d.required_qualification)
      expect(f.editorial_rationale).toBe(d.editorial_rationale)
      expect(f.final_aquamind_editorial_status).toBe(d.final_aquamind_editorial_status)
      expect(f.final_approver).toBe(d.final_approver)
      expect(f.decision_date).toBe(d.decision_date)
      expect(f.source_text_independently_verified).toBe('NO')
      expect(f.production_write_authorization).toBe('NO')
      expect(f.decision_source).toBe('spec29-aquamind-editorial-final-decisions-54.csv')
    }
  })

  it('keeps category and DEFER public text blank', () => {
    const categories = final.filter((r) => r.claim_key === 'category')
    expect(categories).toHaveLength(15)
    expect(categories.every((r) => r.approved_final_text === '')).toBe(true)
    const defers = final.filter((r) => r.final_decision === 'DEFER')
    expect(defers.map((r) => r.claim_id)).toEqual([
      'problem:pop-eye-exophthalmia:whatNotToDo',
      'problem:swim-bladder-disease:waterType',
    ])
    expect(defers.every((r) => r.approved_final_text === '')).toBe(true)
  })

  it('keeps all 44 specialist rows pending and untouched', () => {
    const specialists = final.filter((r) => r.specialist_route === 'SPECIALIST')
    expect(specialists).toHaveLength(44)
    expect(specialists.every((r) => r.final_decision === '')).toBe(true)
    expect(specialists.every((r) => r.approved_final_text === '')).toBe(true)
    expect(specialists.every((r) => r.required_qualification === '')).toBe(true)
    expect(specialists.every((r) => r.editorial_rationale === '')).toBe(true)
    expect(specialists.every((r) => r.final_aquamind_editorial_status === 'PENDING')).toBe(true)
    expect(specialists.every((r) => r.specialist_approval_status === 'NOT_APPROVED')).toBe(true)
    expect(specialists.every((r) => r.decision_applied === 'NO')).toBe(true)
    expect(specialists.every((r) => r.production_write_authorization === 'NO')).toBe(true)
    for (const s of specialists) {
      const original = V2byId.get(s.claim_id)!
      expect(s.final_aquamind_editorial_status).toBe(original.final_aquamind_editorial_status)
      expect(s.specialist_approval_status).toBe(original.specialist_approval_status)
      expect(s.final_decision).toBe(original.final_decision)
      expect(s.approved_final_text).toBe(original.approved_final_text)
    }
  })

  it('keeps official V2 and approved worksheet consistent', () => {
    expect(v2).toHaveLength(98)
    expect(v2.every((r) => r.final_aquamind_editorial_status === 'PENDING')).toBe(true)
    expect(approved).toHaveLength(98)
    for (const d of decisions) {
      const a = AbyId.get(d.claim_id)!
      expect(a.final_decision).toBe(d.final_decision)
      expect(a.approved_final_text).toBe(d.approved_final_text)
      expect(a.final_aquamind_editorial_status).toBe(d.final_aquamind_editorial_status)
    }
  })

  it('records validation and zero authorizations', () => {
    expect(validation.valid).toBe(true)
    expect(validation.errors).toEqual([])
    expect(validation.counts).toMatchObject({
      worksheetRows: 98,
      uniqueClaimIds: 98,
      editorialClaims: 54,
      specialistClaims: 44,
      decisionsApplied: 54,
      accept: 4,
      acceptWithQualification: 48,
      defer: 2,
      categoryPublicTextBlank: 15,
      deferPublicTextBlank: 2,
      specialistPending: 44,
      specialistNotApproved: 44,
      productionAuthorized: 0,
      sourceVerifiedNo: 98,
    })
    expect(validation.status).toBe('AQUAMIND_EDITORIAL_DECISIONS_APPLIED_PENDING_PRODUCTION_REVIEW')
  })
})
