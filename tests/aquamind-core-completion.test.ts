import { describe, expect, it } from 'vitest'
import fs from 'node:fs'
import path from 'node:path'
import { applySpec28Overlay, CORE_COMPLETION_OVERLAY, SPEC28_OVERLAY } from '@/lib/content/spec28-overlay'

const ROOT = path.resolve(__dirname, '..')
const OUT = path.join(ROOT, 'reports', 'SPEC28_DATABASE_TRANSFORMATION', 'core-completion')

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

const register = readCsv(path.join(OUT, 'master-completion-register.csv'))
const patches = JSON.parse(fs.readFileSync(path.join(OUT, 'proposed-sanity-patches.json'), 'utf8'))
const validation = JSON.parse(fs.readFileSync(path.join(OUT, 'validation.json'), 'utf8'))
const sourceLink = readCsv(path.join(OUT, 'source-evidence-linkage.csv'))
const specIndex = new Map(SPEC28_OVERLAY.entries.map((e) => [`${e.type}:${e.slug}`, e]))

describe('AquaMind core database completion', () => {
  it('processes 218 species, 62 plants and 48 corals', () => {
    expect(register).toHaveLength(328)
    expect(new Set(register.map((r) => r.record_id)).size).toBe(328)
    const counts = register.reduce<Record<string, number>>((a, r) => { a[r.domain] = (a[r.domain] || 0) + 1; return a }, {})
    expect(counts).toEqual({ species: 218, plant: 62, coral: 48 })
    expect(validation.total).toBe(328)
  })

  it('provides a knowledge module for every target record', () => {
    expect(register.every((r) => r.knowledge_body_source !== 'NONE')).toBe(true)
    expect(register.every((r) => Number(r.knowledge_body_sections) >= 1)).toBe(true)
    expect(validation.knowledgeBodySources).toEqual({ EXISTING_OVERLAY: 68, NEW_CORE: 243, EXISTING_PRODUCTION: 17 })
    expect(validation.completionStatus).toEqual({ LOCAL_REMEDIATION_PREPARED: 322, PARTIAL_LOCAL_REMEDIATION: 6 })
    expect(register.filter((r) => r.knowledge_body_source === 'NEW_CORE').every((r) => Number(r.knowledge_body_sections) >= 2)).toBe(true)
  })

  it('keeps the core overlay additive and domain-correct', () => {
    expect(CORE_COMPLETION_OVERLAY.entries).toHaveLength(306)
    for (const entry of CORE_COMPLETION_OVERLAY.entries) {
      expect(['species', 'plant', 'coral']).toContain(entry.type)
      const existing = specIndex.get(`${entry.type}:${entry.slug}`)
      if (existing) {
        for (const field of Object.keys(entry.fields)) {
          expect(Object.keys(existing.fields)).not.toContain(field)
        }
      }
      const kb = entry.fields.knowledgeBody as any
      if (kb) {
        const type = entry.type === 'species' ? 'speciesKnowledgeBody' : entry.type === 'plant' ? 'plantKnowledgeBody' : 'coralKnowledgeBody'
        expect(kb._type).toBe(type)
        const sections = Object.keys(kb).filter((k) => !k.startsWith('_'))
        expect(sections.length).toBeGreaterThanOrEqual(2)
        for (const section of sections) {
          expect(Array.isArray(kb[section])).toBe(true)
          expect(kb[section][0]?.children?.[0]?.text?.length).toBeGreaterThan(15)
        }
      }
    }
  })

  it('adds search aliases without replacing existing overlays', () => {
    for (const entry of CORE_COMPLETION_OVERLAY.entries) {
      if (Array.isArray(entry.fields.aliases)) {
        const aliases = entry.fields.aliases as string[]
        expect(aliases.length).toBeGreaterThan(0)
      }
    }
    expect(CORE_COMPLETION_OVERLAY.entries.every((e) => e.provenance === 'DERIVED_FROM_STORED_RECORD_FIELDS')).toBe(true)
  })

  it('prepares grouped patches only for the three domains', () => {
    expect(patches.count).toBe(328)
    expect(patches.documents).toHaveLength(328)
    expect(new Set(patches.documents.map((p: any) => p.type))).toEqual(new Set(['species', 'plant', 'coral']))
    expect(patches.documents.every((p: any) => Object.keys(p.fields).length > 0)).toBe(true)
    expect(patches.documents.some((p: any) => p.type === 'problem')).toBe(false)
    expect(sourceLink).toHaveLength(328)
  })

  it('applies the additive overlay to a record and preserves SPEC28 fields', () => {
    const sample = {
      _id: 'sample',
      _type: 'species',
      name: 'Convict Cichlid',
      scientificName: 'Amatitlania nigrofasciata',
      slug: { current: 'amatitlania-nigrofasciata' },
      difficulty: 'Beginner',
      waterType: 'freshwater',
      sizeCm: 10,
      tankSizeMinL: 100,
      tempMinC: 24,
      tempMaxC: 28,
      phMin: 6.5,
      phMax: 8,
      diet: 'Omnivore',
      temperament: 'Aggressive',
      aliases: [],
    }
    const applied = applySpec28Overlay('species', sample) as any
    expect(applied.knowledgeBody?._type).toBe('speciesKnowledgeBody')
    expect(applied.difficultyContext).toContain('10 cm')
    expect(applied.aliases).toContain('Amatitlania nigrofasciata')
  })
})
