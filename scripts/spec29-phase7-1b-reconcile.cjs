const fs = require('node:fs')
const path = require('node:path')

const P5 = 'reports/SPEC29'
const CHATGPT = path.join(P5, 'ChatGPT_Review_SPEC29_Phase7_CORRECTED.csv')
const OLD_CHATGPT = path.join(P5, 'spec29-phase7-chatgpt-review-results.csv')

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

const p7 = readCsv(path.join(P5, 'spec29-phase7-ai-review-register.csv'))
const ds = readCsv(path.join(P5, 'spec29-phase7-deepseek-results.csv'))
const cg = readCsv(CHATGPT)
const oldCg = readCsv(OLD_CHATGPT)
const routing = readCsv(path.join(P5, 'spec29-phase6.1-reviewer-requirements.csv'))
const index = readCsv(path.join(P5, 'specialist-review/record-review-index.csv'))
const dsById = new Map(ds.map((r) => [r.claim_id, r]))
const cgById = new Map(cg.map((r) => [r.claim_id, r]))
const oldCgById = new Map(oldCg.map((r) => [r.claim_id, r]))
const routeById = new Map(routing.map((r) => [r.claim_id, r]))
const recordIdBySlug = new Map(index.map((r) => [r.record_slug, r.record_id]))
const p7Ids = new Set(p7.map((r) => r.claim_id))

const required = ['evidence_assessment','supported_portions','unsupported_portions','source_and_locator_validation','species_and_context_limitations','safety_risk','required_qualification_or_revision','reasoning','confidence']
const missing = []
const invalidDispositions = []
const ALLOWED = new Set(['SUPPORTED','PARTIALLY_SUPPORTED','CONFLICTING_EVIDENCE','INSUFFICIENT_EVIDENCE','UNSUPPORTED','SPECIALIST_CONFIRMATION_REQUIRED'])
for (const r of cg) {
  for (const f of required) if (!String(r[f] || '').trim()) missing.push({ claim_id: r.claim_id, field: f })
  if (!ALLOWED.has(r.reviewer_disposition)) invalidDispositions.push({ claim_id: r.claim_id, disposition: r.reviewer_disposition })
}
const dispositionChanged = cg.filter((r) => oldCgById.get(r.claim_id)?.reviewer_disposition !== r.reviewer_disposition).map((r) => r.claim_id)
const noneCount = cg.filter((r) => /^NONE\b/i.test(String(r.supported_portions || '').trim())).length

