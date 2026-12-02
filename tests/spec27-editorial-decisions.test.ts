import { describe, it, expect } from 'vitest'
import fs from 'node:fs'
import path from 'node:path'
import { DIFFICULTY_PILOTS, TRIAGE_PILOTS, XENIA_PILOT } from '@/lib/pilots/spec24-fixtures'

const ROOT = process.cwd()
const APPLIED = JSON.parse(
  fs.readFileSync(path.join(ROOT, 'reports', 'SPEC27_EDITORIAL_DECISIONS_PATCH', 'applied-editorial-patch.json'), 'utf8')
)
const xeniaClaim = (key: string) => XENIA_PILOT.careConfidence.find((claim) => claim.claimKey === key)
const pilot = (slug: string) => DIFFICULTY_PILOTS.find((item) => item.slug === slug)!
const problem = (slug: string) => TRIAGE_PILOTS.find((item) => item.slug === slug)!

describe('SPEC27 editorial decisions applied locally', () => {
  it('records 18 field decisions with 15 applied and 3 held', () => {
    expect(APPLIED.status).toBe('LOCAL_PATCH_IMPLEMENTED_WITH_HELD_ITEMS')
    expect(APPLIED.dataMutationAuthorized).toBe(false)
    expect(APPLIED.productionAccess).toBe(false)
    expect(APPLIED.entries).toHaveLength(18)
    expect(APPLIED.entries.filter((entry: any) => entry.applied)).toHaveLength(15)
    expect(APPLIED.entries.filter((entry: any) => !entry.applied)).toHaveLength(3)
    for (const entry of APPLIED.entries) {
      expect(['ACCEPT_WITH_QUALIFICATION', 'REVISE_BEFORE_IMPLEMENTATION', 'HOLD']).toContain(entry.decision)
    }
  })

  it('applies Xenia qualifications without resolving held claims', () => {
    expect(xeniaClaim('temperatureTolerance')?.note).toContain('Laboratory experimental tolerance')
    expect(xeniaClaim('salinity')?.displayValue).toContain('general hobby reef-water reference range')
    expect(xeniaClaim('calcium')?.note?.toLowerCase()).toContain('general reef-water reference range')
    expect(xeniaClaim('magnesium')?.note?.toLowerCase()).toContain('general reef-water reference range')
    expect(xeniaClaim('placement')?.note).toContain('risk-management option')
    expect(xeniaClaim('growthRisk')?.note).toContain('no quantified aquarium rate is implied')
    expect(xeniaClaim('difficulty')?.note).toContain('not a set-and-forget')
    expect(xeniaClaim('reefSafety')?.state).toBe('UNVERIFIED')
    expect(xeniaClaim('reefSafety')?.displayValue).toBe('Meaning not established')
    for (const key of ['ph', 'alkalinity', 'nitrate', 'phosphate', 'par']) {
      expect(xeniaClaim(key)?.state, key).toBe(key === 'ph' || key === 'alkalinity' ? 'VERIFIED' : 'UNVERIFIED')
    }
  })

  it('keeps Oscar enum unchanged and applies only qualified context', () => {
    const oscar = pilot('oscar')
    expect(oscar.storedDifficulty).toBe('Beginner')
    expect(oscar.tankSizeMinL).toBe(540)
    expect(oscar.context).toContain('large, predatory, long-lived fish')
    expect(oscar.context).not.toContain('Intermediate is more defensible')
  })

  it('applies Koi context/excerpt but holds the numeric tank replacement', () => {
    const koi = pilot('koi')
    expect(koi.storedDifficulty).toBe('Beginner')
    expect(koi.context).toContain('properly managed outdoor ponds')
    expect(koi.excerpt).toContain('not suitable for typical indoor aquariums')
    expect(koi.tankSizeMinL).toBeUndefined()
    const held = APPLIED.entries.find((entry: any) => entry.id === 'koi-tankSizeMinL')
    expect(held?.applied).toBe(false)
    expect(held?.heldReason).toContain('Numeric field')
  })

  it('applies the two safety wording changes without treatment guidance', () => {
    expect(JSON.stringify(problem('problem-rapid-tissue-necrosis-rtn').whatToCheck)).toContain('qualified specialist guidance')
    expect(JSON.stringify(problem('problem-aiptasia-infestation').whatToCheck)).toContain('No specific method is recommended')
    expect(problem('problem-rapid-tissue-necrosis-rtn').treatment).toBeUndefined()
  })

  it('does not fabricate review metadata or alter relationship inventory', () => {
    const text = JSON.stringify(APPLIED)
    expect(text).not.toContain('"reviewedBy"')
    expect(text).not.toContain('"lastReviewedAt"')
    const relationships = JSON.parse(
      fs.readFileSync(path.join(ROOT, 'reports', 'SPEC27_DATABASE_EXPORT', 'relationship-inventory.json'), 'utf8')
    )
    expect(relationships.edges).toHaveLength(23)
    expect(relationships.unresolved).toHaveLength(1)
  })
})
