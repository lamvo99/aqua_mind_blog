import { describe, it, expect } from 'vitest'
import fs from 'node:fs'
import path from 'node:path'
import {
  buildCareClaims,
  getReviewBadge,
  isAbsoluteHttpUrl,
  validateCareEvidence,
  validateEvidenceSource,
  validateNumericCareRange,
  validatePublishClosure,
  type CareConfidenceEntry,
  type EvidenceSourceRecord,
} from '@/lib/care-evidence'
import { SPEC24_SOURCES, XENIA_PILOT } from '@/lib/pilots/spec24-fixtures'

const ROOT = process.cwd()
const read = (p: string) => fs.readFileSync(path.join(ROOT, p), 'utf8')
const source = (overrides: Partial<EvidenceSourceRecord> = {}): EvidenceSourceRecord => ({
  sourceId: 'S99',
  title: 'Test source',
  url: 'https://example.com/source',
  sourceType: 'PEER_REVIEWED',
  accessedAt: '2026-11-01',
  supportedClaimKeys: ['temperature'],
  ...overrides,
})

describe('SPEC 24 — evidence source validation', () => {
  it('accepts the SPEC 23 source registry and absolute URLs', () => {
    expect(SPEC24_SOURCES.map((item) => item.sourceId)).toEqual([
      'S1', 'S2', 'S3', 'S4', 'S5', 'S6', 'S7', 'S8', 'S9',
    ])
    for (const item of SPEC24_SOURCES) {
      expect(validateEvidenceSource(item), item.sourceId).toEqual([])
      expect(isAbsoluteHttpUrl(item.url), item.sourceId).toBe(true)
    }
  })

  it('rejects relative URLs and missing access dates', () => {
    const issues = validateEvidenceSource(source({ url: '/relative/path', accessedAt: '' }))
    expect(issues).toContain('url must be an absolute http(s) URL')
    expect(issues).toContain('accessedAt is required for a reviewed source')
  })

  it('rejects HIGH confidence without a source', () => {
    const claim: CareConfidenceEntry = { claimKey: 'temperature', confidence: 'HIGH', state: 'VERIFIED', sourceIds: [] }
    const issues = validateCareEvidence({
      careBasis: [{ claimKey: 'temperature', basis: 'TARGET' }],
      careConfidence: [claim],
      evidenceSources: [source()],
    })
    expect(issues).toContain('careConfidence.temperature has HIGH confidence without a source')
  })

  it('rejects a source that does not declare support for the claim key', () => {
    const issues = validateCareEvidence({
      careBasis: [{ claimKey: 'ph', basis: 'TARGET' }],
      careConfidence: [{ claimKey: 'ph', confidence: 'MEDIUM', state: 'VERIFIED', sourceIds: ['S99'] }],
      evidenceSources: [source()],
    })
    expect(issues).toContain('source S99 does not declare support for claim ph')
  })

  it('rejects min > max and a numeric claim without unit/basis', () => {
    expect(validateNumericCareRange({ min: 10, max: 5, unit: '°C', basis: 'TARGET' })).toContain(
      'value min must be less than or equal to max'
    )
    expect(validateNumericCareRange({ min: 10, max: 20 })).toEqual([
      'value has a numeric value but no unit',
      'value has a numeric value but no basis',
    ])
  })

  it('does not show a reviewed badge without a real review date', () => {
    expect(getReviewBadge({ reviewStatus: 'REVIEWED' }).show).toBe(false)
    expect(getReviewBadge({ lastReviewedAt: '2026-11-01' }).show).toBe(false)
    expect(getReviewBadge({ reviewStatus: 'REVIEWED', lastReviewedAt: '2026-11-01' }).show).toBe(true)
  })

  it('keeps unverified, not-applicable and not-researched states distinct', () => {
    const claims = buildCareClaims({
      careBasis: [
        { claimKey: 'a', basis: 'UNKNOWN' },
        { claimKey: 'b', basis: 'UNKNOWN' },
        { claimKey: 'c', basis: 'UNKNOWN' },
      ],
      careConfidence: [
        { claimKey: 'a', confidence: 'UNVERIFIED', state: 'UNVERIFIED' },
        { claimKey: 'b', confidence: 'LOW', state: 'NOT_APPLICABLE' },
        { claimKey: 'c', confidence: 'LOW', state: 'NOT_RESEARCHED' },
      ],
    })
    expect(claims.map((claim) => claim.state)).toEqual(['UNVERIFIED', 'NOT_APPLICABLE', 'NOT_RESEARCHED'])
  })
})

