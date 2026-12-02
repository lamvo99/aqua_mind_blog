const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const https = require('https');
const { execSync } = require('child_process');

// SPEC 15B - controlled production WRITE for the 25 PROPOSE_WITH_CAVEAT candidates.
// Authorized by the owner's instruction recorded in phase/SPEC_15B_WRITE_OpenCode_Run_Prompt.md.
// Modes: preflight (read-only gates + manifest) | execute (gates + approved writes) | verify (read-only post-write).
//
// Safety: only appends/sets the specific relationship field on the specific source document.
// No createOrReplace, no delete, no schema edit, no deploy, no commit, no push. Token never printed.

const MODE = (process.argv[2] || 'preflight').toLowerCase();
const ROOT = process.cwd();
const PROJECT = 'zeohjejw', DATASET = 'production', API = 'v2026-05-25';
const QUERY_URL = `https://${PROJECT}.api.sanity.io/${API}/data/query/${DATASET}`;
const MUTATE_URL = `https://${PROJECT}.api.sanity.io/${API}/data/mutate/${DATASET}`;
const TYPES = ['species', 'plant', 'invertebrate', 'coral', 'equipment', 'problem'];
const WIKI_TYPES = TYPES;
const EXPECTED_COUNTS = { species: 218, plant: 62, invertebrate: 56, coral: 48, equipment: 46, problem: 43 };
const EXPECTED_TOTAL = 473;
const EXPECTED_EDGES = 3190;
const EXPECTED_HASH = 'c6e358d5524f46b7cd003db64c8e189fb0db12224b7301d68fbaf1257467aeda';
const EXPECTED_HEAD = '48148acf499714b04dcdb6af9fcee5649dd2b462';
const R15 = path.join(ROOT, 'reports', 'SPEC_15');
const R15A = path.join(ROOT, 'reports', 'SPEC_15A');
const R15BP = path.join(ROOT, 'reports', 'SPEC_15B_PREFLIGHT');
const TOKEN = /SANITY_API_TOKEN="([^"]+)"/.exec(fs.readFileSync(path.join(ROOT, '.env.local'), 'utf8'))[1];
const CANDIDATE_FIELDS = ['predatorPrey', 'compatibleSpecies', 'suitableEquipment', 'parentSpecies', 'compatibleEquipment', 'relatedProblems', 'coralNeighbors'];
const DIR_ARG = process.argv.find((a) => a.startsWith('--dir='));
const OUT = DIR_ARG ? path.resolve(ROOT, DIR_ARG.slice('--dir='.length)) : path.join(ROOT, 'reports', 'SPEC_15B_WRITE_' + stamp());

