const fs = require('node:fs')
const path = require('node:path')

const P5 = 'reports/SPEC29'
const P7 = path.join(P5, 'spec29-phase7-ai-review-dossiers')
const P71 = path.join(P5, 'spec29-phase7.1-corrected-dossiers')
const CHATGPT = path.join(P5, 'spec29-phase7-chatgpt-review-results.csv')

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

const register = readCsv(path.join(P5, 'spec29-phase7-ai-review-register.csv'))
const deepseek = readCsv(path.join(P5, 'spec29-phase7-deepseek-results.csv'))
const routing = readCsv(path.join(P5, 'spec29-phase6.1-reviewer-requirements.csv'))
const index = readCsv(path.join(P5, 'specialist-review/record-review-index.csv'))
const dsById = new Map(deepseek.map((r) => [r.claim_id, r]))
const routeById = new Map(routing.map((r) => [r.claim_id, r]))
const recordIdBySlug = new Map(index.map((r) => [r.record_slug, r.record_id]))

const chatgptExists = fs.existsSync(CHATGPT)
let chatgptById = new Map()
let chatgptError = null
if (chatgptExists) {
  try {
    const rows = readCsv(CHATGPT)
    if (rows.length !== 98 || new Set(rows.map((r) => r.claim_id)).size !== 98) {
      chatgptError = `Expected 98 unique ChatGPT rows; got ${rows.length} with ${new Set(rows.map((r) => r.claim_id)).size} unique IDs.`
    } else {
      chatgptById = new Map(rows.map((r) => [r.claim_id, r]))
    }
  } catch (error) {
    chatgptError = `Could not parse ChatGPT CSV: ${error.message}`
  }
}

const ALLOWED_DISPOSITIONS = new Set(['SUPPORTED','PARTIALLY_SUPPORTED','CONFLICTING_EVIDENCE','INSUFFICIENT_EVIDENCE','UNSUPPORTED','SPECIALIST_CONFIRMATION_REQUIRED'])
const validationIssues = []
if (chatgptExists && !chatgptError) {
  for (const row of chatgptById.values()) {
    const requiredText = ['evidence_assessment','supported_portions','unsupported_portions','source_and_locator_validation','species_and_context_limitations','safety_risk','required_qualification_or_revision','reasoning','confidence']
    for (const field of requiredText) {
      if (!String(row[field] || '').trim()) validationIssues.push({ claim_id: row.claim_id, field, issue: 'EMPTY_REQUIRED_FIELD', required_action: `ChatGPT must supply an explicit value for ${field}; do not infer.` })
    }
    if (!ALLOWED_DISPOSITIONS.has(row.reviewer_disposition)) validationIssues.push({ claim_id: row.claim_id, field: 'reviewer_disposition', issue: 'INVALID_DISPOSITION', required_action: 'Use one of the permitted reviewer dispositions.' })
    if (row.chatgpt_review_status !== 'COMPLETED_LIMITED_SOURCE_PACKET') validationIssues.push({ claim_id: row.claim_id, field: 'chatgpt_review_status', issue: 'INVALID_REVIEW_STATUS', required_action: 'Set chatgpt_review_status to COMPLETED_LIMITED_SOURCE_PACKET.' })
    if (row.source_text_independently_verified !== 'NO') validationIssues.push({ claim_id: row.claim_id, field: 'source_text_independently_verified', issue: 'INVALID_SOURCE_VERIFICATION_FLAG', required_action: 'Set source_text_independently_verified to NO.' })
    if (row.final_approval !== 'NOT_APPROVED') validationIssues.push({ claim_id: row.claim_id, field: 'final_approval', issue: 'INVALID_APPROVAL_STATUS', required_action: 'Set final_approval to NOT_APPROVED.' })
  }
}
const validationBlocked = chatgptExists && !chatgptError && validationIssues.length > 0

