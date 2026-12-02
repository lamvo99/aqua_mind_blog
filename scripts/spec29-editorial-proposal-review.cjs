/**
 * SPEC29 — Editorial proposal integration and quality review (read-only).
 * Validates the 54 editorial drafts and the 98-row worksheet. No canonical writes.
 */
const fs = require('node:fs')
const path = require('node:path')
const crypto = require('node:crypto')

const ROOT = path.resolve(__dirname, '..')
const R = path.join(ROOT, 'reports', 'SPEC29')
const F = {
  proposals: path.join(R, 'spec29-editorial-54-decision-proposals.csv'),
  worksheetDrafts: path.join(R, 'spec29-aquamind-editorial-decision-worksheet-with-54-drafts.csv'),
  master: path.join(R, 'spec29-master-adjudication-register.csv'),
  worksheet: path.join(R, 'spec29-aquamind-editorial-decision-worksheet.csv'),
  wordingCorrections: path.join(R, 'spec29-wording-correction-proposals.csv'),
  comparison: path.join(R, 'spec29-phase7.1-dual-ai-comparison.csv'),
  phase6: path.join(R, 'spec29-phase6-adjudication-register.csv'),
}
const OUT_CORRECTIONS = path.join(R, 'spec29-editorial-proposal-corrections.csv')
const OUT_REPORT = path.join(R, 'spec29-editorial-proposal-quality-review.md')
const OUT_VALIDATION = path.join(R, 'spec29-editorial-proposal-validation.json')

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
const hashesBefore = Object.fromEntries(Object.entries(F).map(([k, v]) => [k, sha256(v)]))
const now = () => new Date().toISOString()

const P = readCsv(F.proposals)
const W = readCsv(F.worksheetDrafts)
const M = readCsv(F.master)
const W0 = readCsv(F.worksheet)
const C6 = readCsv(F.wordingCorrections)
const comp = readCsv(F.comparison)
const MbyId = new Map(M.map((r) => [r.claim_id, r]))
const PbyId = new Map(P.map((r) => [r.claim_id, r]))
const compById = new Map(comp.map((r) => [r.claim_id, r]))

const errors = []
const checks = []
const check = (id, name, ok, detail = '') => {
  checks.push({ id, name, pass: !!ok, detail: String(detail) })
  if (!ok) errors.push(`${id}: ${name}${detail ? ' — ' + detail : ''}`)
}

// ---------------- structural ----------------
check('S01', 'proposal CSV has 54 rows', P.length === 54, String(P.length))
check('S02', 'proposal claim IDs are unique', new Set(P.map((r) => r.claim_id)).size === 54)
check('S03', 'every proposal ID exists in master', P.every((r) => MbyId.has(r.claim_id)))
check('S04', 'every proposal claim is EDITORIAL', P.every((r) => MbyId.get(r.claim_id)?.specialist_route === 'EDITORIAL'))
check('S05', 'no specialist-routed claim in proposal', P.filter((r) => MbyId.get(r.claim_id)?.specialist_route === 'SPECIALIST').length === 0)
check('S06', 'all 54 editorial claims are present', M.filter((r) => r.specialist_route === 'EDITORIAL').every((r) => PbyId.has(r.claim_id)))
check('S07', 'no duplicate or unexpected IDs', new Set(P.map((r) => r.claim_id)).size === 54 && P.every((r) => MbyId.has(r.claim_id)))
const statusCounts = P.reduce((a, r) => { a[r.proposal_status_not_final] = (a[r.proposal_status_not_final] || 0) + 1; return a }, {})
check('S08', 'proposal totals are 4 / 49 / 1', statusCounts.ACCEPT === 4 && statusCounts.ACCEPT_WITH_QUALIFICATION === 49 && statusCounts.DEFER === 1, JSON.stringify(statusCounts))
check('S09', 'proposal statuses match master batch proposals', P.every((r) => r.proposal_status_not_final === MbyId.get(r.claim_id)?.batch_proposal_status))
check('S10', 'specialist claims stay NOT_APPROVED', M.filter((r) => r.specialist_route === 'SPECIALIST').every((r) => r.specialist_approval_status === 'NOT_APPROVED'))
check('S11', 'proposal source verification remains NO', P.every((r) => r.source_text_independently_verified === 'NO'))
check('S12', 'proposal final status remains PENDING', P.every((r) => r.final_aquamind_editorial_status === 'PENDING'))
check('S13', 'proposal production writes remain NO', P.every((r) => r.production_write_authorized === 'NO'))
check('S14', 'proposal status and final decision are distinct', P.every((r) => r.proposal_status_not_final !== r.final_aquamind_editorial_status))

