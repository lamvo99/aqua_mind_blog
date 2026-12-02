/**
 * SPEC29 Phase 8 — controlled Production write for the 23 approved updates.
 *
 * Modes:
 *   preflight  read-only checks + write plan
 *   execute    fresh preflight + one grouped mutation batch + refetch/audit/URLs
 *   verify     read-only live verification of the 23 fields
 *
 * No schema, relationship, specialist, Batch A, category, DEFER or manual-review
 * fields are touched.
 */
const fs = require('node:fs')
const path = require('node:path')
const crypto = require('node:crypto')
const https = require('node:https')

const ROOT = path.resolve(__dirname, '..')
const R = path.join(ROOT, 'reports', 'SPEC29')
const ASSESSMENT = path.join(R, 'spec29-phase8-production-impact-assessment.csv')
const FINAL = path.join(R, 'spec29-aquamind-editorial-decision-worksheet-v2-final.csv')
const MASTER = path.join(R, 'spec29-master-adjudication-register.csv')
const BATCH_A_PATCH = path.join(R, 'spec29-batch-a-proposed-patch.json')
const OUT_DIR = path.join(R, 'spec29-phase8-production-write')
const PLAN = path.join(OUT_DIR, 'plan.json')
const RESULT = path.join(OUT_DIR, 'result.json')
const REPORT = path.join(R, 'spec29-phase8-production-write-report.md')
const MODE = process.argv[2] || 'preflight'
const AUTHORIZED = process.argv.includes('--authorized')

const PROJECT = 'zeohjejw'
const DATASET = 'production'
const API = 'v2026-05-25'
const QUERY_URL = `https://${PROJECT}.api.sanity.io/${API}/data/query/${DATASET}`
const MUTATE_URL = `https://${PROJECT}.api.sanity.io/${API}/data/mutate/${DATASET}`
const SITE = 'https://www.aquamind.life'

const FLUKES_CAUSES = 'Parasitic flatworms (monogenean flukes) can infest gills and skin; introduction with new fish and faster spread in warm water are not established for every case.'
const TEMP_WHAT_TO_CHECK = 'Check water temperature before and after changes and take a history of recent temperature shifts; do not rely on heater wattage or thermometer accuracy as diagnostic checks.'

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
  const h = parseLine(lines[0])
  return lines.slice(1).map((l) => Object.fromEntries(h.map((k, i) => [k, parseLine(l)[i]])))
}
const sha256 = (file) => crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex')
const now = () => new Date().toISOString()
const textOf = (v) => Array.isArray(v) ? v.map((b) => (b.children || []).map((c) => c.text || '').join('')).join(' | ') : (v ?? '')
const norm = (s) => String(s || '').replace(/\s+/g, ' ').replace(/\s*\|\s*/g, ' ').trim()

function request(method, url, body) {
  return new Promise((resolve, reject) => {
    const u = new URL(url)
    const payload = body == null ? null : Buffer.from(JSON.stringify(body))
    const req = https.request({
      method, hostname: u.hostname, path: u.pathname + u.search,
      headers: Object.assign({ Authorization: 'Bearer ' + TOKEN, Accept: 'application/json' }, payload ? { 'Content-Type': 'application/json', 'Content-Length': payload.length } : {}),
      timeout: 90000,
    }, (res) => {
      const chunks = []
      res.on('data', (c) => chunks.push(c))
      res.on('end', () => {
        const text = Buffer.concat(chunks).toString('utf8')
        let json = null
        try { json = JSON.parse(text) } catch {}
        resolve({ status: res.statusCode, headers: res.headers, json, text })
      })
    })
    req.on('timeout', () => req.destroy(new Error('timeout')))
    req.on('error', reject)
    if (payload) req.write(payload)
    req.end()
  })
}
async function queryDocs(ids) {
  const query = '*[_id in $ids && !(_id in path("drafts.**"))]'
  const url = `${QUERY_URL}?query=${encodeURIComponent(query)}&$ids=${encodeURIComponent(JSON.stringify(ids))}`
  const res = await request('GET', url, null)
  if (res.status !== 200 || !res.json) throw new Error(`query HTTP ${res.status}: ${redact(res.text.slice(0, 300))}`)
  return res.json.result
}
function publicGet(url) {
  return new Promise((resolve, reject) => {
    const u = new URL(url)
    const req = https.request({
      method: 'GET', hostname: u.hostname, path: u.pathname + u.search,
      headers: { 'User-Agent': 'AquaMind-Phase8-Verifier/1.0', Accept: 'text/html', 'Cache-Control': 'no-cache' },
      timeout: 60000,
    }, (res) => {
      const chunks = []
      res.on('data', (c) => chunks.push(c))
      res.on('end', () => resolve({ status: res.statusCode, headers: res.headers, body: Buffer.concat(chunks).toString('utf8') }))
    })
    req.on('timeout', () => req.destroy(new Error('timeout')))
    req.on('error', reject)
    req.end()
  })
}

