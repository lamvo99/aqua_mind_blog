import { describe, it, expect } from 'vitest'
import fs from 'node:fs'
import path from 'node:path'
import { RELATIONSHIP_FIELDS } from '@/lib/relationship-plan'

// SPEC 15B PREFLIGHT - offline validators for the read-only preflight package.
// No network calls, no production mutation: these tests only read local files.

const ROOT = process.cwd()
const OUT = path.join(ROOT, 'reports', 'SPEC_15B_PREFLIGHT')
const read = (p: string) => fs.readFileSync(path.join(OUT, p), 'utf8')
const readAt = (p: string) => fs.readFileSync(path.join(ROOT, p), 'utf8')

const STATUSES = [
  'READY_FOR_SEPARATE_APPROVAL',
  'SKIP_ALREADY_PRESENT',
  'HOLD_EVIDENCE',
  'HOLD_TARGET_MISMATCH',
  'HOLD_CONFLICT',
  'HOLD_BASELINE_DRIFT',
  'HOLD_ARTIFACT_INVALID',
] as const

const BASELINE_IDENTITY = 'c6e358d5524f46b7cd003db64c8e189fb0db12224b7301d68fbaf1257467aeda'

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

const liveBaseline = JSON.parse(read('LIVE_BASELINE.json'))
const manifest = JSON.parse(read('WRITE_MANIFEST_REVIEW_ONLY.json'))
const dryRun = JSON.parse(read('DRY_RUN_SUMMARY.json'))
const integrity = JSON.parse(read('ARTIFACT_INTEGRITY.json'))
const candidateRows = parseCsv(read('CANDIDATE_PREFLIGHT.csv'))
const spec15Candidates = parseCsv(readAt('reports/SPEC_15/CANDIDATES.csv'))
const spec15Evidence = parseCsv(readAt('reports/SPEC_15/EVIDENCE.csv'))
const scriptSource = readAt('scripts/SPEC_15B_preflight.js')

const originalProposeIds = spec15Candidates
  .filter((r) => r.decision === 'PROPOSE_WITH_CAVEAT')
  .map((r) => r.candidateId)
  .sort()

