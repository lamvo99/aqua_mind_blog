/**
 * SPEC29 Batch A — controlled Production write.
 *
 * Modes:
 *   preflight  read-only: re-fetch the 9 live documents, check baseRev and content.
 *   execute    preflight gates + one grouped mutation batch + verification.
 *   verify     read-only: check live fields and public URLs.
 *
 * Authorization: reports/SPEC29/SPEC29_Batch_A_Final_Editorial_Approval.md must
 * contain the exact approval sentence. `execute` also requires --authorized.
 */
const fs = require('node:fs')
const path = require('node:path')
const crypto = require('node:crypto')
const https = require('node:https')

const ROOT = path.resolve(__dirname, '..')
const REPORTS = path.join(ROOT, 'reports', 'SPEC29')
const APPROVAL = path.join(REPORTS, 'SPEC29_Batch_A_Final_Editorial_Approval.md')
const PATCH_FILE = path.join(REPORTS, 'spec29-batch-a-proposed-patch.json')
const DIFF_FILE = path.join(REPORTS, 'spec29-batch-a-before-after-diff.csv')
const OUT = path.join(REPORTS, 'spec29-batch-a-write')
const APPROVAL_SENTENCE = 'APPROVE BATCH A PRODUCTION WRITE — apply exactly the 12 patches in `spec29-batch-a-proposed-patch.json`, using the recorded `baseRev` checks, keep all 9 Problem pages public, and verify the 9 live URLs.'

const MODE = process.argv[2] || 'preflight'
const AUTHORIZED = process.argv.includes('--authorized')
const PROJECT = 'zeohjejw'
const DATASET = 'production'
const API = 'v2026-05-25'
const QUERY_URL = `https://${PROJECT}.api.sanity.io/${API}/data/query/${DATASET}`
const MUTATE_URL = `https://${PROJECT}.api.sanity.io/${API}/data/mutate/${DATASET}`
const SITE = 'https://www.aquamind.life'

fs.mkdirSync(OUT, { recursive: true })

function envToken() {
  const text = fs.readFileSync(path.join(ROOT, '.env.local'), 'utf8')
  const m = /^\s*SANITY_API_TOKEN\s*=\s*"?([^"\r\n]+)"?/m.exec(text)
  if (!m) throw new Error('SANITY_API_TOKEN missing')
  return m[1].trim()
}
const TOKEN = envToken()
const redact = (s) => String(s).split(TOKEN).join('[REDACTED]')

function parseLine(line) {
  const out = []; let cur = ''; let q = false
  for (let i = 0; i < line.length; i++) {
    const ch = line[i]
    if (q) { if (ch === '"') { if (line[i + 1] === '"') { cur += '"'; i++ } else q = false } else cur += ch }
    else if (ch === '"') q = true
    else if (ch === ',') { out.push(cur); cur = '' }
    else cur += ch
  }
  out.push(cur); return out
}
function readCsv(file) {
  const lines = fs.readFileSync(file, 'utf8').trim().split(/\r?\n/)
  const header = parseLine(lines[0])
  return lines.slice(1).map((line) => Object.fromEntries(header.map((k, i) => [k, parseLine(line)[i]])))
}

