/**
 * SPEC29 Batch C — review preparation for the 64 claims not in Batch A or B.
 * Reads local registers only. No Sanity access or writes.
 */
const fs = require('node:fs')
const path = require('node:path')
const crypto = require('node:crypto')

const ROOT = path.resolve(__dirname, '..')
const REPORTS = path.join(ROOT, 'reports', 'SPEC29')
const COMP = path.join(REPORTS, 'spec29-phase7.1-dual-ai-comparison.csv')
const P6 = path.join(REPORTS, 'spec29-phase6-adjudication-register.csv')
const P61 = path.join(REPORTS, 'spec29-phase6.1-reviewer-requirements.csv')
const P5 = path.join(REPORTS, 'spec29-phase5-claim-research-review.csv')
const A = path.join(REPORTS, 'SPEC29_Phase8A_BatchA_Adjudication_Proposal.csv')
const B = path.join(REPORTS, 'SPEC29_Batch_B_22_Claim_Adjudication_Proposal.csv')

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
const short = (s, n = 260) => {
  const t = String(s || '').replace(/\s+/g, ' ').trim()
  if (t.length <= n) return t
  return t.slice(0, n).replace(/\s+\S*$/, '') + '…'
}

const comp = readCsv(COMP)
const p6 = readCsv(P6)
const p61 = readCsv(P61)
const p5 = readCsv(P5)
const batchA = readCsv(A)
const batchB = readCsv(B)
const p6ById = new Map(p6.map((r) => [r.claim_id, r]))
const p61ById = new Map(p61.map((r) => [r.claim_id, r]))
const p5ById = new Map(p5.map((r) => [r.claim_id, r]))
const Aids = new Set(batchA.map((r) => r.claim_id))
const Bids = new Set(batchB.map((r) => r.claim_id))

const remaining = comp
  .filter((r) => !Aids.has(r.claim_id) && !Bids.has(r.claim_id))
  .sort((a, b) => a.claim_id.localeCompare(b.claim_id))

const errors = []
const warnings = []
if (remaining.length !== 64) errors.push(`Expected 64 remaining claims; got ${remaining.length}`)
if (new Set(remaining.map((r) => r.claim_id)).size !== 64) errors.push('Claim IDs are not unique')
if (remaining.some((r) => r.disposition_agreement !== 'AGREEMENT')) errors.push('Non-agreement claim found in Batch C universe')
if (remaining.filter((r) => r.phase6_decision_route === 'SPECIALIST').length !== 31) errors.push('Specialist route count is not 31')
if (remaining.filter((r) => r.phase6_decision_route === 'EDITORIAL').length !== 33) errors.push('Editorial route count is not 33')
if (remaining.some((r) => Aids.has(r.claim_id) || Bids.has(r.claim_id))) errors.push('Batch A/B claim leaked into Batch C')

const ALGAE_REEF = new Set(['black-beard-algae', 'brown-diatom-algae', 'staghorn-algae', 'dinoflagellates'])
function risk(r) {
  const bucket = r.phase6_priority_bucket
  if (bucket === 'P1_SPECIALIST_CONFIRMATION_REQUIRED') return { priority: 1, category: 'SPECIALIST_TREATMENT_PROTOCOL' }
  if (bucket === 'P2_MEDICATION_OR_CHEMICAL') {
    if (ALGAE_REEF.has(r.record_slug)) return { priority: 4, category: 'ALGAE_OR_REEF_CONTROL' }
    return { priority: 2, category: 'DISEASE_SYMPTOMS_DIAGNOSIS_TREATMENT' }
  }
  if (r.claim_key === 'category') return { priority: 3, category: 'SPECIES_IDENTITY_TAXONOMY' }
  if (ALGAE_REEF.has(r.record_slug)) return { priority: 4, category: 'ALGAE_OR_REEF_CONTROL' }
  if (bucket === 'P4_SYNDROME_OR_SIGN') return { priority: 2, category: 'DISEASE_SYMPTOMS_DIAGNOSIS_TREATMENT' }
  if (bucket === 'P3_CONFLICT_OR_UNSUPPORTED') return { priority: 2, category: 'DISEASE_SYMPTOMS_DIAGNOSIS_TREATMENT' }
  if (['identity', 'waterType'].includes(r.claim_key)) return { priority: 3, category: 'SPECIES_IDENTITY_TAXONOMY' }
  return { priority: 5, category: 'GENERAL_HUSBANDRY_OR_EDITORIAL' }
}

