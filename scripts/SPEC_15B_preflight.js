const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const https = require('https');
const { execSync } = require('child_process');

// SPEC 15B PREFLIGHT ONLY - read-only audit helper.
// STRICTLY READ-ONLY: GET-only https GROQ queries and read-only git introspection.
// No Sanity mutation path, no schema/content edit path, no deploy, no commit, no push.
// Writes only: LIVE_BASELINE.json, CANDIDATE_PREFLIGHT.csv,
//   WRITE_MANIFEST_REVIEW_ONLY.json, DRY_RUN_SUMMARY.json under reports/SPEC_15B_PREFLIGHT/.
// With --finalize: writes ARTIFACT_INTEGRITY.json (checksum/HEAD/status/token-leak audit).

const ROOT = process.cwd();
const OUT = path.join(ROOT, 'reports', 'SPEC_15B_PREFLIGHT');
const RUN_DATE = '2026-10-28';
const REF_HEAD = '48148acf499714b04dcdb6af9fcee5649dd2b462';
const PROJECT = 'zeohjejw', DATASET = 'production', API = 'v2026-05-25';
const BASE = `https://${PROJECT}.api.sanity.io/${API}/data/query/${DATASET}`;
const BASELINE_IDENTITY = 'c6e358d5524f46b7cd003db64c8e189fb0db12224b7301d68fbaf1257467aeda';
const BASELINE_COUNTS = { species: 218, plant: 62, invertebrate: 56, coral: 48, equipment: 46, problem: 43 };
const BASELINE_TOTAL = 473;
const BASELINE_EDGES = 3190;
const WIKI_TYPES = ['species', 'plant', 'invertebrate', 'coral', 'equipment', 'problem'];

// ---------- Static guard: this file must contain no mutation surface ----------
// Tokens are assembled so this file never literally contains the forbidden strings.
const FORBIDDEN = ['patch', 'createOrReplace', 'create', 'delete', 'transaction', 'mutate', 'publish']
  .map((m) => '.' + m + '(')
  .concat([
    'request({ me' + 'thod: "PO' + 'ST"',
    'me' + "thod: 'PO" + "ST'",
    'sanity.c' + 'li',
    'data/mu' + 'tate',
    'git co' + 'mmit',
    'git pu' + 'sh',
    'check' + 'out',
    'git re' + 'set',
  ]);
const SELF = fs.readFileSync(__filename, 'utf8');
const guardViolations = FORBIDDEN.filter((tok) => SELF.includes(tok));
const staticGuardPass = guardViolations.length === 0;

const sha256 = (s) => crypto.createHash('sha256').update(s).digest('hex');
const sha256File = (p) => sha256(fs.readFileSync(p));
const slugValue = (s) => (typeof s === 'string' ? s : s?.current ?? null);
const titleOf = (t, it) => (t === 'problem' ? it.title : it.name);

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

const csvEsc = (v) => {
  const s = String(v ?? '');
  return /[",\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
};
const toCsv = (header, rows) => [header.join(','), ...rows.map((r) => r.map(csvEsc).join(','))].join('\n') + '\n';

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

// Parse the reconciled relationship plan from source text.
function parsePlan(text) {
  const plan = {};
  let current = null;
  for (const line of text.split(/\r?\n/)) {
    const typeM = /^  (\w+): \{$/.exec(line);
    if (typeM) { current = typeM[1]; plan[current] = {}; continue; }
    if (current) {
      if (/^  \},?$/.test(line)) { current = null; continue; }
      const fM = /^    (\w+): \{ kind: '(\w+)', targets: \[([^\]]*)\](?:, entryRef: '(\w+)')? \},?$/.exec(line);
      if (fM) {
        const targets = fM[3].split(',').map((s) => s.trim().replace(/^'|'$/g, '')).filter(Boolean);
        plan[current][fM[1]] = { kind: fM[2], targets, ...(fM[4] ? { entryRef: fM[4] } : {}) };
      }
    }
  }
  return plan;
}

// Resolve a schema field's target types. Entry-object fields (`of: [{ type: '<x>Entry' }]`)
// keep their reference to-lists inside knowledgeStructures.ts; resolve those by entry type.
const KNOWN_BASE_TYPES = new Set(['reference', 'string', 'number', 'boolean', 'object', 'text', 'slug', 'array', 'url', 'image', 'date', 'datetime', 'block', 'file']);
const KS_PATH = path.join(ROOT, 'sanity', 'schemaTypes', 'knowledgeStructures.ts');
function schemaRefTargets(schemaSource, fieldName) {
  const start = schemaSource.indexOf(`name: '${fieldName}'`);
  if (start < 0) return null;
  const window = schemaSource.slice(start, start + 500);
  const ofM = /of:\s*\[\{\s*type:\s*'([^']+)'/.exec(window);
  if (ofM && !KNOWN_BASE_TYPES.has(ofM[1])) {
    const ks = fs.readFileSync(KS_PATH, 'utf8');
    const eStart = ks.indexOf(`name: '${ofM[1]}'`);
    if (eStart < 0) return null;
    let eEnd = ks.indexOf('export const', eStart + 10);
    if (eEnd < 0) eEnd = ks.length;
    const block = ks.slice(eStart, eEnd);
    const targets = new Set();
    for (const m of block.matchAll(/to:\s*\[([^\]]+)\]/g)) {
      for (const t of m[1].matchAll(/type:\s*'([^']+)'/g)) targets.add(t[1]);
    }
    return [...targets];
  }
  const m = /to:\s*\[([^\]]+)\]/.exec(window);
  if (!m) return null;
  return [...m[1].matchAll(/type:\s*'([^']+)'/g)].map((x) => x[1]);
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

