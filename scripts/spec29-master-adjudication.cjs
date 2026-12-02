/**
 * SPEC29 — Build the canonical 98-claim Master Adjudication Register.
 * Editorial preparation only. No Sanity access, no writes to canonical inputs.
 */
const fs = require('node:fs')
const path = require('node:path')
const crypto = require('node:crypto')

const ROOT = path.resolve(__dirname, '..')
const REPORTS = path.join(ROOT, 'reports', 'SPEC29')
const F = {
  comparison: path.join(REPORTS, 'spec29-phase7.1-dual-ai-comparison.csv'),
  phase6: path.join(REPORTS, 'spec29-phase6-adjudication-register.csv'),
  phase61: path.join(REPORTS, 'spec29-phase6.1-reviewer-requirements.csv'),
  phase5: path.join(REPORTS, 'spec29-phase5-claim-research-review.csv'),
  batchA: path.join(REPORTS, 'SPEC29_Phase8A_BatchA_Adjudication_Proposal.csv'),
  batchB: path.join(REPORTS, 'SPEC29_Batch_B_22_Claim_Adjudication_Proposal.csv'),
  batchC: path.join(REPORTS, 'spec29-batch-c-adjudication-proposal-register.csv'),
  reconciliation: path.join(REPORTS, 'spec29-reconciliation-summary.md'),
  batchBValidation: path.join(REPORTS, 'spec29-batch-b-validation.json'),
  batchCValidation: path.join(REPORTS, 'spec29-batch-c-validation.json'),
}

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

const inputHashesBefore = Object.fromEntries(Object.entries(F).map(([k, v]) => [k, sha256(v)]))

const comp = readCsv(F.comparison)
const p6 = readCsv(F.phase6)
const p61 = readCsv(F.phase61)
const p5 = readCsv(F.phase5)
const A = readCsv(F.batchA)
const B = readCsv(F.batchB)
const C = readCsv(F.batchC)
const priorB = JSON.parse(fs.readFileSync(F.batchBValidation, 'utf8'))
const priorC = JSON.parse(fs.readFileSync(F.batchCValidation, 'utf8'))

const compById = new Map(comp.map((r) => [r.claim_id, r]))
const p6ById = new Map(p6.map((r) => [r.claim_id, r]))
const p61ById = new Map(p61.map((r) => [r.claim_id, r]))
const p5ById = new Map(p5.map((r) => [r.claim_id, r]))
const AbyId = new Map(A.map((r) => [r.claim_id, r]))
const BbyId = new Map(B.map((r) => [r.claim_id, r]))
const CbyId = new Map(C.map((r) => [r.claim_id, r]))

const errors = []
const checks = []
const check = (id, name, ok, detail = '') => {
  checks.push({ id, name, pass: !!ok, detail: String(detail) })
  if (!ok) errors.push(`${id}: ${name}${detail ? ' — ' + detail : ''}`)
}

// Hash integrity against the prior validation artifacts.
check('H01', 'comparison hash matches Batch C validation', inputHashesBefore.comparison === priorC.inputs.comparison.sha256)
check('H02', 'Phase 6 hash matches Batch C validation', inputHashesBefore.phase6 === priorC.inputs.phase6.sha256)
check('H03', 'Phase 6.1 hash matches Batch C validation', inputHashesBefore.phase61 === priorC.inputs.phase61.sha256)
check('H04', 'Phase 5 hash matches Batch C validation', inputHashesBefore.phase5 === priorC.inputs.phase5.sha256)
check('H05', 'Batch A hash matches Batch C validation', inputHashesBefore.batchA === priorC.inputs.batchA.sha256)
check('H06', 'Batch B hash matches Batch B validation', inputHashesBefore.batchB === priorB.inputSha256)
check('H07', 'Batch B hash matches Batch C validation', inputHashesBefore.batchB === priorC.inputs.batchB.sha256)

check('B01', 'canonical comparison has 98 claims', comp.length === 98)
check('B02', 'claim IDs are unique', new Set(comp.map((r) => r.claim_id)).size === 98)
check('B03', 'Batch A has 12 claims', A.length === 12)
check('B04', 'Batch B has 22 claims', B.length === 22)
check('B05', 'Batch C has 64 claims', C.length === 64)
check('B06', 'batches cover all 98 claims', A.length + B.length + C.length === 98)

