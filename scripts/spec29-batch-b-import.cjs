/**
 * SPEC29 Batch B — proposal import and validation (review-register only).
 * No Sanity access, no writes, no revalidation.
 */
const fs = require('node:fs')
const path = require('node:path')
const crypto = require('node:crypto')

const ROOT = path.resolve(__dirname, '..')
const REPORTS = path.join(ROOT, 'reports', 'SPEC29')
const INPUT = path.join(REPORTS, 'SPEC29_Batch_B_22_Claim_Adjudication_Proposal.csv')
const COMP = path.join(REPORTS, 'spec29-phase7.1-dual-ai-comparison.csv')
const P6 = path.join(REPORTS, 'spec29-phase6-adjudication-register.csv')
const P61 = path.join(REPORTS, 'spec29-phase6.1-reviewer-requirements.csv')
const P7 = path.join(REPORTS, 'spec29-phase7-ai-review-register.csv')
const BATCH_A = path.join(REPORTS, 'SPEC29_Phase8A_BatchA_Adjudication_Proposal.csv')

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

const input = readCsv(INPUT)
const comp = readCsv(COMP)
const p6 = readCsv(P6)
const p61 = readCsv(P61)
const p7 = readCsv(P7)
const batchA = readCsv(BATCH_A)

const compById = new Map(comp.map((r) => [r.claim_id, r]))
const p6ById = new Map(p6.map((r) => [r.claim_id, r]))
const p61ById = new Map(p61.map((r) => [r.claim_id, r]))
const p7ById = new Map(p7.map((r) => [r.claim_id, r]))
const batchAIds = new Set(batchA.map((r) => r.claim_id))
const allIds = new Set(comp.map((r) => r.claim_id))

const errors = []
const warnings = []
const rows = []

if (input.length !== 22) errors.push(`Expected 22 rows; got ${input.length}`)
const uniqueIds = new Set(input.map((r) => r.claim_id))
if (uniqueIds.size !== 22) errors.push(`Expected 22 unique claim IDs; got ${uniqueIds.size}`)

