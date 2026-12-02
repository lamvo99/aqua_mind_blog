import { describe, expect, it } from 'vitest'
import fs from 'node:fs'
import path from 'node:path'

const ROOT = path.resolve(__dirname, '..')
const DIR = path.join(ROOT, 'reports', 'SPEC28_DATABASE_TRANSFORMATION')
const REVIEW = path.join(ROOT, 'reports', 'SPEC29', 'specialist-review')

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

const assignments = readCsv(path.join(REVIEW, 'reviewer-assignment-register.csv'))
const intake = readCsv(path.join(REVIEW, 'claim-decision-intake.csv'))
const evidence = JSON.parse(fs.readFileSync(path.join(DIR, 'evidence-register.json'), 'utf8'))
const sources = JSON.parse(fs.readFileSync(path.join(ROOT, 'lib', 'content', 'spec28-evidence-sources.json'), 'utf8'))
const sourceById = new Map(sources.sources.map((s: any) => [s.sourceId, s]))
const disp = readCsv(path.join(DIR, 'record-dispositions.csv'))
const primaryBySlug = new Map(disp.map((row) => [row.slug, row.primaryDisposition]))
const SLUGS = [
  'anchor-worm-lernaea','black-beard-algae','brown-diatom-algae','columnaris-cotton-mouth',
  'dinoflagellates','dropsy','fin-rot','fish-lice-argulus','flukes-gill-skin-parasites',
  'pop-eye-exophthalmia','saprolegnia-water-mold','staghorn-algae','swim-bladder-disease',
  'temperature-shock','velvet-disease-oodinium',
]

describe('SPEC29 Phase 4 review operations', () => {
  it('represents 15 records and 98 unique claims exactly once', () => {
    expect(new Set(assignments.map((a) => a.record_slug))).toEqual(new Set(SLUGS))
    expect(intake).toHaveLength(98)
    expect(new Set(intake.map((c) => c.claim_id)).size).toBe(98)
    expect(new Set(intake.map((c) => c.decision_id)).size).toBe(98)
    expect(new Set(intake.map((c) => c.record_slug))).toEqual(new Set(SLUGS))
  })

  it('creates 19 external assignment slots and keeps them unassigned', () => {
    expect(assignments).toHaveLength(19)
    expect(new Set(assignments.map((a) => a.assignment_id)).size).toBe(19)
    for (const a of assignments) {
      expect(a.reviewer_id).toBe('NOT_ASSIGNED')
      expect(a.full_name).toBe('NOT_SUPPLIED')
      expect(a.credentials).toBe('NOT_SUPPLIED')
      expect(a.license_verification).toBe('NOT_SUPPLIED')
      expect(a.specialty).toBe('NOT_SUPPLIED')
      expect(a.conflict_of_interest).toBe('NOT_SUPPLIED')
      expect(a.contact_status).toBe('NOT_CONTACTED')
      expect(a.review_status).toBe('NOT_ASSIGNED')
      expect(a.assignment_date).toBe('NOT_SUPPLIED')
    }
  })

  it('defaults every decision to PENDING with no reviewer or approval', () => {
    expect(intake.every((c) => c.decision === 'PENDING')).toBe(true)
    expect(intake.every((c) => c.approval_status === 'NOT_APPROVED')).toBe(true)
    expect(intake.every((c) => c.assigned_reviewer_id === 'NOT_ASSIGNED')).toBe(true)
    expect(intake.every((c) => c.reviewer_name === 'NOT_SUPPLIED')).toBe(true)
    expect(intake.every((c) => c.credentials === 'NOT_SUPPLIED')).toBe(true)
    expect(intake.every((c) => c.review_date === 'NOT_SUPPLIED')).toBe(true)
    expect(intake.every((c) => c.evidence_source_ids === '')).toBe(true)
    expect(intake.every((c) => c.rationale === '')).toBe(true)
  })

  it('maps reviewer categories to the correct claim counts', () => {
    const counts = intake.reduce((acc, c) => { acc[c.required_reviewer_category] = (acc[c.required_reviewer_category] || 0) + 1; return acc }, {} as Record<string, number>)
    expect(counts).toEqual({
      AQUATIC_VETERINARIAN: 70,
      AQUATIC_PLANT_ALGAE_SPECIALIST: 9,
      MARINE_REEF_SPECIALIST: 4,
      INTERNAL_EDITORIAL: 15,
    })
  })

  it('keeps all source references valid and all records specialist-held', () => {
    for (const c of intake) {
      for (const id of (c.linked_source_ids || '').split('; ').filter(Boolean)) {
        expect(sourceById.get(id), `${c.claim_id} -> ${id}`).toBeTruthy()
      }
    }
    for (const slug of SLUGS) {
      expect(primaryBySlug.get(slug), slug).toBe('NEEDS_SPECIALIST_REVIEW')
    }
    const statuses = intake.reduce((acc, c) => { acc[c.current_status] = (acc[c.current_status] || 0) + 1; return acc }, {} as Record<string, number>)
    expect(statuses.PARTIALLY_SUPPORTED).toBe(55)
    expect(statuses.NEEDS_EVIDENCE).toBe(43)
    expect(evidence.claims).toHaveLength(4047)
  })

  it('preserves the prior phase artifacts', () => {
    for (const file of [
      'reports/SPEC29/problem-specialist-review-preparation.md',
      'reports/SPEC29/phase2-evidence-completion.md',
      'reports/SPEC29/phase3-review-readiness.md',
      'reports/SPEC29/phase3.1-consistency-corrections.md',
      'reports/SPEC29/specialist-review/APPROVAL_GATE.md',
    ]) {
      expect(fs.existsSync(path.join(ROOT, file)), file).toBe(true)
    }
  })
})