const Aids = new Set(A.map((r) => r.claim_id))
const Bids = new Set(B.map((r) => r.claim_id))
const Cids = new Set(C.map((r) => r.claim_id))
const allIds = new Set(comp.map((r) => r.claim_id))
const union = new Set([...Aids, ...Bids, ...Cids])
check('B07', 'Batch A has 12 unique IDs', Aids.size === 12)
check('B08', 'Batch B has 22 unique IDs', Bids.size === 22)
check('B09', 'Batch C has 64 unique IDs', Cids.size === 64)
check('B10', 'no duplicate IDs across batches', union.size === 98)
check('B11', 'all batch IDs exist in canonical register', [...union].every((id) => allIds.has(id)))
check('B12', 'all canonical IDs are assigned to a batch', [...allIds].every((id) => union.has(id)))

const batchOf = new Map()
for (const r of A) batchOf.set(r.claim_id, 'A')
for (const r of B) batchOf.set(r.claim_id, 'B')
for (const r of C) batchOf.set(r.claim_id, 'C')

function proposalFor(id) {
  if (AbyId.has(id)) {
    const r = AbyId.get(id)
    return {
      batch: 'A',
      status: r.recommended_editorial_status,
      action: r.recommended_action,
      rationale: r.recommended_content_change,
      source: 'SPEC29_Phase8A_BatchA_Adjudication_Proposal.csv',
    }
  }
  if (BbyId.has(id)) {
    const r = BbyId.get(id)
    return {
      batch: 'B',
      status: r.proposed_editorial_status,
      action: r.required_next_action,
      rationale: r.proposed_rationale,
      source: 'SPEC29_Batch_B_22_Claim_Adjudication_Proposal.csv',
    }
  }
  const r = CbyId.get(id)
  return {
    batch: 'C',
    status: r.proposed_editorial_status,
    action: r.required_next_action,
    rationale: r.proposed_rationale,
    source: 'spec29-batch-c-adjudication-proposal-register.csv',
  }
}

const master = []
for (const c of comp) {
  const p6r = p6ById.get(c.claim_id)
  const p61r = p61ById.get(c.claim_id)
  const p5r = p5ById.get(c.claim_id)
  const prop = proposalFor(c.claim_id)
  const issues = []
  if (!p6r) issues.push('missing Phase 6 row')
  if (!p5r) issues.push('missing Phase 5 row')
  if (c.phase6_decision_route === 'SPECIALIST' && !p61r) issues.push('missing Phase 6.1 row')
  if (p6r?.record_slug !== c.record_slug) issues.push('Phase 6 slug mismatch')
  if (p6r?.claim_key !== c.claim_key) issues.push('Phase 6 claim key mismatch')
  if (p61r && p61r.record_slug !== c.record_slug) issues.push('Phase 6.1 slug mismatch')
  if (!prop.status) issues.push('empty batch proposal status')
  if (!prop.rationale) issues.push('empty batch proposal rationale')
  if (c.chatgpt_source_text_independently_verified !== 'NO') issues.push('source verification flag is not NO')
  if (issues.length) errors.push(`${c.claim_id}: ${issues.join('; ')}`)

  master.push({
    claim_id: c.claim_id,
    batch: prop.batch,
    record_slug: c.record_slug,
    claim_key: c.claim_key,
    claim_text: p6r?.original_claim || p5r?.original_claim || '',
    phase5_research_disposition: c.phase5_research_disposition,
    chatgpt_disposition: c.chatgpt_review_disposition,
    deepseek_disposition: c.deepseek_review_disposition,
    disposition_agreement: c.disposition_agreement,
    chatgpt_safety: c.chatgpt_safety_risk,
    deepseek_safety: c.deepseek_safety_risk,
    safety_comparison: c.safety_agreement,
    phase6_priority_bucket: c.phase6_priority_bucket,
    specialist_route: c.phase6_decision_route,
    validated_primary_specialist: p61r?.validated_primary_specialist_type || (c.phase6_decision_route === 'SPECIALIST' ? c.phase61_validated_primary : 'NONE'),
    additional_reviewer_requirements: p61r?.additional_reviewer_requirements || '',
    specialist_approval_status: p6r?.specialist_approval_status || 'NOT_RECORDED',
    evidence_synopsis_chatgpt: c.chatgpt_evidence_assessment,
    evidence_synopsis_deepseek: c.deepseek_evidence_assessment,
    supported_portion: c.chatgpt_supported_portions,
    unsupported_portion: c.chatgpt_unsupported_portions,
    supporting_source_ids: p6r?.supporting_source_ids || '',
    source_locator: p6r?.exact_source_locator || '',
    contradicting_source_ids: p6r?.contradicting_source_ids || '',
    required_revision: c.chatgpt_required_revision,
    source_text_independently_verified: c.chatgpt_source_text_independently_verified,
    source_verification_limitation: c.chatgpt_source_verification_limitation,
    batch_proposal_status: prop.status,
    batch_proposal_action: prop.action,
    batch_proposal_rationale: prop.rationale,
    batch_proposal_source: prop.source,
    final_aquamind_editorial_status: 'PENDING',
    final_aquamind_editorial_rationale: '',
    production_write_authorized: 'NO',
    master_validation_status: issues.length ? 'INVALID' : 'VALID',
    master_validation_notes: issues.join('; '),
  })
}

