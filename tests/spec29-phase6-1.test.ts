import { describe, expect, it } from 'vitest'
import fs from 'node:fs'
import path from 'node:path'

const ROOT = path.resolve(__dirname, '..')
const P5 = path.join(ROOT, 'reports', 'SPEC29')
const DIR = path.join(ROOT, 'reports', 'SPEC28_DATABASE_TRANSFORMATION')

function parseCsv(text: string) {
  const rows: string[][] = []
  for (const line of text.trim().split(/\r?\n/)) {
    const out: string[] = []
    let cur = ''
    let q = false
    for (let i = 0; i < line.length; i++) {
      const ch = line[i]
      if (q) {
        if (ch === '"') {
          if (line[i + 1] === '"') { cur += '"'; i++ } else q = false
        } else cur += ch
      } else if (ch === '"') q = true
      else if (ch === ',') { out.push(cur); cur = '' }
      else cur += ch
    }
    out.push(cur)
    rows.push(out)
  }
  return rows
}
const readCsv = (file: string) => {
  const rows = parseCsv(fs.readFileSync(file, 'utf8'))
  const header = rows[0]
  return rows.slice(1).map((row) => Object.fromEntries(header.map((k, i) => [k, row[i]])))
}

const routing = readCsv(path.join(P5, 'spec29-phase6.1-reviewer-requirements.csv'))
const phase6 = readCsv(path.join(P5, 'spec29-phase6-adjudication-register.csv'))
const research = readCsv(path.join(P5, 'spec29-phase5-claim-research-review.csv'))
const dispositions = readCsv(path.join(DIR, 'record-dispositions.csv'))
const primaryBySlug = new Map(dispositions.map((r) => [r.slug, r.primaryDisposition]))
const p6ById = new Map(phase6.map((r) => [r.claim_id, r]))
const researchById = new Map(research.map((r) => [r.claim_id, r]))

describe('SPEC29 Phase 6.1 specialist routing', () => {
  it('validates all 44 specialist claims exactly once', () => {
    expect(routing).toHaveLength(44)
    expect(new Set(routing.map((r) => r.claim_id)).size).toBe(44)
    const specialistIds = new Set(phase6.filter((r) => r.decision_route === 'SPECIALIST').map((r) => r.claim_id))
    for (const r of routing) expect(specialistIds.has(r.claim_id), r.claim_id).toBe(true)
  })

  it('preserves the Phase 6 route counts, flags and research dispositions', () => {
    expect(phase6.filter((r) => r.decision_route === 'SPECIALIST')).toHaveLength(44)
    expect(phase6.filter((r) => r.decision_route === 'EDITORIAL')).toHaveLength(54)
    expect(phase6.filter((r) => r.specialist_confirmation_required === 'YES')).toHaveLength(44)
    for (const r of routing) {
      const p6 = p6ById.get(r.claim_id)!
      const p5 = researchById.get(r.claim_id)!
      expect(r.research_disposition).toBe(p5.research_disposition)
      expect(r.decision_status).toBe('PENDING')
      expect(r.specialist_approval_status).toBe('NOT_APPROVED')
      expect(p6.decision_status).toBe('PENDING')
    }
  })

  it('has the correct primary distribution and status counts', () => {
    const primary = routing.reduce((a, r) => { a[r.validated_primary_specialist_type] = (a[r.validated_primary_specialist_type] || 0) + 1; return a }, {} as Record<string, number>)
    expect(primary).toEqual({
      AQUATIC_VETERINARIAN: 31,
      AQUATIC_PLANT_ALGAE_SPECIALIST: 7,
      MARINE_REEF_SPECIALIST: 6,
    })
    const status = routing.reduce((a, r) => { a[r.routing_status] = (a[r.routing_status] || 0) + 1; return a }, {} as Record<string, number>)
    expect(status).toEqual({
      CONFIRMED: 11,
      MULTI_DISCIPLINE: 25,
      CORRECTED_PRIMARY_MULTI_DISCIPLINE: 8,
    })
    expect(routing.filter((r) => r.additional_reviewer_requirements.length > 0)).toHaveLength(33)
  })

  it('corrects the 8 algae/reef control claims to algae/reef primary plus veterinarian', () => {
    const expected: Array<[string, string]> = [
      ['problem:black-beard-algae:whatToCheck', 'AQUATIC_PLANT_ALGAE_SPECIALIST'],
      ['problem:black-beard-algae:whatNotToDo', 'AQUATIC_PLANT_ALGAE_SPECIALIST'],
      ['problem:brown-diatom-algae:whatToCheck', 'AQUATIC_PLANT_ALGAE_SPECIALIST'],
      ['problem:brown-diatom-algae:whatNotToDo', 'AQUATIC_PLANT_ALGAE_SPECIALIST'],
      ['problem:staghorn-algae:whatToCheck', 'AQUATIC_PLANT_ALGAE_SPECIALIST'],
      ['problem:staghorn-algae:whatNotToDo', 'AQUATIC_PLANT_ALGAE_SPECIALIST'],
      ['problem:dinoflagellates:whatToCheck', 'MARINE_REEF_SPECIALIST'],
      ['problem:dinoflagellates:whatNotToDo', 'MARINE_REEF_SPECIALIST'],
    ]
    for (const [id, primary] of expected) {
      const r = routing.find((x) => x.claim_id === id)!
      expect(r.current_required_specialist_type).toBe('AQUATIC_VETERINARIAN')
      expect(r.validated_primary_specialist_type).toBe(primary)
      expect(r.additional_reviewer_requirements).toContain('AQUATIC_VETERINARIAN')
      expect(r.routing_status).toBe('CORRECTED_PRIMARY_MULTI_DISCIPLINE')
    }
  })

  it('records the multi-discipline and editorial requirements', () => {
    const syndrome = routing.filter((r) => [
      'problem:dropsy:identity','problem:dropsy:causes','problem:fin-rot:identity',
      'problem:pop-eye-exophthalmia:identity','problem:swim-bladder-disease:identity',
      'problem:swim-bladder-disease:causes','problem:temperature-shock:identity',
      'problem:temperature-shock:symptoms','problem:temperature-shock:causes',
    ].includes(r.claim_id))
    expect(syndrome).toHaveLength(9)
    expect(syndrome.every((r) => r.additional_reviewer_requirements.includes('AQUAMIND_EDITORIAL'))).toBe(true)
    expect(routing.find((r) => r.claim_id === 'problem:brown-diatom-algae:causes')!.additional_reviewer_requirements).toContain('AQUAMIND_EDITORIAL')
    expect(routing.find((r) => r.claim_id === 'problem:temperature-shock:whatNotToDo')!.additional_reviewer_requirements).toContain('AQUAMIND_EDITORIAL')
    expect(routing.filter((r) => r.additional_reviewer_requirements.includes('VETERINARY_PHARMACOLOGY_TOXICOLOGY'))).toHaveLength(13)
  })

  it('keeps all records held and the audit report present', () => {
    for (const slug of new Set(routing.map((r) => r.record_slug))) {
      expect(primaryBySlug.get(slug), slug).toBe('NEEDS_SPECIALIST_REVIEW')
    }
    expect(fs.existsSync(path.join(P5, 'spec29-phase6.1-specialist-routing-audit.md'))).toBe(true)
  })
})
