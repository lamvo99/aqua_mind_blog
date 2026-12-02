import { describe, it, expect } from 'vitest'
import { spawnSync } from 'node:child_process'
import {
  summarizeLedger,
  validateLedger,
  validateOperation,
  validateRelationshipOperation,
  validateUnitBasis,
  type QualityLedger,
  type QualityOperation,
} from '@/lib/quality/ledger'
import { SPEC27_QUALITY_LEDGER } from '@/lib/pilots/spec27-quality-ledger'
import { SPEC24_SOURCES } from '@/lib/pilots/spec24-fixtures'

function operation(overrides: Partial<QualityOperation> = {}): QualityOperation {
  return {
    id: 'TEST-1',
    recordType: 'coral',
    recordId: 'xenia-spp',
    fieldPath: 'careConfidence.test',
    operation: 'add',
    oldValue: null,
    proposedValue: 'test',
    claimKey: 'par',
    sourceId: 'S5',
    sourceUrl: 'https://metareef.com/corals/xenia',
    sourcePublisher: 'MetaReef',
    sourceType: 'SPECIALIST_REFERENCE',
    accessedAt: '2026-11-01',
    scope: 'Xenia spp. local draft',
    limitation: 'Hobby source',
    confidence: 'MEDIUM',
    reviewerStatus: 'NONE',
    reviewedBy: null,
    lastReviewedAt: null,
    decision: 'ACCEPT',
    reason: 'test',
    ...overrides,
  }
}

describe('SPEC 27 — quality ledger integrity', () => {
  it('validates the bounded local ledger with no accepted mutation', () => {
    expect(validateLedger(SPEC27_QUALITY_LEDGER, SPEC24_SOURCES)).toEqual([])
    expect(SPEC27_QUALITY_LEDGER.dataMutationStatus).toBe('BLOCKED')
    const summary = summarizeLedger(SPEC27_QUALITY_LEDGER)
    expect(summary.selected).toBe(10)
    expect(summary.accepted).toBe(0)
    expect(summary.held).toBeGreaterThan(0)
    expect(summary.unchanged).toBeGreaterThan(0)
  })

  it('does not fabricate review metadata', () => {
    for (const op of SPEC27_QUALITY_LEDGER.operations) {
      expect(op.reviewerStatus).toBe('NONE')
      expect(op.reviewedBy ?? null).toBeNull()
      expect(op.lastReviewedAt ?? null).toBeNull()
    }
  })

  it('holds unresolved Xenia claims and problem treatment fields', () => {
    const xeniaHeld = SPEC27_QUALITY_LEDGER.operations.filter(
      (op) => op.recordId === 'xenia-spp' && op.decision === 'HOLD'
    )
    expect(xeniaHeld.map((op) => op.claimKey).sort()).toEqual(['nitrate', 'par', 'phosphate', 'reefSafety'])
    for (const slug of [
      'problem-coral-bleaching',
      'problem-brown-jelly-disease',
      'problem-rapid-tissue-necrosis-rtn',
      'problem-slow-tissue-necrosis-stn',
      'problem-aiptasia-infestation',
      'hydra-infestation',
      'planaria-infestation',
    ]) {
      const held = SPEC27_QUALITY_LEDGER.operations.find(
        (op) => op.recordId === slug && op.fieldPath.includes('treatment')
      )
      expect(held?.decision, slug).toBe('HOLD')
    }
  })

  it('does not accept unsupported or fabricated mutations', () => {
    expect(validateOperation(operation({ sourceId: undefined, sourceUrl: undefined }), SPEC24_SOURCES)).toContain(
      'TEST-1: ACCEPT requires a sourceId'
    )
    expect(
      validateOperation(operation({ claimKey: 'reefSafety', sourceId: 'S5' }), SPEC24_SOURCES)
    ).toContain('TEST-1: source S5 does not support claim reefSafety')
    expect(
      validateOperation(operation({ confidence: 'HIGH', sourceId: undefined, sourceUrl: undefined }), SPEC24_SOURCES)
    ).toContain('TEST-1: HIGH confidence requires a source')
  })

  it('rejects invented reviewer metadata on an unreviewed operation', () => {
    expect(
      validateOperation(operation({ reviewerStatus: 'NONE', reviewedBy: 'Invented reviewer', lastReviewedAt: '2026-11-02' }))
    ).toEqual(expect.arrayContaining(['TEST-1: reviewer name set without a review', 'TEST-1: review date set without a review']))
  })

  it('keeps SG/‰ and dKH/°dH separate', () => {
    expect(validateUnitBasis('SG', '1.023–1.026 SG')).toEqual([])
    expect(validateUnitBasis('SG', '35–36 ‰')).toContain('SG value must not be mixed with ‰/ppt')
    expect(validateUnitBasis('dKH', '8–12 dKH')).toEqual([])
    expect(validateUnitBasis('dKH', '7.3 ± 2.5 °dH')).toContain('dKH value must not be equated with °dH/GH')
  })

  it('rejects self and empty relationship targets', () => {
    const self = operation({ operation: 'relationship-add', recordType: 'species', recordId: 'oscar', proposedValue: 'oscar' })
    expect(validateRelationshipOperation(self)).toContain('TEST-1: relationship cannot target the same record')
    const empty = operation({ operation: 'relationship-add', proposedValue: null })
    expect(validateRelationshipOperation(empty)).toContain('TEST-1: relationship target is empty')
  })

  it('CLI validates the ledger and reports the blocked mutation status', () => {
    const result = spawnSync(process.execPath, ['scripts/spec27-quality-ledger.cjs'], {
      cwd: process.cwd(),
      encoding: 'utf8',
    })
    expect(result.status).toBe(0)
    expect(result.stdout).toContain('"ok": true')
    expect(result.stdout).toContain('"dataMutationStatus": "BLOCKED"')
    expect(result.stdout).toContain('"accepted": 0')
  }, 90000)

  it('fails closed on duplicate accepted operations and missing held evidence', () => {
    const accepted = operation()
    const ledger: QualityLedger = {
      spec: 'SPEC27',
      date: '2026-11-02',
      dataMutationStatus: 'READY',
      selectedBatch: [{ recordType: 'coral', recordId: 'xenia-spp', batch: 'A', reason: 'test' }],
      operations: [accepted, { ...accepted, id: 'TEST-2' }],
      held: [
        {
          id: 'HELD-EMPTY',
          recordType: 'coral',
          recordId: 'xenia-spp',
          fieldPath: 'careConfidence.par',
          reason: '',
          neededEvidence: '',
          sourceIds: [],
        },
      ],
    }
    const issues = validateLedger(ledger, SPEC24_SOURCES)
    expect(issues).toContain('duplicate accepted operation for coral:xenia-spp:careConfidence.test')
    expect(issues).toContain('held HELD-EMPTY: missing reason')
    expect(issues).toContain('held HELD-EMPTY: missing neededEvidence')
  })
})