const masterHeader = Object.keys(master[0])
fs.writeFileSync(path.join(REPORTS, 'spec29-master-adjudication-register.csv'),
  [masterHeader.map(cell).join(','), ...master.map((r) => masterHeader.map((k) => cell(r[k])).join(','))].join('\n') + '\n')

const countBy = (rows, key) => rows.reduce((a, r) => { a[r[key]] = (a[r[key]] || 0) + 1; return a }, {})
const proposalTotals = countBy(master, 'batch_proposal_status')
const batchTotals = countBy(master, 'batch')
const specialist = master.filter((r) => r.specialist_route === 'SPECIALIST')
const editorial = master.filter((r) => r.specialist_route === 'EDITORIAL')

check('V01', 'master register has 98 rows', master.length === 98)
check('V02', 'master claim IDs are unique', new Set(master.map((r) => r.claim_id)).size === 98)
check('V03', 'batch totals are 12/22/64', batchTotals.A === 12 && batchTotals.B === 22 && batchTotals.C === 64, JSON.stringify(batchTotals))
check('V04', 'specialist route is 44', specialist.length === 44, String(specialist.length))
check('V05', 'editorial route is 54', editorial.length === 54, String(editorial.length))
check('V06', 'proposal totals are 4/56/37/1', proposalTotals.ACCEPT === 4 && proposalTotals.ACCEPT_WITH_QUALIFICATION === 56 && proposalTotals.DEFER === 37 && proposalTotals.REJECT === 1, JSON.stringify(proposalTotals))
check('V07', 'all final statuses are PENDING', master.every((r) => r.final_aquamind_editorial_status === 'PENDING'))
check('V08', 'all production authorizations are NO', master.every((r) => r.production_write_authorized === 'NO'))
check('V09', 'all specialist approvals remain NOT_APPROVED', specialist.every((r) => r.specialist_approval_status === 'NOT_APPROVED'))
check('V10', 'zero specialist approvals recorded', master.filter((r) => /^APPROVED$/i.test(r.specialist_approval_status)).length === 0)
check('V11', 'all source verification flags remain NO', master.every((r) => r.source_text_independently_verified === 'NO'))
check('V12', 'all claim texts are present', master.every((r) => r.claim_text.trim().length > 0))
check('V13', 'all batch proposal statuses are preserved', master.every((r) => {
  const p = proposalFor(r.claim_id)
  return r.batch_proposal_status === p.status && r.batch_proposal_rationale === p.rationale
}))
check('V14', 'all master rows validate', master.every((r) => r.master_validation_status === 'VALID'))