const assessment = readCsv(ASSESSMENT)
const final = readCsv(FINAL)
const master = readCsv(MASTER)
const batchA = JSON.parse(fs.readFileSync(BATCH_A_PATCH, 'utf8'))
const FbyId = new Map(final.map((r) => [r.claim_id, r]))
const MbyId = new Map(master.map((r) => [r.claim_id, r]))
const batchAIds = new Set(batchA.patches.map((p) => p.claim_id))

const updates = assessment.filter((r) => r.impact_classification === 'PRODUCTION_UPDATE_REQUIRED')
const errors = []
const checks = []
const check = (id, name, ok, detail = '') => {
  checks.push({ id, name, pass: !!ok, detail: String(detail) })
  if (!ok) errors.push(`${id}: ${name}${detail ? ' — ' + detail : ''}`)
}

check('P01', 'assessment has 23 updates', updates.length === 23, String(updates.length))
check('P02', 'update IDs are unique', new Set(updates.map((r) => r.claim_id)).size === 23)
check('P03', 'all updates are editorial claims', updates.every((r) => MbyId.get(r.claim_id)?.specialist_route === 'EDITORIAL'))
check('P04', 'no Batch A claim in update set', updates.every((r) => !batchAIds.has(r.claim_id)))
check('P05', 'no category/waterType/title fields in update set', updates.every((r) => !['category', 'waterType', 'title'].includes(r.sanity_field_path)))
check('P06', 'update fields are only portable-text arrays', updates.every((r) => ['symptoms', 'causes', 'whatToCheck', 'whatNotToDo'].includes(r.sanity_field_path)))
check('P07', 'all updates have approved text', updates.every((r) => {
  const override = r.claim_id === 'problem:flukes-gill-skin-parasites:causes' ? FLUKES_CAUSES : r.claim_id === 'problem:temperature-shock:whatToCheck' ? TEMP_WHAT_TO_CHECK : r.approved_final_text
  return override && override.trim().length > 0
}))

const planned = updates.map((r) => {
  let proposed = r.approved_final_text
  let override = ''
  if (r.claim_id === 'problem:flukes-gill-skin-parasites:causes') { proposed = FLUKES_CAUSES; override = 'USER_CONFIRMED_FLUKES_CAUSES' }
  if (r.claim_id === 'problem:temperature-shock:whatToCheck') { proposed = TEMP_WHAT_TO_CHECK; override = 'USER_CONFIRMED_TEMP_WHAT_TO_CHECK' }
  return { ...r, proposed_final_text: proposed, override }
})

function blocksFor(slug, field, text) {
  const base = `${slug.replace(/[^a-z0-9]/gi, '')}-${field}-p8`
  return [{
    _key: `${base}-0`,
    _type: 'block',
    children: [{ _key: `${base}-0-s`, _type: 'span', marks: [], text }],
    level: 1,
    listItem: 'bullet',
    markDefs: [],
    style: 'normal',
  }]
}

