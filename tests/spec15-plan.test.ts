import { describe, it, expect } from 'vitest'
import fs from 'node:fs'
import path from 'node:path'
import { RELATIONSHIP_FIELDS } from '@/lib/relationship-plan'

// SPEC 15 - offline validators for the evidence-gated coverage improvement plan.
// No network calls, no production mutation: these tests only read files from reports/SPEC_15/.

const ROOT = process.cwd()
const OUT = path.join(ROOT, 'reports', 'SPEC_15')
const read = (p: string) => fs.readFileSync(path.join(OUT, p), 'utf8')
const readAt = (p: string) => fs.readFileSync(path.join(ROOT, p), 'utf8')

const SCOPE_DECISIONS = ['CANDIDATE_FOUND', 'INTENTIONALLY_SPARSE', 'EXPECTED_EMPTY_OR_NA', 'HOLD_EVIDENCE', 'OUT_OF_SCOPE'] as const
const CANDIDATE_DECISIONS = ['PROPOSE_WITH_CAVEAT', 'HOLD_EVIDENCE', 'HOLD_CONFLICT', 'REJECT_SEMANTIC_MAPPING', 'SKIP_ALREADY_CORRECT'] as const
const CONFIDENCE = ['HIGH', 'MEDIUM', 'LOW'] as const
const RISK = ['P1', 'P2', 'P3'] as const

// The 11 SPEC 14 coverage gaps in scope for SPEC 15.
const GAPS = [
  'species.reefInteractionDetail',
  'invertebrate.compatibleSpecies',
  'invertebrate.suitableEquipment',
  'invertebrate.predatorPrey',
  'invertebrate.parentSpecies',
  'coral.relatedPosts',
  'coral.coralNeighbors',
  'equipment.compatibleEquipment',
  'equipment.relatedProblems',
  'inspiration.plants',
  'inspiration.equipment',
]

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

const integrity = JSON.parse(read('INTEGRITY_CHECKS.json'))
const simulation = JSON.parse(read('COVERAGE_SIMULATION.json'))
const fieldDecisions = parseCsv(read('FIELD_DECISIONS.csv'))
const candidates = parseCsv(read('CANDIDATES.csv'))
const evidence = parseCsv(read('EVIDENCE.csv'))
const held = parseCsv(read('HELD_REGISTER.csv'))
const scriptSource = readAt('scripts/SPEC_15_plan.js')

const BASELINE = { species: 218, plant: 62, invertebrate: 56, coral: 48, equipment: 46, problem: 43 }
const BASELINE_TOTAL = 473
const BASELINE_EDGES = 3190
const BASELINE_IDENTITY = 'c6e358d5524f46b7cd003db64c8e189fb0db12224b7301d68fbaf1257467aeda'

const planFieldKeys = new Set(
  Object.entries(RELATIONSHIP_FIELDS).flatMap(([t, fields]) => Object.keys(fields).map((f) => `${t}.${f}`)),
)

