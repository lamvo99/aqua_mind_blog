/**
 * Phase 3 data-quality helpers.
 *
 * Pure, read-only functions shared by the local audit script and regression
 * tests. Nothing here reads or writes Sanity; callers pass plain records.
 */

export type ProblemCategoryStatus = 'missing' | 'canonical' | 'legacy_mapped' | 'unknown'

export const PHASE3_PROBLEM_CATEGORIES = [
  'fish',
  'algae',
  'water_quality',
  'equipment',
  'plant',
  'coral',
  'pest',
  'invertebrate',
  'other',
] as const

export const PHASE3_LEGACY_PROBLEM_CATEGORIES: Record<string, string> = {
  water: 'water_quality',
  plants: 'plant',
}

export interface ProblemCategoryAudit {
  raw: string | null
  canonical: string | null
  status: ProblemCategoryStatus
  ambiguous: boolean
  reason: string
}

export function auditProblemCategory(value?: string | null): ProblemCategoryAudit {
  const raw = typeof value === 'string' && value.trim() ? value.trim() : null
  if (!raw) {
    return {
      raw: null,
      canonical: null,
      status: 'missing',
      ambiguous: false,
      reason: 'No category value is stored.',
    }
  }
  if ((PHASE3_PROBLEM_CATEGORIES as readonly string[]).includes(raw)) {
    return {
      raw,
      canonical: raw,
      status: 'canonical',
      ambiguous: false,
      reason: 'Value is already in the canonical problem vocabulary.',
    }
  }
  const legacy = PHASE3_LEGACY_PROBLEM_CATEGORIES[raw]
  if (legacy) {
    return {
      raw,
      canonical: legacy,
      status: 'legacy_mapped',
      ambiguous: false,
      reason: `Legacy value "${raw}" maps unambiguously to "${legacy}" in the existing UI.`,
    }
  }
  return {
    raw,
    canonical: null,
    status: 'unknown',
    ambiguous: true,
    reason: `Value "${raw}" is outside the canonical and documented legacy vocabularies; editorial decision required.`,
  }
}

export type VietnamEvidenceClass =
  | 'explicit_native_field'
  | 'explicit_region_value'
  | 'text_mention_only'
  | 'introduced_range_mention'
  | 'no_vietnam_evidence'

export interface VietnamEvidenceInput {
  origin?: string | null
  region?: string | null
  nativeRange?: string | null
  distribution?: string | null
  locality?: string | null
  introducedRange?: string | null
}

export interface VietnamEvidenceAudit {
  evidenceClass: VietnamEvidenceClass
  mentionedFields: string[]
  candidateRegion: string | null
  candidateNativeRange: string | null
  confidence: 'high' | 'medium' | 'none'
  reviewStatus: 'ready_for_human_approval' | 'needs_editorial_review' | 'insufficient_evidence' | 'not_applicable'
  reason: string
}

export function stripDiacritics(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/\u0111/g, 'd')
    .replace(/\u0110/g, 'D')
}

