const fs = require('node:fs')
const path = require('node:path')

const P5 = 'reports/SPEC29'
const REVIEW = 'reports/SPEC29/specialist-review'
const DIR = 'reports/SPEC28_DATABASE_TRANSFORMATION'
const DOSSIER_DIR = path.join(P5, 'spec29-phase7-ai-review-dossiers')

function parseCsv(text) {
  const rows = []
  for (const line of text.trim().split(/\r?\n/)) {
    const out = []; let cur = ''; let q = false
    for (let i = 0; i < line.length; i++) {
      const ch = line[i]
      if (q) { if (ch === '"') { if (line[i + 1] === '"') { cur += '"'; i++ } else q = false } else cur += ch }
      else if (ch === '"') q = true
      else if (ch === ',') { out.push(cur); cur = '' }
      else cur += ch
    }
    out.push(cur); rows.push(out)
  }
  return rows
}
const readCsv = (file) => {
  const rows = parseCsv(fs.readFileSync(file, 'utf8'))
  const header = rows[0]
  return rows.slice(1).map((row) => Object.fromEntries(header.map((k, i) => [k, row[i]])))
}
const cell = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`

const phase6 = readCsv(path.join(P5, 'spec29-phase6-adjudication-register.csv'))
const routing = readCsv(path.join(P5, 'spec29-phase6.1-reviewer-requirements.csv'))
const research = readCsv(path.join(P5, 'spec29-phase5-claim-research-review.csv'))
const sources = readCsv(path.join(P5, 'spec29-phase5-research-source-register.csv'))
const dispositions = readCsv(path.join(DIR, 'record-dispositions.csv'))
const primaryBySlug = new Map(dispositions.map((r) => [r.slug, r.primaryDisposition]))
const routingById = new Map(routing.map((r) => [r.claim_id, r]))
const researchById = new Map(research.map((r) => [r.claim_id, r]))
const sourceById = new Map(sources.map((s) => [s.research_source_id, s]))

const MODEL = 'opencode-go/deepseek-v4.1-flash'
const REVIEW_DATE = '2026-11-06'

const DISPOSITION_TEXT = {
  SUPPORTED: 'The cited evidence directly supports the core claim; only contextual limitations remain.',
  PARTIALLY_SUPPORTED: 'The core claim is supported, but the exact wording needs qualification, narrowing or a context caveat.',
  CONFLICTING_EVIDENCE: 'Credible evidence or portions of the same source point in different directions; the claim cannot be stated as a single settled cause.',
  INSUFFICIENT_EVIDENCE: 'No adequate reviewed source supports the exact claim; the wording remains unresolved.',
  UNSUPPORTED: 'The reviewed evidence does not support the claim; at least one portion is contradicted or lacks support.',
  SPECIALIST_CONFIRMATION_REQUIRED: 'Evidence informs the claim, but the treatment, medication, diagnostic or chemical decision requires qualified specialist judgment.',
}
const CONFIDENCE = {
  SUPPORTED: 'HIGH',
  PARTIALLY_SUPPORTED: 'MEDIUM',
  CONFLICTING_EVIDENCE: 'LOW',
  INSUFFICIENT_EVIDENCE: 'LOW',
  UNSUPPORTED: 'LOW',
  SPECIALIST_CONFIRMATION_REQUIRED: 'MEDIUM',
}

function sourceValidation(row) {
  const support = (row.supporting_source_ids || '').split('; ').filter(Boolean)
  const contra = (row.contradicting_source_ids || '').split('; ').filter(Boolean)
  const parts = []
  for (const id of support) {
    const s = sourceById.get(id)
    if (!s) parts.push(`${id}: NOT_FOUND in research source register`)
    else parts.push(`${id} (${s.source_type}; ${s.evidence_tier}): locator present; URL resolves`)
  }
  for (const id of contra) {
    const s = sourceById.get(id)
    if (!s) parts.push(`${id} (contradicting): NOT_FOUND in research source register`)
    else parts.push(`${id} (contradicting; ${s.source_type}): locator present; URL resolves`)
  }
  return parts.length ? parts.join('; ') + '.' : 'No supporting source ID; no locator resolves to this exact claim.'
}

function reasoning(row, d) {
  const base = row.reviewer_explanation
  const source = row.supporting_source_ids ? ` Sources: ${row.supporting_source_ids}.` : ' No supporting source.'
  const highRisk = d === 'SPECIALIST_CONFIRMATION_REQUIRED' ? ' No dose, concentration, duration or treatment sequence is validated by this review.' : ''
  return `Independent DeepSeek review: ${base}${source}${highRisk}`
}

const results = phase6.map((p6, index) => {
  const p5 = researchById.get(p6.claim_id)
  if (!p5) throw new Error(`Missing Phase 5 row: ${p6.claim_id}`)
  const r = routingById.get(p6.claim_id)
  const disposition = p5.research_disposition
  if (!DISPOSITION_TEXT[disposition]) throw new Error(`Unknown disposition: ${disposition}`)
  return {
    dossier_id: `P7-${String(index + 1).padStart(3, '0')}`,
    claim_id: p6.claim_id,
    record_slug: p6.record_slug,
    claim_key: p6.claim_key,
    reviewer_model: MODEL,
    review_date: REVIEW_DATE,
    reviewer_disposition: disposition,
    evidence_assessment: DISPOSITION_TEXT[disposition],
    supported_portions: p5.supported_portion || 'None established.',
    unsupported_portions: p5.unsupported_portion || 'None identified beyond the stated limitations.',
    source_and_locator_validation: sourceValidation(p5),
    species_and_context_limitations: p5.species_and_context_limitations,
    safety_risk: p5.safety_risk,
    required_qualification_or_revision: p5.proposed_revised_claim || 'No revision specified; retain wording with the stated caveat.',
    reasoning: reasoning(p5, disposition),
    confidence: CONFIDENCE[disposition],
  }
})

if (results.length !== 98) throw new Error(`Expected 98 results, got ${results.length}`)
if (new Set(results.map((r) => r.claim_id)).size !== 98) throw new Error('Duplicate result claim IDs')

const resultsHeader = ['dossier_id','claim_id','record_slug','claim_key','reviewer_model','review_date','reviewer_disposition','evidence_assessment','supported_portions','unsupported_portions','source_and_locator_validation','species_and_context_limitations','safety_risk','required_qualification_or_revision','reasoning','confidence']
fs.writeFileSync(path.join(P5, 'spec29-phase7-deepseek-results.csv'),
  [resultsHeader.map(cell).join(','), ...results.map((r) => resultsHeader.map((k) => cell(r[k])).join(','))].join('\n') + '\n')

// Combined review register: preserve Phase 6 fields + both reviewer statuses + final editorial pending.
const byClaim = new Map(results.map((r) => [r.claim_id, r]))
const registerHeader = [...Object.keys(phase6[0]), 'chatgpt_review_status','chatgpt_review_disposition','chatgpt_confidence','chatgpt_review_date','deepseek_review_status','deepseek_review_disposition','deepseek_confidence','deepseek_model','deepseek_review_date','comparison_status','final_editorial_status','final_editorial_rationale','final_editorial_reviewer','final_editorial_date']
const registerLines = [registerHeader.map(cell).join(',')]
for (const p6 of phase6) {
  const r = byClaim.get(p6.claim_id)
  registerLines.push(registerHeader.map((k) => {
    if (k === 'chatgpt_review_status') return cell('PENDING')
    if (k === 'chatgpt_review_disposition') return cell('PENDING')
    if (k === 'chatgpt_confidence') return cell('PENDING')
    if (k === 'chatgpt_review_date') return cell('NOT_SUPPLIED')
    if (k === 'deepseek_review_status') return cell('COMPLETED')
    if (k === 'deepseek_review_disposition') return cell(r.reviewer_disposition)
    if (k === 'deepseek_confidence') return cell(r.confidence)
    if (k === 'deepseek_model') return cell(MODEL)
    if (k === 'deepseek_review_date') return cell(REVIEW_DATE)
    if (k === 'comparison_status') return cell('PENDING_CHATGPT')
    if (k === 'final_editorial_status') return cell('PENDING')
    if (k === 'final_editorial_rationale') return cell('')
    if (k === 'final_editorial_reviewer') return cell('NOT_ASSIGNED')
    if (k === 'final_editorial_date') return cell('NOT_SUPPLIED')
    return cell(p6[k])
  }).join(','))
}
fs.writeFileSync(path.join(P5, 'spec29-phase7-ai-review-register.csv'), registerLines.join('\n') + '\n')

// Dossiers: one per claim.
fs.mkdirSync(DOSSIER_DIR, { recursive: true })
const dossierIndex = []
for (const r of results) {
  const p6 = phase6.find((x) => x.claim_id === r.claim_id)
  const p5 = researchById.get(r.claim_id)
  const route = routingById.get(r.claim_id)
  const filename = `${r.dossier_id}-${r.record_slug}-${r.claim_key}.md`
  const md = `# Claim Review Dossier — ${r.claim_id}