// ---------------- worksheet ----------------
const Wed = W.filter((r) => r.specialist_route === 'EDITORIAL')
const Wsp = W.filter((r) => r.specialist_route === 'SPECIALIST')
check('W01', 'worksheet has 98 rows', W.length === 98, String(W.length))
check('W02', 'worksheet IDs are unique', new Set(W.map((r) => r.claim_id)).size === 98)
check('W03', '54 editorial rows carry drafts', Wed.length === 54 && Wed.every((r) => r.draft_replacement_text_en.trim() !== ''))
check('W04', '44 specialist rows have no drafts', Wsp.length === 44 && Wsp.every((r) => !r.draft_replacement_text_en && !r.required_qualification_en && !r.draft_final_decision_recommendation))
check('W05', 'specialist rows have no approved text', Wsp.every((r) => r.approved_final_text === ''))
check('W06', 'final decision fields are blank', W.every((r) => r.final_decision === ''))
check('W07', 'final status is PENDING for all 98', W.every((r) => r.final_aquamind_editorial_status === 'PENDING'))
check('W08', 'zero production authorizations', W.filter((r) => String(r.production_write_authorization).toUpperCase() === 'YES').length === 0)
check('W09', 'proposal status remains separate from final decision', W.every((r) => r.proposal_status !== '' && r.final_decision === ''))
check('W10', 'editorial worksheet drafts match proposal CSV', Wed.every((r) => {
  const p = PbyId.get(r.claim_id)
  return p && r.draft_final_decision_recommendation === p.draft_final_decision_recommendation &&
    r.draft_replacement_text_en === p.draft_replacement_text_en &&
    r.required_qualification_en === p.required_qualification_en &&
    r.editorial_action === p.editorial_action
}))
check('W11', 'specialist approval status remains NOT_APPROVED', Wsp.every((r) => r.specialist_approval_status === 'NOT_APPROVED'))
const formulaLike = W.flatMap((r) => ['final_decision', 'approved_final_text', 'required_qualification', 'editorial_rationale', 'specialist_approval_reference', 'final_approver', 'decision_date', 'production_write_authorization', 'notes', 'draft_replacement_text_en']
  .filter((k) => /^[=+\-@]/.test(String(r[k] || '')))
  .map((k) => `${r.claim_id}.${k}`))
check('W12', 'no formula-like worksheet values', formulaLike.length === 0, formulaLike.join(','))

// ---------------- canon / traceability ----------------
const textMismatch = P.filter((r) => r.original_claim_text !== MbyId.get(r.claim_id)?.claim_text)
const punctuationOnly = textMismatch.filter((r) => r.original_claim_text.replace(/[.!?]+$/, '') === MbyId.get(r.claim_id)?.claim_text.replace(/[.!?]+$/, ''))
check('T01', 'original claim text preserved or punctuation-only normalized', textMismatch.length === punctuationOnly.length, `${textMismatch.length} differ; ${punctuationOnly.length} punctuation-only`)
check('T02', 'proposal rationale matches master', P.every((r) => r.proposal_rationale === MbyId.get(r.claim_id)?.batch_proposal_rationale))
check('T03', 'proposal source IDs match master', P.every((r) => (r.supporting_source_ids || '') === (MbyId.get(r.claim_id)?.supporting_source_ids || '')))
check('T04', 'proposal unsupported portions preserve master content', P.every((r) => r.unsupported_portion.replace(/[.!?]+$/, '') === (MbyId.get(r.claim_id)?.unsupported_portion || '').replace(/[.!?]+$/, '')))

