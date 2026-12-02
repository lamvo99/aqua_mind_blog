/**
 * SPEC29 Batch A — post-write audit (read-only).
 * Compares live Production documents against the pre-write export and confirms
 * that only the 12 approved fields changed.
 */
const fs = require('node:fs')
const path = require('node:path')
const https = require('node:https')

const ROOT = path.resolve(__dirname, '..')
const REPORTS = path.join(ROOT, 'reports', 'SPEC29')
const OUT = path.join(REPORTS, 'spec29-batch-a-write')
const EXPORT = path.join(ROOT, 'reports', 'SPEC28_DATABASE_TRANSFORMATION', 'production-readonly-export.json')
const PATCH = path.join(REPORTS, 'spec29-batch-a-proposed-patch.json')

function env(name) {
  const text = fs.readFileSync(path.join(ROOT, '.env.local'), 'utf8')
  const m = new RegExp('^\\s*' + name + '\\s*=\\s*"([^"]+)"', 'm').exec(text) || new RegExp('^\\s*' + name + '\\s*=\\s*([^\\r\\n]+)', 'm').exec(text)
  return m ? m[1].trim() : null
}
const TOKEN = env('SANITY_API_TOKEN')
const PROJECT = 'zeohjejw'
const DATASET = 'production'
const API = 'v2026-05-25'

function request(url) {
  return new Promise((resolve, reject) => {
    const u = new URL(url)
    const req = https.request({ method: 'GET', hostname: u.hostname, path: u.pathname + u.search, headers: { Authorization: 'Bearer ' + TOKEN, Accept: 'application/json' } }, (res) => {
      const chunks = []
      res.on('data', (c) => chunks.push(c))
      res.on('end', () => {
        const text = Buffer.concat(chunks).toString('utf8')
        let json = null
        try { json = JSON.parse(text) } catch {}
        resolve({ status: res.statusCode, json, text })
      })
    })
    req.on('error', reject); req.end()
  })
}
const textOf = (blocks) => (blocks || []).map((b) => (b.children || []).map((c) => c.text || '').join(''))

async function main() {
  const patchData = JSON.parse(fs.readFileSync(PATCH, 'utf8'))
  const patches = patchData.patches
  const ids = [...new Set(patches.map((p) => p._id))]
  const expectedFields = new Map()
  for (const p of patches) {
    if (!expectedFields.has(p._id)) expectedFields.set(p._id, new Set())
    expectedFields.get(p._id).add(p.field)
  }
  const query = '*[_id in $ids && !(_id in path("drafts.**"))]'
  const url = `https://${PROJECT}.api.sanity.io/${API}/data/query/${DATASET}?query=${encodeURIComponent(query)}&$ids=${encodeURIComponent(JSON.stringify(ids))}`
  const res = await request(url)
  if (res.status !== 200 || !res.json) throw new Error(`query HTTP ${res.status}`)
  const live = res.json.result
  const liveById = new Map(live.map((d) => [d._id, d]))
  const exportData = JSON.parse(fs.readFileSync(EXPORT, 'utf8'))
  const exportById = new Map(exportData.documents.map((d) => [d._id, d]))

  const rows = []
  const errors = []
  for (const id of ids) {
    const before = exportById.get(id)
    const after = liveById.get(id)
    if (!after) { errors.push(`missing live document ${id}`); continue }
    const fields = expectedFields.get(id)
    const changed = []
    const keys = new Set([...Object.keys(before || {}), ...Object.keys(after)])
    for (const key of keys) {
      if (key === '_rev' || key === '_updatedAt' || key === 'slugCurrent') continue
      const a = JSON.stringify(before?.[key] ?? null)
      const b = JSON.stringify(after[key] ?? null)
      if (a !== b) changed.push(key)
    }
    const unexpected = changed.filter((k) => !fields.has(k))
    if (unexpected.length) errors.push(`${id}: unexpected changed fields ${unexpected.join(',')}`)
    for (const field of fields) {
      const expected = textOf(patches.filter((p) => p._id === id && p.field === field)[0].set[field])
      const actual = textOf(after[field])
      if (JSON.stringify(expected) !== JSON.stringify(actual)) errors.push(`${id}.${field}: live value differs from approved patch`)
    }
    if (after._type !== 'problem') errors.push(`${id}: type is ${after._type}`)
    if (!after.slug?.current) errors.push(`${id}: missing slug`)
    if (!after.publishedAt) errors.push(`${id}: missing publishedAt (not public)`)
    rows.push({
      document_id: id,
      slug: after.slug?.current,
      type: after._type,
      published_at: after.publishedAt,
      previous_rev: before?._rev || null,
      resulting_rev: after._rev,
      changed_fields: changed.sort(),
      approved_fields: [...fields].sort(),
      only_approved_fields_changed: unexpected.length === 0,
    })
  }

  const audit = {
    generatedAt: new Date().toISOString(),
    dataset: DATASET,
    documents: rows.length,
    fieldUpdates: patches.reduce((a, p) => a + Object.keys(p.set).length, 0),
    errors,
    rows,
  }
  fs.writeFileSync(path.join(OUT, 'post-write-audit.json'), JSON.stringify(audit, null, 2) + '\n')
  console.log(JSON.stringify(audit, null, 2))
  if (errors.length) process.exitCode = 1
}
main().catch((e) => { console.error(e.message); process.exit(1) })
