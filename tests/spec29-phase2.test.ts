import { describe, expect, it } from 'vitest'
import fs from 'node:fs'
import path from 'node:path'

const ROOT = path.resolve(__dirname, '..')
const DIR = path.join(ROOT, 'reports', 'SPEC28_DATABASE_TRANSFORMATION')
const readJson = (file: string) => JSON.parse(fs.readFileSync(file, 'utf8'))
const sources = readJson(path.join(ROOT, 'lib', 'content', 'spec28-evidence-sources.json'))
const evidence = readJson(path.join(DIR, 'evidence-register.json'))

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

const dispositions = parseCsv(fs.readFileSync(path.join(DIR, 'record-dispositions.csv'), 'utf8'))
const dispositionHeader = dispositions[0]
const primaryIndex = dispositionHeader.indexOf('primaryDisposition')
const slugIndex = dispositionHeader.indexOf('slug')
const dispositionBySlug = new Map(dispositions.slice(1).map((row) => [row[slugIndex], row[primaryIndex]]))

const specialistSlugs = [
  'anchor-worm-lernaea','black-beard-algae','brown-diatom-algae','columnaris-cotton-mouth',
  'dinoflagellates','dropsy','fin-rot','fish-lice-argulus','flukes-gill-skin-parasites',
  'pop-eye-exophthalmia','saprolegnia-water-mold','staghorn-algae','swim-bladder-disease',
  'temperature-shock','velvet-disease-oodinium',
]
const targetClaims = evidence.claims.filter((claim: any) => claim.type === 'problem' && specialistSlugs.includes(claim.slug))
const bySourceId = new Map(sources.sources.map((source: any) => [source.sourceId, source]))

describe('SPEC29 Phase 2 source ingestion', () => {
  it('keeps source IDs unique and registers the eight ingested sources with metadata', () => {
    const ids = sources.sources.map((source: any) => source.sourceId)
    expect(new Set(ids).size).toBe(ids.length)
    expect(sources.sources).toHaveLength(191)
    expect(evidence.sources).toHaveLength(191)

    const expected: Record<string, string> = {
      S184: 'VETERINARY_REFERENCE',
      S185: 'VETERINARY_REFERENCE',
      S186: 'SPECIALIST_REFERENCE',
      S187: 'HOBBYIST',
      S188: 'PEER_REVIEWED',
      S189: 'HOBBYIST',
      S190: 'HOBBYIST',
      S191: 'HOBBYIST',
    }
    for (const [id, type] of Object.entries(expected)) {
      const source = bySourceId.get(id) as any
      expect(source, id).toBeTruthy()
      expect(source.sourceType, id).toBe(type)
      expect(source.title.length, id).toBeGreaterThan(10)
      expect(source.url, id).toMatch(/^https:\/\//)
      expect(source.accessedAt, id).toBe('2026-11-05')
      expect(source.limitations.length, id).toBeGreaterThan(20)
      expect(source.supportedClaimKeys.length, id).toBeGreaterThan(0)
    }
  })

  it('links only claims the source declares, with no dangling source IDs', () => {
    expect(targetClaims).toHaveLength(98)
    for (const claim of targetClaims) {
      for (const sourceId of claim.sourceIds || []) {
        const source = bySourceId.get(sourceId) as any
        expect(source, `${claim.slug}:${claim.claimKey} -> ${sourceId}`).toBeTruthy()
        expect(source.supportedClaimKeys, `${claim.slug}:${claim.claimKey} -> ${sourceId}`).toContain(claim.claimKey)
      }
    }
  })

  it('changes only the 55 evidence-backed claims and leaves 43 held', () => {
    const changed = targetClaims.filter((claim: any) => claim.status === 'PARTIALLY_SUPPORTED')
    const held = targetClaims.filter((claim: any) => claim.status === 'NEEDS_EVIDENCE')
    expect(changed).toHaveLength(55)
    expect(held).toHaveLength(43)
    expect(targetClaims.some((claim: any) => claim.status === 'VERIFIED_WITH_EVIDENCE')).toBe(false)
    expect(evidence.claims).toHaveLength(4047)
  })

  it('keeps every specialist record specialist-held and never fully verified', () => {
    for (const slug of specialistSlugs) {
      expect(dispositionBySlug.get(slug), slug).toBe('NEEDS_SPECIALIST_REVIEW')
    }
    const specialistEvidence = evidence.recordEvidence.filter((row: any) => row.type === 'problem' && row.evidenceDisposition === 'SPECIALIST_REVIEW_REQUIRED')
    expect(specialistEvidence).toHaveLength(15)
    expect(specialistEvidence.every((row: any) => row.verifiedClaimCount === 0 || row.verifiedClaimCount < row.claimCount)).toBe(true)
  })

  it('leaves treatment and chemical-protocol claims at NEEDS_EVIDENCE', () => {
    const heldKeys: Array<[string, string]> = [
      ['anchor-worm-lernaea', 'whatToCheck'],
      ['anchor-worm-lernaea', 'whatNotToDo'],
      ['black-beard-algae', 'whatToCheck'],
      ['black-beard-algae', 'whatNotToDo'],
      ['brown-diatom-algae', 'whatToCheck'],
      ['brown-diatom-algae', 'whatNotToDo'],
      ['columnaris-cotton-mouth', 'whatNotToDo'],
      ['dinoflagellates', 'whatToCheck'],
      ['dinoflagellates', 'whatNotToDo'],
      ['dropsy', 'whatNotToDo'],
      ['fin-rot', 'whatNotToDo'],
      ['fish-lice-argulus', 'whatToCheck'],
      ['fish-lice-argulus', 'whatNotToDo'],
      ['flukes-gill-skin-parasites', 'whatToCheck'],
      ['flukes-gill-skin-parasites', 'whatNotToDo'],
      ['pop-eye-exophthalmia', 'whatToCheck'],
      ['pop-eye-exophthalmia', 'whatNotToDo'],
      ['saprolegnia-water-mold', 'whatNotToDo'],
      ['staghorn-algae', 'whatToCheck'],
      ['staghorn-algae', 'whatNotToDo'],
      ['swim-bladder-disease', 'whatToCheck'],
      ['swim-bladder-disease', 'whatNotToDo'],
      ['temperature-shock', 'whatNotToDo'],
      ['velvet-disease-oodinium', 'whatToCheck'],
      ['velvet-disease-oodinium', 'whatNotToDo'],
    ]
    for (const [slug, key] of heldKeys) {
      const claim = targetClaims.find((item: any) => item.slug === slug && item.claimKey === key)
      expect(claim, `${slug}:${key}`).toBeTruthy()
      expect(claim.status, `${slug}:${key}`).toBe('NEEDS_EVIDENCE')
    }
  })

  it('does not touch the two Ich records', () => {
    const newIds = new Set(['S184', 'S185', 'S186', 'S187', 'S188', 'S189', 'S190', 'S191'])
    const ich = evidence.claims.filter((claim: any) => ['ich-white-spot-disease', 'white-spot-disease'].includes(claim.slug))
    expect(ich.length).toBeGreaterThan(0)
    expect(ich.every((claim: any) => !(claim.sourceIds || []).some((id: string) => newIds.has(id)))).toBe(true)
  })
})