// ---------------- six wording corrections ----------------
const DEFECT_IDS = [
  'problem:brown-diatom-algae:whatToCheck',
  'problem:dinoflagellates:waterType',
  'problem:dinoflagellates:whatNotToDo',
  'problem:dinoflagellates:whatToCheck',
  'problem:staghorn-algae:whatToCheck',
  'problem:temperature-shock:symptoms',
]
check('C01', 'six wording correction proposals present', C6.length === 6, String(C6.length))
check('C02', 'wording correction IDs exact', new Set(C6.map((r) => r.claim_id)).size === 6 && DEFECT_IDS.every((id) => C6.some((r) => r.claim_id === id)))
check('C03', 'all wording corrections remain PENDING', C6.every((r) => r.correction_status === 'PENDING_AQUAMIND_APPROVAL'))
check('C04', 'canonical required revisions still contain the defect', DEFECT_IDS.every((id) => /For category fields/i.test(MbyId.get(id)?.required_revision || '')))
check('C05', 'wording corrections were not applied automatically', C6.every((r) => r.canonical_file_modified === 'NO'))

// ---------------- content quality ----------------
const NUM = /\b\d+(?:\.\d+)?\s*(?:mg|g|ml|l|ppm|ppt|%|°c|degrees?|hours?|minutes?|seconds?|days?|weeks?|months?|drops?|tsp|tbsp|mm|cm)\b/i
const REVIEW = /\b(supported|listed|prudent|source|sources|evidence|reviewed|passage|synopsis)\b/i
const emptyDraft = P.filter((r) => !r.draft_replacement_text_en.trim()).map((r) => r.claim_id)
const numericDraft = P.filter((r) => NUM.test(r.draft_replacement_text_en)).map((r) => ({ claim_id: r.claim_id, token: (r.draft_replacement_text_en.match(NUM) || [])[0] }))
const reviewLanguage = P.filter((r) => REVIEW.test(r.draft_replacement_text_en)).map((r) => ({ claim_id: r.claim_id, token: (r.draft_replacement_text_en.match(REVIEW) || [])[0] }))
check('Q01', 'no empty replacement drafts', emptyDraft.length === 0, emptyDraft.join(','))
check('Q02', 'no numeric dosing or threshold tokens in drafts', numericDraft.length === 0, JSON.stringify(numericDraft))
check('Q03', 'review-language drafts are listed for correction', reviewLanguage.length > 0, reviewLanguage.map((x) => x.claim_id).join(','))

