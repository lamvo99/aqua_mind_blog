/**
 * SPEC29 Batch A — dry-run verifier (read-only).
 *
 * Applies the proposed patch in memory to the Sanity read-only export and
 * asserts that only the 12 approved field paths change. It never contacts Sanity.
 */
const fs = require('node:fs')
const path = require('node:path')

const ROOT = path.resolve(__dirname, '..')
const REPORTS = path.join(ROOT, 'reports', 'SPEC29')
const EXPORT = path.join(ROOT, 'reports', 'SPEC28_DATABASE_TRANSFORMATION', 'production-readonly-export.json')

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

const proposal = readCsv(path.join(REPORTS, 'SPEC29_Phase8A_BatchA_Adjudication_Proposal.csv'))
const exportData = JSON.parse(fs.readFileSync(EXPORT, 'utf8'))
const patchData = JSON.parse(fs.readFileSync(path.join(REPORTS, 'spec29-batch-a-proposed-patch.json'), 'utf8'))
const diffRows = readCsv(path.join(REPORTS, 'spec29-batch-a-before-after-diff.csv'))

const errors = []
const docs = exportData.documents
const byId = new Map(docs.map((d) => [d._id, d]))
const bySlug = new Map(docs.filter((d) => d._type === 'problem').map((d) => [d.slug?.current, d]))

if (proposal.length !== 12) errors.push(`proposal rows: expected 12, got ${proposal.length}`)
if (patchData.patches.length !== 12) errors.push(`patches: expected 12, got ${patchData.patches.length}`)
if (patchData.production_write_authorized !== false) errors.push('patch must not authorize production writes')
if (patchData.aquamind_editorial_approval !== 'PENDING') errors.push('patch approval must remain PENDING')

const patchByKey = new Map(patchData.patches.map((p) => [`${p._id}.${p.field}`, p]))
const touchedFields = new Set()
const changedDocs = new Set()

for (const claim of proposal) {
  const doc = bySlug.get(claim.record_slug)
  if (!doc) { errors.push(`${claim.claim_id}: document not found`); continue }
  const patch = patchByKey.get(`${doc._id}.${claim.claim_key}`)
  if (!patch) { errors.push(`${claim.claim_id}: no patch for ${doc._id}.${claim.claim_key}`); continue }
  if (patch.claim_id !== claim.claim_id) errors.push(`${claim.claim_id}: patch claim mismatch`)
  if (patch.baseRev !== doc._rev) errors.push(`${claim.claim_id}: baseRev mismatch`)
  if (patch.field !== claim.claim_key) errors.push(`${claim.claim_id}: field mismatch`)
  if (!Array.isArray(patch.set[claim.claim_key])) errors.push(`${claim.claim_id}: patch set is not an array`)
  if (!doc.title) errors.push(`${claim.claim_id}: document lost required title`)
  if (!doc.slug?.current) errors.push(`${claim.claim_id}: document lost required slug`)
  if (!doc.category) errors.push(`${claim.claim_id}: document lost required category`)
  touchedFields.add(`${doc._id}.${claim.claim_key}`)
  changedDocs.add(doc._id)
}

// Apply in memory.
const patched = JSON.parse(JSON.stringify(docs))
const patchedById = new Map(patched.map((d) => [d._id, d]))
for (const patch of patchData.patches) {
  const doc = patchedById.get(patch._id)
  if (!doc) { errors.push(`apply: missing ${patch._id}`); continue }
  for (const [field, value] of Object.entries(patch.set)) doc[field] = value
}

let changedPaths = 0
for (const original of docs) {
  const updated = patchedById.get(original._id)
  const keys = new Set([...Object.keys(original), ...Object.keys(updated)])
  for (const key of keys) {
    if (key === '_rev' || key === '_updatedAt') continue
    const a = JSON.stringify(original[key] ?? null)
    const b = JSON.stringify(updated[key] ?? null)
    if (a !== b) {
      changedPaths++
      if (!touchedFields.has(`${original._id}.${key}`)) errors.push(`unexpected change: ${original._id}.${key}`)
    }
  }
}
if (changedPaths !== 12) errors.push(`expected 12 changed paths, got ${changedPaths}`)

// Verify each patched field text matches the diff proposal for every bullet.
for (const row of diffRows) {
  if (row.change_type === 'KEEP') continue
  const doc = patchedById.get(row.sanity_document_id)
  const block = doc?.[row.field_path]?.[Number(row.block_index)]
  const text = block ? (block.children || []).map((c) => c.text || '').join('') : ''
  if (text !== row.proposed_text) {
    errors.push(`diff mismatch: ${row.claim_id}[${row.block_index}] expected "${row.proposed_text}" got "${text}"`)
  }
}

// Reference fields must be untouched.
const referenceFields = ['relatedPosts', 'relatedTools', 'evidenceSources']
let referenceCount = 0
for (const id of changedDocs) {
  const before = byId.get(id)
  const after = patchedById.get(id)
  for (const field of referenceFields) {
    if (JSON.stringify(before[field] ?? null) !== JSON.stringify(after[field] ?? null)) {
      errors.push(`reference field changed: ${id}.${field}`)
    }
    if (Array.isArray(before[field])) referenceCount += before[field].length
  }
}

const summary = {
  claims: proposal.length,
  records: changedDocs.size,
  patches: patchData.patches.length,
  changedPaths,
  diffRows: diffRows.length,
  referenceEntriesPreserved: referenceCount,
  productionWrites: 0,
  publicUrls: [...changedDocs].map((id) => {
    const d = byId.get(id)
    return `/problems/${d.slug.current}`
  }).sort(),
  errors,
}
console.log(JSON.stringify(summary, null, 2))
if (errors.length) process.exitCode = 1