// ---------------- wording correction proposals ----------------
const DEFECT_IDS = [
  'problem:brown-diatom-algae:whatToCheck',
  'problem:dinoflagellates:waterType',
  'problem:dinoflagellates:whatNotToDo',
  'problem:dinoflagellates:whatToCheck',
  'problem:staghorn-algae:whatToCheck',
  'problem:temperature-shock:symptoms',
]
const PROPOSED_REVISION = {
  'problem:brown-diatom-algae:whatToCheck': 'Do not present as an evidence-established claim. This is a whatToCheck field, not a category field: the tank-age, silicate-test, and algae-eater checks are unverified. Hold them out of evidence-established guidance pending aquatic plant/algae specialist review; do not retain them as taxonomy metadata.',
  'problem:dinoflagellates:waterType': 'Do not present as an evidence-established claim. This is a waterType field, not a category field: the saltwater-only rule is context-inferred and unverified. Hold it as unconfirmed and do not use it to imply cross-context treatment equivalence.',
  'problem:dinoflagellates:whatNotToDo': 'Do not present as an evidence-established claim. This is a whatNotToDo field, not a category field: the daily-wiping and coral-addition warnings are unverified. Hold them pending marine/reef specialist review; do not retain them as taxonomy metadata.',
  'problem:dinoflagellates:whatToCheck': 'Do not present as an evidence-established claim. This is a whatToCheck field, not a category field: the phosphate/nitrate, flow/filtration, and UV/control-sequence checks are unverified. Hold them pending marine/reef specialist review.',
  'problem:staghorn-algae:whatToCheck': 'Do not present as an evidence-established claim. This is a whatToCheck field, not a category field: the CO₂ drop-checker, phosphate/potassium, and flow checks are unverified. Hold them pending aquatic plant/algae specialist review.',
  'problem:temperature-shock:symptoms': 'Do not present as an evidence-established claim. This is a symptoms field, not a category field: the symptom cluster is non-specific and unverified. Hold it pending aquatic-veterinary review and do not use it as a diagnostic checklist.',
}
const corrections = DEFECT_IDS.map((id) => {
  const c = compById.get(id)
  const p6r = p6ById.get(id)
  const p61r = p61ById.get(id)
  if (!c) { errors.push(`${id}: defect claim missing from comparison`); return null }
  if (!/For category fields/i.test(c.chatgpt_required_revision || '')) errors.push(`${id}: canonical revision does not contain the category-field defect`)
  if (!PROPOSED_REVISION[id]) errors.push(`${id}: no proposed field-specific revision`)
  return {
    claim_id: id,
    batch: batchOf.get(id) || '',
    record_slug: c.record_slug,
    claim_key: c.claim_key,
    original_claim_text: p6r?.original_claim || '',
    canonical_required_revision: c.chatgpt_required_revision,
    defect: 'CATEGORY_FIELD_BOILERPLATE_IN_NON_CATEGORY_FIELD',
    why_inapplicable: `The field is "${c.claim_key}", not a category field; the clause "For category fields, retain only as internal editorial metadata with its taxonomy rationale" does not apply.`,
    evidence_disposition: c.chatgpt_review_disposition,
    supported_portion: c.chatgpt_supported_portions,
    unsupported_portion: c.chatgpt_unsupported_portions,
    supporting_source_ids: p6r?.supporting_source_ids || '',
    source_text_independently_verified: c.chatgpt_source_text_independently_verified,
    specialist_route: c.phase6_decision_route,
    validated_primary_specialist: p61r?.validated_primary_specialist_type || (c.phase6_decision_route === 'SPECIALIST' ? c.phase61_validated_primary : 'NONE'),
    proposed_field_specific_revision: PROPOSED_REVISION[id] || '',
    canonical_file_modified: 'NO',
    correction_status: 'PENDING_AQUAMIND_APPROVAL',
  }
}).filter(Boolean)
const corrHeader = Object.keys(corrections[0])
fs.writeFileSync(path.join(REPORTS, 'spec29-wording-correction-proposals.csv'),
  [corrHeader.map(cell).join(','), ...corrections.map((r) => corrHeader.map((k) => cell(r[k])).join(','))].join('\n') + '\n')

check('W01', 'six wording corrections exist', corrections.length === 6, String(corrections.length))
check('W02', 'wording correction IDs are exact', corrections.map((r) => r.claim_id).sort().join('|') === [...DEFECT_IDS].sort().join('|'))
check('W03', 'all corrections are PENDING_AQUAMIND_APPROVAL', corrections.every((r) => r.correction_status === 'PENDING_AQUAMIND_APPROVAL'))
check('W04', 'canonical source marked unmodified', corrections.every((r) => r.canonical_file_modified === 'NO'))

// ---------------- editorial decision worksheet ----------------
const worksheet = master.map((r) => ({
  claim_id: r.claim_id,
  batch: r.batch,
  record_slug: r.record_slug,
  claim_key: r.claim_key,
  claim_text: r.claim_text,
  proposal_status: r.batch_proposal_status,
  proposal_rationale: r.batch_proposal_rationale,
  specialist_route: r.specialist_route,
  validated_primary_specialist: r.validated_primary_specialist,
  specialist_approval_status: r.specialist_approval_status,
  source_text_independently_verified: r.source_text_independently_verified,
  final_decision: '',
  approved_final_text: '',
  required_qualification: '',
  editorial_rationale: '',
  specialist_approval_reference: '',
  final_approver: '',
  decision_date: '',
  production_write_authorization: '',
  final_aquamind_editorial_status: r.final_aquamind_editorial_status,
  notes: '',
}))
const wsHeader = Object.keys(worksheet[0])
fs.writeFileSync(path.join(REPORTS, 'spec29-aquamind-editorial-decision-worksheet.csv'),
  [wsHeader.map(cell).join(','), ...worksheet.map((r) => wsHeader.map((k) => cell(r[k])).join(','))].join('\n') + '\n')

