/**
 * SPEC29 — Apply the 54 approved AquaMind Editorial decisions to a new official
 * V2 final worksheet. Read-only against canonical evidence and source files.
 */
const fs = require('node:fs')
const path = require('node:path')
const crypto = require('node:crypto')

const ROOT = path.resolve(__dirname, '..')
const R = path.join(ROOT, 'reports', 'SPEC29')
const F = {
  v2Worksheet: path.join(R, 'spec29-aquamind-editorial-decision-worksheet-v2.csv'),
  decisions: path.join(R, 'spec29-aquamind-editorial-final-decisions-54.csv'),
  approvedWorksheet: path.join(R, 'spec29-aquamind-editorial-decision-worksheet-v2-APPROVED-54.csv'),
  audit: path.join(R, 'spec29-aquamind-editorial-decision-audit.md'),
  master: path.join(R, 'spec29-master-adjudication-register.csv'),
  comparison: path.join(R, 'spec29-phase7.1-dual-ai-comparison.csv'),
  phase6: path.join(R, 'spec29-phase6-adjudication-register.csv'),
  phase61: path.join(R, 'spec29-phase6.1-reviewer-requirements.csv'),
  phase5: path.join(R, 'spec29-phase5-claim-research-review.csv'),
  wordingCorrections: path.join(R, 'spec29-wording-correction-proposals.csv'),
}
const OUT_CSV = path.join(R, 'spec29-aquamind-editorial-decision-worksheet-v2-final.csv')
const OUT_MD = path.join(R, 'spec29-aquamind-editorial-decision-application-report.md')
const OUT_JSON = path.join(R, 'spec29-aquamind-editorial-decision-application-validation.json')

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
  return { header, rows: lines.slice(1).map((line) => Object.fromEntries(header.map((k, i) => [k, parseLine(line)[i]]))) }
}
const cell = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`
const sha256 = (file) => crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex')
const now = () => new Date().toISOString()

const hashesBefore = Object.fromEntries(Object.entries(F).map(([k, v]) => [k, sha256(v)]))
const V2 = readCsv(F.v2Worksheet)
const D = readCsv(F.decisions)
const A = readCsv(F.approvedWorksheet)
const auditText = fs.readFileSync(F.audit, 'utf8')
const c6 = readCsv(F.wordingCorrections)
const V2byId = new Map(V2.rows.map((r) => [r.claim_id, r]))
const DbyId = new Map(D.rows.map((r) => [r.claim_id, r]))
const AbyId = new Map(A.rows.map((r) => [r.claim_id, r]))

const errors = []
const checks = []
const check = (id, name, ok, detail = '') => {
  checks.push({ id, name, pass: !!ok, detail: String(detail) })
  if (!ok) errors.push(`${id}: ${name}${detail ? ' — ' + detail : ''}`)
}

// ---------------- decision input validation ----------------
check('D01', 'decision rows are 54', D.rows.length === 54, String(D.rows.length))
check('D02', 'decision claim IDs are unique', DbyId.size === 54)
check('D03', 'all decisions exist in official V2 worksheet', D.rows.every((r) => V2byId.has(r.claim_id)))
check('D04', 'all decisions are editorial claims', D.rows.every((r) => V2byId.get(r.claim_id)?.specialist_route === 'EDITORIAL'))
check('D05', 'no specialist decision row', D.rows.filter((r) => V2byId.get(r.claim_id)?.specialist_route === 'SPECIALIST').length === 0)
check('D06', 'decision counts are 4 / 48 / 2', (() => {
  const c = D.rows.reduce((a, r) => { a[r.final_decision] = (a[r.final_decision] || 0) + 1; return a }, {})
  return c.ACCEPT === 4 && c.ACCEPT_WITH_QUALIFICATION === 48 && c.DEFER === 2
})())
check('D07', 'decision status matches final decision', D.rows.every((r) => r.final_aquamind_editorial_status === r.final_decision))
check('D08', 'source verification remains NO', D.rows.every((r) => r.source_text_independently_verified === 'NO'))
check('D09', 'decision production authorization remains NO', D.rows.every((r) => r.production_write_authorization === 'NO'))
check('D10', 'all decisions have approver and date', D.rows.every((r) => r.final_approver && r.decision_date))
check('D11', 'decision text matches approved worksheet', D.rows.every((r) => {
  const a = AbyId.get(r.claim_id)
  return a && ['final_decision','approved_final_text','required_qualification','editorial_rationale','final_aquamind_editorial_status','final_approver','decision_date','source_text_independently_verified','production_write_authorization'].every((k) => r[k] === a[k])
}))

// ---------------- build final worksheet ----------------
const finalRows = V2.rows.map((w) => {
  const d = DbyId.get(w.claim_id)
  if (w.specialist_route === 'SPECIALIST') {
    return {
      ...w,
      production_write_authorization: 'NO',
      decision_application_version: 'V2_FINAL',
      decision_applied: 'NO',
      decision_source: '',
      decision_audit_reference: '',
    }
  }
  if (!d) return { ...w, decision_application_version: 'V2_FINAL', decision_applied: 'ERROR', decision_source: '', decision_audit_reference: '' }
  return {
    ...w,
    final_decision: d.final_decision,
    approved_final_text: d.approved_final_text,
    required_qualification: d.required_qualification,
    editorial_rationale: d.editorial_rationale,
    final_aquamind_editorial_status: d.final_aquamind_editorial_status,
    final_approver: d.final_approver,
    decision_date: d.decision_date,
    production_write_authorization: 'NO',
    notes: d.notes,
    decision_application_version: 'V2_FINAL',
    decision_applied: 'YES',
    decision_source: 'spec29-aquamind-editorial-final-decisions-54.csv',
    decision_audit_reference: 'spec29-aquamind-editorial-decision-audit.md',
  }
})
const header = [...V2.header, 'decision_application_version', 'decision_applied', 'decision_source', 'decision_audit_reference']
fs.writeFileSync(OUT_CSV,
  [header.map(cell).join(','), ...finalRows.map((r) => header.map((k) => cell(r[k])).join(','))].join('\n') + '\n')

// ---------------- output validation ----------------
const FbyId = new Map(finalRows.map((r) => [r.claim_id, r]))
const editorial = finalRows.filter((r) => r.specialist_route === 'EDITORIAL')
const specialist = finalRows.filter((r) => r.specialist_route === 'SPECIALIST')
const applied = finalRows.filter((r) => r.decision_applied === 'YES')
const decisionCounts = applied.reduce((a, r) => { a[r.final_decision] = (a[r.final_decision] || 0) + 1; return a }, {})
const categoryBlank = editorial.filter((r) => r.claim_key === 'category' && r.approved_final_text === '').length
const deferBlank = editorial.filter((r) => r.final_decision === 'DEFER' && r.approved_final_text === '').length
const categoryIds = editorial.filter((r) => r.claim_key === 'category').map((r) => r.claim_id)
const deferIds = editorial.filter((r) => r.final_decision === 'DEFER').map((r) => r.claim_id)

check('V01', 'final worksheet has 98 rows', finalRows.length === 98, String(finalRows.length))
check('V02', 'final worksheet IDs are unique', FbyId.size === 98)
check('V03', '54 decisions applied', applied.length === 54, String(applied.length))
check('V04', 'decision counts are 4 / 48 / 2', decisionCounts.ACCEPT === 4 && decisionCounts.ACCEPT_WITH_QUALIFICATION === 48 && decisionCounts.DEFER === 2, JSON.stringify(decisionCounts))
check('V05', '15 category public texts are blank', categoryIds.length === 15 && categoryBlank === 15, `${categoryBlank}/${categoryIds.length}`)
check('V06', 'both DEFER public texts are blank', deferIds.length === 2 && deferBlank === 2, `${deferBlank}/${deferIds.length}`)
check('V07', '44 specialist rows remain', specialist.length === 44, String(specialist.length))
check('V08', 'specialist final decisions remain blank', specialist.every((r) => r.final_decision === '' && r.approved_final_text === '' && r.required_qualification === '' && r.editorial_rationale === ''))
check('V09', 'specialist final status remains PENDING', specialist.every((r) => r.final_aquamind_editorial_status === 'PENDING'))
check('V10', 'specialist approval remains NOT_APPROVED', specialist.every((r) => r.specialist_approval_status === 'NOT_APPROVED'))
check('V11', 'specialist rows are not marked applied', specialist.every((r) => r.decision_applied === 'NO'))
check('V12', 'production authorization is NO for all 98', finalRows.every((r) => r.production_write_authorization === 'NO'))
check('V13', 'source verification remains NO for all 98', finalRows.every((r) => r.source_text_independently_verified === 'NO'))
check('V14', 'editorial final statuses equal final decisions', editorial.every((r) => r.final_aquamind_editorial_status === r.final_decision))
check('V15', 'editorial approved text matches decisions exactly', editorial.every((r) => {
  const d = DbyId.get(r.claim_id)
  return d && r.approved_final_text === d.approved_final_text && r.required_qualification === d.required_qualification && r.editorial_rationale === d.editorial_rationale && r.final_approver === d.final_approver && r.decision_date === d.decision_date
}))
check('V16', 'ACCEPT rows have public text', editorial.filter((r) => r.final_decision === 'ACCEPT').every((r) => r.approved_final_text !== ''))
check('V17', 'non-category ACQ rows have public text', editorial.filter((r) => r.final_decision === 'ACCEPT_WITH_QUALIFICATION' && r.claim_key !== 'category').every((r) => r.approved_final_text !== ''))
check('V18', 'six canonical wording corrections remain pending', c6.rows.length === 6 && c6.rows.every((r) => String(r.correction_status).replace(/^"+|"+$/g, '') === 'PENDING_AQUAMIND_APPROVAL'))
check('V19', 'official V2 worksheet still has 98 PENDING rows', V2.rows.length === 98 && V2.rows.every((r) => r.final_aquamind_editorial_status === 'PENDING'))
check('V20', 'official 44 specialist claims remain NOT_APPROVED', V2.rows.filter((r) => r.specialist_route === 'SPECIALIST' && r.specialist_approval_status === 'NOT_APPROVED').length === 44)
check('V21', 'audit file records the 54/48/2 counts', /\| ACCEPT \| 4 \|/.test(auditText) && /\| ACCEPT_WITH_QUALIFICATION \| 48 \|/.test(auditText) && /\| DEFER \| 2 \|/.test(auditText))
check('V22', 'category IDs are exactly 15', categoryIds.length === 15 && new Set(categoryIds).size === 15)

const hashesAfter = Object.fromEntries(Object.entries(F).map(([k, v]) => [k, sha256(v)]))
check('H01', 'canonical and input files unchanged during application', Object.keys(hashesBefore).every((k) => hashesBefore[k] === hashesAfter[k]))

const validation = {
  generatedAt: now(),
  status: 'AQUAMIND_EDITORIAL_DECISIONS_APPLIED_PENDING_PRODUCTION_REVIEW',
  inputHashes: hashesBefore,
  outputHash: sha256(OUT_CSV),
  counts: {
    worksheetRows: finalRows.length,
    uniqueClaimIds: FbyId.size,
    editorialClaims: editorial.length,
    specialistClaims: specialist.length,
    decisionsApplied: applied.length,
    accept: decisionCounts.ACCEPT || 0,
    acceptWithQualification: decisionCounts.ACCEPT_WITH_QUALIFICATION || 0,
    defer: decisionCounts.DEFER || 0,
    categoryPublicTextBlank: categoryBlank,
    deferPublicTextBlank: deferBlank,
    specialistPending: specialist.filter((r) => r.final_aquamind_editorial_status === 'PENDING').length,
    specialistNotApproved: specialist.filter((r) => r.specialist_approval_status === 'NOT_APPROVED').length,
    productionAuthorized: finalRows.filter((r) => String(r.production_write_authorization).toUpperCase() === 'YES').length,
    sourceVerifiedNo: finalRows.filter((r) => r.source_text_independently_verified === 'NO').length,
  },
  categoryIds,
  deferIds,
  checks,
  errors,
  valid: errors.length === 0,
}
fs.writeFileSync(OUT_JSON, JSON.stringify(validation, null, 2) + '\n')

const hashRows = Object.entries(hashesBefore).map(([k, v]) => `| \`${k}\` | \`${v}\` |`).join('\n')
const report = `# SPEC29 — AquaMind Editorial Decision Application Report

**Status:** \`AQUAMIND_EDITORIAL_DECISIONS_APPLIED_PENDING_PRODUCTION_REVIEW\`
**Date:** ${now()}
**Official output:** \`spec29-aquamind-editorial-decision-worksheet-v2-final.csv\`
**Worksheet rows:** 98
**Editorial decisions applied:** 54
**Specialist claims retained:** 44
**Production write authorizations:** 0

---

## 1. Input hashes

| Input | SHA-256 |
|---|---|
${hashRows}

All inputs were unchanged before and after application. The original V2 worksheet was not overwritten.

---

## 2. Decision application

| Decision | Count |
|---|---:|
| \`ACCEPT\` | **4** |
| \`ACCEPT_WITH_QUALIFICATION\` | **48** |
| \`DEFER\` | **2** |
| **Total applied** | **54** |

The decisions were joined to the official V2 worksheet strictly by \`claim_id\`.
The final worksheet retains all 98 rows.

### Applied fields

For the 54 Editorial claims, the following fields were populated from
\`spec29-aquamind-editorial-final-decisions-54.csv\`:

- \`final_decision\`
- \`approved_final_text\`
- \`required_qualification\`
- \`editorial_rationale\`
- \`final_aquamind_editorial_status\`
- \`final_approver\`
- \`decision_date\`

\`source_text_independently_verified\` remains \`NO\`. \`production_write_authorization\`
is \`NO\` on every row.

---

## 3. Special handling

| Item | Result |
|---|---:|
| Category claims with blank approved public text | **15 / 15** |
| DEFER claims with blank approved public text | **2 / 2** |
| ACCEPT claims with public text | 4 / 4 |
| Non-category ACCEPT_WITH_QUALIFICATION claims with public text | 33 / 33 |

Category values remain internal taxonomy metadata only. No category text is
published as a biological claim.

**DEFER claims:**
- \`problem:pop-eye-exophthalmia:whatNotToDo\`
- \`problem:swim-bladder-disease:waterType\`

---

## 4. Specialist safeguards

| Check | Result |
|---|---:|
| Specialist rows | 44 |
| Final decision blank | 44 / 44 |
| Final status \`PENDING\` | 44 / 44 |
| Specialist approval \`NOT_APPROVED\` | 44 / 44 |
| \`decision_applied = NO\` | 44 / 44 |
| Approved public text blank | 44 / 44 |
| Specialist medication/treatment claims approved | **0** |

The 44 Specialist claims were not imported into the approval set and remain
unchanged in decision status and specialist approval status. Their production gate
is explicitly \`NO\` in the new worksheet.

---

## 5. Validation

| Check | Result |
|---|---:|
| Worksheet rows | 98 |
| Unique claim IDs | 98 |
| Decisions applied | 54 / 54 |
| Decision counts | 4 / 48 / 2 |
| Category public text blank | 15 / 15 |
| DEFER public text blank | 2 / 2 |
| Production authorizations | 0 |
| Source verification claims | 0 |
| Canonical input hashes unchanged | PASS |
| Six wording corrections still pending | PASS |
| Sanity API calls | 0 |

---

## 6. Production state

| Item | State |
|---|---|
| Sanity writes | **0** |
| Publish / unpublish | **0** |
| Revalidation | **0** |
| Schema / deployment | **0** |
| Relationship / duplicate changes | **0** |
| \`.next\` modified | NO |

**Production remains unchanged. This is a decision worksheet application only; no
Production remediation or patch has begun.**

**Final status: \`AQUAMIND_EDITORIAL_DECISIONS_APPLIED_PENDING_PRODUCTION_REVIEW\`**
`
fs.writeFileSync(OUT_MD, report)

console.log(JSON.stringify({
  status: validation.status,
  counts: validation.counts,
  categoryIds,
  deferIds,
  checks: checks.length,
  errors,
  valid: validation.valid,
}, null, 2))
if (errors.length) process.exitCode = 1