const comparison = register.map((row) => {
  const ds = dsById.get(row.claim_id)
  const cg = chatgptById.get(row.claim_id)
  const missing = !cg
  const blocked = missing || !!chatgptError || validationBlocked
  const issue = validationIssues.find((x) => x.claim_id === row.claim_id)
  const sameDisposition = blocked ? null : cg.reviewer_disposition === ds.reviewer_disposition
  const sameSafety = blocked ? null : cg.safety_risk === ds.safety_risk
  const sameConfidence = blocked ? null : cg.confidence === ds.confidence
  const sameEvidence = blocked ? null : cg.evidence_assessment === ds.evidence_assessment
  const sameSupported = blocked ? null : cg.supported_portions === ds.supported_portions
  const sameUnsupported = blocked ? null : cg.unsupported_portions === ds.unsupported_portions
  const sameSource = blocked ? null : cg.source_and_locator_validation === ds.source_and_locator_validation
  const sameLimits = blocked ? null : cg.species_and_context_limitations === ds.species_and_context_limitations
  const sameRevision = blocked ? null : cg.required_qualification_or_revision === ds.required_qualification_or_revision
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
    deepseek_review_status: 'COMPLETED',
    deepseek_review_disposition: ds.reviewer_disposition,
    deepseek_confidence: ds.confidence,
    deepseek_safety_risk: ds.safety_risk,
    deepseek_evidence_assessment: ds.evidence_assessment,
    deepseek_supported_portions: ds.supported_portions,
    deepseek_unsupported_portions: ds.unsupported_portions,
    deepseek_source_validation: ds.source_and_locator_validation,
    deepseek_species_context_limitations: ds.species_and_context_limitations,
    deepseek_required_revision: ds.required_qualification_or_revision,
    chatgpt_review_status: missing ? 'MISSING_INPUT' : (cg?.chatgpt_review_status || 'COMPLETED_LIMITED_SOURCE_PACKET'),
    chatgpt_review_disposition: cg?.reviewer_disposition || 'MISSING_INPUT',
    chatgpt_confidence: cg?.confidence || 'MISSING_INPUT',
    chatgpt_safety_risk: cg?.safety_risk || 'MISSING_INPUT',
    chatgpt_evidence_assessment: cg?.evidence_assessment || 'MISSING_INPUT',
    chatgpt_supported_portions: cg?.supported_portions || 'MISSING_INPUT',
    chatgpt_unsupported_portions: cg?.unsupported_portions || 'MISSING_INPUT',
    chatgpt_source_validation: cg?.source_and_locator_validation || 'MISSING_INPUT',
    chatgpt_species_context_limitations: cg?.species_and_context_limitations || 'MISSING_INPUT',
    chatgpt_required_revision: cg?.required_qualification_or_revision || 'MISSING_INPUT',
    chatgpt_model: cg?.chatgpt_model || 'MISSING_INPUT',
    chatgpt_review_date: cg?.chatgpt_review_date || 'MISSING_INPUT',
    chatgpt_source_text_independently_verified: cg?.source_text_independently_verified || 'MISSING_INPUT',
    chatgpt_source_verification_limitation: cg?.source_verification_limitation || 'MISSING_INPUT',
    chatgpt_final_approval: cg?.final_approval || 'MISSING_INPUT',
    validation_status: missing ? 'MISSING' : issue ? 'INVALID' : 'VALID',
    validation_issues: issue ? `${issue.field}: ${issue.issue}` : '',
    disposition_agreement: sameDisposition == null ? 'NOT_COMPARABLE' : sameDisposition ? 'AGREEMENT' : 'DISAGREEMENT',
    evidence_level_agreement: sameEvidence == null ? 'NOT_COMPARABLE' : sameEvidence ? 'AGREEMENT' : 'PARTIAL_AGREEMENT',
    supported_portion_agreement: sameSupported == null ? 'NOT_COMPARABLE' : sameSupported ? 'AGREEMENT' : 'PARTIAL_AGREEMENT',
    unsupported_portion_agreement: sameUnsupported == null ? 'NOT_COMPARABLE' : sameUnsupported ? 'AGREEMENT' : 'PARTIAL_AGREEMENT',
    source_verification_agreement: sameSource == null ? 'NOT_COMPARABLE' : sameSource ? 'AGREEMENT' : 'PARTIAL_AGREEMENT',
    limitations_agreement: sameLimits == null ? 'NOT_COMPARABLE' : sameLimits ? 'AGREEMENT' : 'PARTIAL_AGREEMENT',
    safety_agreement: sameSafety == null ? 'NOT_COMPARABLE' : sameSafety ? 'AGREEMENT' : 'DISAGREEMENT',
    confidence_agreement: sameConfidence == null ? 'NOT_COMPARABLE' : sameConfidence ? 'AGREEMENT' : 'PARTIAL_AGREEMENT',
    revision_agreement: sameRevision == null ? 'NOT_COMPARABLE' : sameRevision ? 'AGREEMENT' : 'PARTIAL_AGREEMENT',
    comparison_status: missing ? 'BLOCKED_MISSING_CHATGPT' : chatgptError ? 'BLOCKED_INVALID_CHATGPT_INPUT' : validationBlocked ? 'BLOCKED_VALIDATION_FAILURE' : 'RECONCILED',
    comparison_notes: missing
      ? 'ChatGPT result CSV missing; no ChatGPT conclusion available; no agreement inferred.'
      : validationBlocked
        ? 'ChatGPT input failed validation; exact invalid rows are listed in the validation-issues artifact; no comparison outcome computed.'
        : chatgptError
          ? chatgptError
          : 'ChatGPT result imported; compare text fields for wording differences.',
  }
})

