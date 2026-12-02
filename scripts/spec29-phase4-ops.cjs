const fs = require('node:fs')
const path = require('node:path')

const DIR = 'reports/SPEC28_DATABASE_TRANSFORMATION'
const OUT = 'reports/SPEC29/specialist-review'
const docs = JSON.parse(fs.readFileSync(path.join(DIR, 'production-readonly-export.json'), 'utf8')).documents
const evidence = JSON.parse(fs.readFileSync(path.join(DIR, 'evidence-register.json'), 'utf8'))

const SLUGS = [
  'anchor-worm-lernaea','black-beard-algae','brown-diatom-algae','columnaris-cotton-mouth',
  'dinoflagellates','dropsy','fin-rot','fish-lice-argulus','flukes-gill-skin-parasites',
  'pop-eye-exophthalmia','saprolegnia-water-mold','staghorn-algae','swim-bladder-disease',
  'temperature-shock','velvet-disease-oodinium',
]
const PRIORITY = {
  'anchor-worm-lernaea': 'A', 'columnaris-cotton-mouth': 'A', 'dropsy': 'A', 'fish-lice-argulus': 'A',
  'flukes-gill-skin-parasites': 'A', 'pop-eye-exophthalmia': 'A', 'saprolegnia-water-mold': 'A',
  'swim-bladder-disease': 'A', 'velvet-disease-oodinium': 'A',
  'black-beard-algae': 'B', 'brown-diatom-algae': 'B', 'dinoflagellates': 'B', 'staghorn-algae': 'B',
  'fin-rot': 'C', 'temperature-shock': 'C',
}
const CATEGORY = {
  VET: 'AQUATIC_VETERINARIAN',
  ALGAE: 'AQUATIC_PLANT_ALGAE_SPECIALIST',
  REEF: 'MARINE_REEF_SPECIALIST',
  INTERNAL: 'INTERNAL_EDITORIAL',
}
const QUALIFICATION = {
  [CATEGORY.VET]: 'DVM/VMD or equivalent veterinary degree; current license; documented fish/aquatic-animal practice; DACZM/ECZM or equivalent preferred.',
  [CATEGORY.ALGAE]: 'MSc/PhD in phycology/plant science or equivalent; documented aquarium algae expertise.',
  [CATEGORY.REEF]: 'MSc/PhD in marine biology/reef ecology or equivalent; documented reef-system expertise.',
  [CATEGORY.INTERNAL]: 'Internal SPEC24 taxonomy editor; not an external clinical reviewer.',
}
const AUTHORITY = {
  [CATEGORY.VET]: 'CLINICAL_AND_MEDICATION',
  [CATEGORY.ALGAE]: 'NON_CLINICAL_IDENTIFICATION_AND_CONTROL_CONTEXT',
  [CATEGORY.REEF]: 'REEF_IDENTIFICATION_AND_ECOLOGY',
  [CATEGORY.INTERNAL]: 'INTERNAL_TAXONOMY_ONLY',
}