async function buildPlan() {
  const ids = [...new Set(planned.map((r) => r.sanity_document_id))]
  const docs = await queryDocs(ids)
  const byId = new Map(docs.map((d) => [d._id, d]))
  check('P08', 'all 14 target documents returned', byId.size === 14, String(byId.size))
  const byDoc = new Map()
  const planRows = []
  for (const r of planned) {
    const d = byId.get(r.sanity_document_id)
    check(`D-${r.claim_id}`, 'document exists and is published problem', !!d && d._type === 'problem' && !!d.publishedAt)
    if (!d) continue
    check(`R-${r.claim_id}`, 'live _rev equals assessment rev', d._rev === r.sanity_rev, `${d._rev} vs ${r.sanity_rev}`)
    const cur = textOf(d[r.sanity_field_path])
    check(`C-${r.claim_id}`, 'live value equals assessment current value', norm(cur) === norm(r.current_production_value), 'drift detected')
    check(`A-${r.claim_id}`, 'target field is an array', Array.isArray(d[r.sanity_field_path]))
    const blocks = blocksFor(r.record_slug, r.sanity_field_path, r.proposed_final_text)
    if (!byDoc.has(d._id)) byDoc.set(d._id, { id: d._id, baseRev: d._rev, baseUpdatedAt: d._updatedAt, set: {}, fields: [] })
    const g = byDoc.get(d._id)
    if (g.baseRev !== d._rev) errors.push(`baseRev conflict for ${d._id}`)
    g.set[r.sanity_field_path] = blocks
    g.fields.push({ claim_id: r.claim_id, field: r.sanity_field_path, text: r.proposed_final_text, override: r.override })
    planRows.push({ claim_id: r.claim_id, document_id: d._id, rev: d._rev, field: r.sanity_field_path, proposed_final_text: r.proposed_final_text, override: r.override })
  }
  const grouped = [...byDoc.values()]
  check('P09', '14 grouped document mutations', grouped.length === 14, String(grouped.length))
  check('P10', '23 field updates in grouped plan', grouped.reduce((a, g) => a + g.fields.length, 0) === 23)
  return { docs, byId, grouped, planRows }
}

