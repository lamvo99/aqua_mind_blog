import { SPEC24_SOURCES, DIFFICULTY_PILOTS, TRIAGE_PILOTS, XENIA_PILOT } from './spec24-fixtures'
import type { HeldItem, QualityLedger, QualityOperation } from '../quality/ledger'

const source = (sourceId: string | undefined) =>
  SPEC24_SOURCES.find((item) => item.sourceId === sourceId)

const xeniaHoldReasons: Record<string, string> = {
  nitrate: 'Conflicting hobby ranges and a nutrient-poor laboratory culture; SPEC24.2 leaves this unresolved.',
  phosphate: 'Hobby range conflicts with experimental enrichment; no universal target is established.',
  par: 'Sources disagree (50–150 vs 100–200; laboratory ~100); no single target may be averaged.',
  reefSafety: 'No source defines a general reef-safe meaning; only overgrowth/competition caveats are supported.',
}

const xeniaHeldKeys = new Set(Object.keys(xeniaHoldReasons))

const xeniaOperations: QualityOperation[] = XENIA_PILOT.careConfidence.map((claim) => {
  const firstSource = source(claim.sourceIds?.[0])
  const held = xeniaHeldKeys.has(claim.claimKey)
  return {
    id: `XEN-${claim.claimKey.toUpperCase()}`,
    recordType: 'coral',
    recordId: 'xenia-spp',
    fieldPath: `careConfidence.${claim.claimKey}`,
    operation: held ? 'hold' : 'no-change',
    oldValue: claim.displayValue || claim.note || '(existing claim)',
    proposedValue: claim.displayValue || claim.note || '(existing claim)',
    claimKey: claim.claimKey,
    sourceId: firstSource?.sourceId,
    sourceUrl: firstSource?.url,
    sourcePublisher: firstSource?.publisher,
    sourceType: firstSource?.sourceType,
    accessedAt: firstSource?.accessedAt,
    scope: 'Xenia spp. genus-level local draft; laboratory conditions separated from hobby targets',
    limitation: firstSource?.limitations || claim.note || 'Existing claim limitation',
    confidence: claim.confidence,
    reviewerStatus: 'NONE',
    reviewedBy: null,
    lastReviewedAt: null,
    decision: held ? 'HOLD' : 'NO_CHANGE',
    reason: held
      ? xeniaHoldReasons[claim.claimKey]
      : 'Existing SPEC24.1 source-supported claim; no factual change is proposed.',
    neededEvidence: held ? 'Direct source support for the exact claim, or a qualified specialist review.' : undefined,
  }
})