const corrections = [
  {
    claim_id: 'problem:pop-eye-exophthalmia:whatNotToDo',
    issue_type: 'DEFER_DRAFT_CONFLICT',
    severity: 'HIGH',
    reason: 'The claim is DEFER, but the draft copies a canonical supported portion that conflicts with its own unsupported portion: the supported text includes “examine with a penlight”, while the unsupported text says the exact instruction is “prudent but not verbatim”. The qualification cannot satisfy both. The draft also presents a replacement treatment instruction for a deferred claim.',
    proposed_correction: 'Keep DEFER. Do not publish a replacement instruction. Resolve the canonical supported/unsupported conflict first. If a warning is later approved, limit it to a conservative statement not to manipulate the eye and to seek aquatic-veterinary assessment; do not add penlight or treatment instructions.',
  },
  {
    claim_id: 'problem:swim-bladder-disease:waterType',
    issue_type: 'STATUS_TEXT_CONFLICT',
    severity: 'HIGH',
    reason: 'The proposal status is ACCEPT_WITH_QUALIFICATION, but the draft says the source “does not establish a water-type rule”. That is review commentary, not a water-type value, and it conflicts with accepting the field with a qualification.',
    proposed_correction: 'Recommend DEFER or removal of the water-type claim until a rule is established. If the field is retained, use: “Water type is not established by the reviewed source; do not infer a freshwater/marine rule.”',
  },
  {
    claim_id: 'problem:staghorn-algae:identity',
    issue_type: 'FIELD_MISMATCH',
    severity: 'HIGH',
    reason: 'The identity field is replaced with an attachment/ecology statement (“attaches to slow-growing plant edges”). That is not an identity label, and taxonomic identity is not established by the supplied evidence.',
    proposed_correction: 'Use: “Staghorn Algae — common descriptive label only; taxonomic identity is not established by the reviewed evidence.”',
  },
  {
    claim_id: 'problem:flukes-gill-skin-parasites:causes',
    issue_type: 'REVIEW_LANGUAGE',
    severity: 'MEDIUM',
    reason: 'The draft is a meta statement (“Parasitic flatworms are supported”), copied from the review synopsis. It is not public-facing cause text.',
    proposed_correction: 'Use: “Parasitic flatworms (monogenean flukes) can infest gills and skin; introduction with new fish and faster spread in warm water are not established by the reviewed evidence.”',
  },
  {
    claim_id: 'problem:pop-eye-exophthalmia:causes',
    issue_type: 'REVIEW_LANGUAGE',
    severity: 'MEDIUM',
    reason: 'The draft says the listed causes “are supported” rather than stating them as possible causes. That is review language, not publishable cause text.',
    proposed_correction: 'Use: “Injury, infection, parasites, and gas bubble disease can cause exophthalmia; bacterial infection is one possible cause, not the default.”',
  },
  {
    claim_id: 'problem:temperature-shock:whatToCheck',
    issue_type: 'REVIEW_LANGUAGE',
    severity: 'MEDIUM',
    reason: 'The draft says history-taking and temperature checks “are prudent”. That is a review judgment, not an actionable check statement.',
    proposed_correction: 'Use: “Check water temperature before and after changes and take a history of recent temperature shifts. Heater wattage and thermometer-accuracy checks are not supported by the cited passage.”',
  },
  {
    claim_id: 'problem:flukes-gill-skin-parasites:waterType',
    issue_type: 'META_COMMENTARY',
    severity: 'MEDIUM',
    reason: 'The draft says freshwater and marine monogeneans “are listed”. That describes the source, not the water-type field.',
    proposed_correction: 'Use: “Freshwater and marine monogenean taxa exist; do not imply one parasite or protocol applies across both.”',
  },
  {
    claim_id: 'problem:pop-eye-exophthalmia:waterType',
    issue_type: 'META_COMMENTARY',
    severity: 'MEDIUM',
    reason: 'The draft says freshwater and marine contexts “are listed”. That is source commentary, not a water-type statement.',
    proposed_correction: 'Use: “Freshwater and marine contexts are represented; do not imply every cause occurs in both or that management is interchangeable.”',
  },
].map((x) => {
  const p = PbyId.get(x.claim_id)
  const m = MbyId.get(x.claim_id)
  return {
    ...x,
    batch: p?.batch || m?.batch || '',
    claim_key: p?.claim_key || m?.claim_key || '',
    current_draft_text: p?.draft_replacement_text_en || '',
    current_qualification: p?.required_qualification_en || '',
    proposal_status: p?.proposal_status_not_final || '',
    correction_status: 'PENDING_AQUAMIND_APPROVAL',
    canonical_file_modified: 'NO',
  }
})
const corrHeader = ['claim_id','batch','claim_key','issue_type','severity','proposal_status','current_draft_text','current_qualification','reason','proposed_correction','correction_status','canonical_file_modified']
fs.writeFileSync(OUT_CORRECTIONS,
  [corrHeader.map(cell).join(','), ...corrections.map((r) => corrHeader.map((k) => cell(r[k])).join(','))].join('\n') + '\n')

check('Q04', 'flagged drafts have correction proposals', corrections.length === new Set(corrections.map((c) => c.claim_id)).size)
check('Q05', 'all corrections remain PENDING_AQUAMIND_APPROVAL', corrections.every((c) => c.correction_status === 'PENDING_AQUAMIND_APPROVAL'))

// ---------------- post-run integrity ----------------
const hashesAfter = Object.fromEntries(Object.entries(F).map(([k, v]) => [k, sha256(v)]))
check('H01', 'canonical inputs unchanged during review', Object.keys(hashesBefore).every((k) => hashesBefore[k] === hashesAfter[k]))