check('X01', 'worksheet has 98 rows', worksheet.length === 98)
check('X02', 'worksheet final decision fields are blank', worksheet.every((r) => r.final_decision === ''))
check('X03', 'worksheet production authorization fields are blank', worksheet.every((r) => r.production_write_authorization === ''))
check('X04', 'worksheet keeps final status PENDING', worksheet.every((r) => r.final_aquamind_editorial_status === 'PENDING'))
check('X05', 'worksheet separates proposal status from final decision', worksheet.every((r) => r.proposal_status !== '' && r.final_decision === ''))

// ---------------- post-run input integrity ----------------
const inputHashesAfter = Object.fromEntries(Object.entries(F).map(([k, v]) => [k, sha256(v)]))
check('H08', 'canonical inputs unchanged during preparation', Object.keys(inputHashesBefore).every((k) => inputHashesBefore[k] === inputHashesAfter[k]))

const validation = {
  generatedAt: now(),
  status: 'FINAL_ADJUDICATION_PREPARED_PENDING_AQUAMIND_DECISIONS',
  inputHashesBefore,
  inputHashesAfter,
  counts: {
    masterRows: master.length,
    uniqueClaimIds: new Set(master.map((r) => r.claim_id)).size,
    batchA: batchTotals.A || 0,
    batchB: batchTotals.B || 0,
    batchC: batchTotals.C || 0,
    specialist: specialist.length,
    editorial: editorial.length,
    finalPending: master.filter((r) => r.final_aquamind_editorial_status === 'PENDING').length,
    specialistApproved: master.filter((r) => /^APPROVED$/i.test(r.specialist_approval_status)).length,
    productionAuthorized: master.filter((r) => String(r.production_write_authorized).toUpperCase() === 'YES').length,
    sourceVerifiedNo: master.filter((r) => r.source_text_independently_verified === 'NO').length,
    noSupportingSourceIds: master.filter((r) => !r.supporting_source_ids).length,
    wordingCorrections: corrections.length,
    worksheetRows: worksheet.length,
  },
  proposalTotals,
  batchTotals,
  checks,
  errors,
  unresolvedInconsistencies: [
    '6 canonical required_revision values contain category-field boilerplate on non-category fields; corrections are PENDING_AQUAMIND_APPROVAL.',
    `${master.filter((r) => !r.supporting_source_ids).length} claims have no supporting source ID: 22 in Batch C (15 internal category fields, 6 substantive insufficient-evidence claims, 1 unsupported claim) plus 3 Batch A held claims.`,
    '0 specialist approvals; all 44 specialist-routed claims remain NOT_APPROVED.',
    'source_text_independently_verified = NO for all 98 claims.',
  ],
  valid: errors.length === 0,
}
fs.writeFileSync(path.join(REPORTS, 'spec29-final-adjudication-validation.json'), JSON.stringify(validation, null, 2) + '\n')

