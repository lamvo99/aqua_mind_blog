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

const batchB = readCsv(path.join(P, 'SPEC29_Batch_B_22_Claim_Adjudication_Proposal.csv'))
const register = readCsv(path.join(P, 'spec29-batch-b-adjudication-proposal-register.csv'))
const comparison = readCsv(path.join(P, 'spec29-phase7.1-dual-ai-comparison.csv'))
const phase6 = readCsv(path.join(P, 'spec29-phase6-adjudication-register.csv'))
const phase7 = readCsv(path.join(P, 'spec29-phase7-ai-review-register.csv'))
const phase61 = readCsv(path.join(P, 'spec29-phase6.1-reviewer-requirements.csv'))
const batchA = readCsv(path.join(P, 'SPEC29_Phase8A_BatchA_Adjudication_Proposal.csv'))

const compById = new Map(comparison.map((r) => [r.claim_id, r]))
const p6ById = new Map(phase6.map((r) => [r.claim_id, r]))
const p61ById = new Map(phase61.map((r) => [r.claim_id, r]))
const batchAIds = new Set(batchA.map((r) => r.claim_id))
const totalIds = new Set(comparison.map((r) => r.claim_id))
const batchBIds = new Set(batchB.map((r) => r.claim_id))
const remaining = new Set([...totalIds].filter((id) => !batchAIds.has(id) && !batchBIds.has(id)))
const count = (predicate: (r: Record<string, string>) => boolean) => comparison.filter(predicate).length
const inSet = (set: Set<string>, universe: Set<string>) => [...universe].filter((id) => set.has(id)).length

describe('SPEC29 Batch B proposal import', () => {
  it('contains 22 unique claims matching the canonical comparison exactly', () => {
    expect(batchB).toHaveLength(22)
    expect(batchBIds.size).toBe(22)
    for (const r of batchB) {
      const c = compById.get(r.claim_id)
      expect(c, r.claim_id).toBeTruthy()
      expect(r.record_slug).toBe(c!.record_slug)
      expect(r.claim_key).toBe(c!.claim_key)
      expect(r.chatgpt_disposition).toBe(c!.chatgpt_review_disposition)
      expect(r.deepseek_disposition).toBe(c!.deepseek_review_disposition)
      expect(r.phase6_priority_bucket).toBe(c!.phase6_priority_bucket)
      expect(r.source_text_independently_verified).toBe('NO')
      expect(r.production_write_authorized).toBe('NO')
    }
  })

  it('does not overlap Batch A and has the expected 20/2 split', () => {
    expect([...batchBIds].filter((id) => batchAIds.has(id))).toEqual([])
    expect(batchB.filter((r) => r.proposed_editorial_status === 'ACCEPT_WITH_QUALIFICATION')).toHaveLength(20)
    expect(batchB.filter((r) => r.proposed_editorial_status === 'DEFER')).toHaveLength(2)
  })

  it('keeps the 2 DEFER claims specialist-held', () => {
    for (const r of batchB.filter((x) => x.proposed_editorial_status === 'DEFER')) {
      const p6 = p6ById.get(r.claim_id)
      const p61 = p61ById.get(r.claim_id)
      expect(p6?.decision_route, r.claim_id).toBe('SPECIALIST')
      expect(p6?.specialist_confirmation_required, r.claim_id).toBe('YES')
      expect(p61?.validated_primary_specialist_type, r.claim_id).not.toBe('EDITORIAL')
    }
    expect(new Set(batchB.filter((x) => x.proposed_editorial_status === 'DEFER').map((x) => x.claim_id))).toEqual(
      new Set(['problem:dinoflagellates:identity', 'problem:velvet-disease-oodinium:symptoms']),
    )
  })

  it('preserves statuses and rationales verbatim and keeps decisions PENDING', () => {
    expect(register).toHaveLength(22)
    for (const [i, source] of batchB.entries()) {
      const row = register[i]
      expect(row.claim_id).toBe(source.claim_id)
      expect(row.proposed_editorial_status).toBe(source.proposed_editorial_status)
      expect(row.proposed_rationale).toBe(source.proposed_rationale)
      expect(row.required_next_action).toBe(source.required_next_action)
      expect(row.validation_status).toBe('VALID')
      expect(row.final_aquamind_editorial_status).toBe('PENDING')
      expect(row.production_write_authorized).toBe('NO')
      expect(row.source_text_independently_verified).toBe('NO')
    }
  })

  it('reconciles the batch, agreement and specialist partitions', () => {
    const agreements = new Set(comparison.filter((r) => r.disposition_agreement === 'AGREEMENT').map((r) => r.claim_id))
    const disagreements = new Set(comparison.filter((r) => r.disposition_agreement === 'DISAGREEMENT').map((r) => r.claim_id))
    const specialists = new Set(phase6.filter((r) => r.decision_route === 'SPECIALIST').map((r) => r.claim_id))
    const editorial = new Set(phase6.filter((r) => r.decision_route === 'EDITORIAL').map((r) => r.claim_id))

    expect(totalIds.size).toBe(98)
    expect(batchAIds.size).toBe(12)
    expect(batchBIds.size).toBe(22)
    expect(remaining.size).toBe(64)
    expect(totalIds.size - batchAIds.size - batchBIds.size).toBe(64)

    expect(agreements.size).toBe(69)
    expect(inSet(agreements, batchAIds)).toBe(5)
    expect(inSet(agreements, batchBIds)).toBe(0)
    expect(inSet(agreements, remaining)).toBe(64)
    expect(5 + 0 + 64).toBe(69)

    expect(disagreements.size).toBe(29)
    expect(inSet(disagreements, batchAIds)).toBe(7)
    expect(inSet(disagreements, batchBIds)).toBe(22)
    expect(inSet(disagreements, remaining)).toBe(0)
    expect(7 + 22 + 0).toBe(29)

    expect(specialists.size).toBe(44)
    expect(inSet(specialists, batchAIds)).toBe(11)
    expect(inSet(specialists, batchBIds)).toBe(2)
    expect(inSet(specialists, remaining)).toBe(31)
    expect(11 + 2 + 31).toBe(44)

    expect(editorial.size).toBe(54)
    expect(inSet(editorial, batchAIds)).toBe(1)
    expect(inSet(editorial, batchBIds)).toBe(20)
    expect(inSet(editorial, remaining)).toBe(33)
    expect(1 + 20 + 33).toBe(54)

    expect(phase7.filter((r) => r.final_editorial_status === 'PENDING')).toHaveLength(98)
    expect(phase6.filter((r) => r.specialist_approval_status === 'NOT_APPROVED')).toHaveLength(44)
    expect(count((r) => r.comparison_status === 'RECONCILED')).toBe(98)
  })
})