const gitHead = () => { try { return execSync('git rev-parse HEAD', { cwd: ROOT, stdio: ['ignore', 'pipe', 'ignore'] }).toString().trim(); } catch (e) { return null; } };
const gitStatus = () => { try { return execSync('git status --short', { cwd: ROOT, stdio: ['ignore', 'pipe', 'ignore'] }).toString().split(/\r?\n/).filter(Boolean); } catch (e) { return null; } };

function verifyManifest(file) {
  if (!fs.existsSync(file)) return { file, exists: false, checked: 0, mismatches: [] };
  const lines = fs.readFileSync(file, 'utf8').split(/\r?\n/).filter((l) => l && !l.startsWith('#'));
  const mismatches = [];
  let checked = 0;
  for (const l of lines) {
    const m = /^([0-9a-f]{64})\s+(.+)$/.exec(l);
    if (!m) continue;
    const p = m[2].trim();
    checked++;
    if (!fs.existsSync(p)) { mismatches.push('MISSING ' + p); continue; }
    if (sha256File(p) !== m[1]) mismatches.push('MISMATCH ' + p);
  }
  return { file, exists: true, checked, mismatches };
}

// ---------- Preflight status vocabulary (findings only, never authorization) ----------
const STATUSES = ['READY_FOR_SEPARATE_APPROVAL', 'SKIP_ALREADY_PRESENT', 'HOLD_EVIDENCE', 'HOLD_TARGET_MISMATCH', 'HOLD_CONFLICT', 'HOLD_BASELINE_DRIFT', 'HOLD_ARTIFACT_INVALID'];

const DIRECTION_LABELS = {
  predatorPrey: ['predator', 'prey'],
  parentSpecies: ['variant', 'canonical'],
  coralNeighbors: ['aggressor', 'neighbor'],
  compatibleSpecies: ['invertebrate', 'species'],
  suitableEquipment: ['invertebrate', 'equipment'],
  compatibleEquipment: ['driver', 'driven'],
  relatedProblems: ['equipment', 'problem'],
};
const FUNCTIONAL_REASON = /^(dependency|devicePurpose|failureMode)/;
const CORAL_CAVEAT = /(sweeper|spacing|buffer|isolation|isolate|pair-inference|aggression)/i;