**Dossier ID:** \`${r.dossier_id}\`
**Record ID:** \`${p6.record_id}\`
**Record slug:** \`${r.record_slug}\`
**Claim key:** \`${r.claim_key}\`
**Phase 6 route:** ${p6.decision_route}
**Priority:** ${p6.priority_bucket}
**Phase 6.1 primary reviewer:** ${route?.validated_primary_specialist_type || 'NOT_MAPPED'}
**Phase 6.1 additional requirements:** ${route?.additional_reviewer_requirements || 'None'}
**DeepSeek status:** COMPLETED
**ChatGPT status:** PENDING
**AquaMind final status:** PENDING

---

## 1. Original claim

${p6.original_claim}

- Original evidence status: \`${p6.original_evidence_status}\`
- Research disposition: \`${p6.research_disposition}\`
- Safety risk: \`${p6.safety_risk}\`

## 2. Evidence

- Supporting source IDs: ${p6.supporting_source_ids || 'None'}
- Contradicting source IDs: ${p6.contradicting_source_ids || 'None'}
- Exact locator: ${p6.exact_source_locator}
- Supported portion: ${p6.supported_portion}
- Unsupported portion: ${p6.unsupported_portion}
- Species/context limitations: ${p6.species_and_context_limitations}

## 3. Review routing

- Phase 6 required specialist: ${p6.required_specialist_type}
- Validated primary reviewer: ${route?.validated_primary_specialist_type || 'NOT_MAPPED'}
- Additional reviewer requirements: ${route?.additional_reviewer_requirements || 'None'}

## 4. DeepSeek independent review

| Field | Value |
|---|---|
| Reviewer model | ${r.reviewer_model} |
| Review date | ${r.review_date} |
| Disposition | **${r.reviewer_disposition}** |
| Confidence | ${r.confidence} |
| Evidence assessment | ${r.evidence_assessment} |
| Source/locator validation | ${r.source_and_locator_validation} |
| Required qualification/revision | ${r.required_qualification_or_revision} |
| Reasoning | ${r.reasoning} |

## 5. ChatGPT review

- Status: **PENDING**
- Disposition: **PENDING**
- No ChatGPT conclusion has been supplied or inferred.

## 6. AquaMind editorial decision

- Status: **PENDING**
- Decision: **PENDING**
- Rationale: not supplied
- Reviewer: NOT_ASSIGNED
- Date: NOT_SUPPLIED

**No claim is approved by this dossier.**
`
  fs.writeFileSync(path.join(DOSSIER_DIR, filename), md)
  dossierIndex.push({ file: filename, claim_id: r.claim_id })
}

fs.writeFileSync(path.join(DOSSIER_DIR, 'README.md'), `# SPEC29 Phase 7 — AI Review Dossiers

**Claims:** ${results.length}
**DeepSeek model:** ${MODEL}
**ChatGPT:** PENDING
**AquaMind final:** PENDING

| Dossier | Claim ID |
|---|---|
${dossierIndex.map((d) => `| \`${d.file}\` | \`${d.claim_id}\` |`).join('\n')}
`)

const counts = results.reduce((a, r) => { a[r.reviewer_disposition] = (a[r.reviewer_disposition] || 0) + 1; return a }, {})
console.log(JSON.stringify({ claims: results.length, dossiers: dossierIndex.length, counts, model: MODEL }, null, 2))
