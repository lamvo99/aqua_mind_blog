import { describe, it, expect } from 'vitest'
import fs from 'node:fs'
import path from 'node:path'
import {
  auditEquipmentField,
  auditProblemCategory,
  auditVietnamEvidence,
  equipmentApplicability,
  matchWorkbookTopic,
  normalizeAuditText,
  PHASE3_SETUP_COLLECTIONS,
  toCsv,
  type MatchEntity,
} from '@/lib/phase3-data-quality'
import { deriveTriageCoverage, validateTriageSafety } from '@/lib/problem-triage'
import { normalizeProblemCategory } from '@/lib/problem-taxonomy'
import { SETUP_COLLECTION_META } from '@/lib/collections'

const entities: MatchEntity[] = [
  { type: 'species', title: 'Koi', slug: 'koi', scientificName: 'Cyprinus rubrofuscus', aliases: ['Koi'] },
  { type: 'invertebrate', title: 'Cherry Shrimp (Red Trade Form)', slug: 'neon-caridina', scientificName: 'Neocaridina davidi', aliases: ['Cherry Shrimp'] },
  { type: 'species', title: 'Siamese Fighting Fish', slug: 'betta-splendens', scientificName: 'Betta splendens', aliases: ['Betta'] },
  { type: 'species', title: 'Betta Imbellis', slug: 'betta-imbellis', scientificName: 'Betta imbellis', aliases: ['Betta Imbellis'] },
  { type: 'species', title: 'Asian Arowana', slug: 'scleropages-formosus', scientificName: 'Scleropages formosus', aliases: ['Asian Arowana'] },
  { type: 'invertebrate', title: 'Vampire Shrimp', slug: 'atya-gabonensis', scientificName: 'Atya gabonensis', aliases: ['Vampire Shrimp'] },
  { type: 'invertebrate', title: 'Vampire Crab', slug: 'geosesarma-dennerle', scientificName: 'Geosesarma dennerle', aliases: ['Vampire Crab'] },
]

describe('phase 3 problem category auditing', () => {
  it('keeps canonical values canonical', () => {
    expect(auditProblemCategory('water_quality')).toMatchObject({ status: 'canonical', canonical: 'water_quality', ambiguous: false })
    expect(auditProblemCategory('fish')).toMatchObject({ status: 'canonical', canonical: 'fish' })
  })

  it('maps documented legacy values without ambiguity', () => {
    expect(auditProblemCategory('water')).toMatchObject({ status: 'legacy_mapped', canonical: 'water_quality', ambiguous: false })
    expect(auditProblemCategory('plants')).toMatchObject({ status: 'legacy_mapped', canonical: 'plant', ambiguous: false })
    expect(normalizeProblemCategory('water')).toBe('water_quality')
    expect(normalizeProblemCategory('plants')).toBe('plant')
  })

  it('flags unknown values instead of inventing a category', () => {
    expect(auditProblemCategory('mystery')).toMatchObject({ status: 'unknown', canonical: null, ambiguous: true })
    expect(normalizeProblemCategory('mystery')).toBeUndefined()
    expect(auditProblemCategory(null)).toMatchObject({ status: 'missing', canonical: null })
  })
})

describe('phase 3 problem triage optional-field handling', () => {
  const record = { slug: 'empty-problem', title: 'Empty Problem', category: 'water' }

  it('never invents severity, urgency, or treatment for an empty record', () => {
    const coverage = deriveTriageCoverage(record as any)
    expect(coverage.find((entry) => entry.key === 'treatment')?.state).toBe('NOT_YET_VERIFIED')
    expect(coverage.filter((entry) => entry.key !== 'treatment').every((entry) => entry.state === 'NOT_YET_RESEARCHED')).toBe(true)
    expect(validateTriageSafety(record as any)).toEqual([])
  })

  it('keeps populated triage sections as draft-in-review without review evidence', () => {
    const coverage = deriveTriageCoverage({
      ...record,
      symptoms: [{ _type: 'block', children: [] }],
      severity: 'HIGH',
      coverageNotes: { severity: 'Draft classification pending review.' },
    } as any)
    expect(coverage.find((entry) => entry.key === 'symptoms')?.state).toBe('DRAFT_IN_REVIEW')
    expect(validateTriageSafety({
      ...record,
      severity: 'HIGH',
      coverageNotes: { severity: 'Draft classification pending review.' },
    } as any)).toEqual([])
  })
})

describe('phase 3 equipment missing vs not-applicable handling', () => {
  it('distinguishes populated, missing, and not-applicable values', () => {
    expect(auditEquipmentField('Eheim', equipmentApplicability('Filter', 'brand'))).toBe('populated')
    expect(auditEquipmentField(null, equipmentApplicability('Filter', 'brand'))).toBe('missing')
    expect(equipmentApplicability('Light', 'flowRateLh')).toBe('not_applicable')
    expect(auditEquipmentField(null, equipmentApplicability('Light', 'flowRateLh'))).toBe('not_applicable')
    expect(auditEquipmentField(24, equipmentApplicability('Light', 'powerW'))).toBe('populated')
  })

  it('keeps unknown applicability distinct from a confirmed not-applicable state', () => {
    expect(equipmentApplicability('Other', 'flowRateLh')).toBe('unknown')
    expect(auditEquipmentField(null, equipmentApplicability('Other', 'flowRateLh'))).toBe('missing_unknown_applicability')
    expect(equipmentApplicability('Filter', 'waterType')).toBe('unknown')
  })
})

