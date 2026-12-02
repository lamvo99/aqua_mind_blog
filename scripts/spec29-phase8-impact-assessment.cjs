/**
 * SPEC29 Phase 8 — Production impact assessment (READ-ONLY).
 * Uses the current read-only Sanity snapshot at tmp/live-problems.json.
 * No Sanity writes or canonical-file modifications.
 */
const fs = require('node:fs')
const path = require('node:path')
const crypto = require('node:crypto')

const ROOT = path.resolve(__dirname, '..')
const R = path.join(ROOT, 'reports', 'SPEC29')
const F = {
  finalWorksheet: path.join(R, 'spec29-aquamind-editorial-decision-worksheet-v2-final.csv'),
  master: path.join(R, 'spec29-master-adjudication-register.csv'),
  batchAPatch: path.join(R, 'spec29-batch-a-proposed-patch.json'),
  batchAReport: path.join(R, 'spec29-batch-a-write-report.md'),
  audit: path.join(R, 'spec29-aquamind-editorial-decision-audit.md'),
  wordingCorrections: path.join(R, 'spec29-wording-correction-proposals.csv'),
  liveSnapshot: path.join(ROOT, 'tmp', 'live-problems.json'),
  comparison: path.join(R, 'spec29-phase7.1-dual-ai-comparison.csv'),
  phase6: path.join(R, 'spec29-phase6-adjudication-register.csv'),
  phase61: path.join(R, 'spec29-phase6.1-reviewer-requirements.csv'),
  phase5: path.join(R, 'spec29-phase5-claim-research-review.csv'),
}
const OUT_CSV = path.join(R, 'spec29-phase8-production-impact-assessment.csv')
const OUT_MD = path.join(R, 'spec29-phase8-production-impact-assessment.md')
const OUT_JSON = path.join(R, 'spec29-phase8-production-impact-validation.json')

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
const cell = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`
const sha256 = (file) => crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex')
const now = () => new Date().toISOString()

const hashesBefore = Object.fromEntries(Object.entries(F).map(([k, v]) => [k, sha256(v)]))
const finalRows = readCsv(F.finalWorksheet).filter((r) => r.decision_applied === 'YES')
const master = readCsv(F.master)
const auditText = fs.readFileSync(F.audit, 'utf8')
const batchPatch = JSON.parse(fs.readFileSync(F.batchAPatch, 'utf8'))
const live = JSON.parse(fs.readFileSync(F.liveSnapshot, 'utf8'))
const liveBySlug = new Map(live.documents.map((d) => [d.slug, d]))
const liveById = new Map(live.documents.map((d) => [d._id, d]))
const MbyId = new Map(master.map((r) => [r.claim_id, r]))

const textOf = (v) => Array.isArray(v) ? v.map((b) => (b.children || []).map((c) => c.text || '').join('')).join(' | ') : (v ?? '')
const norm = (s) => String(s || '').replace(/\s+/g, ' ').replace(/\s*\|\s*/g, ' ').trim()
const safetyRank = { LOW: 1, MEDIUM: 2, HIGH: 3 }
const maxSafety = (a, b) => (safetyRank[a] || 0) >= (safetyRank[b] || 0) ? a : b

const errors = []
const checks = []
const check = (id, name, ok, detail = '') => {
  checks.push({ id, name, pass: !!ok, detail: String(detail) })
  if (!ok) errors.push(`${id}: ${name}${detail ? ' — ' + detail : ''}`)
}

check('I01', '54 approved editorial decisions present', finalRows.length === 54, String(finalRows.length))
check('I02', '15 production documents in snapshot', live.documents.length === 15, String(live.documents.length))
check('I03', 'batch A patch has 12 fields', batchPatch.patches.length === 12, String(batchPatch.patches.length))
check('I04', 'audit records 4/48/2', /\| ACCEPT \| 4 \|/.test(auditText) && /\| ACCEPT_WITH_QUALIFICATION \| 48 \|/.test(auditText) && /\| DEFER \| 2 \|/.test(auditText))
check('I05', 'all final rows have a live document', finalRows.every((r) => liveBySlug.has(r.record_slug)))
check('I06', 'all live documents are published problem records', live.documents.every((d) => d._type === 'problem' && d.publishedAt))

// Batch A current-value verification.
let batchAMatches = 0
const batchAMismatches = []
for (const p of batchPatch.patches) {
  const d = liveById.get(p._id)
  if (!d) { batchAMismatches.push(`${p.claim_id}: missing document`); continue }
  const expected = textOf(p.set[p.field])
  const actual = textOf(d[p.field])
  if (norm(expected) === norm(actual)) batchAMatches++
  else batchAMismatches.push(`${p.claim_id}.${p.field}`)
}
check('B01', 'all 12 Batch A fields still match verified values', batchAMatches === 12 && batchAMismatches.length === 0, `${batchAMatches}/12`)

const batchAIds = new Set(batchPatch.patches.map((p) => p.claim_id))
const batchAById = new Map(batchPatch.patches.map((p) => [p.claim_id, p]))

const rows = []
for (const r of finalRows) {
  const d = liveBySlug.get(r.record_slug)
  const m = MbyId.get(r.claim_id)
  const field = r.claim_key === 'identity' ? 'title' : r.claim_key
  const current = d ? textOf(d[field]) : ''
  const approved = r.approved_final_text || ''
  const same = norm(current) === norm(approved)
  let classification = ''
  let changeRequired = 'NO'
  let proposed = ''
  let reason = ''
  let mapping = field === 'title' ? 'CANDIDATE_TITLE (no explicit identity field)' : 'CONFIRMED'
  let note = ''

  if (!d) {
    classification = 'MISSING_OR_UNRESOLVED_PRODUCTION_TARGET'
    reason = 'No published Production document found for the record slug.'
    mapping = 'UNRESOLVED'
  } else if (r.final_decision === 'DEFER') {
    classification = 'DEFER_NO_CHANGE'
    reason = 'Editorial decision is DEFER; approved final text is blank. Current Production value is retained.'
  } else if (r.claim_key === 'category') {
    classification = 'NO_PUBLIC_TEXT_INTERNAL_METADATA_ONLY'
    reason = 'Category is internal taxonomy metadata; approved public text is blank. Keep the current category value and do not publish biological content.'
    mapping = 'CONFIRMED'
    note = 'Do not blank the category field; no public text replacement.'
  } else if (r.claim_key === 'waterType') {
    classification = 'MANUAL_REVIEW_REQUIRED'
    reason = 'The live field is a string enum (freshwater/saltwater/both); the approved text is prose. Exact replacement cannot be applied without a field/schema decision.'
    mapping = 'CONFIRMED'
    note = 'No safe enum value inferred from the approved prose.'
  } else if (r.claim_key === 'identity') {
    if (same) {
      classification = 'ALREADY_MATCHES_APPROVED_TEXT'
      reason = 'Current title matches the approved identity label; no Production change needed.'
      mapping = 'CANDIDATE_TITLE_MATCH'
    } else {
      classification = 'MANUAL_REVIEW_REQUIRED'
      reason = 'No explicit identity field exists; the current value matches title, but the approved text is a descriptive identity statement, not a title. Do not infer a title replacement.'
      mapping = 'CANDIDATE_TITLE_AMBIGUOUS'
      note = 'Requires editorial/schema decision on the target field.'
    }
  } else if (same) {
    classification = 'ALREADY_MATCHES_APPROVED_TEXT'
    reason = 'Current Production field text matches the approved final text.'
  } else {
    classification = 'PRODUCTION_UPDATE_REQUIRED'
    changeRequired = 'YES'
    proposed = approved
    reason = `Current ${field} text differs from the approved final text; replace it with the approved text.`
    note = 'Portable-text field: convert approved text to one or more block(s) at write time.'
  }

  if (r.claim_id === 'problem:temperature-shock:whatToCheck' || r.claim_id === 'problem:flukes-gill-skin-parasites:causes') {
    note = [note, 'Approved text contains review-language wording; editorial may wish to revisit before Production write.'].filter(Boolean).join(' ')
  }
  if (batchAIds.has(r.claim_id)) {
    const p = batchAById.get(r.claim_id)
    const verified = textOf(p.set[p.field])
    const match = norm(verified) === norm(current)
    note = [note, `Batch A field already verified; current value ${match ? 'matches' : 'does NOT match'} Batch A. Do not overwrite.`].filter(Boolean).join(' ')
  }

  rows.push({
    claim_id: r.claim_id,
    record_slug: r.record_slug,
    claim_key: r.claim_key,
    claim_text: r.claim_text,
    final_decision: r.final_decision,
    sanity_document_id: d?._id || '',
    sanity_rev: d?._rev || '',
    sanity_field_path: field,
    field_mapping_status: mapping,
    current_production_value: current,
    current_value_format: Array.isArray(d?.[field]) ? 'PORTABLE_TEXT_NORMALIZED' : 'STRING',
    approved_final_text: approved,
    proposed_replacement_text: proposed,
    proposed_replacement_format: classification === 'PRODUCTION_UPDATE_REQUIRED' ? 'PORTABLE_TEXT_BLOCK_REQUIRED' : '',
    change_required: changeRequired,
    impact_classification: classification,
    reason,
    source_text_independently_verified: r.source_text_independently_verified,
    source_verification_limitation: m?.source_verification_limitation || '',
    risk_level: maxSafety(m?.chatgpt_safety, m?.deepseek_safety),
    chatgpt_safety: m?.chatgpt_safety || '',
    deepseek_safety: m?.deepseek_safety || '',
    batch_a_overlap: batchAIds.has(r.claim_id) ? 'YES' : 'NO',
    batch_a_verified_value: batchAIds.has(r.claim_id) ? textOf(batchAById.get(r.claim_id).set[batchAById.get(r.claim_id).field]) : '',
    batch_a_match: batchAIds.has(r.claim_id) ? (norm(textOf(batchAById.get(r.claim_id).set[batchAById.get(r.claim_id).field])) === norm(current) ? 'YES' : 'NO') : 'N/A',
    production_write_authorization: 'NO',
    notes: note,
  })
}

const header = Object.keys(rows[0])
fs.writeFileSync(OUT_CSV,
  [header.map(cell).join(','), ...rows.map((r) => header.map((k) => cell(r[k])).join(','))].join('\n') + '\n')

const counts = rows.reduce((a, r) => { a[r.impact_classification] = (a[r.impact_classification] || 0) + 1; return a }, {})
const updates = rows.filter((r) => r.impact_classification === 'PRODUCTION_UPDATE_REQUIRED')
const already = rows.filter((r) => r.impact_classification === 'ALREADY_MATCHES_APPROVED_TEXT')
const internal = rows.filter((r) => r.impact_classification === 'NO_PUBLIC_TEXT_INTERNAL_METADATA_ONLY')
const defers = rows.filter((r) => r.impact_classification === 'DEFER_NO_CHANGE')
const manual = rows.filter((r) => r.impact_classification === 'MANUAL_REVIEW_REQUIRED')
const missing = rows.filter((r) => r.impact_classification === 'MISSING_OR_UNRESOLVED_PRODUCTION_TARGET')
const batchAEditorial = rows.filter((r) => r.batch_a_overlap === 'YES')

check('V01', 'assessment has 54 claim rows', rows.length === 54, String(rows.length))
check('V02', 'all 54 claims have a live document or explicit mapping issue', rows.every((r) => r.sanity_document_id || r.impact_classification === 'MISSING_OR_UNRESOLVED_PRODUCTION_TARGET'))
check('V03', 'classification counts sum to 54', Object.values(counts).reduce((a, b) => a + b, 0) === 54, JSON.stringify(counts))
check('V04', '15 internal metadata claims', internal.length === 15, String(internal.length))
check('V05', '2 DEFER claims', defers.length === 2, String(defers.length))
check('V06', '4 already-matching claims', already.length === 4, String(already.length))
check('V07', '23 production updates', updates.length === 23, String(updates.length))
check('V08', '10 manual-review claims', manual.length === 10, String(manual.length))
check('V09', '0 missing targets', missing.length === 0, String(missing.length))
check('V10', 'all update rows have proposed replacement text', updates.every((r) => r.proposed_replacement_text === r.approved_final_text && r.proposed_replacement_text !== ''))
check('V11', 'all DEFER rows have blank proposed text', defers.every((r) => r.proposed_replacement_text === ''))
check('V12', 'all category rows have blank proposed text', internal.every((r) => r.proposed_replacement_text === ''))
check('V13', 'all manual rows have no proposed patch text', manual.every((r) => r.proposed_replacement_text === '' && r.change_required === 'NO'))
check('V14', 'all already rows have no proposed patch text', already.every((r) => r.proposed_replacement_text === '' && r.change_required === 'NO'))
check('V15', 'all source verification remains NO', rows.every((r) => r.source_text_independently_verified === 'NO'))
check('V16', 'specialist claims excluded from assessment', rows.length === 54 && rows.every((r) => MbyId.get(r.claim_id)?.specialist_route === 'EDITORIAL'))
check('V17', 'Batch A editorial overlap is DEFER', batchAEditorial.length === 1 && batchAEditorial[0].claim_id === 'problem:pop-eye-exophthalmia:whatNotToDo' && batchAEditorial[0].final_decision === 'DEFER')
check('V18', 'Batch A overlap values match', batchAEditorial.every((r) => r.batch_a_match === 'YES'))
check('V19', 'all 12 Batch A fields matched live values', batchAMatches === 12, `${batchAMatches}/12`)
check('V20', 'no Production write authorization in assessment', rows.every((r) => r.production_write_authorization === 'NO'))

const hashesAfter = Object.fromEntries(Object.entries(F).map(([k, v]) => [k, sha256(v)]))
check('H01', 'canonical inputs unchanged during assessment', Object.keys(hashesBefore).every((k) => hashesBefore[k] === hashesAfter[k]))

const validation = {
  generatedAt: now(),
  status: 'PRODUCTION_IMPACT_ASSESSMENT_COMPLETED_PENDING_WRITE_AUTHORIZATION',
  productionSnapshot: {
    source: 'read-only Sanity Production query (published problem documents)',
    retrievedAt: live.retrievedAt,
    documentCount: live.documents.length,
    documents: live.documents.map((d) => ({ slug: d.slug, _id: d._id, _rev: d._rev })),
  },
  inputHashes: hashesBefore,
  outputHash: sha256(OUT_CSV),
  counts: {
    claims: rows.length,
    alreadyMatches: already.length,
    productionUpdates: updates.length,
    internalMetadataOnly: internal.length,
    deferNoChange: defers.length,
    manualReview: manual.length,
    missingTargets: missing.length,
    batchAFieldsMatched: batchAMatches,
    specialistClaimsExcluded: 44,
    productionWrites: 0,
  },
  classifications: counts,
  updateClaimIds: updates.map((r) => r.claim_id),
  alreadyClaimIds: already.map((r) => r.claim_id),
  internalClaimIds: internal.map((r) => r.claim_id),
  deferClaimIds: defers.map((r) => r.claim_id),
  manualClaimIds: manual.map((r) => r.claim_id),
  batchA: { totalClaims: 12, matchedFields: batchAMatches, mismatches: batchAMismatches },
  checks,
  errors,
  valid: errors.length === 0,
}
fs.writeFileSync(OUT_JSON, JSON.stringify(validation, null, 2) + '\n')

const updateRows = updates.map((r) => `| \`${r.claim_id}\` | \`${r.sanity_field_path}\` | ${r.proposed_replacement_text} |`).join('\n')
const manualRows = manual.map((r) => `| \`${r.claim_id}\` | \`${r.sanity_field_path}\` | ${r.reason} |`).join('\n')
const internalRows = internal.map((r) => `- \`${r.claim_id}\` — current \`${r.current_production_value}\`; internal only`).join('\n')
const deferRows = defers.map((r) => `- \`${r.claim_id}\` — current \`${r.current_production_value}\`; no replacement text`).join('\n')
const alreadyRows = already.map((r) => `- \`${r.claim_id}\` — \`${r.sanity_field_path}\` already matches`).join('\n')
const batchARows = batchAEditorial.map((r) => `- \`${r.claim_id}\` — ${r.final_decision}; Batch A match: **${r.batch_a_match}**; ${r.notes}`).join('\n')
const hashRows = Object.entries(hashesBefore).map(([k, v]) => `| \`${k}\` | \`${v}\` |`).join('\n')

