const fs = require('node:fs')
const path = require('node:path')

const P5 = 'reports/SPEC29'
const REVIEW = 'reports/SPEC29/specialist-review'
const DIR = 'reports/SPEC28_DATABASE_TRANSFORMATION'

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

const research = readCsv(path.join(P5, 'spec29-phase5-claim-research-review.csv'))
const assignments = readCsv(path.join(REVIEW, 'reviewer-assignment-register.csv'))
const dispositions = readCsv(path.join(DIR, 'record-dispositions.csv'))
const primaryBySlug = new Map(dispositions.map((r) => [r.slug, r.primaryDisposition]))

const claimReviewer = new Map()
for (const a of assignments) {
  for (const id of (a.claim_ids || '').split('; ').filter(Boolean)) {
    claimReviewer.set(id, a.reviewer_category)
  }
}
const SYNDROME_RECORDS = new Set(['dropsy', 'fin-rot', 'pop-eye-exophthalmia', 'swim-bladder-disease', 'temperature-shock'])
const MEDICATION_KEYS = new Set(['whatToCheck', 'whatNotToDo'])

function priority(row) {
  if (row.research_disposition === 'SPECIALIST_CONFIRMATION_REQUIRED') return 'P1_SPECIALIST_CONFIRMATION_REQUIRED'
  if (row.research_disposition === 'CONFLICTING_EVIDENCE' || row.research_disposition === 'UNSUPPORTED') return 'P3_CONFLICT_OR_UNSUPPORTED'
  if (row.specialist_confirmation_required === 'YES' && SYNDROME_RECORDS.has(row.record_slug) && ['identity', 'symptoms', 'causes'].includes(row.claim_key)) return 'P4_SYNDROME_OR_SIGN'
  if (row.specialist_confirmation_required === 'YES' && MEDICATION_KEYS.has(row.claim_key)) return 'P2_MEDICATION_OR_CHEMICAL'
  if (row.specialist_confirmation_required === 'YES') return 'P5_OTHER_SPECIALIST'
  return 'P6_EDITORIAL'
}

const register = research.map((row) => {
  const route = row.specialist_confirmation_required === 'YES' ? 'SPECIALIST' : 'EDITORIAL'
  return {
    adjudication_id: `AQ-${row.claim_id}`,
    ...row,
    decision_status: 'PENDING',
    decision_route: route,
    priority_bucket: priority(row),
    approved_claim: 'NOT_APPROVED',
    required_revision: 'PENDING_AQUAMIND_DECISION',
    decision_rationale: '',
    reviewer: 'NOT_ASSIGNED',
    decision_date: 'NOT_SUPPLIED',
    specialist_approval_required: row.specialist_confirmation_required,
    specialist_approval_status: row.specialist_confirmation_required === 'YES' ? 'NOT_APPROVED' : 'NOT_REQUIRED',
    blocks_record_release: 'YES_PENDING_DECISION',
    required_specialist_type: route === 'SPECIALIST' ? (claimReviewer.get(row.claim_id) || 'SPECIALIST_NOT_MAPPED') : 'AQUAMIND_EDITORIAL',
  }
})

if (register.length !== 98) throw new Error(`Expected 98 rows, got ${register.length}`)
if (new Set(register.map((r) => r.claim_id)).size !== 98) throw new Error('Duplicate claim IDs')

const header = [
  'adjudication_id','claim_id','record_slug','claim_key','original_claim','original_evidence_status',
  'research_disposition','evidence_strength','supporting_source_ids','supporting_urls',
  'contradicting_source_ids','contradicting_urls','exact_source_locator','supported_portion',
  'unsupported_portion','species_and_context_limitations','safety_risk','proposed_action',
  'proposed_revised_claim','reviewer_explanation','specialist_confirmation_required','research_date',
  'decision_status','decision_route','priority_bucket','approved_claim','required_revision',
  'decision_rationale','reviewer','decision_date','specialist_approval_required',
  'specialist_approval_status','blocks_record_release','required_specialist_type',
]
fs.writeFileSync(path.join(P5, 'spec29-phase6-adjudication-register.csv'),
  [header.map(cell).join(','), ...register.map((r) => header.map((k) => cell(r[k])).join(','))].join('\n') + '\n')

const specialist = register.filter((r) => r.specialist_confirmation_required === 'YES')
const escalationHeader = ['claim_id','record_slug','claim_key','research_disposition','priority_bucket','required_specialist_type','escalation_reason','current_decision_status','specialist_approval_status','blocks_record_release','notes']
const escalationLines = [escalationHeader.map(cell).join(',')]
for (const r of specialist) {
  let reason
  if (r.research_disposition === 'SPECIALIST_CONFIRMATION_REQUIRED') reason = 'Treatment/medication/diagnostic protocol requires qualified specialist review.'
  else if (r.research_disposition === 'CONFLICTING_EVIDENCE') reason = 'Conflicting evidence on the cause; specialist adjudication required.'
  else if (r.research_disposition === 'UNSUPPORTED') reason = 'Unsupported numeric temperature ramp; specialist must confirm removal/replacement.'
  else if (r.research_disposition === 'PARTIALLY_SUPPORTED') reason = 'Clinical/sign/diagnostic claim requires qualified confirmation.'
  else if (r.research_disposition === 'INSUFFICIENT_EVIDENCE') reason = 'Insufficient evidence; specialist input required before any wording.'
  else reason = 'Record-level specialist gate requires confirmation.'
  escalationLines.push([
    r.claim_id, r.record_slug, r.claim_key, r.research_disposition, r.priority_bucket,
    r.required_specialist_type, reason, r.decision_status, r.specialist_approval_status,
    r.blocks_record_release, 'Do not edit or approve until the required specialist decision is recorded.',
  ].map(cell).join(','))
}
fs.writeFileSync(path.join(P5, 'spec29-phase6-reviewer-escalation-list.csv'), escalationLines.join('\n') + '\n')

const byRecord = {}
for (const r of register) {
  byRecord[r.record_slug] = byRecord[r.record_slug] || { claims: 0, editorial: 0, specialist: 0, p1: 0, p2: 0, p3: 0, p4: 0, p5: 0, p6: 0, pending: 0 }
  const b = byRecord[r.record_slug]
  b.claims++
  if (r.decision_route === 'SPECIALIST') b.specialist++; else b.editorial++
  const p = r.priority_bucket.slice(0, 2).toLowerCase()
  b[p] = (b[p] || 0) + 1
  b.pending++
}
const summary = {
  records: Object.keys(byRecord).length,
  claims: register.length,
  editorial: register.filter((r) => r.decision_route === 'EDITORIAL').length,
  specialist: specialist.length,
  pending: register.filter((r) => r.decision_status === 'PENDING').length,
  approved: register.filter((r) => r.decision_status !== 'PENDING' || r.approved_claim !== 'NOT_APPROVED').length,
  priorities: register.reduce((a, r) => { a[r.priority_bucket] = (a[r.priority_bucket] || 0) + 1; return a }, {}),
  byRecord,
}
fs.writeFileSync('tmp/spec29p6-summary.json', JSON.stringify(summary, null, 2))
console.log(JSON.stringify(summary, null, 2))
