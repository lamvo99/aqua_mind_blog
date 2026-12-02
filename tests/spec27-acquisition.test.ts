import { describe, it, expect } from 'vitest'
import fs from 'node:fs'
import path from 'node:path'

const ROOT = process.cwd()
const SNAPSHOT = path.join(ROOT, 'reports', 'SPEC27_EVIDENCE_ACQUISITION', 'local-snapshot.json')
const REGISTER = path.join(ROOT, 'reports', 'SPEC27_EVIDENCE_ACQUISITION', 'claim-evidence-register.csv')

function parseCsv(text: string): string[][] {
  const rows: string[][] = []
  let row: string[] = []
  let current = ''
  let quoted = false
  for (let i = 0; i < text.length; i++) {
    const char = text[i]
    if (quoted) {
      if (char === '"') {
        if (text[i + 1] === '"') {
          current += '"'
          i++
        } else {
          quoted = false
        }
      } else {
        current += char
      }
    } else if (char === '"') {
      quoted = true
    } else if (char === ',') {
      row.push(current)
      current = ''
    } else if (char === '\n') {
      row.push(current)
      if (row.some((value) => value.trim() !== '')) rows.push(row)
      row = []
      current = ''
    } else if (char !== '\r') {
      current += char
    }
  }
  if (current || row.length) {
    row.push(current)
    rows.push(row)
  }
  return rows
}

describe('SPEC27 evidence acquisition artifacts', () => {
  it('has a partial 10/10 snapshot with no relationship claim', () => {
    const snapshot = JSON.parse(fs.readFileSync(SNAPSHOT, 'utf8'))
    expect(snapshot.manifest.snapshotStatus).toBe('PARTIAL')
    expect(snapshot.manifest.recordCountRequested).toBe(10)
    expect(snapshot.manifest.recordCountFound).toBe(10)
    expect(snapshot.records).toHaveLength(10)
    expect(snapshot.manifest.relationshipAnalysisSupported).toBe(false)
    expect(snapshot.manifest.source).toBe('lib/pilots/spec24-fixtures.ts')
    expect(JSON.stringify(snapshot)).not.toMatch(/SANITY_API_TOKEN|api\.sanity\.io/)
  })

  it('has a complete 15-column evidence register', () => {
    const rows = parseCsv(fs.readFileSync(REGISTER, 'utf8'))
    expect(rows[0]).toEqual([
      'recordSlug',
      'claimId',
      'claimText',
      'claimType',
      'sourceTitle',
      'publisherOrAuthor',
      'sourceUrl',
      'publicationDate',
      'accessedAt',
      'evidenceLevel',
      'supports',
      'doesNotSupport',
      'taxonOrContextMatch',
      'conflictNotes',
      'disposition',
    ])
    const data = rows.slice(1)
    expect(data).toHaveLength(51)
    expect(data.every((row) => row.length === 15)).toBe(true)
    expect(data.every((row) => row[10] && row[11])).toBe(true)
  })

  it('records the expected disposition counts', () => {
    const rows = parseCsv(fs.readFileSync(REGISTER, 'utf8'))
    const disposition = rows[0].indexOf('disposition')
    const counts: Record<string, number> = {}
    for (const row of rows.slice(1)) counts[row[disposition]] = (counts[row[disposition]] || 0) + 1
    expect(counts).toEqual({
      CANDIDATE_SUPPORT: 23,
      CONFLICT: 10,
      INSUFFICIENT: 10,
      SPECIALIST_REVIEW_REQUIRED: 8,
    })
  })
})
