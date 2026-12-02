import { describe, it, expect } from 'vitest'
import fs from 'node:fs'
import path from 'node:path'
import crypto from 'node:crypto'

const ROOT = process.cwd()
const DIR = path.join(ROOT, 'reports', 'SPEC27_PRODUCTION_RECONCILIATION')
const readJson = (file: string) => JSON.parse(fs.readFileSync(path.join(DIR, file), 'utf8'))
const exportDoc = readJson('production-readonly-export.json')
const manifest = readJson('export-manifest.json')
const migration = readJson('migration-proposal.json')

function parseCsv(text: string): string[][] {
  const rows: string[][] = []
  let row: string[] = []
  let cur = ''
  let q = false
  for (let i = 0; i < text.length; i++) {
    const c = text[i]
    if (q) {
      if (c === '"') {
        if (text[i + 1] === '"') { cur += '"'; i++ } else q = false
      } else cur += c
    } else if (c === '"') q = true
    else if (c === ',') { row.push(cur); cur = '' }
    else if (c === '\n') {
      row.push(cur)
      if (row.some((x) => x.trim() !== '')) rows.push(row)
      row = []
      cur = ''
    } else if (c !== '\r') cur += c
  }
  if (cur || row.length) { row.push(cur); rows.push(row) }
  return rows
}

describe('SPEC27 production reconciliation', () => {
  it('has a complete, stable read-only export', () => {
    expect(manifest.readOnly).toBe(true)
    expect(manifest.mutationPerformed).toBe(false)
    expect(manifest.projectId).toBe('zeohjejw')
    expect(manifest.dataset).toBe('production')
    expect(manifest.requestedCount).toBe(10)
    expect(manifest.foundCount).toBe(10)
    expect(manifest.missingSlugs).toEqual([])
    expect(manifest.duplicateSlugs).toEqual([])
    expect(manifest.repeatedReadStable).toBe(true)
    expect(exportDoc.documents).toHaveLength(10)
    const hash = crypto.createHash('sha256').update(JSON.stringify(exportDoc.documents, null, 2), 'utf8').digest('hex')
    expect(hash).toBe(manifest.documentsSha256)
    const ids = exportDoc.documents.map((doc: any) => doc._id)
    expect(new Set(ids).size).toBe(10)
  })

  it('classifies exactly 15 applied field decisions', () => {
    const rows = parseCsv(fs.readFileSync(path.join(DIR, 'field-diff.csv'), 'utf8'))
    expect(rows[0]).toEqual([
      'decisionId', 'recordType', 'recordSlug', 'recordId', '_rev', 'fieldPath',
      'productionValue', 'localAppliedValue', 'classification', 'safeForMigration',
      'sourceIds', 'confidence', 'qualification', 'heldReason',
    ])
    expect(rows.slice(1)).toHaveLength(15)
    const classifications: Record<string, number> = {}
    for (const row of rows.slice(1)) classifications[row[8]] = (classifications[row[8]] || 0) + 1
    expect(classifications).toEqual({
      FIELD_ABSENT_IN_PRODUCTION_SCHEMA: 11,
      PRODUCTION_DIFFERS: 4,
    })
  })

  it('proposes only safe production differences', () => {
    expect(migration.status).toBe('PROPOSAL_ONLY')
    expect(migration.productionWrites).toBe(false)
    expect(migration.proposals).toHaveLength(3)
    expect(migration.proposals.map((item: any) => item.decisionId).sort()).toEqual([
      'aiptasia-whatToCheck',
      'koi-indoorSuitability',
      'rtn-whatToCheck',
    ])
    for (const proposal of migration.proposals) {
      expect(proposal.requiresHumanApproval).toBe(true)
      expect(Array.isArray(proposal.sourceIds)).toBe(true)
      expect(proposal.rationale.length).toBeGreaterThan(10)
      expect(proposal.confidence).toBeTruthy()
      expect(proposal.before).not.toEqual(proposal.after)
    }
    const text = JSON.stringify(migration)
    expect(text).not.toContain('xenia-reefSafety')
    expect(text).not.toContain('oscar-difficulty"')
    expect(text).not.toContain('koi-tankSizeMinL')
    expect(text).not.toContain('reviewedBy')
    expect(text).not.toContain('lastReviewedAt')
  })

  it('keeps all held items NOT_PROPOSED', () => {
    const rows = parseCsv(fs.readFileSync(path.join(DIR, 'held-items.csv'), 'utf8'))
    expect(rows[0]).toEqual(['itemId', 'recordType', 'recordSlug', 'fieldPath', 'disposition', 'reason', 'NOT_PROPOSED'])
    const data = rows.slice(1)
    expect(data.length).toBeGreaterThanOrEqual(81)
    expect(data.every((row) => row[6] === 'NOT_PROPOSED')).toBe(true)
    expect(data.some((row) => row[0] === 'xenia-reefSafety')).toBe(true)
    expect(data.some((row) => row[0] === 'oscar-difficulty')).toBe(true)
    expect(data.some((row) => row[0] === 'koi-tankSizeMinL')).toBe(true)
    expect(data.filter((row) => row[0].startsWith('REL:')).length).toBe(23)
    expect(data.some((row) => row[4] === 'UNRESOLVED')).toBe(true)
  })
})
