import { describe, expect, it } from 'vitest'
import fs from 'node:fs'
import path from 'node:path'
import crypto from 'node:crypto'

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
const sha256 = (file: string) => crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex')

type PlanRow = { claim_id: string; field: string; override?: string; proposed_final_text: string }
const plan = JSON.parse(fs.readFileSync(path.join(R, 'spec29-phase8-production-write', 'plan.json'), 'utf8')) as {
  claims: number
  fields: number
  documentMutations: number
  rows: PlanRow[]
  overrideTexts: Record<string, string>
  inputs: Record<string, string>
}
const result = JSON.parse(fs.readFileSync(path.join(R, 'spec29-phase8-production-write', 'result.json'), 'utf8'))
const audit = JSON.parse(fs.readFileSync(path.join(R, 'spec29-phase8-production-write', 'post-write-audit.json'), 'utf8'))
const assessment = readCsv(path.join(R, 'spec29-phase8-production-impact-assessment.csv'))

describe('SPEC29 Phase 8 controlled Production write', () => {
  it('applied exactly the 23 approved update fields', () => {
    expect(plan.claims).toBe(23)
    expect(plan.fields).toBe(23)
    expect(plan.documentMutations).toBe(14)
    expect(result.response.httpStatus).toBe(200)
    expect(result.response.mutations).toBe(14)
    expect(result.response.fieldUpdates).toBe(23)
    expect(plan.rows).toHaveLength(23)
    expect(plan.rows.every((r) => assessment.some((a) => a.claim_id === r.claim_id && a.impact_classification === 'PRODUCTION_UPDATE_REQUIRED'))).toBe(true)
  })

  it('never targets category, waterType, title, DEFER or manual-review fields', () => {
    const fields = new Set(plan.rows.map((r) => r.field))
    expect([...fields].sort()).toEqual(['causes', 'symptoms', 'whatToCheck'])
    expect(plan.rows.some((r) => ['category', 'waterType', 'title'].includes(r.field))).toBe(false)
    const updateIds = new Set(plan.rows.map((r) => r.claim_id))
    for (const r of assessment.filter((a) => a.impact_classification !== 'PRODUCTION_UPDATE_REQUIRED')) {
      expect(updateIds.has(r.claim_id), r.claim_id).toBe(false)
    }
  })

  it('records the two approved wording overrides', () => {
    expect(plan.overrideTexts['problem:flukes-gill-skin-parasites:causes']).toContain('are not established for every case')
    expect(plan.overrideTexts['problem:temperature-shock:whatToCheck']).toContain('do not rely on heater wattage or thermometer accuracy as diagnostic checks')
    const flukes = plan.rows.find((r) => r.claim_id === 'problem:flukes-gill-skin-parasites:causes')!
    const temp = plan.rows.find((r) => r.claim_id === 'problem:temperature-shock:whatToCheck')!
    expect(flukes.override).toBe('USER_CONFIRMED_FLUKES_CAUSES')
    expect(temp.override).toBe('USER_CONFIRMED_TEMP_WHAT_TO_CHECK')
  })

  it('verifies all target fields and no unexpected changes', () => {
    expect(result.fieldFails).toBe(0)
    expect(result.unexpectedChanges).toBe(0)
    expect(audit.pass).toBe(true)
    expect(audit.targetFields).toBe(23)
    expect(audit.targetFieldFailures).toBe(0)
    expect(audit.unexpectedChanges).toBe(0)
    expect(audit.batchAMatched).toBe(12)
    expect(audit.excludedEditorialFields).toBe(31)
    expect(audit.excludedFails).toBe(0)
    expect(audit.specialistFields).toBe(44)
    expect(audit.specialistFails).toBe(0)
  })

  it('verifies all affected URLs', () => {
    expect(audit.urls).toHaveLength(14)
    expect(audit.urls.every((u: any) => u.status === 200)).toBe(true)
    expect(audit.urls.every((u: any) => u.contains_updated_text)).toBe(true)
    expect(result.postWriteAudit.urlFailures).toBe(0)
  })

  it('keeps the source decision and evidence inputs unchanged', () => {
    expect(sha256(path.join(R, 'spec29-phase8-production-impact-assessment.csv'))).toBe(plan.inputs.assessment)
    expect(sha256(path.join(R, 'spec29-aquamind-editorial-decision-worksheet-v2-final.csv'))).toBe(plan.inputs.final)
    expect(sha256(path.join(R, 'spec29-master-adjudication-register.csv'))).toBe(plan.inputs.master)
    expect(sha256(path.join(R, 'spec29-batch-a-proposed-patch.json'))).toBe(plan.inputs.batchA)
  })
})
