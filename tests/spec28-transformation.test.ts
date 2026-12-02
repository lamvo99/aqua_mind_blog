import { describe, it, expect } from 'vitest'
import fs from 'node:fs'
import path from 'node:path'
import { applySpec28Overlay, getSpec28OverlayEntry, SPEC28_OVERLAY } from '@/lib/content/spec28-overlay'
import { buildCareClaims } from '@/lib/care-evidence'

const ROOT = process.cwd()
const DIR = path.join(ROOT, 'reports', 'SPEC28_DATABASE_TRANSFORMATION')
const readJson = (file: string) => JSON.parse(fs.readFileSync(path.join(DIR, file), 'utf8'))

function parseCsv(text: string): string[][] {
  const rows: string[][] = []
  let row: string[] = []
  let cur = ''
  let q = false
  for (let i = 0; i < text.length; i++) {
    const c = text[i]
    if (q) {
      if (c === '"') {
        if (text[i + 1] === '"') { cur += '"'; i++ } else q = false
      } else cur += c
    } else if (c === '"') q = true
    else if (c === ',') { row.push(cur); cur = '' }
    else if (c === '\n') {
      row.push(cur)
      if (row.some((cell) => cell.trim() !== '')) rows.push(row)
      row = []
      cur = ''
    } else if (c !== '\r') cur += c
  }
  if (cur || row.length) { row.push(cur); rows.push(row) }
  return rows
}

const inventory = readJson('inventory.json')
const dispositions = parseCsv(fs.readFileSync(path.join(DIR, 'record-dispositions.csv'), 'utf8'))
const changes = readJson('record-changes.json')
const evidence = readJson('evidence-register.json')
const edgeRows = parseCsv(fs.readFileSync(path.join(DIR, 'relationship-integrity.csv'), 'utf8'))
const manifest = readJson('export-manifest.json')