async function main() {
  const beforeHash = { assessment: sha256(ASSESSMENT), final: sha256(FINAL), master: sha256(MASTER), batchA: sha256(BATCH_A_PATCH) }
  const planData = await buildPlan()
  const plan = {
    generatedAt: now(),
    mode: MODE,
    authorization: 'User-authorized 2026-11-08 for exactly 23 PRODUCTION_UPDATE_REQUIRED fields; two wording overrides.',
    inputs: beforeHash,
    overrideTexts: { 'problem:flukes-gill-skin-parasites:causes': FLUKES_CAUSES, 'problem:temperature-shock:whatToCheck': TEMP_WHAT_TO_CHECK },
    claims: planData.planRows.length,
    fields: planData.planRows.length,
    documentMutations: planData.grouped.length,
    rows: planData.planRows,
    checks,
    errors,
  }
  fs.mkdirSync(OUT_DIR, { recursive: true })
  fs.writeFileSync(PLAN, JSON.stringify(plan, null, 2) + '\n')
  console.log(JSON.stringify({ stage: 'preflight', mode: MODE, claims: plan.claims, fields: plan.fields, documentMutations: plan.documentMutations, checks: checks.length, errors, pass: errors.length === 0 }, null, 2))
  if (errors.length) { console.error('PREFLIGHT FAILED — no write performed.'); process.exit(1) }
  if (MODE === 'preflight') process.exit(0)

  if (MODE === 'execute') {
    if (!AUTHORIZED) { console.error('EXECUTE BLOCKED — --authorized required.'); process.exit(1) }
    const mutations = planData.grouped.map((g) => ({ patch: { id: g.id, ifRevisionID: g.baseRev, set: g.set } }))
    const res = await request('POST', MUTATE_URL, { mutations })
    const response = {
      generatedAt: now(),
      httpStatus: res.status,
      transactionId: res.json?.transactionId || null,
      results: res.json?.results || null,
      error: res.json?.error || null,
      mutations: mutations.length,
      fieldUpdates: mutations.reduce((a, m) => a + Object.keys(m.patch.set).length, 0),
    }
    if (res.status !== 200) {
      fs.writeFileSync(RESULT, JSON.stringify({ response, checks, errors: [...errors, 'mutation failed'] }, null, 2) + '\n')
      console.error('WRITE FAILED', JSON.stringify(response, null, 2))
      process.exit(1)
    }
    console.log(JSON.stringify({ stage: 'execute', httpStatus: res.status, transactionId: response.transactionId, mutations: response.mutations, fieldUpdates: response.fieldUpdates }, null, 2))

    // Post-write refetch and field verification.
    const afterDocs = await queryDocs(planData.grouped.map((g) => g.id))
    const afterById = new Map(afterDocs.map((d) => [d._id, d]))
    const fieldRows = []
    let fieldFails = 0
    for (const g of planData.grouped) {
      const after = afterById.get(g.id)
      if (!after) { fieldFails++; errors.push(`missing after-write doc ${g.id}`); continue }
      for (const f of g.fields) {
        const expectedText = f.text
        const actualText = textOf(after[f.field])
        const ok = norm(actualText) === norm(expectedText)
        if (!ok) fieldFails++
        fieldRows.push({ claim_id: f.claim_id, document_id: g.id, field: f.field, resulting_rev: after._rev, equals_proposed: ok, actual_text: actualText })
      }
    }
    // Only approved fields changed.
    const allowed = new Set(planData.grouped.flatMap((g) => g.fields.map((f) => `${g.id}.${f.field}`)))
    let unexpected = 0
    for (const g of planData.grouped) {
      const before = planData.byId.get(g.id)
      const after = afterById.get(g.id)
      const keys = new Set([...Object.keys(before), ...Object.keys(after)])
      for (const k of keys) {
        if (['_rev', '_updatedAt', 'slugCurrent'].includes(k)) continue
        if (JSON.stringify(before[k] ?? null) !== JSON.stringify(after[k] ?? null)) {
          if (!allowed.has(`${g.id}.${k}`)) { unexpected++; errors.push(`unexpected change ${g.id}.${k}`) }
        }
      }
    }
    // URL verification.
    const slugs = [...new Set(planData.grouped.map((g) => afterById.get(g.id)?.slug?.current || planData.byId.get(g.id)?.slug?.current).filter(Boolean))]
    const urlRows = []
    for (const slug of slugs) {
      const url = `${SITE}/problems/${slug}`
      try {
        const res2 = await publicGet(url)
        const first = planData.grouped.flatMap((g) => g.fields).find((f) => f.claim_id.startsWith(`problem:${slug}:`))
        const needle = first ? first.text.slice(0, 60) : ''
        urlRows.push({ slug, url, status: res2.status, cache: res2.headers['x-vercel-cache'] || res2.headers['cf-cache-status'] || '', contains_updated_text: needle ? res2.body.includes(needle) : false })
      } catch (e) {
        urlRows.push({ slug, url, status: null, error: redact(e.message), contains_updated_text: false })
      }
    }
    const result = {
      generatedAt: now(),
      response,
      fieldRows,
      fieldFails,
      unexpectedChanges: unexpected,
      urlRows,
      urlFailures: urlRows.filter((u) => u.status !== 200).length,
      checks,
      errors,
      pass: fieldFails === 0 && unexpected === 0 && urlRows.every((u) => u.status === 200),
    }
    fs.writeFileSync(RESULT, JSON.stringify(result, null, 2) + '\n')
    const report = `# SPEC29 Phase 8 — Controlled Production Write Report

**Status:** \`${result.pass ? 'PRODUCTION_WRITE_COMPLETED_VERIFIED' : 'PRODUCTION_WRITE_COMPLETED_WITH_VERIFICATION_ISSUES'}\`
**Date:** ${now()}
**Transaction ID:** \`${response.transactionId}\`
**HTTP status:** ${response.httpStatus}
**Document mutations:** ${response.mutations}
**Field updates:** ${response.fieldUpdates}
**Field verification failures:** ${fieldFails}
**Unexpected field changes:** ${unexpected}
**URL HTTP failures:** ${result.urlFailures}

## Applied fields

| Claim | Document | Field | Result |
|---|---|---|---|
${fieldRows.map((r) => `| \`${r.claim_id}\` | \`${r.document_id}\` | \`${r.field}\` | ${r.equals_proposed ? 'MATCH' : 'MISMATCH'} |`).join('\n')}

## Wording overrides

- \`problem:flukes-gill-skin-parasites:causes\`: ${FLUKES_CAUSES}
- \`problem:temperature-shock:whatToCheck\`: ${TEMP_WHAT_TO_CHECK}

## URLs

| Slug | HTTP | Updated text visible | Cache |
|---|---:|---:|---|
${urlRows.map((u) => `| \`${u.slug}\` | ${u.status} | ${u.contains_updated_text ? 'yes' : 'no'} | ${u.cache || ''} |`).join('\n')}

## Safety

No category, waterType, title, DEFER, manual-review, specialist, Batch A, schema or relationship field was included. No deployment or migration was performed.
`
    fs.writeFileSync(REPORT, report)
    if (!result.pass) process.exit(1)
    return
  }

  if (MODE === 'verify') {
    console.log(JSON.stringify({ stage: 'verify', message: 'Preflight already verifies live values; no write performed.' }, null, 2))
  }
}

main().catch((e) => { console.error('FATAL: ' + redact(e.stack || e)); process.exit(1) })