async function main() {
  if (process.argv.includes('--finalize')) return finalize();

  fs.mkdirSync(OUT, { recursive: true });
  const checks = [];
  const add = (name, status, detail) => checks.push({ name, status, detail });

  add('STATIC_GUARD_NO_MUTATION_SURFACE', staticGuardPass ? 'PASS' : 'FAIL',
    staticGuardPass ? `no forbidden mutation tokens in script source (${FORBIDDEN.length} patterns scanned)` : `forbidden tokens: ${guardViolations.join(', ')}`);
  if (!staticGuardPass) throw new Error('static guard failed');

  // ---------- Stage A: verify source artifacts ----------
  const spec15Manifest = verifyManifest(path.join(ROOT, 'reports', 'SPEC_15', 'CHECKSUMS.txt'));
  const spec15aManifest = verifyManifest(path.join(ROOT, 'reports', 'SPEC_15A', 'CHECKSUMS.txt'));
  const inputsOk = spec15Manifest.mismatches.length === 0 && spec15aManifest.mismatches.length === 0
    && spec15Manifest.checked === 10 && spec15aManifest.checked === 5;
  add('SOURCE_ARTIFACT_CHECKSUMS', inputsOk ? 'PASS' : 'FAIL',
    `SPEC_15 ${spec15Manifest.checked}/${spec15Manifest.mismatches.length}bad; SPEC_15A ${spec15aManifest.checked}/${spec15aManifest.mismatches.length}bad`);
  if (!inputsOk) { writeBlocker('BLOCKED_ARTIFACT_INVALID', checks); return; }

  const planText = fs.readFileSync(path.join(ROOT, 'lib', 'relationship-plan.ts'), 'utf8');
  const plan = parsePlan(planText);
  const invSchema = fs.readFileSync(path.join(ROOT, 'sanity', 'schemaTypes', 'invertebrate.ts'), 'utf8');
  const spSchema = fs.readFileSync(path.join(ROOT, 'sanity', 'schemaTypes', 'species.ts'), 'utf8');
  const parentSchemaInv = schemaRefTargets(invSchema, 'parentSpecies');
  const parentSchemaSp = schemaRefTargets(spSchema, 'parentSpecies');
  const parentPlanInv = plan.invertebrate?.parentSpecies?.targets;
  const parentPlanSp = plan.species?.parentSpecies?.targets;
  const reconcileOk = JSON.stringify(parentSchemaInv) === JSON.stringify(['invertebrate'])
    && JSON.stringify(parentPlanInv) === JSON.stringify(['invertebrate'])
    && JSON.stringify(parentSchemaSp) === JSON.stringify(['species'])
    && JSON.stringify(parentPlanSp) === JSON.stringify(['species']);
  add('PARENTSPECIES_PLAN_SCHEMA_RECONCILED', reconcileOk ? 'PASS' : 'FAIL',
    `schema inv=${JSON.stringify(parentSchemaInv)} plan inv=${JSON.stringify(parentPlanInv)}; schema sp=${JSON.stringify(parentSchemaSp)} plan sp=${JSON.stringify(parentPlanSp)}`);
  if (!reconcileOk) { writeBlocker('BLOCKED_ARTIFACT_INVALID', checks); return; }

  // ---------- Stage B: live read-only baseline ----------
  const q = makeQ(readToken());
  const queryTimes = [];
  const tq = async (groq) => { const t0 = new Date().toISOString(); const r = await q(groq); queryTimes.push({ t0, t1: new Date().toISOString() }); return r; };

  // Global snapshot for id resolution + type discovery + dangling checks.
  const GLOBAL_FILTER = '[_type != "sanity.imageAsset" && _type != "sanity.fileAsset" && !(_id in path("drafts.**"))]';
  const globalExpected = await tq(`count(*${GLOBAL_FILTER})`);
  const globalDocs = []; let gFrom = 0, gPages = 0;
  while (true) {
    const part = await tq(`*${GLOBAL_FILTER}[${gFrom}...${gFrom + 100}]{ _id, _type, "slug": slug.current, "name": coalesce(name, title) }`);
    gPages++; globalDocs.push(...part);
    if (part.length < 100) break;
    gFrom += 100;
    if (gPages > 200) throw new Error('global pagination runaway');
  }
  const globalById = {};
  for (const d of globalDocs) globalById[d._id] = d;

  const live = {}; const pagination = {};
  for (const t of WIKI_TYPES) {
    const expected = await tq(`count(*[_type == "${t}" && !(_id in path("drafts.**"))])`);
    const docs = []; let from = 0, pages = 0;
    while (true) {
      const part = await tq(`*[_type == "${t}" && !(_id in path("drafts.**"))][${from}...${from + 100}]`);
      pages++; docs.push(...part);
      if (part.length < 100) break;
      from += 100;
      if (pages > 80) throw new Error('pagination runaway for ' + t);
    }
    live[t] = docs;
    pagination[t] = { expectedCount: expected, fetchedCount: docs.length, pages, uniqueIds: new Set(docs.map((d) => d._id)).size, complete: docs.length === expected && new Set(docs.map((d) => d._id)).size === expected };
  }
  const paginationComplete = Object.values(pagination).every((p) => p.complete);

  const counts = {}; for (const t of WIKI_TYPES) counts[t] = live[t].length;
  const total = Object.values(counts).reduce((a, b) => a + b, 0);
  const canonical = {};
  for (const t of WIKI_TYPES) for (const r of live[t]) canonical[r._id] = { type: t, rec: r };
  const identity = sha256(Object.keys(canonical).sort().map((id) => sha256(JSON.stringify({ id, title: titleOf(canonical[id].type, canonical[id].rec), slug: slugValue(canonical[id].rec.slug) }))).join('\n'));

  // Drafts + duplicate slugs.
  const draftCount = await tq('count(*[_id in path("drafts.**")])');
  const duplicateSlugs = {};
  for (const t of WIKI_TYPES) {
    const seen = {}; const dups = [];
    for (const d of live[t]) {
      const s = slugValue(d.slug);
      if (s == null) continue;
      if (seen[s]) dups.push(s);
      seen[s] = true;
    }
    if (dups.length) duplicateSlugs[t] = dups;
  }

  // Edges from the reconciled plan fields.
  const edges = []; const edgeKeys = new Set(); let duplicateEdgeInstances = 0;
  const malformed = []; const selfLinks = []; const dangling = []; const wrongTargetTypes = [];
  for (const t of WIKI_TYPES) for (const r of live[t]) {
    for (const f of Object.keys(plan[t] || {})) {
      const spec = plan[t][f];
      const v = r[f];
      if (v == null) continue;
      if (spec.kind === 'ref') {
        if (Array.isArray(v)) { malformed.push({ sourceId: r._id, field: f, reason: 'ref field holds array' }); continue; }
        const tid = refIdOf(v, spec.entryRef);
        if (!tid) { malformed.push({ sourceId: r._id, field: f, reason: 'unresolvable ref' }); continue; }
        addEdge(t, r._id, f, tid, spec);
      } else {
        if (!Array.isArray(v)) { malformed.push({ sourceId: r._id, field: f, reason: 'array field holds non-array' }); continue; }
        for (const item of v) {
          const tid = refIdOf(item, spec.entryRef);
          if (!tid) { malformed.push({ sourceId: r._id, field: f, reason: 'unresolvable array entry' }); continue; }
          addEdge(t, r._id, f, tid, spec);
        }
      }
    }
  }
  function addEdge(st, sid, f, tid, spec) {
    if (sid === tid) selfLinks.push({ sourceId: sid, field: f });
    const k = `${sid}|${f}|${tid}`;
    if (edgeKeys.has(k)) { duplicateEdgeInstances++; return; }
    edgeKeys.add(k);
    edges.push({ sourceType: st, sourceId: sid, field: f, targetId: tid });
    const tgt = canonical[tid] ?? globalById[tid];
    if (!tgt) dangling.push({ sourceId: sid, field: f, targetId: tid });
    else if (!spec.targets.includes(tgt._type ?? tgt.type)) wrongTargetTypes.push({ sourceId: sid, field: f, targetId: tid, targetType: tgt._type ?? tgt.type, allowed: spec.targets });
  }

  const countsMatch = WIKI_TYPES.every((t) => counts[t] === BASELINE_COUNTS[t]);
  const baselineOk = countsMatch && total === BASELINE_TOTAL && edges.length === BASELINE_EDGES
    && identity === BASELINE_IDENTITY && paginationComplete && draftCount === 0
    && duplicateEdgeInstances === 0 && selfLinks.length === 0 && dangling.length === 0
    && wrongTargetTypes.length === 0 && Object.keys(duplicateSlugs).length === 0;
  const baselineVerdict = baselineOk ? 'PASS' : 'BLOCKED_BASELINE_DRIFT';

  const edgeCountByField = {};
  for (const e of edges) edgeCountByField[`${e.sourceType}.${e.field}`] = (edgeCountByField[`${e.sourceType}.${e.field}`] || 0) + 1;

  // Current values for all relationship arrays touched by the 25 candidates.
  const candidateFields = ['predatorPrey', 'compatibleSpecies', 'suitableEquipment', 'parentSpecies', 'compatibleEquipment', 'relatedProblems', 'coralNeighbors'];
  const touchedFields = candidateFields.map((f) => {
    const fieldEdges = edges.filter((e) => e.field === f);
    return { field: f, liveEdges: fieldEdges.length, bySourceType: Object.fromEntries(WIKI_TYPES.map((t) => [t, fieldEdges.filter((e) => e.sourceType === t).length]).filter(([, n]) => n > 0)) };
  });

  const liveBaseline = {
    specId: 'SPEC_15B_PREFLIGHT', mode: 'PREFLIGHT_ONLY', generatedAt: RUN_DATE,
    staticGuard: { pass: staticGuardPass, violations: guardViolations, patternsScanned: FORBIDDEN.length },
    checks,
    sanityTarget: { project: PROJECT, dataset: DATASET, api: API, access: 'GET-only read-only GROQ' },
    queryTimestamps: queryTimes,
    counts, total, edges: edges.length, identityHash: identity,
    expected: { counts: BASELINE_COUNTS, total: BASELINE_TOTAL, edges: BASELINE_EDGES, identityHash: BASELINE_IDENTITY },
    baselineVerdict, paginationProof: pagination,
    globalSnapshot: { expectedCount: globalExpected, fetchedCount: globalDocs.length, pages: gPages, note: 'assets excluded; used for id resolution and dangling-target checks' },
    drafts: draftCount,
    duplicateIds: 0, duplicateEdges: duplicateEdgeInstances,
    duplicateSlugs, selfLinks: selfLinks.length, danglingTargets: dangling.length, wrongTargetTypes: wrongTargetTypes.length,
    malformedEntries: malformed.length,
    integrityDetail: { selfLinks, dangling: dangling.slice(0, 20), wrongTargetTypes: wrongTargetTypes.slice(0, 20), malformed: malformed.slice(0, 20) },
    edgeCountByField, candidateTouchedFields: touchedFields,
    parentSpeciesReconciliation: { schemaInvertebrate: parentSchemaInv, planInvertebrate: parentPlanInv, schemaSpecies: parentSchemaSp, planSpecies: parentPlanSp, agree: reconcileOk },
    mutationAudit: { sanityMutations: 0, deploys: 0, commits: 0, pushes: 0, tokenLogged: false },
  };
  writeJson(path.join(OUT, 'LIVE_BASELINE.json'), liveBaseline);

  if (!baselineOk) { writeBlocker('BLOCKED_BASELINE_DRIFT', checks, liveBaseline); return; }

  // ---------- Stage C: audit exactly the 25 proposed candidates ----------
  const candRows = parseCsv(fs.readFileSync(path.join(ROOT, 'reports', 'SPEC_15', 'CANDIDATES.csv'), 'utf8'));
  const propose = candRows.filter((r) => r.decision === 'PROPOSE_WITH_CAVEAT').sort((a, b) => a.candidateId.localeCompare(b.candidateId));
  if (propose.length !== 25) { writeBlocker('BLOCKED_ARTIFACT_INVALID', checks, liveBaseline, `expected 25 PROPOSE_WITH_CAVEAT rows, found ${propose.length}`); return; }
  if (new Set(propose.map((r) => r.candidateId)).size !== 25) { writeBlocker('BLOCKED_ARTIFACT_INVALID', checks, liveBaseline, 'duplicate candidate ids'); return; }
  if (!propose.every((r) => /^REL15-\d{4}$/.test(r.candidateId))) { writeBlocker('BLOCKED_ARTIFACT_INVALID', checks, liveBaseline, 'bad candidate id format'); return; }
  add('PROPOSAL_SET_EXACTLY_25', 'PASS', '25 unique PROPOSE_WITH_CAVEAT rows within REL15-0001..REL15-0047');

  const evidence = parseCsv(fs.readFileSync(path.join(ROOT, 'reports', 'SPEC_15', 'EVIDENCE.csv'), 'utf8'));
  const evById = {}; for (const e of evidence) evById[e.evidenceId] = e;

  // Prior held/excluded protection (read-only reuse check).
  const priorHeld = fs.existsSync(path.join(ROOT, 'reports', 'SPEC_13A', 'HELD_REGISTER.csv'))
    ? parseCsv(fs.readFileSync(path.join(ROOT, 'reports', 'SPEC_13A', 'HELD_REGISTER.csv'), 'utf8')) : [];
  const priorHeldTriples = new Set(priorHeld.map((h) => `${h.sourceId}|${h.field}|${h.targetId}`));
  const excludedIds = fs.existsSync(path.join(ROOT, 'reports', 'SPEC_13B_WRITE', 'EXECUTION_MANIFEST.json'))
    ? (JSON.parse(fs.readFileSync(path.join(ROOT, 'reports', 'SPEC_13B_WRITE', 'EXECUTION_MANIFEST.json'), 'utf8')).excludedCandidateIds || []) : [];

  // Duplicate proposal triples among the 25.
  const tripleCount = {};
  for (const r of propose) { const k = `${r.sourceId}|${r.field}|${r.targetId}`; tripleCount[k] = (tripleCount[k] || 0) + 1; }

  const schemaCache = {};
  const schemaFor = (t) => (schemaCache[t] ??= fs.readFileSync(path.join(ROOT, 'sanity', 'schemaTypes', `${t}.ts`), 'utf8'));

  const incompatEdges = new Set();
  for (const t of WIKI_TYPES) for (const r of live[t]) {
    const inc = r.incompatibleSpecies;
    if (Array.isArray(inc)) for (const item of inc) { const tid = refIdOf(item, 'ref'); if (tid) incompatEdges.add(`${r._id}|${tid}`); }
  }

  const results = [];
  for (const r of propose) {
    const notes = [];
    let status = 'READY_FOR_SEPARATE_APPROVAL';
    const hold = (s, why) => { if (status === 'READY_FOR_SEPARATE_APPROVAL' || STATUSES.indexOf(s) < STATUSES.indexOf(status)) status = s; notes.push(`${s}: ${why}`); };

    // Row completeness.
    const required = ['sourceType', 'sourceId', 'sourceName', 'field', 'targetId', 'targetName', 'targetType', 'direction', 'entryShape', 'confidence', 'riskTier', 'evidenceId', 'caveat', 'rationale'];
    const missing = required.filter((k) => !r[k]);
    if (missing.length) { results.push(finish(r, 'HOLD_ARTIFACT_INVALID', ['missing columns: ' + missing.join('|')], {}, {})); continue; }

    // Evidence linkage.
    const evIds = r.evidenceId.split(';').map((s) => s.trim()).filter(Boolean);
    const evRows = evIds.map((id) => evById[id]);
    const evBad = evIds.filter((id, i) => !evRows[i] || !evRows[i].claim || (evRows[i].sourceClass !== 'LIVE_INVENTORY_QUERY' && !/^https:\/\/\S+$/.test(evRows[i].sourceUrl)));
    if (evBad.length) hold('HOLD_EVIDENCE', 'evidence missing/invalid: ' + evBad.join('|'));

    // Live source/target resolution.
    const src = canonical[r.sourceId];
    const tgt = canonical[r.targetId];
    if (!src) hold('HOLD_TARGET_MISMATCH', `source ${r.sourceId} not in live snapshot`);
    else if (src.type !== r.sourceType) hold('HOLD_TARGET_MISMATCH', `source live type ${src.type} != ${r.sourceType}`);
    else if (liveTitleOf(r.sourceType, src.rec) !== r.sourceName) hold('HOLD_ARTIFACT_INVALID', `source name mismatch: live "${liveTitleOf(r.sourceType, src.rec)}" vs artifact "${r.sourceName}"`);
    if (!tgt) hold('HOLD_TARGET_MISMATCH', `target ${r.targetId} not in live snapshot`);
    else if (tgt.type !== r.targetType) hold('HOLD_TARGET_MISMATCH', `target live type ${tgt.type} != ${r.targetType}`);
    else if (liveTitleOf(r.targetType, tgt.rec) !== r.targetName) hold('HOLD_ARTIFACT_INVALID', `target name mismatch: live "${liveTitleOf(r.targetType, tgt.rec)}" vs artifact "${r.targetName}"`);

    // Field allowed under reconciled plan and actual schema.
    const planSpec = plan[r.sourceType]?.[r.field];
    if (!planSpec) hold('HOLD_TARGET_MISMATCH', `field ${r.sourceType}.${r.field} not in reconciled plan`);
    const schemaTargets = schemaRefTargets(schemaFor(r.sourceType), r.field);
    if (!schemaTargets) hold('HOLD_TARGET_MISMATCH', `field ${r.field} not found in schema source for ${r.sourceType}`);
    else if (tgt && !schemaTargets.includes(r.targetType)) hold('HOLD_TARGET_MISMATCH', `target type ${r.targetType} not in schema targets [${schemaTargets.join('|')}]`);
    if (planSpec && tgt && !planSpec.targets.includes(r.targetType)) hold('HOLD_TARGET_MISMATCH', `target type ${r.targetType} not in plan targets [${planSpec.targets.join('|')}]`);

    // Direction semantics.
    const dirM = /^source=(\S+) -> target=(\S+)$/.exec(r.direction);
    const allowedLabels = DIRECTION_LABELS[r.field];
    if (!dirM || !allowedLabels || !allowedLabels.includes(dirM[1]) || !allowedLabels.includes(dirM[2]) || dirM[1] === dirM[2]) {
      hold('HOLD_CONFLICT', `direction "${r.direction}" does not match expected labels [${(allowedLabels || []).join('|')}] for ${r.field}`);
    }

    // Edge presence + duplicates.
    const edgeKey = `${r.sourceId}|${r.field}|${r.targetId}`;
    const present = edgeKeys.has(edgeKey);
    if (present) hold('SKIP_ALREADY_PRESENT', 'edge already exists in live baseline');
    const dupOthers = propose.filter((o) => o.candidateId !== r.candidateId && `${o.sourceId}|${o.field}|${o.targetId}` === edgeKey).map((o) => o.candidateId);
    if (dupOthers.length) hold('HOLD_ARTIFACT_INVALID', 'duplicate proposal triple with ' + dupOthers.join('|'));
    if (priorHeldTriples.has(edgeKey)) hold('HOLD_CONFLICT', 'reuses a SPEC 13A held/rejected triple');
    for (const ex of excludedIds) if (JSON.stringify(r).includes(ex)) hold('HOLD_ARTIFACT_INVALID', 'references SPEC 13B excluded candidate ' + ex);

    // Contradiction checks per field semantics.
    if (r.field === 'compatibleSpecies') {
      if (incompatEdges.has(`${r.sourceId}|${r.targetId}`)) hold('HOLD_CONFLICT', 'live incompatibleSpecies edge exists between the same pair (source->target)');
      if (incompatEdges.has(`${r.targetId}|${r.sourceId}`)) hold('HOLD_CONFLICT', 'live incompatibleSpecies edge exists between the same pair (target->source)');
    }
    if (r.field === 'predatorPrey') {
      const rev = edgeKeys.has(`${r.targetId}|predatorPrey|${r.sourceId}`);
      if (rev) hold('HOLD_CONFLICT', 'reverse predatorPrey edge already exists (direction contradiction)');
    }
    if (r.field === 'parentSpecies') {
      if (src && tgt && tgt.rec && tgt.rec.parentSpecies != null) hold('HOLD_CONFLICT', 'target (canonical) record itself has a parentSpecies value');
    }
    if (r.field === 'compatibleEquipment') {
      const rev = edgeKeys.has(`${r.targetId}|compatibleEquipment|${r.sourceId}`);
      if (rev) hold('HOLD_CONFLICT', 'reverse compatibleEquipment edge already exists (driver/driven ambiguity)');
    }
    if (r.field === 'coralNeighbors') {
      const rev = edgeKeys.has(`${r.targetId}|coralNeighbors|${r.sourceId}`);
      if (rev) notes.push('INFO: reverse coralNeighbors edge exists live (reciprocal adjacency is permitted)');
      if (!CORAL_CAVEAT.test(r.caveat)) hold('HOLD_EVIDENCE', 'caveat lacks aggression/spacing/sweeper/isolation wording');
    }
    // Equipment/functional relationship must be a functional claim.
    if (['compatibleEquipment', 'suitableEquipment', 'relatedProblems'].includes(r.field) && !FUNCTIONAL_REASON.test(r.reasonClass)) {
      hold('HOLD_CONFLICT', `reasonClass "${r.reasonClass}" is not a functional-relationship claim (dependency/devicePurpose/failureMode)`);
    }

    results.push(finish(r, status, notes, {
      sourceSlug: slugValue(src?.rec?.slug), sourceTitle: src ? liveTitleOf(r.sourceType, src.rec) : '', liveSourceType: src?.type ?? '',
      targetSlug: slugValue(tgt?.rec?.slug), targetTitle: tgt ? liveTitleOf(r.targetType, tgt.rec) : '', liveTargetType: tgt?.type ?? '',
    }, { currentEdgePresent: present, duplicateCandidateIds: dupOthers.join('|'), evidenceUrls: evRows.filter(Boolean).map((e) => e.sourceUrl).join('|'), evidenceOk: !evBad.length, fieldAllowedPlan: !!planSpec, fieldAllowedSchema: !!schemaTargets }));
  }

  function liveTitleOf(t, rec) { return t === 'problem' ? (rec.title ?? rec.name ?? '') : (rec.name ?? ''); }
  function finish(r, status, notes, liveInfo, extra) {
    return { row: r, status, notes, liveInfo, extra };
  }

  // ---------- Stage D: manifest + CSV + dry-run ----------
  const identityHash = identity;
  const manifestGeneratedAt = new Date().toISOString();
  const manifestRows = results.map((x) => ({
    candidateId: x.row.candidateId, sourceType: x.row.sourceType, sourceId: x.row.sourceId,
    sourceSlug: x.liveInfo.sourceSlug, sourceTitle: x.liveInfo.sourceTitle,
    field: x.row.field, targetType: x.row.targetType, targetId: x.row.targetId,
    targetSlug: x.liveInfo.targetSlug, targetTitle: x.liveInfo.targetTitle,
    decision: x.row.decision, preflightStatus: x.status,
    confidence: x.row.confidence, risk: x.row.riskTier,
    evidenceIds: x.row.evidenceId, evidenceUrls: x.extra.evidenceUrls,
    caveat: x.row.caveat,
    currentEdgePresent: x.extra.currentEdgePresent,
    duplicateCandidateIds: x.extra.duplicateCandidateIds,
    conflictNotes: x.notes.join(' | '),
    baselineIdentityHash: identityHash, baselineEdgeCount: BASELINE_EDGES,
    manifestGeneratedAt,
  })).sort((a, b) => a.candidateId.localeCompare(b.candidateId));

  const csvHeader = ['candidateId', 'sourceType', 'sourceId', 'sourceSlug', 'sourceTitle', 'liveSourceType', 'field', 'targetType', 'targetId', 'targetSlug', 'targetTitle', 'liveTargetType', 'decision', 'preflightStatus', 'confidence', 'risk', 'evidenceIds', 'evidenceUrls', 'evidenceOk', 'fieldAllowedPlan', 'fieldAllowedSchema', 'direction', 'directionOk', 'currentEdgePresent', 'duplicateCandidateIds', 'contradictionCheck', 'caveat', 'reason'];
  const csvRows = results.map((x) => {
    const dirM = /^source=(\S+) -> target=(\S+)$/.exec(x.row.direction);
    const dirOk = !!dirM && (DIRECTION_LABELS[x.row.field] || []).includes(dirM[1]) && (DIRECTION_LABELS[x.row.field] || []).includes(dirM[2]);
    return [
      x.row.candidateId, x.row.sourceType, x.row.sourceId, x.liveInfo.sourceSlug, x.liveInfo.sourceTitle, x.liveInfo.liveSourceType,
      x.row.field, x.row.targetType, x.row.targetId, x.liveInfo.targetSlug, x.liveInfo.targetTitle, x.liveInfo.liveTargetType,
      x.row.decision, x.status, x.row.confidence, x.row.riskTier,
      x.row.evidenceId, x.extra.evidenceUrls, x.extra.evidenceOk, x.extra.fieldAllowedPlan, x.extra.fieldAllowedSchema,
      x.row.direction, dirOk, x.extra.currentEdgePresent, x.extra.duplicateCandidateIds,
      x.notes.some((n) => n.startsWith('HOLD_CONFLICT')) ? 'CONFLICT_FOUND' : (x.notes.some((n) => n.includes('reverse')) ? 'REVERSE_INFO' : 'NO_CONFLICT'),
      x.row.caveat, x.notes.join(' | ') || 'all preflight checks passed',
    ];
  }).sort((a, b) => a[0].localeCompare(b[0]));
  fs.writeFileSync(path.join(OUT, 'CANDIDATE_PREFLIGHT.csv'), toCsv(csvHeader, csvRows));

  const manifest = {
    specId: 'SPEC_15B_PREFLIGHT',
    mode: 'PREFLIGHT_ONLY',
    writeAuthorized: false,
    productionMutationPerformed: false,
    warning: 'PREFLIGHT ONLY — NOT AUTHORIZED TO WRITE. Human review only. Never feed this manifest to any execution helper.',
    generatedAt: manifestGeneratedAt,
    baseline: { identityHash, edges: BASELINE_EDGES, total: BASELINE_TOTAL },
    candidates: manifestRows,
  };
  writeJson(path.join(OUT, 'WRITE_MANIFEST_REVIEW_ONLY.json'), manifest);

  const statusCounts = {};
  const fieldSummary = {};
  let ready = 0, skipped = 0, held = 0;
  for (const x of results) {
    statusCounts[x.status] = (statusCounts[x.status] || 0) + 1;
    if (x.status === 'READY_FOR_SEPARATE_APPROVAL') ready++;
    else if (x.status === 'SKIP_ALREADY_PRESENT') skipped++;
    else held++;
    const f = x.row.field;
    if (!fieldSummary[f]) fieldSummary[f] = { sourceType: x.row.sourceType, baselineEdges: edgeCountByField[`${x.row.sourceType}.${f}`] || 0, candidates: 0, ready: 0, skipped: 0, held: 0 };
    fieldSummary[f].candidates++;
    if (x.status === 'READY_FOR_SEPARATE_APPROVAL') fieldSummary[f].ready++;
    else if (x.status === 'SKIP_ALREADY_PRESENT') fieldSummary[f].skipped++;
    else fieldSummary[f].held++;
  }
  for (const f of Object.keys(fieldSummary)) fieldSummary[f].projectedEdges = fieldSummary[f].baselineEdges + fieldSummary[f].ready;

  const presentFiltered = results.filter((x) => x.extra.currentEdgePresent).length;
  const duplicateProposals = propose.length - new Set(propose.map((r) => `${r.sourceId}|${r.field}|${r.targetId}`)).size;
  const duplicateOnReapply = Math.max(0, presentFiltered + duplicateProposals - results.filter((x) => x.status === 'SKIP_ALREADY_PRESENT').length) + duplicateProposals;

  const dryRun = {
    specId: 'SPEC_15B_PREFLIGHT', mode: 'PREFLIGHT_ONLY', generatedAt: RUN_DATE,
    warning: 'PREFLIGHT ONLY — NOT AUTHORIZED TO WRITE',
    baselineEdgeCount: BASELINE_EDGES,
    sourceProposals: propose.length,
    statusCounts, fieldSummary,
    projected: {
      readyCandidates: ready,
      skippedAlreadyPresent: skipped,
      heldCandidates: held,
      projectedEdgeCountIfReadyApplied: BASELINE_EDGES + ready,
      note: 'projection counts only READY_FOR_SEPARATE_APPROVAL candidates; not authorization to apply',
    },
    duplicateSimulation: {
      alreadyPresentEdges: presentFiltered,
      duplicateProposals,
      duplicateOnReapplyAfterFiltering: duplicateOnReapply,
    },
    noWriteAssurance: { sanityMutations: 0, schemaEdits: 0, contentEdits: 0, deploys: 0, commits: 0, pushes: 0 },
  };
  writeJson(path.join(OUT, 'DRY_RUN_SUMMARY.json'), dryRun);

  add('BASELINE_VERIFIED', 'PASS', `473 records, ${edges.length} edges, identity ${identity.slice(0, 16)}..., pagination complete, 0 drafts/dups/dangling`);
  add('CANDIDATE_AUDIT_COMPLETE', 'PASS', `25 audited: ready=${ready} skipped=${skipped} held=${held}`);

  const verdict = held === 0 ? 'READY_FOR_SEPARATE_APPROVAL' : 'PARTIAL';
  console.log(`verdict=${verdict} ready=${ready} skipped=${skipped} held=${held} projected=${BASELINE_EDGES + ready}`);
  for (const c of checks) console.log(`[${c.status}] ${c.name}`);
  process.exit(0);

  function writeBlocker(kind, chk, lb, reason) {
    const integrity = { specId: 'SPEC_15B_PREFLIGHT', mode: 'PREFLIGHT_ONLY', generatedAt: RUN_DATE, verdict: kind, blocker: reason || kind, checks: chk, spec15Manifest, spec15aManifest };
    writeJson(path.join(OUT, 'ARTIFACT_INTEGRITY.json'), integrity);
    if (lb) console.log('baseline snapshot saved to LIVE_BASELINE.json');
    console.log(kind + (reason ? ': ' + reason : ''));
    process.exit(2);
  }
}