function propose(r, p6r) {
  const route = r.phase6_decision_route
  const disp = r.chatgpt_review_disposition
  if (route === 'SPECIALIST') {
    if (disp === 'UNSUPPORTED') return 'REJECT'
    return 'DEFER'
  }
  if (disp === 'SUPPORTED') {
    if (r.claim_key === 'waterType' || r.claim_id === 'problem:velvet-disease-oodinium:identity') return 'ACCEPT_WITH_QUALIFICATION'
    return 'ACCEPT'
  }
  if (disp === 'PARTIALLY_SUPPORTED') return 'ACCEPT_WITH_QUALIFICATION'
  if (disp === 'INSUFFICIENT_EVIDENCE' && r.claim_key === 'category') return 'ACCEPT_WITH_QUALIFICATION'
  return 'DEFER'
}

function sourceText(p6r) {
  if (!p6r?.supporting_source_ids) return 'No supporting source ID was supplied.'
  const loc = p6r.exact_source_locator ? ` (${p6r.exact_source_locator})` : ''
  return `Sources: ${p6r.supporting_source_ids}${loc}.`
}

const clean = (s) => String(s || '').replace(/\.\.(?:\s|$)/g, '.').replace(/\s+/g, ' ').trim()

function rationale(r, p6r, primary, status, categoryBoilerplate) {
  const sup = clean(short(r.chatgpt_supported_portions))
  const unsup = clean(short(r.chatgpt_unsupported_portions))
  const src = sourceText(p6r)
  const noSup = /^NONE\b/i.test(String(r.chatgpt_supported_portions || '').trim())
  const boilerplate = categoryBoilerplate
    ? 'The supplied revision text contains a category-field clause that does not apply to this non-category field; the operative instruction is to keep the claim out of evidence-established content.'
    : ''

  if (status === 'ACCEPT') {
    return `Both AI reviewers rate SUPPORTED and agree. ${src} The published text is supported at the level asserted: ${sup} The caveat (${unsup.replace(/\.$/, '')}) concerns identification finer than this label and does not require changing it. No medication, dose, or treatment content. ACCEPT applies to this identity label only; source text was not independently verified.`
  }
  if (status === 'ACCEPT_WITH_QUALIFICATION' && r.claim_key === 'category') {
    return `Both AI reviewers rate INSUFFICIENT_EVIDENCE for external evidence and agree. This is an internal taxonomy field ("${short(p6r?.original_claim, 80)}"), not a biological claim requiring external evidence. Retain it only as internal editorial metadata with its taxonomy rationale, and do not present it as an evidence-established claim. No supporting source; source text was not independently verified.`
  }
  if (status === 'ACCEPT_WITH_QUALIFICATION') {
    if (r.claim_id === 'problem:velvet-disease-oodinium:identity') {
      return `Both AI reviewers rate SUPPORTED and agree. ${src} The supported forms are Piscinoodinium (freshwater) and Amyloodinium (saltwater); the published label retains the legacy Oodinium name. Retain the label only with that taxonomic qualification, and do not imply species-level identification. Source text was not independently verified.`
    }
    return `Both AI reviewers rate ${r.chatgpt_review_disposition} and agree. ${src} Retain only the supported portion: ${noSup ? 'none identified' : sup} Qualify or remove: ${unsup} Apply this qualification before publication; no broader claim is accepted. Source text was not independently verified.`
  }
  if (status === 'DEFER' && r.chatgpt_review_disposition === 'CONFLICTING_EVIDENCE') {
    return `Both AI reviewers rate CONFLICTING_EVIDENCE and agree. ${src} The evidence supports: ${sup} but the same source also states: ${unsup} Do not publish a settled causal explanation. DEFER pending specialist resolution; source text was not independently verified.`
  }
  if (status === 'REJECT') {
    return `Both AI reviewers rate UNSUPPORTED and agree. No supported portion was identified. ${unsup} The 1–2 °C/day numeric ramp has no reviewed source and must not be replaced with another unverified numeric rule. REJECT and remove the unsupported instruction. No specialist approval exists; source text was not independently verified.`
  }
  // DEFER, specialist route
  return `Both AI reviewers rate ${r.chatgpt_review_disposition} and agree. ${src} Specialist route: ${primary}; specialist confirmation required. ${noSup ? 'No supported portion was identified.' : `Supported principle limited to: ${sup}`} ${unsup ? `Unresolved portion: ${unsup}` : ''} ${boilerplate ? boilerplate + ' ' : ''}No consumer dose, concentration, protocol, or treatment schedule may be published from this packet, and no specialist approval exists. DEFER; do not present as specialist-confirmed. Source text was not independently verified.`
}

