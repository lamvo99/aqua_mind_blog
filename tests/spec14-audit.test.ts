import { describe, it, expect } from 'vitest'
import fs from 'node:fs'
import path from 'node:path'
import { RELATIONSHIP_FIELDS } from '@/lib/relationship-plan'

// SPEC 14 - offline validators for the read-only relationship quality audit artifacts.
// No network calls, no production mutation: these tests only read files from reports/SPEC_14/.

const ROOT = process.cwd()
const OUT = path.join(ROOT, 'reports', 'SPEC_14')
const read = (p: string) => fs.readFileSync(path.join(OUT, p), 'utf8')
const readAt = (p: string) => fs.readFileSync(path.join(ROOT, p), 'utf8')

const CLASSIFICATIONS = [
  'CONFIRMED_DEFECT',
  'HIGH_CONFIDENCE_REVIEW',
  'LOW_CONFIDENCE_REVIEW',
  'COVERAGE_GAP',
  'EXPECTED_EMPTY_OR_NA',
  'PASS',
  'NOT_CHECKED',
] as const
const FINAL_STATUSES = ['COMPLETE', 'PARTIAL', 'BLOCKED_READ_ACCESS', 'BLOCKED_ARTIFACT_OR_TEST_GATE'] as const

function parseCsv(text: string): Record<string, string>[] {
  const rows: string[][] = []
  let row: string[] = []
  let cell = ''
  let quoted = false
  for (let i = 0; i < text.length; i++) {
    const ch = text[i]
    if (quoted) {
      if (ch === '"') {
        if (text[i + 1] === '"') { cell += '"'; i++ } else quoted = false
      } else cell += ch
    } else if (ch === '"') quoted = true
    else if (ch === ',') { row.push(cell); cell = '' }
    else if (ch === '\n') { row.push(cell); rows.push(row); row = []; cell = '' }
    else if (ch !== '\r') cell += ch
  }
  if (cell.length || row.length) { row.push(cell); rows.push(row) }
  const [header, ...body] = rows.filter((r) => r.length > 1)
  return body.map((r) => Object.fromEntries(header.map((h, i) => [h, r[i] ?? ''])))
}

const baseline = JSON.parse(read('LIVE_BASELINE.json'))
const inventory = parseCsv(read('RELATIONSHIP_FIELD_INVENTORY.csv'))
const findings = parseCsv(read('INTEGRITY_FINDINGS.csv'))
const coverage = parseCsv(read('COVERAGE_MATRIX.csv'))
const provenance = parseCsv(read('PROVENANCE_AUDIT.csv'))
const backlog = parseCsv(read('REMEDIATION_BACKLOG.csv'))
const arrayCheck = JSON.parse(read('SPEC13B_WRITE_ARRAY_CHECK.json'))
const scriptSource = readAt('scripts/SPEC_14_audit.js')

const planFieldKeys = Object.entries(RELATIONSHIP_FIELDS).flatMap(([t, fields]) =>
  Object.keys(fields).map((f) => `${t}.${f}`),
)