const comparisonHeader = Object.keys(comparison[0])
fs.writeFileSync(path.join(P5, 'spec29-phase7.1-dual-ai-comparison.csv'),
  [comparisonHeader.map(cell).join(','), ...comparison.map((r) => comparisonHeader.map((k) => cell(r[k])).join(','))].join('\n') + '\n')

const queue = comparison.map((r) => ({
  queue_id: `Q-${r.claim_id}`,
  claim_id: r.claim_id,
  record_slug: r.record_slug,
  claim_key: r.claim_key,
  phase5_research_disposition: r.phase5_research_disposition,
  deepseek_disposition: r.deepseek_review_disposition,
  chatgpt_disposition: r.chatgpt_review_disposition,
  phase6_priority_bucket: r.phase6_priority_bucket,
  phase6_decision_route: r.phase6_decision_route,
  phase61_validated_primary: r.phase61_validated_primary,
  queue_status: r.comparison_status === 'RECONCILED' ? 'READY_FOR_AQUAMIND_ADJUDICATION' : r.comparison_status,
  blocker_reason: r.validation_issues || (r.comparison_status === 'BLOCKED_MISSING_CHATGPT' ? 'CHATGPT_REVIEW_MISSING' : r.comparison_status === 'BLOCKED_VALIDATION_FAILURE' ? 'CHATGPT_DATASET_VALIDATION_FAILURE' : ''),
  final_editorial_status: 'PENDING',
  final_editorial_rationale: '',
  required_next_action: r.validation_issues
    ? `Correct ChatGPT row: ${r.validation_issues}; do not infer.`
    : r.comparison_status === 'RECONCILED'
      ? 'AquaMind editorial decision'
      : 'Resolve the ChatGPT input issue before adjudication.',
}))
const queueHeader = Object.keys(queue[0])
fs.writeFileSync(path.join(P5, 'spec29-phase7.1-adjudication-queue.csv'),
  [queueHeader.map(cell).join(','), ...queue.map((r) => queueHeader.map((k) => cell(r[k])).join(','))].join('\n') + '\n')

