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

const research = readCsv(path.join(P5, 'spec29-phase5-claim-research-review.csv'))
const sources = readCsv(path.join(P5, 'spec29-phase5-research-source-register.csv'))
const claimRegister = readCsv(path.join(REVIEW, 'claim-review-register.csv'))
const dispositions = readCsv(path.join(DIR, 'record-dispositions.csv'))
const primaryBySlug = new Map(dispositions.map((r) => [r.slug, r.primaryDisposition]))

const ALLOWED = new Set([
  'SUPPORTED', 'PARTIALLY_SUPPORTED', 'CONFLICTING_EVIDENCE',
  'INSUFFICIENT_EVIDENCE', 'UNSUPPORTED', 'SPECIALIST_CONFIRMATION_REQUIRED',
])
const CLAIM_IDS = new Set(claimRegister.map((c) => c.claim_id))

describe('SPEC29 Phase 5 research review', () => {
  it('covers all 98 original claims exactly once', () => {
    expect(research).toHaveLength(98)
    expect(new Set(research.map((r) => r.claim_id)).size).toBe(98)
    for (const r of research) expect(CLAIM_IDS.has(r.claim_id), r.claim_id).toBe(true)
    expect(new Set(research.map((r) => r.record_slug)).size).toBe(15)
  })

  it('uses only allowed research dispositions', () => {
    for (const r of research) expect(ALLOWED.has(r.research_disposition), r.claim_id).toBe(true)
    const counts = research.reduce((a, r) => { a[r.research_disposition] = (a[r.research_disposition] || 0) + 1; return a }, {} as Record<string, number>)
    expect(counts).toEqual({
      SUPPORTED: 23,
      PARTIALLY_SUPPORTED: 34,
      CONFLICTING_EVIDENCE: 1,
      INSUFFICIENT_EVIDENCE: 23,
      UNSUPPORTED: 1,
      SPECIALIST_CONFIRMATION_REQUIRED: 16,
    })
  })

  it('does not overwrite the original evidence status or approve anything', () => {
    const original = new Map(claimRegister.map((c) => [c.claim_id, c.current_status]))
    for (const r of research) {
      expect(r.original_evidence_status).toBe(original.get(r.claim_id))
      expect(r.research_disposition).not.toBe('APPROVED')
    }
    expect(research.every((r) => r.research_date === '2026-11-05')).toBe(true)
  })

  it('keeps all 15 records specialist-held', () => {
    for (const slug of new Set(research.map((r) => r.record_slug))) {
      expect(primaryBySlug.get(slug), slug).toBe('NEEDS_SPECIALIST_REVIEW')
    }
  })

  it('has a source register with real URLs and stable unique IDs', () => {
    expect(sources.length).toBeGreaterThanOrEqual(12)
    expect(new Set(sources.map((s) => s.research_source_id)).size).toBe(sources.length)
    for (const s of sources) {
      expect(s.URL, s.research_source_id).toMatch(/^https:\/\//)
      expect(s.access_status.length, s.research_source_id).toBeGreaterThan(0)
    }
    const r1 = sources.find((s) => s.research_source_id === 'R001')!
    expect(r1.DOI).toBe('10.1186/1297-9716-44-27')
    expect(r1.URL).toContain('veterinaryresearch.biomedcentral.com')
    const r2 = sources.find((s) => s.research_source_id === 'R002')!
    expect(r2.DOI).toBe('10.3389/fmars.2020.00498')
    expect(r2.URL).toContain('frontiersin.org')
  })

  it('provides the required report artifacts', () => {
    for (const file of [
      'spec29-phase5-claim-research-review.csv',
      'spec29-phase5-research-source-register.csv',
      'spec29-phase5-record-summary.md',
      'spec29-phase5-safety-and-evidence-gaps.md',
      'spec29-phase5-coverage-report.md',
    ]) {
      expect(fs.existsSync(path.join(P5, file)), file).toBe(true)
    }
  })
})