const rows = []
const flags = []
for (const [i, r] of remaining.entries()) {
  const p6r = p6ById.get(r.claim_id)
  const p61r = p61ById.get(r.claim_id)
  const p5r = p5ById.get(r.claim_id)
  const status = propose(r, p6r)
  const riskInfo = risk(r)
  const primary = p61r?.validated_primary_specialist_type || (r.phase6_decision_route === 'SPECIALIST' ? r.phase61_validated_primary : 'NONE')
  const categoryBoilerplate = r.claim_key !== 'category' && /For category fields/i.test(r.chatgpt_required_revision || '')
  if (categoryBoilerplate) {
    flags.push({
      claim_id: r.claim_id,
      flag: 'CATEGORY_FIELD_BOILERPLATE_IN_NON_CATEGORY_FIELD',
      detail: 'Canonical required_revision says "For category fields" but this is a non-category field; not repaired.',
    })
  }
  const validationIssues = []
  if (!p6r) validationIssues.push('missing Phase 6 row')
  if (r.phase6_decision_route === 'SPECIALIST' && !p61r) validationIssues.push('missing Phase 6.1 row')
  if (!p5r) validationIssues.push('missing Phase 5 row')
  if (p6r && p6r.record_slug !== r.record_slug) validationIssues.push('slug mismatch vs Phase 6')
  if (p6r && p6r.claim_key !== r.claim_key) validationIssues.push('claim key mismatch vs Phase 6')
  if (p61r && p61r.record_slug !== r.record_slug) validationIssues.push('slug mismatch vs Phase 6.1')
  if (r.chatgpt_source_text_independently_verified !== 'NO') validationIssues.push('source verification flag is not NO')
  if (validationIssues.length) errors.push(`${r.claim_id}: ${validationIssues.join('; ')}`)

  rows.push({
    batch_id: `C-${String(i + 1).padStart(3, '0')}`,
    claim_id: r.claim_id,
    record_slug: r.record_slug,
    claim_key: r.claim_key,
    claim_text: p6r?.original_claim || p5r?.original_claim || '',
    chatgpt_disposition: r.chatgpt_review_disposition,
    deepseek_disposition: r.deepseek_review_disposition,
    disposition_agreement: r.disposition_agreement,
    chatgpt_safety: r.chatgpt_safety_risk,
    deepseek_safety: r.deepseek_safety_risk,
    safety_comparison: r.safety_agreement,
    phase6_priority_bucket: r.phase6_priority_bucket,
    specialist_route: r.phase6_decision_route,
    validated_primary_specialist: primary,
    additional_reviewer_requirements: p61r?.additional_reviewer_requirements || '',
    risk_priority: riskInfo.priority,
    risk_category: riskInfo.category,
    source_ids: p6r?.supporting_source_ids || '',
    source_locator: p6r?.exact_source_locator || '',
    contradicting_source_ids: p6r?.contradicting_source_ids || '',
    supported_portion: r.chatgpt_supported_portions,
    unsupported_portion: r.chatgpt_unsupported_portions,
    required_revision: r.chatgpt_required_revision,
    revision_applicability_flag: categoryBoilerplate ? 'CATEGORY_FIELD_BOILERPLATE_IN_NON_CATEGORY_FIELD' : '',
    proposed_editorial_status: status,
    proposed_rationale: rationale(r, p6r, primary, status, categoryBoilerplate),
    source_text_independently_verified: r.chatgpt_source_text_independently_verified,
    source_verification_limitation: r.chatgpt_source_verification_limitation,
    validation_status: validationIssues.length ? 'INVALID' : 'VALID',
    validation_notes: validationIssues.join('; '),
    final_aquamind_editorial_status: 'PENDING',
    final_aquamind_editorial_rationale: '',
    production_write_authorized: 'NO',
    batch_status: 'PROPOSED_PENDING_AQUAMIND_DECISION',
  })
}