describe('SPEC 24 — Xenia pilot claims', () => {
  it('passes the shared evidence validator with no invented source support', () => {
    expect(validateCareEvidence(XENIA_PILOT)).toEqual([])
  })

  it('retains the genus-level identity', () => {
    expect(XENIA_PILOT.slug).toBe('xenia-spp')
    expect(XENIA_PILOT.scientificName).toBe('Xenia spp.')
    const taxonomy = XENIA_PILOT.careConfidence.find((claim) => claim.claimKey === 'taxonomy')
    expect(taxonomy?.displayValue).toContain('Unomia stolonifera')
    expect(taxonomy?.displayValue).toMatch(/genus-level/i)
  })

  it('distinguishes the temperature target from the experimental tolerance', () => {
    const target = XENIA_PILOT.careConfidence.find((claim) => claim.claimKey === 'temperature')
    const tolerance = XENIA_PILOT.careConfidence.find((claim) => claim.claimKey === 'temperatureTolerance')
    expect(target?.displayValue).toBe('24–27 °C')
    expect(target?.note).toContain('not a recommended target')
    expect(tolerance?.displayValue).toContain('26–32 °C')
    expect(tolerance?.note).toContain('never an aquarium target')
  })

  it('keeps salinity in SG and does not mix it with the laboratory ‰ values', () => {
    const salinity = XENIA_PILOT.careConfidence.find((claim) => claim.claimKey === 'salinity')
    expect(salinity?.unit).toBe('SG')
    expect(salinity?.displayValue).toContain('1.023–1.026 SG')
    expect(salinity?.note).toContain('not stated')
    expect(XENIA_PILOT.salinityMin).toBeNull()
    expect(XENIA_PILOT.salinityMax).toBeNull()
  })

  it('preserves the PAR disagreement without averaging it', () => {
    const par = XENIA_PILOT.careConfidence.find((claim) => claim.claimKey === 'par')
    expect(par?.state).toBe('UNVERIFIED')
    expect(par?.confidence).toBe('LOW')
    expect(par?.displayValue).toBeUndefined()
    expect(par?.disagreements?.map((item) => item.value || `${item.min}-${item.max}`)).toEqual([
      '50-150',
      '100-200',
      '100-200',
      '~100 (laboratory culture)',
    ])
    expect(JSON.stringify(par)).not.toContain('75')
    expect(JSON.stringify(par)).not.toContain('175')
  })

  it('keeps flow qualitative with no fabricated velocity', () => {
    const flow = XENIA_PILOT.careConfidence.find((claim) => claim.claimKey === 'flow')
    expect(flow?.displayValue).toBe('Low–moderate, indirect (qualitative)')
    expect(flow?.displayValue).not.toMatch(/\d+\s*(cm\/s|gph|l\/h)/i)
  })

  it('leaves nitrate and phosphate unresolved rather than recommending targets', () => {
    for (const key of ['nitrate', 'phosphate']) {
      const claim = XENIA_PILOT.careConfidence.find((item) => item.claimKey === key)
      expect(claim?.state, key).toBe('UNVERIFIED')
      expect(claim?.displayValue, key).toBeUndefined()
      expect((claim?.disagreements || []).length, key).toBeGreaterThan(0)
    }
  })

  it('makes growth/space risk and conditional difficulty visible', () => {
    expect(XENIA_PILOT.growthRisk).toBe('HIGH')
    expect(XENIA_PILOT.growthRiskNote).toContain('not an aquarium spread rate')
    expect(XENIA_PILOT.difficulty).toBe('Beginner')
    expect(XENIA_PILOT.difficultyContext).toContain('isolation/containment')
  })

  it('does not present reef compatibility as an unconditional guarantee', () => {
    expect(XENIA_PILOT.reefCompatibility).toBe(true)
    expect(XENIA_PILOT.reefSafetyMeaning).toContain('not a guarantee')
    const reef = XENIA_PILOT.careConfidence.find((claim) => claim.claimKey === 'reefSafety')
    expect(reef?.state).toBe('UNVERIFIED')
    expect(reef?.displayValue).toBe('Meaning not established')
  })

  it('leaves lastReviewedAt empty because no editorial review happened', () => {
    expect(XENIA_PILOT.lastReviewedAt).toBeUndefined()
    expect(XENIA_PILOT.reviewStatus).toBe('IN_REVIEW')
  })
})