// ---------- --finalize: artifact integrity + HEAD/status + token-leak scan ----------
function finalize() {
  const spec15Manifest = verifyManifest(path.join(ROOT, 'reports', 'SPEC_15', 'CHECKSUMS.txt'));
  const spec15aManifest = verifyManifest(path.join(ROOT, 'reports', 'SPEC_15A', 'CHECKSUMS.txt'));
  const prior = {};
  for (const d of ['SPEC_12A', 'SPEC_12B', 'SPEC_13A', 'SPEC_13B', 'SPEC_13B_WRITE', 'SPEC_14']) prior[d] = verifyManifest(path.join(ROOT, 'reports', d, 'CHECKSUMS.txt'));

  const state = JSON.parse(fs.readFileSync(path.join(ROOT, 'tmp', 's15bp_state.json'), 'utf8'));
  const headNow = gitHead();
  const statusNow = gitStatus();

  // Token-leak scan over every artifact present.
  const token = /SANITY_API_TOKEN="([^"]+)"/.exec(fs.readFileSync(path.join(ROOT, '.env.local'), 'utf8'))[1];
  const scanned = []; const leaks = [];
  for (const f of fs.readdirSync(OUT)) {
    const p = path.join(OUT, f);
    scanned.push(f);
    if (fs.readFileSync(p, 'utf8').includes(token)) leaks.push(f);
  }
  for (const f of ['scripts/SPEC_15B_preflight.js', 'tests/spec15b-preflight.test.ts']) {
    const p = path.join(ROOT, f);
    if (fs.existsSync(p)) {
      scanned.push(f);
      if (fs.readFileSync(p, 'utf8').includes(token)) leaks.push(f);
    }
  }

  const integrity = {
    specId: 'SPEC_15B_PREFLIGHT', mode: 'PREFLIGHT_ONLY', generatedAt: RUN_DATE,
    writeAuthorized: false, productionMutationPerformed: false,
    sourceArtifacts: { spec15: spec15Manifest, spec15a: spec15aManifest, allInputsVerified: spec15Manifest.mismatches.length === 0 && spec15aManifest.mismatches.length === 0 },
    priorArtifacts: prior,
    git: {
      headBefore: state.headBefore, headAfter: headNow, headUnchanged: headNow === state.headBefore,
      branch: state.branch, node: state.node, npm: state.npm,
      statusBefore: state.statusBefore, statusAfter: statusNow,
      note: 'new untracked SPEC 15B preflight outputs are expected; no tracked file modified by this preflight beyond the preserved SPEC 15A plan edit',
    },
    tokenLeakScan: { filesScanned: scanned, leaks: leaks.length, status: leaks.length === 0 ? 'PASS' : 'BLOCKER' },
    mutationAudit: { sanityMutations: 0, deploys: 0, commits: 0, pushes: 0, schemaEdits: 0, contentEdits: 0, migrations: 0 },
  };
  writeJson(path.join(OUT, 'ARTIFACT_INTEGRITY.json'), integrity);
  console.log('finalize: tokenLeak=' + (leaks.length === 0 ? 'PASS' : 'BLOCKER ' + leaks.join(',')) + ' headUnchanged=' + (headNow === state.headBefore));
  process.exit(leaks.length === 0 ? 0 : 3);
}

main().catch((e) => { console.error('SPEC_15B_preflight failed:', e.message); process.exit(1); });