const difficultyOperations: QualityOperation[] = DIFFICULTY_PILOTS.filter((item) =>
  ['oscar', 'koi'].includes(item.slug)
).flatMap((item) => {
  const sourceId = item.sourceIds[0]
  const firstSource = source(sourceId)
  const base = {
    recordType: 'species' as const,
    recordId: item.slug,
    sourceId: firstSource?.sourceId,
    sourceUrl: firstSource?.url,
    sourcePublisher: firstSource?.publisher,
    sourceType: firstSource?.sourceType,
    accessedAt: firstSource?.accessedAt,
    scope: `${item.name} difficulty context; stored enum ${item.storedDifficulty} retained`,
    limitation: firstSource?.limitations || item.note,
    confidence: item.confidence,
    reviewerStatus: 'NONE' as const,
    reviewedBy: null,
    lastReviewedAt: null,
  }
  return [
    {
      ...base,
      id: `DIFF-${item.slug.toUpperCase()}-CONTEXT`,
      fieldPath: 'difficultyContext',
      operation: 'no-change',
      oldValue: item.context,
      proposedValue: item.context,
      claimKey: 'difficulty',
      decision: 'NO_CHANGE',
      reason: 'Existing local difficulty context; no enum change or production edit is proposed.',
    },
    {
      ...base,
      id: `DIFF-${item.slug.toUpperCase()}-EXCLUSIONS`,
      fieldPath: 'notRecommendedFor',
      operation: 'no-change',
      oldValue: item.notRecommendedFor.join('; '),
      proposedValue: item.notRecommendedFor.join('; '),
      claimKey: 'difficulty',
      decision: 'NO_CHANGE',
      reason: 'Existing contextual exclusions; no factual change is proposed.',
    },
    {
      ...base,
      id: `DIFF-${item.slug.toUpperCase()}-CONFIDENCE`,
      fieldPath: 'difficultyConfidence',
      operation: 'no-change',
      oldValue: item.confidence,
      proposedValue: item.confidence,
      claimKey: 'difficulty',
      decision: 'NO_CHANGE',
      reason: 'Existing confidence value; no promotion or reviewer metadata is proposed.',
    },
    {
      ...base,
      id: `DIFF-${item.slug.toUpperCase()}-ENUM`,
      fieldPath: 'difficulty',
      operation: 'hold',
      oldValue: item.storedDifficulty,
      proposedValue: null,
      claimKey: 'difficulty',
      decision: 'HOLD',
      reason:
        item.slug === 'oscar'
          ? 'The stored Beginner enum is contested; Intermediate is more defensible but requires a separate enum-change approval.'
          : 'The stored Beginner enum is only qualified for pond keeping; an aquarium-context change requires separate approval.',
      neededEvidence: 'Separate enum-change decision and named editorial approval; do not infer an enum from context copy.',
    },
  ] as QualityOperation[]
})

const problemOperations: QualityOperation[] = TRIAGE_PILOTS.flatMap((record) => [
  {
    id: `PROB-${record.slug.toUpperCase()}-GENERAL`,
    recordType: 'problem',
    recordId: record.slug,
    fieldPath: 'triage.symptoms|causes|whatToCheck|whatNotToDo',
    operation: 'no-change',
    oldValue: 'Existing legacy general-information copy',
    proposedValue: 'Existing legacy general-information copy',
    scope: `${record.title} general-information draft`,
    limitation: 'Not treatment guidance; legacy (E1) markers remain unresolved.',
    reviewerStatus: 'NONE',
    reviewedBy: null,
    lastReviewedAt: null,
    decision: 'NO_CHANGE',
    reason: 'SPEC24.2 reviewed the general-information draft; no factual edit is proposed in SPEC27.',
  },
  {
    id: `PROB-${record.slug.toUpperCase()}-HELD`,
    recordType: 'problem',
    recordId: record.slug,
    fieldPath: 'triage.treatment|recovery|monitoring|escalation|prevention|urgency',
    operation: 'hold',
    oldValue: 'Not verified / not researched',
    proposedValue: null,
    scope: `${record.title} high-risk triage fields`,
    limitation: 'Treatment, recovery and escalation require authoritative evidence and specialist review.',
    reviewerStatus: 'NONE',
    reviewedBy: null,
    lastReviewedAt: null,
    decision: 'HOLD',
    reason: 'SPEC24.2 holds these fields; SPEC27 must not fill them with generic advice.',
    neededEvidence:
      'Aquatic-health evidence and a qualified specialist review for treatment, escalation, recovery, monitoring and prevention.',
  },
])

const relationshipHeld: HeldItem = {
  id: 'HELD-RELATIONSHIPS',
  recordType: 'species',
  recordId: 'cross-record-relationship-backlog',
  fieldPath: 'relationships.species-plant|invertebrate|coral',
  reason:
    'No safe local dataset/export is available for the selected relationship backlog; shared category or water parameters are not proof of compatibility.',
  neededEvidence:
    'A current local read-only export of the selected records plus an explicit biological/editorial basis for each proposed edge.',
  sourceIds: [],
}