const report = `# SPEC29 Phase 8 — Production Impact Assessment

**Status:** \`PRODUCTION_IMPACT_ASSESSMENT_COMPLETED_PENDING_WRITE_AUTHORIZATION\`
**Date:** ${now()}
**Assessment rows:** 54
**Production writes performed:** 0
**Write authorization:** NOT GRANTED

---

## 1. Evidence and snapshot

| Input | SHA-256 |
|---|---|
${hashRows}

The current Production snapshot was read from Sanity at
\`${live.retrievedAt}\`: **${live.documents.length} published problem documents**.
No write, publish, unpublish, revalidation, schema change, migration, or deployment
was performed.

---

## 2. Impact classification

| Classification | Count |
|---|---:|
| \`PRODUCTION_UPDATE_REQUIRED\` | **${updates.length}** |
| \`ALREADY_MATCHES_APPROVED_TEXT\` | **${already.length}** |
| \`NO_PUBLIC_TEXT_INTERNAL_METADATA_ONLY\` | **${internal.length}** |
| \`DEFER_NO_CHANGE\` | **${defers.length}** |
| \`MANUAL_REVIEW_REQUIRED\` | **${manual.length}** |
| \`MISSING_OR_UNRESOLVED_PRODUCTION_TARGET\` | **${missing.length}** |
| **Total** | **54** |

---

## 3. Exact proposed Production changes (${updates.length})

| Claim | Field | Proposed replacement text |
|---|---|---|
${updateRows}

Portable-text fields require conversion of the approved text to block content at
write time. No patch was created.

---

## 4. Already correct (${already.length})

${alreadyRows}

---

## 5. Internal metadata only (${internal.length})

${internalRows}

These are not public biological claims. The current category field must not be
blanked or replaced with the internal-only draft string.

---

## 6. Deferred (${defers.length})

${deferRows}

---

## 7. Manual review required (${manual.length})

| Claim | Field | Reason |
|---|---|---|
${manualRows}

### Mapping blockers

- **${manual.filter((r) => r.sanity_field_path === 'waterType').length} \`waterType\` claims**: the live field is a string enum; the approved text is prose. No enum value was inferred.
- **${manual.filter((r) => r.sanity_field_path === 'title').length} \`identity\` claims**: no explicit identity field exists; current values match \`title\`, but the approved text is a descriptive statement, not a title. No title replacement was inferred.

---

## 8. Batch A overlap

| Measure | Result |
|---|---:|
| Batch A fields checked against live Production | 12 |
| Batch A fields matching verified values | **${batchAMatches} / 12** |
| Batch A mismatches | ${batchAMismatches.length} |
| Batch A claims in this Editorial assessment | 1 |

**Editorial Batch A overlap:**

${batchARows}

The other 11 Batch A claims are specialist-routed and are excluded from the
Editorial patch set. Their current Production values remain verified and must not
be overwritten.

---

## 9. Specialist exclusion

- 44 specialist-routed claims remain outside this assessment and outside any
  Editorial patch set.
- All 44 remain \`NOT_APPROVED\` / \`PENDING\`.
- No specialist claim is included in the 54-row impact assessment.

---

## 10. Content and source limitations

- All rows retain \`source_text_independently_verified = NO\`; no full-text source
  verification is claimed.
- Two approved array texts contain review-language wording
  (\`problem:flukes-gill-skin-parasites:causes\`,
  \`problem:temperature-shock:whatToCheck\`). They are listed as update candidates
  but should be reviewed editorially before any write.
- The six canonical wording corrections remain separate and
  \`PENDING_AQUAMIND_APPROVAL\`.

---

## 11. Remaining blockers to Production readiness

1. **10 manual-review mappings**: 5 \`waterType\` enum conflicts and 5 \`identity\`
   title-mapping ambiguities.
2. **23 portable-text updates** need a controlled patch and post-write verification.
3. **2 approved texts** contain review-language clauses that should be revisited.
4. **No Production write authorization** has been granted.
5. **44 specialist claims** remain unresolved and excluded.

---

## 12. Production state

| Item | State |
|---|---|
| Sanity writes | **0** |
| Publish / unpublish | **0** |
| Revalidation | **0** |
| Schema / deployment | **0** |
| Relationship / duplicate changes | **0** |
| \`.next\` modified | NO |

**Production remains unchanged. This is an impact assessment, not a write
authorization.**

**Final status: \`PRODUCTION_IMPACT_ASSESSMENT_COMPLETED_PENDING_WRITE_AUTHORIZATION\`**
`
fs.writeFileSync(OUT_MD, report)

console.log(JSON.stringify({
  status: validation.status,
  counts: validation.counts,
  classifications: validation.classifications,
  batchA: validation.batchA,
  checks: checks.length,
  errors,
  valid: validation.valid,
}, null, 2))
if (errors.length) process.exitCode = 1
