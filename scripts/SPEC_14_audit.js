const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const https = require('https');

// SPEC 14 - Relationship Quality Audit & Coverage Review.
// STRICTLY READ-ONLY: GET-only https queries, no write path in this file.
// Mandatory: content_mutations=0, schema_changes=0, deploys=0. No commit, no deploy.

const ROOT = process.cwd();
const OUT = path.join(ROOT, 'reports', 'SPEC_14');
fs.mkdirSync(OUT, { recursive: true });

const TOKEN = /SANITY_API_TOKEN="([^"]+)"/.exec(fs.readFileSync(path.join(ROOT, '.env.local'), 'utf8'))[1];
const PROJECT = 'zeohjejw', DATASET = 'production', API = 'v2026-05-25';
const BASE = `https://${PROJECT}.api.sanity.io/${API}/data/query/${DATASET}`;

// Handoff values from SPEC 13B WRITE (reported, not assumed): audit recomputes actuals.
const WIKI_TYPES = ['species', 'plant', 'invertebrate', 'coral', 'equipment', 'problem'];
const HANDOFF_COUNTS = { species: 218, plant: 62, invertebrate: 56, coral: 48, equipment: 46, problem: 43 };
const HANDOFF_TOTAL = 473;
const HANDOFF_HASH = 'c6e358d5524f46b7cd003db64c8e189fb0db12224b7301d68fbaf1257467aeda';
const HANDOFF_EDGES = 3190;

const PAGE_SIZE = 100;
const MAX_PAGES = 80;

const CLASSIFICATIONS = ['CONFIRMED_DEFECT', 'HIGH_CONFIDENCE_REVIEW', 'LOW_CONFIDENCE_REVIEW', 'COVERAGE_GAP', 'EXPECTED_EMPTY_OR_NA', 'PASS', 'NOT_CHECKED'];
const FINAL_STATUSES = ['COMPLETE', 'PARTIAL', 'BLOCKED_READ_ACCESS', 'BLOCKED_ARTIFACT_OR_TEST_GATE'];

// Entry-object contracts from sanity/schemaTypes/knowledgeStructures.ts
const ENTRY_CONTRACTS = {
  compatibleEntry: { refKey: 'ref', schemaRequired: ['ref'], enums: { confidence: ['HIGH', 'MEDIUM', 'LOW', 'UNVERIFIED'] } },
  incompatibleEntry: { refKey: 'ref', schemaRequired: ['ref', 'reason'], enums: { reason: ['predation', 'temperament', 'size', 'water'] } },
  predatorPreyEntry: { refKey: 'ref', schemaRequired: ['ref', 'evidenceNote'], planKeys: ['ref', 'sizeCondition', 'evidenceNote'], enums: {} },
  reefInteractionEntry: { refKey: 'coral', schemaRequired: ['coral'], enums: { tier: ['REEF_SAFE', 'CAUTION', 'SPECIES_DEPENDENT', 'NOT_REEF_SAFE'] } },
  coralNeighborEntry: { refKey: 'ref', schemaRequired: ['ref'], enums: { relation: ['SWEEP', 'STING', 'SHADE', 'ALLELOPATHY', 'OVERGROW'] } },
};

