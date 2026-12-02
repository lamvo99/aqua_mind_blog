const fs = require('node:fs')
const path = require('node:path')
const https = require('node:https')

const ROOT = process.cwd()
const R = path.join(ROOT, 'reports', 'SPEC29')
const OUT = path.join(R, 'spec29-phase8-production-write')
const PROJECT = 'zeohjejw'
const DATASET = 'production'
const API = 'v2026-05-25'
const QUERY_URL = `https://${PROJECT}.api.sanity.io/${API}/data/query/${DATASET}`
const SITE = 'https://www.aquamind.life'

function env(name) {
  const text = fs.readFileSync(path.join(ROOT, '.env.local'), 'utf8')
  const m = new RegExp('^\\s*' + name + '\\s*=\\s*"([^"]+)"', 'm').exec(text) || new RegExp('^\\s*' + name + '\\s*=\\s*([^\\r\\n]+)', 'm').exec(text)
  return m ? m[1].trim() : null
}
const TOKEN = env('SANITY_API_TOKEN')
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
  const h = parseLine(lines[0])
  return lines.slice(1).map((l) => Object.fromEntries(h.map((k, i) => [k, parseLine(l)[i]])))
}
const textOf = (v) => Array.isArray(v) ? v.map((b) => (b.children || []).map((c) => c.text || '').join('')).join(' | ') : (v ?? '')
const norm = (s) => String(s || '').replace(/\s+/g, ' ').replace(/\s*\|\s*/g, ' ').trim()
function get(url) {
  return new Promise((resolve, reject) => {
    const u = new URL(url)
    const req = https.request({ method: 'GET', hostname: u.hostname, path: u.pathname + u.search, headers: { Authorization: 'Bearer ' + TOKEN, Accept: 'application/json' }, timeout: 90000 }, (res) => {
      const chunks = []
      res.on('data', (c) => chunks.push(c))
      res.on('end', () => resolve({ status: res.statusCode, body: Buffer.concat(chunks).toString('utf8') }))
    })
    req.on('timeout', () => req.destroy(new Error('timeout')))
    req.on('error', reject); req.end()
  })
}
function publicGet(url) {
  return new Promise((resolve, reject) => {
    const u = new URL(url)
    const req = https.request({ method: 'GET', hostname: u.hostname, path: u.pathname + u.search, headers: { 'User-Agent': 'AquaMind-Phase8-Verifier/1.0', Accept: 'text/html', 'Cache-Control': 'no-cache' }, timeout: 60000 }, (res) => {
      const chunks = []
      res.on('data', (c) => chunks.push(c))
      res.on('end', () => resolve({ status: res.statusCode, headers: res.headers, body: Buffer.concat(chunks).toString('utf8') }))
    })
    req.on('timeout', () => req.destroy(new Error('timeout')))
    req.on('error', reject); req.end()
  })
}

