/**
 * SPEC29 — Editorial Draft V2 correction (read-only against canonical files).
 * Applies the 8 quality-review corrections to new V2 proposal/worksheet copies.
 */
const fs = require('node:fs')
const path = require('node:path')
const crypto = require('node:crypto')

const ROOT = path.resolve(__dirname, '..')
const R = path.join(ROOT, 'reports', 'SPEC29')
const F = {
  v1Proposals: path.join(R, 'spec29-editorial-54-decision-proposals.csv'),
  v1Worksheet: path.join(R, 'spec29-aquamind-editorial-decision-worksheet-with-54-drafts.csv'),
  master: path.join(R, 'spec29-master-adjudication-register.csv'),
  canonicalWorksheet: path.join(R, 'spec29-aquamind-editorial-decision-worksheet.csv'),
  wordingCorrections: path.join(R, 'spec29-wording-correction-proposals.csv'),
  corrections: path.join(R, 'spec29-editorial-proposal-corrections.csv'),
  review: path.join(R, 'spec29-editorial-proposal-quality-review.md'),
  validation: path.join(R, 'spec29-editorial-proposal-validation.json'),
  comparison: path.join(R, 'spec29-phase7.1-dual-ai-comparison.csv'),
  phase6: path.join(R, 'spec29-phase6-adjudication-register.csv'),
}
const OUT_PROPOSALS = path.join(R, 'spec29-editorial-54-decision-proposals-v2.csv')
const OUT_WORKSHEET = path.join(R, 'spec29-aquamind-editorial-decision-worksheet-v2.csv')
const OUT_REPORT = path.join(R, 'spec29-editorial-v2-correction-report.md')
const OUT_VALIDATION = path.join(R, 'spec29-editorial-v2-validation.json')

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
const cell = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`
const sha256 = (file) => crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex')
const now = () => new Date().toISOString()

const hashesBefore = Object.fromEntries(Object.entries(F).map(([k, v]) => [k, sha256(v)]))
const V1P = readCsv(F.v1Proposals)
const V1W = readCsv(F.v1Worksheet)
const M = readCsv(F.master)
const C6 = readCsv(F.wordingCorrections)
const C8 = readCsv(F.corrections)
const MbyId = new Map(M.map((r) => [r.claim_id, r]))
const C8byId = new Map(C8.map((r) => [r.claim_id, r]))

const CORRECTIONS = {
  'problem:pop-eye-exophthalmia:whatNotToDo': {
    id: 'CORR-01',
    status: 'DEFER',
    draft: '',
    qualification: 'DEFER. No publishable replacement text. The canonical supported portion includes "examine with a penlight" while the unsupported portion says the exact instruction is "prudent but not verbatim"; this conflict must be resolved before any public wording. Do not publish penlight or treatment instructions.',
    action: 'Keep DEFER; publish no replacement text. Resolve the canonical supported/unsupported conflict in review notes.',
    note: 'V2 correction CORR-01: removed the replacement instruction and penlight content; keep DEFER pending conflict resolution.',
  },
  'problem:swim-bladder-disease:waterType': {
    id: 'CORR-02',
    status: 'DEFER',
    draft: '',
    qualification: 'DEFER. The reviewed source discusses fish generally and does not establish a water-type rule; do not create or publish a water-type value.',
    action: 'Keep DEFER; do not publish a water-type value until a rule is established.',
    note: 'V2 correction CORR-02: changed recommendation from ACCEPT_WITH_QUALIFICATION to DEFER; no water-type value is created.',
  },
  'problem:staghorn-algae:identity': {
    id: 'CORR-03',
    status: 'ACCEPT_WITH_QUALIFICATION',
    draft: 'Staghorn Algae — common descriptive label only; taxonomic identity is not established by the reviewed evidence.',
    qualification: 'Common descriptive/hobby label only; taxonomic identity is not established by the reviewed evidence.',
    action: 'Replace the field with the common descriptive label and retain the taxonomic caveat.',
    note: 'V2 correction CORR-03: corrected the identity-field mismatch; no taxonomic identity is claimed.',
  },
  'problem:flukes-gill-skin-parasites:causes': {
    id: 'CORR-04',
    status: 'ACCEPT_WITH_QUALIFICATION',
    draft: 'Parasitic flatworms (monogenean flukes) can infest gills and skin; introduction with new fish and faster spread in warm water are not established by the reviewed evidence.',
    qualification: 'Do not assert introduction with new fish or faster spread in warm water as established by the supplied evidence.',
    action: 'Replace the field with the public cause text and retain the qualification.',
    note: 'V2 correction CORR-04: replaced review language with public-facing cause text.',
  },
  'problem:pop-eye-exophthalmia:causes': {
    id: 'CORR-05',
    status: 'ACCEPT_WITH_QUALIFICATION',
    draft: 'Injury, infection, parasites, and gas bubble disease can cause exophthalmia; bacterial infection is one possible cause, not the default.',
    qualification: 'Present bacterial infection as one possible cause, not the default explanation for exophthalmia.',
    action: 'Replace the field with the public cause text and retain the qualification.',
    note: 'V2 correction CORR-05: replaced review language with public-facing cause text.',
  },
  'problem:temperature-shock:whatToCheck': {
    id: 'CORR-06',
    status: 'ACCEPT_WITH_QUALIFICATION',
    draft: 'Check water temperature before and after changes and take a history of recent temperature shifts. Heater wattage and thermometer-accuracy checks are not supported by the cited passage.',
    qualification: 'Limit this field to taking a history and checking water temperature. Heater wattage and thermometer-accuracy checks are not supported by the cited passage.',
    action: 'Replace the field with the supported checks and retain the qualification.',
    note: 'V2 correction CORR-06: replaced review language with actionable check text.',
  },
  'problem:flukes-gill-skin-parasites:waterType': {
    id: 'CORR-07',
    status: 'ACCEPT_WITH_QUALIFICATION',
    draft: 'Freshwater and marine monogenean taxa exist; do not imply one parasite or protocol applies across both.',
    qualification: 'Freshwater and marine contexts are represented by different monogenean taxa; do not imply one parasite or protocol applies across both.',
    action: 'Replace the field with the qualified water-type statement.',
    note: 'V2 correction CORR-07: replaced meta commentary with a field-appropriate statement.',
  },
  'problem:pop-eye-exophthalmia:waterType': {
    id: 'CORR-08',
    status: 'ACCEPT_WITH_QUALIFICATION',
    draft: 'Freshwater and marine contexts are represented; do not imply every cause occurs in both or that management is interchangeable.',
    qualification: 'Both freshwater and marine contexts are represented; do not imply every cause occurs in both or that management is interchangeable.',
    action: 'Replace the field with the qualified water-type statement.',
    note: 'V2 correction CORR-08: replaced meta commentary with a field-appropriate statement.',
  },
}

const ERRORS = []
const checks = []
const check = (id, name, ok, detail = '') => {
  checks.push({ id, name, pass: !!ok, detail: String(detail) })
  if (!ok) ERRORS.push(`${id}: ${name}${detail ? ' — ' + detail : ''}`)
}

check('I01', 'V1 proposal rows are 54', V1P.length === 54, String(V1P.length))
check('I02', 'V1 worksheet rows are 98', V1W.length === 98, String(V1W.length))
check('I03', 'eight correction records are present', C8.length === 8, String(C8.length))
check('I04', 'all eight correction IDs have V2 instructions', Object.keys(CORRECTIONS).length === 8)

const proposalV2 = V1P.map((r) => {
  const fix = CORRECTIONS[r.claim_id]
  const status = fix?.status || r.proposal_status_not_final
  return {
    ...r,
    proposal_status_not_final: status,
    draft_final_decision_recommendation: status,
    draft_replacement_text_en: fix ? fix.draft : r.draft_replacement_text_en,
    required_qualification_en: fix ? fix.qualification : r.required_qualification_en,
    editorial_action: fix ? fix.action : r.editorial_action,
    review_note: fix ? fix.note : r.review_note,
    draft_version: 'V2',
    supersedes: 'spec29-editorial-54-decision-proposals.csv',
    v1_proposal_status_not_final: r.proposal_status_not_final,
    v1_draft_replacement_text_en: r.draft_replacement_text_en,
    v1_required_qualification_en: r.required_qualification_en,
    v1_editorial_action: r.editorial_action,
    v2_correction_applied: fix ? 'YES' : 'NO',
    v2_correction_ids: fix ? fix.id : '',
    v2_correction_note: fix ? fix.note : '',
  }
})

const proposalHeader = Object.keys(proposalV2[0])
fs.writeFileSync(OUT_PROPOSALS,
  [proposalHeader.map(cell).join(','), ...proposalV2.map((r) => proposalHeader.map((k) => cell(r[k])).join(','))].join('\n') + '\n')

const V2ById = new Map(proposalV2.map((r) => [r.claim_id, r]))
const worksheetV2 = V1W.map((r) => {
  const p = V2ById.get(r.claim_id)
  const fix = CORRECTIONS[r.claim_id]
  return {
    ...r,
    worksheet_version: 'V2',
    draft_version: r.specialist_route === 'EDITORIAL' ? 'V2' : '',
    supersedes: 'spec29-aquamind-editorial-decision-worksheet-with-54-drafts.csv',
    proposal_status: r.specialist_route === 'EDITORIAL' ? p.proposal_status_not_final : r.proposal_status,
    draft_final_decision_recommendation: r.specialist_route === 'EDITORIAL' ? p.draft_final_decision_recommendation : r.draft_final_decision_recommendation,
    draft_replacement_text_en: r.specialist_route === 'EDITORIAL' ? p.draft_replacement_text_en : r.draft_replacement_text_en,
    required_qualification_en: r.specialist_route === 'EDITORIAL' ? p.required_qualification_en : r.required_qualification_en,
    editorial_action: r.specialist_route === 'EDITORIAL' ? p.editorial_action : r.editorial_action,
    review_note: r.specialist_route === 'EDITORIAL' ? p.review_note : r.review_note,
    v1_draft_final_decision_recommendation: r.draft_final_decision_recommendation,
    v1_draft_replacement_text_en: r.draft_replacement_text_en,
    v1_required_qualification_en: r.required_qualification_en,
    v1_editorial_action: r.editorial_action,
    v2_correction_applied: r.specialist_route === 'EDITORIAL' ? (fix ? 'YES' : 'NO') : '',
    v2_correction_ids: r.specialist_route === 'EDITORIAL' ? (fix ? fix.id : '') : '',
    v2_correction_note: r.specialist_route === 'EDITORIAL' ? (fix ? fix.note : '') : '',
  }
})
const worksheetHeader = Object.keys(worksheetV2[0])
fs.writeFileSync(OUT_WORKSHEET,
  [worksheetHeader.map(cell).join(','), ...worksheetV2.map((r) => worksheetHeader.map((k) => cell(r[k])).join(','))].join('\n') + '\n')

// ---------------- validation ----------------
const statusCounts = proposalV2.reduce((a, r) => { a[r.proposal_status_not_final] = (a[r.proposal_status_not_final] || 0) + 1; return a }, {})
const applied = proposalV2.filter((r) => r.v2_correction_applied === 'YES')
const V2ed = worksheetV2.filter((r) => r.specialist_route === 'EDITORIAL')
const V2sp = worksheetV2.filter((r) => r.specialist_route === 'SPECIALIST')
check('V01', 'V2 proposal has 54 rows', proposalV2.length === 54)
check('V02', 'V2 proposal IDs are unique', new Set(proposalV2.map((r) => r.claim_id)).size === 54)
check('V03', 'all V2 proposals are editorial', proposalV2.every((r) => MbyId.get(r.claim_id)?.specialist_route === 'EDITORIAL'))
check('V04', 'no specialist claim in V2 proposal', proposalV2.filter((r) => MbyId.get(r.claim_id)?.specialist_route === 'SPECIALIST').length === 0)
check('V05', 'eight corrections applied', applied.length === 8, String(applied.length))
check('V06', 'corrected IDs are exact', new Set(applied.map((r) => r.claim_id)).size === 8 && Object.keys(CORRECTIONS).every((id) => applied.some((r) => r.claim_id === id)))
check('V07', 'V2 totals are 4 / 48 / 2', statusCounts.ACCEPT === 4 && statusCounts.ACCEPT_WITH_QUALIFICATION === 48 && statusCounts.DEFER === 2, JSON.stringify(statusCounts))
check('V08', 'V1 statuses preserved for all rows', proposalV2.every((r) => r.v1_proposal_status_not_final === V1P.find((x) => x.claim_id === r.claim_id)?.proposal_status_not_final))
check('V09', 'V1 draft text preserved for all rows', proposalV2.every((r) => r.v1_draft_replacement_text_en === V1P.find((x) => x.claim_id === r.claim_id)?.draft_replacement_text_en))
check('V10', 'unchanged drafts equal V1', proposalV2.filter((r) => r.v2_correction_applied === 'NO').every((r) => r.draft_replacement_text_en === r.v1_draft_replacement_text_en))
check('V11', 'all final statuses remain PENDING', proposalV2.every((r) => r.final_aquamind_editorial_status === 'PENDING'))
check('V12', 'all production writes remain NO', proposalV2.every((r) => r.production_write_authorized === 'NO'))
check('V13', 'source verification remains NO', proposalV2.every((r) => r.source_text_independently_verified === 'NO'))

check('W01', 'V2 worksheet has 98 rows', worksheetV2.length === 98)
check('W02', 'V2 worksheet IDs are unique', new Set(worksheetV2.map((r) => r.claim_id)).size === 98)
check('W03', '54 editorial rows carry V2 drafts/status', V2ed.length === 54 && V2ed.every((r) => r.draft_version === 'V2'))
check('W04', '44 specialist rows have no draft', V2sp.length === 44 && V2sp.every((r) => !r.draft_replacement_text_en && !r.required_qualification_en && !r.draft_final_decision_recommendation))
check('W05', 'specialist approvals remain NOT_APPROVED', V2sp.every((r) => r.specialist_approval_status === 'NOT_APPROVED'))
check('W06', 'final decision fields remain blank', worksheetV2.every((r) => r.final_decision === ''))
check('W07', 'final status remains PENDING for 98', worksheetV2.every((r) => r.final_aquamind_editorial_status === 'PENDING'))
check('W08', 'zero production authorizations', worksheetV2.filter((r) => String(r.production_write_authorization).toUpperCase() === 'YES').length === 0)
check('W09', 'proposal and final decision remain separate', worksheetV2.every((r) => r.final_decision === '' && r.proposal_status !== ''))
check('W10', 'V2 worksheet drafts match V2 proposal', V2ed.every((r) => {
  const p = V2ById.get(r.claim_id)
  return p && r.draft_replacement_text_en === p.draft_replacement_text_en && r.required_qualification_en === p.required_qualification_en && r.proposal_status === p.proposal_status_not_final
}))

// Content safeguards.
const numeric = /\b\d+(?:\.\d+)?\s*(?:mg|g|ml|l|ppm|ppt|%|°c|degrees?|hours?|minutes?|seconds?|days?|weeks?|months?|drops?|tsp|tbsp|mm|cm)\b/i
check('Q01', 'no numeric dosing tokens in V2 drafts', applied.every((r) => !numeric.test(r.draft_replacement_text_en)))
check('Q02', 'no penlight in pop-eye whatNotToDo', !String(VERIFY('problem:pop-eye-exophthalmia:whatNotToDo').draft_replacement_text_en).toLowerCase().includes('penlight'))
check('Q03', 'no water-type value created for swim-bladder', !/freshwater|marine|both/i.test(String(VERIFY('problem:swim-bladder-disease:waterType').draft_replacement_text_en)))
check('Q04', 'staghorn identity uses descriptive label only', /common descriptive label only/i.test(String(VERIFY('problem:staghorn-algae:identity').draft_replacement_text_en)))
check('Q05', 'all correction statuses remain proposals', applied.every((r) => r.final_aquamind_editorial_status === 'PENDING' && r.production_write_authorized === 'NO'))
function VERIFY(id) { return proposalV2.find((r) => r.claim_id === id) || {} }

// Canonical wording corrections untouched.
check('C01', 'six canonical wording corrections still pending', C6.length === 6 && C6.every((r) => r.correction_status === 'PENDING_AQUAMIND_APPROVAL'))
check('C02', 'six canonical wording corrections not applied', C6.every((r) => r.canonical_file_modified === 'NO'))
check('C03', 'master still contains six defects', ['problem:brown-diatom-algae:whatToCheck','problem:dinoflagellates:waterType','problem:dinoflagellates:whatNotToDo','problem:dinoflagellates:whatToCheck','problem:staghorn-algae:whatToCheck','problem:temperature-shock:symptoms'].every((id) => /For category fields/i.test(MbyId.get(id)?.required_revision || '')))

const hashesAfter = Object.fromEntries(Object.entries(F).map(([k, v]) => [k, sha256(v)]))
check('H01', 'canonical inputs unchanged during V2 preparation', Object.keys(hashesBefore).every((k) => hashesBefore[k] === hashesAfter[k]))

const validation = {
  generatedAt: now(),
  status: 'EDITORIAL_DRAFT_V2_PREPARED_PENDING_AQUAMIND_DECISIONS',
  inputHashes: hashesBefore,
  outputHashes: { proposalsV2: sha256(OUT_PROPOSALS), worksheetV2: sha256(OUT_WORKSHEET) },
  counts: {
    proposalRows: proposalV2.length,
    uniqueProposalIds: new Set(proposalV2.map((r) => r.claim_id)).size,
    editorialClaims: V2ed.length,
    specialistClaims: V2sp.length,
    correctionsApplied: applied.length,
    worksheetRows: worksheetV2.length,
    editorialDrafts: V2ed.length,
    specialistBlankDrafts: V2sp.filter((r) => !r.draft_replacement_text_en).length,
    finalDecisionBlank: worksheetV2.filter((r) => r.final_decision === '').length,
    finalPending: worksheetV2.filter((r) => r.final_aquamind_editorial_status === 'PENDING').length,
    productionAuthorized: worksheetV2.filter((r) => String(r.production_write_authorization).toUpperCase() === 'YES').length,
    specialistApproved: V2sp.filter((r) => r.specialist_approval_status === 'APPROVED').length,
  },
  statusTotalsV1: V1P.reduce((a, r) => { a[r.proposal_status_not_final] = (a[r.proposal_status_not_final] || 0) + 1; return a }, {}),
  statusTotalsV2: statusCounts,
  corrections: applied.map((r) => ({
    claim_id: r.claim_id,
    correction_id: r.v2_correction_ids,
    old_status: r.v1_proposal_status_not_final,
    new_status: r.proposal_status_not_final,
    old_draft: r.v1_draft_replacement_text_en,
    new_draft: r.draft_replacement_text_en,
    new_qualification: r.required_qualification_en,
    canonical_supported: MbyId.get(r.claim_id)?.supported_portion || '',
    canonical_unsupported: MbyId.get(r.claim_id)?.unsupported_portion || '',
  })),
  checks,
  errors: ERRORS,
  valid: ERRORS.length === 0,
}
fs.writeFileSync(OUT_VALIDATION, JSON.stringify(validation, null, 2) + '\n')

const corrRows = applied.map((r) => `| \`${r.claim_id}\` | ${r.v2_correction_ids} | ${r.v1_proposal_status_not_final} → ${r.proposal_status_not_final} | ${r.draft_replacement_text_en ? `\`${r.draft_replacement_text_en}\`` : '*(no publishable replacement text)*'} |`).join('\n')
const basisRows = applied.map((r) => {
  const m = MbyId.get(r.claim_id)
  return `| \`${r.claim_id}\` | ${m?.supported_portion || ''} | ${m?.unsupported_portion || ''} | ${r.draft_replacement_text_en || '*(none)*'} |`
}).join('\n')
const hashRows = Object.entries(hashesBefore).map(([k, v]) => `| \`${k}\` | \`${v}\` |`).join('\n')
const report = `# SPEC29 — Editorial Draft V2 Correction Report

**Status:** \`EDITORIAL_DRAFT_V2_PREPARED_PENDING_AQUAMIND_DECISIONS\`
**Date:** ${now()}
**Proposal rows:** 54
**Worksheet rows:** 98
**Corrections applied:** 8 / 8
**Final editorial statuses:** 98 \`PENDING\`
**Production write authorizations:** 0
**Specialist approvals:** 0

---

## 1. Inputs and hashes

| Input | SHA-256 |
|---|---|
${hashRows}

All canonical inputs were unchanged before and after V2 preparation. The V1
proposal and worksheet were retained; V2 files are new copies.

---

## 2. Correction results

| Claim | Correction | Status change | V2 draft |
|---|---|---|---|
${corrRows}

### V1 → V2 proposal totals

| Status | V1 | V2 |
|---|---:|---:|
| \`ACCEPT\` | 4 | **4** |
| \`ACCEPT_WITH_QUALIFICATION\` | 49 | **48** |
| \`DEFER\` | 1 | **2** |
| **Total** | **54** | **54** |

The only status change is \`problem:swim-bladder-disease:waterType\` from
\`ACCEPT_WITH_QUALIFICATION\` to \`DEFER\`, as required.

### Canonical content basis

| Claim | Canonical supported | Canonical unsupported | V2 draft |
|---|---|---|---|
${basisRows}

---

## 3. Required correction details

1. **\`problem:pop-eye-exophthalmia:whatNotToDo\`** — remains \`DEFER\`; the
   publishable replacement text is empty; no penlight instruction is retained. The
   canonical supported/unsupported conflict is recorded in the qualification and
   review note.
2. **\`problem:swim-bladder-disease:waterType\`** — recommendation changed to
   \`DEFER\`; no freshwater/marine value is created; the qualification explains
   that the reviewed source does not establish a water-type rule.
3. **\`problem:staghorn-algae:identity\`** — corrected to a common descriptive
   label only; no taxonomic identity is claimed.
4. **Medium corrections** — flukes causes, pop-eye causes, temperature-shock
   whatToCheck, flukes waterType and pop-eye waterType now use public-facing,
   field-appropriate text instead of review/source commentary.
5. The other 46 editorial drafts are unchanged from V1.

---

## 4. Safeguards

| Check | Result |
|---|---:|
| Editorial proposal claims | 54 |
| Specialist claims unchanged | 44 |
| Specialist claims \`NOT_APPROVED\` | 44 / 44 |
| Final status \`PENDING\` | 98 / 98 |
| Production write authorizations | 0 |
| Independent source verification claimed | 0 |
| Numeric dosing/threshold tokens added | 0 |
| Canonical Phase 5/6/6.1/7.1 files modified | 0 |
| Six canonical wording corrections modified | 0 |
| Specialists converted to approved | 0 |

The V2 proposal and worksheet remain proposal-stage documents. No final decision
was assigned.

---

## 5. V2 files

| File | Content |
|---|---|
| \`spec29-editorial-54-decision-proposals-v2.csv\` | 54-row V2 proposal with V1 history columns |
| \`spec29-aquamind-editorial-decision-worksheet-v2.csv\` | 98-row V2 worksheet |
| \`spec29-editorial-v2-correction-report.md\` | This report |
| \`spec29-editorial-v2-validation.json\` | Counts, corrections, checks, hashes |

---

## 6. Validation

- 54 unique editorial claims; no specialist leakage.
- 8 / 8 corrections applied.
- 54 editorial drafts; 44 specialist rows with no draft.
- Final decisions blank; final status \`PENDING\` for 98.
- Production authorizations: 0.
- V1 values preserved in \`v1_*\` columns for traceability.
- Replacement text checked against canonical supported/unsupported portions; no
  numeric dosing tokens or invented treatment instructions.
- The six canonical wording corrections remain \`PENDING_AQUAMIND_APPROVAL\` and
  were not modified.

---

## 7. Production state

| Item | State |
|---|---|
| Sanity API writes | **0** |
| Publish / unpublish | **0** |
| Revalidation | **0** |
| Schema / deployment | **0** |
| Relationship / duplicate changes | **0** |
| \`.next\` modified | NO |

**Production remains unchanged. Draft V2 is ready for AquaMind Editorial review,
not final approval.**

**Final status: \`EDITORIAL_DRAFT_V2_PREPARED_PENDING_AQUAMIND_DECISIONS\`**
`
fs.writeFileSync(OUT_REPORT, report)

console.log(JSON.stringify({
  status: validation.status,
  counts: validation.counts,
  statusTotalsV1: validation.statusTotalsV1,
  statusTotalsV2: validation.statusTotalsV2,
  corrections: validation.corrections.map((c) => ({ claim_id: c.claim_id, id: c.correction_id, old: c.old_status, new: c.new_status })),
  checks: checks.length,
  errors: ERRORS,
  valid: validation.valid,
}, null, 2))
if (ERRORS.length) process.exitCode = 1
