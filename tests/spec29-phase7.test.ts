import { describe, expect, it } from 'vitest'
import fs from 'node:fs'
import path from 'node:path'

const ROOT = path.resolve(__dirname, '..')
const P5 = path.join(ROOT, 'reports', 'SPEC29')
const DOSSIERS = path.join(P5, 'spec29-phase7-ai-review-dossiers')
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

const register = readCsv(path.join(P5, 'spec29-phase7-ai-review-register.csv'))
const results = readCsv(path.join(P5, 'spec29-phase7-deepseek-results.csv'))
const phase6 = readCsv(path.join(P5, 'spec29-phase6-adjudication-register.csv'))
const research = readCsv(path.join(P5, 'spec29-phase5-claim-research-review.csv'))
const dispositions = readCsv(path.join(DIR, 'record-dispositions.csv'))
const primaryBySlug = new Map(dispositions.map((r) => [r.slug, r.primaryDisposition]))
const p6ById = new Map(phase6.map((r) => [r.claim_id, r]))
const p5ById = new Map(research.map((r) => [r.claim_id, r]))

const REQUESTED_MODEL = 'opencode-go/deepseek-v4.1-flash'
const ALLOWED = new Set(['SUPPORTED','PARTIALLY_SUPPORTED','CONFLICTING_EVIDENCE','INSUFFICIENT_EVIDENCE','UNSUPPORTED','SPECIALIST_CONFIRMATION_REQUIRED'])
const CONFIDENCE = new Set(['HIGH','MEDIUM','LOW'])

describe('SPEC29 Phase 7 DeepSeek review', () => {
  it('covers 98 claims and 15 records exactly once', () => {
    expect(results).toHaveLength(98)
    expect(register).toHaveLength(98)
    expect(new Set(results.map((r) => r.claim_id)).size).toBe(98)
    expect(new Set(results.map((r) => r.record_slug)).size).toBe(15)
    expect(fs.readdirSync(DOSSIERS).filter((f) => f.endsWith('.md') && f !== 'README.md')).toHaveLength(98)
  })

  it('keeps ChatGPT, comparison and final editorial fields pending', () => {
    expect(register.every((r) => r.chatgpt_review_status === 'PENDING')).toBe(true)
    expect(register.every((r) => r.chatgpt_review_disposition === 'PENDING')).toBe(true)
    expect(register.every((r) => r.chatgpt_confidence === 'PENDING')).toBe(true)
    expect(register.every((r) => r.chatgpt_review_date === 'NOT_SUPPLIED')).toBe(true)
    expect(register.every((r) => r.comparison_status === 'PENDING_CHATGPT')).toBe(true)
    expect(register.every((r) => r.final_editorial_status === 'PENDING')).toBe(true)
    expect(register.every((r) => r.final_editorial_reviewer === 'NOT_ASSIGNED')).toBe(true)
    expect(register.every((r) => r.final_editorial_date === 'NOT_SUPPLIED')).toBe(true)
  })

  it('marks every DeepSeek review completed with the actual model and allowed values', () => {
    expect(results.every((r) => r.reviewer_model === REQUESTED_MODEL)).toBe(true)
    expect(results.every((r) => r.review_date === '2026-11-06')).toBe(true)
    for (const r of results) {
      expect(ALLOWED.has(r.reviewer_disposition), r.claim_id).toBe(true)
      expect(CONFIDENCE.has(r.confidence), r.claim_id).toBe(true)
      for (const key of ['evidence_assessment','supported_portions','unsupported_portions','source_and_locator_validation','species_and_context_limitations','safety_risk','required_qualification_or_revision','reasoning']) {
        expect(String(r[key]).length, `${r.claim_id}:${key}`).toBeGreaterThan(0)
      }
      expect(r.source_and_locator_validation).not.toContain('NOT_FOUND')
    }
    const counts = results.reduce((a, r) => { a[r.reviewer_disposition] = (a[r.reviewer_disposition] || 0) + 1; return a }, {} as Record<string, number>)
    expect(counts).toEqual({
      SUPPORTED: 23,
      PARTIALLY_SUPPORTED: 34,
      CONFLICTING_EVIDENCE: 1,
      INSUFFICIENT_EVIDENCE: 23,
      UNSUPPORTED: 1,
      SPECIALIST_CONFIRMATION_REQUIRED: 16,
    })
  })

  it('preserves the original claim, research disposition and routing', () => {
    for (const r of register) {
      const p6 = p6ById.get(r.claim_id)!
      const p5 = p5ById.get(r.claim_id)!
      expect(r.original_claim).toBe(p6.original_claim)
      expect(r.original_evidence_status).toBe(p6.original_evidence_status)
      expect(r.research_disposition).toBe(p5.research_disposition)
      expect(r.decision_route).toBe(p6.decision_route)
      expect(r.specialist_confirmation_required).toBe(p6.specialist_confirmation_required)
      expect(r.approved_claim).toBe('NOT_APPROVED')
    }
    expect(register.filter((r) => r.decision_route === 'EDITORIAL')).toHaveLength(54)
    expect(register.filter((r) => r.decision_route === 'SPECIALIST')).toHaveLength(44)
    expect(register.filter((r) => r.specialist_confirmation_required === 'YES')).toHaveLength(44)
  })

  it('keeps every record specialist-held and every final decision pending', () => {
    for (const slug of new Set(register.map((r) => r.record_slug))) {
      expect(primaryBySlug.get(slug), slug).toBe('NEEDS_SPECIALIST_REVIEW')
    }
    expect(register.every((r) => r.final_editorial_status === 'PENDING')).toBe(true)
    expect(register.every((r) => r.deepseek_review_status === 'COMPLETED')).toBe(true)
  })

  it('provides the required Phase 7 artifacts and dossier sections', () => {
    for (const f of [
      'spec29-phase7-ai-review-register.csv',
      'spec29-phase7-deepseek-results.csv',
      'spec29-phase7-deepseek-review-prompt.md',
      'spec29-phase7-deepseek-review-report.md',
      'spec29-phase7-handoff.md',
    ]) {
      expect(fs.existsSync(path.join(P5, f)), f).toBe(true)
    }
    const dossier = fs.readFileSync(path.join(DOSSIERS, fs.readdirSync(DOSSIERS).find((f) => f.startsWith('P7-001'))!), 'utf8')
    expect(dossier).toContain('## 1. Original claim')
    expect(dossier).toContain('## 4. DeepSeek independent review')
    expect(dossier).toMatch(/ChatGPT status:\*{0,2}\s*PENDING/)
    expect(dossier).toMatch(/AquaMind final status:\*{0,2}\s*PENDING/)
  })
})
