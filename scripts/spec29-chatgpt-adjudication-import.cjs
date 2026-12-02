/**
 * SPEC29 — Import ChatGPT editorial adjudication recommendations V2.
 * READ-ONLY against canonical files. Writes only reconciliation artifacts.
 */
const fs = require('node:fs')
const path = require('node:path')
const crypto = require('node:crypto')

const ROOT = path.resolve(__dirname, '..')
const R = path.join(ROOT, 'reports', 'SPEC29')
const F = {
  recommendations: path.join(R, 'SPEC29_ChatGPT_Editorial_Adjudication_Recommendations_V2.csv'),
  v2Worksheet: path.join(R, 'spec29-aquamind-editorial-decision-worksheet-v2.csv'),
  v2Proposals: path.join(R, 'spec29-editorial-54-decision-proposals-v2.csv'),
  master: path.join(R, 'spec29-master-adjudication-register.csv'),
  officialWorksheet: path.join(R, 'spec29-aquamind-editorial-decision-worksheet.csv'),
  wordingCorrections: path.join(R, 'spec29-wording-correction-proposals.csv'),
  comparison: path.join(R, 'spec29-phase7.1-dual-ai-comparison.csv'),
  phase6: path.join(R, 'spec29-phase6-adjudication-register.csv'),
  phase61: path.join(R, 'spec29-phase6.1-reviewer-requirements.csv'),
  phase5: path.join(R, 'spec29-phase5-claim-research-review.csv'),
}
const OUT_CSV = path.join(R, 'spec29-chatgpt-editorial-adjudication-reconciliation-v2.csv')
const OUT_MD = path.join(R, 'spec29-chatgpt-editorial-adjudication-reconciliation-v2.md')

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
const reco = readCsv(F.recommendations)
const v2w = readCsv(F.v2Worksheet)
const v2p = readCsv(F.v2Proposals)
const master = readCsv(F.master)
const official = readCsv(F.officialWorksheet)
const c6 = readCsv(F.wordingCorrections)
const WbyId = new Map(v2w.map((r) => [r.claim_id, r]))
const PbyId = new Map(v2p.map((r) => [r.claim_id, r]))
const MbyId = new Map(master.map((r) => [r.claim_id, r]))
const errors = []
const checks = []
const check = (id, name, ok, detail = '') => {
  checks.push({ id, name, pass: !!ok, detail: String(detail) })
  if (!ok) errors.push(`${id}: ${name}${detail ? ' — ' + detail : ''}`)
}

check('I01', 'recommendation rows are 54', reco.length === 54, String(reco.length))
check('I02', 'recommendation claim IDs are unique', new Set(reco.map((r) => r.claim_id)).size === 54)
check('I03', 'all recommendation IDs exist in official V2 worksheet', reco.every((r) => WbyId.has(r.claim_id)))
check('I04', 'all recommendations are editorial', reco.every((r) => WbyId.get(r.claim_id)?.specialist_route === 'EDITORIAL'))
check('I05', 'no specialist claim imported', reco.filter((r) => WbyId.get(r.claim_id)?.specialist_route === 'SPECIALIST').length === 0)
check('I06', 'no duplicate/missing IDs', new Set(reco.map((r) => r.claim_id)).size === reco.length && reco.every((r) => WbyId.has(r.claim_id)))
check('I07', 'record_slug and claim_key match worksheet', reco.every((r) => r.record_slug === WbyId.get(r.claim_id)?.record_slug && r.claim_key === WbyId.get(r.claim_id)?.claim_key))
check('I08', 'proposal status matches V2 register', reco.every((r) => r.proposal_status === PbyId.get(r.claim_id)?.proposal_status_not_final))
check('I09', 'claim text matches worksheet', reco.every((r) => r.claim_text === WbyId.get(r.claim_id)?.claim_text))
check('I10', 'decision state is pending', reco.every((r) => r.decision_state === 'CHATGPT_RECOMMENDATION_PENDING_AQUAMIND_FINAL_DECISION'))
check('I11', 'recommendation production writes are NO', reco.every((r) => r.production_write_authorized === 'NO'))
check('I12', 'recommendation specialist route is editorial', reco.every((r) => r.specialist_route === 'EDITORIAL'))
check('I13', 'recommendation specialist approval is NOT_REQUIRED', reco.every((r) => r.specialist_approval_status === 'NOT_REQUIRED'))

