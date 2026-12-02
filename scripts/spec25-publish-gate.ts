import {
  HIGH_RISK_CLAIM_KEYS,
  validatePublishClosure,
  type CareConfidenceEntry,
  type EvidenceSourceRecord,
  type ReviewMetadata,
} from '../lib/care-evidence'
import { SPEC24_SOURCES, TRIAGE_PILOTS, XENIA_PILOT } from '../lib/pilots/spec24-fixtures'

export type PublishState = 'DRAFT' | 'APPROVED'

export interface GateRecord {
  recordId: string
  recordType: 'coral' | 'problem'
  publishState: PublishState
  claims: CareConfidenceEntry[]
  evidenceSources: EvidenceSourceRecord[]
  review?: ReviewMetadata
}

export interface GateRecordResult {
  recordId: string
  publishState: PublishState
  ok: boolean
  failures: string[]
  warnings: string[]
}

export interface GateResult {
  ok: boolean
  checked: number
  failures: string[]
  warnings: string[]
  records: GateRecordResult[]
}

export function buildGateRecords(): GateRecord[] {
  const xenia: GateRecord = {
    recordId: 'xenia-spp',
    recordType: 'coral',
    publishState: 'DRAFT',
    claims: XENIA_PILOT.careConfidence,
    evidenceSources: XENIA_PILOT.evidenceSources,
    review: {
      reviewStatus: XENIA_PILOT.reviewStatus,
      lastReviewedAt: XENIA_PILOT.lastReviewedAt,
      reviewedBy: undefined,
    },
  }

  const problems: GateRecord[] = TRIAGE_PILOTS.map((record) => ({
    recordId: record.slug,
    recordType: 'problem',
    publishState: 'DRAFT',
    claims: record.claimConfidence || [],
    evidenceSources: record.evidenceSources || [],
    review: {
      reviewStatus: record.reviewStatus,
      lastReviewedAt: record.lastReviewedAt,
      reviewedBy: undefined,
    },
  }))

  return [xenia, ...problems]
}

function draftHasReviewMetadata(review?: ReviewMetadata): boolean {
  return review?.reviewStatus === 'REVIEWED' || !!review?.lastReviewedAt || !!review?.reviewedBy
}

export function runGate(
  records: GateRecord[] = buildGateRecords(),
  registry: EvidenceSourceRecord[] = SPEC24_SOURCES
): GateResult {
  const failures: string[] = []
  const warnings: string[] = []
  const recordResults: GateRecordResult[] = []

  for (const record of records) {
    const approved = record.publishState === 'APPROVED'
    const issues = validatePublishClosure({
      recordId: record.recordId,
      claims: record.claims,
      evidenceSources: record.evidenceSources,
      registry,
      review: record.review,
      requireHighRiskReview: approved,
    })

    const recordFailures = [...issues]
    const recordWarnings: string[] = []
    const highRiskClaims = record.claims.filter((claim) => HIGH_RISK_CLAIM_KEYS.has(claim.claimKey))

    if (!approved && draftHasReviewMetadata(record.review)) {
      recordFailures.push(
        `${record.recordId}: draft record carries review metadata without an APPROVED publish state`
      )
    }

    if (!approved && highRiskClaims.length > 0) {
      recordWarnings.push(
        `${record.recordId}: ${highRiskClaims.length} high-risk claim(s) remain draft; named review is required before approval`
      )
    }

    if (approved && highRiskClaims.length === 0) {
      recordWarnings.push(`${record.recordId}: approved record has no high-risk claims to review`)
    }

    failures.push(...recordFailures)
    warnings.push(...recordWarnings)
    recordResults.push({
      recordId: record.recordId,
      publishState: record.publishState,
      ok: recordFailures.length === 0,
      failures: recordFailures,
      warnings: recordWarnings,
    })
  }

  return {
    ok: failures.length === 0,
    checked: records.length,
    failures,
    warnings,
    records: recordResults,
  }
}

export function formatGateResult(result: GateResult): string {
  const lines: string[] = []
  lines.push(`Publish closure gate: ${result.ok ? 'PASS' : 'FAIL'}`)
  lines.push(`Checked records: ${result.checked}`)
  lines.push(`Failures: ${result.failures.length}`)
  lines.push(`Warnings: ${result.warnings.length}`)
  for (const failure of result.failures) lines.push(`FAIL ${failure}`)
  for (const warning of result.warnings) lines.push(`WARN ${warning}`)
  return lines.join('\n')
}