function request(method, url, body) {
  return new Promise((resolve, reject) => {
    const u = new URL(url)
    const payload = body == null ? null : Buffer.from(JSON.stringify(body))
    const req = https.request({
      method, hostname: u.hostname, path: u.pathname + u.search,
      headers: Object.assign(
        { Authorization: 'Bearer ' + TOKEN, Accept: 'application/json' },
        payload ? { 'Content-Type': 'application/json', 'Content-Length': payload.length } : {},
      ),
      timeout: 90000,
    }, (res) => {
      const chunks = []
      res.on('data', (c) => chunks.push(Buffer.isBuffer(c) ? c : Buffer.from(c)))
      res.on('end', () => {
        const text = Buffer.concat(chunks).toString('utf8')
        let json = null
        try { json = JSON.parse(text) } catch {}
        resolve({ status: res.statusCode, headers: res.headers, json, text })
      })
    })
    req.on('timeout', () => req.destroy(new Error('request timeout')))
    req.on('error', (e) => reject(e))
    if (payload) req.write(payload)
    req.end()
  })
}
const apiQuery = async (query, params) => {
  const qs = new URLSearchParams({ query })
  if (params) qs.set('$' + Object.keys(params)[0], JSON.stringify(Object.values(params)[0]))
  const res = await request('GET', QUERY_URL + '?' + qs.toString(), null)
  if (res.status !== 200 || !res.json) throw new Error(`query failed HTTP ${res.status}: ${redact(res.text.slice(0, 300))}`)
  return res.json.result
}
const apiMutate = async (mutations) => {
  const res = await request('POST', MUTATE_URL, { mutations })
  return { status: res.status, json: res.json, text: res.text }
}
function publicGet(url) {
  return new Promise((resolve, reject) => {
    const u = new URL(url)
    const req = https.request({
      method: 'GET', hostname: u.hostname, path: u.pathname + u.search,
      headers: { 'User-Agent': 'AquaMind-BatchA-Verifier/1.0', Accept: 'text/html' },
      timeout: 60000,
    }, (res) => {
      const chunks = []
      res.on('data', (c) => chunks.push(Buffer.isBuffer(c) ? c : Buffer.from(c)))
      res.on('end', () => resolve({ status: res.statusCode, headers: res.headers, body: Buffer.concat(chunks).toString('utf8') }))
    })
    req.on('timeout', () => req.destroy(new Error('request timeout')))
    req.on('error', (e) => reject(e))
    req.end()
  })
}
const sha256 = (file) => crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex')
const textOf = (blocks) => (blocks || []).map((b) => (b.children || []).map((c) => c.text || '').join(''))
const now = () => new Date().toISOString()

