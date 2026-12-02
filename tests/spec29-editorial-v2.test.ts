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

const v2 = readCsv(path.join(P, 'spec29-editorial-54-decision-proposals-v2.csv'))
const v2w = readCsv(path.join(P, 'spec29-aquamind-editorial-decision-worksheet-v2.csv'))
const v1 = readCsv(path.join(P, 'spec29-editorial-54-decision-proposals.csv'))
const v1w = readCsv(path.join(P, 'spec29-aquamind-editorial-decision-worksheet-with-54-drafts.csv'))
const master = readCsv(path.join(P, 'spec29-master-adjudication-register.csv'))
const canonicalCorrections = readCsv(path.join(P, 'spec29-wording-correction-proposals.csv'))
const validation = JSON.parse(fs.readFileSync(path.join(P, 'spec29-editorial-v2-validation.json'), 'utf8'))
const masterById = new Map(master.map((r) => [r.claim_id, r]))
const v1ById = new Map(v1.map((r) => [r.claim_id, r]))
const v2ById = new Map(v2.map((r) => [r.claim_id, r]))

const CORRECTED = new Set([
  'problem:pop-eye-exophthalmia:whatNotToDo',
  'problem:swim-bladder-disease:waterType',
  'problem:staghorn-algae:identity',
  'problem:flukes-gill-skin-parasites:causes',
  'problem:pop-eye-exophthalmia:causes',
  'problem:temperature-shock:whatToCheck',
  'problem:flukes-gill-skin-parasites:waterType',
  'problem:pop-eye-exophthalmia:waterType',
])

describe('SPEC29 editorial Draft V2', () => {
  it('has 54 unique editorial claims and applied 8 corrections', () => {
    expect(v2).toHaveLength(54)
    expect(v2ById.size).toBe(54)
    for (const r of v2) {
      expect(masterById.get(r.claim_id)?.specialist_route, r.claim_id).toBe('EDITORIAL')
      expect(r.draft_version).toBe('V2')
      expect(r.source_text_independently_verified).toBe('NO')
      expect(r.final_aquamind_editorial_status).toBe('PENDING')
      expect(r.production_write_authorized).toBe('NO')
    }
    expect(v2.filter((r) => r.v2_correction_applied === 'YES')).toHaveLength(8)
    expect(new Set(v2.filter((r) => r.v2_correction_applied === 'YES').map((r) => r.claim_id))).toEqual(CORRECTED)
  })

  it('updates totals to 4 ACCEPT / 48 ACCEPT_WITH_QUALIFICATION / 2 DEFER', () => {
    expect(count(v1, 'proposal_status_not_final')).toEqual({
      ACCEPT: 4,
      ACCEPT_WITH_QUALIFICATION: 49,
      DEFER: 1,
    })
    expect(count(v2, 'proposal_status_not_final')).toEqual({
      ACCEPT: 4,
      ACCEPT_WITH_QUALIFICATION: 48,
      DEFER: 2,
    })
  })

  it('preserves V1 values and leaves the 46 other drafts unchanged', () => {
    for (const r of v2) {
      const old = v1ById.get(r.claim_id)!
      expect(r.v1_proposal_status_not_final).toBe(old.proposal_status_not_final)
      expect(r.v1_draft_replacement_text_en).toBe(old.draft_replacement_text_en)
      expect(r.v1_required_qualification_en).toBe(old.required_qualification_en)
      if (r.v2_correction_applied === 'NO') {
        expect(r.draft_replacement_text_en).toBe(old.draft_replacement_text_en)
        expect(r.proposal_status_not_final).toBe(old.proposal_status_not_final)
      }
    }
  })

  it('applies the three high-severity decisions exactly', () => {
    const eye = v2ById.get('problem:pop-eye-exophthalmia:whatNotToDo')!
    expect(eye.proposal_status_not_final).toBe('DEFER')
    expect(eye.draft_replacement_text_en).toBe('')
    expect(eye.required_qualification_en.toLowerCase()).not.toContain('penlight instruction is')
    expect(eye.required_qualification_en.toLowerCase()).toContain('penlight')
    expect(eye.required_qualification_en.toLowerCase()).toContain('conflict')

    const bladder = v2ById.get('problem:swim-bladder-disease:waterType')!
    expect(bladder.proposal_status_not_final).toBe('DEFER')
    expect(bladder.draft_final_decision_recommendation).toBe('DEFER')
    expect(bladder.draft_replacement_text_en).toBe('')
    expect(bladder.required_qualification_en.toLowerCase()).toContain('does not establish a water-type rule')
    expect(bladder.draft_replacement_text_en).not.toMatch(/freshwater|marine|both/i)

    const staghorn = v2ById.get('problem:staghorn-algae:identity')!
    expect(staghorn.draft_replacement_text_en).toContain('common descriptive label only')
    expect(staghorn.draft_replacement_text_en).toContain('taxonomic identity is not established')
    expect(staghorn.draft_replacement_text_en).not.toContain('attaches')
  })

  it('applies the five medium text corrections', () => {
    expect(v2ById.get('problem:flukes-gill-skin-parasites:causes')!.draft_replacement_text_en).toContain('can infest gills and skin')
    expect(v2ById.get('problem:pop-eye-exophthalmia:causes')!.draft_replacement_text_en).toContain('can cause exophthalmia')
    expect(v2ById.get('problem:temperature-shock:whatToCheck')!.draft_replacement_text_en).toContain('Check water temperature before and after changes')
    expect(v2ById.get('problem:flukes-gill-skin-parasites:waterType')!.draft_replacement_text_en).toContain('monogenean taxa exist')
    expect(v2ById.get('problem:pop-eye-exophthalmia:waterType')!.draft_replacement_text_en).toContain('Freshwater and marine contexts are represented')
  })

  it('keeps the V2 worksheet safe and PENDING', () => {
    expect(v2w).toHaveLength(98)
    expect(v2w.filter((r) => r.specialist_route === 'EDITORIAL')).toHaveLength(54)
    expect(v2w.filter((r) => r.specialist_route === 'SPECIALIST')).toHaveLength(44)
    expect(v2w.filter((r) => r.specialist_route === 'SPECIALIST' && r.draft_replacement_text_en !== '')).toHaveLength(0)
    expect(v2w.every((r) => r.final_decision === '')).toBe(true)
    expect(v2w.every((r) => r.approved_final_text === '')).toBe(true)
    expect(v2w.every((r) => r.final_aquamind_editorial_status === 'PENDING')).toBe(true)
    expect(v2w.filter((r) => String(r.production_write_authorization).toUpperCase() === 'YES')).toHaveLength(0)
    expect(v2w.filter((r) => r.specialist_route === 'EDITORIAL').every((r) => r.draft_version === 'V2')).toBe(true)
  })

  it('does not modify the six canonical wording corrections', () => {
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
      correctionsApplied: 8,
      worksheetRows: 98,
      editorialDrafts: 54,
      specialistBlankDrafts: 44,
      finalDecisionBlank: 98,
      finalPending: 98,
      productionAuthorized: 0,
      specialistApproved: 0,
    })
    expect(validation.status).toBe('EDITORIAL_DRAFT_V2_PREPARED_PENDING_AQUAMIND_DECISIONS')
    expect(sha256(path.join(P, 'spec29-editorial-54-decision-proposals-v2.csv'))).toBe(validation.outputHashes.proposalsV2)
    for (const [key, hash] of Object.entries(validation.inputHashes) as [string, string][]) {
      expect(hash, key).toMatch(/^[a-f0-9]{64}$/)
    }
  })
})
