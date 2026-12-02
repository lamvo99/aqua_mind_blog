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

const reco = readCsv(path.join(P, 'SPEC29_ChatGPT_Editorial_Adjudication_Recommendations_V2.csv'))
const recon = readCsv(path.join(P, 'spec29-chatgpt-editorial-adjudication-reconciliation-v2.csv'))
const v2w = readCsv(path.join(P, 'spec29-aquamind-editorial-decision-worksheet-v2.csv'))
const v2p = readCsv(path.join(P, 'spec29-editorial-54-decision-proposals-v2.csv'))
const official = readCsv(path.join(P, 'spec29-aquamind-editorial-decision-worksheet.csv'))
const c6 = readCsv(path.join(P, 'spec29-wording-correction-proposals.csv'))

const recoById = new Map(reco.map((r) => [r.claim_id, r]))
const reconById = new Map(recon.map((r) => [r.claim_id, r]))
const wById = new Map(v2w.map((r) => [r.claim_id, r]))
const pById = new Map(v2p.map((r) => [r.claim_id, r]))

describe('SPEC29 ChatGPT editorial adjudication import V2', () => {
  it('imports 54 unique editorial recommendations with no specialist leakage', () => {
    expect(reco).toHaveLength(54)
    expect(recoById.size).toBe(54)
    for (const r of reco) {
      expect(wById.has(r.claim_id), r.claim_id).toBe(true)
      expect(wById.get(r.claim_id)!.specialist_route).toBe('EDITORIAL')
      expect(r.record_slug).toBe(wById.get(r.claim_id)!.record_slug)
      expect(r.claim_key).toBe(wById.get(r.claim_id)!.claim_key)
      expect(r.proposal_status).toBe(pById.get(r.claim_id)!.proposal_status_not_final)
      expect(r.decision_state).toBe('CHATGPT_RECOMMENDATION_PENDING_AQUAMIND_FINAL_DECISION')
      expect(r.production_write_authorized).toBe('NO')
      expect(r.specialist_approval_status).toBe('NOT_REQUIRED')
    }
    expect(count(reco, 'chatgpt_adjudication_recommendation')).toEqual({
      ACCEPT: 4,
      ACCEPT_WITH_QUALIFICATION: 48,
      DEFER: 2,
    })
  })

  it('creates a 54-row reconciliation without copying recommendations into final fields', () => {
    expect(recon).toHaveLength(54)
    expect(reconById.size).toBe(54)
    for (const r of recon) {
      expect(r.final_decision).toBe('')
      expect(r.final_aquamind_decision).toBe('')
      expect(r.approved_final_text).toBe('')
      expect(r.required_qualification).toBe('')
      expect(r.final_approver).toBe('')
      expect(r.decision_date).toBe('')
      expect(r.production_write_authorization).toBe('NO')
      expect(r.final_aquamind_editorial_status).toBe('PENDING')
      expect(r.chatgpt_decision_state).toBe('CHATGPT_RECOMMENDATION_PENDING_AQUAMIND_FINAL_DECISION')
    }
  })

  it('preserves recommendation fields verbatim', () => {
    for (const r of recon) {
      const src = recoById.get(r.claim_id)!
      expect(r.chatgpt_claim_id).toBe(src.claim_id)
      expect(r.chatgpt_record_slug).toBe(src.record_slug)
      expect(r.chatgpt_claim_key).toBe(src.claim_key)
      expect(r.chatgpt_claim_text).toBe(src.claim_text)
      expect(r.chatgpt_proposal_status).toBe(src.proposal_status)
      expect(r.chatgpt_adjudication_recommendation).toBe(src.chatgpt_adjudication_recommendation)
      expect(r.chatgpt_approved_public_text).toBe(src.chatgpt_approved_public_text)
      expect(r.chatgpt_required_qualification).toBe(src.chatgpt_required_qualification)
      expect(r.chatgpt_adjudication_rationale).toBe(src.chatgpt_adjudication_rationale)
      expect(r.chatgpt_adjudication_basis).toBe(src.adjudication_basis)
      expect(r.chatgpt_production_write_authorized).toBe(src.production_write_authorized)
    }
  })

  it('reconciles category metadata differences explicitly', () => {
    expect(count(recon, 'reconciliation_status')).toEqual({
      RECONCILED: 39,
      RECONCILED_WITH_CATEGORY_METADATA_DIFFERENCE: 15,
    })
    for (const r of recon.filter((x) => x.reconciliation_status === 'RECONCILED_WITH_CATEGORY_METADATA_DIFFERENCE')) {
      expect(r.claim_key).toBe('category')
      expect(r.chatgpt_approved_public_text).toBe('')
      expect(r.reconciliation_mismatch_explanation).toContain('category field')
    }
  })

  it('keeps official decisions and specialist claims untouched', () => {
    expect(official).toHaveLength(98)
    expect(official.every((r) => r.final_aquamind_editorial_status === 'PENDING')).toBe(true)
    expect(official.filter((r) => r.specialist_route === 'SPECIALIST' && r.specialist_approval_status === 'NOT_APPROVED')).toHaveLength(44)
    expect(official.filter((r) => String(r.production_write_authorization).toUpperCase() === 'YES')).toHaveLength(0)
    expect(c6).toHaveLength(6)
    expect(c6.every((r) => r.correction_status === 'PENDING_AQUAMIND_APPROVAL')).toBe(true)
  })

  it('does not convert DEFER or AI agreement into approval', () => {
    const defer = recon.filter((r) => r.chatgpt_adjudication_recommendation === 'DEFER')
    expect(defer.map((r) => r.claim_id)).toEqual([
      'problem:pop-eye-exophthalmia:whatNotToDo',
      'problem:swim-bladder-disease:waterType',
    ])
    expect(defer.every((r) => r.final_aquamind_editorial_status === 'PENDING' && r.final_decision === '')).toBe(true)
  })
})
