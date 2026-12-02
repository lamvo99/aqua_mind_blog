import { CONFIDENCE_LEVELS, isAbsoluteHttpUrl, type ConfidenceLevel } from '../care-evidence'

export type QualityDecision = 'ACCEPT' | 'HOLD' | 'REJECT' | 'NO_CHANGE'
export type QualityOperationType =
  | 'add'
  | 'replace'
  | 'normalize'
  | 'relationship-add'
  | 'no-change'
  | 'hold'

export type QualityRecordType = 'species' | 'plant' | 'coral' | 'invertebrate' | 'equipment' | 'problem'

export interface QualityOperation {
  id: string
  recordType: QualityRecordType
  recordId: string
  fieldPath: string
  operation: QualityOperationType
  oldValue: string | null
  proposedValue: string | null
  claimKey?: string
  sourceId?: string
  sourceUrl?: string
  sourcePublisher?: string
  sourceType?: string
  accessedAt?: string
  scope: string
  limitation: string
  confidence?: ConfidenceLevel
  reviewerStatus: 'NONE' | 'IN_REVIEW' | 'REVIEWED'
  reviewedBy?: string | null
  lastReviewedAt?: string | null
  decision: QualityDecision
  reason: string
  neededEvidence?: string
}

export interface HeldItem {
  id: string
  recordType: QualityRecordType
  recordId: string
  fieldPath: string
  claimKey?: string
  reason: string
  neededEvidence: string
  sourceIds: string[]
}

export interface QualityBatchRecord {
  recordType: QualityRecordType
  recordId: string
  batch: 'A' | 'B' | 'C' | 'D'
  reason: string
}

export interface QualityLedger {
  spec: 'SPEC27'
  date: string
  dataMutationStatus: 'READY' | 'BLOCKED'
  selectedBatch: QualityBatchRecord[]
  operations: QualityOperation[]
  held: HeldItem[]
}

const DECISIONS: QualityDecision[] = ['ACCEPT', 'HOLD', 'REJECT', 'NO_CHANGE']
const OPERATIONS: QualityOperationType[] = [
  'add',
  'replace',
  'normalize',
  'relationship-add',
  'no-change',
  'hold',
]
const RECORD_TYPES: QualityRecordType[] = [
  'species',
  'plant',
  'coral',
  'invertebrate',
  'equipment',
  'problem',
]

export function validateUnitBasis(unit: string, value: string): string[] {
  const issues: string[] = []
  const normalized = value.toLowerCase()
  if (unit === 'SG' && (normalized.includes('‰') || normalized.includes('ppt') || normalized.includes('per mille'))) {
    issues.push('SG value must not be mixed with ‰/ppt')
  }
  if (unit === 'dKH' && (normalized.includes('°dh') || normalized.includes('odh') || normalized.includes('gh'))) {
    issues.push('dKH value must not be equated with °dH/GH')
  }
  if (unit === '‰' && normalized.includes('sg')) {
    issues.push('‰ value must not be mixed with SG')
  }
  return issues
}

export function validateRelationshipOperation(operation: QualityOperation): string[] {
  if (operation.operation !== 'relationship-add') return []
  const issues: string[] = []
  if (!operation.proposedValue) issues.push(`${operation.id}: relationship target is empty`)
  if (operation.proposedValue && operation.proposedValue === operation.recordId) {
    issues.push(`${operation.id}: relationship cannot target the same record`)
  }
  if (!RECORD_TYPES.includes(operation.recordType)) {
    issues.push(`${operation.id}: invalid relationship source type`)
  }
  return issues
}