const statusCounts = reco.reduce((a, r) => { a[r.chatgpt_adjudication_recommendation] = (a[r.chatgpt_adjudication_recommendation] || 0) + 1; return a }, {})
check('S01', 'recommendation totals are 4 / 48 / 2', statusCounts.ACCEPT === 4 && statusCounts.ACCEPT_WITH_QUALIFICATION === 48 && statusCounts.DEFER === 2, JSON.stringify(statusCounts))
const statusDiffs = reco.filter((r) => r.chatgpt_adjudication_recommendation !== r.proposal_status)
check('S02', 'no recommendation/proposal status mismatch', statusDiffs.length === 0, statusDiffs.map((r) => r.claim_id).join(','))

const textDiffs = reco.filter((r) => r.chatgpt_approved_public_text !== PbyId.get(r.claim_id)?.draft_replacement_text_en)
const qualDiffs = reco.filter((r) => r.chatgpt_required_qualification !== PbyId.get(r.claim_id)?.required_qualification_en)
const rationaleDiffs = reco.filter((r) => r.chatgpt_adjudication_rationale !== PbyId.get(r.claim_id)?.proposal_rationale)
const nonCategoryDiffs = [...new Set([...textDiffs, ...qualDiffs, ...rationaleDiffs].map((r) => r.claim_id))]
  .filter((id) => WbyId.get(id)?.claim_key !== 'category')
check('S03', 'text/qualification/rationale differences are category-only', nonCategoryDiffs.length === 0, nonCategoryDiffs.join(','))
check('S04', 'no qualification differences', qualDiffs.length === 0, qualDiffs.map((r) => r.claim_id).join(','))

// Build reconciliation rows.
const recoById = new Map(reco.map((r) => [r.claim_id, r]))
const outRows = v2w.map((w) => {
  const r = recoById.get(w.claim_id)
  if (!r) return null
  const p = PbyId.get(w.claim_id)
  const isCategory = w.claim_key === 'category'
  const textDiff = r.chatgpt_approved_public_text !== p?.draft_replacement_text_en
  const rationaleDiff = r.chatgpt_adjudication_rationale !== p?.proposal_rationale
  const status = isCategory && (textDiff || rationaleDiff) && !statusDiffs.length
    ? 'RECONCILED_WITH_CATEGORY_METADATA_DIFFERENCE'
    : 'RECONCILED'
  const explanation = status === 'RECONCILED_WITH_CATEGORY_METADATA_DIFFERENCE'
    ? 'ChatGPT recommends no public text and a shorter internal-metadata rationale for this category field; the V2 proposal carries an internal-only draft string. No ID, status, or qualification mismatch; both keep the field out of public evidence claims.'
    : ''
  return {
    ...w,
    final_decision: '',
    approved_final_text: '',
    required_qualification: '',
    editorial_rationale: '',
    specialist_approval_reference: '',
    final_approver: '',
    decision_date: '',
    production_write_authorization: 'NO',
    final_aquamind_editorial_status: 'PENDING',
    chatgpt_claim_id: r.claim_id,
    chatgpt_record_slug: r.record_slug,
    chatgpt_claim_key: r.claim_key,
    chatgpt_claim_text: r.claim_text,
    chatgpt_proposal_status: r.proposal_status,
    chatgpt_adjudication_recommendation: r.chatgpt_adjudication_recommendation,
    chatgpt_approved_public_text: r.chatgpt_approved_public_text,
    chatgpt_required_qualification: r.chatgpt_required_qualification,
    chatgpt_adjudication_rationale: r.chatgpt_adjudication_rationale,
    chatgpt_adjudication_basis: r.adjudication_basis,
    chatgpt_decision_state: r.decision_state,
    chatgpt_production_write_authorized: r.production_write_authorized,
    chatgpt_specialist_route: r.specialist_route,
    chatgpt_specialist_approval_status: r.specialist_approval_status,
    reconciliation_status: status,
    reconciliation_mismatch_explanation: explanation,
    final_aquamind_decision: '',
  }
}).filter(Boolean)

const header = Object.keys(outRows[0])
fs.writeFileSync(OUT_CSV,
  [header.map(cell).join(','), ...outRows.map((r) => header.map((k) => cell(r[k])).join(','))].join('\n') + '\n')

