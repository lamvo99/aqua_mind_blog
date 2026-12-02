const fs = require('node:fs')
const register = (() => {
  const text = fs.readFileSync('reports/SPEC29/spec29-phase6-adjudication-register.csv', 'utf8').trim()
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
  const lines = text.split(/\r?\n/)
  const h = parseLine(lines[0])
  return lines.slice(1).map((l) => Object.fromEntries(h.map((k, i) => [k, parseLine(l)[i]])))
})()

const VET = 'AQUATIC_VETERINARIAN'
const ALGAE = 'AQUATIC_PLANT_ALGAE_SPECIALIST'
const REEF = 'MARINE_REEF_SPECIALIST'
const EDITORIAL = 'AQUAMIND_EDITORIAL'
const PHARM = 'VETERINARY_PHARMACOLOGY_TOXICOLOGY'

const corrections = {
  'problem:black-beard-algae:whatToCheck': { primary: ALGAE, add: [`${VET} (chemical/livestock safety)`], why: 'Algae control/peroxide claim; algae specialist owns ecology/control, veterinarian covers livestock/chemical safety.' },
  'problem:black-beard-algae:whatNotToDo': { primary: ALGAE, add: [`${VET} (chemical/livestock safety)`], why: 'Algae chemical-safety warning; algae specialist plus veterinarian for livestock exposure.' },
  'problem:brown-diatom-algae:whatToCheck': { primary: ALGAE, add: [`${VET} (chemical/livestock safety)`], why: 'Diatom control/check claim; algae specialist owns identification/ecology, veterinarian covers chemical/livestock safety.' },
  'problem:brown-diatom-algae:whatNotToDo': { primary: ALGAE, add: [`${VET} (chemical/livestock safety)`], why: 'Diatom chemical/scrubbing warning; algae specialist plus veterinarian for livestock safety.' },
  'problem:staghorn-algae:whatToCheck': { primary: ALGAE, add: [`${VET} (chemical/livestock safety)`], why: 'Staghorn control/check claim; algae specialist owns ecology/control, veterinarian covers chemical/livestock safety.' },
  'problem:staghorn-algae:whatNotToDo': { primary: ALGAE, add: [`${VET} (chemical/livestock safety)`], why: 'Staghorn chemical/oxidizer warning; algae specialist plus veterinarian for livestock safety.' },
  'problem:dinoflagellates:whatToCheck': { primary: REEF, add: [`${VET} (toxin/livestock/chemical safety)`], why: 'Reef dinoflagellate control/check claim; reef specialist owns ecology, veterinarian covers toxin/livestock/chemical safety.' },
  'problem:dinoflagellates:whatNotToDo': { primary: REEF, add: [`${VET} (toxin/livestock/chemical safety)`], why: 'Reef dinoflagellate handling/control warning; reef specialist plus veterinarian for toxin/livestock safety.' },
}

const extraAdditions = {
  'problem:dinoflagellates:symptoms': [`${VET} (toxin/livestock safety)`],
  'problem:brown-diatom-algae:causes': [`${EDITORIAL} (conflict wording)`],
  'problem:temperature-shock:whatNotToDo': [`${EDITORIAL} (remove unsupported numeric rule)`],
}

const syndromeClaims = new Set([
  'problem:dropsy:identity', 'problem:dropsy:causes',
  'problem:fin-rot:identity',
  'problem:pop-eye-exophthalmia:identity',
  'problem:swim-bladder-disease:identity', 'problem:swim-bladder-disease:causes',
  'problem:temperature-shock:identity', 'problem:temperature-shock:symptoms', 'problem:temperature-shock:causes',
])

const pharmacologyClaims = new Set([
  'problem:anchor-worm-lernaea:whatToCheck', 'problem:anchor-worm-lernaea:whatNotToDo',
  'problem:columnaris-cotton-mouth:whatNotToDo',
  'problem:dropsy:whatNotToDo',
  'problem:fin-rot:whatNotToDo',
  'problem:fish-lice-argulus:whatToCheck', 'problem:fish-lice-argulus:whatNotToDo',
  'problem:flukes-gill-skin-parasites:whatToCheck', 'problem:flukes-gill-skin-parasites:whatNotToDo',
  'problem:pop-eye-exophthalmia:whatToCheck',
  'problem:saprolegnia-water-mold:whatNotToDo',
  'problem:swim-bladder-disease:whatNotToDo',
  'problem:velvet-disease-oodinium:whatNotToDo',
])

const rows = register.filter((r) => r.decision_route === 'SPECIALIST').map((r) => {
  const correction = corrections[r.claim_id]
  const primary = correction?.primary || r.required_specialist_type
  const additions = new Set()
  for (const a of correction?.add || []) additions.add(a)
  for (const a of extraAdditions[r.claim_id] || []) additions.add(a)
  if (syndromeClaims.has(r.claim_id)) additions.add(`${EDITORIAL} (sign/syndrome framing)`)
  if (pharmacologyClaims.has(r.claim_id)) additions.add(`${PHARM} (product/dose/contraindication review)`)

  let status = 'CONFIRMED'
  if (correction) status = additions.size ? 'CORRECTED_PRIMARY_MULTI_DISCIPLINE' : 'CORRECTED_PRIMARY'
  else if (additions.size) status = 'MULTI_DISCIPLINE'

  const why = correction?.why
    || (syndromeClaims.has(r.claim_id) ? 'Sign/syndrome claim needs clinical review plus editorial framing to avoid presenting it as a single disease.' : null)
    || (pharmacologyClaims.has(r.claim_id) ? 'Medication/chemical claim needs aquatic veterinary review plus product/dose/contraindication expertise.' : null)
    || (additions.size ? 'Claim needs a second discipline in addition to the primary reviewer.' : 'Single-discipline routing confirmed.')

  return {
    claim_id: r.claim_id,
    record_slug: r.record_slug,
    claim_key: r.claim_key,
    research_disposition: r.research_disposition,
    priority_bucket: r.priority_bucket,
    current_required_specialist_type: r.required_specialist_type,
    validated_primary_specialist_type: primary,
    additional_reviewer_requirements: [...additions].join('; '),
    routing_status: status,
    routing_rationale: why,
    external_or_internal: 'EXTERNAL',
    decision_status: r.decision_status,
    specialist_approval_status: r.specialist_approval_status,
  }
})

if (rows.length !== 44) throw new Error(`Expected 44 rows, got ${rows.length}`)
if (new Set(rows.map((r) => r.claim_id)).size !== 44) throw new Error('Duplicate claim IDs')

const header = ['claim_id','record_slug','claim_key','research_disposition','priority_bucket','current_required_specialist_type','validated_primary_specialist_type','additional_reviewer_requirements','routing_status','routing_rationale','external_or_internal','decision_status','specialist_approval_status']
const cell = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`
fs.writeFileSync('reports/SPEC29/spec29-phase6.1-reviewer-requirements.csv',
  [header.map(cell).join(','), ...rows.map((r) => header.map((k) => cell(r[k])).join(','))].join('\n') + '\n')

const counts = rows.reduce((a, r) => {
  a.status[r.routing_status] = (a.status[r.routing_status] || 0) + 1
  a.primary[r.validated_primary_specialist_type] = (a.primary[r.validated_primary_specialist_type] || 0) + 1
  if (r.additional_reviewer_requirements) a.additional++
  return a
}, { status: {}, primary: {}, additional: 0 })
console.log(JSON.stringify({ rows: rows.length, counts, corrections: rows.filter((r) => r.routing_status.startsWith('CORRECTED')).map((r) => r.claim_id) }, null, 2))