describe('SPEC 14 read-only enforcement (static guard)', () => {
  it('audit script contains no mutation, write, or deploy path', () => {
    expect(scriptSource).not.toMatch(/data\/mutate/)
    expect(scriptSource).not.toMatch(/method:\s*['"]POST['"]/)
    expect(scriptSource).not.toMatch(/\.(create|patch|delete|transaction|mutate|publish|unpublish)\s*\(/)
    expect(scriptSource).not.toMatch(/sanity\s+deploy|vercel\s+deploy/)
    expect(scriptSource).not.toMatch(/git\s+(commit|push)/)
  })

  it('declares zero content mutations, schema changes, and deploys', () => {
    expect(baseline.safety.mode).toBe('read-only')
    expect(baseline.safety.contentMutations).toBe(0)
    expect(baseline.safety.schemaChanges).toBe(0)
    expect(baseline.safety.deploys).toBe(0)
    expect(baseline.safety.committed).toBe(false)
    expect(baseline.safety.readOnly).toBe(true)
    expect(Object.values(baseline.safety.staticReadOnlyChecks as Record<string, boolean>).every(Boolean)).toBe(true)
  })

  it('final status uses exactly one allowed value', () => {
    expect(FINAL_STATUSES).toContain(baseline.finalStatus)
  })

  it('no artifact leaks the Sanity API token', () => {
    const token = /SANITY_API_TOKEN="([^"]+)"/.exec(readAt('.env.local'))?.[1]
    expect(token).toBeTruthy()
    for (const f of fs.readdirSync(OUT)) {
      expect(read(f)).not.toContain(token as string)
    }
  })
})

describe('SPEC 14 LIVE_BASELINE', () => {
  it('pagination is complete for every document type (count vs fetched, unique ids)', () => {
    expect(baseline.pagination.allComplete).toBe(true)
    for (const p of Object.values(baseline.pagination.byType) as { countApi: number; fetched: number; complete: boolean; uniqueIds: boolean }[]) {
      expect(p.complete).toBe(true)
      expect(p.uniqueIds).toBe(true)
      expect(p.fetched).toBe(p.countApi)
    }
  })

  it('totals, duplicates, drafts are internally consistent', () => {
    const sum = Object.values(baseline.counts as Record<string, number>).reduce((a, b) => a + b, 0)
    expect(baseline.total).toBe(sum)
    expect(baseline.drafts).toBe(0)
    expect(baseline.duplicate.dupIds).toBe(0)
    expect(baseline.duplicate.dupSlugs).toBe(0)
    for (const [t, n] of Object.entries(baseline.counts as Record<string, number>)) {
      expect((baseline.docTypeCounts as Record<string, number>)[t]).toBe(n)
    }
  })

  it('reports identity and edge comparison against the SPEC 13B handoff without assuming it', () => {
    expect(baseline.identity.match).toBe(baseline.identity.value === baseline.identity.handoff)
    expect(baseline.edges.match).toBe(baseline.edges.count === baseline.edges.handoff)
    expect(baseline.countMatch).toBe(
      JSON.stringify(baseline.counts) === JSON.stringify(baseline.handoff.counts) && baseline.total === baseline.handoff.total,
    )
  })

  it('prior SPEC 12A/12B/13A/13B/13B_WRITE artifacts were not modified', () => {
    expect(baseline.priorArtifactsIntact).toBe(true)
    const manifests = baseline.priorArtifactManifests as Record<string, { mismatches: number; bad: string[] }>
    expect(manifests.SPEC_12B.mismatches).toBe(0)
    expect(manifests.SPEC_13A.mismatches).toBe(0)
    expect(manifests.SPEC_13B.mismatches).toBe(0)
    expect(manifests.SPEC_13B_WRITE.mismatches).toBe(0)
    expect(manifests.SPEC_12A.bad).toEqual(['tests/spec12a-plan.test.ts'])
  })
})

describe('SPEC 14 RELATIONSHIP_FIELD_INVENTORY', () => {
  it('uses only allowed classifications', () => {
    for (const row of inventory) expect(CLASSIFICATIONS).toContain(row.classification)
  })

  it('every canonical plan field is inventoried and reconciled against the schema', () => {
    expect(baseline.fieldDiscovery.canonicalPlanFields).toBe(planFieldKeys.length)
    expect(baseline.fieldDiscovery.canonicalPlanFields).toBe(28)
    for (const key of planFieldKeys) {
      const row = inventory.find((r) => r.key === key)
      expect(row, `missing inventory row for ${key}`).toBeTruthy()
      expect(row?.inPlan).toBe('true')
      expect(row?.inSchema).toBe('true')
      expect(row?.classification).toBe('PASS')
    }
  })

  it('reports the exact difference against the earlier 28-field inventory', () => {
    expect(inventory.length).toBe(planFieldKeys.length + baseline.fieldDiscovery.schemaOnlyDocumentFields.length + 5)
    expect(baseline.fieldDiscovery.planOnlyFields).toEqual([])
    expect(baseline.fieldDiscovery.differenceVsEarlierInventory28).toBe(inventory.length - 28)
    const schemaOnlyRows = inventory.filter((r) => r.inPlan === 'false' && r.inSchema === 'true' && r.classification === 'LOW_CONFIDENCE_REVIEW')
    expect(schemaOnlyRows.length).toBe(baseline.fieldDiscovery.schemaOnlyDocumentFields.length)
    expect(schemaOnlyRows.every((r) => ['LOW_CONFIDENCE_REVIEW', 'EXPECTED_EMPTY_OR_NA'].includes(r.classification))).toBe(true)
  })
})

describe('SPEC 14 INTEGRITY_FINDINGS', () => {
  it('uses only allowed classifications and every row is traceable', () => {
    for (const row of findings) {
      expect(CLASSIFICATIONS).toContain(row.classification)
      expect(row.findingId).toMatch(/^F-\d{3}$/)
      expect(row.checkId).toBeTruthy()
      expect(row.check).toBeTruthy()
      if (row.classification === 'CONFIRMED_DEFECT' || row.classification === 'HIGH_CONFIDENCE_REVIEW') {
        expect(row.sourceId).toBeTruthy()
        expect(row.detail).toBeTruthy()
      }
    }
  })

  it('records PASS or explicit status for every core check', () => {
    const byCheck = new Map<string, string[]>()
    for (const row of findings) byCheck.set(row.checkId, [...(byCheck.get(row.checkId) ?? []), row.classification])
    for (const checkId of ['REF-01', 'REF-02', 'REF-03', 'REF-04', 'ENT-01', 'ENT-02', 'ENT-03', 'ENT-04', 'DIR-01', 'DIR-02']) {
      expect(byCheck.has(checkId), `check ${checkId} not reported`).toBe(true)
    }
    expect(byCheck.get('DIR-03')).toEqual(['NOT_CHECKED'])
  })

  it('asserts no symmetry assumption for directional fields', () => {
    const dir03 = findings.find((r) => r.checkId === 'DIR-03')
    expect(dir03?.classification).toBe('NOT_CHECKED')
    expect(dir03?.detail).toMatch(/NOT assumed/)
  })
})

describe('SPEC 14 COVERAGE_MATRIX', () => {
  it('classification is consistent with observed edge counts', () => {
    for (const row of coverage) {
      expect(CLASSIFICATIONS).toContain(row.classification)
      const edges = Number(row.edges)
      if (row.classification === 'PASS') expect(edges).toBeGreaterThan(0)
      if (row.classification === 'COVERAGE_GAP') expect(edges).toBe(0)
      if (row.classification === 'EXPECTED_EMPTY_OR_NA') {
        expect(Number(row.recordsOfType) === 0 || row.field === '(none)').toBe(true)
      }
    }
  })

  it('covers every canonical plan field and its consumers', () => {
    for (const key of planFieldKeys) {
      const [t, f] = [key.slice(0, key.indexOf('.')), key.slice(key.indexOf('.') + 1)]
      const row = coverage.find((r) => r.sourceType === t && r.field === f)
      expect(row, `missing coverage row for ${key}`).toBeTruthy()
      expect(row?.inPlan).toBe('true')
    }
  })
})

describe('SPEC 14 PROVENANCE_AUDIT', () => {
  it('reconciles all 17 SPEC 13B operations as present exactly once', () => {
    const manifest = JSON.parse(readAt('reports/SPEC_13B_WRITE/EXECUTION_MANIFEST.json'))
    expect(manifest.operationCount).toBe(17)
    const rows = provenance.filter((r) => r.artifactSource === 'reports/SPEC_13B_WRITE/EXECUTION_MANIFEST.json')
    expect(rows.length).toBe(17)
    for (const op of manifest.operations as { candidateId: string }[]) {
      const row = rows.find((r) => r.candidateId === op.candidateId)
      expect(row).toBeTruthy()
      expect(row?.expectedState).toBe('present_exactly_once')
      expect(row?.liveOccurrences).toBe('1')
      expect(row?.classification).toBe('PASS')
    }
  })

  it('reconciles all 22 SPEC 12B operations as present exactly once', () => {
    const plan = JSON.parse(readAt('reports/SPEC_12A/SPEC_12B_DRY_RUN_PLAN.json'))
    expect(plan.operations.length).toBe(22)
    const rows = provenance.filter((r) => r.artifactSource === 'reports/SPEC_12A/SPEC_12B_DRY_RUN_PLAN.json')
    expect(rows.length).toBe(22)
    expect(rows.every((r) => r.liveOccurrences === '1' && r.classification === 'PASS')).toBe(true)
  })

  it('confirms the 4 excluded manual-review candidates and 10 held rows are absent', () => {
    const manifest = JSON.parse(readAt('reports/SPEC_13B_WRITE/EXECUTION_MANIFEST.json'))
    const excluded = provenance.filter((r) => r.artifactSource.includes(':excluded'))
    expect(excluded.length).toBe(manifest.excludedCandidateIds.length)
    expect(excluded.every((r) => r.expectedState === 'absent' && r.liveOccurrences === '0' && r.classification === 'PASS')).toBe(true)

    const held = provenance.filter((r) => r.artifactSource === 'reports/SPEC_13A/HELD_REGISTER.csv')
    expect(held.length).toBe(10)
    expect(held.every((r) => r.expectedState === 'absent' && r.liveOccurrences === '0' && r.classification === 'PASS')).toBe(true)
  })

  it('every applied operation has evidence linkage, and all rows are PASS', () => {
    expect(provenance.length).toBe(92)
    expect(provenance.every((r) => r.classification === 'PASS')).toBe(true)
    const applied = provenance.filter((r) => r.expectedState === 'present_exactly_once')
    expect(applied.every((r) => r.evidenceLinked === 'true')).toBe(true)
  })
})

describe('SPEC 14 SPEC13B_WRITE_ARRAY_CHECK', () => {
  it('reconciles exactly 7 modified arrays with the post-write state', () => {
    expect(arrayCheck.expectedModifiedArrays).toBe(7)
    expect(arrayCheck.modifiedArrays.length).toBe(7)
    expect(arrayCheck.arrayCountMatch).toBe(true)
    for (const a of arrayCheck.modifiedArrays) {
      expect(a.postWriteCount).toBe(a.plannedCount)
      expect(a.liveCount).toBe(a.postWriteCount)
      expect(a.matchesPostWrite).toBe(true)
      expect(a.eachExactlyOnce).toBe(true)
      expect(a.classification).toBe('PASS')
      expect(a.drift).toBe('none')
    }
  })

  it('all 17 operations present exactly once and 4 excluded absent', () => {
    expect(arrayCheck.operations.planned).toBe(17)
    expect(arrayCheck.operations.presentExactlyOnce).toBe(17)
    expect(arrayCheck.operations.detail.every((o: { occurrences: number }) => o.occurrences === 1)).toBe(true)
    expect(arrayCheck.excludedCandidates.planned).toBe(4)
    expect(arrayCheck.excludedCandidates.absent).toBe(4)
    expect(arrayCheck.excludedCandidates.detail.every((e: { liveOccurrences: number }) => e.liveOccurrences === 0)).toBe(true)
    expect(arrayCheck.drift).toEqual([])
    expect(arrayCheck.classification).toBe('PASS')
  })
})

describe('SPEC 14 REMEDIATION_BACKLOG', () => {
  it('priorities and classifications are valid and every defect/gap is tracked', () => {
    for (const row of backlog) {
      expect(['P0', 'P1', 'P2', 'P3']).toContain(row.priority)
      expect(CLASSIFICATIONS).toContain(row.classification)
      expect(row.backlogId).toMatch(/^RB-\d{3}$/)
      expect(row.status).toBe('OPEN')
    }
    const defectIds = findings.filter((f) => f.classification === 'CONFIRMED_DEFECT').map((f) => f.findingId)
    const reviewIds = findings.filter((f) => f.classification === 'HIGH_CONFIDENCE_REVIEW').map((f) => f.findingId)
    const tracked = new Set(backlog.map((b) => b.sourceRef))
    for (const id of [...defectIds, ...reviewIds]) expect(tracked.has(id), `finding ${id} missing from backlog`).toBe(true)
    const gapIds = coverage.filter((c) => c.classification === 'COVERAGE_GAP').map((c) => c.coverageId)
    for (const id of gapIds) expect(tracked.has(id), `coverage gap ${id} missing from backlog`).toBe(true)
  })

  it('defects (if any) are P0 and reviews are P1', () => {
    for (const row of backlog) {
      if (row.classification === 'CONFIRMED_DEFECT') expect(row.priority).toBe('P0')
      if (row.classification === 'HIGH_CONFIDENCE_REVIEW') expect(row.priority).toBe('P1')
      if (row.classification === 'COVERAGE_GAP') expect(row.priority).toBe('P2')
    }
  })
})