async function main() {
  const plan = JSON.parse(fs.readFileSync(path.join(OUT, 'plan.json'), 'utf8'))
  const result = JSON.parse(fs.readFileSync(path.join(OUT, 'result.json'), 'utf8'))
  const assessment = readCsv(path.join(R, 'spec29-phase8-production-impact-assessment.csv'))
  const before = JSON.parse(fs.readFileSync(path.join(ROOT, 'tmp', 'live-problems.json'), 'utf8'))
  const batchA = JSON.parse(fs.readFileSync(path.join(R, 'spec29-batch-a-proposed-patch.json'), 'utf8'))
  const errors = []
  const checks = []
  const check = (id, name, ok, detail = '') => {
    checks.push({ id, name, pass: !!ok, detail: String(detail) })
    if (!ok) errors.push(`${id}: ${name}${detail ? ' — ' + detail : ''}`)
  }

  const ids = before.documents.map((d) => d._id)
  const query = '*[_id in $ids && !(_id in path("drafts.**"))]'
  const url = `${QUERY_URL}?query=${encodeURIComponent(query)}&$ids=${encodeURIComponent(JSON.stringify(ids))}`
  const q = await get(url)
  if (q.status !== 200) { console.error('query failed', q.status, q.body.slice(0, 200)); process.exit(1) }
  const after = JSON.parse(q.body).result
  const afterById = new Map(after.map((d) => [d._id, d]))
  const beforeBySlug = new Map(before.documents.map((d) => [d.slug, d]))
  const slugOf = (d) => typeof d.slug === 'string' ? d.slug : d.slug?.current

  check('A01', '15 production documents returned', after.length === 15, String(after.length))
  const targetFields = new Set(plan.rows.map((r) => `${r.document_id}.${r.field}`))

  // Target fields match proposed text.
  let targetFails = 0
  for (const r of plan.rows) {
    const d = afterById.get(r.document_id)
    if (!d) { targetFails++; errors.push(`missing ${r.document_id}`); continue }
    if (norm(textOf(d[r.field])) !== norm(r.proposed_final_text)) { targetFails++; errors.push(`target mismatch ${r.claim_id}.${r.field}`) }
  }
  check('A02', 'all 23 target fields equal approved text', targetFails === 0, String(targetFails))

  // No other selected field changed in the 14 mutated docs.
  let unexpected = 0
  for (const d of after) {
    const b = beforeBySlug.get(slugOf(d))
    if (!b) { unexpected++; errors.push(`no before snapshot for ${slugOf(d)}`); continue }
    for (const field of ['title', 'category', 'waterType', 'symptoms', 'causes', 'whatToCheck', 'whatNotToDo', 'publishedAt']) {
      if (targetFields.has(`${d._id}.${field}`)) continue
      if (norm(textOf(b[field])) !== norm(textOf(d[field]))) { unexpected++; errors.push(`unexpected change ${slugOf(d)}.${field}`) }
    }
  }
  check('A03', 'no other selected field changed in mutated docs', unexpected === 0, String(unexpected))

  // Batch A 12 fields still match.
  let batchAMatches = 0
  for (const p of batchA.patches) {
    const d = afterById.get(p._id)
    if (d && norm(textOf(d[p.field])) === norm(textOf(p.set[p.field]))) batchAMatches++
    else errors.push(`Batch A mismatch ${p.claim_id}.${p.field}`)
  }
  check('A04', 'Batch A 12 fields still match verified values', batchAMatches === 12, `${batchAMatches}/12`)

  // Excluded groups unchanged vs assessment/snapshot.
  const excluded = assessment.filter((r) => r.impact_classification !== 'PRODUCTION_UPDATE_REQUIRED')
  let excludedFails = 0
  for (const r of excluded) {
    const d = after.find((x) => slugOf(x) === r.record_slug)
    if (!d) { excludedFails++; continue }
    if (norm(textOf(d[r.sanity_field_path])) !== norm(r.current_production_value)) { excludedFails++; errors.push(`excluded changed ${r.claim_id}`) }
  }
  check('A05', 'all 31 excluded editorial fields unchanged', excludedFails === 0, `${excluded.length - excludedFails}/${excluded.length}`)

  // Specialist fields unchanged vs snapshot.
  const specialistIds = readCsv(path.join(R, 'spec29-master-adjudication-register.csv')).filter((r) => r.specialist_route === 'SPECIALIST').map((r) => r.claim_id)
  const specialistSnapshots = before.documents
  let specialistFails = 0
  for (const id of specialistIds) {
    const [, slug, field] = id.split(':')
    const b = beforeBySlug.get(slug)
    const d = after.find((x) => slugOf(x) === slug)
    if (!b || !d) { specialistFails++; continue }
    const mapped = field === 'identity' ? 'title' : field
    if (norm(textOf(b[mapped])) !== norm(textOf(d[mapped]))) { specialistFails++; errors.push(`specialist field changed ${id}`) }
  }
  check('A06', '44 specialist claim fields unchanged', specialistFails === 0, String(specialistFails))

  // URL verification after revalidation.
  const urlRows = []
  for (const r of plan.rows) {
    const d = afterById.get(r.document_id)
    const slug = d ? slugOf(d) : null
    if (!slug || urlRows.some((u) => u.slug === slug)) continue
    const res = await publicGet(`${SITE}/problems/${slug}`)
    const needle = r.proposed_final_text.slice(0, 60)
    urlRows.push({ slug, status: res.status, cache: res.headers['x-vercel-cache'] || '', contains_updated_text: res.body.includes(needle) })
  }
  check('A07', 'all affected URLs return HTTP 200', urlRows.every((u) => u.status === 200), String(urlRows.filter((u) => u.status !== 200).length))
  check('A08', 'all affected URLs show updated text', urlRows.every((u) => u.contains_updated_text), String(urlRows.filter((u) => !u.contains_updated_text).length))

  const audit = {
    generatedAt: new Date().toISOString(),
    transactionId: result.response.transactionId,
    targetFields: plan.rows.length,
    targetFieldFailures: targetFails,
    unexpectedChanges: unexpected,
    batchAMatched: batchAMatches,
    excludedEditorialFields: excluded.length,
    excludedFails,
    specialistFields: specialistIds.length,
    specialistFails,
    urls: urlRows,
    checks,
    errors,
    pass: errors.length === 0,
  }
  fs.writeFileSync(path.join(OUT, 'post-write-audit.json'), JSON.stringify(audit, null, 2) + '\n')
  console.log(JSON.stringify({ pass: audit.pass, targetFields: audit.targetFields, targetFieldFailures: targetFails, unexpectedChanges: unexpected, batchAMatched: batchAMatches, excludedFails, specialistFails, urlFailures: urlRows.filter((u) => u.status !== 200 || !u.contains_updated_text).length, errors }, null, 2))
  if (!audit.pass) process.exitCode = 1
}
main().catch((e) => { console.error(e.stack || e); process.exit(1) })