async function main() {
// ---------------- inputs ----------------
const approvalText = fs.readFileSync(APPROVAL, 'utf8')
const approvalPresent = approvalText.includes(APPROVAL_SENTENCE)
const patchData = JSON.parse(fs.readFileSync(PATCH_FILE, 'utf8'))
const diffRows = readCsv(DIFF_FILE)
const patches = patchData.patches

const errors = []
const checks = []
const check = (id, name, ok, detail = '') => {
  checks.push({ id, name, pass: !!ok, detail: String(detail) })
  if (!ok) errors.push(`${id}: ${name}${detail ? ' — ' + detail : ''}`)
  return !!ok
}

check('A01', 'approval sentence present', approvalPresent)
check('A02', 'patch count is 12', patches.length === 12, String(patches.length))
check('A03', 'patch does not itself authorize production', patchData.production_write_authorized === false)
check('A04', 'patch approval gate remains PENDING', patchData.aquamind_editorial_approval === 'PENDING')
check('A05', '12 unique claim IDs', new Set(patches.map((p) => p.claim_id)).size === 12)
check('A06', '12 unique document/field pairs', new Set(patches.map((p) => `${p._id}.${p.field}`)).size === 12)

// Group 12 field patches into 9 document mutations (3 documents carry 2 fields).
const byId = new Map()
for (const p of patches) {
  if (!byId.has(p._id)) byId.set(p._id, { id: p._id, baseRev: p.baseRev, set: {}, fields: [] })
  const target = byId.get(p._id)
  if (target.baseRev !== p.baseRev) errors.push(`B01: conflicting baseRev for ${p._id}`)
  target.set[p.field] = p.set[p.field]
  target.fields.push(p.field)
}
const grouped = [...byId.values()]
check('B02', '9 document mutations', grouped.length === 9, String(grouped.length))
check('B03', 'grouped set covers exactly 12 fields', grouped.reduce((a, g) => a + g.fields.length, 0) === 12)

// ---------------- preflight ----------------
const ids = grouped.map((g) => g.id)
if (MODE !== 'verify') {
const liveDocs = await apiQuery(
  '*[_id in $ids && !(_id in path("drafts.**"))]{_id,_rev,_type,"slug":slug.current,title,whatToCheck,whatNotToDo,symptoms}',
  { ids },
)
const liveById = new Map((liveDocs || []).map((d) => [d._id, d]))
check('P01', 'all 9 documents returned from Production', liveById.size === 9, String(liveById.size))

const preflightRows = []
for (const g of grouped) {
  const live = liveById.get(g.id)
  if (!live) { errors.push(`P02: missing live document ${g.id}`); continue }
  check(`P03-${g.id}`, 'live _rev equals baseRev', live._rev === g.baseRev, `${live._rev} vs ${g.baseRev}`)
  check(`P04-${g.id}`, 'document is type problem', live._type === 'problem', live._type)
  check(`P05-${g.id}`, 'document has public slug', !!live.slug, String(live.slug))
  for (const field of g.fields) {
    const expectedOld = diffRows
      .filter((r) => r.sanity_document_id === g.id && r.field_path === field && r.change_type !== 'ADD')
      .sort((a, b) => Number(a.block_index) - Number(b.block_index))
      .map((r) => r.old_text)
    const liveText = textOf(live[field])
    check(`P06-${g.id}-${field}`, 'live field text matches immutable before-diff', JSON.stringify(liveText) === JSON.stringify(expectedOld),
      `live=${liveText.length} blocks diff=${expectedOld.length} blocks`)
    preflightRows.push({ document_id: g.id, field, live_rev: live._rev, base_rev: g.baseRev, old_blocks: liveText.length, matches: JSON.stringify(liveText) === JSON.stringify(expectedOld) })
  }
}

const preflight = {
  generatedAt: now(),
  mode: MODE,
  approvalFile: path.relative(ROOT, APPROVAL),
  approvalSha256: sha256(APPROVAL),
  patchSha256: sha256(PATCH_FILE),
  claims: patches.length,
  fieldUpdates: patches.reduce((a, p) => a + Object.keys(p.set).length, 0),
  documentMutations: grouped.length,
  documents: preflightRows,
  checks,
  errors,
}
fs.writeFileSync(path.join(OUT, 'preflight.json'), JSON.stringify(preflight, null, 2) + '\n')
console.log(JSON.stringify({ stage: 'preflight', claims: preflight.claims, fieldUpdates: preflight.fieldUpdates, documents: grouped.length, errors, checks: checks.length, pass: checks.every((c) => c.pass) }, null, 2))

if (errors.length || checks.some((c) => !c.pass)) {
  console.error('PREFLIGHT FAILED — no write performed.')
  process.exit(1)
}

if (MODE === 'preflight') process.exit(0)
}

// ---------------- execute ----------------
if (MODE === 'execute') {
  if (!AUTHORIZED) {
    console.error('EXECUTE BLOCKED — pass --authorized after explicit editorial approval.')
    process.exit(1)
  }
  const mutations = grouped.map((g) => ({
    patch: { id: g.id, ifRevisionID: g.baseRev, set: g.set },
  }))
  const startedAt = now()
  const res = await apiMutate(mutations)
  const result = {
    generatedAt: now(),
    mode: MODE,
    startedAt,
    approvalFile: path.relative(ROOT, APPROVAL),
    approvalSha256: sha256(APPROVAL),
    patchSha256: sha256(PATCH_FILE),
    request: { mutations: mutations.length, fieldUpdates: mutations.reduce((a, m) => a + Object.keys(m.patch.set).length, 0) },
    httpStatus: res.status,
    transactionId: res.json?.transactionId || null,
    results: res.json?.results || null,
    error: res.json?.error || null,
    rawText: res.json ? null : redact(res.text.slice(0, 1000)),
  }
  fs.writeFileSync(path.join(OUT, 'execute-response.json'), JSON.stringify(result, null, 2) + '\n')
  if (res.status !== 200) {
    console.error('WRITE FAILED — HTTP ' + res.status)
    console.error(JSON.stringify({ error: result.error, transactionId: result.transactionId }, null, 2))
    process.exit(1)
  }
  console.log(JSON.stringify({ stage: 'execute', httpStatus: res.status, transactionId: result.transactionId, mutations: result.request.mutations, fieldUpdates: result.request.fieldUpdates }, null, 2))
}

// ---------------- verify ----------------
const afterDocs = await apiQuery(
  '*[_id in $ids && !(_id in path("drafts.**"))]{_id,_rev,_type,"slug":slug.current,title,whatToCheck,whatNotToDo,symptoms}',
  { ids },
)
const afterById = new Map((afterDocs || []).map((d) => [d._id, d]))
const verifyChecks = []
const vcheck = (id, name, ok, detail = '') => {
  verifyChecks.push({ id, name, pass: !!ok, detail: String(detail) })
  if (!ok) errors.push(`${id}: ${name}${detail ? ' — ' + detail : ''}`)
}
vcheck('V01', 'all 9 documents still published', afterById.size === 9, String(afterById.size))

const liveRows = []
for (const g of grouped) {
  const live = afterById.get(g.id)
  if (!live) { errors.push(`V02: missing after-write document ${g.id}`); continue }
  vcheck(`V03-${g.id}`, 'document still type problem', live._type === 'problem')
  vcheck(`V04-${g.id}`, 'document still has public slug', !!live.slug)
  for (const field of g.fields) {
    const expected = textOf(g.set[field])
    const actual = textOf(live[field])
    const match = JSON.stringify(expected) === JSON.stringify(actual)
    vcheck(`V05-${g.id}-${field}`, 'live field equals approved replacement', match)
    liveRows.push({
      document_id: g.id,
      field,
      slug: live.slug,
      resulting_rev: live._rev,
      blocks: actual.length,
      equals_approved: match,
      text: actual,
    })
  }
}

const urlRows = []
for (const g of grouped) {
  const live = afterById.get(g.id)
  if (!live?.slug) continue
  const url = `${SITE}/problems/${live.slug}`
  try {
    const res = await publicGet(url)
    const publicOk = res.status === 200
    vcheck(`V06-${live.slug}`, 'public URL returns HTTP 200', publicOk, String(res.status))
    const firstNew = textOf(g.set[g.fields[0]])[0] || ''
    urlRows.push({
      document_id: g.id,
      slug: live.slug,
      url,
      http_status: res.status,
      cache: res.headers['x-vercel-cache'] || res.headers['cf-cache-status'] || '',
      contains_title: !!live.title && res.body.includes(live.title),
      contains_first_replacement_phrase: !!firstNew && res.body.includes(firstNew),
    })
  } catch (error) {
    vcheck(`V06-${live.slug}`, 'public URL reachable', false, error.message)
    urlRows.push({ document_id: g.id, slug: live.slug, url, http_status: null, error: redact(error.message) })
  }
}

const verify = {
  generatedAt: now(),
  mode: MODE,
  documents: liveRows,
  urls: urlRows,
  checks: verifyChecks,
  errors,
}
fs.writeFileSync(path.join(OUT, modeFile()), JSON.stringify(verify, null, 2) + '\n')
console.log(JSON.stringify({ stage: 'verify', documents: liveRows.length, urls: urlRows.length, urlFailures: urlRows.filter((u) => u.http_status !== 200).length, errors, pass: verifyChecks.every((c) => c.pass) }, null, 2))
if (errors.length || verifyChecks.some((c) => !c.pass)) process.exit(1)

function modeFile() {
  if (MODE === 'execute') return 'result.json'
  return 'verify.json'
}
}

main().catch((error) => {
  console.error('FATAL: ' + redact(error?.stack || error))
  process.exit(1)
})