export function normalizeAuditText(value?: string | null): string {
  return stripDiacritics(String(value || ''))
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

function mentionsVietnam(value?: string | null): boolean {
  return /\bviet\s*nam\b/.test(normalizeAuditText(value))
}

export function auditVietnamEvidence(record: VietnamEvidenceInput): VietnamEvidenceAudit {
  const fields: Array<[string, string | null | undefined]> = [
    ['origin', record.origin],
    ['region', record.region],
    ['nativeRange', record.nativeRange],
    ['distribution', record.distribution],
    ['locality', record.locality],
    ['introducedRange', record.introducedRange],
  ]
  const mentionedFields = fields.filter(([, value]) => mentionsVietnam(value)).map(([name]) => name)
  const introduced = mentionedFields.includes('introducedRange')
  const explicitNative = mentionedFields.some((field) => ['nativeRange', 'locality'].includes(field))
  const explicitRegion = mentionedFields.includes('region') && normalizeAuditText(record.region) === 'vietnam'

  if (introduced) {
    return {
      evidenceClass: 'introduced_range_mention',
      mentionedFields,
      candidateRegion: null,
      candidateNativeRange: null,
      confidence: 'none',
      reviewStatus: 'needs_editorial_review',
      reason: 'Vietnam appears in an introduced/invasive range field; this must not be treated as native range.',
    }
  }
  if (explicitNative) {
    return {
      evidenceClass: 'explicit_native_field',
      mentionedFields,
      candidateRegion: 'Vietnam',
      candidateNativeRange: 'Vietnam',
      confidence: 'high',
      reviewStatus: 'ready_for_human_approval',
      reason: 'An explicit native-range or locality field mentions Vietnam; verify the cited source before publishing.',
    }
  }
  if (explicitRegion) {
    return {
      evidenceClass: 'explicit_region_value',
      mentionedFields,
      candidateRegion: 'Vietnam',
      candidateNativeRange: null,
      confidence: 'medium',
      reviewStatus: 'needs_editorial_review',
      reason: 'The region field is exactly Vietnam; confirm whether the intended meaning is country, native range, or trade origin.',
    }
  }
  if (mentionedFields.includes('origin') || mentionedFields.includes('distribution')) {
    return {
      evidenceClass: 'text_mention_only',
      mentionedFields,
      candidateRegion: null,
      candidateNativeRange: null,
      confidence: 'none',
      reviewStatus: 'insufficient_evidence',
      reason: 'Vietnam appears only in free-text origin/distribution; this is a country mention, not proof of native range.',
    }
  }
  return {
    evidenceClass: 'no_vietnam_evidence',
    mentionedFields,
    candidateRegion: null,
    candidateNativeRange: null,
    confidence: 'none',
    reviewStatus: 'not_applicable',
    reason: 'No Vietnam mention was found in the audited fields.',
  }
}

export type EquipmentApplicability = 'applicable' | 'not_applicable' | 'unknown'
export type EquipmentFieldState = 'populated' | 'missing' | 'not_applicable' | 'missing_unknown_applicability'

export function isAuditValuePresent(value: unknown): boolean {
  if (value === null || value === undefined) return false
  if (typeof value === 'string') return value.trim().length > 0
  if (Array.isArray(value)) return value.length > 0
  if (typeof value === 'object') return Object.keys(value as Record<string, unknown>).length > 0
  return true
}

export function equipmentApplicability(
  category: string | null | undefined,
  field: 'brand' | 'model' | 'waterType' | 'flowRateLh' | 'powerW' | 'tankSize'
): EquipmentApplicability {
  const normalized = String(category || '').trim()
  if (field === 'brand' || field === 'model') return 'applicable'
  if (field === 'waterType') return 'unknown'
  if (field === 'flowRateLh') {
    if (['Filter', 'Pump'].includes(normalized)) return 'applicable'
    if (['Light', 'Heater', 'CO₂ System', 'Substrate', 'Test Kit'].includes(normalized)) return 'not_applicable'
    return 'unknown'
  }
  if (field === 'powerW') {
    if (['Filter', 'Pump', 'Light', 'Heater', 'CO₂ System'].includes(normalized)) return 'applicable'
    if (['Substrate', 'Test Kit'].includes(normalized)) return 'not_applicable'
    return 'unknown'
  }
  if (field === 'tankSize') {
    if (['Filter', 'Pump', 'Light', 'Heater', 'CO₂ System'].includes(normalized)) return 'applicable'
    if (['Substrate', 'Test Kit'].includes(normalized)) return 'not_applicable'
    return 'unknown'
  }
  return 'unknown'
}

export function auditEquipmentField(
  value: unknown,
  applicability: EquipmentApplicability
): EquipmentFieldState {
  if (applicability === 'not_applicable') return 'not_applicable'
  if (isAuditValuePresent(value)) return 'populated'
  return applicability === 'unknown' ? 'missing_unknown_applicability' : 'missing'
}

export interface MatchEntity {
  type: string
  title: string
  slug?: string | null
  href?: string | null
  scientificName?: string | null
  aliases?: string[] | null
  localNames?: string[] | null
}

export type WorkbookMatchStatus =
  | 'exact_match'
  | 'strong_candidate'
  | 'weak_candidate'
  | 'no_match'
  | 'false_match_rejected'
  | 'requires_human_review'

export interface WorkbookMatchResult {
  status: WorkbookMatchStatus
  entity: MatchEntity | null
  confidence: number
  reason: string
  rejected: Array<{ entity: MatchEntity; reason: string }>
}

const GENERIC_TOKENS = new Set([
  'aquarium', 'fish', 'fishes', 'shrimp', 'plant', 'plants', 'coral', 'corals',
  'water', 'tank', 'filter', 'light', 'pump', 'heater', 'substrate', 'equipment',
  'care', 'guide', 'introduction', 'beginner', 'advanced', 'setup', 'species',
  'ca', 'tom', 'cay', 'ho', 'cach', 'huong', 'dan', 'cho', 'nguoi', 'moi',
  'va', 'cua', 'trong', 'nuoi', 'loai', 'bai', 'viet', 'review', 'series',
])

function significantTokens(value: string): string[] {
  return normalizeAuditText(value)
    .split(' ')
    .filter((token) => token.length >= 3 && !GENERIC_TOKENS.has(token))
}

function hasPhrase(haystack: string, needle: string): boolean {
  if (!needle) return false
  return ` ${haystack} `.includes(` ${needle} `)
}

function isBettaEntity(entity: MatchEntity): boolean {
  const sci = normalizeAuditText(entity.scientificName)
  return sci.startsWith('betta ') || normalizeAuditText(entity.title).includes('betta')
}

function isKoiEntity(entity: MatchEntity): boolean {
  const sci = normalizeAuditText(entity.scientificName)
  return normalizeAuditText(entity.title) === 'koi' || sci === 'cyprinus rubrofuscus' || sci === 'cyprinus carpio'
}

function isArowanaEntity(entity: MatchEntity): boolean {
  return normalizeAuditText(entity.title).includes('arowana') || normalizeAuditText(entity.scientificName).startsWith('scleropages ')
}

function conflictReason(topic: string, entity: MatchEntity): string | null {
  const t = normalizeAuditText(topic)
  const title = normalizeAuditText(entity.title)
  const sci = normalizeAuditText(entity.scientificName)
  const bettaTopic = /\bbetta\b/.test(t)
  const koiTopic = /\bkoi\b/.test(t) && !bettaTopic
  const shrimpTopic = /\bshrimp\b/.test(t) || /\btom\b/.test(t)
  const vampireTopic = /\bvampire\b/.test(t)
  const crabTopic = /\bcrab\b/.test(t) || /\bcua\b/.test(t)
  const vampireShrimpTopic = vampireTopic && (shrimpTopic || !crabTopic)
  const coralTopic = /\bcoral\b/.test(t) || /\bsan ho\b/.test(t)
  const fishTopic = /\bfish\b/.test(t) || /\bca\b/.test(t)

  if (bettaTopic && !isBettaEntity(entity)) {
    return `Betta topic cannot be satisfied by non-Betta entity "${entity.title}".`
  }
  if (koiTopic && !isKoiEntity(entity)) {
    return `Koi topic cannot be satisfied by non-Koi entity "${entity.title}".`
  }
  if (vampireShrimpTopic && !title.includes('vampire shrimp') && sci !== 'atya gabonensis') {
    return `Vampire Shrimp topic cannot be satisfied by "${entity.title}".`
  }
  if (shrimpTopic && entity.type === 'species' && !sci.startsWith('betta ')) {
    return `Shrimp topic cannot be satisfied by fish species "${entity.title}".`
  }
  if (coralTopic && !['coral'].includes(entity.type) && !sci.includes('coral')) {
    return `Coral topic cannot be satisfied by non-coral entity "${entity.title}".`
  }
  if (fishTopic && ['plant', 'coral', 'equipment'].includes(entity.type)) {
    return `Fish topic cannot be satisfied by ${entity.type} entity "${entity.title}".`
  }
  return null
}

function candidateNames(entity: MatchEntity): string[] {
  return [entity.title, ...(entity.aliases || []), ...(entity.localNames || [])]
    .map((value) => normalizeAuditText(value))
    .filter((value) => value.length >= 4)
}

type OverlapLevel = 0 | 1 | 2 | 3

function entityOverlap(normalizedTopic: string, topicTokens: Set<string>, entity: MatchEntity): OverlapLevel {
  const sci = normalizeAuditText(entity.scientificName)
  if (sci && !sci.endsWith(' sp') && sci.length >= 6 && hasPhrase(normalizedTopic, sci)) return 3
  if (candidateNames(entity).some((name) => hasPhrase(normalizedTopic, name))) return 2
  const entityTokens = new Set(significantTokens([entity.title, ...(entity.aliases || []), ...(entity.localNames || [])].join(' ')))
  const shared = [...entityTokens].filter((token) => topicTokens.has(token))
  const coverage = entityTokens.size ? shared.length / entityTokens.size : 0
  return shared.length >= 2 && coverage >= 0.5 ? 1 : 0
}

function highRiskGuardPair(topic: string, entity: MatchEntity): boolean {
  const t = normalizeAuditText(topic)
  const bettaTopic = /\bbetta\b/.test(t)
  const shrimpTopic = /\bshrimp\b/.test(t) || /\btom\b/.test(t)
  const crabTopic = /\bcrab\b/.test(t) || /\bcua\b/.test(t)
  const vampireShrimpTopic = /\bvampire\b/.test(t) && (shrimpTopic || !crabTopic)
  return (
    (bettaTopic && isKoiEntity(entity)) ||
    (vampireShrimpTopic && isArowanaEntity(entity))
  )
}

export function matchWorkbookTopic(topic: string, entities: MatchEntity[]): WorkbookMatchResult {
  const normalizedTopic = normalizeAuditText(topic)
  if (!normalizedTopic) {
    return { status: 'no_match', entity: null, confidence: 0, reason: 'Empty topic title.', rejected: [] }
  }

  const topicTokens = new Set(significantTokens(topic))
  const rejected: Array<{ entity: MatchEntity; reason: string; overlap: OverlapLevel }> = []
  const eligible: MatchEntity[] = []
  for (const entity of entities) {
    const overlap = entityOverlap(normalizedTopic, topicTokens, entity)
    const reason = conflictReason(topic, entity)
    if (reason) {
      // Keep guard evidence only when there is real topical overlap, plus the
      // known high-risk pairs that previously produced false HIGH matches.
      if (overlap > 0 || highRiskGuardPair(topic, entity)) {
        rejected.push({ entity, reason, overlap: overlap || 1 })
      }
    } else {
      eligible.push(entity)
    }
  }

  const scientificMatches = eligible.filter((entity) => {
    const sci = normalizeAuditText(entity.scientificName)
    if (!sci || sci.endsWith(' sp') || sci.length < 6) return false
    return hasPhrase(normalizedTopic, sci)
  })
  if (scientificMatches.length === 1) {
    return {
      status: 'exact_match',
      entity: scientificMatches[0],
      confidence: 1,
      reason: `Scientific name "${scientificMatches[0].scientificName}" appears exactly in the topic.`,
      rejected,
    }
  }
  if (scientificMatches.length > 1) {
    return {
      status: 'requires_human_review',
      entity: null,
      confidence: 0.3,
      reason: `Scientific name is shared by ${scientificMatches.length} records; identity requires human review.`,
      rejected,
    }
  }

  const knownGenera = new Set(
    entities
      .map((entity) => normalizeAuditText(entity.scientificName).split(' ')[0])
      .filter((genus) => genus.length >= 5)
  )
  const binomials = [...topic.matchAll(/\b([A-Z][a-z]{2,})\s+([a-z][a-z-]{3,})\b/g)]
    .map((match) => normalizeAuditText(`${match[1]} ${match[2]}`))
  const unknownBinomial = binomials.find((binomial) => knownGenera.has(binomial.split(' ')[0]))
  if (unknownBinomial) {
    return {
      status: 'no_match',
      entity: null,
      confidence: 0,
      reason: `Topic names a scientific binomial not present in the content inventory (${unknownBinomial}); treat as a true gap, not genus-level coverage.`,
      rejected,
    }
  }

  const nameMatches = eligible.filter((entity) =>
    candidateNames(entity).some((name) => hasPhrase(normalizedTopic, name))
  )
  const uniqueNameMatches = Array.from(new Map(nameMatches.map((entity) => [`${entity.type}:${entity.slug || entity.title}`, entity])).values())
  if (uniqueNameMatches.length === 1) {
    return {
      status: 'strong_candidate',
      entity: uniqueNameMatches[0],
      confidence: 0.8,
      reason: 'An exact common, local, or alias name appears in the topic; confirm same subject and reader intent.',
      rejected,
    }
  }
  if (uniqueNameMatches.length > 1) {
    return {
      status: 'requires_human_review',
      entity: null,
      confidence: 0.3,
      reason: `${uniqueNameMatches.length} records share an exact name match; the topic is ambiguous.`,
      rejected,
    }
  }

  const genusMatches = eligible.filter((entity) => {
    const sci = normalizeAuditText(entity.scientificName)
    const genus = sci.split(' ')[0]
    return genus.length >= 5 && sci.includes(' ') && !sci.endsWith(' sp') && hasPhrase(normalizedTopic, genus)
  })
  const uniqueGenera = Array.from(new Map(genusMatches.map((entity) => [normalizeAuditText(entity.scientificName).split(' ')[0], entity])).values())
  if (uniqueGenera.length === 1 && genusMatches.length === 1) {
    return {
      status: 'weak_candidate',
      entity: genusMatches[0],
      confidence: 0.45,
      reason: `Only the genus "${genusMatches[0].scientificName?.split(' ')[0]}" appears; species identity requires human review.`,
      rejected,
    }
  }
  if (genusMatches.length > 1) {
    return {
      status: 'requires_human_review',
      entity: null,
      confidence: 0.3,
      reason: `The topic names a genus shared by ${genusMatches.length} records; species identity requires human review.`,
      rejected,
    }
  }

  const scored = eligible
    .map((entity) => {
      const entityTokens = new Set(significantTokens([entity.title, ...(entity.aliases || []), ...(entity.localNames || [])].join(' ')))
      const shared = [...entityTokens].filter((token) => topicTokens.has(token))
      const coverage = entityTokens.size ? shared.length / entityTokens.size : 0
      return { entity, shared, coverage }
    })
    .filter((item) => item.shared.length >= 2 && item.coverage >= 0.5)
    .sort((a, b) => b.shared.length - a.shared.length || a.entity.title.localeCompare(b.entity.title))

  if (scored.length > 0) {
    const top = scored[0]
    const tied = scored.filter((item) => item.shared.length === top.shared.length)
    if (tied.length > 1) {
      return {
        status: 'requires_human_review',
        entity: null,
        confidence: 0.3,
        reason: `${tied.length} records share ${top.shared.length} significant tokens; broad overlap is not sufficient.`,
        rejected,
      }
    }
    return {
      status: 'weak_candidate',
      entity: top.entity,
      confidence: 0.5,
      reason: `Weak token overlap (${top.shared.length} tokens, ${Math.round(top.coverage * 100)}% entity coverage); not confirmed coverage.`,
      rejected,
    }
  }

  if (rejected.length > 0) {
    return {
      status: 'false_match_rejected',
      entity: null,
      confidence: 0,
      reason: `Overlapping candidates were rejected by identity/type guardrails (${rejected.length}).`,
      rejected,
    }
  }

  return { status: 'no_match', entity: null, confidence: 0, reason: 'No entity identity, name, alias, or safe token overlap was found.', rejected }
}

export function csvEscape(value: unknown): string {
  const text = value === null || value === undefined ? '' : String(value)
  if (/[",\r\n]/.test(text)) return `"${text.replace(/"/g, '""')}"`
  return text
}

export function toCsv(rows: Array<Record<string, unknown>>, columns: string[]): string {
  const lines = [columns.map(csvEscape).join(',')]
  for (const row of rows) {
    lines.push(columns.map((column) => csvEscape(row[column])).join(','))
  }
  return `${lines.join('\n')}\n`
}

/** Static setup collections copied from lib/collections.ts; a regression test keeps them aligned. */
export const PHASE3_SETUP_COLLECTIONS = [
  { slug: 'beginner-freshwater', title: 'Beginner freshwater aquarium', href: '/collections/beginner-freshwater' },
  { slug: 'nano-aquarium', title: 'Nano aquarium', href: '/collections/nano-aquarium' },
  { slug: 'low-tech-planted', title: 'Low-tech planted aquarium', href: '/collections/low-tech-planted' },
  { slug: 'shrimp-aquarium', title: 'Shrimp aquarium', href: '/collections/shrimp-aquarium' },
  { slug: 'beginner-reef', title: 'Beginner reef aquarium', href: '/collections/beginner-reef' },
  { slug: 'soft-coral', title: 'Soft coral aquarium', href: '/collections/soft-coral' },
  { slug: 'nano-marine', title: 'Nano marine aquarium', href: '/collections/nano-marine' },
  { slug: 'beginner-invertebrates', title: 'Beginner invertebrates', href: '/collections/beginner-invertebrates' },
]
