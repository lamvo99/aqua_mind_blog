import { describe, it, expect } from 'vitest'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { spawnSync } from 'node:child_process'
import { buildGateRecords, formatGateResult, runGate, type GateRecord } from '../scripts/spec25-publish-gate'

const ROOT = process.cwd()

function approvedRecord(review: GateRecord['review']): GateRecord {
  const source = {
    sourceId: 'S1',
    title: 'Synthetic source',
    url: 'https://example.com/source',
    sourceType: 'PEER_REVIEWED' as const,
    accessedAt: '2026-11-01',
    supportedClaimKeys: ['temperature'],
  }
  return {
    recordId: 'synthetic-approved',
    recordType: 'coral',
    publishState: 'APPROVED',
    claims: [
      {
        claimKey: 'temperature',
        confidence: 'HIGH',
        state: 'VERIFIED',
        sourceIds: ['S1'],
        displayValue: '24–27 °C',
      },
    ],
    evidenceSources: [source],
    review,
  }
}

function writeInput(records: GateRecord[]): string {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'spec25-test-'))
  const file = path.join(dir, 'records.json')
  fs.writeFileSync(file, JSON.stringify({ records }), 'utf8')
  return file
}

describe('SPEC 25 — publish closure gate', () => {
  it('passes the local draft fixtures with warnings, not approval', () => {
    const result = runGate()
    expect(result.ok).toBe(true)
    expect(result.checked).toBe(8)
    expect(result.failures).toEqual([])
    expect(result.warnings.join(' ')).toContain('high-risk claim(s) remain draft')
    expect(result.records.find((record) => record.recordId === 'xenia-spp')?.publishState).toBe('DRAFT')
  })

  it('fails an approved high-risk record without a real named review', () => {
    const result = runGate([approvedRecord({})], [approvedRecord({}).evidenceSources[0]])
    expect(result.ok).toBe(false)
    expect(result.failures.join(' ')).toContain('no real review date/status')
    expect(result.failures.join(' ')).toContain('no named reviewer')
  })

  it('passes an approved high-risk record with a named review and date', () => {
    const record = approvedRecord({
      reviewStatus: 'REVIEWED',
      lastReviewedAt: '2026-11-01',
      reviewedBy: 'Synthetic reviewer',
    })
    const result = runGate([record], [record.evidenceSources[0]])
    expect(result.ok).toBe(true)
    expect(result.failures).toEqual([])
  })

  it('rejects a draft record that carries reviewed metadata', () => {
    const record = {
      ...approvedRecord({ reviewStatus: 'REVIEWED', lastReviewedAt: '2026-11-01', reviewedBy: 'Synthetic reviewer' }),
      publishState: 'DRAFT' as const,
    }
    const result = runGate([record], [record.evidenceSources[0]])
    expect(result.ok).toBe(false)
    expect(result.failures.join(' ')).toContain('draft record carries review metadata')
  })

  it('rejects a cited source missing from the owning record', () => {
    const record = approvedRecord({})
    record.evidenceSources = []
    const result = runGate([record], [record.evidenceSources[0]].filter(Boolean) as any)
    expect(result.ok).toBe(false)
    expect(result.failures.join(' ')).toContain('cited source S1 is not listed on the record')
  })

  it('CI workflow invokes the gate and does not deploy', () => {
    const workflow = fs.readFileSync('.github/workflows/publish-closure-gate.yml', 'utf8')
    expect(workflow).toContain('npm run publish:gate')
    expect(workflow).not.toMatch(/\bdeploy\b/i)
    expect(workflow).not.toMatch(/sanity.*(write|migrate|publish)/i)
  })

  it('formats readable output with warnings', () => {
    const text = formatGateResult(runGate())
    expect(text).toContain('Publish closure gate: PASS')
    expect(text).toContain('WARN xenia-spp')
  })

  it('CLI exits 0 for a valid approved record', () => {
    const file = writeInput([
      approvedRecord({
        reviewStatus: 'REVIEWED',
        lastReviewedAt: '2026-11-01',
        reviewedBy: 'Synthetic reviewer',
      }),
    ])
    const result = spawnSync(process.execPath, ['scripts/spec25-publish-gate.cjs', '--input', file], {
      cwd: ROOT,
      encoding: 'utf8',
    })
    expect(result.status).toBe(0)
    expect(result.stdout).toContain('"ok": true')
  }, 30000)

  it('CLI exits non-zero for an approved record without review', () => {
    const file = writeInput([approvedRecord({})])
    const result = spawnSync(process.execPath, ['scripts/spec25-publish-gate.cjs', '--input', file], {
      cwd: ROOT,
      encoding: 'utf8',
    })
    expect(result.status).toBe(1)
    expect(result.stdout).toContain('no named reviewer')
  }, 30000)
})