function reviewerCategory(slug, claimKey) {
  if (claimKey === 'category') return CATEGORY.INTERNAL
  if (PRIORITY[slug] === 'A' || PRIORITY[slug] === 'C') return CATEGORY.VET
  if (claimKey === 'whatToCheck' || claimKey === 'whatNotToDo') return CATEGORY.VET
  if (slug === 'dinoflagellates') return CATEGORY.REEF
  return CATEGORY.ALGAE
}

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
const csvCell = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`

const disp = parseCsv(fs.readFileSync(path.join(DIR, 'record-dispositions.csv'), 'utf8'))
const dh = disp[0]
const si = dh.indexOf('slug'); const pi = dh.indexOf('primaryDisposition'); const ei = dh.indexOf('evidenceDisposition')
const dispBySlug = new Map(disp.slice(1).map((r) => [r[si], r]))

const problemDocs = docs.filter((d) => d._type === 'problem')
const targetDocs = SLUGS.map((slug) => problemDocs.find((d) => d.slugCurrent === slug))
if (targetDocs.some((d) => !d)) throw new Error('Missing target record')
const claims = evidence.claims.filter((c) => c.type === 'problem' && SLUGS.includes(c.slug))
if (claims.length !== 98) throw new Error(`Expected 98 claims, got ${claims.length}`)
if (new Set(claims.map((c) => `${c.slug}:${c.claimKey}`)).size !== 98) throw new Error('Duplicate claim IDs')

// 1. Reviewer assignment register: one row per record + required external category.
const assignments = []
for (const doc of targetDocs) {
  const slugsClaims = claims.filter((c) => c.slug === doc.slugCurrent)
  const categories = [...new Set(slugsClaims.map((c) => reviewerCategory(c.slug, c.claimKey)))]
    .filter((category) => category !== CATEGORY.INTERNAL)
  for (const category of categories) {
    const assignedClaims = slugsClaims.filter((c) => reviewerCategory(c.slug, c.claimKey) === category)
    assignments.push({
      assignment_id: `RA-${doc.slugCurrent}-${category === CATEGORY.VET ? 'VET' : category === CATEGORY.ALGAE ? 'ALGAE' : category === CATEGORY.REEF ? 'REEF' : 'INTERNAL'}`,
      record_id: doc._id,
      record_slug: doc.slugCurrent,
      priority: PRIORITY[doc.slugCurrent],
      reviewer_category: category,
      required_qualification: QUALIFICATION[category],
      approval_authority: AUTHORITY[category],
      claim_ids: assignedClaims.map((c) => `problem:${c.slug}:${c.claimKey}`).join('; '),
      claim_count: String(assignedClaims.length),
      reviewer_id: 'NOT_ASSIGNED',
      full_name: 'NOT_SUPPLIED',
      credentials: 'NOT_SUPPLIED',
      license_verification: 'NOT_SUPPLIED',
      specialty: 'NOT_SUPPLIED',
      relevant_experience: 'NOT_SUPPLIED',
      conflict_of_interest: 'NOT_SUPPLIED',
      contact_status: 'NOT_CONTACTED',
      assignment_date: 'NOT_SUPPLIED',
      review_status: 'NOT_ASSIGNED',
      notes: 'Awaiting real reviewer assignment.',
    })
  }
}
const assignmentHeader = ['assignment_id','record_id','record_slug','priority','reviewer_category','required_qualification','approval_authority','claim_ids','claim_count','reviewer_id','full_name','credentials','license_verification','specialty','relevant_experience','conflict_of_interest','contact_status','assignment_date','review_status','notes']
fs.writeFileSync(path.join(OUT, 'reviewer-assignment-register.csv'),
  [assignmentHeader.map(csvCell).join(','), ...assignments.map((a) => assignmentHeader.map((k) => csvCell(a[k])).join(','))].join('\n') + '\n')

// 2. Claim decision intake: 98 rows, all PENDING.
const intakeHeader = ['decision_id','claim_id','record_id','record_slug','claim_key','claim_value','current_status','required_reviewer_category','required_qualification','linked_source_ids','assigned_reviewer_id','reviewer_name','credentials','specialty','conflict_of_interest','review_date','decision','evidence_source_ids','rationale','qualification_text','additional_evidence_requested','audit_reference','reviewer_notes','approval_status']
const intakeLines = [intakeHeader.map(csvCell).join(',')]
for (const c of claims) {
  const category = reviewerCategory(c.slug, c.claimKey)
  intakeLines.push([
    `problem:${c.slug}:${c.claimKey}`, `problem:${c.slug}:${c.claimKey}`, c.recordId, c.slug, c.claimKey,
    c.claim, c.status, category, QUALIFICATION[category], (c.sourceIds || []).join('; '),
    'NOT_ASSIGNED', 'NOT_SUPPLIED', 'NOT_SUPPLIED', 'NOT_SUPPLIED', 'NOT_SUPPLIED', 'NOT_SUPPLIED',
    'PENDING', '', '', '', '', '', '', 'NOT_APPROVED',
  ].map(csvCell).join(','))
}
fs.writeFileSync(path.join(OUT, 'claim-decision-intake.csv'), intakeLines.join('\n') + '\n')

const byCategory = claims.reduce((a, c) => { const k = reviewerCategory(c.slug, c.claimKey); a[k] = (a[k] || 0) + 1; return a }, {})
const byPriority = claims.reduce((a, c) => { const k = PRIORITY[c.slug]; a[k] = (a[k] || 0) + 1; return a }, {})
console.log(JSON.stringify({
  records: targetDocs.length,
  claims: claims.length,
  assignments: assignments.length,
  byCategory,
  byPriority,
  assignmentByCategory: assignments.reduce((a, x) => { a[x.reviewer_category] = (a[x.reviewer_category] || 0) + 1; return a }, {}),
}, null, 2))