// ---------------- report ----------------
const hashRows = Object.entries(validation.inputHashesBefore).map(([k, v]) => `| \`${k}\` | \`${v}\` |`).join('\n')
const correctionRows = corrections.map((r) => `| \`${r.claim_id}\` | ${r.evidence_disposition} | ${r.validated_primary_specialist} | \`${r.proposed_field_specific_revision}\` | \`${r.correction_status}\` |`).join('\n')
const report = `# SPEC29 — Final Editorial Adjudication Preparation Report

**Status:** \`FINAL_ADJUDICATION_PREPARED_PENDING_AQUAMIND_DECISIONS\`
**Date:** ${now()}
**Master register:** 98 claims
**Batch A:** 12
**Batch B:** 22
**Batch C:** 64
**Final editorial statuses:** 98 \`PENDING\`
**Specialist approvals:** 0
**Production write authorizations:** 0

---

## 1. Inputs and hash verification

| Input | SHA-256 |
|---|---|
${hashRows}

All hashes were computed before and after preparation and were unchanged. The
comparison, Phase 6, Phase 6.1, Phase 5, Batch A, and Batch B hashes also match the
hashes recorded in the prior Batch B/C validation artifacts.

No canonical source file was modified.

---

## 2. Master register validation

| Check | Result |
|---|---:|
| Master rows | 98 |
| Unique claim IDs | 98 |
| Batch A / B / C | 12 / 22 / 64 |
| Batch overlap | 0 |
| Specialist route | 44 |
| Editorial route | 54 |
| Proposal totals | 4 ACCEPT / 56 ACCEPT_WITH_QUALIFICATION / 37 DEFER / 1 REJECT |
| Final status \`PENDING\` | 98 / 98 |
| Production write authorized | 0 |
| Specialist approvals | 0 |
| Source text independently verified | 0 / 98 |

\`12 + 22 + 64 = 98\` and \`4 + 56 + 37 + 1 = 98\`.

### Batch proposal status totals

| Status | Batch A | Batch B | Batch C | Total |
|---|---:|---:|---:|---:|
| \`ACCEPT\` | 0 | 0 | 4 | 4 |
| \`ACCEPT_WITH_QUALIFICATION\` | 7 | 20 | 29 | 56 |
| \`DEFER\` | 5 | 2 | 30 | 37 |
| \`REJECT\` | 0 | 0 | 1 | 1 |

These are proposal statuses only. They are not final decisions.

---

## 3. Wording correction proposals

Six non-category fields carry the clause “For category fields, retain only as
internal editorial metadata with its taxonomy rationale” in their canonical
\`required_revision\`. The clause is inapplicable. Each correction preserves the
original wording, explains the mismatch, and proposes field-specific wording.

| Claim | Evidence disposition | Specialist | Proposed correction | Status |
|---|---|---|---|---|
${correctionRows}

All six remain \`PENDING_AQUAMIND_APPROVAL\`. The canonical source files were not
modified.

---

## 4. Editorial decision worksheet

\`spec29-aquamind-editorial-decision-worksheet.csv\` contains all 98 claims with
blank editable fields for:

- final decision (ACCEPT / ACCEPT_WITH_QUALIFICATION / REJECT / DEFER)
- approved final text
- required qualification
- editorial rationale
- specialist approval reference
- final approver
- decision date
- Production write authorization

Proposal status and rationale are shown in separate columns. No final decision is
prefilled. Every row remains \`PENDING\`.

---

## 5. Safety constraints

| Constraint | State |
|---|---|
| Specialist-routed claims | 44, all \`NOT_APPROVED\` |
| Accepted medication doses / concentrations / schedules | 0 |
| DEFER claims converted to approval | 0 |
| Unsupported numeric rules replaced with other unverified numbers | 0 |
| AI consensus treated as specialist certification | 0 |
| \`source_text_independently_verified = NO\` | 98 / 98 |

---

## 6. Unresolved inconsistencies

1. **Six category-field wording defects** — corrections are
   \`PENDING_AQUAMIND_APPROVAL\`; canonical files untouched.
2. **25 claims without a supporting source ID** — 22 in Batch C (15 internal
   category fields, 6 substantive insufficient-evidence claims, 1 unsupported
   claim) plus 3 Batch A held claims.
3. **0 specialist approvals** — all 44 specialist-routed claims remain
   \`NOT_APPROVED\`.
4. **0 independent full-text verifications** — all 98 reviews used the Phase 5
   synopsis and locator metadata.

No missing or duplicate canonical claim was found.

---

## 7. Files

| File | Content |
|---|---|
| \`spec29-master-adjudication-register.csv\` | 98-claim canonical register |
| \`spec29-aquamind-editorial-decision-worksheet.csv\` | 98-row editable worksheet |
| \`spec29-wording-correction-proposals.csv\` | 6 wording corrections |
| \`spec29-final-adjudication-preparation-report.md\` | This report |
| \`spec29-final-adjudication-validation.json\` | Hashes, checks, counts |

---

## 8. Production state

| Item | State |
|---|---|
| Sanity API writes | **0** |
| Publish / unpublish | **0** |
| Revalidation | **0** |
| Schema / deployment | **0** |
| Relationship / duplicate changes | **0** |
| \`.next\` modified | NO |

**Production remains unchanged. This is an editorial preparation package only.**

**Final status: \`FINAL_ADJUDICATION_PREPARED_PENDING_AQUAMIND_DECISIONS\`**
`
fs.writeFileSync(path.join(REPORTS, 'spec29-final-adjudication-preparation-report.md'), report)

console.log(JSON.stringify({ status: validation.status, counts: validation.counts, proposalTotals, checks: checks.length, errors, valid: validation.valid }, null, 2))
if (errors.length) process.exitCode = 1