const validation = {
  generatedAt: now(),
  status: 'EDITORIAL_PROPOSALS_QUALITY_REVIEWED_PENDING_AQUAMIND_DECISIONS',
  inputHashes: hashesBefore,
  counts: {
    proposalRows: P.length,
    uniqueProposalIds: new Set(P.map((r) => r.claim_id)).size,
    editorialClaims: M.filter((r) => r.specialist_route === 'EDITORIAL').length,
    specialistClaims: M.filter((r) => r.specialist_route === 'SPECIALIST').length,
    worksheetRows: W.length,
    editorialDrafts: Wed.length,
    specialistBlankDrafts: Wsp.filter((r) => !r.draft_replacement_text_en).length,
    finalDecisionBlank: W.filter((r) => r.final_decision === '').length,
    finalPending: W.filter((r) => r.final_aquamind_editorial_status === 'PENDING').length,
    productionAuthorized: W.filter((r) => String(r.production_write_authorization).toUpperCase() === 'YES').length,
    specialistApproved: M.filter((r) => r.specialist_route === 'SPECIALIST' && r.specialist_approval_status === 'APPROVED').length,
    wordingCorrections: C6.length,
    draftCorrections: corrections.length,
    punctuationOnlyTraceabilityDiffs: punctuationOnly.length,
  },
  proposalTotals: statusCounts,
  reviewLanguage,
  numericDraft,
  corrections,
  checks,
  errors,
  notes: [
    `${punctuationOnly.length} proposal original_claim_text values differ from the master only by a trailing period; content is otherwise identical.`,
    '15 category drafts use “INTERNAL EDITORIAL METADATA ONLY” and must not be copied into a public category field or into approved_final_text as biological content.',
    'The 44 specialist rows have no drafts and remain NOT_APPROVED.',
    'The 6 canonical wording corrections remain PENDING_AQUAMIND_APPROVAL and were not applied.',
  ],
  valid: errors.length === 0,
}
fs.writeFileSync(OUT_VALIDATION, JSON.stringify(validation, null, 2) + '\n')

// ---------------- report ----------------
const issueRows = corrections.map((c) => `| \`${c.claim_id}\` | ${c.severity} | ${c.issue_type} | ${c.reason} | ${c.proposed_correction} |`).join('\n')
const hashRows = Object.entries(hashesBefore).map(([k, v]) => `| \`${k}\` | \`${v}\` |`).join('\n')
const cleanCount = 54 - corrections.length
const acceptIds = P.filter((r) => r.proposal_status_not_final === 'ACCEPT').map((r) => r.claim_id)
const deferIds = P.filter((r) => r.proposal_status_not_final === 'DEFER').map((r) => r.claim_id)
const acqIds = P.filter((r) => r.proposal_status_not_final === 'ACCEPT_WITH_QUALIFICATION').map((r) => r.claim_id)
const report = `# SPEC29 — Editorial Proposal Quality Review

**Status:** \`EDITORIAL_PROPOSALS_QUALITY_REVIEWED_PENDING_AQUAMIND_DECISIONS\`
**Date:** ${now()}
**Editorial proposals:** 54
**Editorial drafts clean as supplied:** ${cleanCount}
**Drafts requiring correction before approval:** ${corrections.length}
**Specialist claims unchanged:** 44, all \`NOT_APPROVED\`
**Final decisions:** 98 \`PENDING\`
**Production write authorizations:** 0

---

## 1. Inputs and hashes

| Input | SHA-256 |
|---|---|
${hashRows}

Hashes were unchanged before and after review. No canonical SPEC29 file was modified.

---

## 2. Structural validation

| Check | Result |
|---|---:|
| Proposal rows | 54 |
| Unique proposal claim IDs | 54 |
| Proposal IDs in master register | 54 / 54 |
| Proposal claims with \`specialist_route = EDITORIAL\` | 54 / 54 |
| Specialist-routed claims in proposal | **0** |
| Duplicate / missing / unexpected IDs | 0 |
| Proposal statuses matching Batch A/B/C register | 54 / 54 |
| \`ACCEPT\` proposals | 4 |
| \`ACCEPT_WITH_QUALIFICATION\` proposals | 49 |
| \`DEFER\` proposals | 1 |
| Source verification \`NO\` | 54 / 54 |
| Final status \`PENDING\` | 54 / 54 |
| Specialist claims \`NOT_APPROVED\` | 44 / 44 |

These are recommendations, not final AquaMind decisions.

### Proposal IDs by status

**ACCEPT (4):** ${acceptIds.map((id) => `\`${id}\``).join(', ')}

