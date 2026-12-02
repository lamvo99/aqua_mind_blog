import { describe, expect, it } from 'vitest'
import fs from 'node:fs'
import path from 'node:path'

const ROOT = path.resolve(__dirname, '..')
const P5 = path.join(ROOT, 'reports', 'SPEC29')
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

const chatgpt = readCsv(path.join(P5, 'ChatGPT_Review_SPEC29_Phase7_CORRECTED.csv'))
const previousChatgpt = readCsv(path.join(P5, 'spec29-phase7-chatgpt-review-results.csv'))
const comparison = readCsv(path.join(P5, 'spec29-phase7.1-dual-ai-comparison.csv'))
const queue = readCsv(path.join(P5, 'spec29-phase7.1-adjudication-queue.csv'))
const corrections = readCsv(path.join(P5, 'spec29-phase7.1-dossier-metadata-corrections.csv'))
const phase7 = readCsv(path.join(P5, 'spec29-phase7-ai-review-register.csv'))
const phase6 = readCsv(path.join(P5, 'spec29-phase6-adjudication-register.csv'))
const index = readCsv(path.join(P5, 'specialist-review/record-review-index.csv'))
const dispositions = readCsv(path.join(DIR, 'record-dispositions.csv'))
const primaryBySlug = new Map(dispositions.map((r) => [r.slug, r.primaryDisposition]))
const recordIdBySlug = new Map(index.map((r) => [r.record_slug, r.record_id]))
const p7Ids = new Set(phase7.map((r) => r.claim_id))
const previousById = new Map(previousChatgpt.map((r) => [r.claim_id, r]))

const REQUIRED_FIELDS = [
  'evidence_assessment',
  'supported_portions',
  'unsupported_portions',
  'source_and_locator_validation',
  'species_and_context_limitations',
  'safety_risk',
  'required_qualification_or_revision',
  'reasoning',
  'confidence',
]

const NONE_IDS = [
  'problem:brown-diatom-algae:whatToCheck',
  'problem:brown-diatom-algae:whatNotToDo',
  'problem:dinoflagellates:waterType',
  'problem:dinoflagellates:whatToCheck',
  'problem:dinoflagellates:whatNotToDo',
  'problem:dropsy:whatNotToDo',
  'problem:staghorn-algae:whatToCheck',
  'problem:staghorn-algae:whatNotToDo',
  'problem:temperature-shock:symptoms',
  'problem:temperature-shock:whatNotToDo',
]

const SAFETY_DIFFERENCES = [
  'problem:brown-diatom-algae:whatNotToDo',
  'problem:columnaris-cotton-mouth:whatToCheck',
  'problem:dinoflagellates:symptoms',
  'problem:pop-eye-exophthalmia:whatNotToDo',
  'problem:staghorn-algae:whatNotToDo',
]

const P1_DISAGREEMENTS = [
  'problem:anchor-worm-lernaea:whatNotToDo',
  'problem:black-beard-algae:whatToCheck',
  'problem:black-beard-algae:whatNotToDo',
  'problem:columnaris-cotton-mouth:whatNotToDo',
  'problem:dropsy:whatNotToDo',
  'problem:fin-rot:whatNotToDo',
  'problem:pop-eye-exophthalmia:whatToCheck',
]

const countBy = (rows: Record<string, string>[], key: string) =>
  rows.reduce<Record<string, number>>((a, r) => {
    a[r[key]] = (a[r[key]] || 0) + 1
    return a
  }, {})

