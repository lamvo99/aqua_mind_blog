import { describe, expect, it } from 'vitest'
import fs from 'node:fs'
import path from 'node:path'
import crypto from 'node:crypto'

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
const sha256 = (file: string) => crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex')
const count = (rows: Record<string, string>[], key: string) =>
  rows.reduce<Record<string, number>>((a, r) => { a[r[key]] = (a[r[key]] || 0) + 1; return a }, {})

const master = readCsv(path.join(P, 'spec29-master-adjudication-register.csv'))
const worksheet = readCsv(path.join(P, 'spec29-aquamind-editorial-decision-worksheet.csv'))
const corrections = readCsv(path.join(P, 'spec29-wording-correction-proposals.csv'))
const validation = JSON.parse(fs.readFileSync(path.join(P, 'spec29-final-adjudication-validation.json'), 'utf8'))
const comparison = readCsv(path.join(P, 'spec29-phase7.1-dual-ai-comparison.csv'))

const DEFECT_IDS = [
  'problem:brown-diatom-algae:whatToCheck',
  'problem:dinoflagellates:waterType',
  'problem:dinoflagellates:whatNotToDo',
  'problem:dinoflagellates:whatToCheck',
  'problem:staghorn-algae:whatToCheck',
  'problem:temperature-shock:symptoms',
]

describe('SPEC29 final adjudication preparation', () => {
  it('builds a 98-claim master register with disjoint batch assignment', () => {
    expect(master).toHaveLength(98)
    expect(new Set(master.map((r) => r.claim_id)).size).toBe(98)
    expect(count(master, 'batch')).toEqual({ A: 12, B: 22, C: 64 })
    expect(master.every((r) => ['A', 'B', 'C'].includes(r.batch))).toBe(true)
    expect(master.every((r) => comparison.some((c) => c.claim_id === r.claim_id))).toBe(true)
    expect(master.every((r) => r.claim_text.trim().length > 0)).toBe(true)
    expect(master.every((r) => r.evidence_synopsis_chatgpt.trim().length > 0)).toBe(true)
    expect(master.every((r) => r.evidence_synopsis_deepseek.trim().length > 0)).toBe(true)
  })

  it('preserves proposal totals, specialist routing and pending decisions', () => {
    expect(count(master, 'batch_proposal_status')).toEqual({
      ACCEPT: 4,
      ACCEPT_WITH_QUALIFICATION: 56,
      DEFER: 37,
      REJECT: 1,
    })
    expect(master.filter((r) => r.specialist_route === 'SPECIALIST')).toHaveLength(44)
    expect(master.filter((r) => r.specialist_route === 'EDITORIAL')).toHaveLength(54)
    expect(master.every((r) => r.final_aquamind_editorial_status === 'PENDING')).toBe(true)
    expect(master.every((r) => r.production_write_authorized === 'NO')).toBe(true)
    expect(master.every((r) => r.source_text_independently_verified === 'NO')).toBe(true)
  })

  it('does not fabricate specialist approval', () => {
    const specialist = master.filter((r) => r.specialist_route === 'SPECIALIST')
    expect(specialist.every((r) => r.specialist_approval_status === 'NOT_APPROVED')).toBe(true)
    expect(master.filter((r) => /^APPROVED$/i.test(r.specialist_approval_status))).toHaveLength(0)
  })

  it('provides a blank, separate editorial decision worksheet', () => {
    expect(worksheet).toHaveLength(98)
    expect(new Set(worksheet.map((r) => r.claim_id)).size).toBe(98)
    expect(worksheet.every((r) => r.final_decision === '')).toBe(true)
    expect(worksheet.every((r) => r.approved_final_text === '')).toBe(true)
    expect(worksheet.every((r) => r.required_qualification === '')).toBe(true)
    expect(worksheet.every((r) => r.editorial_rationale === '')).toBe(true)
    expect(worksheet.every((r) => r.specialist_approval_reference === '')).toBe(true)
    expect(worksheet.every((r) => r.final_approver === '')).toBe(true)
    expect(worksheet.every((r) => r.decision_date === '')).toBe(true)
    expect(worksheet.every((r) => r.production_write_authorization === '')).toBe(true)
    expect(worksheet.every((r) => r.proposal_status !== '')).toBe(true)
    expect(worksheet.every((r) => r.final_aquamind_editorial_status === 'PENDING')).toBe(true)
  })

  it('proposes exactly the six wording corrections without modifying sources', () => {
    expect(corrections).toHaveLength(6)
    expect(new Set(corrections.map((r) => r.claim_id))).toEqual(new Set(DEFECT_IDS))
    expect(corrections.every((r) => r.defect === 'CATEGORY_FIELD_BOILERPLATE_IN_NON_CATEGORY_FIELD')).toBe(true)
    expect(corrections.every((r) => r.correction_status === 'PENDING_AQUAMIND_APPROVAL')).toBe(true)
    expect(corrections.every((r) => r.canonical_file_modified === 'NO')).toBe(true)
    expect(corrections.every((r) => r.proposed_field_specific_revision.length > 80)).toBe(true)
    for (const r of corrections) {
      const c = comparison.find((x) => x.claim_id === r.claim_id)!
      expect(r.canonical_required_revision).toBe(c.chatgpt_required_revision)
      expect(r.canonical_required_revision).toContain('For category fields')
      expect(r.claim_key).not.toBe('category')
    }
  })

  it('records validation counts and leaves canonical hashes unchanged', () => {
    expect(validation.valid).toBe(true)
    expect(validation.errors).toEqual([])
    expect(validation.counts).toMatchObject({
      masterRows: 98,
      uniqueClaimIds: 98,
      batchA: 12,
      batchB: 22,
      batchC: 64,
      specialist: 44,
      editorial: 54,
      finalPending: 98,
      specialistApproved: 0,
      productionAuthorized: 0,
      sourceVerifiedNo: 98,
      wordingCorrections: 6,
      worksheetRows: 98,
    })
    expect(validation.status).toBe('FINAL_ADJUDICATION_PREPARED_PENDING_AQUAMIND_DECISIONS')
    for (const entry of Object.values(validation.inputHashesBefore) as string[]) {
      expect(entry).toMatch(/^[a-f0-9]{64}$/)
    }
    expect(validation.inputHashesBefore).toEqual(validation.inputHashesAfter)
  })
})
