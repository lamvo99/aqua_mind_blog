import { describe, expect, it } from 'vitest'
import fs from 'node:fs'
import path from 'node:path'

const ROOT = path.resolve(__dirname, '..')
const P5 = path.join(ROOT, 'reports', 'SPEC29')
const REVIEW = path.join(P5, 'specialist-review')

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
const original = readCsv(path.join(REVIEW, 'claim-review-register.csv'))
const originalStatus = new Map(original.map((c) => [c.claim_id, c.current_status]))

describe('SPEC29 Phase 5.1 source corrections', () => {
  it('preserves 98 claims, 15 records and the research disposition baseline', () => {
    expect(research).toHaveLength(98)
    expect(new Set(research.map((r) => r.claim_id)).size).toBe(98)
    expect(new Set(research.map((r) => r.record_slug)).size).toBe(15)
    const counts = research.reduce((a, r) => { a[r.research_disposition] = (a[r.research_disposition] || 0) + 1; return a }, {} as Record<string, number>)
    expect(counts).toEqual({
      SUPPORTED: 23,
      PARTIALLY_SUPPORTED: 34,
      CONFLICTING_EVIDENCE: 1,
      INSUFFICIENT_EVIDENCE: 23,
      UNSUPPORTED: 1,
      SPECIALIST_CONFIRMATION_REQUIRED: 16,
    })
    expect(research.filter((r) => r.specialist_confirmation_required === 'YES')).toHaveLength(44)
    for (const r of research) expect(r.original_evidence_status).toBe(originalStatus.get(r.claim_id))
  })

  it('registers R001 with the verified PMID and preserves its bibliographic metadata', () => {
    const r1 = sources.find((s) => s.research_source_id === 'R001')!
    expect(r1.PMID).toBe('23617544')
    expect(r1.DOI).toBe('10.1186/1297-9716-44-27')
    expect(r1.URL).toBe('https://veterinaryresearch.biomedcentral.com/articles/10.1186/1297-9716-44-27')
    expect(r1.publication_date).toBe('2013-04-24')
    expect(r1.authors).toContain('Declercq')
    expect(r1.title).toContain('Columnaris disease in fish')
  })

  it('uses R001 article sections rather than the abstract for diagnostic methods', () => {
    const byKey = (key: string) => research.find((r) => r.claim_id === `problem:columnaris-cotton-mouth:${key}`)!
    expect(byKey('identity').exact_source_locator).toContain('R001 [Abstract')
    expect(byKey('waterType').exact_source_locator).toContain('1.3 Epidemiology')
    expect(byKey('symptoms').exact_source_locator).toContain('2.1 Clinical signs')
    expect(byKey('causes').exact_source_locator).toContain('S184 [Introduction')
    expect(byKey('whatToCheck').exact_source_locator).toContain('2.2 Diagnosis')
    expect(byKey('whatToCheck').exact_source_locator).not.toContain('R001 [Abstract')
    expect(byKey('whatNotToDo').exact_source_locator).toContain('6.2 Curative approach')
  })

  it('restricts R002 to ecology/toxin context', () => {
    const r2 = sources.find((s) => s.research_source_id === 'R002')!
    expect(r2.supported_keys).toBe('identity; symptoms; causes')
    expect(r2.relevant_claim_ids).not.toContain('waterType')
    expect(r2.limitations).toContain('must NOT be used')
    expect(r2.limitations).toContain('home-aquarium control protocol')
    expect(r2.limitations).toContain('universal dinoflagellate identification')
    const causes = research.find((r) => r.claim_id === 'problem:dinoflagellates:causes')!
    expect(causes.exact_source_locator).toContain('R002 [Abstract — bloom/toxin context only]')
  })

  it('has 12 unique sources and the Phase 5.1 report', () => {
    expect(sources).toHaveLength(12)
    expect(new Set(sources.map((s) => s.research_source_id)).size).toBe(12)
    expect(fs.existsSync(path.join(P5, 'spec29-phase5.1-source-corrections.md'))).toBe(true)
  })
})