describe('phase 3 Vietnam evidence classification', () => {
  it('treats free-text origin as a country mention, not native range', () => {
    const result = auditVietnamEvidence({ origin: 'Southeast Asia (Thailand, Cambodia, Việt Nam)' })
    expect(result.evidenceClass).toBe('text_mention_only')
    expect(result.candidateRegion).toBeNull()
    expect(result.reviewStatus).toBe('insufficient_evidence')
  })

  it('separates explicit native fields and introduced ranges', () => {
    expect(auditVietnamEvidence({ nativeRange: 'Vietnam' })).toMatchObject({
      evidenceClass: 'explicit_native_field',
      candidateRegion: 'Vietnam',
      confidence: 'high',
    })
    expect(auditVietnamEvidence({ introducedRange: 'Vietnam' })).toMatchObject({
      evidenceClass: 'introduced_range_mention',
      candidateRegion: null,
      reviewStatus: 'needs_editorial_review',
    })
    expect(auditVietnamEvidence({ origin: 'Amazon Basin' }).evidenceClass).toBe('no_vietnam_evidence')
  })
})

describe('phase 3 workbook matching guardrails', () => {
  it('does not map a Betta topic to Koi or shrimp', () => {
    const result = matchWorkbookTopic('Cá Betta - Giới thiệu toàn diện cho người mới', entities)
    expect(result.entity?.title).not.toBe('Koi')
    expect(result.entity?.type).not.toBe('invertebrate')
    expect(result.status).not.toBe('exact_match')
  })

  it('does not map Vampire Shrimp to Asian Arowana', () => {
    const result = matchWorkbookTopic('Tôm Vampire (tôm ma cà rồng) - Loài khổng lồ', entities)
    expect(result.entity?.title).not.toBe('Asian Arowana')
    expect(result.rejected.some((item) => item.entity.title === 'Asian Arowana')).toBe(true)
    expect(result.status).toBe('false_match_rejected')
  })

  it('matches an exact scientific name', () => {
    const result = matchWorkbookTopic('Betta splendens - Lịch sử, sinh học, nuôi dưỡng', entities)
    expect(result.status).toBe('exact_match')
    expect(result.entity?.slug).toBe('betta-splendens')
  })

  it('does not let the Vampire guard block a Vampire Crab topic', () => {
    const result = matchWorkbookTopic('Cua Vampire - Geosesarma kỳ bí đôi mắt đỏ', entities)
    expect(result.entity?.title).toBe('Vampire Crab')
    expect(result.entity?.title).not.toBe('Vampire Shrimp')
  })

  it('requires human review when an exact name is shared', () => {
    const result = matchWorkbookTopic('Cherry Shrimp - Giới thiệu và phân loại màu sắc', [
      ...entities,
      { type: 'invertebrate', title: 'Cherry Shrimp (Blue Trade Form)', slug: 'blue-cherry', scientificName: 'Neocaridina davidi', aliases: ['Cherry Shrimp'] },
    ])
    expect(result.status).toBe('requires_human_review')
    expect(result.entity).toBeNull()
  })
})

describe('phase 3 deterministic outputs and read-only tooling', () => {
  it('writes deterministic CSV with correct escaping', () => {
    const rows = [{ a: 'x,y', b: 'quote " here', c: 'line\nbreak' }]
    const csv = toCsv(rows, ['a', 'b', 'c'])
    expect(csv).toBe('a,b,c\n"x,y","quote "" here","line\nbreak"\n')
    expect(toCsv(rows, ['a', 'b', 'c'])).toBe(csv)
  })

  it('normalizes Vietnamese diacritics deterministically', () => {
    expect(normalizeAuditText('Cá Bản Địa Việt Nam')).toBe('ca ban dia viet nam')
  })

  it('keeps static setup-collection metadata aligned with the application source', () => {
    expect(PHASE3_SETUP_COLLECTIONS.map((item) => ({ slug: item.slug, title: item.title }))).toEqual(
      SETUP_COLLECTION_META.map((item: { slug: string; title: string }) => ({ slug: item.slug, title: item.title }))
    )
  })

  it('has no Sanity mutation path in Phase 3 audit tooling', () => {
    const files = ['scripts/phase3/audit.mjs', 'lib/phase3-data-quality.ts']
    const forbidden = [/client\.mutate/, /\.commit\(/, /createOrReplace/, /createIfNotExists/, /\.patch\(/, /\.delete\(/, /method:\s*['"](POST|PUT|PATCH|DELETE)['"]/]
    for (const file of files) {
      const source = fs.readFileSync(path.resolve(file), 'utf8')
      for (const pattern of forbidden) expect(pattern.test(source), `${file} matched ${pattern}`).toBe(false)
    }
  })
})