describe('SPEC28 database content transformation', () => {
  it('enumerates the current inventory with reproducible counts', () => {
    expect(manifest.counts).toEqual({ species: 218, plant: 62, coral: 48, invertebrate: 56, equipment: 46, problem: 43 })
    expect(inventory.total).toBe(473)
    expect(inventory.records).toHaveLength(473)
    expect(new Set(inventory.records.map((record: any) => record.recordId)).size).toBe(473)
    expect(new Set(inventory.records.map((record: any) => record.type))).toEqual(
      new Set(['species', 'plant', 'coral', 'invertebrate', 'equipment', 'problem'])
    )
  })

  it('gives every record exactly one primary disposition', () => {
    const header = dispositions[0]
    expect(header).toContain('primaryDisposition')
    const data = dispositions.slice(1)
    expect(data).toHaveLength(473)
    expect(new Set(data.map((row) => row[0])).size).toBe(473)
    const valid = new Set(['REMEDIATED', 'VERIFIED_NO_CHANGE', 'NEEDS_EVIDENCE', 'NEEDS_SPECIALIST_REVIEW', 'SCHEMA_BLOCKED', 'DUPLICATE_OR_CONFLICT', 'NOT_ASSESSABLE'])
    for (const row of data) expect(valid.has(row[4])).toBe(true)
    const counts: Record<string, number> = {}
    for (const row of data) counts[row[4]] = (counts[row[4]] || 0) + 1
    expect(counts).toEqual({
      REMEDIATED: 178,
      NEEDS_EVIDENCE: 280,
      NEEDS_SPECIALIST_REVIEW: 15,
    })
    expect(data.every((row) => row[8] === 'true')).toBe(true)
  })

  it('applies the local overlay without mutating fetched records', () => {
    expect(SPEC28_OVERLAY.entries).toHaveLength(178)
    expect(new Set(SPEC28_OVERLAY.entries.map((entry) => `${entry.type}:${entry.slug}`)).size).toBe(178)
    for (const entry of SPEC28_OVERLAY.entries) {
      expect(inventory.records.some((record: any) => record.type === entry.type && record.slug === entry.slug)).toBe(true)
    }

    const koi = { _type: 'species', slug: { current: 'koi' }, excerpt: 'old', tankSizeMinL: 1000 }
    const merged = applySpec28Overlay('species', koi)!
    expect(merged.excerpt).not.toBe('old')
    expect(merged.tankSizeMinL).toBe(1000)
    expect(koi.excerpt).toBe('old')

    const refractometer = { _type: 'equipment', slug: { current: 'refractometer' }, powerW: 0, tankSizeMinL: 0 }
    const cleaned = applySpec28Overlay('equipment', refractometer)!
    expect(cleaned.powerW).toBeNull()
    expect(cleaned.tankSizeMinL).toBeNull()
    expect(refractometer.powerW).toBe(0)

    const untouched = { _type: 'species', slug: { current: 'not-in-overlay' }, excerpt: 'keep' }
    expect(applySpec28Overlay('species', untouched)).toBe(untouched)
  })

  it('preserves every held decision', () => {
    const oscar = getSpec28OverlayEntry('species', 'oscar')!
    expect(oscar.fields).not.toHaveProperty('difficulty')
    expect(oscar.fields).not.toHaveProperty('tankSizeMinL')
    expect(oscar.heldFields).toEqual(['difficulty', 'tankSizeMinL'])
    expect(oscar.fields.difficultyContext).toBeTruthy()

    const koi = getSpec28OverlayEntry('species', 'koi')!
    expect(koi.fields).not.toHaveProperty('tankSizeMinL')
    expect(koi.heldFields).toEqual(['tankSizeMinL'])

    const xenia = getSpec28OverlayEntry('coral', 'xenia-spp')!
    expect(xenia.fields).not.toHaveProperty('lastReviewedAt')
    expect(xenia.fields.reviewStatus).toBe('IN_REVIEW')
    expect(xenia.fields.growthRisk).toBe('HIGH')
    const claims = buildCareClaims({ careBasis: xenia.fields.careBasis as any, careConfidence: xenia.fields.careConfidence as any })
    const reef = claims.find((claim) => claim.claimKey === 'reefSafety')!
    expect(reef.state).toBe('UNVERIFIED')
    const tolerance = claims.find((claim) => claim.claimKey === 'temperatureTolerance')!
    expect(tolerance.note).toContain('never an aquarium target')
  })

  it('uses neutral safety wording for problem triage', () => {
    const rtn = getSpec28OverlayEntry('problem', 'problem-rapid-tissue-necrosis-rtn')!
    const aiptasia = getSpec28OverlayEntry('problem', 'problem-aiptasia-infestation')!
    const rtnText = JSON.stringify(rtn.fields.whatToCheck)
    const aiptasiaText = JSON.stringify(aiptasia.fields.whatToCheck)
    expect(rtnText).toContain('qualified specialist guidance')
    expect(rtnText).not.toContain('cut back to healthy tissue')
    expect(aiptasiaText.toLowerCase()).toContain('no specific method is recommended')
    expect(aiptasiaText).not.toContain('Use targeted removal (peppermint shrimp')
    expect(rtn.fields.category).toBe('coral')
    expect(aiptasia.fields.category).toBe('pest')
    expect(rtn.fields).not.toHaveProperty('treatment')
  })

  it('logs before/after changes with pending approval and no fabricated review', () => {
    expect(changes.count).toBe(178)
    expect(changes.changes).toHaveLength(178)
    for (const change of changes.changes) {
      expect(change.before).not.toEqual(change.after)
      expect(change.productionApprovalRequired).toBe(true)
      expect(change.reviewerName).toBeNull()
      expect(change.reviewedAt).toBeNull()
      expect(change.rationale.length).toBeGreaterThan(20)
    }
    const text = JSON.stringify(changes)
    expect(text).not.toContain('reviewedBy')
    expect(text).not.toContain('lastReviewedAt')
  })

  it('checks every relationship edge against the current source', () => {
    const header = edgeRows[0]
    expect(header).toEqual(['sourceId', 'sourceType', 'sourceSlug', 'fieldPath', 'edgeKey', 'targetId', 'targetType', 'expectedType', 'outcome'])
    const edges = edgeRows.slice(1)
    expect(edges).toHaveLength(3202)
    expect(edges.every((row) => row[8] === 'OK')).toBe(true)
    expect(edges.some((row) => row[5] === '57b180a8-2b42-4b56-8677-21d1c88d692d' && row[6] === 'post')).toBe(true)
    expect(edges.filter((row) => row[2] === 'koi')).toHaveLength(1)
  })

  it('registers only real reused sources and states limitations', () => {
    expect(evidence.sources).toHaveLength(191)
    for (const source of evidence.sources) {
      expect(source.sourceId).toMatch(/^S\d+$/)
      expect(source.url).toMatch(/^https:\/\//)
      expect(source.accessedAt).toBeTruthy()
      expect(source.limitations.length).toBeGreaterThan(10)
    }
    expect(evidence.externalSourcesAddedInSpec28).toBe(182)
    expect(evidence.recordEvidence.every((item: any) => item.evidenceDisposition !== 'VERIFIED_WITH_EVIDENCE')).toBe(true)
    expect(JSON.stringify(evidence)).not.toContain('reviewedBy')
  })
})