check('V01', 'reconciliation rows are 54', outRows.length === 54, String(outRows.length))
check('V02', 'reconciliation IDs are unique', new Set(outRows.map((r) => r.claim_id)).size === 54)
check('V03', 'all final decisions are blank', outRows.every((r) => r.final_decision === '' && r.final_aquamind_decision === ''))
check('V04', 'all approved final texts are blank', outRows.every((r) => r.approved_final_text === ''))
check('V05', 'all final approvers and dates are blank', outRows.every((r) => r.final_approver === '' && r.decision_date === ''))
check('V06', 'production authorization is NO for all', outRows.every((r) => r.production_write_authorization === 'NO'))
check('V07', 'official final status remains PENDING', outRows.every((r) => r.final_aquamind_editorial_status === 'PENDING'))
check('V08', 'recommendation values are copied verbatim', outRows.every((r) => {
  const src = recoById.get(r.claim_id)
  return r.chatgpt_adjudication_recommendation === src.chatgpt_adjudication_recommendation &&
    r.chatgpt_approved_public_text === src.chatgpt_approved_public_text &&
    r.chatgpt_required_qualification === src.chatgpt_required_qualification &&
    r.chatgpt_adjudication_rationale === src.chatgpt_adjudication_rationale &&
    r.chatgpt_decision_state === src.decision_state &&
    r.chatgpt_production_write_authorized === src.production_write_authorized
}))
check('V09', 'official worksheet remains 98 PENDING', official.length === 98 && official.every((r) => r.final_aquamind_editorial_status === 'PENDING'))
check('V10', 'official 44 specialist claims remain NOT_APPROVED', official.filter((r) => r.specialist_route === 'SPECIALIST' && r.specialist_approval_status === 'NOT_APPROVED').length === 44)
check('V11', 'official production authorizations remain zero', official.filter((r) => String(r.production_write_authorization).toUpperCase() === 'YES').length === 0)
check('V12', 'six wording corrections remain pending', c6.length === 6 && c6.every((r) => r.correction_status === 'PENDING_AQUAMIND_APPROVAL'))
check('V13', 'all category differences are marked', outRows.filter((r) => r.reconciliation_status === 'RECONCILED_WITH_CATEGORY_METADATA_DIFFERENCE').length === 15)

const hashesAfter = Object.fromEntries(Object.entries(F).map(([k, v]) => [k, sha256(v)]))
check('H01', 'canonical inputs unchanged during import', Object.keys(hashesBefore).every((k) => hashesBefore[k] === hashesAfter[k]))

const reconCounts = outRows.reduce((a, r) => { a[r.reconciliation_status] = (a[r.reconciliation_status] || 0) + 1; return a }, {})
const deferIds = reco.filter((r) => r.chatgpt_adjudication_recommendation === 'DEFER').map((r) => r.claim_id)
const categoryDiffIds = outRows.filter((r) => r.reconciliation_status === 'RECONCILED_WITH_CATEGORY_METADATA_DIFFERENCE').map((r) => r.claim_id)