describe('SPEC 15B preflight - read-only enforcement (static guard)', () => {
  it('preflight script contains no mutation, write-to-Sanity, or VCS-write path', () => {
    expect(scriptSource).not.toMatch(/data\/mutate/)
    expect(scriptSource).not.toMatch(/method:\s*['"]POST['"]/)
    expect(scriptSource).not.toMatch(/\.(create|patch|delete|transaction|mutate|publish)\s*\(/)
    expect(scriptSource).not.toMatch(/sanity\s+deploy|vercel\s+deploy/)
    expect(scriptSource).not.toMatch(/git\s+(commit|push)/)
    expect(scriptSource).not.toMatch(/git\s+(checkout|reset)/)
  })

  it('runtime static guard passed and mutation audit is all zeros', () => {
    const lbChecks = liveBaseline.checks
    expect(lbChecks.find((c: { name: string }) => c.name === 'STATIC_GUARD_NO_MUTATION_SURFACE')?.status).toBe('PASS')
    expect(liveBaseline.mutationAudit.sanityMutations).toBe(0)
    expect(liveBaseline.mutationAudit.deploys).toBe(0)
    expect(liveBaseline.mutationAudit.commits).toBe(0)
    expect(liveBaseline.mutationAudit.pushes).toBe(0)
    expect(liveBaseline.mutationAudit.tokenLogged).toBe(false)
  })

  it('manifest metadata declares preflight-only, unauthorized, non-mutating', () => {
    expect(manifest.mode).toBe('PREFLIGHT_ONLY')
    expect(manifest.writeAuthorized).toBe(false)
    expect(manifest.productionMutationPerformed).toBe(false)
    expect(manifest.warning).toMatch(/NOT AUTHORIZED TO WRITE/)
    expect(dryRun.warning).toMatch(/NOT AUTHORIZED TO WRITE/)
    for (const k of ['sanityMutations', 'schemaEdits', 'contentEdits', 'deploys', 'commits', 'pushes']) {
      expect(dryRun.noWriteAssurance[k], k).toBe(0)
    }
  })

  it('no artifact or helper leaks the Sanity API token', () => {
    const token = /SANITY_API_TOKEN="([^"]+)"/.exec(readAt('.env.local'))?.[1]
    expect(token).toBeTruthy()
    for (const f of fs.readdirSync(OUT)) {
      expect(read(f), f).not.toContain(token as string)
    }
    expect(scriptSource).not.toContain(token as string)
  })
})

describe('SPEC 15B preflight - live baseline', () => {
  it('baseline verdict PASS with exact expected counts, edges and identity hash', () => {
    expect(liveBaseline.baselineVerdict).toBe('PASS')
    expect(liveBaseline.counts).toEqual({ species: 218, plant: 62, invertebrate: 56, coral: 48, equipment: 46, problem: 43 })
    expect(liveBaseline.total).toBe(473)
    expect(liveBaseline.edges).toBe(3190)
    expect(liveBaseline.identityHash).toBe(BASELINE_IDENTITY)
  })

  it('pagination completeness proven for every wiki type; zero drafts and integrity defects', () => {
    for (const [t, p] of Object.entries(liveBaseline.paginationProof as Record<string, { complete: boolean; expectedCount: number; fetchedCount: number; uniqueIds: number }>)) {
      expect(p.complete, t).toBe(true)
      expect(p.fetchedCount, t).toBe(p.expectedCount)
      expect(p.uniqueIds, t).toBe(p.expectedCount)
    }
    expect(liveBaseline.drafts).toBe(0)
    expect(liveBaseline.duplicateIds).toBe(0)
    expect(liveBaseline.duplicateEdges).toBe(0)
    expect(liveBaseline.selfLinks).toBe(0)
    expect(liveBaseline.danglingTargets).toBe(0)
    expect(liveBaseline.wrongTargetTypes).toBe(0)
    expect(liveBaseline.malformedEntries).toBe(0)
    expect(Object.keys(liveBaseline.duplicateSlugs)).toEqual([])
  })

  it('parentSpecies plan and schema both target invertebrate (SPEC 15A reconciliation holds)', () => {
    expect(liveBaseline.parentSpeciesReconciliation.agree).toBe(true)
    expect(liveBaseline.parentSpeciesReconciliation.schemaInvertebrate).toEqual(['invertebrate'])
    expect(liveBaseline.parentSpeciesReconciliation.planInvertebrate).toEqual(['invertebrate'])
    expect(liveBaseline.parentSpeciesReconciliation.schemaSpecies).toEqual(['species'])
    expect(liveBaseline.parentSpeciesReconciliation.planSpecies).toEqual(['species'])
    expect(RELATIONSHIP_FIELDS.invertebrate?.parentSpecies?.targets).toEqual(['invertebrate'])
  })
})

describe('SPEC 15B preflight - candidate audit (exactly 25)', () => {
  it('CSV and manifest each contain exactly the 25 original PROPOSE_WITH_CAVEAT candidates, no more, no fewer', () => {
    expect(originalProposeIds.length).toBe(25)
    expect(candidateRows.length).toBe(25)
    expect(manifest.candidates.length).toBe(25)
    expect(candidateRows.map((r) => r.candidateId).sort()).toEqual(originalProposeIds)
    expect(manifest.candidates.map((c: { candidateId: string }) => c.candidateId)).toEqual(originalProposeIds)
  })

  it('no HOLD/REJECT candidate was promoted into the preflight set', () => {
    const nonPropose = spec15Candidates
      .filter((r) => r.decision !== 'PROPOSE_WITH_CAVEAT')
      .map((r) => r.candidateId)
    expect(nonPropose.length).toBe(22)
    const preflightIds = new Set(candidateRows.map((r) => r.candidateId))
    for (const id of nonPropose) expect(preflightIds.has(id), id).toBe(false)
  })

  it('every preflight status is from the allowed vocabulary and rows kept original decision/confidence/risk', () => {
    const byId = new Map(spec15Candidates.map((r) => [r.candidateId, r]))
    for (const r of candidateRows) {
      expect(STATUSES).toContain(r.preflightStatus as never)
      const orig = byId.get(r.candidateId)!
      expect(r.decision).toBe('PROPOSE_WITH_CAVEAT')
      expect(r.confidence).toBe(orig.confidence)
      expect(r.risk).toBe(orig.riskTier)
      expect(r.caveat).toBe(orig.caveat)
    }
  })

  it('all source/target ids resolved live with matching types and names', () => {
    for (const r of candidateRows) {
      expect(r.liveSourceType, r.candidateId).toBe(r.sourceType)
      expect(r.liveTargetType, r.candidateId).toBe(r.targetType)
      expect(r.sourceTitle, r.candidateId).toBeTruthy()
      expect(r.targetTitle, r.candidateId).toBeTruthy()
      expect(r.sourceSlug, r.candidateId).toBeTruthy()
      expect(r.targetSlug, r.candidateId).toBeTruthy()
    }
  })

  it('every candidate field is allowed for its source type under the reconciled plan and actual schema', () => {
    for (const r of candidateRows) {
      expect(RELATIONSHIP_FIELDS[r.sourceType]?.[r.field], r.candidateId).toBeTruthy()
      expect(r.fieldAllowedPlan, r.candidateId).toBe('true')
      expect(r.fieldAllowedSchema, r.candidateId).toBe('true')
      const targets = RELATIONSHIP_FIELDS[r.sourceType]![r.field]!.targets
      expect(targets, r.candidateId).toContain(r.targetType)
    }
  })

  it('evidence linkage resolves for every candidate', () => {
    const evById = new Map(spec15Evidence.map((e) => [e.evidenceId, e]))
    for (const r of candidateRows) {
      expect(r.evidenceOk, r.candidateId).toBe('true')
      for (const id of r.evidenceIds.split(';')) {
        const ev = evById.get(id.trim())
        expect(ev, `${r.candidateId} -> ${id}`).toBeTruthy()
        expect(ev?.sourceUrl, `${r.candidateId} -> ${id}`).toMatch(/^https:\/\//)
      }
      expect(r.evidenceUrls, r.candidateId).toMatch(/^https:\/\//)
    }
  })

  it('no candidate edge already exists, no duplicate triples, no direction contradictions', () => {
    const triples = new Set<string>()
    for (const r of candidateRows) {
      expect(r.currentEdgePresent, r.candidateId).toBe('false')
      expect(r.duplicateCandidateIds, r.candidateId).toBe('')
      const k = `${r.sourceId}|${r.field}|${r.targetId}`
      expect(triples.has(k), `duplicate triple ${k}`).toBe(false)
      triples.add(k)
      expect(r.directionOk, r.candidateId).toBe('true')
      expect(r.contradictionCheck, r.candidateId).not.toBe('CONFLICT_FOUND')
    }
  })

  it('manifest rows carry baseline identity/edge anchors and full conflict notes field', () => {
    for (const c of manifest.candidates as { baselineIdentityHash: string; baselineEdgeCount: number; conflictNotes: string; manifestGeneratedAt: string }[]) {
      expect(c.baselineIdentityHash).toBe(BASELINE_IDENTITY)
      expect(c.baselineEdgeCount).toBe(3190)
      expect(typeof c.conflictNotes).toBe('string')
      expect(c.manifestGeneratedAt).toMatch(/^\d{4}-\d{2}-\d{2}T/)
    }
  })
})

describe('SPEC 15B preflight - dry-run arithmetic', () => {
  it('status counts in dry-run match the CSV exactly', () => {
    const csvCounts: Record<string, number> = {}
    for (const r of candidateRows) csvCounts[r.preflightStatus] = (csvCounts[r.preflightStatus] || 0) + 1
    expect(dryRun.statusCounts).toEqual(csvCounts)
    expect(dryRun.sourceProposals).toBe(25)
  })

  it('projection counts only READY candidates and the arithmetic is consistent', () => {
    const ready = candidateRows.filter((r) => r.preflightStatus === 'READY_FOR_SEPARATE_APPROVAL').length
    expect(dryRun.projected.readyCandidates).toBe(ready)
    expect(dryRun.projected.projectedEdgeCountIfReadyApplied).toBe(3190 + ready)
    const fieldSum = Object.values(dryRun.fieldSummary as { candidates: number; ready: number; projectedEdges: number; baselineEdges: number }[])
    expect(fieldSum.reduce((a, f) => a + f.candidates, 0)).toBe(25)
    expect(fieldSum.reduce((a, f) => a + f.ready, 0)).toBe(ready)
    for (const f of fieldSum) expect(f.projectedEdges).toBe(f.baselineEdges + f.ready)
  })

  it('duplicate-on-reapply simulation is zero after filtering', () => {
    expect(dryRun.duplicateSimulation.duplicateOnReapplyAfterFiltering).toBe(0)
    expect(dryRun.duplicateSimulation.alreadyPresentEdges).toBe(0)
    expect(dryRun.duplicateSimulation.duplicateProposals).toBe(0)
  })
})

describe('SPEC 15B preflight - artifact integrity', () => {
  it('SPEC 15 and SPEC 15A source artifacts verified unchanged', () => {
    expect(integrity.sourceArtifacts.allInputsVerified).toBe(true)
    expect(integrity.sourceArtifacts.spec15.mismatches).toEqual([])
    expect(integrity.sourceArtifacts.spec15a.mismatches).toEqual([])
  })

  it('HEAD unchanged, no tracked file modified beyond the preserved SPEC 15A plan edit', () => {
    expect(integrity.git.headUnchanged).toBe(true)
    expect(integrity.git.headAfter).toBe(integrity.git.headBefore)
    const newTracked = (integrity.git.statusAfter as string[]).filter(
      (l) => !l.startsWith('??') && !(integrity.git.statusBefore as string[]).includes(l),
    )
    expect(newTracked).toEqual([])
  })

  it('token leak scan passed and prior manifests recorded', () => {
    expect(integrity.tokenLeakScan.status).toBe('PASS')
    expect(integrity.tokenLeakScan.leaks).toBe(0)
    expect(integrity.mutationAudit.sanityMutations).toBe(0)
    expect(integrity.mutationAudit.commits).toBe(0)
    expect(integrity.mutationAudit.pushes).toBe(0)
  })
})