describe('SPEC 15 read-only enforcement (static guard)', () => {
  it('planning script contains no mutation, write, or deploy path', () => {
    expect(scriptSource).not.toMatch(/data\/mutate/)
    expect(scriptSource).not.toMatch(/method:\s*['"]POST['"]/)
    expect(scriptSource).not.toMatch(/\.(create|patch|delete|transaction|mutate|publish|unpublish)\s*\(/)
    expect(scriptSource).not.toMatch(/sanity\s+deploy|vercel\s+deploy/)
    expect(scriptSource).not.toMatch(/git\s+(commit|push)/)
  })

  it('runtime static guard passed and mutation audit is all zeros', () => {
    expect(integrity.staticGuard.pass).toBe(true)
    expect(integrity.staticGuard.violations).toEqual([])
    expect(integrity.mutationAudit.sanityMutations).toBe(0)
    expect(integrity.mutationAudit.schemaEdits).toBe(0)
    expect(integrity.mutationAudit.libFileEdits).toBe(0)
    expect(integrity.mutationAudit.deploys).toBe(0)
    expect(integrity.mutationAudit.commits).toBe(0)
    expect(integrity.mutationAudit.pushes).toBe(0)
  })

  it('final verdict uses exactly one allowed value', () => {
    expect(['COMPLETE', 'PARTIAL_EVIDENCE_LIMITED', 'BLOCKED_BASELINE_DRIFT']).toContain(integrity.verdict)
    expect(integrity.verdict).toBe('COMPLETE')
    expect(simulation.verdict).toBe(integrity.verdict)
  })

  it('no artifact leaks the Sanity API token', () => {
    const token = /SANITY_API_TOKEN="([^"]+)"/.exec(readAt('.env.local'))?.[1]
    expect(token).toBeTruthy()
    for (const f of fs.readdirSync(OUT)) {
      expect(read(f)).not.toContain(token as string)
    }
  })
})

describe('SPEC 15 baseline and simulation', () => {
  it('live baseline was re-verified and matches SPEC 14 exactly', () => {
    expect(integrity.baseline.match).toBe(true)
    expect(integrity.baseline.actual.counts).toEqual(BASELINE)
    expect(integrity.baseline.actual.total).toBe(BASELINE_TOTAL)
    expect(integrity.baseline.actual.edges).toBe(BASELINE_EDGES)
    expect(integrity.baseline.actual.identity).toBe(BASELINE_IDENTITY)
  })

  it('simulation is explicitly simulation-only and arithmetic is consistent', () => {
    expect(simulation.mode).toBe('SIMULATION_ONLY_NO_SANITY_WRITES')
    const proposed = candidates.filter((r) => r.decision === 'PROPOSE_WITH_CAVEAT').length
    expect(simulation.simulated.proposedEdgeAdds).toBe(proposed)
    expect(simulation.simulated.totalEdges).toBe(BASELINE_EDGES + proposed)
    expect(simulation.simulated.totalRecords).toBe(BASELINE_TOTAL)
    const perFieldProposed = Object.values(simulation.perGapField as Record<string, { proposedEdges: number }>)
      .reduce((a, v) => a + v.proposedEdges, 0)
    expect(perFieldProposed).toBe(proposed)
  })

  it('simulation covers exactly the 11 SPEC 14 gap fields; out-of-scope fields carry zero activity', () => {
    expect(Object.keys(simulation.perGapField).sort()).toEqual([...GAPS].sort())
    expect(simulation.outOfScopeFields).toEqual(['inspiration.plants', 'inspiration.equipment'])
    // Fields decided OUT_OF_SCOPE must have zero simulated activity.
    for (const k of simulation.outOfScopeFields as string[]) {
      const v = simulation.perGapField[k] as { currentEdges: number; proposedEdges: number; held: number; rejected: number }
      expect(v.currentEdges, k).toBe(0)
      expect(v.proposedEdges, k).toBe(0)
      expect(v.held, k).toBe(0)
      expect(v.rejected, k).toBe(0)
    }
  })

  it('gap fields still show zero live edges (nothing was written)', () => {
    for (const [k, v] of Object.entries(simulation.perGapField as Record<string, { currentEdges: number; simulatedEdgesAfterProposal: number; proposedEdges: number }>)) {
      expect(v.currentEdges, `${k} should have no live edges`).toBe(0)
      expect(v.simulatedEdgesAfterProposal).toBe(v.proposedEdges)
    }
  })
})

describe('SPEC 15 FIELD_DECISIONS', () => {
  it('has exactly 11 rows covering exactly the 11 gaps with valid enums', () => {
    expect(fieldDecisions.length).toBe(11)
    const keys = fieldDecisions.map((r) => `${r.sourceType}.${r.field}`).sort()
    expect(keys).toEqual([...GAPS].sort())
    for (const r of fieldDecisions) {
      expect(SCOPE_DECISIONS).toContain(r.scopeDecision as never)
      expect(CONFIDENCE).toContain(r.confidence as never)
      expect(RISK).toContain(r.riskTier as never)
      expect(r.rationale.length).toBeGreaterThan(20)
      expect(r.recommendedNextAction).toBeTruthy()
    }
  })

  it('canonical-plan fields are flagged in plan; the 2 inspiration fields are OUT_OF_SCOPE schema-only', () => {
    for (const r of fieldDecisions) {
      const key = `${r.sourceType}.${r.field}`
      if (r.sourceType === 'inspiration') {
        expect(r.scopeDecision).toBe('OUT_OF_SCOPE')
        expect(planFieldKeys.has(key)).toBe(false)
        expect(r.potentialEdgeCount).toBe('0')
      } else {
        expect(planFieldKeys.has(key), `${key} missing from canonical plan`).toBe(true)
        expect(r.scopeDecision).not.toBe('OUT_OF_SCOPE')
      }
    }
  })

  it('potentialEdgeCount equals the number of PROPOSE candidates per field', () => {
    for (const r of fieldDecisions) {
      const proposed = candidates.filter(
        (c) => c.sourceType === r.sourceType && c.field === r.field && c.decision === 'PROPOSE_WITH_CAVEAT',
      ).length
      expect(Number(r.potentialEdgeCount), `${r.fieldId} potentialEdgeCount`).toBe(proposed)
    }
  })

  it('scope decisions are consistent with candidate activity per field', () => {
    for (const r of fieldDecisions) {
      const rows = candidates.filter((c) => c.sourceType === r.sourceType && c.field === r.field)
      const proposed = rows.filter((c) => c.decision === 'PROPOSE_WITH_CAVEAT')
      if (r.scopeDecision === 'OUT_OF_SCOPE') {
        expect(rows.length, `${r.fieldId} must have zero candidates`).toBe(0)
      } else if (r.scopeDecision === 'EXPECTED_EMPTY_OR_NA') {
        expect(proposed.length, `${r.fieldId} must have zero proposals`).toBe(0)
      } else if (r.scopeDecision === 'HOLD_EVIDENCE') {
        expect(rows.length, `${r.fieldId} must document researched rows`).toBeGreaterThan(0)
        expect(proposed.length, `${r.fieldId} must have zero proposals`).toBe(0)
      } else {
        expect(proposed.length, `${r.fieldId} must have proposals`).toBeGreaterThan(0)
      }
    }
  })
})

describe('SPEC 15 CANDIDATES', () => {
  it('ids are unique, contiguous REL15-0001.. and decisions/enums are valid', () => {
    const ids = candidates.map((r) => r.candidateId).sort()
    expect(new Set(ids).size).toBe(ids.length)
    ids.forEach((id, i) => expect(id).toBe(`REL15-${String(i + 1).padStart(4, '0')}`))
    for (const r of candidates) {
      expect(CANDIDATE_DECISIONS).toContain(r.decision as never)
      expect(CONFIDENCE).toContain(r.confidence as never)
      expect(RISK).toContain(r.riskTier as never)
      expect(r.sourceId).not.toBe(r.targetId)
      expect(r.direction).toMatch(/source=.+ -> target=.+/)
      expect(r.rationale.length).toBeGreaterThan(20)
    }
  })

  it('every candidate field is a canonical plan field for its source type', () => {
    for (const r of candidates) {
      expect(planFieldKeys.has(`${r.sourceType}.${r.field}`), `${r.candidateId} field not in plan`).toBe(true)
    }
  })

  it('PROPOSE rows carry evidence, a non-LOW confidence, and a shaped entry', () => {
    for (const r of candidates.filter((c) => c.decision === 'PROPOSE_WITH_CAVEAT')) {
      expect(r.evidenceId, `${r.candidateId} evidenceId`).toBeTruthy()
      expect(r.confidence).not.toBe('LOW')
      expect(r.entryShape).toBeTruthy()
      expect(r.evidenceClass).toBeTruthy()
      expect(r.caveat).toBeTruthy()
    }
  })

  it('object-array fields carry a schema entry shape; ref fields carry plain ref', () => {
    const objectArrayFields = new Set(['predatorPrey', 'compatibleSpecies', 'coralNeighbors', 'reefInteractionDetail'])
    for (const r of candidates) {
      if (objectArrayFields.has(r.field)) expect(r.entryShape, `${r.candidateId} entryShape`).toMatch(/Entry\{/)
      if (r.field === 'parentSpecies') expect(r.entryShape).toBe('ref')
    }
  })

  it('every non-proposed candidate is registered in HELD_REGISTER with the same decision', () => {
    for (const r of candidates.filter((c) => c.decision !== 'PROPOSE_WITH_CAVEAT' && c.decision !== 'SKIP_ALREADY_CORRECT')) {
      const row = held.find((h) => h.candidateId === r.candidateId)
      expect(row, `${r.candidateId} missing from held register`).toBeTruthy()
      expect(row?.decision).toBe(r.decision)
    }
  })

  it('proposals are never LOW confidence (low-confidence candidates are held, not proposed)', () => {
    for (const r of candidates) {
      if (r.decision === 'PROPOSE_WITH_CAVEAT') expect(r.confidence, r.candidateId).not.toBe('LOW')
    }
    // Every LOW-confidence candidate must be in the held register.
    for (const r of candidates.filter((c) => c.confidence === 'LOW')) {
      expect(held.some((h) => h.candidateId === r.candidateId), `${r.candidateId} LOW but not held`).toBe(true)
    }
  })
})

describe('SPEC 15 EVIDENCE', () => {
  it('every row has a real URL (or live-query descriptor), claim, and access date', () => {
    expect(evidence.length).toBeGreaterThan(0)
    for (const e of evidence) {
      expect(e.sourceTitle).toBeTruthy()
      expect(e.claim.length).toBeGreaterThan(20)
      expect(e.accessDate).toMatch(/^\d{4}-\d{2}-\d{2}$/)
      if (e.sourceClass === 'LIVE_INVENTORY_QUERY') {
        expect(e.sourceUrl.startsWith('(live query:')).toBe(true)
      } else {
        expect(e.sourceUrl).toMatch(/^https:\/\/\S+$/)
      }
      expect(e.relatedCandidateIds).toBeTruthy()
    }
  })

  it('every evidence row resolves its related candidates; every candidate evidence ref resolves', () => {
    const ids = new Set(candidates.map((c) => c.candidateId))
    const evIds = new Set(evidence.map((e) => e.evidenceId))
    for (const e of evidence) {
      for (const id of e.relatedCandidateIds.split(';')) expect(ids.has(id.trim()), `${e.evidenceId} -> ${id}`).toBe(true)
    }
    for (const c of candidates) {
      if (!c.evidenceId) continue
      for (const id of c.evidenceId.split(';')) expect(evIds.has(id.trim()), `${c.candidateId} -> ${id}`).toBe(true)
    }
  })

  it('no fabricated URL scheme (no http:, no relative, no placeholder hosts)', () => {
    for (const e of evidence) {
      if (e.sourceClass === 'LIVE_INVENTORY_QUERY') continue
      expect(e.sourceUrl).not.toMatch(/^http:\/\//)
      expect(e.sourceUrl).not.toMatch(/example\.com|localhost|placeholder/i)
    }
  })
})

describe('SPEC 15 HELD_REGISTER', () => {
  it('register ids are unique HELD15-####, dated, and match candidate decisions', () => {
    const ids = held.map((h) => h.registerId)
    expect(new Set(ids).size).toBe(ids.length)
    const cand = new Map(candidates.map((c) => [c.candidateId, c]))
    for (const h of held) {
      expect(h.registerId).toMatch(/^HELD15-\d{4}$/)
      expect(h.dateChecked).toMatch(/^\d{4}-\d{2}-\d{2}$/)
      expect(['HOLD_EVIDENCE', 'HOLD_CONFLICT', 'REJECT_SEMANTIC_MAPPING']).toContain(h.decision as never)
      const c = cand.get(h.candidateId)
      expect(c, `${h.registerId} candidate`).toBeTruthy()
      expect(c?.decision).toBe(h.decision)
      expect(h.reason.length).toBeGreaterThan(10)
    }
  })

  it('register covers every rejection and hold exactly once', () => {
    const nonProposed = candidates.filter((c) => c.decision !== 'PROPOSE_WITH_CAVEAT' && c.decision !== 'SKIP_ALREADY_CORRECT')
    expect(held.length).toBe(nonProposed.length)
  })
})

describe('SPEC 15 prior-artifact protection', () => {
  it('no candidate reuses a SPEC 13A held/rejected triple or SPEC 13B excluded candidate id', () => {
    expect(integrity.checks.find((c: { name: string }) => c.name === 'NO_PROMOTION_OF_PRIOR_HELD_OR_EXCLUDED')?.status).toBe('PASS')
    const priorHeld = parseCsv(readAt('reports/SPEC_13A/HELD_REGISTER.csv'))
    const triples = new Set(candidates.map((c) => `${c.sourceId}|${c.field}|${c.targetId}`))
    for (const h of priorHeld) {
      expect(triples.has(`${h.sourceId}|${h.field}|${h.targetId}`), `reuses prior held ${h.registerId}`).toBe(false)
    }
    const manifest = JSON.parse(readAt('reports/SPEC_13B_WRITE/EXECUTION_MANIFEST.json'))
    const blob = JSON.stringify(candidates)
    for (const ex of manifest.excludedCandidateIds as string[]) {
      expect(blob.includes(ex), `references excluded ${ex}`).toBe(false)
    }
  })

  it('plan/schema drift for invertebrate.parentSpecies is documented, not silently fixed', () => {
    const warn = integrity.checks.find((c: { name: string }) => c.name === 'PLAN_SCHEMA_DRIFT_DOCUMENTED')
    expect(warn?.status).toBe('WARN')
    expect(warn?.detail).toMatch(/invertebrate\.parentSpecies/)
    // lib/relationship-plan.ts must be untouched by this run (SPEC 15 is read-only).
    const planSource = readAt('lib/relationship-plan.ts')
    expect(planSource).toContain("parentSpecies: { kind: 'ref', targets: ['species'] }")
  })

  it('prior artifact manifests are reported untouched', () => {
    expect(integrity.priorArtifacts).toEqual({
      spec12a: 'untouched',
      spec12b: 'untouched',
      spec13a: 'untouched(read-only reuse check)',
      spec13b: 'untouched(read-only reuse check)',
      spec14: 'untouched(read-only baseline use)',
    })
  })
})