for (const [index, r] of input.entries()) {
  const c = compById.get(r.claim_id)
  const p6r = p6ById.get(r.claim_id)
  const p61r = p61ById.get(r.claim_id)
  const p7r = p7ById.get(r.claim_id)
  const rowErrors = []

  if (!c) rowErrors.push('not in canonical comparison')
  if (!p7r) rowErrors.push('not in Phase 7 register')
  if (!allIds.has(r.claim_id)) rowErrors.push('not in 98-claim register')
  if (batchAIds.has(r.claim_id)) rowErrors.push('also present in Batch A')
  if (!/^problem:[a-z0-9-]+:[A-Za-z]+$/.test(r.claim_id)) rowErrors.push('malformed claim_id')

  if (c) {
    if (r.record_slug !== c.record_slug) rowErrors.push(`slug mismatch: ${r.record_slug} vs ${c.record_slug}`)
    if (r.claim_key !== c.claim_key) rowErrors.push(`claim_key mismatch: ${r.claim_key} vs ${c.claim_key}`)
    if (r.chatgpt_disposition !== c.chatgpt_review_disposition) rowErrors.push(`ChatGPT disposition mismatch: ${r.chatgpt_disposition} vs ${c.chatgpt_review_disposition}`)
    if (r.deepseek_disposition !== c.deepseek_review_disposition) rowErrors.push(`DeepSeek disposition mismatch: ${r.deepseek_disposition} vs ${c.deepseek_review_disposition}`)
    if (r.phase6_priority_bucket !== c.phase6_priority_bucket) rowErrors.push(`priority bucket mismatch: ${r.phase6_priority_bucket} vs ${c.phase6_priority_bucket}`)
  }

  if (r.source_text_independently_verified !== 'NO') rowErrors.push('source_text_independently_verified must be NO')
  if (r.production_write_authorized !== 'NO') rowErrors.push('production_write_authorized must be NO')

  const status = r.proposed_editorial_status
  if (!['ACCEPT_WITH_QUALIFICATION', 'DEFER'].includes(status)) rowErrors.push(`unexpected proposed status: ${status}`)

  if (status === 'ACCEPT_WITH_QUALIFICATION') {
    const rationale = r.proposed_rationale
    const hasQualifier = /Qualify or remove:|Retain the general wording|Retain only the supported portion/i.test(rationale)
    const hasDirective = /do not|Qualify or remove/i.test(rationale)
    if (!hasQualifier || !hasDirective) rowErrors.push('missing explicit qualification instruction')
    if (rationale.trim().length < 80) warnings.push(`${r.claim_id}: short rationale (${rationale.trim().length} chars)`)
    if (c && ['INSUFFICIENT_EVIDENCE', 'UNSUPPORTED', 'CONFLICTING_EVIDENCE'].includes(c.chatgpt_review_disposition)
      && ['INSUFFICIENT_EVIDENCE', 'UNSUPPORTED', 'CONFLICTING_EVIDENCE'].includes(c.deepseek_review_disposition)) {
      warnings.push(`${r.claim_id}: ACCEPT proposed while both reviewers are negative`)
    }
    if (p61r?.validated_primary_specialist_type && p61r.validated_primary_specialist_type !== 'EDITORIAL') {
      warnings.push(`${r.claim_id}: ACCEPT proposed with specialist route ${p61r.validated_primary_specialist_type}`)
    }
  }

  if (status === 'DEFER') {
    if (!p6r) rowErrors.push('DEFER has no Phase 6 row')
    else {
      if (p6r.decision_route !== 'SPECIALIST') rowErrors.push(`DEFER is not specialist-routed (${p6r.decision_route})`)
      if (p6r.specialist_confirmation_required !== 'YES') rowErrors.push('DEFER specialist confirmation is not YES')
    }
    if (p61r && p61r.validated_primary_specialist_type === 'EDITORIAL') rowErrors.push('DEFER validated primary is EDITORIAL')
    if (!/specialist/i.test(r.proposed_rationale) && !/specialist/i.test(r.required_next_action)) rowErrors.push('DEFER rationale/action does not mention specialist')
  }

  if (!r.proposed_rationale?.trim()) rowErrors.push('empty proposed_rationale')
  if (!r.required_next_action?.trim()) rowErrors.push('empty required_next_action')

  if (rowErrors.length) errors.push(`${r.claim_id}: ${rowErrors.join('; ')}`)

  rows.push({
    batch_id: `B-${String(index + 1).padStart(3, '0')}`,
    claim_id: r.claim_id,
    record_slug: r.record_slug,
    claim_key: r.claim_key,
    chatgpt_disposition: r.chatgpt_disposition,
    deepseek_disposition: r.deepseek_disposition,
    disposition_agreement: c?.disposition_agreement || 'NOT_MAPPED',
    phase6_priority_bucket: r.phase6_priority_bucket,
    phase6_decision_route: c?.phase6_decision_route || p6r?.decision_route || 'NOT_MAPPED',
    phase61_validated_primary: p61r?.validated_primary_specialist_type || c?.phase61_validated_primary || 'NOT_MAPPED',
    proposed_editorial_status: r.proposed_editorial_status,
    proposed_rationale: r.proposed_rationale,
    required_next_action: r.required_next_action,
    reviewer_limitations: 'AI comparison only (DeepSeek + ChatGPT); underlying source text not independently verified; no specialist approval recorded.',
    source_verification_limitation: c?.chatgpt_source_verification_limitation || '',
    source_text_independently_verified: r.source_text_independently_verified,
    validation_status: rowErrors.length ? 'INVALID' : 'VALID',
    validation_notes: rowErrors.join('; '),
    final_aquamind_editorial_status: 'PENDING',
    final_aquamind_editorial_rationale: '',
    production_write_authorized: 'NO',
    batch_status: 'PROPOSED_PENDING_AQUAMIND_DECISION',
  })
}

const statusCounts = input.reduce((a, r) => { a[r.proposed_editorial_status] = (a[r.proposed_editorial_status] || 0) + 1; return a }, {})
if (statusCounts.ACCEPT_WITH_QUALIFICATION !== 20) errors.push(`Expected 20 ACCEPT_WITH_QUALIFICATION; got ${statusCounts.ACCEPT_WITH_QUALIFICATION || 0}`)
if (statusCounts.DEFER !== 2) errors.push(`Expected 2 DEFER; got ${statusCounts.DEFER || 0}`)