export const SPEC27_QUALITY_LEDGER: QualityLedger = {
  spec: 'SPEC27',
  date: '2026-11-02',
  dataMutationStatus: 'BLOCKED',
  selectedBatch: [
    {
      recordType: 'coral',
      recordId: 'xenia-spp',
      batch: 'A',
      reason: 'Existing SPEC24 high-risk coral pilot with a complete source/claim matrix.',
    },
    {
      recordType: 'species',
      recordId: 'oscar',
      batch: 'B',
      reason: 'Existing SPEC24.2 difficulty pilot with S7 context; no enum change is permitted here.',
    },
    {
      recordType: 'species',
      recordId: 'koi',
      batch: 'B',
      reason: 'Existing SPEC24.2 difficulty pilot with S8/S9 pond context and source conflicts.',
    },
    ...TRIAGE_PILOTS.map((record) => ({
      recordType: 'problem' as const,
      recordId: record.slug,
      batch: 'D' as const,
      reason: 'Existing SPEC24.2 general-information draft; treatment and urgency remain held.',
    })),
  ],
  operations: [...xeniaOperations, ...difficultyOperations, ...problemOperations],
  held: [
    {
      id: 'HELD-XEN-NITRATE',
      recordType: 'coral',
      recordId: 'xenia-spp',
      fieldPath: 'careConfidence.nitrate',
      claimKey: 'nitrate',
      reason: xeniaHoldReasons.nitrate,
      neededEvidence: 'Reconciled hobby ranges and an applicable measurement context.',
      sourceIds: ['S3', 'S4', 'S6'],
    },
    {
      id: 'HELD-XEN-PHOSPHATE',
      recordType: 'coral',
      recordId: 'xenia-spp',
      fieldPath: 'careConfidence.phosphate',
      claimKey: 'phosphate',
      reason: xeniaHoldReasons.phosphate,
      neededEvidence: 'A source that supports an aquarium target without treating experimental enrichment as a target.',
      sourceIds: ['S3', 'S4', 'S6'],
    },
    {
      id: 'HELD-XEN-PAR',
      recordType: 'coral',
      recordId: 'xenia-spp',
      fieldPath: 'careConfidence.par',
      claimKey: 'par',
      reason: xeniaHoldReasons.par,
      neededEvidence: 'A measurement basis and a defensible single target or preserved source-specific ranges.',
      sourceIds: ['S3', 'S4', 'S5', 'S6'],
    },
    {
      id: 'HELD-XEN-REEF',
      recordType: 'coral',
      recordId: 'xenia-spp',
      fieldPath: 'careConfidence.reefSafety',
      claimKey: 'reefSafety',
      reason: xeniaHoldReasons.reefSafety,
      neededEvidence: 'A defined reef-safety meaning and source support; do not infer from absence of predation.',
      sourceIds: ['S2', 'S4', 'S6'],
    },
    {
      id: 'HELD-XEN-SCOPE',
      recordType: 'coral',
      recordId: 'xenia-spp',
      fieldPath: 'taxonomy.speciesApplicability',
      claimKey: 'taxonomy',
      reason: 'The record is genus-level; species-specific laboratory findings cannot be generalised to every Xenia species.',
      neededEvidence: 'Species-level evidence or an explicit genus-level limitation accepted by an editor.',
      sourceIds: ['S1', 'S2', 'S3'],
    },
    {
      id: 'HELD-XEN-PH-ALK',
      recordType: 'coral',
      recordId: 'xenia-spp',
      fieldPath: 'careConfidence.ph|alkalinity',
      claimKey: 'ph',
      reason: 'pH and alkalinity remain low-confidence specialist-review items in SPEC24.2.',
      neededEvidence: 'Aquatic-health/editorial specialist review of the numeric ranges and caveats.',
      sourceIds: ['S4', 'S5', 'S6'],
    },
    {
      id: 'HELD-DIFF-KOI-SIZE',
      recordType: 'species',
      recordId: 'koi',
      fieldPath: 'sizeCm',
      claimKey: 'adultSize',
      reason: 'S8 gives 24–30 inches; S9 gives 80 cm. The source-specific values must not be silently merged.',
      neededEvidence: 'A source-specific size decision or an explicitly preserved range.',
      sourceIds: ['S8', 'S9'],
    },
    relationshipHeld,
  ],
}