const sha256 = (s) => crypto.createHash('sha256').update(s).digest('hex');
const slugValue = (s) => (typeof s === 'string' ? s : s?.current ?? null);
const titleOf = (t, it) => (t === 'problem' ? it.title : it.name);
const csvCell = (v) => { const s = v == null ? '' : String(v); return /[",\n\r]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; };
const toCsv = (h, rows) => h.join(',') + '\n' + rows.map((r) => h.map((k) => csvCell(r[k])).join(',')).join('\n') + '\n';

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
  const [header, ...body] = rows.filter((r) => r.length > 1);
  return body.map((r) => Object.fromEntries(header.map((h, i) => [h, r[i] ?? ''])));
}

// GET-only query helper. No POST, no mutation endpoint, anywhere in this file.
function q(groq) {
  const url = BASE + '?query=' + encodeURIComponent(groq);
  return new Promise((res, rej) => {
    https.get(url, { headers: { Authorization: 'Bearer ' + TOKEN }, timeout: 60000 }, (r) => {
      const chunks = [];
      r.on('data', (c) => chunks.push(Buffer.isBuffer(c) ? c : Buffer.from(c)));
      r.on('end', () => {
        const body = Buffer.concat(chunks).toString('utf8');
        if (r.statusCode !== 200) return rej(new Error('HTTP ' + r.statusCode + ': ' + body.slice(0, 200)));
        try { res(JSON.parse(body).result); } catch (e) { rej(new Error('bad response: ' + body.slice(0, 200))); }
      });
    }).on('error', rej);
  });
}

function verifyManifest(dir) {
  const file = path.join(dir, 'CHECKSUMS.txt');
  if (!fs.existsSync(file)) return { exists: false, tracked: 0, mismatches: 0, bad: [], missing: [] };
  const lines = fs.readFileSync(file, 'utf8').split(/\r?\n/).filter((l) => l && !l.startsWith('#'));
  const bad = [], missing = [];
  for (const line of lines) {
    const m = /^([0-9a-f]{64})\s+(.+)$/.exec(line);
    if (!m) { bad.push(line); continue; }
    const p = path.join(ROOT, m[2].trim());
    if (!fs.existsSync(p)) { missing.push(m[2].trim()); continue; }
    if (sha256(fs.readFileSync(p)) !== m[1]) bad.push(m[2].trim());
  }
  return { exists: true, tracked: lines.length, mismatches: bad.length, bad, missing };
}

function refIdOf(v, refKey) {
  if (v == null) return null;
  if (typeof v === 'string') return v;
  if (typeof v === 'object') {
    if (v._ref) return v._ref;
    if (v.ref) return typeof v.ref === 'object' ? v.ref._ref ?? null : v.ref;
    if (refKey && v[refKey] != null) {
      const r = v[refKey];
      return typeof r === 'object' ? r._ref ?? null : r;
    }
    for (const val of Object.values(v)) if (val && typeof val === 'object' && val._ref) return val._ref;
  }
  return null;
}

// ---------- Field discovery (repo/schema/code, not a fixed list) ----------

// 1) Canonical plan inventory: lib/relationship-plan.ts RELATIONSHIP_FIELDS
function parsePlanFields(text) {
  const start = text.indexOf('RELATIONSHIP_FIELDS');
  if (start < 0) throw new Error('RELATIONSHIP_FIELDS not found');
  const body = text.slice(start);
  const out = {};
  let currentType = null;
  for (const rawLine of body.split(/\r?\n/)) {
    const typeM = /^ {2}(\w+): \{$/.exec(rawLine);
    if (typeM && !/= \{/.test(rawLine)) { currentType = typeM[1]; out[currentType] = out[currentType] || {}; continue; }
    const fieldM = /^ {4}(\w+): \{ kind: '(\w+)', targets: \[([^\]]*)\](?:, entryRef: '(\w+)')? \},?$/.exec(rawLine);
    if (fieldM && currentType) {
      const targets = [...fieldM[3].matchAll(/'(\w+)'/g)].map((m) => m[1]);
      out[currentType][fieldM[1]] = { kind: fieldM[2], targets, entryRef: fieldM[4] || null };
    }
  }
  return out;
}

// 2) Schema discovery: scan sanity/schemaTypes/*.ts for reference / relationship fields
function scanSchemaFile(file) {
  const text = fs.readFileSync(file, 'utf8');
  const found = [];
  const segRe = /defineType\(\{/g;
  const marks = []; let m;
  while ((m = segRe.exec(text))) marks.push(m.index + m[0].length);
  for (let i = 0; i < marks.length; i++) {
    const seg = text.slice(marks[i], i + 1 < marks.length ? marks[i + 1] : text.length);
    const docM = /name: '(\w+)'/.exec(seg);
    if (!docM) continue;
    const typeName = docM[1];
    const nameRe = /name: '(\w+)'/g;
    const positions = []; let nm;
    while ((nm = nameRe.exec(seg))) positions.push({ name: nm[1], at: nm.index });
    for (let j = 0; j < positions.length; j++) {
      const fieldName = positions[j].name;
      if (j === 0 && fieldName === typeName) continue;
      const chunk = seg.slice(positions[j].at, j + 1 < positions.length ? positions[j + 1].at : seg.length);
      // nested inline-object fields (e.g. collection.steps[].post): nearest enclosing array-of-object field
      let prefix = '';
      for (let k = j - 1; k >= 0; k--) {
        const pChunk = seg.slice(positions[k].at, positions[k + 1].at);
        if (/type: 'array'/.test(pChunk) && /type: 'object'/.test(pChunk)) { prefix = positions[k].name + '[].'; break; }
        if (/type: 'array'/.test(pChunk)) break;
      }
      const toM = /to: \[([^\]]*)\]/.exec(chunk);
      const toTypes = toM ? [...toM[1].matchAll(/type: '(\w+)'/g)].map((x) => x[1]) : [];
      if (/type: 'reference'/.test(chunk)) {
        found.push({ type: typeName, field: prefix + fieldName, kind: 'ref', targetTypes: toTypes, entryType: null });
      } else if (/type: 'array'/.test(chunk) && /of: \[\{ type: 'reference'/.test(chunk)) {
        found.push({ type: typeName, field: prefix + fieldName, kind: 'refArray', targetTypes: toTypes, entryType: null });
      } else if (/type: 'array'/.test(chunk)) {
        const entryM = /of: \[\{ type: '(\w+Entry)'/.exec(chunk);
        if (entryM && ENTRY_CONTRACTS[entryM[1]]) {
          found.push({ type: typeName, field: prefix + fieldName, kind: 'objectArray', targetTypes: [], entryType: entryM[1] });
        }
      }
    }
  }
  return found;
}

function discoverSchemaFields() {
  const dir = path.join(ROOT, 'sanity', 'schemaTypes');
  const files = fs.readdirSync(dir).filter((f) => f.endsWith('.ts') && f !== 'index.ts');
  const rows = [];
  for (const f of files) rows.push(...scanSchemaFile(path.join(dir, f)));
  return rows;
}

function discoverDocTypes() {
  const indexText = fs.readFileSync(path.join(ROOT, 'sanity', 'schemaTypes', 'index.ts'), 'utf8');
  return [...indexText.matchAll(/^import (\w+) from '\.\/(\w+)'/gm)].map((m) => m[2]);
}

(async () => {
  const startedAt = new Date().toISOString();
  const git = (args) => require('child_process').execSync('git ' + args, { cwd: ROOT }).toString().trim();
  const selfSource = fs.readFileSync(__filename, 'utf8');

  // ---------- Phase A: repo + prior artifact integrity (read-only) ----------
  const repo = {
    root: ROOT, branch: git('rev-parse --abbrev-ref HEAD'), head: git('rev-parse HEAD'),
    node: process.version, timestamp: startedAt,
    dirtyFilesAtStart: git('status --porcelain').split(/\r?\n/).filter(Boolean).length,
  };
  const manifests = {
    SPEC_12A: verifyManifest(path.join(ROOT, 'reports', 'SPEC_12A')),
    SPEC_12B: verifyManifest(path.join(ROOT, 'reports', 'SPEC_12B')),
    SPEC_13A: verifyManifest(path.join(ROOT, 'reports', 'SPEC_13A')),
    SPEC_13B: verifyManifest(path.join(ROOT, 'reports', 'SPEC_13B')),
    SPEC_13B_WRITE: verifyManifest(path.join(ROOT, 'reports', 'SPEC_13B_WRITE')),
  };
  const knownDriftOk = (m, allowed) => m.bad.every((f) => allowed.includes(f));
  const priorArtifactsIntact =
    manifests.SPEC_12B.mismatches === 0 && manifests.SPEC_13A.mismatches === 0 &&
    manifests.SPEC_13B.mismatches === 0 && manifests.SPEC_13B_WRITE.mismatches === 0 &&
    knownDriftOk(manifests.SPEC_12A, ['tests/spec12a-plan.test.ts']);

  const staticReadOnly = {
    noMutateEndpoint: !selfSource.includes('data/' + 'mutate'),
    noPostMethod: !/method:\s*['"]POST['"]/.test(selfSource),
    noMutationHelpers: !/\.(create|patch|delete|transaction|mutate|publish|unpublish)\s*\(/.test(selfSource),
    noDeploy: !/sanity\s+deploy|vercel\s+deploy/.test(selfSource),
  };
  const readOnly = Object.values(staticReadOnly).every(Boolean);

  // ---------- Phase B: relationship field discovery ----------
  const planFields = parsePlanFields(fs.readFileSync(path.join(ROOT, 'lib', 'relationship-plan.ts'), 'utf8'));
  const planCount = Object.values(planFields).reduce((a, r) => a + Object.keys(r).length, 0);
  const schemaFields = discoverSchemaFields();
  const docTypes = discoverDocTypes();

  const canonicalByField = {};
  for (const [t, fields] of Object.entries(planFields)) for (const [f, spec] of Object.entries(fields)) canonicalByField[`${t}.${f}`] = spec;

  const inventory = [];
  const seenKeys = new Set();
  for (const [t, fields] of Object.entries(planFields)) {
    for (const [f, spec] of Object.entries(fields)) {
      const key = `${t}.${f}`;
      const inSchema = schemaFields.some((s) => s.type === t && s.field === f);
      seenKeys.add(key);
      inventory.push({
        inventoryId: `RF-${String(inventory.length + 1).padStart(3, '0')}`,
        sourceType: t, field: f, key,
        kind: spec.kind, targetTypes: spec.targets.join('|'),
        entryType: schemaFields.find((s) => s.type === t && s.field === f)?.entryType || (spec.kind === 'objectArray' ? 'objectArray' : ''),
        entryRef: spec.entryRef || '',
        inPlan: true, inSchema,
        discoverySources: ['lib/relationship-plan.ts', ...(inSchema ? ['sanity/schemaTypes'] : [])],
        classification: inSchema ? 'PASS' : 'HIGH_CONFIDENCE_REVIEW',
        note: inSchema ? 'canonical plan field confirmed in schema' : 'declared in plan but not found in schema scan',
      });
    }
  }
  for (const s of schemaFields) {
    const key = `${s.type}.${s.field}`;
    if (seenKeys.has(key)) continue;
    seenKeys.add(key);
    const isEntryShape = Object.prototype.hasOwnProperty.call(ENTRY_CONTRACTS, s.type);
    inventory.push({
      inventoryId: `RF-${String(inventory.length + 1).padStart(3, '0')}`,
      sourceType: s.type, field: s.field, key,
      kind: s.kind, targetTypes: s.targetTypes.join('|'),
      entryType: s.entryType || '', entryRef: '',
      inPlan: false, inSchema: true,
      discoverySources: ['sanity/schemaTypes'],
      classification: isEntryShape ? 'EXPECTED_EMPTY_OR_NA' : 'LOW_CONFIDENCE_REVIEW',
      note: isEntryShape
        ? 'entry-object shape definition, not a document relationship field'
        : 'reference field discovered in schema, outside the canonical plan inventory (scope difference)',
    });
  }
  const planOnly = inventory.filter((r) => r.inPlan && !r.inSchema);
  const schemaOnlyDocFields = inventory.filter((r) => !r.inPlan && r.inSchema && r.classification === 'LOW_CONFIDENCE_REVIEW');

  // ---------- Phase C: live baseline with pagination completeness proof ----------
  const live = {};          // type -> docs
  const pagination = {};
  const docTypeCounts = {};
  for (const t of docTypes) {
    const expected = await q(`count(*[_type == "${t}" && !(_id in path("drafts.**"))])`);
    const docs = []; let from = 0, pages = 0;
    while (true) {
      const part = await q(`*[_type == "${t}" && !(_id in path("drafts.**"))][${from}...${from + PAGE_SIZE}]`);
      pages++;
      docs.push(...part);
      if (part.length < PAGE_SIZE) break;
      from += PAGE_SIZE;
      if (pages > MAX_PAGES) throw new Error('pagination runaway for type ' + t);
    }
    live[t] = docs;
    docTypeCounts[t] = expected;
    pagination[t] = { countApi: expected, fetched: docs.length, pages, complete: docs.length === expected, uniqueIds: new Set(docs.map((d) => d._id)).size === docs.length };
  }
  const paginationComplete = Object.values(pagination).every((p) => p.complete && p.uniqueIds);

  const counts = {}; for (const t of WIKI_TYPES) counts[t] = (live[t] || []).length;
  const total = Object.values(counts).reduce((a, b) => a + b, 0);
  const drafts = await q('count(*[_id in path("drafts.**")])');

  const ids = new Set(); let dupIds = 0;
  const seenSlug = {}; let dupSlugs = 0;
  for (const t of WIKI_TYPES) for (const r of live[t] || []) {
    if (ids.has(r._id)) dupIds++; ids.add(r._id);
    const s = slugValue(r.slug); if (!s) continue;
    if (seenSlug[s]) dupSlugs++; seenSlug[s] = r._id;
  }
  const canonical = {};
  for (const t of WIKI_TYPES) for (const r of live[t] || []) canonical[r._id] = { type: t, rec: r };
  const identityHash = sha256(Object.keys(canonical).sort().map((id) => sha256(JSON.stringify({ id, title: titleOf(canonical[id].type, canonical[id].rec), slug: slugValue(canonical[id].rec.slug) }))).join('\n'));
  const liveById = {};   // every published doc of every type
  for (const t of docTypes) for (const d of live[t] || []) liveById[d._id] = t;

  // Edges recomputed from the canonical plan field map (same projection SPEC 13B used)
  const edges = [];
  const edgeKeys = new Set();
  let duplicateEdgeInstances = 0;
  for (const t of WIKI_TYPES) for (const r of live[t] || []) {
    for (const f of Object.keys(planFields[t] || {})) {
      const spec = planFields[t][f];
      const v = r[f];
      if (v == null) continue;
      for (const item of (Array.isArray(v) ? v : [v])) {
        const tid = refIdOf(item, spec.entryRef);
        if (!tid) continue;
        const k = `${r._id}|${f}|${tid}`;
        if (edgeKeys.has(k)) duplicateEdgeInstances++;
        edgeKeys.add(k);
        edges.push({ sourceId: r._id, sourceType: t, field: f, targetId: tid, entry: item });
      }
    }
  }
  const edgeCount = edges.length;
  const perFieldEdges = {};
  for (const e of edges) { const k = `${e.sourceType}.${e.field}`; perFieldEdges[k] = (perFieldEdges[k] || 0) + 1; }

  // ---------- Phase D: integrity findings (read-only classification) ----------
  const findings = [];
  let findingSeq = 0;
  const addFinding = (classification, checkId, check, detail, ctx = {}) => {
    findings.push({
      findingId: `F-${String(++findingSeq).padStart(3, '0')}`,
      classification, checkId, check,
      sourceType: ctx.sourceType || '', sourceId: ctx.sourceId || '', sourceName: ctx.sourceName || '',
      field: ctx.field || '', targetId: ctx.targetId || '', targetTypeLive: ctx.targetTypeLive || '',
      detail,
    });
  };
  const nameOf = (id) => { const t = liveById[id]; const d = t ? (live[t] || []).find((x) => x._id === id) : null; return d ? (d.name ?? d.title ?? '') : ''; };

  // Non-wiki reference edges (doc types outside the canonical plan inventory)
  const nonWikiEdges = [];
  for (const s of schemaFields) {
    if (s.kind !== 'ref' && s.kind !== 'refArray') continue;
    if (planFields[s.type] && planFields[s.type][s.field]) continue; // canonical plan map already covers this field
    const isNested = s.field.includes('[].');
    const parent = isNested ? s.field.split('[].')[0] : null;
    const child = isNested ? s.field.split('[].')[1] : null;
    for (const d of live[s.type] || []) {
      const raw = isNested ? (Array.isArray(d[parent]) ? d[parent] : []) : d[s.field];
      if (raw == null) continue;
      const values = [];
      if (isNested) {
        for (const it of (Array.isArray(raw) ? raw : [raw])) {
          if (it && it[child] != null) { const cv = it[child]; values.push(...(Array.isArray(cv) ? cv : [cv])); }
        }
      } else {
        values.push(...(Array.isArray(raw) ? raw : [raw]));
      }
      for (const one of values) {
        const tid = refIdOf(one, null);
        if (!tid) continue;
        nonWikiEdges.push({ sourceType: s.type, sourceId: d._id, field: s.field, targetId: tid, targetTypes: s.targetTypes });
      }
    }
  }
  for (const e of nonWikiEdges) { const k = `${e.sourceType}.${e.field}`; perFieldEdges[k] = (perFieldEdges[k] || 0) + 1; }

  // REF-01 dangling reference
  let dangling = 0;
  for (const e of edges) if (!liveById[e.targetId]) { dangling++; addFinding('CONFIRMED_DEFECT', 'REF-01', 'dangling reference (target does not exist in production)', `target ${e.targetId} unresolved`, { sourceType: e.sourceType, sourceId: e.sourceId, sourceName: nameOf(e.sourceId), field: e.field, targetId: e.targetId }); }
  for (const e of nonWikiEdges) if (!liveById[e.targetId]) { dangling++; addFinding('CONFIRMED_DEFECT', 'REF-01', 'dangling reference (target does not exist in production)', `target ${e.targetId} unresolved`, { sourceType: e.sourceType, sourceId: e.sourceId, sourceName: nameOf(e.sourceId), field: e.field, targetId: e.targetId }); }
  if (!dangling) addFinding('PASS', 'REF-01', 'dangling reference (target does not exist in production)', `0 dangling across ${edges.length + nonWikiEdges.length} reference edges`);

  // REF-02 wrong target type
  let wrongType = 0;
  const checkTypes = (e, allowed) => {
    if (!allowed || !allowed.length) return;
    const liveType = liveById[e.targetId];
    if (liveType && !allowed.includes(liveType)) {
      wrongType++;
      addFinding('CONFIRMED_DEFECT', 'REF-02', 'reference points to a non-allowed target type', `allowed=[${allowed.join('|')}] live=${liveType}`, { sourceType: e.sourceType, sourceId: e.sourceId, sourceName: nameOf(e.sourceId), field: e.field, targetId: e.targetId, targetTypeLive: liveType });
    }
  };
  for (const e of edges) checkTypes(e, canonicalByField[`${e.sourceType}.${e.field}`]?.targets);
  for (const e of nonWikiEdges) checkTypes(e, e.targetTypes);
  if (!wrongType) addFinding('PASS', 'REF-02', 'reference points to a non-allowed target type', `0 wrong-type across ${edges.length + nonWikiEdges.length} reference edges`);

  // REF-03 self link
  let selfLinks = 0;
  for (const e of [...edges, ...nonWikiEdges]) if (e.sourceId === e.targetId) { selfLinks++; addFinding('CONFIRMED_DEFECT', 'REF-03', 'self reference (source == target)', 'self link', { sourceType: e.sourceType, sourceId: e.sourceId, sourceName: nameOf(e.sourceId), field: e.field, targetId: e.targetId }); }
  if (!selfLinks) addFinding('PASS', 'REF-03', 'self reference (source == target)', '0 self links');

  // REF-04 duplicate target within the same source+field
  let dupTargets = 0;
  const bySF = {};
  for (const e of [...edges, ...nonWikiEdges]) { const k = `${e.sourceType}|${e.sourceId}|${e.field}|${e.targetId}`; bySF[k] = (bySF[k] || 0) + 1; }
  for (const [k, n] of Object.entries(bySF)) if (n > 1) {
    const [st, sid, f, tid] = k.split('|'); dupTargets++;
    addFinding('CONFIRMED_DEFECT', 'REF-04', 'duplicate target within the same source+field', `appears ${n}x`, { sourceType: st, sourceId: sid, sourceName: nameOf(sid), field: f, targetId: tid });
  }
  if (!dupTargets) addFinding('PASS', 'REF-04', 'duplicate target within the same source+field', '0 duplicates');

  // ENT-01/02/03/04 object-array entry integrity
  let missingKeys = 0, badEnums = 0, dupKeys = 0, condNoEvidence = 0;
  for (const [t, fields] of Object.entries(planFields)) {
    for (const f of Object.keys(fields)) {
      const spec = schemaFields.find((s) => s.type === t && s.field === f);
      if (!spec || !spec.entryType || !ENTRY_CONTRACTS[spec.entryType]) continue;
      const contract = ENTRY_CONTRACTS[spec.entryType];
      for (const d of live[t] || []) {
        const arr = Array.isArray(d[f]) ? d[f] : d[f] == null ? [] : [d[f]];
        const seenKeysInArr = new Set();
        for (const item of arr) {
          if (item && typeof item === 'object') {
            for (const req of contract.schemaRequired) {
              if (item[req] == null || item[req] === '') {
                missingKeys++;
                addFinding('CONFIRMED_DEFECT', 'ENT-01', 'relationship entry missing schema-required field', `entryType=${spec.entryType} missing=${req}`, { sourceType: t, sourceId: d._id, sourceName: titleOf(t, d), field: f, targetId: refIdOf(item, contract.refKey) || '' });
              }
            }
            for (const [ek, allowed] of Object.entries(contract.enums)) {
              if (item[ek] != null && item[ek] !== '' && !allowed.includes(item[ek])) {
                badEnums++;
                addFinding('CONFIRMED_DEFECT', 'ENT-02', 'relationship entry has invalid enum value', `${ek}=${JSON.stringify(item[ek])} allowed=[${allowed.join('|')}]`, { sourceType: t, sourceId: d._id, sourceName: titleOf(t, d), field: f, targetId: refIdOf(item, contract.refKey) || '' });
              }
            }
            if (item._key) {
              if (seenKeysInArr.has(item._key)) { dupKeys++; addFinding('CONFIRMED_DEFECT', 'ENT-03', 'duplicate _key within relationship array', `_key=${item._key}`, { sourceType: t, sourceId: d._id, sourceName: titleOf(t, d), field: f, targetId: refIdOf(item, contract.refKey) || '' }); }
              seenKeysInArr.add(item._key);
            }
            if (spec.entryType === 'compatibleEntry' && Array.isArray(item.conditions) && item.conditions.length > 0 && !item.evidenceNote) {
              condNoEvidence++;
              addFinding('CONFIRMED_DEFECT', 'ENT-04', 'conditional compatibility without evidence note (schema validation rule)', `conditions=${item.conditions.length}`, { sourceType: t, sourceId: d._id, sourceName: titleOf(t, d), field: f, targetId: refIdOf(item, contract.refKey) || '' });
            }
          }
        }
      }
    }
  }
  if (!missingKeys) addFinding('PASS', 'ENT-01', 'relationship entry missing schema-required field', '0 malformed entries');
  if (!badEnums) addFinding('PASS', 'ENT-02', 'relationship entry has invalid enum value', '0 invalid enums');
  if (!dupKeys) addFinding('PASS', 'ENT-03', 'duplicate _key within relationship array', '0 duplicate _keys');
  if (!condNoEvidence) addFinding('PASS', 'ENT-04', 'conditional compatibility without evidence note (schema validation rule)', '0 violations');

  // DIR-01 compatible + incompatible contradiction for the same directed pair
  const pairOf = (e) => `${e.sourceId}|${e.targetId}`;
  const compatPairs = new Set(edges.filter((e) => e.field === 'compatibleSpecies').map(pairOf));
  const incompatPairs = new Set(edges.filter((e) => e.field === 'incompatibleSpecies').map(pairOf));
  let contradictions = 0;
  for (const p of compatPairs) if (incompatPairs.has(p)) {
    const [sid, tid] = p.split('|'); contradictions++;
    addFinding('HIGH_CONFIDENCE_REVIEW', 'DIR-01', 'pair asserted both compatible and incompatible', 'contradictory directed pair', { sourceType: 'species', sourceId: sid, sourceName: nameOf(sid), field: 'compatibleSpecies|incompatibleSpecies', targetId: tid, targetTypeLive: liveById[tid] || '' });
  }
  if (!contradictions) addFinding('PASS', 'DIR-01', 'pair asserted both compatible and incompatible', '0 contradictions');

  // DIR-02 mutual predator-prey (A eats B and B eats A)
  let mutual = 0;
  const ppSet = new Set(edges.filter((e) => e.field === 'predatorPrey').map((e) => `${e.sourceId}|${e.targetId}`));
  for (const k of ppSet) { const [a, b] = k.split('|'); if (ppSet.has(`${b}|${a}`) && a < b) { mutual++; addFinding('HIGH_CONFIDENCE_REVIEW', 'DIR-02', 'mutual predator-prey direction (A eats B and B eats A)', 'direction contradiction', { sourceType: 'species', sourceId: a, sourceName: nameOf(a), field: 'predatorPrey', targetId: b, targetTypeLive: liveById[b] || '' }); } }
  if (!mutual) addFinding('PASS', 'DIR-02', 'mutual predator-prey direction (A eats B and B eats A)', '0 mutual contradictions');

  // DIR-03 deliberate non-assumption: no symmetry is inferred for directional fields
  addFinding('NOT_CHECKED', 'DIR-03', 'symmetry of directional fields (predatorPrey/incompatibleSpecies)', 'reciprocity deliberately NOT assumed; absence of a reverse edge is not a defect in this audit');

  // ---------- Phase E: coverage matrix ----------
  const consumerFiles = [];
  for (const dirName of ['app', 'lib', 'components']) {
    const d = path.join(ROOT, dirName);
    if (!fs.existsSync(d)) continue;
    const stack = [d];
    while (stack.length) {
      const cur = stack.pop();
      for (const ent of fs.readdirSync(cur, { withFileTypes: true })) {
        const p = path.join(cur, ent.name);
        if (ent.isDirectory()) { if (!['node_modules', '.next', 'dist'].includes(ent.name)) stack.push(p); }
        else if (/\.(ts|tsx|js)$/.test(ent.name)) {
          try { consumerFiles.push({ p: path.relative(ROOT, p).replace(/\\/g, '/'), text: fs.readFileSync(p, 'utf8') }); } catch (e) { /* unreadable */ }
        }
      }
    }
  }
  const consumersOf = (field) => {
    const re = new RegExp('\\b' + field.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\b');
    return consumerFiles.filter((f) => re.test(f.text)).map((f) => f.p);
  };

  const coverage = [];
  let covSeq = 0;
  const pushCoverage = (row) => coverage.push({ coverageId: `C-${String(++covSeq).padStart(3, '0')}`, ...row });
  for (const inv of inventory) {
    const recsWithField = (() => {
      const docs = live[inv.sourceType] || [];
      let n = 0;
      for (const d of docs) {
        const isNested = inv.field.includes('[].');
        const v = isNested ? null : d[inv.field];
        if (isNested) {
          const [parent, child] = inv.field.split('[].');
          const arr = Array.isArray(d[parent]) ? d[parent] : [];
          if (arr.some((it) => it && it[child] != null && (!Array.isArray(it[child]) || it[child].length))) n++;
        } else if (Array.isArray(v)) { if (v.length) n++; }
        else if (v != null && v !== false && v !== '') n++;
      }
      return n;
    })();
    const edgeN = perFieldEdges[inv.key] || 0;
    const danglingN = edges.filter((e) => `${e.sourceType}.${e.field}` === inv.key && !liveById[e.targetId]).length;
    const wrongN = findings.filter((f) => f.checkId === 'REF-02' && f.field === inv.field && f.sourceType === inv.sourceType).length;
    const recs = (live[inv.sourceType] || []).length;
    const cons = consumersOf(inv.field).slice(0, 4).join('; ');
    let classification, note;
    if (edgeN > 0) { classification = 'PASS'; note = `${edgeN} edges over ${recsWithField}/${recs} records`; }
    else if (recs === 0) { classification = 'EXPECTED_EMPTY_OR_NA'; note = `no ${inv.sourceType} documents in production`; }
    else if (inv.inPlan) { classification = 'COVERAGE_GAP'; note = `canonical plan field with 0 edges over ${recs} records`; }
    else { classification = 'COVERAGE_GAP'; note = `schema field with 0 edges over ${recs} records`; }
    pushCoverage({
      sourceType: inv.sourceType, field: inv.field, kind: inv.kind, targetTypes: inv.targetTypes,
      inPlan: inv.inPlan, inSchema: inv.inSchema, recordsOfType: recs, recordsWithField: recsWithField,
      edges: edgeN, danglingRefs: danglingN, wrongTypeRefs: wrongN, consumers: cons, classification, note,
    });
  }
  // document types without any relationship field -> EXPECTED_EMPTY_OR_NA
  for (const t of docTypes) {
    if (inventory.some((r) => r.sourceType === t)) continue;
    pushCoverage({
      sourceType: t, field: '(none)', kind: 'n/a', targetTypes: '', inPlan: false, inSchema: false,
      recordsOfType: (live[t] || []).length, recordsWithField: 0, edges: 0, danglingRefs: 0, wrongTypeRefs: 0,
      consumers: '', classification: 'EXPECTED_EMPTY_OR_NA', note: 'document type has no reference/relationship fields in schema',
    });
  }
  // ---------- Phase F: provenance audit ----------
  const liveOccurrences = (sourceId, field, targetId) => {
    const t = liveById[sourceId];
    if (!t) return 0;
    const d = (live[t] || []).find((x) => x._id === sourceId);
    if (!d) return 0;
    const spec = planFields[t] && planFields[t][field] ? planFields[t][field] : null;
    const v = d[field];
    if (v == null) return 0;
    let n = 0;
    for (const item of (Array.isArray(v) ? v : [v])) if (refIdOf(item, spec?.entryRef || null) === targetId) n++;
    return n;
  };

  const provRows = [];
  let provSeq = 0;
  const addProv = (row) => provRows.push({ provenanceId: `P-${String(++provSeq).padStart(3, '0')}`, ...row });

  const plan12 = JSON.parse(fs.readFileSync(path.join(ROOT, 'reports', 'SPEC_12A', 'SPEC_12B_DRY_RUN_PLAN.json'), 'utf8'));
  const ev12 = parseCsv(fs.readFileSync(path.join(ROOT, 'reports', 'SPEC_12A', 'RELATIONSHIP_EVIDENCE.csv'), 'utf8'));
  const ev12set = new Set(ev12.map((e) => e.candidateId));
  const cand13 = parseCsv(fs.readFileSync(path.join(ROOT, 'reports', 'SPEC_13A', 'CANDIDATES.csv'), 'utf8'));
  const ev13 = parseCsv(fs.readFileSync(path.join(ROOT, 'reports', 'SPEC_13A', 'EVIDENCE.csv'), 'utf8'));
  const ev13set = new Set(ev13.map((e) => e.candidateId));
  const held13 = parseCsv(fs.readFileSync(path.join(ROOT, 'reports', 'SPEC_13A', 'HELD_REGISTER.csv'), 'utf8'));
  const man13 = JSON.parse(fs.readFileSync(path.join(ROOT, 'reports', 'SPEC_13B_WRITE', 'EXECUTION_MANIFEST.json'), 'utf8'));

  for (const op of plan12.operations) {
    const target = op.value?.ref?._ref || '';
    const occ = liveOccurrences(op.documentId, op.path, target);
    const classification = occ === 1 ? 'PASS' : 'CONFIRMED_DEFECT';
    const detail = occ === 1 ? 'written by SPEC 12B, present exactly once' : occ === 0 ? 'edge written by SPEC 12B is missing from live production' : `duplicate instances: ${occ}`;
    addProv({ artifactSource: 'reports/SPEC_12A/SPEC_12B_DRY_RUN_PLAN.json', candidateId: op.candidateId, sourceId: op.documentId, field: op.path, targetId: target, expectedState: 'present_exactly_once', liveOccurrences: occ, evidenceLinked: ev12set.has(op.candidateId), classification, detail });
    addProv({ artifactSource: 'reports/SPEC_12A/RELATIONSHIP_EVIDENCE.csv', candidateId: op.candidateId, sourceId: op.documentId, field: op.path, targetId: target, expectedState: 'evidence_row_present', liveOccurrences: ev12set.has(op.candidateId) ? 1 : 0, evidenceLinked: ev12set.has(op.candidateId), classification: ev12set.has(op.candidateId) ? 'PASS' : 'COVERAGE_GAP', detail: ev12set.has(op.candidateId) ? 'evidence row with source URL present' : 'no evidence row for candidate' });
  }

  for (const op of man13.operations) {
    const occ = liveOccurrences(op.sourceId, op.field, op.targetId);
    const classification = occ === 1 ? 'PASS' : 'CONFIRMED_DEFECT';
    const detail = occ === 1 ? 'written by SPEC 13B WRITE, present exactly once with planned _key' : occ === 0 ? 'edge written by SPEC 13B WRITE is missing from live production' : `duplicate instances: ${occ}`;
    addProv({ artifactSource: 'reports/SPEC_13B_WRITE/EXECUTION_MANIFEST.json', candidateId: op.candidateId, sourceId: op.sourceId, field: op.field, targetId: op.targetId, expectedState: 'present_exactly_once', liveOccurrences: occ, evidenceLinked: ev13set.has(op.candidateId), classification, detail });
    addProv({ artifactSource: 'reports/SPEC_13A/EVIDENCE.csv', candidateId: op.candidateId, sourceId: op.sourceId, field: op.field, targetId: op.targetId, expectedState: 'evidence_row_present', liveOccurrences: ev13set.has(op.candidateId) ? 1 : 0, evidenceLinked: ev13set.has(op.candidateId), classification: ev13set.has(op.candidateId) ? 'PASS' : 'COVERAGE_GAP', detail: ev13set.has(op.candidateId) ? 'evidence row with source class present' : 'no evidence row for candidate' });
  }

  for (const cid of man13.excludedCandidateIds) {
    const c = cand13.find((x) => x.candidateId === cid);
    const occ = c ? liveOccurrences(c.sourceId, c.field, c.targetId) : -1;
    const classification = occ === 0 ? 'PASS' : 'CONFIRMED_DEFECT';
    addProv({ artifactSource: 'reports/SPEC_13B_WRITE/EXECUTION_MANIFEST.json:excluded', candidateId: cid, sourceId: c?.sourceId || '', field: c?.field || '', targetId: c?.targetId || '', expectedState: 'absent', liveOccurrences: occ, evidenceLinked: false, classification, detail: occ === 0 ? 'manual-review candidate correctly absent from live' : occ > 0 ? 'excluded candidate is present in live - unauthorized write?' : 'candidate row not found in SPEC 13A CANDIDATES.csv' });
  }

  for (const h of held13) {
    const occ = liveOccurrences(h.sourceId, h.field, h.targetId);
    const classification = occ === 0 ? 'PASS' : 'HIGH_CONFIDENCE_REVIEW';
    addProv({ artifactSource: 'reports/SPEC_13A/HELD_REGISTER.csv', candidateId: h.registerId, sourceId: h.sourceId, field: h.field, targetId: h.targetId, expectedState: 'absent', liveOccurrences: occ, evidenceLinked: false, classification, detail: occ === 0 ? `held row (${h.decision}) correctly absent from live` : `held row present in live (${occ}x) - confirm whether pre-existing or applied without approval` });
  }

  const provNonPass = provRows.filter((r) => r.classification !== 'PASS');

  // ---------- SPEC 13B WRITE array reconciliation (report drift, never fix) ----------
  const post13 = JSON.parse(fs.readFileSync(path.join(ROOT, 'reports', 'SPEC_13B_WRITE', 'POST_WRITE_VERIFICATION.json'), 'utf8'));
  const arrayChecks = post13.removalCheck.map((rc) => {
    const t = liveById[rc.sourceId];
    const doc = t ? (live[t] || []).find((x) => x._id === rc.sourceId) : null;
    const arr = doc && Array.isArray(doc[rc.field]) ? doc[rc.field] : [];
    const refKey = (planFields[t] || {})[rc.field]?.entryRef || null;
    const planned = man13.operations.filter((o) => o.sourceId === rc.sourceId && o.field === rc.field);
    const keyChecks = planned.map((o) => ({
      candidateId: o.candidateId, key: o.key,
      keyOccurrences: arr.filter((it) => it && it._key === o.key).length,
      edgeOccurrences: arr.filter((it) => refIdOf(it, refKey) === o.targetId).length,
      ok: arr.filter((it) => it && it._key === o.key).length === 1 && arr.filter((it) => refIdOf(it, refKey) === o.targetId).length === 1,
    }));
    const matchesPostWrite = arr.length === rc.currentCount;
    return {
      sourceId: rc.sourceId, sourceName: nameOf(rc.sourceId), field: rc.field,
      postWriteCount: rc.currentCount, plannedCount: rc.plannedCount, liveCount: arr.length,
      matchesPostWrite, plannedOperations: planned.length,
      keyChecks, eachExactlyOnce: keyChecks.every((k) => k.ok),
      classification: matchesPostWrite && keyChecks.every((k) => k.ok) ? 'PASS' : 'CONFIRMED_DEFECT',
      drift: matchesPostWrite ? 'none' : `live array size ${arr.length} != post-write size ${rc.currentCount} (production drift detected - reported, not fixed)`,
    };
  });
  const seventeen = man13.operations.map((op) => {
    const occ = liveOccurrences(op.sourceId, op.field, op.targetId);
    return { candidateId: op.candidateId, sourceId: op.sourceId, field: op.field, targetId: op.targetId, occurrences: occ, ok: occ === 1 };
  });
  const excludedCheck = man13.excludedCandidateIds.map((cid) => {
    const c = cand13.find((x) => x.candidateId === cid);
    const occ = c ? liveOccurrences(c.sourceId, c.field, c.targetId) : -1;
    return { candidateId: cid, expected: 'absent', liveOccurrences: occ, ok: occ === 0 };
  });

  // ---------- Phase G: remediation backlog ----------
  const backlog = [];
  let blSeq = 0;
  const addBl = (priority, classification, area, sourceArtifact, sourceRef, summary, action, effort) =>
    backlog.push({ backlogId: `RB-${String(++blSeq).padStart(3, '0')}`, priority, classification, area, sourceArtifact, sourceRef, summary, recommendedAction: action, effort, status: 'OPEN' });
  const PRI = { CONFIRMED_DEFECT: 'P0', HIGH_CONFIDENCE_REVIEW: 'P1', COVERAGE_GAP: 'P2', LOW_CONFIDENCE_REVIEW: 'P3' };
  for (const f of findings.filter((x) => PRI[x.classification])) {
    addBl(PRI[f.classification], f.classification, 'integrity', 'INTEGRITY_FINDINGS.csv', f.findingId,
      `${f.check} [${f.sourceType}.${f.field}] ${f.sourceId}${f.targetId ? ' -> ' + f.targetId : ''}: ${f.detail}`,
      f.classification === 'CONFIRMED_DEFECT' ? 'repair or remove the invalid relationship via an explicitly authorized write spec' : 'human review to confirm or reject the relationship',
      f.classification === 'CONFIRMED_DEFECT' ? 'S' : 'M');
  }
  for (const c of coverage.filter((x) => x.classification === 'COVERAGE_GAP')) {
    addBl('P2', 'COVERAGE_GAP', 'coverage', 'COVERAGE_MATRIX.csv', c.coverageId,
      `${c.sourceType}.${c.field}: 0 edges over ${c.recordsOfType} records`,
      'populate from evidence-backed candidates or mark the field as intentionally unused in the next coverage spec', 'M');
  }
  for (const p of provNonPass) {
    addBl(PRI[p.classification] || 'P2', p.classification, 'provenance', p.artifactSource, p.candidateId,
      `${p.candidateId} ${p.sourceId}|${p.field}|${p.targetId}: ${p.detail}`,
      p.classification === 'CONFIRMED_DEFECT' ? 'investigate live divergence from the approved write manifest' : 'review provenance/evidence linkage', 'M');
  }
  for (const inv of inventory.filter((x) => x.classification !== 'PASS' && x.classification !== 'EXPECTED_EMPTY_OR_NA')) {
    addBl(PRI[inv.classification] || 'P3', inv.classification, 'inventory', 'RELATIONSHIP_FIELD_INVENTORY.csv', inv.key,
      `${inv.key}: ${inv.note}`,
      'reconcile canonical plan inventory with schema discovery', 'S');
  }
  addBl('P3', 'NOT_CHECKED', 'known-baseline', 'reports/SPEC_13B/TEST_RESULTS.md', 'tests/compare.test.ts',
    'known baseline test failure: compare domains (4 asserted vs 5 defined) - documented since SPEC 12A',
    'fix in a dedicated spec; intentionally not touched by this read-only audit', 'S');
  addBl('P3', 'LOW_CONFIDENCE_REVIEW', 'manifest-drift', 'reports/SPEC_12A/CHECKSUMS.txt', 'tests/spec12a-plan.test.ts',
    'known SPEC 12A manifest drift (SPEC 12B added a test timeout without manifest update)',
    'documented pre-existing drift; repair only with owner approval', 'S');

  // ---------- manifests re-verified after the run (prior artifacts untouched) ----------
  const manifestsAfter = {
    SPEC_12A: verifyManifest(path.join(ROOT, 'reports', 'SPEC_12A')),
    SPEC_12B: verifyManifest(path.join(ROOT, 'reports', 'SPEC_12B')),
    SPEC_13A: verifyManifest(path.join(ROOT, 'reports', 'SPEC_13A')),
    SPEC_13B: verifyManifest(path.join(ROOT, 'reports', 'SPEC_13B')),
    SPEC_13B_WRITE: verifyManifest(path.join(ROOT, 'reports', 'SPEC_13B_WRITE')),
  };
  const priorStillIntact =
    manifestsAfter.SPEC_12B.mismatches === 0 && manifestsAfter.SPEC_13A.mismatches === 0 &&
    manifestsAfter.SPEC_13B.mismatches === 0 && manifestsAfter.SPEC_13B_WRITE.mismatches === 0 &&
    knownDriftOk(manifestsAfter.SPEC_12A, ['tests/spec12a-plan.test.ts']);

  const byClass = {};
  for (const f of findings) byClass[f.classification] = (byClass[f.classification] || 0) + 1;
  for (const c of coverage) byClass[c.classification] = (byClass[c.classification] || 0) + 1;
  for (const p of provRows) byClass[p.classification] = (byClass[p.classification] || 0) + 1;

  let finalStatus = 'COMPLETE';
  if (!readOnly || !priorArtifactsIntact || !priorStillIntact) finalStatus = 'BLOCKED_ARTIFACT_OR_TEST_GATE';
  else if (!paginationComplete) finalStatus = 'PARTIAL';

  // classification-enum and final-status validation before any artifact is written
  const allClassified = [...findings, ...coverage, ...provRows, ...inventory, ...backlog, ...arrayChecks.map((a) => ({ classification: a.classification }))];
  for (const row of allClassified) {
    if (!CLASSIFICATIONS.includes(row.classification)) throw new Error(`invalid classification: ${row.classification}`);
  }
  if (!FINAL_STATUSES.includes(finalStatus)) throw new Error(`invalid final status: ${finalStatus}`);

  // ---------- write machine artifacts ----------
  fs.writeFileSync(path.join(OUT, 'RELATIONSHIP_FIELD_INVENTORY.csv'), toCsv(
    ['inventoryId', 'sourceType', 'field', 'key', 'kind', 'targetTypes', 'entryType', 'entryRef', 'inPlan', 'inSchema', 'discoverySources', 'classification', 'note'],
    inventory.map((r) => ({ ...r, discoverySources: r.discoverySources.join('; ') }))));

  fs.writeFileSync(path.join(OUT, 'INTEGRITY_FINDINGS.csv'), toCsv(
    ['findingId', 'classification', 'checkId', 'check', 'sourceType', 'sourceId', 'sourceName', 'field', 'targetId', 'targetTypeLive', 'detail'], findings));

  fs.writeFileSync(path.join(OUT, 'COVERAGE_MATRIX.csv'), toCsv(
    ['coverageId', 'sourceType', 'field', 'kind', 'targetTypes', 'inPlan', 'inSchema', 'recordsOfType', 'recordsWithField', 'edges', 'danglingRefs', 'wrongTypeRefs', 'consumers', 'classification', 'note'], coverage));

  fs.writeFileSync(path.join(OUT, 'PROVENANCE_AUDIT.csv'), toCsv(
    ['provenanceId', 'artifactSource', 'candidateId', 'sourceId', 'field', 'targetId', 'expectedState', 'liveOccurrences', 'evidenceLinked', 'classification', 'detail'], provRows));

  fs.writeFileSync(path.join(OUT, 'REMEDIATION_BACKLOG.csv'), toCsv(
    ['backlogId', 'priority', 'classification', 'area', 'sourceArtifact', 'sourceRef', 'summary', 'recommendedAction', 'effort', 'status'], backlog));

  const arrayCheckArtifact = {
    specId: 'SPEC_14',
    artifact: 'SPEC13B_WRITE_ARRAY_CHECK',
    generatedAt: new Date().toISOString(),
    mode: 'read-only reconciliation; drift is reported, never fixed',
    sourceArtifacts: ['reports/SPEC_13B_WRITE/EXECUTION_MANIFEST.json', 'reports/SPEC_13B_WRITE/POST_WRITE_VERIFICATION.json', 'reports/SPEC_13A/CANDIDATES.csv'],
    expectedModifiedArrays: 7,
    modifiedArrays: arrayChecks,
    arrayCountMatch: arrayChecks.length === 7,
    operations: { planned: man13.operationCount, presentExactlyOnce: seventeen.filter((s) => s.ok).length, detail: seventeen },
    excludedCandidates: { planned: man13.excludedCandidateIds.length, absent: excludedCheck.filter((e) => e.ok).length, detail: excludedCheck },
    drift: arrayChecks.filter((a) => a.drift !== 'none').map((a) => ({ sourceId: a.sourceId, field: a.field, drift: a.drift })),
    classification: arrayChecks.every((a) => a.classification === 'PASS') && seventeen.every((s) => s.ok) && excludedCheck.every((e) => e.ok) ? 'PASS' : 'CONFIRMED_DEFECT',
  };
  fs.writeFileSync(path.join(OUT, 'SPEC13B_WRITE_ARRAY_CHECK.json'), JSON.stringify(arrayCheckArtifact, null, 2) + '\n');

  const baseline = {
    specId: 'SPEC_14',
    artifact: 'LIVE_BASELINE',
    generatedAt: new Date().toISOString(),
    finalStatus,
    target: { project: PROJECT, dataset: DATASET, api: API },
    safety: { mode: 'read-only', contentMutations: 0, schemaChanges: 0, deploys: 0, committed: false, staticReadOnlyChecks: staticReadOnly, readOnly },
    repo,
    priorArtifactManifests: Object.fromEntries(Object.entries(manifestsAfter).map(([k, v]) => [k, { tracked: v.tracked, mismatches: v.mismatches, bad: v.bad, missing: v.missing }])),
    priorArtifactsIntact: priorStillIntact,
    pagination: { pageSize: PAGE_SIZE, allComplete: paginationComplete, note: 'per-type count(*) vs sum of pages, plus unique-id proof', byType: pagination },
    docTypeCounts,
    counts, total, handoff: { counts: HANDOFF_COUNTS, total: HANDOFF_TOTAL, edges: HANDOFF_EDGES, identity: HANDOFF_HASH },
    countMatch: JSON.stringify(counts) === JSON.stringify(HANDOFF_COUNTS) && total === HANDOFF_TOTAL,
    drafts,
    duplicate: { dupIds, dupSlugs },
    identity: { value: identityHash, handoff: HANDOFF_HASH, match: identityHash === HANDOFF_HASH },
    edges: { count: edgeCount, handoff: HANDOFF_EDGES, match: edgeCount === HANDOFF_EDGES, duplicateEdgeInstances, note: 'count = projection over canonical plan fields only (comparable to SPEC 13B handoff); no symmetry assumed for directional fields' },
    perFieldEdgesNote: 'per-field counts cover canonical plan edges plus discovered non-wiki reference fields, so the sum exceeds the plan edge count',
    perFieldEdges,
    fieldDiscovery: {
      canonicalPlanFields: planCount,
      schemaScanFields: schemaFields.length,
      inventoryRows: inventory.length,
      planOnlyFields: planOnly.map((r) => r.key),
      schemaOnlyDocumentFields: schemaOnlyDocFields.map((r) => r.key),
      differenceVsEarlierInventory28: inventory.length - 28,
    },
    classificationsByCount: byClass,
    countsByClass: { integrityFindings: findings.length, coverageRows: coverage.length, provenanceRows: provRows.length, backlogRows: backlog.length },
  };
  fs.writeFileSync(path.join(OUT, 'LIVE_BASELINE.json'), JSON.stringify(baseline, null, 2) + '\n');

  console.log(JSON.stringify({
    finalStatus,
    total, counts, drafts, dupIds, dupSlugs,
    identityMatch: identityHash === HANDOFF_HASH,
    edges: edgeCount, edgesMatch: edgeCount === HANDOFF_EDGES,
    paginationComplete,
    planFields: planCount, inventoryRows: inventory.length, planOnly: planOnly.length, schemaOnlyDoc: schemaOnlyDocFields.length,
    findings: byClass, provenanceNonPass: provNonPass.length,
    arraysPass: arrayCheckArtifact.classification,
    backlogRows: backlog.length,
    priorArtifactsIntact: priorStillIntact, readOnly,
  }, null, 2));
})().catch((e) => {
  // Read access / runtime failure: report BLOCKED_READ_ACCESS, never guess.
  try {
    fs.mkdirSync(OUT, { recursive: true });
    const existing = fs.existsSync(path.join(OUT, 'LIVE_BASELINE.json')) ? JSON.parse(fs.readFileSync(path.join(OUT, 'LIVE_BASELINE.json'), 'utf8')) : {};
    fs.writeFileSync(path.join(OUT, 'LIVE_BASELINE.json'), JSON.stringify({
      specId: 'SPEC_14', artifact: 'LIVE_BASELINE', generatedAt: new Date().toISOString(),
      safety: { mode: 'read-only', contentMutations: 0, schemaChanges: 0, deploys: 0 }, ...existing,
      finalStatus: 'BLOCKED_READ_ACCESS',
      error: String(e && e.message || e).slice(0, 500),
    }, null, 2) + '\n');
  } catch (e2) { /* nothing else to do */ }
  console.error('SPEC_14_AUDIT_FAILED: ' + String(e && e.message || e));
  process.exit(1);
});