export function validateOperation(
  operation: QualityOperation,
  registry?: { sourceId: string; url: string; sourceType: string; accessedAt: string; supportedClaimKeys: string[] }[]
): string[] {
  const issues: string[] = []
  if (!operation.id) issues.push('operation is missing id')
  if (!RECORD_TYPES.includes(operation.recordType)) issues.push(`${operation.id}: invalid recordType`)
  if (!operation.recordId) issues.push(`${operation.id}: missing recordId`)
  if (!operation.fieldPath) issues.push(`${operation.id}: missing fieldPath`)
  if (!OPERATIONS.includes(operation.operation)) issues.push(`${operation.id}: invalid operation`)
  if (!DECISIONS.includes(operation.decision)) issues.push(`${operation.id}: invalid decision`)
  if (!operation.scope) issues.push(`${operation.id}: missing scope`)
  if (!operation.limitation) issues.push(`${operation.id}: missing limitation`)
  if (!operation.reason) issues.push(`${operation.id}: missing reason`)

  if (operation.reviewerStatus === 'NONE') {
    if (operation.reviewedBy) issues.push(`${operation.id}: reviewer name set without a review`)
    if (operation.lastReviewedAt) issues.push(`${operation.id}: review date set without a review`)
  }
  if (operation.reviewerStatus === 'REVIEWED' && (!operation.reviewedBy || !operation.lastReviewedAt)) {
    issues.push(`${operation.id}: REVIEWED requires a named reviewer and review date`)
  }

  if (operation.decision === 'ACCEPT') {
    if (!operation.sourceId) issues.push(`${operation.id}: ACCEPT requires a sourceId`)
    if (!isAbsoluteHttpUrl(operation.sourceUrl)) {
      issues.push(`${operation.id}: ACCEPT requires an absolute source URL`)
    }
    if (!operation.accessedAt) issues.push(`${operation.id}: ACCEPT requires an access date`)
    if (!operation.confidence || !CONFIDENCE_LEVELS.includes(operation.confidence)) {
      issues.push(`${operation.id}: ACCEPT requires a valid confidence`)
    }
  }

  if (operation.decision === 'NO_CHANGE' && operation.claimKey) {
    if (!operation.sourceId) issues.push(`${operation.id}: claim-level NO_CHANGE requires a sourceId`)
    if (!isAbsoluteHttpUrl(operation.sourceUrl)) {
      issues.push(`${operation.id}: claim-level NO_CHANGE requires an absolute source URL`)
    }
    if (!operation.accessedAt) issues.push(`${operation.id}: claim-level NO_CHANGE requires an access date`)
    if (!operation.confidence || !CONFIDENCE_LEVELS.includes(operation.confidence)) {
      issues.push(`${operation.id}: claim-level NO_CHANGE requires a valid confidence`)
    }
  }

  if (operation.claimKey && operation.sourceId && registry) {
    const source = registry.find((item) => item.sourceId === operation.sourceId)
    if (!source) {
      issues.push(`${operation.id}: source ${operation.sourceId} is missing from the registry`)
    } else if (!source.supportedClaimKeys.includes(operation.claimKey) && !source.supportedClaimKeys.includes('*')) {
      issues.push(`${operation.id}: source ${operation.sourceId} does not support claim ${operation.claimKey}`)
    }
  }

  if (operation.decision === 'HOLD' || operation.decision === 'REJECT') {
    if (!operation.neededEvidence) issues.push(`${operation.id}: held/rejected operation needs neededEvidence`)
  }

  if (operation.decision === 'ACCEPT' && operation.confidence === 'HIGH') {
    if (!operation.sourceId) issues.push(`${operation.id}: HIGH confidence requires a source`)
  }

  issues.push(...validateRelationshipOperation(operation))
  return issues
}

export function validateLedger(ledger: QualityLedger, registry?: Parameters<typeof validateOperation>[1]): string[] {
  const issues: string[] = []
  if (ledger.spec !== 'SPEC27') issues.push('ledger spec must be SPEC27')
  if (!['READY', 'BLOCKED'].includes(ledger.dataMutationStatus)) issues.push('invalid dataMutationStatus')
  const ids = new Set<string>()
  const acceptedKeys = new Set<string>()

  for (const record of ledger.selectedBatch) {
    if (!RECORD_TYPES.includes(record.recordType)) issues.push(`selectedBatch: invalid type ${record.recordType}`)
    if (!record.recordId) issues.push('selectedBatch: missing recordId')
    if (!['A', 'B', 'C', 'D'].includes(record.batch)) issues.push(`selectedBatch ${record.recordId}: invalid batch`)
  }

  for (const operation of ledger.operations) {
    if (ids.has(operation.id)) issues.push(`duplicate operation id ${operation.id}`)
    ids.add(operation.id)
    issues.push(...validateOperation(operation, registry))
    if (operation.decision === 'ACCEPT') {
      const key = `${operation.recordType}:${operation.recordId}:${operation.fieldPath}`
      if (acceptedKeys.has(key)) issues.push(`duplicate accepted operation for ${key}`)
      acceptedKeys.add(key)
    }
  }

  for (const held of ledger.held) {
    if (!held.reason) issues.push(`held ${held.id}: missing reason`)
    if (!held.neededEvidence) issues.push(`held ${held.id}: missing neededEvidence`)
    if (!held.fieldPath) issues.push(`held ${held.id}: missing fieldPath`)
  }

  if (ledger.dataMutationStatus === 'READY' && !ledger.operations.some((op) => op.decision === 'ACCEPT')) {
    issues.push('READY ledger has no ACCEPT operation')
  }

  return issues
}

export function summarizeLedger(ledger: QualityLedger): {
  selected: number
  accepted: number
  held: number
  rejected: number
  unchanged: number
} {
  return {
    selected: ledger.selectedBatch.length,
    accepted: ledger.operations.filter((op) => op.decision === 'ACCEPT').length,
    held: ledger.operations.filter((op) => op.decision === 'HOLD').length,
    rejected: ledger.operations.filter((op) => op.decision === 'REJECT').length,
    unchanged: ledger.operations.filter((op) => op.decision === 'NO_CHANGE').length,
  }
}