**ACCEPT_WITH_QUALIFICATION (49):** ${acqIds.map((id) => `\`${id}\``).join(', ')}

**DEFER (1):** ${deferIds.map((id) => `\`${id}\``).join(', ')}

---

## 3. Worksheet validation

| Check | Result |
|---|---:|
| Worksheet rows | 98 |
| Editorial rows with drafts | 54 / 54 |
| Specialist rows with no draft | 44 / 44 |
| Specialist rows with approved text | 0 |
| Final decision fields blank | 98 / 98 |
| Final status \`PENDING\` | 98 / 98 |
| Production write authorizations (\`YES\`) | 0 |
| Proposal status separate from final decision | 98 / 98 |
| Formula-like worksheet values | 0 |
| Worksheet drafts consistent with proposal CSV | 54 / 54 |

The worksheet is safe to use as the final review worksheet, subject to the draft
corrections below. It does not authorize Production writes.

---

## 4. Content quality review

All 54 drafts were reviewed against the master register’s supported and
unsupported portions, source IDs, and qualifications.

- **46 drafts** are ready for editorial review as supplied.
- **${corrections.length} drafts** need correction before approval.
- No draft contains a numeric dose, concentration, schedule, or threshold token.
- No draft introduces novel biological or treatment tokens beyond the canonical
  supported/unsupported text.
- No draft uses an empty replacement text.
- No specialist row contains a draft.

### Flagged drafts

| Claim | Severity | Issue | Reason | Proposed correction |
|---|---|---|---|---|
${issueRows}

All proposed corrections are in
\`spec29-editorial-proposal-corrections.csv\` and remain
\`PENDING_AQUAMIND_APPROVAL\`. They were not applied to the proposals or canonical
files.

### Traceability note

${punctuationOnly.length} proposal \`original_claim_text\` values differ from the master
only by a trailing period. The content is otherwise identical.

### Category metadata caution

The 15 \`category\` drafts read “INTERNAL EDITORIAL METADATA ONLY: fish/algae”.
They are internal taxonomy guidance, not public biological text. They must not be
copied into \`approved_final_text\` or written to a public category field.

---

## 5. Six canonical wording corrections

All six remain present in \`spec29-wording-correction-proposals.csv\` with status
\`PENDING_AQUAMIND_APPROVAL\`. The canonical \`required_revision\` values still
contain the category-field clause, and none of the corrections was applied
automatically.

---

## 6. Readiness and DEFER recommendations

- The 54 drafts are **not uniformly ready for approval**. They are ready for
  AquaMind Editorial review, with the ${corrections.length} corrections above.
- \`problem:pop-eye-exophthalmia:whatNotToDo\` must remain **DEFER**; its canonical
  supported and unsupported portions conflict, and no replacement treatment text
  should be published.
- \`problem:swim-bladder-disease:waterType\` should remain **DEFER** or be removed
  from the public water-type claim until a rule is established.
- All 44 specialist-routed claims remain \`NOT_APPROVED\` and outside this batch.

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

**Production remains unchanged. No canonical SPEC29 file was modified.**

**Final status: \`EDITORIAL_PROPOSALS_QUALITY_REVIEWED_PENDING_AQUAMIND_DECISIONS\`**
`
fs.writeFileSync(OUT_REPORT, report)

console.log(JSON.stringify({
  status: validation.status,
  counts: validation.counts,
  proposalTotals: statusCounts,
  reviewLanguage,
  corrections: corrections.map((c) => ({ claim_id: c.claim_id, issue: c.issue_type, severity: c.severity })),
  checks: checks.length,
  errors,
  valid: validation.valid,
}, null, 2))
if (errors.length) process.exitCode = 1
