import { describe, expect, it } from 'vitest'
import fs from 'node:fs'
import path from 'node:path'

const ROOT = path.resolve(__dirname, '..')
const R = path.join(ROOT, 'reports', 'SPEC29')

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

const rows = readCsv(path.join(R, 'spec29-remaining-editorial-mapping-resolution.csv'))
const status = fs.readFileSync(path.join(R, 'spec29-overall-status.md'), 'utf8')
const schema = fs.readFileSync(path.join(ROOT, 'sanity', 'schemaTypes', 'problem.ts'), 'utf8')
const page = fs.readFileSync(path.join(ROOT, 'app', 'problems', '[slug]', 'page.tsx'), 'utf8')
const triage = fs.readFileSync(path.join(ROOT, 'app', 'components', 'problems', 'ProblemTriage.tsx'), 'utf8')

describe('SPEC29 remaining editorial mapping resolution', () => {
  it('resolves the 10 manual-review items into 5 resolved and 5 unresolved', () => {
    expect(rows).toHaveLength(10)
    expect(rows.filter((r) => r.claim_key === 'waterType')).toHaveLength(5)
    expect(rows.filter((r) => r.claim_key === 'identity')).toHaveLength(5)
    expect(rows.filter((r) => r.resolution_status === 'RESOLVED_NO_WRITE')).toHaveLength(5)
    expect(rows.filter((r) => r.resolution_status === 'UNRESOLVED')).toHaveLength(5)
  })

  it('proposes no Production changes', () => {
    expect(rows.every((r) => r.exact_proposed_change === 'NONE')).toBe(true)
    expect(rows.every((r) => r.production_write_required === 'NO')).toBe(true)
    expect(rows.every((r) => r.final_decision === 'ACCEPT_WITH_QUALIFICATION')).toBe(true)
  })

  it('retains the current waterType and title values', () => {
    const expected: Record<string, string> = {
      'problem:anchor-worm-lernaea:waterType': 'freshwater',
      'problem:columnaris-cotton-mouth:waterType': 'freshwater',
      'problem:flukes-gill-skin-parasites:waterType': 'both',
      'problem:pop-eye-exophthalmia:waterType': 'both',
      'problem:saprolegnia-water-mold:waterType': 'freshwater',
      'problem:black-beard-algae:identity': 'Black Beard Algae (BBA)',
      'problem:brown-diatom-algae:identity': 'Brown Diatom Algae',
      'problem:columnaris-cotton-mouth:identity': 'Columnaris (Cotton Mouth)',
      'problem:staghorn-algae:identity': 'Staghorn Algae',
      'problem:velvet-disease-oodinium:identity': 'Velvet Disease (Oodinium)',
    }
    for (const r of rows) expect(r.current_production_value, r.claim_id).toBe(expected[r.claim_id])
  })

  it('bases the resolution on existing schema and rendering', () => {
    expect(schema).toMatch(/name:\s*'waterType'/)
    expect(schema).toMatch(/freshwater',\s*'saltwater',\s*'both'/)
    expect(schema).not.toMatch(/name:\s*'identity'/)
    expect(schema).toMatch(/name:\s*'title'/)
    expect(page).toMatch(/<h1[^>]*>\{item\.title\}<\/h1>/)
    expect(triage).not.toMatch(/waterType/)
  })

  it('updates overall status with the verified baseline and remaining items', () => {
    expect(status).toContain('SPEC29_EDITORIAL_REMEDIATION_CLOSED_WITH_REMAINING_ITEMS_TRACKED')
    expect(status).toContain('35')
    expect(status).toContain('A8H3InZCh3xhQPGiDckK3F')
    expect(status).toContain('44')
    expect(status).toContain('identity')
    expect(status).toContain('Unresolved')
  })
})
