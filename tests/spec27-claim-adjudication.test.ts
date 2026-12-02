import { describe, it, expect } from 'vitest'
import fs from 'node:fs'
import path from 'node:path'

const ROOT = process.cwd()
const DIR = path.join(ROOT, 'reports', 'SPEC27_CLAIM_ADJUDICATION')
const SNAPSHOT = JSON.parse(
  fs.readFileSync(path.join(ROOT, 'reports', 'SPEC27_EVIDENCE_ACQUISITION', 'local-snapshot.json'), 'utf8')
)
const PATCH = JSON.parse(fs.readFileSync(path.join(DIR, 'proposed-data-patch.json'), 'utf8'))
const VALID_DISPOSITIONS = new Set([
  'ACCEPT_AS_SUPPORTED',
  'PROPOSE_EDITORIAL_CHANGE',
  'CONFLICT',
  'INSUFFICIENT',
  'SPECIALIST_REVIEW_REQUIRED',
  'NO_CHANGE',
  'NOT_ASSESSABLE_FROM_SNAPSHOT',
])
const sourceIds = new Set((SNAPSHOT.sources || []).map((source: any) => source.sourceId))

describe('SPEC27 claim adjudication proposal', () => {
  it('is proposal-only and covers all 10 records', () => {
    expect(PATCH.status).toBe('PROPOSAL_ONLY')
    expect(PATCH.dataMutationAuthorized).toBe(false)
    expect(PATCH.productionAccess).toBe(false)
    expect(PATCH.records).toHaveLength(10)
    expect(PATCH.relationships).toHaveLength(23)
    expect(PATCH.summary.claims).toBe(79)
  })

  it('uses valid dispositions and source IDs', () => {
    for (const record of PATCH.records) {
      expect(record.claims.length).toBeGreaterThan(0)
      for (const claim of record.claims) {
        expect(VALID_DISPOSITIONS.has(claim.disposition), `${record.recordId}.${claim.claimKey}`).toBe(true)
        expect(claim.fieldPath).toBeTruthy()
        expect(claim.claimKey).toBeTruthy()
        expect(['PRESENT', 'MISSING', 'NULL']).toContain(claim.currentState)
        expect(['LOCAL_BASELINE_EXPORT', 'FIXTURE_OVERLAY', 'ABSENT']).toContain(claim.provenance)
        expect(claim.rationale.length).toBeGreaterThan(10)
        for (const id of claim.sourceIds) expect(sourceIds.has(id), id).toBe(true)
        if (claim.disposition === 'PROPOSE_EDITORIAL_CHANGE') {
          expect(claim.proposedValue).not.toBeNull()
          expect(claim.humanApprovalRequired).toBe(true)
        } else {
          expect(claim.proposedValue).toBeNull()
        }
      }
    }
  })

  it('does not fabricate approval, reviewer or review date metadata', () => {
    const text = JSON.stringify(PATCH)
    expect(text).not.toContain('"reviewedBy"')
    expect(text).not.toContain('"lastReviewedAt"')
    expect(text).not.toContain('APPROVED_BY_NAMED_EDITOR')
    for (const record of PATCH.records) {
      for (const claim of record.claims) {
        expect(claim.namedReviewerRequired).toBe(true)
      }
    }
  })

  it('preserves all 23 relationship edges and the unresolved Koi edge', () => {
    const ids = new Set(PATCH.relationships.map((edge: any) => edge.edgeId))
    expect(ids.size).toBe(23)
    expect(PATCH.relationships.filter((edge: any) => edge.disposition === 'UNRESOLVED')).toHaveLength(1)
    const unresolved = PATCH.relationships.find((edge: any) => edge.disposition === 'UNRESOLVED')
    expect(unresolved.sourceSlug).toBe('koi')
    expect(unresolved.targetId).toBe('57b180a8-2b42-4b56-8677-21d1c88d692d')
    expect(unresolved.targetResolution).toBe('UNRESOLVED_IN_473_RECORD_SNAPSHOT')
    for (const edge of PATCH.relationships) {
      expect(edge.sourceRecordId).not.toBe(edge.targetId)
    }
  })

  it('writes the required reports', () => {
    for (const file of [
      'claim-adjudication-report.md',
      'relationship-review.md',
      'held-claims.md',
    ]) {
      const text = fs.readFileSync(path.join(DIR, file), 'utf8')
      expect(text.length).toBeGreaterThan(100)
    }
  })
})
