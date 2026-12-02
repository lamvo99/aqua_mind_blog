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

const index = readCsv(path.join(REVIEW, 'record-review-index.csv'))
const claims = readCsv(path.join(REVIEW, 'claim-review-register.csv'))
const dimensions = readCsv(path.join(REVIEW, 'clinical-dimension-matrix.csv'))
const evidence = JSON.parse(fs.readFileSync(path.join(DIR, 'evidence-register.json'), 'utf8'))
const sources = JSON.parse(fs.readFileSync(path.join(ROOT, 'lib', 'content', 'spec28-evidence-sources.json'), 'utf8'))
const sourceById = new Map(sources.sources.map((s: any) => [s.sourceId, s]))

const SLUGS = [
  'anchor-worm-lernaea','black-beard-algae','brown-diatom-algae','columnaris-cotton-mouth',
  'dinoflagellates','dropsy','fin-rot','fish-lice-argulus','flukes-gill-skin-parasites',
  'pop-eye-exophthalmia','saprolegnia-water-mold','staghorn-algae','swim-bladder-disease',
  'temperature-shock','velvet-disease-oodinium',
]

describe('SPEC29 Phase 3 review readiness', () => {
  it('prepares exactly 15 records and 98 unique claims', () => {
    expect(index).toHaveLength(15)
    expect(claims).toHaveLength(98)
    expect(dimensions).toHaveLength(120)
    expect(new Set(claims.map((c) => c.claim_id)).size).toBe(98)
    expect(new Set(claims.map((c) => c.record_slug))).toEqual(new Set(SLUGS))
  })

  it('has one dossier per record and every dossier path exists', () => {
    for (const row of index) {
      const dossier = path.join(ROOT, row.dossier_path)
      expect(fs.existsSync(dossier), row.record_slug).toBe(true)
      expect(fs.readFileSync(dossier, 'utf8')).toContain('Reviewer name | NOT_SUPPLIED')
    }
    expect(fs.readdirSync(path.join(REVIEW, 'dossiers')).filter((f) => f.endsWith('.md'))).toHaveLength(15)
  })

  it('keeps every decision pending and every reviewer field unsupplied', () => {
    expect(claims.every((c) => c.final_decision === 'PENDING')).toBe(true)
    expect(claims.every((c) => c.approval_status === 'NOT_APPROVED')).toBe(true)
    expect(claims.every((c) => c.reviewer_notes === '')).toBe(true)
    expect(index.every((r) => r.reviewer_status === 'NOT_ASSIGNED')).toBe(true)
    expect(index.every((r) => r.approval_status === 'NOT_APPROVED')).toBe(true)
  })

  it('resolves every source reference and respects declared claim-key support', () => {
    for (const claim of claims) {
      const ids = claim.canonical_source_ids ? claim.canonical_source_ids.split('; ').filter(Boolean) : []
      for (const id of ids) {
        const source = sourceById.get(id) as any
        expect(source, `${claim.claim_id} -> ${id}`).toBeTruthy()
        expect(source.supportedClaimKeys, `${claim.claim_id} -> ${id}`).toContain(claim.claim_key)
      }
    }
  })

  it('preserves the 55 partial / 43 needs baseline and specialist dispositions', () => {
    const statuses = claims.reduce((acc, c) => { acc[c.current_status] = (acc[c.current_status] || 0) + 1; return acc }, {} as Record<string, number>)
    expect(statuses.PARTIALLY_SUPPORTED).toBe(55)
    expect(statuses.NEEDS_EVIDENCE).toBe(43)
    expect(index.every((r) => r.primary_disposition === 'NEEDS_SPECIALIST_REVIEW')).toBe(true)
    expect(index.every((r) => r.evidence_disposition === 'SPECIALIST_REVIEW_REQUIRED')).toBe(true)
  })

  it('does not promote treatment claims and does not touch the two Ich records', () => {
    const heldTreatmentKeys: Array<[string, string]> = [
      ['anchor-worm-lernaea', 'whatToCheck'],
      ['anchor-worm-lernaea', 'whatNotToDo'],
      ['fish-lice-argulus', 'whatToCheck'],
      ['fish-lice-argulus', 'whatNotToDo'],
      ['flukes-gill-skin-parasites', 'whatToCheck'],
      ['flukes-gill-skin-parasites', 'whatNotToDo'],
      ['pop-eye-exophthalmia', 'whatToCheck'],
      ['pop-eye-exophthalmia', 'whatNotToDo'],
      ['swim-bladder-disease', 'whatToCheck'],
      ['swim-bladder-disease', 'whatNotToDo'],
      ['temperature-shock', 'whatNotToDo'],
      ['velvet-disease-oodinium', 'whatToCheck'],
      ['velvet-disease-oodinium', 'whatNotToDo'],
    ]
    for (const [slug, key] of heldTreatmentKeys) {
      const claim = evidence.claims.find((c: any) => c.slug === slug && c.claimKey === key)
      expect(claim.status, `${slug}:${key}`).toBe('NEEDS_EVIDENCE')
    }

    const newIds = new Set(['S184', 'S185', 'S186', 'S187', 'S188', 'S189', 'S190', 'S191'])
    const ich = evidence.claims.filter((c: any) => ['ich-white-spot-disease', 'white-spot-disease'].includes(c.slug))
    expect(ich.length).toBe(14)
    expect(ich.filter((c: any) => c.status === 'VERIFIED_WITH_EVIDENCE')).toHaveLength(8)
    expect(ich.every((c: any) => !(c.sourceIds || []).some((id: string) => newIds.has(id)))).toBe(true)
  })
})