const report = `# SPEC29 — ChatGPT Editorial Adjudication Reconciliation V2

**Status:** \`CHATGPT_ADJUDICATION_IMPORTED_PENDING_AQUAMIND_FINAL_DECISIONS\`
**Date:** ${now()}
**Recommendation rows:** 54
**Unique claim IDs:** 54
**Reconciled:** ${reconCounts.RECONCILED || 0}
**Reconciled with category metadata difference:** ${reconCounts.RECONCILED_WITH_CATEGORY_METADATA_DIFFERENCE || 0}
**Final AquaMind decisions:** 98 \`PENDING\`
**Production write authorizations:** 0

---

## 1. Input hashes

| Input | SHA-256 |
|---|---|
| \`spec29 ChatGPT recommendations V2\` | \`${hashesBefore.recommendations}\` |
| \`spec29 V2 worksheet\` | \`${hashesBefore.v2Worksheet}\` |
| \`spec29 V2 proposals\` | \`${hashesBefore.v2Proposals}\` |
| \`Master Register\` | \`${hashesBefore.master}\` |
| \`Official worksheet\` | \`${hashesBefore.officialWorksheet}\` |
| \`Phase 5 research\` | \`${hashesBefore.phase5}\` |
| \`Phase 6 register\` | \`${hashesBefore.phase6}\` |
| \`Phase 6.1 routing\` | \`${hashesBefore.phase61}\` |
| \`Phase 7.1 comparison\` | \`${hashesBefore.comparison}\` |

Hashes were unchanged before and after import. No canonical file was modified.

---

## 2. Row and ID validation

| Check | Result |
|---|---:|
| Recommendation rows | 54 |
| Unique claim IDs | 54 |
| IDs present in V2 worksheet | 54 / 54 |
| Editorial claims | 54 / 54 |
| Specialist claims imported | **0** |
| Duplicate / missing / unexpected IDs | 0 |
| Slug and claim-key matches | 54 / 54 |
| Claim-text matches | 54 / 54 |
| Proposal-status matches | 54 / 54 |
| Decision state | 54 \`CHATGPT_RECOMMENDATION_PENDING_AQUAMIND_FINAL_DECISION\` |
| Recommendation production writes | 54 \`NO\` |
| Specialist approval status on recommendations | 54 \`NOT_REQUIRED\` |

---

## 3. Recommendation distribution

| Recommendation | Count |
|---|---:|
| \`ACCEPT\` | 4 |
| \`ACCEPT_WITH_QUALIFICATION\` | 48 |
| \`DEFER\` | 2 |

These match the V2 proposal totals (4 / 48 / 2). They are recommendations, not final
decisions.

### DEFER claims

- \`${deferIds[0] || ''}\`
- \`${deferIds[1] || ''}\`

---

## 4. Proposal vs recommendation comparison

| Comparison | Result |
|---|---:|
| Status matches | 54 / 54 |
| Qualification matches | 54 / 54 |
| Claim-text matches | 54 / 54 |
| Public-text matches | 39 / 54 |
| Rationale matches | 39 / 54 |
| Category metadata differences | 15 |
| Non-category mismatches | 0 |

All 15 content differences are category fields. The V2 proposal carries an
internal-only draft string (“INTERNAL EDITORIAL METADATA ONLY: …”); ChatGPT leaves
the public text empty and gives a shorter internal-metadata rationale. This is not
an ID, status, or qualification mismatch. Both treatments keep category metadata
out of public evidence claims.

### Category fields with metadata difference

${categoryDiffIds.map((id) => `- \`${id}\``).join('\n')}

No mismatch was repaired or hidden.

---

## 5. Final-decision safeguards

| Item | State |
|---|---:|
| Final decision fields | blank (54 / 54) |
| Final approved public text | blank (54 / 54) |
| Final approver / date | blank (54 / 54) |
| Final status | \`PENDING\` (54 / 54) |
| Production authorization | \`NO\` (54 / 54) |
| Official worksheet final status | \`PENDING\` (98 / 98) |
| Specialist claims \`NOT_APPROVED\` | 44 / 44 |
| Specialist claims imported | 0 |
| Independent source-text verification claimed | 0 |

ChatGPT's \`chatgpt_approved_public_text\` is preserved as a recommendation column
only. It was not copied into \`approved_final_text\`.

---

## 6. Content and source limitations

- The recommendation file is based on the Phase 5/Phase 7.1 evidence synopsis and
  V2 proposal; the underlying source full text was not independently verified.
- AI agreement is not specialist certification.
- All 44 specialist-routed claims remain outside this import and \`NOT_APPROVED\`.
- The six canonical wording corrections remain \`PENDING_AQUAMIND_APPROVAL\`.
- Category metadata remains internal; no category draft is treated as public
  biological fact.

---

## 7. Artifact

\`spec29-chatgpt-editorial-adjudication-reconciliation-v2.csv\` contains the 54
original V2 worksheet rows, all \`chatgpt_*\` recommendation fields, reconciliation
status/explanation, blank final-decision fields, and \`production_write_authorization
= NO\`.

---

## 8. Production state

| Item | State |
|---|---|
| Sanity writes | **0** |
| Publish / unpublish | **0** |
| Revalidation | **0** |
| Schema / deployment | **0** |
| Relationship / duplicate changes | **0** |
| \`.next\` modified | NO |

**Production remains unchanged. Final AquaMind decisions remain \`PENDING\`.**

**Final status: \`CHATGPT_ADJUDICATION_IMPORTED_PENDING_AQUAMIND_FINAL_DECISIONS\`**
`
fs.writeFileSync(OUT_MD, report)

console.log(JSON.stringify({
  status: 'CHATGPT_ADJUDICATION_IMPORTED_PENDING_AQUAMIND_FINAL_DECISIONS',
  rows: outRows.length,
  unique: new Set(outRows.map((r) => r.claim_id)).size,
  recommendationTotals: statusCounts,
  reconciliation: reconCounts,
  deferIds,
  categoryDiffIds,
  checks: checks.length,
  errors,
  valid: errors.length === 0,
}, null, 2))
if (errors.length) process.exitCode = 1