const STOP = new Set('a an the and or of to in on for with by from as is are was were be been being this that these those it its their there here not no none cannot can may might should must do does did done has have had using used use claim claims evidence source sources support supported unsupported portion portions'.split(' '))
function tokens(text) {
  const s = String(text || '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim()
  if (!s) return new Set()
  if (/^none\b/.test(s)) return new Set()
  return new Set(s.split(/\s+/).filter((t) => t.length > 2 && !STOP.has(t)))
}
function similarity(a, b) {
  const A = tokens(a), B = tokens(b)
  if (A.size === 0 && B.size === 0) return 1
  if (A.size === 0 || B.size === 0) return 0
  let inter = 0
  for (const t of A) if (B.has(t)) inter++
  return inter / Math.min(A.size, B.size)
}
function classifySim(a, b) {
  const s = similarity(a, b)
  if (s >= 0.55) return { status: 'AGREEMENT', score: s }
  if (s >= 0.25) return { status: 'PARTIAL_AGREEMENT', score: s }
  return { status: 'DISAGREEMENT', score: s }
}
function ids(text) {
  return new Set([...String(text || '').matchAll(/\b(?:S\d{1,3}|R\d{3})\b/g)].map((m) => m[0]))
}
function sameSet(a, b) {
  if (a.size !== b.size) return false
  for (const x of a) if (!b.has(x)) return false
  return true
}

const comparisons = p7.map((row) => {
  const d = dsById.get(row.claim_id)
  const c = cgById.get(row.claim_id)
  if (!d || !c) throw new Error(`Missing reviewer row: ${row.claim_id}`)
  const dispAgree = d.reviewer_disposition === c.reviewer_disposition
  const safetyAgree = d.safety_risk === c.safety_risk
  const confAgree = d.confidence === c.confidence
  const evidence = classifySim(d.evidence_assessment, c.evidence_assessment)
  const supported = classifySim(d.supported_portions, c.supported_portions)
  const unsupported = classifySim(d.unsupported_portions, c.unsupported_portions)
  const context = classifySim(d.species_and_context_limitations, c.species_and_context_limitations)
  const revision = classifySim(d.required_qualification_or_revision, c.required_qualification_or_revision)
  const dsSources = ids(d.source_and_locator_validation)
  const cgSources = ids(c.source_and_locator_validation)
  let sourceStatus
  if (dsSources.size === 0 && cgSources.size === 0) sourceStatus = 'AGREEMENT'
  else if (!sameSet(dsSources, cgSources)) sourceStatus = 'DISAGREEMENT'
  else if (c.source_text_independently_verified === 'NO') sourceStatus = 'PARTIAL_AGREEMENT'
  else sourceStatus = 'AGREEMENT'

  let overall
  if (!dispAgree || !safetyAgree) overall = 'DISAGREEMENT'
  else if ([evidence, supported, unsupported, context, revision].every((x) => x.status === 'AGREEMENT')) overall = 'AGREEMENT'
  else overall = 'PARTIAL_AGREEMENT'

  return {
    claim_id: row.claim_id,
    record_slug: row.record_slug,
    claim_key: row.claim_key,
    phase5_research_disposition: row.research_disposition,
    phase6_priority_bucket: row.priority_bucket,
    phase6_decision_route: row.decision_route,
    phase6_required_specialist_type: row.required_specialist_type,
    phase61_validated_primary: routeById.get(row.claim_id)?.validated_primary_specialist_type || 'NOT_MAPPED',
    phase61_additional_requirements: routeById.get(row.claim_id)?.additional_reviewer_requirements || '',
    deepseek_review_disposition: d.reviewer_disposition,
    deepseek_evidence_assessment: d.evidence_assessment,
    deepseek_supported_portions: d.supported_portions,
    deepseek_unsupported_portions: d.unsupported_portions,
    deepseek_source_validation: d.source_and_locator_validation,
    deepseek_species_context_limitations: d.species_and_context_limitations,
    deepseek_safety_risk: d.safety_risk,
    deepseek_required_revision: d.required_qualification_or_revision,
    deepseek_confidence: d.confidence,
    deepseek_reasoning: d.reasoning,
    chatgpt_review_disposition: c.reviewer_disposition,
    chatgpt_evidence_assessment: c.evidence_assessment,
    chatgpt_supported_portions: c.supported_portions,
    chatgpt_unsupported_portions: c.unsupported_portions,
    chatgpt_source_validation: c.source_and_locator_validation,
    chatgpt_species_context_limitations: c.species_and_context_limitations,
    chatgpt_safety_risk: c.safety_risk,
    chatgpt_required_revision: c.required_qualification_or_revision,
    chatgpt_confidence: c.confidence,
    chatgpt_reasoning: c.reasoning,
    chatgpt_review_status: c.chatgpt_review_status,
    chatgpt_review_date: c.chatgpt_review_date,
    chatgpt_model: c.chatgpt_model,
    chatgpt_source_text_independently_verified: c.source_text_independently_verified,
    chatgpt_source_verification_limitation: c.source_verification_limitation,
    chatgpt_final_approval: c.final_approval,
    disposition_agreement: dispAgree ? 'AGREEMENT' : 'DISAGREEMENT',
    evidence_assessment_agreement: evidence.status,
    evidence_similarity: evidence.score.toFixed(2),
    supported_portion_agreement: supported.status,
    supported_similarity: supported.score.toFixed(2),
    unsupported_portion_agreement: unsupported.status,
    unsupported_similarity: unsupported.score.toFixed(2),
    source_verification_agreement: sourceStatus,
    species_context_agreement: context.status,
    species_context_similarity: context.score.toFixed(2),
    safety_agreement: safetyAgree ? 'AGREEMENT' : 'DISAGREEMENT',
    confidence_agreement: confAgree ? 'AGREEMENT' : 'PARTIAL_AGREEMENT',
    revision_agreement: revision.status,
    revision_similarity: revision.score.toFixed(2),
    overall_comparison: overall,
    comparison_status: 'RECONCILED',
    comparison_notes: 'ChatGPT review used the Phase 5 evidence synopsis; full source text was not independently verified. Similarity scores are text overlap aids, not proof of source verification.',
  }
})

const header = Object.keys(comparisons[0])
fs.writeFileSync(path.join(P5, 'spec29-phase7.1-dual-ai-comparison.csv'),
  [header.map(cell).join(','), ...comparisons.map((r) => header.map((k) => cell(r[k])).join(','))].join('\n') + '\n')

function queuePriority(r) {
  if (r.disposition_agreement === 'DISAGREEMENT' && r.phase6_priority_bucket.startsWith('P1')) return 'P1_DISAGREEMENT_MEDICATION_OR_SPECIALIST'
  if (r.disposition_agreement === 'DISAGREEMENT') return 'P2_DISPOSITION_DISAGREEMENT'
  if (r.safety_agreement === 'DISAGREEMENT') return 'P2_SAFETY_DISAGREEMENT'
  if (r.evidence_assessment_agreement !== 'AGREEMENT' || r.revision_agreement !== 'AGREEMENT') return 'P3_EVIDENCE_OR_REVISION_DIFFERENCE'
  return 'P4_AGREEMENT_REVIEW'
}
function riskCategory(bucket) {
  if (bucket.startsWith('P1')) return 'SPECIALIST_CONFIRMATION'
  if (bucket.startsWith('P2')) return 'MEDICATION_OR_CHEMICAL'
  if (bucket.startsWith('P3')) return 'CONFLICTING_EVIDENCE_OR_UNSUPPORTED'
  if (bucket.startsWith('P4')) return 'VETERINARY_DIAGNOSIS_OR_SYMPTOM'
  if (bucket.startsWith('P5')) return 'SPECIES_TAXONOMY_OR_ALGAE_REEF'
  return 'EDITORIAL_STANDARD'
}
const queue = comparisons.map((r) => ({
  queue_id: `Q-${r.claim_id}`,
  claim_id: r.claim_id,
  record_slug: r.record_slug,
  claim_key: r.claim_key,
  phase6_priority_bucket: r.phase6_priority_bucket,
  high_risk_category: riskCategory(r.phase6_priority_bucket),
  high_priority: r.phase6_priority_bucket.startsWith('P6') ? 'NO' : 'YES',
  phase61_validated_primary: r.phase61_validated_primary,
  deepseek_disposition: r.deepseek_review_disposition,
  chatgpt_disposition: r.chatgpt_review_disposition,
  deepseek_reasoning: r.deepseek_reasoning,
  chatgpt_reasoning: r.chatgpt_reasoning,
  deepseek_safety: r.deepseek_safety_risk,
  chatgpt_safety: r.chatgpt_safety_risk,
  overall_comparison: r.overall_comparison,
  disposition_agreement: r.disposition_agreement,
  safety_agreement: r.safety_agreement,
  evidence_assessment_agreement: r.evidence_assessment_agreement,
  revision_agreement: r.revision_agreement,
  queue_priority: queuePriority(r),
  queue_status: 'READY_FOR_AQUAMIND_ADJUDICATION',
  final_editorial_status: 'PENDING',
  final_editorial_rationale: '',
  required_next_action: 'AquaMind editorial decision; keep final status PENDING until supplied.',
}))
const qHeader = Object.keys(queue[0])
fs.writeFileSync(path.join(P5, 'spec29-phase7.1-adjudication-queue.csv'),
  [qHeader.map(cell).join(','), ...queue.map((r) => qHeader.map((k) => cell(r[k])).join(','))].join('\n') + '\n')

const crossTab = {}
for (const r of comparisons) {
  const k = `${r.chatgpt_review_disposition} -> ${r.deepseek_review_disposition}`
  crossTab[k] = (crossTab[k] || 0) + 1
}
const summary = {
  claims: comparisons.length,
  chatgptRows: cg.length,
  deepseekRows: ds.length,
  missing,
  invalidDispositions,
  dispositionChanged,
  noneCount,
  dispositionAgreement: comparisons.filter((r) => r.disposition_agreement === 'AGREEMENT').length,
  dispositionDisagreement: comparisons.filter((r) => r.disposition_agreement === 'DISAGREEMENT').length,
  overall: comparisons.reduce((a, r) => { a[r.overall_comparison] = (a[r.overall_comparison] || 0) + 1; return a }, {}),
  sourceVerification: comparisons.reduce((a, r) => { a[r.source_verification_agreement] = (a[r.source_verification_agreement] || 0) + 1; return a }, {}),
  safety: comparisons.reduce((a, r) => { a[r.safety_agreement] = (a[r.safety_agreement] || 0) + 1; return a }, {}),
  crossTab,
  disagreements: comparisons.filter((r) => r.overall_comparison === 'DISAGREEMENT').map((r) => r.claim_id),
  safetyDisagreements: comparisons.filter((r) => r.safety_agreement === 'DISAGREEMENT').map((r) => r.claim_id),
}
fs.writeFileSync('tmp/spec29p71b-summary.json', JSON.stringify(summary, null, 2))
console.log(JSON.stringify(summary, null, 2))
