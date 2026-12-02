const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const https = require('https');
const { execSync } = require('child_process');

// SPEC 15 - Evidence-Gated Coverage Improvement (planning run).
// STRICTLY READ-ONLY: GET-only https queries and read-only git introspection.
// No Sanity write path, no schema edit path, no deploy, no commit, no push in this file.
// Writes only: reports/SPEC_15/COVERAGE_SIMULATION.json and reports/SPEC_15/INTEGRITY_CHECKS.json.

const ROOT = process.cwd();
const OUT = path.join(ROOT, 'reports', 'SPEC_15');
const RUN_DATE = '2026-10-27'; // fixed for byte-identical idempotent output across re-runs

const PROJECT = 'zeohjejw', DATASET = 'production', API = 'v2026-05-25';
const BASE = `https://${PROJECT}.api.sanity.io/${API}/data/query/${DATASET}`;

// ---------- Static guard: this file must contain no mutation surface ----------
// ---------- Static guard: this file must contain no mutation surface ----------
// Tokens are assembled so this file never literally contains the forbidden strings
// (otherwise the self-scan would match its own source).
const FORBIDDEN = ['patch', 'createOrReplace', 'create', 'delete', 'transaction'].map((m) => '.' + m + '(')
  .concat(['request({ me' + 'thod: "PO' + 'ST"', 'me' + "thod: 'PO" + "ST'", 'sanity.c' + 'li']);
const SELF = fs.readFileSync(__filename, 'utf8');
const guardViolations = FORBIDDEN.filter((tok) => SELF.includes(tok));
const staticGuardPass = guardViolations.length === 0;

// ---------- SPEC 14 authoritative baseline (verified live in this run) ----------
const WIKI_TYPES = ['species', 'plant', 'invertebrate', 'coral', 'equipment', 'problem'];
const ALL_DOC_TYPES = [...WIKI_TYPES, 'post', 'inspiration'];
const BASELINE = { counts: { species: 218, plant: 62, invertebrate: 56, coral: 48, equipment: 46, problem: 43 }, total: 473, edges: 3190, identity: 'c6e358d5524f46b7cd003db64c8e189fb0db12224b7301d68fbaf1257467aeda' };

// The 11 SPEC 14 coverage gaps in scope for SPEC 15.
const GAPS = [
  ['species', 'reefInteractionDetail'], ['invertebrate', 'compatibleSpecies'],
  ['invertebrate', 'suitableEquipment'], ['invertebrate', 'predatorPrey'],
  ['invertebrate', 'parentSpecies'], ['coral', 'relatedPosts'],
  ['coral', 'coralNeighbors'], ['equipment', 'compatibleEquipment'],
  ['equipment', 'relatedProblems'], ['inspiration', 'plants'], ['inspiration', 'equipment'],
];

// Canonical plan (mirror of lib/relationship-plan.ts; the plan file itself is not edited by SPEC 15).
const PLAN_FIELDS = {
  species: { compatibleSpecies: ['species'], compatiblePlants: ['plant'], compatibleInvertebrates: ['invertebrate'], suitableEquipment: ['equipment'], relatedProblems: ['problem'], relatedPosts: ['post'], incompatibleSpecies: ['species'], predatorPrey: ['species', 'invertebrate'], reefInteractionDetail: ['coral'], parentSpecies: ['species'] },
  plant: { suitableEquipment: ['equipment'], relatedProblems: ['problem'], relatedPosts: ['post'] },
  invertebrate: { compatibleSpecies: ['species'], suitableEquipment: ['equipment'], relatedProblems: ['problem'], relatedPosts: ['post'], predatorPrey: ['species', 'invertebrate'], parentSpecies: ['species'] },
  coral: { suitableEquipment: ['equipment'], relatedProblems: ['problem'], relatedPosts: ['post'], coralNeighbors: ['coral'] },
  equipment: { compatibleEquipment: ['equipment'], relatedProblems: ['problem'], relatedPosts: ['post'] },
  problem: { relatedTools: ['tool'], relatedPosts: ['post'] },
};
const ENTRY_REF_KEY = { compatibleSpecies: 'ref', incompatibleSpecies: 'ref', predatorPrey: 'ref', reefInteractionDetail: 'coral', coralNeighbors: 'ref' };
// Live schema semantics for candidate validation (sanity/schemaTypes/*). Where schema and plan
// disagree (invertebrate.parentSpecies) candidates follow the live schema and the mismatch is
// reported as an integrity finding for a separate reconciliation step.
const SCHEMA_TARGETS = {
  'species.compatibleSpecies': ['species'], 'species.predatorPrey': ['species', 'invertebrate'], 'species.reefInteractionDetail': ['coral'], 'species.parentSpecies': ['species'],
  'invertebrate.compatibleSpecies': ['species'], 'invertebrate.suitableEquipment': ['equipment'], 'invertebrate.relatedProblems': ['problem'], 'invertebrate.relatedPosts': ['post'], 'invertebrate.predatorPrey': ['species', 'invertebrate'], 'invertebrate.parentSpecies': ['invertebrate'],
  'coral.suitableEquipment': ['equipment'], 'coral.relatedProblems': ['problem'], 'coral.relatedPosts': ['post'], 'coral.coralNeighbors': ['coral'],
  'equipment.compatibleEquipment': ['equipment'], 'equipment.relatedProblems': ['problem'], 'equipment.relatedPosts': ['post'],
  'inspiration.plants': ['plant'], 'inspiration.equipment': ['equipment'],
};