const validationRows = validationIssues.map((issue) => {
  const row = chatgptById.get(issue.claim_id)
  return {
    claim_id: issue.claim_id,
    record_slug: register.find((r) => r.claim_id === issue.claim_id)?.record_slug || '',
    field: issue.field,
    issue: issue.issue,
    current_value: String(row?.[issue.field] ?? ''),
    required_action: issue.required_action,
    blocking: 'YES',
  }
})
const validationHeader = ['claim_id','record_slug','field','issue','current_value','required_action','blocking']
fs.writeFileSync(path.join(P5, 'spec29-phase7.1-chatgpt-validation-issues.csv'),
  [validationHeader.map(cell).join(','), ...validationRows.map((r) => validationHeader.map((k) => cell(r[k])).join(','))].join('\n') + '\n')

// Corrected dossiers: copy Phase 7 dossiers and fix Record ID = undefined.
fs.mkdirSync(P71, { recursive: true })
const corrections = []
const files = fs.readdirSync(P7).filter((f) => /^P7-\d{3}-.*\.md$/.test(f))
for (const file of files) {
  const raw = fs.readFileSync(path.join(P7, file), 'utf8')
  const claimMatch = raw.match(/^# Claim Review Dossier — (.+)$/m)
  const claimId = claimMatch ? claimMatch[1].trim() : null
  const slugMatch = raw.match(/\*\*Record slug:\*\* `([^`]+)`/)
  const slug = slugMatch ? slugMatch[1] : null
  const correctId = slug ? recordIdBySlug.get(slug) : null
  const corrected = raw.replace(/\*\*Record ID:\*\* `undefined`/, `**Record ID:** \`${correctId || 'MISSING'}\``)
  fs.writeFileSync(path.join(P71, file), corrected)
  corrections.push({
    dossier_id: file.split('-')[0],
    dossier_file: file,
    claim_id: claimId || 'UNKNOWN',
    record_slug: slug || 'UNKNOWN',
    previous_record_id: 'undefined',
    corrected_record_id: correctId || 'MISSING',
    correction: correctId ? 'CORRECTED_FROM_RECORD_REVIEW_INDEX' : 'UNRESOLVED_MISSING_RECORD_ID',
  })
}
fs.writeFileSync(path.join(P5, 'spec29-phase7.1-dossier-metadata-corrections.csv'),
  [Object.keys(corrections[0]).map(cell).join(','), ...corrections.map((r) => Object.keys(corrections[0]).map((k) => cell(r[k])).join(','))].join('\n') + '\n')

fs.writeFileSync(path.join(P71, 'README.md'), `# SPEC29 Phase 7.1 — Corrected Dossiers\n\n**Dossiers:** 98\n\nThese are copies of the Phase 7 dossiers with the \`Record ID = undefined\` defect corrected from \`record-review-index.csv\`. The original Phase 7 dossiers were not modified.\n\nMetadata correction register: \`spec29-phase7.1-dossier-metadata-corrections.csv\`.\n`)

const summary = {
  claims: register.length,
  deepseekRows: deepseek.length,
  chatgptFile: CHATGPT,
  chatgptExists,
  chatgptError,
  correctedDossiers: corrections.length,
  correctedRecordIds: corrections.filter((r) => r.corrected_record_id !== 'MISSING').length,
  validationIssues: validationIssues.length,
  comparisonStatus: comparison.every((r) => r.comparison_status === 'RECONCILED') ? 'RECONCILED' : validationBlocked ? 'BLOCKED_VALIDATION_FAILURE' : 'BLOCKED_MISSING_CHATGPT',
  dispositionAgreement: comparison.reduce((a, r) => { a[r.disposition_agreement] = (a[r.disposition_agreement] || 0) + 1; return a }, {}),
  queueStatus: queue.reduce((a, r) => { a[r.queue_status] = (a[r.queue_status] || 0) + 1; return a }, {}),
}
console.log(JSON.stringify(summary, null, 2))