describe('SPEC29 Phase 7.1 corrected dual-AI reconciliation', () => {
  it('validates 98 corrected ChatGPT rows against all 98 Phase 7 claim IDs', () => {
    expect(chatgpt).toHaveLength(98)
    expect(new Set(chatgpt.map((r) => r.claim_id)).size).toBe(98)
    for (const r of chatgpt) expect(p7Ids.has(r.claim_id), r.claim_id).toBe(true)
    expect(chatgpt.every((r) => r.chatgpt_review_status === 'COMPLETED_LIMITED_SOURCE_PACKET')).toBe(true)
    expect(chatgpt.every((r) => r.source_text_independently_verified === 'NO')).toBe(true)
    expect(chatgpt.every((r) => r.final_approval === 'NOT_APPROVED')).toBe(true)
  })

  it('has no empty required fields and 10 explicit NONE supported portions', () => {
    for (const r of chatgpt) {
      for (const field of REQUIRED_FIELDS) {
        expect(String(r[field] || '').trim(), `${r.claim_id}.${field}`).not.toBe('')
      }
    }
    const noneRows = chatgpt.filter((r) => /^NONE\b/i.test(String(r.supported_portions).trim()))
    expect(noneRows).toHaveLength(10)
    expect(new Set(noneRows.map((r) => r.claim_id))).toEqual(new Set(NONE_IDS))
  })

  it('did not change any reviewer disposition from the previous ChatGPT file', () => {
    expect(previousChatgpt).toHaveLength(98)
    for (const r of chatgpt) {
      expect(previousById.get(r.claim_id)?.reviewer_disposition, r.claim_id).toBe(r.reviewer_disposition)
    }
    expect(countBy(chatgpt, 'reviewer_disposition')).toEqual({
      SUPPORTED: 13,
      PARTIALLY_SUPPORTED: 50,
      CONFLICTING_EVIDENCE: 1,
      INSUFFICIENT_EVIDENCE: 24,
      UNSUPPORTED: 1,
      SPECIALIST_CONFIRMATION_REQUIRED: 9,
    })
  })

  it('reconciles all 98 claims with 69 agreements and 29 disagreements', () => {
    expect(comparison).toHaveLength(98)
    expect(new Set(comparison.map((r) => r.claim_id)).size).toBe(98)
    for (const r of comparison) expect(p7Ids.has(r.claim_id), r.claim_id).toBe(true)
    expect(comparison.every((r) => r.comparison_status === 'RECONCILED')).toBe(true)
    expect(countBy(comparison, 'disposition_agreement')).toEqual({
      AGREEMENT: 69,
      DISAGREEMENT: 29,
    })
    expect(countBy(comparison, 'overall_comparison')).toEqual({
      PARTIAL_AGREEMENT: 64,
      DISAGREEMENT: 34,
    })
  })

  it('records the disposition cross-tabulation exactly', () => {
    const cross = countBy(comparison, 'chatgpt_review_disposition')
    expect(cross).toEqual({
      SUPPORTED: 13,
      PARTIALLY_SUPPORTED: 50,
      CONFLICTING_EVIDENCE: 1,
      INSUFFICIENT_EVIDENCE: 24,
      UNSUPPORTED: 1,
      SPECIALIST_CONFIRMATION_REQUIRED: 9,
    })
    const pairs = comparison.reduce<Record<string, number>>((a, r) => {
      const k = `${r.chatgpt_review_disposition} -> ${r.deepseek_review_disposition}`
      a[k] = (a[k] || 0) + 1
      return a
    }, {})
    expect(pairs).toEqual({
      'SUPPORTED -> SUPPORTED': 7,
      'SUPPORTED -> PARTIALLY_SUPPORTED': 6,
      'PARTIALLY_SUPPORTED -> PARTIALLY_SUPPORTED': 28,
      'PARTIALLY_SUPPORTED -> SUPPORTED': 16,
      'PARTIALLY_SUPPORTED -> SPECIALIST_CONFIRMATION_REQUIRED': 6,
      'INSUFFICIENT_EVIDENCE -> INSUFFICIENT_EVIDENCE': 23,
      'INSUFFICIENT_EVIDENCE -> SPECIALIST_CONFIRMATION_REQUIRED': 1,
      'CONFLICTING_EVIDENCE -> CONFLICTING_EVIDENCE': 1,
      'UNSUPPORTED -> UNSUPPORTED': 1,
      'SPECIALIST_CONFIRMATION_REQUIRED -> SPECIALIST_CONFIRMATION_REQUIRED': 9,
    })
  })

  it('records field-level comparison counts and the source limitation', () => {
    expect(countBy(comparison, 'evidence_assessment_agreement')).toEqual({
      DISAGREEMENT: 69,
      PARTIAL_AGREEMENT: 29,
    })
    expect(countBy(comparison, 'supported_portion_agreement')).toEqual({ AGREEMENT: 98 })
    expect(countBy(comparison, 'unsupported_portion_agreement')).toEqual({ AGREEMENT: 98 })
    expect(countBy(comparison, 'source_verification_agreement')).toEqual({
      PARTIAL_AGREEMENT: 74,
      AGREEMENT: 24,
    })
    expect(countBy(comparison, 'species_context_agreement')).toEqual({
      AGREEMENT: 83,
      PARTIAL_AGREEMENT: 15,
    })
    expect(countBy(comparison, 'safety_agreement')).toEqual({
      AGREEMENT: 93,
      DISAGREEMENT: 5,
    })
    expect(countBy(comparison, 'confidence_agreement')).toEqual({
      AGREEMENT: 40,
      PARTIAL_AGREEMENT: 58,
    })
    expect(countBy(comparison, 'revision_agreement')).toEqual({
      AGREEMENT: 32,
      PARTIAL_AGREEMENT: 42,
      DISAGREEMENT: 24,
    })
    expect(comparison.every((r) => r.chatgpt_source_text_independently_verified === 'NO')).toBe(true)
    expect(new Set(comparison.map((r) => r.chatgpt_source_verification_limitation)).size).toBe(1)
  })

  it('lists the exact 5 safety differences and 7 P1 disagreements', () => {
    const safety = comparison.filter((r) => r.safety_agreement === 'DISAGREEMENT').map((r) => r.claim_id)
    expect(new Set(safety)).toEqual(new Set(SAFETY_DIFFERENCES))
    const p1 = comparison
      .filter((r) => r.overall_comparison === 'DISAGREEMENT' && r.phase6_priority_bucket.startsWith('P1'))
      .map((r) => r.claim_id)
    expect(new Set(p1)).toEqual(new Set(P1_DISAGREEMENTS))
  })

  it('keeps all 98 queue rows ready for adjudication with PENDING decisions', () => {
    expect(queue).toHaveLength(98)
    expect(new Set(queue.map((r) => r.claim_id)).size).toBe(98)
    expect(queue.every((r) => r.queue_status === 'READY_FOR_AQUAMIND_ADJUDICATION')).toBe(true)
    expect(queue.every((r) => r.final_editorial_status === 'PENDING')).toBe(true)
    expect(queue.every((r) => r.final_editorial_rationale === '')).toBe(true)
    expect(queue.every((r) => r.deepseek_reasoning !== '' && r.chatgpt_reasoning !== '')).toBe(true)
    expect(countBy(queue, 'high_priority')).toEqual({ YES: 44, NO: 54 })
    expect(countBy(queue, 'high_risk_category')).toEqual({
      SPECIALIST_CONFIRMATION: 16,
      MEDICATION_OR_CHEMICAL: 11,
      VETERINARY_DIAGNOSIS_OR_SYMPTOM: 9,
      SPECIES_TAXONOMY_OR_ALGAE_REEF: 6,
      CONFLICTING_EVIDENCE_OR_UNSUPPORTED: 2,
      EDITORIAL_STANDARD: 54,
    })
  })

  it('preserves DeepSeek baseline, route counts, flags and record holds', () => {
    expect(countBy(comparison, 'deepseek_review_disposition')).toEqual({
      SUPPORTED: 23,
      PARTIALLY_SUPPORTED: 34,
      CONFLICTING_EVIDENCE: 1,
      INSUFFICIENT_EVIDENCE: 23,
      UNSUPPORTED: 1,
      SPECIALIST_CONFIRMATION_REQUIRED: 16,
    })
    expect(phase6.filter((r) => r.decision_route === 'EDITORIAL')).toHaveLength(54)
    expect(phase6.filter((r) => r.decision_route === 'SPECIALIST')).toHaveLength(44)
    expect(phase6.filter((r) => r.specialist_confirmation_required === 'YES')).toHaveLength(44)
    for (const slug of new Set(comparison.map((r) => r.record_slug))) {
      expect(primaryBySlug.get(slug), slug).toBe('NEEDS_SPECIALIST_REVIEW')
    }
  })

  it('corrects all 98 Record IDs in new dossiers only', () => {
    expect(corrections).toHaveLength(98)
    expect(corrections.every((r) => r.previous_record_id === 'undefined')).toBe(true)
    expect(corrections.every((r) => r.corrected_record_id === recordIdBySlug.get(r.record_slug))).toBe(true)
    const dir = path.join(P5, 'spec29-phase7.1-corrected-dossiers')
    const files = fs.readdirSync(dir).filter((f) => f.endsWith('.md') && f !== 'README.md')
    expect(files).toHaveLength(98)
    for (const f of files) {
      const text = fs.readFileSync(path.join(dir, f), 'utf8')
      expect(text).not.toContain('Record ID:** `undefined`')
    }
    expect(fs.existsSync(path.join(P5, 'spec29-phase7.1-dual-ai-comparison-report.md'))).toBe(true)
    expect(fs.existsSync(path.join(P5, 'spec29-phase7.1-handoff.md'))).toBe(true)
  })
})