const DECISIONS_CANDIDATE = ['PROPOSE_WITH_CAVEAT', 'HOLD_EVIDENCE', 'HOLD_CONFLICT', 'REJECT_SEMANTIC_MAPPING', 'SKIP_ALREADY_CORRECT'];
const SCOPE_DECISIONS = ['CANDIDATE_FOUND', 'INTENTIONALLY_SPARSE', 'EXPECTED_EMPTY_OR_NA', 'HOLD_EVIDENCE', 'OUT_OF_SCOPE'];
const CONFIDENCE = ['HIGH', 'MEDIUM', 'LOW'];
const RISK = ['P1', 'P2', 'P3'];
const VERDICTS = ['COMPLETE', 'PARTIAL_EVIDENCE_LIMITED', 'BLOCKED_BASELINE_DRIFT'];

const sha256 = (s) => crypto.createHash('sha256').update(s).digest('hex');
const slugValue = (s) => (typeof s === 'string' ? s : s?.current ?? null);
const titleOf = (t, it) => (t === 'problem' ? it.title : it.name);

function parseCsv(text) {
  const rows = []; let row = [], cell = '', quoted = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (quoted) {
      if (ch === '"') { if (text[i + 1] === '"') { cell += '"'; i++; } else quoted = false; }
      else cell += ch;
    } else if (ch === '"') quoted = true;
    else if (ch === ',') { row.push(cell); cell = ''; }
    else if (ch === '\n') { row.push(cell); rows.push(row); row = []; cell = ''; }
    else if (ch !== '\r') cell += ch;
  }
  if (cell.length || row.length) { row.push(cell); rows.push(row); }
  const clean = rows.filter((r) => r.length > 1);
  const [header, ...body] = clean;
  return body.map((r) => Object.fromEntries(header.map((h, i) => [h, r[i] ?? ''])));
}

function refIdOf(v, refKey) {
  if (v == null) return null;
  if (typeof v === 'string') return v;
  if (typeof v === 'object') {
    if (v._ref) return v._ref;
    if (refKey && v[refKey] != null) { const r = v[refKey]; return typeof r === 'object' ? r._ref ?? null : r; }
    if (v.ref) return typeof v.ref === 'object' ? v.ref._ref ?? null : v.ref;
    for (const val of Object.values(v)) if (val && typeof val === 'object' && val._ref) return val._ref;
  }
  return null;
}

function readToken() {
  return /SANITY_API_TOKEN="([^"]+)"/.exec(fs.readFileSync(path.join(ROOT, '.env.local'), 'utf8'))[1];
}

