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
const count = (rows: Record<string, string>[], key: string) =>
  rows.reduce<Record<string, number>>((a, r) => { a[r[key]] = (a[r[key]] || 0) + 1; return a }, {})
const sha256 = (file: string) => crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex')

const proposals = readCsv(path.join(P, 'spec29-editorial-54-decision-proposals.csv'))
const worksheet = readCsv(path.join(P, 'spec29-aquamind-editorial-decision-worksheet-with-54-drafts.csv'))
const master = readCsv(path.join(P, 'spec29-master-adjudication-register.csv'))
const canonicalWorksheet = readCsv(path.join(P, 'spec29-aquamind-editorial-decision-worksheet.csv'))
const canonicalCorrections = readCsv(path.join(P, 'spec29-wording-correction-proposals.csv'))
const corrections = readCsv(path.join(P, 'spec29-editorial-proposal-corrections.csv'))
const validation = JSON.parse(fs.readFileSync(path.join(P, 'spec29-editorial-proposal-validation.json'), 'utf8'))
const masterById = new Map(master.map((r) => [r.claim_id, r]))
const proposalById = new Map(proposals.map((r) => [r.claim_id, r]))

describe('SPEC29 editorial proposal quality review', () => {
  it('has 54 unique editorial proposals with no specialist leakage', () => {
    expect(proposals).toHaveLength(54)
    expect(proposalById.size).toBe(54)
    for (const p of proposals) {
      const m = masterById.get(p.claim_id)
      expect(m, p.claim_id).toBeTruthy()
      expect(m!.specialist_route).toBe('EDITORIAL')
      expect(p.proposal_status_not_final).toBe(m!.batch_proposal_status)
      expect(p.proposal_rationale).toBe(m!.batch_proposal_rationale)
      expect(p.source_text_independently_verified).toBe('NO')
      expect(p.final_aquamind_editorial_status).toBe('PENDING')
      expect(p.production_write_authorized).toBe('NO')
    }
    expect(count(proposals, 'proposal_status_not_final')).toEqual({
      ACCEPT: 4,
      ACCEPT_WITH_QUALIFICATION: 49,
      DEFER: 1,
    })
    expect(master.filter((r) => r.specialist_route === 'SPECIALIST').every((r) => r.specialist_approval_status === 'NOT_APPROVED')).toBe(true)
  })

  it('keeps the worksheet blank for final decisions and specialist drafts', () => {
    expect(worksheet).toHaveLength(98)
    expect(canonicalWorksheet).toHaveLength(98)
    expect(worksheet.filter((r) => r.specialist_route === 'EDITORIAL')).toHaveLength(54)
    expect(worksheet.filter((r) => r.specialist_route === 'SPECIALIST')).toHaveLength(44)
    expect(worksheet.filter((r) => r.specialist_route === 'EDITORIAL' && r.draft_replacement_text_en !== '')).toHaveLength(54)
    expect(worksheet.filter((r) => r.specialist_route === 'SPECIALIST' && r.draft_replacement_text_en !== '')).toHaveLength(0)
    expect(worksheet.every((r) => r.final_decision === '')).toBe(true)
    expect(worksheet.every((r) => r.approved_final_text === '')).toBe(true)
    expect(worksheet.every((r) => r.final_aquamind_editorial_status === 'PENDING')).toBe(true)
    expect(worksheet.filter((r) => String(r.production_write_authorization).toUpperCase() === 'YES')).toHaveLength(0)
    expect(worksheet.every((r) => r.proposal_status !== '')).toBe(true)
  })

  it('proposes eight draft corrections and leaves them pending', () => {
    expect(corrections).toHaveLength(8)
    expect(new Set(corrections.map((r) => r.claim_id))).toEqual(new Set([
      'problem:pop-eye-exophthalmia:whatNotToDo',
      'problem:swim-bladder-disease:waterType',
      'problem:staghorn-algae:identity',
      'problem:flukes-gill-skin-parasites:causes',
      'problem:pop-eye-exophthalmia:causes',
      'problem:temperature-shock:whatToCheck',
      'problem:flukes-gill-skin-parasites:waterType',
      'problem:pop-eye-exophthalmia:waterType',
    ]))
    expect(corrections.every((r) => r.correction_status === 'PENDING_AQUAMIND_APPROVAL')).toBe(true)
    expect(corrections.every((r) => r.canonical_file_modified === 'NO')).toBe(true)
    expect(corrections.every((r) => r.proposed_correction.length > 60)).toBe(true)
  })

  it('keeps the six canonical wording corrections pending and unapplied', () => {
    expect(canonicalCorrections).toHaveLength(6)
    expect(canonicalCorrections.every((r) => r.correction_status === 'PENDING_AQUAMIND_APPROVAL')).toBe(true)
    expect(canonicalCorrections.every((r) => r.canonical_file_modified === 'NO')).toBe(true)
    for (const r of canonicalCorrections) {
      expect(masterById.get(r.claim_id)?.required_revision).toContain('For category fields')
    }
  })

  it('records validation counts and unchanged input hashes', () => {
    expect(validation.valid).toBe(true)
    expect(validation.errors).toEqual([])
    expect(validation.counts).toMatchObject({
      proposalRows: 54,
      uniqueProposalIds: 54,
      editorialClaims: 54,
      specialistClaims: 44,
      worksheetRows: 98,
      editorialDrafts: 54,
      specialistBlankDrafts: 44,
      finalDecisionBlank: 98,
      finalPending: 98,
      productionAuthorized: 0,
      specialistApproved: 0,
      wordingCorrections: 6,
      draftCorrections: 8,
    })
    expect(validation.status).toBe('EDITORIAL_PROPOSALS_QUALITY_REVIEWED_PENDING_AQUAMIND_DECISIONS')
    for (const [key, hash] of Object.entries(validation.inputHashes) as [string, string][]) {
      expect(hash, key).toMatch(/^[a-f0-9]{64}$/)
    }
    expect(sha256(path.join(P, 'spec29-editorial-54-decision-proposals.csv'))).toBe(validation.inputHashes.proposals)
  })
})