describe('SPEC 24 — source audit and publish closure', () => {
  it('does not let S5 claim reef safety or S3 claim aquarium growth risk', () => {
    const s5 = SPEC24_SOURCES.find((item) => item.sourceId === 'S5')
    const s3 = SPEC24_SOURCES.find((item) => item.sourceId === 'S3')
    expect(s5?.supportedClaimKeys).not.toContain('reefSafety')
    expect(s3?.supportedClaimKeys).not.toContain('growthRisk')
    expect(s3?.supportedClaimKeys).toContain('growthRate')
    expect(XENIA_PILOT.careConfidence.find((claim) => claim.claimKey === 'reefSafety')?.sourceIds).toEqual([
      'S2', 'S4', 'S6',
    ])
    expect(XENIA_PILOT.careConfidence.find((claim) => claim.claimKey === 'growthRisk')?.sourceIds).toEqual(['S2'])
  })

  it('passes source closure but fails the high-risk review gate while the draft is unreviewed', () => {
    const issues = validatePublishClosure({
      recordId: 'xenia-spp',
      claims: XENIA_PILOT.careConfidence,
      evidenceSources: XENIA_PILOT.evidenceSources,
      registry: SPEC24_SOURCES,
      requireHighRiskReview: true,
    })
    expect(issues.some((issue) => issue.includes('not listed on the record'))).toBe(false)
    expect(issues.some((issue) => issue.includes('does not declare support'))).toBe(false)
    expect(issues.some((issue) => issue.includes('no real review date/status'))).toBe(true)
    expect(issues.some((issue) => issue.includes('no named reviewer'))).toBe(true)
  })

  it('passes the high-risk review gate with a real reviewer and date', () => {
    const issues = validatePublishClosure({
      recordId: 'xenia-spp',
      claims: XENIA_PILOT.careConfidence,
      evidenceSources: XENIA_PILOT.evidenceSources,
      registry: SPEC24_SOURCES,
      requireHighRiskReview: true,
      review: { reviewStatus: 'REVIEWED', lastReviewedAt: '2026-11-01', reviewedBy: 'Named reviewer' },
    })
    expect(issues).toEqual([])
  })

  it('fails closed when a cited source is missing from the record or the registry', () => {
    const issues = validatePublishClosure({
      recordId: 'test-record',
      claims: [{ claimKey: 'temperature', confidence: 'HIGH', state: 'VERIFIED', sourceIds: ['S99'] }],
      evidenceSources: [source({ sourceId: 'S1', supportedClaimKeys: ['temperature'] })],
      registry: [source({ sourceId: 'S1', supportedClaimKeys: ['temperature'] })],
    })
    expect(issues).toContain('test-record: temperature: cited source S99 is not listed on the record')
    expect(issues).toContain('test-record: temperature: cited source S99 is missing from the registry')
  })

  it('rejects duplicate source IDs in the registry and record', () => {
    const duplicated = source({ sourceId: 'S1', supportedClaimKeys: ['temperature'] })
    const issues = validatePublishClosure({
      claims: [],
      evidenceSources: [duplicated, duplicated],
      registry: [duplicated, duplicated],
    })
    expect(issues).toContain('duplicate registry sourceId S1')
    expect(issues).toContain('duplicate record evidenceSource S1')
  })
})

describe('SPEC 24 — coral page wiring', () => {
  it('renders the care claims, difficulty context and a qualified reef-safe value', () => {
    const page = read('app/corals/[slug]/page.tsx')
    expect(page).toContain('CareClaims')
    expect(page).toContain('DifficultyContext')
    expect(page).toContain('interpretReefCompatibility')
    expect(page).toContain('reefCompatibility?.label')
    expect(page).toContain('careBasis={item.careBasis}')
  })
})