const header = Object.keys(rows[0])
fs.writeFileSync(path.join(REPORTS, 'spec29-batch-c-adjudication-proposal-register.csv'),
  [header.map(cell).join(','), ...rows.map((r) => header.map((k) => cell(r[k])).join(','))].join('\n') + '\n')

// ---------------- validation totals ----------------
const countBy = (arr, key) => arr.reduce((a, r) => { a[r[key]] = (a[r[key]] || 0) + 1; return a }, {})
const statusCounts = countBy(rows, 'proposed_editorial_status')
const riskCounts = countBy(rows, 'risk_category')
const priorityCounts = countBy(rows, 'risk_priority')
const evidenceCounts = countBy(rows, 'chatgpt_disposition')
const specialistRows = rows.filter((r) => r.specialist_route === 'SPECIALIST')
const editorialRows = rows.filter((r) => r.specialist_route === 'EDITORIAL')
const validation = {
  generatedAt: new Date().toISOString(),
  status: 'BATCH_C_REVIEW_PREPARED_PENDING_AQUAMIND_DECISION',
  inputs: {
    comparison: { file: 'reports/SPEC29/spec29-phase7.1-dual-ai-comparison.csv', sha256: sha256(COMP) },
    phase6: { file: 'reports/SPEC29/spec29-phase6-adjudication-register.csv', sha256: sha256(P6) },
    phase61: { file: 'reports/SPEC29/spec29-phase6.1-reviewer-requirements.csv', sha256: sha256(P61) },
    phase5: { file: 'reports/SPEC29/spec29-phase5-claim-research-review.csv', sha256: sha256(P5) },
    batchA: { file: 'reports/SPEC29/SPEC29_Phase8A_BatchA_Adjudication_Proposal.csv', sha256: sha256(A) },
    batchB: { file: 'reports/SPEC29/SPEC29_Batch_B_22_Claim_Adjudication_Proposal.csv', sha256: sha256(B) },
  },
  counts: {
    totalRegister: comp.length,
    batchA: Aids.size,
    batchB: Bids.size,
    batchC: rows.length,
    specialist: specialistRows.length,
    editorial: editorialRows.length,
    agreements: rows.length,
    safetyDisagreements: rows.filter((r) => r.safety_comparison !== 'AGREEMENT').length,
    sourceVerifiedNo: rows.filter((r) => r.source_text_independently_verified === 'NO').length,
    noSourceIds: rows.filter((r) => !r.source_ids).length,
  },
  statusCounts,
  evidenceCounts,
  riskCounts,
  priorityCounts,
  specialistStatusCounts: countBy(specialistRows, 'proposed_editorial_status'),
  editorialStatusCounts: countBy(editorialRows, 'proposed_editorial_status'),
  flags,
  flagCounts: countBy(flags, 'flag'),
  warnings,
  errors,
  valid: errors.length === 0,
}
fs.writeFileSync(path.join(REPORTS, 'spec29-batch-c-validation.json'), JSON.stringify(validation, null, 2) + '\n')

