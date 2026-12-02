import { describe, it, expect } from 'vitest'
import fs from 'node:fs'
import path from 'node:path'

const ROOT = process.cwd()
const DIR = path.join(ROOT, 'reports', 'SPEC27_DATABASE_EXPORT')

describe('SPEC27 local database export', () => {
  it('exports all 10 target records with a partial status', () => {
    const data = JSON.parse(fs.readFileSync(path.join(DIR, 'full-local-export.json'), 'utf8'))
    expect(data.manifest.exportStatus).toBe('PARTIAL')
    expect(data.manifest.targetRecordsRequested).toBe(10)
    expect(data.manifest.targetRecordsFound).toBe(10)
    expect(data.records).toHaveLength(10)
    expect(data.manifest.relationshipAnalysisSupported).toBe(true)
    for (const record of data.records) {
      expect(record.rawRecord._id).toBeTruthy()
      expect(record.recordType).toBeTruthy()
      expect(record.slug).toBeTruthy()
      expect(Array.isArray(record.relationships)).toBe(true)
      expect(record.evidenceMetadata.provenance).toContain('local-snapshot.json')
    }
  })

  it('keeps relationship inventory deterministic and resolved', () => {
    const data = JSON.parse(fs.readFileSync(path.join(DIR, 'relationship-inventory.json'), 'utf8'))
    expect(data.manifest.targetRecords).toBe(10)
    expect(data.manifest.edgeCount).toBe(data.edges.length)
    expect(data.manifest.unresolved).toBe(data.unresolved.length)
    expect(data.manifest.selfReferences).toBe(0)
    expect(data.manifest.duplicateEdges).toBe(0)
    expect(data.edges.every((edge: any) => edge.targetId && edge.fieldPath)).toBe(true)
  })

  it('writes a reconciliation report with all required statuses', () => {
    const text = fs.readFileSync(path.join(DIR, 'reconciliation-report.md'), 'utf8')
    expect(text).toContain('**Status:** `PARTIAL`')
    for (const status of ['PRESENT', 'MISSING', 'NULL', 'CONFLICT', 'NOT_IN_FIXTURE']) {
      expect(text).toContain(status)
    }
    expect(text).toContain('coral: `xenia-spp`')
    expect(text).toContain('problem: `problem-coral-bleaching`')
  })

  it('does not include secrets or production credentials', () => {
    const text = fs.readFileSync(path.join(DIR, 'full-local-export.json'), 'utf8')
    expect(text).not.toMatch(/SANITY_API_TOKEN|api\.sanity\.io|Bearer\s+/i)
  })
})