function stamp() {
  const d = new Date();
  const p = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}${p(d.getMonth() + 1)}${p(d.getDate())}_${p(d.getHours())}${p(d.getMinutes())}${p(d.getSeconds())}`;
}

// ---------- helpers ----------
const sha256 = (s) => crypto.createHash('sha256').update(s).digest('hex');
const slugValue = (s) => (typeof s === 'string' ? s : s?.current ?? null);
const titleOf = (t, it) => (t === 'problem' ? (it?.title ?? it?.name ?? '') : (it?.name ?? ''));
const redact = (s) => String(s).split(TOKEN).join('[REDACTED]');
const csvCell = (v) => { const s = v == null ? '' : String(v); return /[",\n\r]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; };
const toCsv = (header, rows) => header.join(',') + '\n' + rows.map((row) => header.map((k) => csvCell(row[k])).join(',')).join('\n') + '\n';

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

function parseCsv(t) {
  const rows = []; let row = [], cell = '', q = false;
  for (let i = 0; i < t.length; i++) {
    const ch = t[i];
    if (q) {
      if (ch === '"') { if (t[i + 1] === '"') { cell += '"'; i++; } else q = false; }
      else cell += ch;
    } else if (ch === '"') q = true;
    else if (ch === ',') { row.push(cell); cell = ''; }
    else if (ch === '\n') { row.push(cell); rows.push(row); row = []; cell = ''; }
    else if (ch !== '\r') cell += ch;
  }
  if (cell.length || row.length) { row.push(cell); rows.push(row); }
  const clean = rows.filter((r) => r.length > 1);
  const [header, ...body] = clean;
  return body.map((r) => Object.fromEntries(header.map((h, i) => [h, r[i] ?? ''])));
}

function writeJson(file, obj) {
  const sortDeep = (v) => {
    if (Array.isArray(v)) return v.map(sortDeep);
    if (v && typeof v === 'object') { const o = {}; for (const k of Object.keys(v).sort()) o[k] = sortDeep(v[k]); return o; }
    return v;
  };
  fs.writeFileSync(file, JSON.stringify(sortDeep(obj), null, 2) + '\n');
}

function verifyManifest(dir, expectedEntries) {
  const file = path.join(dir, 'CHECKSUMS.txt');
  const lines = fs.existsSync(file) ? fs.readFileSync(file, 'utf8').split(/\r?\n/).filter((l) => l && !l.startsWith('#')) : [];
  const bad = [], missing = [];
  let checked = 0;
  for (const line of lines) {
    const m = /^([0-9a-f]{64})\s+(.+)$/.exec(line);
    if (!m) continue;
    checked++;
    const p = path.resolve(ROOT, m[2].trim());
    if (!fs.existsSync(p)) { missing.push(m[2].trim()); continue; }
    if (sha256(fs.readFileSync(p)) !== m[1]) bad.push(m[2].trim());
  }
  return { dir: path.basename(dir), tracked: checked, expectedEntries, mismatches: bad.length, missing, bad };
}

// ---------- plan + schema ----------
const KNOWN_BASE_TYPES = new Set(['reference', 'string', 'number', 'boolean', 'object', 'text', 'slug', 'array', 'url', 'image', 'date', 'datetime', 'block', 'file']);
const KS_PATH = path.join(ROOT, 'sanity', 'schemaTypes', 'knowledgeStructures.ts');
function parsePlan(text) {
  const plan = {}; let current = null;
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
function schemaRefTargets(schemaSource, fieldName) {
  const start = schemaSource.indexOf(`name: '${fieldName}'`);
  if (start < 0) return null;
  const window = schemaSource.slice(start, start + 500);
  const ofM = /of:\s*\[\{\s*type:\s*'([^']+)'/.exec(window);
  if (ofM && !KNOWN_BASE_TYPES.has(ofM[1])) {
    const ks = fs.readFileSync(KS_PATH, 'utf8');
    const eStart = ks.indexOf(`name: '${ofM[1]}'`);
    if (eStart < 0) return null;
    let eEnd = ks.indexOf('export const', eStart + 10); if (eEnd < 0) eEnd = ks.length;
    const block = ks.slice(eStart, eEnd);
    const targets = new Set();
    for (const m of block.matchAll(/to:\s*\[([^\]]+)\]/g)) for (const t of m[1].matchAll(/type:\s*'([^']+)'/g)) targets.add(t[1]);
    return [...targets];
  }
  const m = /to:\s*\[([^\]]+)\]/.exec(window);
  if (!m) return null;
  return [...m[1].matchAll(/type:\s*'([^']+)'/g)].map((x) => x[1]);
}

// ---------- HTTP ----------
function request(method, url, body) {
  return new Promise((resolve, reject) => {
    const u = new URL(url);
    const payload = body == null ? null : Buffer.from(JSON.stringify(body));
    const req = https.request({
      method, hostname: u.hostname, path: u.pathname + u.search,
      headers: Object.assign({ Authorization: 'Bearer ' + TOKEN, 'Content-Type': 'application/json' }, payload ? { 'Content-Length': payload.length } : {}),
      timeout: 90000,
    }, (res) => {
      const chunks = [];
      res.on('data', (c) => chunks.push(Buffer.isBuffer(c) ? c : Buffer.from(c)));
      res.on('end', () => {
        const text = Buffer.concat(chunks).toString('utf8');
        let json = null;
        try { json = JSON.parse(text); } catch {}
        if (res.statusCode >= 200 && res.statusCode < 300) resolve({ status: res.statusCode, json, text });
        else reject(Object.assign(new Error('HTTP ' + res.statusCode + ': ' + redact(text.slice(0, 400))), { status: res.statusCode, body: json }));
      });
    });
    req.on('timeout', () => req.destroy(new Error('request timeout')));
    req.on('error', (e) => reject(e));
    if (payload) req.write(payload);
    req.end();
  });
}
const q = async (groq) => (await request('GET', QUERY_URL + '?query=' + encodeURIComponent(groq), null)).json.result;
const apiWrite = async (mutations) => (await request('POST', MUTATE_URL, { mutations })).json;

// ---------- evidence gate decisions (adjudicated this run) ----------
const WRITE_PLAN = {
  'REL15-0001': { status: 'APPROVED_TO_WRITE', sizeCondition: 'Opportunistic and size-dependent; very large trumpet snails may be safe.' },
  'REL15-0002': {
    status: 'APPROVED_TO_WRITE',
    sizeCondition: 'Prefers smaller, more sedentary starfish.',
    evidenceGate: 'RESOLVED this run: reefcleaners.org states "A favorite food source of Harlequin Shrimp. The Chocolate Chip Starfish (Protoreaster nodosus)"; aquariumsource.com states chocolate chip starfish are the best option for feeding captive Harlequins. Live target record scientificName = Protoreaster nodosus (exact match).',
    addedSources: ['https://www.reefcleaners.org/chocolate-chip-starfish-not-reef-safe', 'https://www.aquariumsource.com/harlequin-shrimp-eating-a-starfish/'],
  },
  'REL15-0003': { status: 'APPROVED_TO_WRITE' },
  'REL15-0004': { status: 'APPROVED_TO_WRITE' },
  'REL15-0005': { status: 'APPROVED_TO_WRITE' },
  'REL15-0006': { status: 'APPROVED_TO_WRITE' },
  'REL15-0007': { status: 'APPROVED_TO_WRITE' },
  'REL15-0008': { status: 'APPROVED_TO_WRITE' },
  'REL15-0009': { status: 'APPROVED_TO_WRITE' },
  'REL15-0010': { status: 'APPROVED_TO_WRITE' },
  'REL15-0011': { status: 'APPROVED_TO_WRITE' },
  'REL15-0012': {
    status: 'APPROVED_TO_WRITE',
    evidenceGate: 'RESOLVED from candidate-row evidence EV-15-0006: names "Blue Bolt" as a member of the Taiwan Bee family descended from the Crystal Red mutation and confirms C. cantonensis. Live source scientificName = Caridina cantonensis (matches target), slug caridina-cantonensis-blue-bolt.',
  },
  'REL15-0013': { status: 'APPROVED_TO_WRITE' },
  'REL15-0014': {
    status: 'SKIPPED_EVIDENCE_GATE',
    reason: 'No external trustworthy source checked this run names "Sulawesi red cherry" as Caridina dennerli; identity rests only on the record slugs / self-declared scientificName (web search returned only aquamind.life). Live scientificName matches, but the trade-name classification is not independently supported.',
  },
  'REL15-0015': { status: 'APPROVED_TO_WRITE' },
  'REL15-0016': { status: 'APPROVED_TO_WRITE' },
  'REL15-0017': { status: 'APPROVED_TO_WRITE' },
  'REL15-0018': { status: 'APPROVED_TO_WRITE' },
  'REL15-0019': { status: 'APPROVED_TO_WRITE' },
  'REL15-0020': { status: 'APPROVED_TO_WRITE' },
  'REL15-0021': { status: 'APPROVED_TO_WRITE' },
  'REL15-0022': { status: 'SKIPPED_EVIDENCE_GATE', reason: 'Coral-neighbor pair-inference: sources document torch and galaxea aggression separately; none names the exact pair interaction. Gate requires direct support for the exact relationship.' },
  'REL15-0023': { status: 'SKIPPED_EVIDENCE_GATE', reason: 'Reciprocal of REL15-0022; same pair-inference basis, no direct source names the exact pair.' },
  'REL15-0024': { status: 'SKIPPED_EVIDENCE_GATE', reason: 'Coral-neighbor pair-inference: torch x GSP inferred from general aggression/spacing guides; no source names the exact pair.' },
  'REL15-0025': { status: 'SKIPPED_EVIDENCE_GATE', reason: 'Coral-neighbor pair-inference: galaxea x GSP inferred from general sweeper/spacing guides; no source names the exact pair.' },
};
const ALLOWED_STATUS = ['APPROVED_TO_WRITE', 'SKIPPED_EVIDENCE_GATE', 'SKIPPED_ALREADY_PRESENT', 'SKIPPED_VALIDATION'];
const DIRECTION_LABELS = {
  predatorPrey: ['predator', 'prey'],
  parentSpecies: ['variant', 'canonical'],
  coralNeighbors: ['aggressor', 'neighbor'],
  compatibleSpecies: ['invertebrate', 'species'],
  suitableEquipment: ['invertebrate', 'equipment'],
  compatibleEquipment: ['driver', 'driven'],
  relatedProblems: ['equipment', 'problem'],
};

function deterministicKey(candidateId) { return 'rel15' + sha256(candidateId).slice(0, 8); }

function buildWriteValue(row, planEntry) {
  const key = deterministicKey(row.candidateId);
  const ref = { _ref: row.targetId, _type: 'reference' };
  const evNote = `${row.caveat} [Evidence: ${row.evidenceId}]`;
  if (row.field === 'predatorPrey') {
    const e = { _key: key, _type: 'predatorPreyEntry', ref, evidenceNote: evNote };
    if (planEntry.sizeCondition) e.sizeCondition = planEntry.sizeCondition;
    return { writeMode: 'append-entry', writeValue: e };
  }
  if (row.field === 'compatibleSpecies') {
    // conditions deliberately omitted: absence is neutral ("not a negative claim"); empty [] would assert unconditional compatibility.
    return { writeMode: 'append-entry', writeValue: { _key: key, _type: 'compatibleEntry', ref, confidence: row.confidence, evidenceNote: evNote } };
  }
  if (row.field === 'coralNeighbors') {
    return { writeMode: 'append-entry', writeValue: { _key: key, _type: 'coralNeighborEntry', ref, relation: planEntry.relation || 'aggressor-neighbor', evidenceNote: evNote } };
  }
  if (row.field === 'parentSpecies') {
    return { writeMode: 'set-single-ref', writeValue: { _ref: row.targetId, _type: 'reference' } };
  }
  // plain reference arrays: suitableEquipment, compatibleEquipment, relatedProblems
  return { writeMode: 'append-ref', writeValue: { _key: key, _ref: row.targetId, _type: 'reference' } };
}

// ---------- live snapshot ----------
async function liveSnapshot(plan) {
  const live = {}; const pagination = {};
  for (const t of WIKI_TYPES) {
    const expected = await q(`count(*[_type == "${t}" && !(_id in path("drafts.**"))])`);
    const docs = []; let from = 0, pages = 0;
    while (true) {
      const part = await q(`*[_type == "${t}" && !(_id in path("drafts.**"))][${from}...${from + 100}]`);
      pages++; docs.push(...part);
      if (part.length < 100) break;
      from += 100;
      if (pages > 80) throw new Error('pagination runaway for ' + t);
    }
    live[t] = docs;
    pagination[t] = { expectedCount: expected, fetchedCount: docs.length, pages, uniqueIds: new Set(docs.map((d) => d._id)).size, complete: docs.length === expected && new Set(docs.map((d) => d._id)).size === expected };
  }
  const GLOBAL_FILTER = '[_type != "sanity.imageAsset" && _type != "sanity.fileAsset" && !(_id in path("drafts.**"))]';
  const globalExpected = await q(`count(*${GLOBAL_FILTER})`);
  const globalDocs = []; let gFrom = 0, gPages = 0;
  while (true) {
    const part = await q(`*${GLOBAL_FILTER}[${gFrom}...${gFrom + 100}]{ _id, _type }`);
    gPages++; globalDocs.push(...part);
    if (part.length < 100) break;
    gFrom += 100;
    if (gPages > 200) throw new Error('global pagination runaway');
  }
  const globalById = {}; for (const d of globalDocs) globalById[d._id] = d;

  const counts = {}; for (const t of WIKI_TYPES) counts[t] = live[t].length;
  const total = Object.values(counts).reduce((a, b) => a + b, 0);
  const canonical = {}; for (const t of WIKI_TYPES) for (const r of live[t]) canonical[r._id] = { type: t, rec: r };
  const identity = sha256(Object.keys(canonical).sort().map((id) => sha256(JSON.stringify({ id, title: titleOf(canonical[id].type, canonical[id].rec), slug: slugValue(canonical[id].rec.slug) }))).join('\n'));

  const draftCount = await q('count(*[_id in path("drafts.**")])');
  const duplicateSlugs = {};
  for (const t of WIKI_TYPES) {
    const seen = {}; const dups = [];
    for (const d of live[t]) { const s = slugValue(d.slug); if (s == null) continue; if (seen[s]) dups.push(s); seen[s] = true; }
    if (dups.length) duplicateSlugs[t] = dups;
  }

  const edges = []; const edgeKeys = new Set(); let duplicateEdgeInstances = 0;
  const malformed = []; const selfLinks = []; const dangling = []; const wrongTargetTypes = [];
  const addEdge = (st, sid, f, tid, spec) => {
    if (sid === tid) selfLinks.push({ sourceId: sid, field: f });
    const k = `${sid}|${f}|${tid}`;
    if (edgeKeys.has(k)) { duplicateEdgeInstances++; return; }
    edgeKeys.add(k);
    edges.push({ sourceType: st, sourceId: sid, field: f, targetId: tid });
    const tgt = canonical[tid] ?? globalById[tid];
    const tgtType = canonical[tid] ? canonical[tid].type : globalById[tid]?._type;
    if (!tgt) dangling.push({ sourceId: sid, field: f, targetId: tid });
    else if (!spec.targets.includes(tgtType)) wrongTargetTypes.push({ sourceId: sid, field: f, targetId: tid, targetType: tgtType, allowed: spec.targets });
  };
  for (const t of WIKI_TYPES) for (const r of live[t]) {
    for (const f of Object.keys(plan[t] || {})) {
      const spec = plan[t][f]; const v = r[f];
      if (v == null) continue;
      if (spec.kind === 'ref') {
        if (Array.isArray(v)) { malformed.push({ sourceId: r._id, field: f, reason: 'ref field holds array' }); continue; }
        const tid = refIdOf(v, spec.entryRef);
        if (!tid) { malformed.push({ sourceId: r._id, field: f, reason: 'unresolvable ref' }); continue; }
        addEdge(t, r._id, f, tid, spec);
      } else {
        if (!Array.isArray(v)) { malformed.push({ sourceId: r._id, field: f, reason: 'array field holds non-array' }); continue; }
        for (const item of v) { const tid = refIdOf(item, spec.entryRef); if (!tid) { malformed.push({ sourceId: r._id, field: f, reason: 'unresolvable array entry' }); continue; } addEdge(t, r._id, f, tid, spec); }
      }
    }
  }
  const edgeCountByField = {};
  for (const e of edges) edgeCountByField[`${e.sourceType}.${e.field}`] = (edgeCountByField[`${e.sourceType}.${e.field}`] || 0) + 1;
  const edgesSorted = edges.map((e) => `${e.sourceId}|${e.field}|${e.targetId}`).sort();

  // content fingerprint excluding every relationship field in the plan (detect unrelated mutations)
  const relFieldSet = new Set();
  for (const t of WIKI_TYPES) for (const f of Object.keys(plan[t] || {})) relFieldSet.add(f);
  const contentFingerprint = sha256(Object.keys(canonical).sort().map((id) => {
    const rec = canonical[id].rec; const copy = {};
    for (const k of Object.keys(rec).sort()) if (!relFieldSet.has(k) && k !== '_rev' && k !== '_updatedAt') copy[k] = rec[k];
    return sha256(JSON.stringify(copy));
  }).join('\n'));

  return { live, counts, total, identity, draftCount, duplicateSlugs, edges, edgeKeys, edgesSorted, edgeCountByField, malformed, selfLinks, dangling, wrongTargetTypes, duplicateEdgeInstances, pagination, contentFingerprint, globalExpected, globalFetched: globalDocs.length, globalPages: gPages, byId: canonical };
}

function baselineSummary(snap) {
  return {
    generatedAt: new Date().toISOString(),
    counts: snap.counts, total: snap.total, edges: snap.edges.length, identityHash: snap.identity,
    expected: { counts: EXPECTED_COUNTS, total: EXPECTED_TOTAL, edges: EXPECTED_EDGES, identityHash: EXPECTED_HASH },
    paginationProof: snap.pagination,
    globalSnapshot: { expectedCount: snap.globalExpected, fetchedCount: snap.globalFetched, pages: snap.globalPages },
    drafts: snap.draftCount, duplicateEdgeInstances: snap.duplicateEdgeInstances, duplicateSlugs: snap.duplicateSlugs,
    selfLinks: snap.selfLinks.length, danglingTargets: snap.dangling.length, wrongTargetTypes: snap.wrongTargetTypes.length, malformedEntries: snap.malformed.length,
    integrityDetail: { selfLinks: snap.selfLinks.slice(0, 20), dangling: snap.dangling.slice(0, 20), wrongTargetTypes: snap.wrongTargetTypes.slice(0, 20), malformed: snap.malformed.slice(0, 20) },
    edgeCountByField: snap.edgeCountByField,
    contentFingerprint: snap.contentFingerprint,
    edgesSorted: snap.edgesSorted,
    mutationAudit: { sanityMutations: 0, deploys: 0, commits: 0, pushes: 0 },
  };
}

// ---------- preflight ----------
async function runPreflight() {
  fs.mkdirSync(OUT, { recursive: true });
  const checks = [];
  const check = (id, name, ok, detail) => { checks.push({ id, name, pass: !!ok, detail: String(detail ?? '') }); return !!ok; };
  const git = (args) => execSync('git ' + args, { cwd: ROOT, stdio: ['ignore', 'pipe', 'ignore'] }).toString();
  const head = git('rev-parse HEAD').trim();
  const branch = git('rev-parse --abbrev-ref HEAD').trim();
  const statusPorcelain = git('status --short').split(/\r?\n/).filter(Boolean);

  // A. artifacts
  const m15 = verifyManifest(R15, 10);
  const m15a = verifyManifest(R15A, 5);
  const m15bp = verifyManifest(R15BP, 9);
  check('W-01', 'SPEC 15 CHECKSUMS verified', m15.mismatches === 0 && m15.missing.length === 0 && m15.tracked === 10, `tracked=${m15.tracked} bad=${m15.mismatches} missing=${m15.missing.length}`);
  check('W-02', 'SPEC 15A CHECKSUMS verified', m15a.mismatches === 0 && m15a.missing.length === 0 && m15a.tracked === 5, `tracked=${m15a.tracked} bad=${m15a.mismatches} missing=${m15a.missing.length}`);
  check('W-03', 'SPEC 15B PREFLIGHT CHECKSUMS verified', m15bp.mismatches === 0 && m15bp.missing.length === 0 && m15bp.tracked === 9, `tracked=${m15bp.tracked} bad=${m15bp.mismatches} missing=${m15bp.missing.length}`);
  check('W-04', 'target is zeohjejw/production/v2026-05-25', PROJECT === 'zeohjejw' && DATASET === 'production' && API === 'v2026-05-25', `${PROJECT}/${DATASET}/${API}`);
  check('W-05', 'HEAD equals PREFLIGHT reference', head === EXPECTED_HEAD, `head=${head}`);

  // B. candidates + plan/schema
  const candRows = parseCsv(fs.readFileSync(path.join(R15, 'CANDIDATES.csv'), 'utf8'));
  const propose = candRows.filter((r) => r.decision === 'PROPOSE_WITH_CAVEAT').sort((a, b) => a.candidateId.localeCompare(b.candidateId));
  const ev = parseCsv(fs.readFileSync(path.join(R15, 'EVIDENCE.csv'), 'utf8'));
  const evById = {}; for (const e of ev) evById[e.evidenceId] = e;
  const expectedIds = Array.from({ length: 25 }, (_, i) => 'REL15-' + String(i + 1).padStart(4, '0'));
  const proposeIds = propose.map((r) => r.candidateId);
  check('W-06', 'exactly 25 PROPOSE_WITH_CAVEAT candidates', propose.length === 25, `count=${propose.length}`);
  check('W-07', 'candidate IDs are REL15-0001..0025', JSON.stringify(proposeIds) === JSON.stringify(expectedIds), `ids=${proposeIds.join(',')}`);
  const planEntryOk = propose.every((r) => WRITE_PLAN[r.candidateId] && ALLOWED_STATUS.includes(WRITE_PLAN[r.candidateId].status));
  check('W-08', 'WRITE_PLAN covers all 25 with allowed statuses', planEntryOk && Object.keys(WRITE_PLAN).length === 25, `planKeys=${Object.keys(WRITE_PLAN).length}`);

  const planText = fs.readFileSync(path.join(ROOT, 'lib', 'relationship-plan.ts'), 'utf8');
  const plan = parsePlan(planText);
  const invSchema = fs.readFileSync(path.join(ROOT, 'sanity', 'schemaTypes', 'invertebrate.ts'), 'utf8');
  const spSchema = fs.readFileSync(path.join(ROOT, 'sanity', 'schemaTypes', 'species.ts'), 'utf8');
  const parentInvSchema = schemaRefTargets(invSchema, 'parentSpecies');
  const parentSpSchema = schemaRefTargets(spSchema, 'parentSpecies');
  const parentInvPlan = plan.invertebrate?.parentSpecies?.targets;
  const parentSpPlan = plan.species?.parentSpecies?.targets;
  const reconciled = JSON.stringify(parentInvSchema) === JSON.stringify(['invertebrate']) && JSON.stringify(parentInvPlan) === JSON.stringify(['invertebrate'])
    && JSON.stringify(parentSpSchema) === JSON.stringify(['species']) && JSON.stringify(parentSpPlan) === JSON.stringify(['species']);
  check('W-09', 'parentSpecies plan+schema reconciled', reconciled, `schemaInv=${JSON.stringify(parentInvSchema)} planInv=${JSON.stringify(parentInvPlan)} schemaSp=${JSON.stringify(parentSpSchema)} planSp=${JSON.stringify(parentSpPlan)}`);

  // C. fresh live baseline
  const snap = await liveSnapshot(plan);
  check('W-10', 'live per-type counts match baseline', WIKI_TYPES.every((t) => snap.counts[t] === EXPECTED_COUNTS[t]) && snap.total === EXPECTED_TOTAL, `${JSON.stringify(snap.counts)} total=${snap.total}`);
  check('W-11', 'live edge count = 3190', snap.edges.length === EXPECTED_EDGES, `edges=${snap.edges.length}`);
  check('W-12', 'live identity hash matches', snap.identity === EXPECTED_HASH, snap.identity === EXPECTED_HASH ? 'MATCH' : 'MISMATCH');
  check('W-13', 'drafts / duplicate _id / duplicate slug = 0', snap.draftCount === 0 && Object.keys(snap.duplicateSlugs).length === 0, `drafts=${snap.draftCount} dupSlugs=${JSON.stringify(snap.duplicateSlugs)}`);
  check('W-14', 'no dangling / wrong-type / self-link / malformed / duplicate-edge', snap.dangling.length === 0 && snap.wrongTargetTypes.length === 0 && snap.selfLinks.length === 0 && snap.malformed.length === 0 && snap.duplicateEdgeInstances === 0,
    `dangling=${snap.dangling.length} wrong=${snap.wrongTargetTypes.length} self=${snap.selfLinks.length} malformed=${snap.malformed.length} dupEdge=${snap.duplicateEdgeInstances}`);
  check('W-15', 'pagination complete for every type', WIKI_TYPES.every((t) => snap.pagination[t].complete) && snap.globalFetched === snap.globalExpected,
    `types=${WIKI_TYPES.map((t) => t + ':' + snap.pagination[t].complete).join(',')} global=${snap.globalFetched}/${snap.globalExpected}`);

  // D. per-candidate validation
  const perRow = [];
  const schemaCache = {};
  const schemaFor = (t) => (schemaCache[t] ??= fs.readFileSync(path.join(ROOT, 'sanity', 'schemaTypes', `${t}.ts`), 'utf8'));
  const incompatEdges = new Set();
  for (const t of WIKI_TYPES) for (const r of snap.live[t]) {
    const inc = r.incompatibleSpecies;
    if (Array.isArray(inc)) for (const item of inc) { const tid = refIdOf(item); if (tid) incompatEdges.add(`${r._id}|${tid}`); }
  }
  const tripleCount = {};
  for (const r of propose) { const k = `${r.sourceId}|${r.field}|${r.targetId}`; tripleCount[k] = (tripleCount[k] || 0) + 1; }

  for (const row of propose) {
    const pe = WRITE_PLAN[row.candidateId];
    const problems = [];
    const src = snap.byId[row.sourceId];
    const tgt = snap.byId[row.targetId];
    if (!src) problems.push('source not in live snapshot');
    else if (src.type !== row.sourceType) problems.push(`source type ${src.type} != ${row.sourceType}`);
    else if (titleOf(row.sourceType, src.rec) !== row.sourceName) problems.push(`source name mismatch: live "${titleOf(row.sourceType, src.rec)}" vs "${row.sourceName}"`);
    if (!tgt) problems.push('target not in live snapshot');
    else if (tgt.type !== row.targetType) problems.push(`target type ${tgt.type} != ${row.targetType}`);
    else if (titleOf(row.targetType, tgt.rec) !== row.targetName) problems.push(`target name mismatch: live "${titleOf(row.targetType, tgt.rec)}" vs "${row.targetName}"`);
    const planSpec = plan[row.sourceType]?.[row.field];
    if (!planSpec) problems.push(`field ${row.sourceType}.${row.field} not in plan`);
    const schemaTargets = schemaRefTargets(schemaFor(row.sourceType), row.field);
    if (!schemaTargets) problems.push(`field ${row.field} not in schema for ${row.sourceType}`);
    else if (tgt && !schemaTargets.includes(row.targetType)) problems.push(`target type not in schema targets [${schemaTargets.join('|')}]`);
    if (planSpec && tgt && !planSpec.targets.includes(row.targetType)) problems.push(`target type not in plan targets [${planSpec.targets.join('|')}]`);
    // direction
    const dirM = /^source=(\S+) -> target=(\S+)$/.exec(row.direction);
    const labels = DIRECTION_LABELS[row.field] || [];
    if (!dirM || !labels.includes(dirM[1]) || !labels.includes(dirM[2]) || dirM[1] === dirM[2]) problems.push(`direction "${row.direction}" not valid for ${row.field}`);
    // evidence linkage
    let evOk = true;
    for (const id of row.evidenceId.split(';').map((s) => s.trim()).filter(Boolean)) {
      const e = evById[id];
      if (!e || !e.claim || (e.sourceClass !== 'LIVE_INVENTORY_QUERY' && !/^https:\/\/\S+$/.test(e.sourceUrl))) { evOk = false; problems.push(`evidence ${id} invalid`); }
    }
    // target absent
    const cur = src?.rec?.[row.field];
    const curList = cur == null ? [] : (Array.isArray(cur) ? cur : [cur]);
    const present = curList.some((e) => refIdOf(e) === row.targetId);
    // duplicates / contradictions
    if (tripleCount[`${row.sourceId}|${row.field}|${row.targetId}`] > 1) problems.push('duplicate proposal triple');
    if (row.field === 'compatibleSpecies' && (incompatEdges.has(`${row.sourceId}|${row.targetId}`) || incompatEdges.has(`${row.targetId}|${row.sourceId}`))) problems.push('incompatibleSpecies pair conflict');
    if (row.field === 'predatorPrey' && snap.edgeKeys.has(`${row.targetId}|predatorPrey|${row.sourceId}`)) problems.push('reverse predatorPrey edge exists');
    if (row.field === 'compatibleEquipment' && snap.edgeKeys.has(`${row.targetId}|compatibleEquipment|${row.sourceId}`)) problems.push('reverse compatibleEquipment edge exists');
    if (row.field === 'parentSpecies' && tgt?.rec?.parentSpecies != null) problems.push('canonical target has its own parentSpecies');

    const ok = problems.length === 0;
    let status = pe.status;
    let entry = null;
    if (status === 'APPROVED_TO_WRITE') {
      if (!ok) { status = 'SKIPPED_VALIDATION'; }
      else if (present) { status = 'SKIPPED_ALREADY_PRESENT'; }
      else { entry = buildWriteValue(row, pe); }
    }
    perRow.push({ row, pe, src, tgt, problems, ok, status, present, entry, evOk });
    if (status === 'APPROVED_TO_WRITE' && !entry) problems.push('approved row has no write value');
  }

  const approved = perRow.filter((x) => x.status === 'APPROVED_TO_WRITE');
  const skipped = perRow.filter((x) => x.status !== 'APPROVED_TO_WRITE');
  const invalidApproved = perRow.filter((x) => WRITE_PLAN[x.row.candidateId].status === 'APPROVED_TO_WRITE' && x.status !== 'APPROVED_TO_WRITE');
  check('W-16', 'every APPROVED row passes live validation', invalidApproved.length === 0, `downgraded=${invalidApproved.map((x) => x.row.candidateId + ':' + x.status).join(',') || 'none'}`);
  check('W-17', 'every SKIPPED row carries a reason', skipped.every((x) => x.pe.reason || (x.problems.length > 0)), `skipped=${skipped.length}`);
  check('W-18', 'no approved self-link / no target already present', approved.every((x) => x.row.sourceId !== x.row.targetId && !x.present), 'checked');
  check('W-19', 'approved + skipped = 25', approved.length + skipped.length === 25, `approved=${approved.length} skipped=${skipped.length}`);
  check('W-20', 'no write when 0 approved', approved.length > 0, `approved=${approved.length}`);

  const failed = checks.filter((c) => !c.pass);
  const decision = failed.length ? 'BLOCKED_BEFORE_WRITE' : 'READY_TO_WRITE';

  const manifestRows = perRow.map((x) => ({
    candidateId: x.row.candidateId, status: x.status,
    reason: x.pe.reason || (x.status === 'SKIPPED_VALIDATION' ? x.problems.join(' | ') : ''),
    evidenceGate: x.pe.evidenceGate || '', addedSources: x.pe.addedSources || [],
    sourceType: x.row.sourceType, sourceId: x.row.sourceId, sourceName: x.row.sourceName,
    field: x.row.field, targetType: x.row.targetType, targetId: x.row.targetId, targetName: x.row.targetName,
    direction: x.row.direction, entryShape: x.row.entryShape, confidence: x.row.confidence, riskTier: x.row.riskTier,
    evidenceIds: x.row.evidenceId, caveat: x.row.caveat,
    writeMode: x.entry ? x.entry.writeMode : null, writeValue: x.entry ? x.entry.writeValue : null,
    live: { sourceTitle: x.src ? titleOf(x.row.sourceType, x.src.rec) : null, sourceRev: x.src?.rec?._rev ?? null, targetTitle: x.tgt ? titleOf(x.row.targetType, x.tgt.rec) : null, targetEdgePresent: x.present },
    baselineIdentityHash: snap.identity, baselineEdgeCount: snap.edges.length,
  }));

  const manifest = {
    specId: 'SPEC_15B_WRITE', artifact: 'WRITE_MANIFEST', generatedAt: new Date().toISOString(),
    authorized: true,
    authorization: 'phase/SPEC_15B_WRITE_OpenCode_Run_Prompt.md - owner instruction "triển khai write đi"; controlled write of eligible SPEC 15B relationships',
    target: { project: PROJECT, dataset: DATASET, api: API },
    baseline: { identityHash: snap.identity, edges: snap.edges.length, total: snap.total, counts: snap.counts },
    counts: { total: 25, approved: approved.length, skipped: skipped.length },
    statusVocabulary: ALLOWED_STATUS,
    candidates: manifestRows,
  };
  writeJson(path.join(OUT, 'WRITE_MANIFEST.json'), manifest);
  writeJson(path.join(OUT, 'LIVE_BASELINE_BEFORE.json'), Object.assign(baselineSummary(snap), { repo: { head, branch, node: process.version, status: statusPorcelain } }));
  writeJson(path.join(OUT, 'PREFLIGHT.json'), {
    specId: 'SPEC_15B_WRITE', artifact: 'PREFLIGHT', generatedAt: new Date().toISOString(), mode: MODE,
    repo: { head, branch, node: process.version, status: statusPorcelain },
    target: manifest.target, checks, decision,
    artifactIntegrity: { spec15: m15, spec15a: m15a, spec15bPreflight: m15bp },
    parentSpeciesReconciliation: { schemaInvertebrate: parentInvSchema, planInvertebrate: parentInvPlan, schemaSpecies: parentSpSchema, planSpecies: parentSpPlan, agree: reconciled },
    live: { counts: snap.counts, total: snap.total, edges: snap.edges.length, identityHash: snap.identity, drafts: snap.draftCount, duplicateSlugs: snap.duplicateSlugs, dangling: snap.dangling.length, wrongTargetTypes: snap.wrongTargetTypes.length, selfLinks: snap.selfLinks.length, malformed: snap.malformed.length, duplicateEdgeInstances: snap.duplicateEdgeInstances },
    approved: approved.length, skipped: skipped.length,
    projection: { edgesBefore: snap.edges.length, approvedApplied: approved.length, edgesAfterExpected: snap.edges.length + approved.length },
  });

  console.log(`MODE=${MODE} decision=${decision} checks=${checks.filter((c) => c.pass).length}/${checks.length} approved=${approved.length} skipped=${skipped.length} edgesBefore=${snap.edges.length} projection=${snap.edges.length + approved.length}`);
  for (const c of checks) console.log(`[${c.pass ? 'PASS' : 'FAIL'}] ${c.id} ${c.name}${c.pass ? '' : ' :: ' + c.detail}`);
  return { decision, checks, snap, approved, skipped, manifest, plan, head, branch, statusPorcelain };
}

// ---------- post-write ----------
async function postWrite(dir, results, status, plan, preDir) {
  const snap = await liveSnapshot(plan);
  const before = JSON.parse(fs.readFileSync(path.join(dir, 'LIVE_BASELINE_BEFORE.json'), 'utf8'));
  const manifest = JSON.parse(fs.readFileSync(path.join(dir, 'WRITE_MANIFEST.json'), 'utf8'));
  const approvedRows = manifest.candidates.filter((c) => c.status === 'APPROVED_TO_WRITE');
  const appliedRows = results.filter((r) => r.status === 'APPLIED_AND_VERIFIED');
  const beforeSet = new Set(before.edgesSorted);
  const afterSet = new Set(snap.edgesSorted);
  const newEdges = [...afterSet].filter((e) => !beforeSet.has(e));
  const lostEdges = [...beforeSet].filter((e) => !afterSet.has(e));
  const expectedKeys = appliedRows.map((r) => `${r.sourceId}|${r.field}|${r.targetId}`);
  const appliedPresent = expectedKeys.every((k) => afterSet.has(k));
  const noUnexpectedNew = newEdges.length === expectedKeys.length && expectedKeys.every((k) => newEdges.includes(k));
  const skippedKeys = manifest.candidates.filter((c) => c.status !== 'APPROVED_TO_WRITE').map((c) => `${c.sourceId}|${c.field}|${c.targetId}`);
  const skippedStillAbsent = skippedKeys.every((k) => !afterSet.has(k));
  const countsUnchanged = WIKI_TYPES.every((t) => snap.counts[t] === before.counts[t]);
  const identityUnchanged = snap.identity === before.identityHash;
  const contentUnchanged = snap.contentFingerprint === before.contentFingerprint;
  const edgesMatchApplied = snap.edges.length === before.edges + appliedRows.length;
  const noNewDefects = snap.dangling.length === 0 && snap.wrongTargetTypes.length === 0 && snap.selfLinks.length === 0 && snap.malformed.length === 0 && snap.duplicateEdgeInstances === 0 && snap.draftCount === 0 && Object.keys(snap.duplicateSlugs).length === 0;
  const noDuplicateOfApplied = approvedRows.every((c) => {
    const rec = snap.byId[c.sourceId]?.rec; if (!rec) return false;
    const v = rec[c.field]; const list = v == null ? [] : (Array.isArray(v) ? v : [v]);
    const key = c.writeValue?._key;
    return list.filter((e) => refIdOf(e) === c.targetId || (key && e._key === key)).length === 1;
  });

  const checks = {
    appliedPresent, noUnexpectedNew, skippedStillAbsent, countsUnchanged, identityUnchanged,
    contentUnchanged, edgesMatchApplied, noNewDefects, noDuplicateOfApplied,
    noLostEdges: lostEdges.length === 0,
    totalUnchanged: snap.total === EXPECTED_TOTAL,
  };
  const verdict = status === 'COMPLETE' && Object.values(checks).every(Boolean) ? 'CLEAN' : (status === 'COMPLETE' ? 'REVIEW' : status);

  writeJson(path.join(dir, 'LIVE_BASELINE_AFTER.json'), Object.assign(baselineSummary(snap), {
    repo: { head: execSync('git rev-parse HEAD', { cwd: ROOT }).toString().trim(), status: execSync('git status --short', { cwd: ROOT }).toString().split(/\r?\n/).filter(Boolean) },
    mutationAudit: { sanityMutations: appliedRows.length, deploys: 0, commits: 0, pushes: 0 },
  }));
  writeJson(path.join(dir, 'POST_WRITE_VALIDATION.json'), {
    specId: 'SPEC_15B_WRITE', artifact: 'POST_WRITE_VALIDATION', generatedAt: new Date().toISOString(), status,
    applied: appliedRows.length, approved: approvedRows.length, skipped: manifest.candidates.length - approvedRows.length,
    edgesBefore: before.edges, edgesAfter: snap.edges.length, edgeDelta: snap.edges.length - before.edges, expectedDelta: appliedRows.length,
    identity: { before: before.identityHash, after: snap.identity, match: identityUnchanged },
    counts: { before: before.counts, after: snap.counts }, total: { before: before.total, after: snap.total },
    contentFingerprint: { before: before.contentFingerprint, after: snap.contentFingerprint, match: contentUnchanged },
    newEdges, lostEdges, skippedStillAbsent, noUnexpectedNew, noDuplicateOfApplied,
    checks, verdict,
    operations: results,
  });
  console.log(JSON.stringify({ status, applied: appliedRows.length, edges: { before: before.edges, after: snap.edges.length }, newEdges: newEdges.length, lostEdges: lostEdges.length, verdict, checks }, null, 2));
  return { snap, verdict };
}

// ---------- execute ----------
async function runExecute() {
  // Always re-run the full gate suite immediately before any write.
  const pf = await runPreflight();
  if (pf.decision !== 'READY_TO_WRITE') {
    console.error('STOPPED_BEFORE_WRITE: gates failed');
    process.exit(2);
  }
  const manifest = JSON.parse(fs.readFileSync(path.join(OUT, 'WRITE_MANIFEST.json'), 'utf8'));
  const approvedRows = manifest.candidates.filter((c) => c.status === 'APPROVED_TO_WRITE').sort((a, b) => a.candidateId.localeCompare(b.candidateId));
  const ops = approvedRows;
  const header = ['candidateId', 'sourceType', 'sourceId', 'field', 'writeMode', 'targetType', 'targetId', 'status', 'attempts', 'batch', 'revisionBefore', 'revisionAfter', 'readbackOk', 'error'];
  const results = [];
  const flush = () => fs.writeFileSync(path.join(OUT, 'WRITE_RESULTS.csv'), toCsv(header, results));
  flush();

  let batchNo = 0;
  for (let i = 0; i < ops.length; i += 5) {
    batchNo++;
    const batch = ops.slice(i, i + 5);
    for (const op of batch) {
      const row = { candidateId: op.candidateId, sourceType: op.sourceType, sourceId: op.sourceId, field: op.field, writeMode: op.writeMode, targetType: op.targetType, targetId: op.targetId, status: 'PENDING', attempts: 0, batch: batchNo, revisionBefore: '', revisionAfter: '', readbackOk: '', error: '' };
      let attempts = 0, done = false;
      while (!done && attempts < 2) {
        attempts++; row.attempts = attempts;
        try {
          // re-fetch source immediately before mutation
          const current = await q(`*[_id == "${op.sourceId}"][0]`);
          if (!current) throw new Error('source document missing at write time');
          if (current._type !== op.sourceType) throw new Error(`source type drifted: ${current._type} != ${op.sourceType}`);
          row.revisionBefore = current._rev;
          const curField = current[op.field];
          const list = curField == null ? [] : (Array.isArray(curField) ? curField : [curField]);
          const present = list.some((e) => refIdOf(e) === op.targetId || (op.writeValue?._key && e._key === op.writeValue._key));
          if (present) { row.status = 'SKIPPED_ALREADY_PRESENT'; row.readbackOk = 'true'; break; }

          let patch;
          if (op.writeMode === 'set-single-ref') {
            if (curField != null) { row.status = 'CONFLICT_STOP'; row.error = 'single-ref field already set to a different target; not overwriting'; break; }
            patch = { id: op.sourceId, ifRevisionID: current._rev, set: { [op.field]: op.writeValue } };
          } else {
            patch = list.length === 0
              ? { id: op.sourceId, ifRevisionID: current._rev, set: { [op.field]: [op.writeValue] } }
              : { id: op.sourceId, ifRevisionID: current._rev, insert: { after: op.field + '[-1]', items: [op.writeValue] } };
          }
          await apiWrite([{ patch }]);

          // post-mutation readback
          const readback = await q(`*[_id == "${op.sourceId}"][0]`);
          row.revisionAfter = readback?._rev ?? '';
          let okShape = false;
          if (op.writeMode === 'set-single-ref') {
            okShape = refIdOf(readback?.[op.field]) === op.targetId;
          } else {
            const rb = readback?.[op.field] == null ? [] : (Array.isArray(readback[op.field]) ? readback[op.field] : [readback[op.field]]);
            const matches = rb.filter((e) => e._key === op.writeValue._key);
            okShape = matches.length === 1 && refIdOf(matches[0]) === op.targetId && matches[0]._type === op.writeValue._type;
            row.readbackOk = okShape ? 'true' : 'false';
          }
          if (op.writeMode === 'set-single-ref') row.readbackOk = okShape ? 'true' : 'false';
          if (okShape) { row.status = 'APPLIED_AND_VERIFIED'; done = true; }
          else { row.status = 'READBACK_MISMATCH_STOP'; throw new Error('readback mismatch after write'); }
        } catch (e) {
          row.error = redact(e.message || e).slice(0, 240);
          // ambiguous response: inspect live state before deciding
          const doc = await q(`*[_id == "${op.sourceId}"][0]`).catch(() => null);
          if (doc) {
            row.revisionAfter = doc._rev ?? '';
            if (op.writeMode === 'set-single-ref') {
              if (refIdOf(doc[op.field]) === op.targetId) { row.status = 'APPLIED_AND_VERIFIED'; done = true; }
            } else {
              const list = doc[op.field] == null ? [] : (Array.isArray(doc[op.field]) ? doc[op.field] : [doc[op.field]]);
              if (list.filter((e) => e._key === op.writeValue._key).length === 1) { row.status = 'APPLIED_AND_VERIFIED'; done = true; }
            }
          }
          if (!done) {
            if (/HTTP 409|revision/i.test(row.error)) { row.status = 'CONFLICT_STOP'; break; }
            if (attempts >= 2) row.status = 'FAILED_STOP';
          }
        }
        if (row.status && row.status.endsWith('STOP')) break;
      }
      results.push(row);
      flush();
      console.log(`${row.candidateId} ${row.status} attempts=${row.attempts} rb=${row.readbackOk}` + (row.error ? ` err=${row.error}` : ''));
      if (row.status !== 'APPLIED_AND_VERIFIED' && row.status !== 'SKIPPED_ALREADY_PRESENT') {
        console.error('STOPPING: ' + row.candidateId + ' -> ' + row.status + ' ' + row.error);
        // mark remaining ops as NOT_ATTEMPTED for the record
        for (const rest of ops.slice(ops.indexOf(op) + 1)) {
          results.push({ candidateId: rest.candidateId, sourceType: rest.sourceType, sourceId: rest.sourceId, field: rest.field, writeMode: rest.writeMode, targetType: rest.targetType, targetId: rest.targetId, status: 'NOT_ATTEMPTED', attempts: 0, batch: batchNo, revisionBefore: '', revisionAfter: '', readbackOk: '', error: '' });
        }
        flush();
        await postWrite(OUT, results, 'PARTIAL_STOPPED', pf.plan);
        process.exit(3);
      }
    }
    // batch readback gate: confirm each op in this batch is present exactly once
    const batchProblems = [];
    for (const op of batch) {
      const doc = await q(`*[_id == "${op.sourceId}"][0]`);
      const v = doc?.[op.field];
      const list = v == null ? [] : (Array.isArray(v) ? v : [v]);
      const n = list.filter((e) => refIdOf(e) === op.targetId).length;
      if (n !== 1) batchProblems.push(`${op.candidateId}:${n}`);
    }
    if (batchProblems.length) {
      console.error('BATCH VERIFICATION FAILED', batchProblems);
      for (const rest of ops.slice(i + 5)) results.push({ candidateId: rest.candidateId, sourceType: rest.sourceType, sourceId: rest.sourceId, field: rest.field, writeMode: rest.writeMode, targetType: rest.targetType, targetId: rest.targetId, status: 'NOT_ATTEMPTED', attempts: 0, batch: batchNo, revisionBefore: '', revisionAfter: '', readbackOk: '', error: '' });
      flush();
      await postWrite(OUT, results, 'PARTIAL_STOPPED', pf.plan);
      process.exit(3);
    }
    console.log(`batch ${batchNo} readback gate PASS (${batch.length} ops)`);
  }

  await postWrite(OUT, results, 'COMPLETE', pf.plan);
}

// ---------- verify (read-only) ----------
async function runVerify() {
  const manifest = JSON.parse(fs.readFileSync(path.join(OUT, 'WRITE_MANIFEST.json'), 'utf8'));
  const resultsPath = path.join(OUT, 'WRITE_RESULTS.csv');
  const results = fs.existsSync(resultsPath) ? parseCsv(fs.readFileSync(resultsPath, 'utf8')) : [];
  const planText = fs.readFileSync(path.join(ROOT, 'lib', 'relationship-plan.ts'), 'utf8');
  const plan = parsePlan(planText);
  const status = results.every((r) => ['APPLIED_AND_VERIFIED', 'SKIPPED_ALREADY_PRESENT'].includes(r.status)) && results.length > 0 ? 'COMPLETE' : 'PARTIAL_STOPPED';
  await postWrite(OUT, results, status, plan);
}

// ---------- main ----------
(async () => {
  if (MODE === 'preflight') {
    const pf = await runPreflight();
    process.exit(pf.decision === 'READY_TO_WRITE' ? 0 : 2);
  } else if (MODE === 'execute') {
    await runExecute();
    process.exit(0);
  } else if (MODE === 'verify') {
    await runVerify();
    process.exit(0);
  } else {
    console.error('unknown mode: ' + MODE + ' (use preflight|execute|verify)');
    process.exit(1);
  }
})().catch((e) => { console.error('FATAL', redact(e && e.stack || e)); process.exit(2); });