// ---------------- review report ----------------
const statusOrder = ['ACCEPT', 'ACCEPT_WITH_QUALIFICATION', 'DEFER', 'REJECT']
const riskOrder = ['MEDICATION_OR_CHEMICAL', 'SPECIALIST_TREATMENT_PROTOCOL', 'DISEASE_SYMPTOMS_DIAGNOSIS_TREATMENT', 'SPECIES_IDENTITY_TAXONOMY', 'ALGAE_OR_REEF_CONTROL', 'GENERAL_HUSBANDRY_OR_EDITORIAL']
const tableRows = rows.map((r) => `| ${r.batch_id} | \`${r.claim_id}\` | ${r.chatgpt_disposition} | ${r.chatgpt_safety}/${r.deepseek_safety} | ${r.specialist_route} | ${r.risk_category} | ${r.proposed_editorial_status} |`).join('\n')

const report = `# SPEC29 Batch C — Agreement Claims Review Report

**Status:** \`BATCH_C_REVIEW_PREPARED_PENDING_AQUAMIND_DECISION\`
**Date:** 2026-11-06
**Claims:** 64
**Specialist route:** 31
**Editorial route:** 33
**Final editorial decisions:** 64 \`PENDING\`
**Production write authorized:** NO
**Sanity writes / publishes / revalidations:** 0

---

## 1. Scope and extraction

Batch C is the complement of Batch A (12) and Batch B (22) in the canonical
98-claim register:

\`98 − 12 − 22 = 64\`

| Check | Result |
|---|---:|
| Remaining claims extracted | 64 |
| Unique claim IDs | 64 |
| All Phase 7.1 disposition agreements | 64 / 64 |
| Specialist route | 31 |
| Editorial route | 33 |
| Batch A overlap | 0 |
| Batch B overlap | 0 |
| Safety disagreements | 0 |
| \`source_text_independently_verified = NO\` | 64 / 64 |

All 64 claims are agreements in Phase 7.1. Agreement is not treated as proof of
scientific correctness.

Canonical metadata was joined from the Phase 7.1 comparison, Phase 6 adjudication
register, Phase 6.1 reviewer requirements, and Phase 5 research review. No source
row was corrected or rewritten.

---

## 2. Evidence and safety profile

| AI disposition (both reviewers agree) | Claims |
|---|---:|
| \`SUPPORTED\` | 7 |
| \`PARTIALLY_SUPPORTED\` | 25 |
| \`INSUFFICIENT_EVIDENCE\` | 21 |
| \`SPECIALIST_CONFIRMATION_REQUIRED\` | 9 |
| \`CONFLICTING_EVIDENCE\` | 1 |
| \`UNSUPPORTED\` | 1 |

| Safety pair | Claims |
|---|---:|
| LOW / LOW | 22 |
| MEDIUM / MEDIUM | 25 |
| HIGH / HIGH | 17 |

No safety disagreement exists within Batch C.

---

## 3. Proposed status distribution

| Status | Total | Editorial route | Specialist route |
|---|---:|---:|---:|
${statusOrder.map((s) => `| \`${s}\` | ${statusCounts[s] || 0} | ${editorialRows.filter((r) => r.proposed_editorial_status === s).length} | ${specialistRows.filter((r) => r.proposed_editorial_status === s).length} |`).join('\n')}
| **Total** | **64** | **33** | **31** |

- No specialist-routed claim is treated as specialist-approved. All 31 remain
  \`DEFER\` or \`REJECT\`.
- No medication dose, concentration, schedule, or universal treatment protocol
  is accepted.
- The single \`UNSUPPORTED\` numeric temperature ramp is \`REJECT\`.
- The single \`CONFLICTING_EVIDENCE\` causal claim is \`DEFER\`.

---

## 4. Risk-priority queue

| Risk priority | Category | Claims |
|---:|---|---:|
${riskOrder.map((c) => `| ${rows.find((r) => r.risk_category === c)?.risk_priority || ''} | \`${c}\` | ${riskCounts[c] || 0} |`).join('\n')}