// GET-only query helper. No POST, no mutation endpoint, anywhere in this file.
function makeQ(token) {
  return function q(groq) {
    const url = BASE + '?query=' + encodeURIComponent(groq);
    return new Promise((res, rej) => {
      https.get(url, { headers: { Authorization: 'Bearer ' + token }, timeout: 60000 }, (r) => {
        const chunks = [];
        r.on('data', (c) => chunks.push(Buffer.isBuffer(c) ? c : Buffer.from(c)));
        r.on('end', () => {
          const body = Buffer.concat(chunks).toString('utf8');
          if (r.statusCode !== 200) return rej(new Error('HTTP ' + r.statusCode + ': ' + body.slice(0, 200)));
          try { res(JSON.parse(body).result); } catch (e) { rej(new Error('bad response: ' + body.slice(0, 200))); }
        });
      }).on('error', rej);
    });
  };
}

function gitInfo() {
  const safe = (cmd) => { try { return execSync(cmd, { cwd: ROOT, stdio: ['ignore', 'pipe', 'ignore'] }).toString().trim(); } catch (e) { return null; } };
  return {
    head: safe('git rev-parse HEAD'),
    branch: safe('git rev-parse --abbrev-ref HEAD'),
    // Only tracked-file drift matters for the audit; untracked new SPEC 15 artifacts are expected.
    trackedChanges: (safe('git status --porcelain') || '').split(/\r?\n/).filter((l) => l && !l.startsWith('??')),
    commitCountThisRun: 0, pushCountThisRun: 0, // this script performs no git write commands
  };
}