// Verbatim preservation check: status/rationale values must appear unchanged in the register.
for (const [i, r] of input.entries()) {
  if (rows[i].proposed_editorial_status !== r.proposed_editorial_status) errors.push(`${r.claim_id}: status not preserved verbatim`)
  if (rows[i].proposed_rationale !== r.proposed_rationale) errors.push(`${r.claim_id}: rationale not preserved verbatim`)
}

const header = Object.keys(rows[0])
fs.writeFileSync(path.join(REPORTS, 'spec29-batch-b-adjudication-proposal-register.csv'),
  [header.map(cell).join(','), ...rows.map((r) => header.map((k) => cell(r[k])).join(','))].join('\n') + '\n')

// ---------------- reconciliation ----------------
const batchBIds = new Set(input.map((r) => r.claim_id))
const agree = new Set(comp.filter((r) => r.disposition_agreement === 'AGREEMENT').map((r) => r.claim_id))
const disagree = new Set(comp.filter((r) => r.disposition_agreement === 'DISAGREEMENT').map((r) => r.claim_id))
const specialist = new Set(p6.filter((r) => r.decision_route === 'SPECIALIST').map((r) => r.claim_id))
const editorial = new Set(p6.filter((r) => r.decision_route === 'EDITORIAL').map((r) => r.claim_id))
const union = new Set([...batchAIds, ...batchBIds])
const remaining = new Set([...allIds].filter((id) => !union.has(id)))
const countIn = (set, universe) => [...universe].filter((id) => set.has(id)).length

const summary = {
  total: allIds.size,
  batchA: batchAIds.size,
  batchB: batchBIds.size,
  overlapAB: countIn(batchAIds, batchBIds),
  unionAB: union.size,
  remainingC: remaining.size,
  agreements: agree.size,
  agreementsInA: countIn(agree, batchAIds),
  agreementsInB: countIn(agree, batchBIds),
  agreementsInRemaining: countIn(agree, remaining),
  disagreements: disagree.size,
  disagreementsInA: countIn(disagree, batchAIds),
  disagreementsInB: countIn(disagree, batchBIds),
  disagreementsInRemaining: countIn(disagree, remaining),
  specialist: specialist.size,
  specialistInA: countIn(specialist, batchAIds),
  specialistInB: countIn(specialist, batchBIds),
  specialistInRemaining: countIn(specialist, remaining),
  editorial: editorial.size,
  editorialInA: countIn(editorial, batchAIds),
  editorialInB: countIn(editorial, batchBIds),
  editorialInRemaining: countIn(editorial, remaining),
  pendingFinalDecisions: p7.filter((r) => r.final_editorial_status === 'PENDING').length,
  specialistNotApproved: p6.filter((r) => r.specialist_approval_status === 'NOT_APPROVED').length,
  batchAStatus: batchA.reduce((a, r) => { a[r.recommended_editorial_status] = (a[r.recommended_editorial_status] || 0) + 1; return a }, {}),
  batchBStatus: statusCounts,
}
if (summary.pendingFinalDecisions !== 98) errors.push(`Expected 98 PENDING final decisions; got ${summary.pendingFinalDecisions}`)

const validation = {
  generatedAt: new Date().toISOString(),
  input: path.relative(ROOT, INPUT),
  inputSha256: sha256(INPUT),
  comparisonSha256: sha256(COMP),
  rows: input.length,
  uniqueClaimIds: uniqueIds.size,
  statusCounts,
  batchAOverlap: [...batchBIds].filter((id) => batchAIds.has(id)),
  missingFromCanonical: [...batchBIds].filter((id) => !allIds.has(id)),
  warnings,
  errors,
  valid: errors.length === 0,
  summary,
}
fs.writeFileSync(path.join(REPORTS, 'spec29-batch-b-validation.json'), JSON.stringify(validation, null, 2) + '\n')

console.log(JSON.stringify(validation, null, 2))
if (errors.length) process.exitCode = 1