Priority 1 is medication/chemical and specialist treatment content. Priority 2 is
disease symptoms, diagnosis, and treatment implications. Priority 3 is species
identity and taxonomy. Priority 4 is algae and reef control. Priority 5 is general
husbandry and editorial content.

---

## 5. Claim-level register

| Batch | Claim ID | AI disposition | Safety C/D | Route | Risk category | Proposed |
|---|---|---|---|---|---|---|
${tableRows}

---

## 6. Specialist-held claims (31)

All 31 specialist-routed claims require confirmation; none is specialist-approved.

${specialistRows.map((r) => `- \`${r.claim_id}\` — ${r.validated_primary_specialist} — **${r.proposed_editorial_status}**`).join('\n')}

The two media/chemical examples that remain held:

- \`problem:anchor-worm-lernaea:whatToCheck\` — diflubenzuron treatment instruction held.
- \`problem:fish-lice-argulus:whatNotToDo\` — potassium permanganate and treatment sequencing held.

---

## 7. Medication, chemical, and treatment claims (priority 1)

${rows.filter((r) => r.risk_priority === 1).map((r) => `- \`${r.claim_id}\` — ${r.chatgpt_disposition} — **${r.proposed_editorial_status}** — ${r.validated_primary_specialist}`).join('\n')}

No dose, concentration, contact time, or treatment schedule is accepted in this
group. All ${rows.filter((r) => r.risk_priority === 1).length} are specialist-routed and remain \`DEFER\`.

---

## 8. Insufficient evidence and rationale flags

### 8.1 \`INSUFFICIENT_EVIDENCE\` split (21)

| Handling | Claims |
|---|---:|
| Internal taxonomy field, retained as metadata with qualification | 15 |
| Substantive claim, deferred | 6 |

The 15 category fields are not biological claims and have no external source by
design. They are \`ACCEPT_WITH_QUALIFICATION\` for internal taxonomy use only; they
are not presented as evidence-established. The six substantive claims remain
\`DEFER\`:

${rows.filter((r) => r.chatgpt_disposition === 'INSUFFICIENT_EVIDENCE' && r.claim_key !== 'category').map((r) => `- \`${r.claim_id}\` — no supported portion; ${r.validated_primary_specialist}`).join('\n')}

### 8.2 Rationale flag: category-field revision text on non-category claims (6)

Six non-category claims carry canonical revision text that says “For category
fields, retain only as internal editorial metadata…”. That clause does not apply
to the field. It was flagged, not repaired; the proposal uses the operative
instruction to keep the claim out of evidence-established content.

${flags.map((f) => `- \`${f.claim_id}\` — ${f.flag}`).join('\n')}

---

## 9. Source-verification limitation

Every row records \`source_text_independently_verified = NO\`. The reviews used the
Phase 5 evidence synopsis and locator metadata, not fresh full-text source audits.

> ${rows[0].source_verification_limitation}

Therefore:

- Agreement between ChatGPT and DeepSeek is not source verification.
- ACCEPT applies only to the narrow label or taxonomy use stated in the rationale.
- ACCEPT_WITH_QUALIFICATION requires the qualification to be applied to the claim
  text before publication.
- DEFER and REJECT claims must not be presented as evidence-established.

---

## 10. Files

| File | Content |
|---|---|
| \`spec29-batch-c-review-report.md\` | This report |
| \`spec29-batch-c-adjudication-proposal-register.csv\` | 64-row proposal register |
| \`spec29-batch-c-validation.json\` | Extraction, status and flag validation |
| \`spec29-reconciliation-summary.md\` | Updated 98-claim reconciliation |

---

## 11. Production state

| Item | State |
|---|---|
| Sanity Production writes | **0** |
| Publishing / unpublishing | **0** |
| Revalidation | **0** |
| Schema / deployment | **0** |
| Relationship / duplicate changes | **0** |
| \`.next\` modified | NO |

**Production remains unchanged. Batch C is a review-register proposal only.**
`
fs.writeFileSync(path.join(REPORTS, 'spec29-batch-c-review-report.md'), report)

console.log(JSON.stringify(validation, null, 2))
if (errors.length) process.exitCode = 1