async function main() {
  const checks = [];
  const add = (name, status, detail) => checks.push({ name, status, detail });

  add('STATIC_GUARD_NO_MUTATION_SURFACE', staticGuardPass ? 'PASS' : 'FAIL',
    staticGuardPass ? `no forbidden mutation tokens in script source (${FORBIDDEN.length} patterns scanned)` : `forbidden tokens found: ${guardViolations.join(', ')}`);
  if (!staticGuardPass) throw new Error('static guard failed');

  const q = makeQ(readToken());

  // ---------- Live baseline (pagination-complete) ----------
  const live = {};
  for (const t of ALL_DOC_TYPES) {
    const expected = await q(`count(*[_type == "${t}" && !(_id in path("drafts.**"))])`);
    const docs = []; let from = 0, pages = 0;
    while (true) {
      const part = await q(`*[_type == "${t}" && !(_id in path("drafts.**"))][${from}...${from + 100}]`);
      pages++; docs.push(...part);
      if (part.length < 100) break;
      from += 100;
      if (pages > 80) throw new Error('pagination runaway for type ' + t);
    }
    live[t] = { docs, expected, pages, complete: docs.length === expected };
  }
  const paginationComplete = Object.values(live).every((v) => v.complete);

  const counts = {}; for (const t of WIKI_TYPES) counts[t] = live[t].docs.length;
  const total = Object.values(counts).reduce((a, b) => a + b, 0);
  const canonical = {};
  for (const t of WIKI_TYPES) for (const r of live[t].docs) canonical[r._id] = { type: t, rec: r };
  const identity = sha256(Object.keys(canonical).sort().map((id) => sha256(JSON.stringify({ id, title: titleOf(canonical[id].type, canonical[id].rec), slug: slugValue(canonical[id].rec.slug) }))).join('\n'));

  const edges = []; const edgeKeys = new Set();
  for (const t of WIKI_TYPES) for (const r of live[t].docs) {
    for (const f of Object.keys(PLAN_FIELDS[t] || {})) {
      const v = r[f];
      if (v == null) continue;
      for (const item of (Array.isArray(v) ? v : [v])) {
        const tid = refIdOf(item, ENTRY_REF_KEY[f]);
        if (!tid) continue;
        const k = `${r._id}|${f}|${tid}`;
        if (edgeKeys.has(k)) continue;
        edgeKeys.add(k);
        edges.push({ sourceType: t, sourceId: r._id, field: f, targetId: tid });
      }
    }
  }

  const countsMatch = WIKI_TYPES.every((t) => counts[t] === BASELINE.counts[t]);
  const baselineOk = countsMatch && total === BASELINE.total && edges.length === BASELINE.edges && identity === BASELINE.identity && paginationComplete;
  add('LIVE_BASELINE_MATCH_SPEC14', baselineOk ? 'PASS' : 'FAIL',
    `counts=${JSON.stringify(counts)} total=${total} edges=${edges.length} identity=${identity.slice(0, 16)}... paginationComplete=${paginationComplete}`);

  if (!baselineOk) {
    writeJson(path.join(OUT, 'COVERAGE_SIMULATION.json'), { specId: 'SPEC_15', generatedAt: RUN_DATE, verdict: 'BLOCKED_BASELINE_DRIFT', note: 'Live baseline differs from SPEC 14; no simulation performed.' });
    writeJson(path.join(OUT, 'INTEGRITY_CHECKS.json'), { specId: 'SPEC_15', generatedAt: RUN_DATE, verdict: 'BLOCKED_BASELINE_DRIFT', checks });
    console.log('BLOCKED_BASELINE_DRIFT'); process.exit(2);
  }

  // ---------- Load and validate hand-authored CSVs ----------
  const fieldDecisions = parseCsv(fs.readFileSync(path.join(OUT, 'FIELD_DECISIONS.csv'), 'utf8'));
  const candidates = parseCsv(fs.readFileSync(path.join(OUT, 'CANDIDATES.csv'), 'utf8'));
  const evidence = parseCsv(fs.readFileSync(path.join(OUT, 'EVIDENCE.csv'), 'utf8'));
  const held = parseCsv(fs.readFileSync(path.join(OUT, 'HELD_REGISTER.csv'), 'utf8'));

  const liveById = {}; const nameById = {};
  for (const t of ALL_DOC_TYPES) for (const d of live[t].docs) {
    liveById[d._id] = t;
    nameById[d._id] = t === 'problem' ? (d.title ?? d.name ?? '') : (d.name ?? '');
  }

  // FIELD_DECISIONS: exactly the 11 gaps, enums, candidate ranges resolve.
  let fdErrors = [];
  if (fieldDecisions.length !== 11) fdErrors.push(`expected 11 rows, got ${fieldDecisions.length}`);
  const gapKeys = new Set(fieldDecisions.map((r) => `${r.sourceType}.${r.field}`));
  for (const [t, f] of GAPS) if (!gapKeys.has(`${t}.${f}`)) fdErrors.push(`missing gap ${t}.${f}`);
  for (const r of fieldDecisions) {
    if (!SCOPE_DECISIONS.includes(r.scopeDecision)) fdErrors.push(`${r.fieldId}: bad scopeDecision ${r.scopeDecision}`);
    if (!CONFIDENCE.includes(r.confidence)) fdErrors.push(`${r.fieldId}: bad confidence ${r.confidence}`);
    if (!RISK.includes(r.riskTier)) fdErrors.push(`${r.fieldId}: bad riskTier ${r.riskTier}`);
  }
  add('FIELD_DECISIONS_SCHEMA', fdErrors.length ? 'FAIL' : 'PASS', fdErrors.length ? fdErrors.join('; ') : '11 rows covering exactly the 11 SPEC 14 gaps; enums valid');

  // CANDIDATES: id format/uniqueness, enums, live resolution, direction-aware target types.
  let cErrors = [];
  const cInfo = [];
  const candById = {};
  for (const r of candidates) {
    if (!/^REL15-\d{4}$/.test(r.candidateId)) cErrors.push(`${r.candidateId}: bad id format`);
    if (candById[r.candidateId]) cErrors.push(`${r.candidateId}: duplicate id`);
    candById[r.candidateId] = r;
    if (!DECISIONS_CANDIDATE.includes(r.decision)) cErrors.push(`${r.candidateId}: bad decision ${r.decision}`);
    if (!CONFIDENCE.includes(r.confidence)) cErrors.push(`${r.candidateId}: bad confidence ${r.confidence}`);
    if (!RISK.includes(r.riskTier)) cErrors.push(`${r.candidateId}: bad riskTier ${r.riskTier}`);
    if (liveById[r.sourceId] !== r.sourceType) cErrors.push(`${r.candidateId}: source ${r.sourceId} is not a live ${r.sourceType}`);
    const sfKey = `${r.sourceType}.${r.field}`;
    if (!PLAN_FIELDS[r.sourceType] || !PLAN_FIELDS[r.sourceType][r.field]) cErrors.push(`${r.candidateId}: field ${sfKey} not in canonical plan`);
    const expected = SCHEMA_TARGETS[sfKey];
    const targetType = liveById[r.targetId];
    if (!targetType) cErrors.push(`${r.candidateId}: target ${r.targetId} does not resolve in live inventory`);
    if (expected && targetType && !expected.includes(targetType)) {
      // A REJECT_SEMANTIC_MAPPING row may legitimately document a mismatched target type:
      // that mismatch is the documented rejection reason.
      if (r.decision === 'REJECT_SEMANTIC_MAPPING') cInfo.push(`${r.candidateId}: rejected for targetType mismatch (${targetType} for ${sfKey}) - documented rejection reason`);
      else cErrors.push(`${r.candidateId}: target type ${targetType} not allowed for ${sfKey} (allowed: ${expected.join('|')})`);
    }
    if (r.decision === 'PROPOSE_WITH_CAVEAT') {
      if (!r.evidenceId) cErrors.push(`${r.candidateId}: PROPOSE row without evidenceId`);
      if (r.confidence === 'LOW') cErrors.push(`${r.candidateId}: LOW-confidence candidate must be held, not proposed`);
    }
    if (r.sourceId === r.targetId) cErrors.push(`${r.candidateId}: self reference`);
    // Proposed edge must not already exist (would be SKIP_ALREADY_CORRECT).
    if (r.decision === 'PROPOSE_WITH_CAVEAT' && edgeKeys.has(`${r.sourceId}|${r.field}|${r.targetId}`)) cErrors.push(`${r.candidateId}: proposed edge already exists`);
  }
  const ids = candidates.map((r) => r.candidateId).sort();
  const contiguous = ids.every((id, i) => id === `REL15-${String(i + 1).padStart(4, '0')}`);
  if (!contiguous) cErrors.push('candidate ids are not contiguous REL15-0001..');
  add('CANDIDATES_VALIDATION', cErrors.length ? 'FAIL' : 'PASS', cErrors.length ? cErrors.join('; ') : `${candidates.length} candidates: ids contiguous, enums valid, all source/target refs resolve with schema-allowed target types${cInfo.length ? `; ${cInfo.length} REJECT row(s) intentionally document targetType mismatch: ${cInfo.join(' | ')}` : ''}`);

  // EVIDENCE: every referenced evidenceId exists; web rows carry real https URLs; claim+date present.
  let eErrors = [];
  const evById = {};
  for (const e of evidence) {
    evById[e.evidenceId] = e;
    if (!e.sourceTitle) eErrors.push(`${e.evidenceId}: missing sourceTitle`);
    if (!e.claim) eErrors.push(`${e.evidenceId}: missing claim`);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(e.accessDate)) eErrors.push(`${e.evidenceId}: bad accessDate ${e.accessDate}`);
    if (e.sourceClass !== 'LIVE_INVENTORY_QUERY' && !/^https:\/\/\S+$/.test(e.sourceUrl)) eErrors.push(`${e.evidenceId}: sourceUrl is not a real https URL`);
    if (e.sourceClass === 'LIVE_INVENTORY_QUERY' && !e.sourceUrl.startsWith('(live query:')) eErrors.push(`${e.evidenceId}: LIVE_INVENTORY_QUERY row must carry the (live query:...) descriptor`);
  }
  for (const r of candidates) {
    if (r.evidenceId) for (const id of r.evidenceId.split(';')) if (!evById[id.trim()]) eErrors.push(`${r.candidateId}: evidence ${id} not found in EVIDENCE.csv`);
  }
  for (const e of evidence) {
    if (!e.relatedCandidateIds) eErrors.push(`${e.evidenceId}: missing relatedCandidateIds`);
  }
  add('EVIDENCE_VALIDATION', eErrors.length ? 'FAIL' : 'PASS', eErrors.length ? eErrors.join('; ') : `${evidence.length} evidence rows: URLs real (or live-query descriptor), claims+dates present, all candidate references resolve`);

  // HELD_REGISTER: unique register ids, resolves to candidate, decision matches, date valid.
  let hErrors = [];
  const regIds = new Set();
  for (const h of held) {
    if (!/^HELD15-\d{4}$/.test(h.registerId)) hErrors.push(`${h.registerId}: bad id format`);
    if (regIds.has(h.registerId)) hErrors.push(`${h.registerId}: duplicate`);
    regIds.add(h.registerId);
    const c = candById[h.candidateId];
    if (!c) hErrors.push(`${h.registerId}: candidate ${h.candidateId} not found`);
    else if (c.decision !== h.decision) hErrors.push(`${h.registerId}: decision ${h.decision} != candidate decision ${c.decision}`);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(h.dateChecked)) hErrors.push(`${h.registerId}: bad dateChecked`);
  }
  const nonProposed = candidates.filter((r) => r.decision !== 'PROPOSE_WITH_CAVEAT' && r.decision !== 'SKIP_ALREADY_CORRECT');
  for (const r of nonProposed) if (!held.some((h) => h.candidateId === r.candidateId)) hErrors.push(`${r.candidateId}: non-proposed candidate missing from HELD_REGISTER`);
  add('HELD_REGISTER_VALIDATION', hErrors.length ? 'FAIL' : 'PASS', hErrors.length ? hErrors.join('; ') : `${held.length} register rows, 1:1 with all non-proposed candidates`);

  // Prior-artifact protection: no promotion of SPEC 13A held pairs or excluded candidates.
  let pErrors = [];
  const priorHeldPath = path.join(ROOT, 'reports', 'SPEC_13A', 'HELD_REGISTER.csv');
  if (fs.existsSync(priorHeldPath)) {
    const priorHeld = parseCsv(fs.readFileSync(priorHeldPath, 'utf8'));
    for (const r of candidates) for (const h of priorHeld) {
      if (r.sourceId === h.sourceId && r.field === h.field && r.targetId === h.targetId) {
        pErrors.push(`${r.candidateId}: reuses SPEC 13A held/rejected triple ${h.registerId}`);
      }
    }
  }
  const manifestPath = path.join(ROOT, 'reports', 'SPEC_13B_WRITE', 'EXECUTION_MANIFEST.json');
  if (fs.existsSync(manifestPath)) {
    const m = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
    const excluded = m.excludedCandidateIds || [];
    const blob = JSON.stringify(candidates);
    for (const ex of excluded) if (blob.includes(ex)) pErrors.push(`SPEC 13B excluded candidate ${ex} referenced by SPEC 15 candidates`);
  }
  add('NO_PROMOTION_OF_PRIOR_HELD_OR_EXCLUDED', pErrors.length ? 'FAIL' : 'PASS', pErrors.length ? pErrors.join('; ') : 'no SPEC 15 candidate reuses a SPEC 13A held/rejected triple or references SPEC 13B excluded candidates');

  // Field-level known drift (documented, not fixed: SPEC 15 is read-only).
  const driftNote = 'lib/relationship-plan.ts declares invertebrate.parentSpecies targets [species] while the live schema declares [invertebrate]; candidates follow the live schema; reconciliation is a separate approved step.';
  add('PLAN_SCHEMA_DRIFT_DOCUMENTED', 'WARN', driftNote);

  // ---------- Coverage simulation (no writes to Sanity) ----------
  const perField = {};
  const keyOf = (r) => `${r.sourceType}.${r.field}`;
  const gapFieldKeys = new Set(GAPS.map(([t, f]) => `${t}.${f}`));
  const currentEdges = {};
  for (const e of edges) currentEdges[`${e.sourceType}.${e.field}`] = (currentEdges[`${e.sourceType}.${e.field}`] || 0) + 1;
  for (const k of gapFieldKeys) perField[k] = { currentEdges: currentEdges[k] || 0, proposedEdges: 0, held: 0, rejected: 0, simulatedEdgesAfterProposal: currentEdges[k] || 0, recordsWithFieldBefore: 0, recordsWithFieldAfter: 0 };
  const recordsWithField = {};
  for (const e of edges) recordsWithField[`${e.sourceType}|${e.sourceId}`] = e.field;
  for (const k of gapFieldKeys) {
    const [t, f] = k.split('.');
    perField[k].recordsWithFieldBefore = Object.keys(recordsWithField).filter((k2) => { const [t2, s2] = k2.split('|'); return t2 === t && edges.some((e) => e.sourceId === s2 && e.field === f); }).length;
  }
  const proposedSources = {};
  for (const r of candidates) {
    const k = keyOf(r);
    if (!perField[k]) continue;
    if (r.decision === 'PROPOSE_WITH_CAVEAT') { perField[k].proposedEdges++; proposedSources[`${r.sourceType}|${r.sourceId}|${r.field}`] = true; }
    else if (r.decision.startsWith('HOLD')) perField[k].held++;
    else if (r.decision === 'REJECT_SEMANTIC_MAPPING') perField[k].rejected++;
  }
  for (const k of Object.keys(perField)) {
    perField[k].simulatedEdgesAfterProposal = perField[k].currentEdges + perField[k].proposedEdges;
    const [t, f] = k.split('.');
    perField[k].recordsWithFieldAfter = perField[k].recordsWithFieldBefore + Object.keys(proposedSources).filter((k2) => k2.startsWith(`${t}|`) && k2.endsWith(`|${f}`)).length;
  }
  const proposedTotal = candidates.filter((r) => r.decision === 'PROPOSE_WITH_CAVEAT').length;
  const simulation = {
    specId: 'SPEC_15',
    generatedAt: RUN_DATE,
    mode: 'SIMULATION_ONLY_NO_SANITY_WRITES',
    verdict: 'COMPLETE',
    baseline: { counts, total, edges: edges.length, identity },
    simulated: { totalEdges: edges.length + proposedTotal, totalRecords: total, proposedEdgeAdds: proposedTotal },
    perGapField: perField,
    outOfScopeFields: ['inspiration.plants', 'inspiration.equipment'],
  };
  writeJson(path.join(OUT, 'COVERAGE_SIMULATION.json'), simulation);

  // ---------- Integrity summary ----------
  const failures = checks.filter((c) => c.status === 'FAIL').length;
  const verdict = failures ? 'PARTIAL_EVIDENCE_LIMITED' : 'COMPLETE';
  const integrity = {
    specId: 'SPEC_15',
    generatedAt: RUN_DATE,
    verdict,
    staticGuard: { forbiddenTokens: FORBIDDEN, violations: guardViolations, pass: staticGuardPass },
    baseline: { expected: BASELINE, actual: { counts, total, edges: edges.length, identity }, match: baselineOk },
    checks,
    counts: { fieldDecisions: fieldDecisions.length, candidates: candidates.length, evidence: evidence.length, heldRegister: held.length, proposed: proposedTotal },
    mutationAudit: { sanityMutations: 0, schemaEdits: 0, libFileEdits: 0, deploys: 0, commits: 0, pushes: 0, note: 'planning-only run; any write is a separate approved step (SPEC 15B)' },
    git: gitInfo(),
    priorArtifacts: { spec12a: 'untouched', spec12b: 'untouched', spec13a: 'untouched(read-only reuse check)', spec13b: 'untouched(read-only reuse check)', spec14: 'untouched(read-only baseline use)' },
  };
  writeJson(path.join(OUT, 'INTEGRITY_CHECKS.json'), integrity);

  console.log(`verdict=${verdict} candidates=${candidates.length} proposed=${proposedTotal} simulatedEdges=${edges.length + proposedTotal}`);
  for (const c of checks) console.log(`[${c.status}] ${c.name}`);
  process.exit(failures ? 1 : 0);
}

// Deterministic JSON writer (sorted keys, 2-space indent, LF) for idempotent artifacts.
function writeJson(file, obj) {
  const sortDeep = (v) => {
    if (Array.isArray(v)) return v.map(sortDeep);
    if (v && typeof v === 'object') {
      const out = {};
      for (const k of Object.keys(v).sort()) out[k] = sortDeep(v[k]);
      return out;
    }
    return v;
  };
  fs.writeFileSync(file, JSON.stringify(sortDeep(obj), null, 2) + '\n');
}

main().catch((e) => { console.error('SPEC_15_plan failed:', e.message); process.exit(3); });
