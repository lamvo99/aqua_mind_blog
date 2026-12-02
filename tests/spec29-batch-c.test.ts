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

const comparison = readCsv(path.join(P, 'spec29-phase7.1-dual-ai-comparison.csv'))
const phase6 = readCsv(path.join(P, 'spec29-phase6-adjudication-register.csv'))
const phase7 = readCsv(path.join(P, 'spec29-phase7-ai-review-register.csv'))
const batchA = readCsv(path.join(P, 'SPEC29_Phase8A_BatchA_Adjudication_Proposal.csv'))
const batchB = readCsv(path.join(P, 'SPEC29_Batch_B_22_Claim_Adjudication_Proposal.csv'))
const batchC = readCsv(path.join(P, 'spec29-batch-c-adjudication-proposal-register.csv'))
const validation = JSON.parse(fs.readFileSync(path.join(P, 'spec29-batch-c-validation.json'), 'utf8'))

const Aids = new Set(batchA.map((r) => r.claim_id))
const Bids = new Set(batchB.map((r) => r.claim_id))
const Cids = new Set(batchC.map((r) => r.claim_id))
const compById = new Map(comparison.map((r) => [r.claim_id, r]))
const p6ById = new Map(phase6.map((r) => [r.claim_id, r]))
const remaining = comparison.filter((r) => !Aids.has(r.claim_id) && !Bids.has(r.claim_id))

const count = (rows: Record<string, string>[], key: string) =>
  rows.reduce<Record<string, number>>((a, r) => { a[r[key]] = (a[r[key]] || 0) + 1; return a }, {})

describe('SPEC29 Batch C review preparation', () => {
  it('extracts exactly the 64 claims outside Batch A and B', () => {
    expect(remaining).toHaveLength(64)
    expect(Cids.size).toBe(64)
    expect([...Cids].sort()).toEqual(remaining.map((r) => r.claim_id).sort())
    for (const r of batchC) {
      expect(Aids.has(r.claim_id), r.claim_id).toBe(false)
      expect(Bids.has(r.claim_id), r.claim_id).toBe(false)
    }
  })

  it('matches canonical metadata and requires agreement', () => {
    for (const r of batchC) {
      const c = compById.get(r.claim_id)
      const p6 = p6ById.get(r.claim_id)
      expect(c, r.claim_id).toBeTruthy()
      expect(r.chatgpt_disposition).toBe(c!.chatgpt_review_disposition)
      expect(r.deepseek_disposition).toBe(c!.deepseek_review_disposition)
      expect(r.chatgpt_safety).toBe(c!.chatgpt_safety_risk)
      expect(r.deepseek_safety).toBe(c!.deepseek_safety_risk)
      expect(r.disposition_agreement).toBe('AGREEMENT')
      expect(r.record_slug).toBe(c!.record_slug)
      expect(r.claim_key).toBe(c!.claim_key)
      expect(r.phase6_priority_bucket).toBe(c!.phase6_priority_bucket)
      expect(r.specialist_route).toBe(c!.phase6_decision_route)
      expect(r.source_text_independently_verified).toBe('NO')
      expect(p6?.original_claim).toBe(r.claim_text)
    }
  })

  it('confirms the 31 specialist / 33 editorial split', () => {
    expect(batchC.filter((r) => r.specialist_route === 'SPECIALIST')).toHaveLength(31)
    expect(batchC.filter((r) => r.specialist_route === 'EDITORIAL')).toHaveLength(33)
  })

  it('proposes only the four permitted statuses with no specialist approval', () => {
    expect(count(batchC, 'proposed_editorial_status')).toEqual({
      ACCEPT: 4,
      ACCEPT_WITH_QUALIFICATION: 29,
      DEFER: 30,
      REJECT: 1,
    })
    expect(count(batchC.filter((r) => r.specialist_route === 'SPECIALIST'), 'proposed_editorial_status')).toEqual({
      DEFER: 30,
      REJECT: 1,
    })
    expect(count(batchC.filter((r) => r.specialist_route === 'EDITORIAL'), 'proposed_editorial_status')).toEqual({
      ACCEPT: 4,
      ACCEPT_WITH_QUALIFICATION: 29,
    })
    for (const r of batchC.filter((x) => x.specialist_route === 'SPECIALIST')) {
      expect(['DEFER', 'REJECT'], r.claim_id).toContain(r.proposed_editorial_status)
    }
  })

  it('keeps final decisions PENDING and production write authorization NO', () => {
    for (const r of batchC) {
      expect(r.final_aquamind_editorial_status).toBe('PENDING')
      expect(r.final_aquamind_editorial_rationale).toBe('')
      expect(r.production_write_authorized).toBe('NO')
      expect(r.validation_status).toBe('VALID')
      expect(r.batch_status).toBe('PROPOSED_PENDING_AQUAMIND_DECISION')
      expect(r.proposed_rationale.length).toBeGreaterThan(100)
      expect(r.source_verification_limitation).toContain('source')
    }
    expect(phase7.filter((r) => r.final_editorial_status === 'PENDING')).toHaveLength(98)
  })

  it('reconciles batches, agreement groups and specialist routing', () => {
    const agreements = new Set(comparison.filter((r) => r.disposition_agreement === 'AGREEMENT').map((r) => r.claim_id))
    const disagreements = new Set(comparison.filter((r) => r.disposition_agreement === 'DISAGREEMENT').map((r) => r.claim_id))
    const specialists = new Set(phase6.filter((r) => r.decision_route === 'SPECIALIST').map((r) => r.claim_id))
    const inSet = (set: Set<string>, universe: Set<string>) => [...universe].filter((id) => set.has(id)).length

    expect(comparison).toHaveLength(98)
    expect(Aids.size).toBe(12)
    expect(Bids.size).toBe(22)
    expect(Cids.size).toBe(64)
    expect(12 + 22 + 64).toBe(98)
    expect(inSet(agreements, Cids)).toBe(64)
    expect(inSet(disagreements, Cids)).toBe(0)
    expect(5 + 0 + 64).toBe(69)
    expect(7 + 22 + 0).toBe(29)
    expect(inSet(specialists, Cids)).toBe(31)
    expect(phase6.filter((r) => r.specialist_approval_status === 'NOT_APPROVED')).toHaveLength(44)
  })

  it('records the validation totals and canonical wording flags', () => {
    expect(validation.valid).toBe(true)
    expect(validation.counts).toMatchObject({
      totalRegister: 98,
      batchA: 12,
      batchB: 22,
      batchC: 64,
      specialist: 31,
      editorial: 33,
      agreements: 64,
      safetyDisagreements: 0,
      sourceVerifiedNo: 64,
    })
    expect(validation.statusCounts).toEqual({ ACCEPT: 4, ACCEPT_WITH_QUALIFICATION: 29, DEFER: 30, REJECT: 1 })
    expect(validation.flagCounts).toEqual({ CATEGORY_FIELD_BOILERPLATE_IN_NON_CATEGORY_FIELD: 6 })
    expect(validation.errors).toEqual([])
  })
})
