const fs = require('node:fs')
const path = require('node:path')

const DIR = 'reports/SPEC28_DATABASE_TRANSFORMATION'
const OUT = 'reports/SPEC29/specialist-review'
const DOSSIER_DIR = path.join(OUT, 'dossiers')
const docs = JSON.parse(fs.readFileSync(path.join(DIR, 'production-readonly-export.json'), 'utf8')).documents
const evidence = JSON.parse(fs.readFileSync(path.join(DIR, 'evidence-register.json'), 'utf8'))
const registry = JSON.parse(fs.readFileSync('lib/content/spec28-evidence-sources.json', 'utf8'))
const sourceById = new Map(registry.sources.map((s) => [s.sourceId, s]))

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
const REVIEWER = {
  A: 'Aquatic veterinarian / fish-health veterinarian (DVM/VMD with fish practice; DACZM/ECZM or equivalent)',
  B: 'Aquatic plant/algae specialist; marine reef specialist for dinoflagellates; aquatic veterinarian for chemical/livestock safety',
  C: 'Aquatic veterinarian / fish-health veterinarian (DVM/VMD with fish practice; DACZM/ECZM or equivalent)',
}
const DECISION = {
  category: 'Confirm the internal SPEC24 category label or DEFER; this is not an external biological claim.',
  identity: 'Confirm identity/name and source applicability; APPROVE, APPROVE_WITH_QUALIFICATION, REJECT, REQUEST_MORE_EVIDENCE or DEFER.',
  waterType: 'Confirm freshwater/marine/both applicability without inferring it; APPROVE, QUALIFY, REJECT, REQUEST_MORE_EVIDENCE or DEFER.',
  symptoms: 'Confirm the symptom description and its diagnostic specificity; APPROVE, QUALIFY, REJECT, REQUEST_MORE_EVIDENCE or DEFER.',
  causes: 'Confirm the causal/risk claim and whether it needs qualification; APPROVE, QUALIFY, REJECT, REQUEST_MORE_EVIDENCE or DEFER.',
  whatToCheck: 'Confirm diagnostic/treatment-protocol content; APPROVE, QUALIFY, REJECT, REQUEST_MORE_EVIDENCE or DEFER.',
  whatNotToDo: 'Confirm the safety instruction; APPROVE, QUALIFY, REJECT, REQUEST_MORE_EVIDENCE or DEFER.',
}

// Phase 3.1 review-package corrections: S189/S190/S191 are hobby-level
// sources added in Phase 2. These exact locators replace the stale Phase 1
// "no source" text. Claim statuses and canonical evidence are unchanged.
const LOCATOR_CORRECTIONS = {
  'brown-diatom-algae:identity': {
    locator: '"Diatoms are single-celled algae with glass-like silica cell walls, they show up as a dusty brown layer on glass, rocks and plant leaves in a new aquarium." [Quick answer]',
    limitations: 'S189 is a specialist hobby source, not peer-reviewed. It supports diatom identity and the dusty brown layer; microscopy is still needed to confirm diatoms.',
  },
  'brown-diatom-algae:symptoms': {
    locator: '"Diatoms are single-celled algae with glass-like silica cell walls, they show up as a dusty brown layer on glass, rocks and plant leaves in a new aquarium." [Quick answer]',
    limitations: 'S189 supports the visual description only; it does not establish a diagnostic threshold. Visual identification is not diagnostic.',
  },
  'brown-diatom-algae:causes': {
    locator: '"In a newly set up aquarium, diatoms typically reach visible mass in about 2 to 3 weeks... In practice, both low-silicate and high-silicate tap water tanks develop diatom growth in the first few weeks, as silicates are rarely the limiting factor..." [Quick answer / silicate section]',
    limitations: 'S189 supports new-tank/light/nutrient context and explicitly disputes silicate alone as the cause. The stored "high silicate in tap water" portion is not supported as a primary cause; the claim remains only partially supported.',
  },
  'dinoflagellates:identity': {
    locator: '"Reef-tank species include Ostreopsis, Amphidinium, Coolia, and Prorocentrum. Many species produce potent toxins that can harm corals and invertebrates." [The main reef-tank dinoflagellate species]',
    limitations: 'S191 is a specialist reef hobby source, not peer-reviewed. It supports reef-tank dinoflagellate genera; it does not establish species-level identification for this record.',
  },
  'dinoflagellates:symptoms': {
    locator: '"Visually: long stringy mats with trapped gas bubbles suggest Ostreopsis or Coolia; thinner spreading films suggest Amphidinium. ... Many species produce potent toxins that can harm corals and invertebrates." [Identification / toxin section]',
    limitations: 'S191 supports slimy mats/bubbles and toxin risk at hobby level. It states that visual identification is not definitive; microscopy is required.',
  },
  'dinoflagellates:causes': {
    locator: '"Dinos thrive in ultra-low-nutrient tanks and aggressive ULNS setups, often after heavy nutrient export programs." [Article introduction]',
    limitations: 'S191 supports low/unstable-nutrient and nutrient-export context. Introduction via live rock/sand and general disturbance are not established by the cited passage.',
  },
  'staghorn-algae:identity': {
    locator: '"When algae appear on plants rather than surfaces, it is always a sign that the plant is stressed or adapting to new conditions. ... Staghorn algae is commonly found attached to the edges of slow growing plants." [Introduction / Common Causes]',
    limitations: 'S190 is a specialist hobby source, not peer-reviewed. It supports staghorn identity as an alga attached to plant edges; taxonomy is not established.',
  },
  'staghorn-algae:symptoms': {
    locator: '"Staghorn algae is commonly found attached to the edges of slow growing plants." [Common Causes]',
    limitations: 'S190 supports attachment to slow-growing plant edges. The exact grey-green antler-like description is a hobby description, not a diagnostic criterion.',
  },
  'staghorn-algae:causes': {
    locator: '"In mature tanks, unstable CO2 levels, irregular fertilisation or a spike in ammonia/organic waste levels can cause plant stress." [Introduction]',
    limitations: 'S190 supports unstable CO2, irregular fertilisation and ammonia/organic spikes as plant stressors. Low phosphate/potassium and general "unstable water chemistry" are not established by this passage.',
  },
}

const DIMENSION_APPLICABILITY = {
  'black-beard-algae': {
    differential_diagnosis: ['PARTIAL_REVIEW_REQUIRED', 'Non-clinical algae identification; differential identification by an algae specialist.'],
    immediate_safety_stabilization: ['NOT_APPLICABLE', 'No acute clinical syndrome; chemical/livestock safety is reviewed under treatment and contraindications.'],
    diagnostic_methods_limitations: ['PARTIAL_REVIEW_REQUIRED', 'Visual identification; microscopy may be required.'],
    treatment_evidence_quality: ['REQUIRES_SPECIALIST_INPUT', 'Algae-control advice; algae specialist plus veterinary review for any chemical or livestock exposure.'],
    medication_contraindications_species: ['NOT_APPLICABLE', 'No medication claim; any algicide would require veterinary/livestock-safety review before addition.'],
    recovery_monitoring: ['PARTIAL_REVIEW_REQUIRED', 'Plant/tank recovery and monitoring; non-clinical.'],
    escalation_veterinary_referral: ['NOT_APPLICABLE', 'No clinical syndrome; veterinary escalation only if livestock show symptoms or chemical exposure occurs.'],
    water_type_applicability: ['PARTIAL_REVIEW_REQUIRED', 'Freshwater context; confirm source applicability.'],
  },
  'brown-diatom-algae': {
    differential_diagnosis: ['PARTIAL_REVIEW_REQUIRED', 'Non-clinical algae identification; differential identification by an algae specialist.'],
    immediate_safety_stabilization: ['NOT_APPLICABLE', 'No acute clinical syndrome; chemical/livestock safety is reviewed under treatment and contraindications.'],
    diagnostic_methods_limitations: ['PARTIAL_REVIEW_REQUIRED', 'Visual identification; microscopy may be required.'],
    treatment_evidence_quality: ['REQUIRES_SPECIALIST_INPUT', 'Algae-control advice; algae specialist plus veterinary review for any chemical or livestock exposure.'],
    medication_contraindications_species: ['NOT_APPLICABLE', 'No medication claim; any algicide would require veterinary/livestock-safety review before addition.'],
    recovery_monitoring: ['PARTIAL_REVIEW_REQUIRED', 'Plant/tank recovery and monitoring; non-clinical.'],
    escalation_veterinary_referral: ['NOT_APPLICABLE', 'No clinical syndrome; veterinary escalation only if livestock show symptoms or chemical exposure occurs.'],
    water_type_applicability: ['PARTIAL_REVIEW_REQUIRED', 'Freshwater context; confirm source applicability.'],
  },
  'staghorn-algae': {
    differential_diagnosis: ['PARTIAL_REVIEW_REQUIRED', 'Non-clinical algae identification; differential identification by an algae specialist.'],
    immediate_safety_stabilization: ['NOT_APPLICABLE', 'No acute clinical syndrome; chemical/livestock safety is reviewed under treatment and contraindications.'],
    diagnostic_methods_limitations: ['PARTIAL_REVIEW_REQUIRED', 'Visual identification; microscopy may be required.'],
    treatment_evidence_quality: ['REQUIRES_SPECIALIST_INPUT', 'Algae-control advice; algae specialist plus veterinary review for any chemical or livestock exposure.'],
    medication_contraindications_species: ['NOT_APPLICABLE', 'No medication claim; any algicide would require veterinary/livestock-safety review before addition.'],
    recovery_monitoring: ['PARTIAL_REVIEW_REQUIRED', 'Plant/tank recovery and monitoring; non-clinical.'],
    escalation_veterinary_referral: ['NOT_APPLICABLE', 'No clinical syndrome; veterinary escalation only if livestock show symptoms or chemical exposure occurs.'],
    water_type_applicability: ['PARTIAL_REVIEW_REQUIRED', 'Freshwater context; confirm source applicability.'],
  },
  dinoflagellates: {
    differential_diagnosis: ['PARTIAL_REVIEW_REQUIRED', 'Reef identification; distinguish dinoflagellates from cyano/diatom/chrysophytes.'],
    immediate_safety_stabilization: ['REQUIRES_SPECIALIST_INPUT', 'Toxin/livestock safety; reef specialist plus veterinarian.'],
    diagnostic_methods_limitations: ['PARTIAL_REVIEW_REQUIRED', 'Visual identification is not definitive; microscopy required.'],
    treatment_evidence_quality: ['REQUIRES_SPECIALIST_INPUT', 'No validated control protocol; reef specialist review.'],
    medication_contraindications_species: ['NOT_APPLICABLE', 'No medication claim; any chemical control requires veterinary/livestock-safety review.'],
    recovery_monitoring: ['PARTIAL_REVIEW_REQUIRED', 'Reef recovery and monitoring; non-clinical.'],
    escalation_veterinary_referral: ['REQUIRES_SPECIALIST_INPUT', 'Veterinary escalation if livestock symptoms or toxin exposure occur.'],
    water_type_applicability: ['PARTIAL_REVIEW_REQUIRED', 'Saltwater reef context; confirm source applicability.'],
  },
}

const CLINICAL_DIMENSION_DEFAULT = {
  differential_diagnosis: ['REQUIRES_SPECIALIST_INPUT', 'No structured differential-diagnosis content; look-alike conditions are not excluded.'],
  immediate_safety_stabilization: ['REQUIRES_SPECIALIST_INPUT', 'No structured immediate-action field; stored safety text is partial.'],
  diagnostic_methods_limitations: ['PARTIAL_REVIEW_REQUIRED', 'Some whatToCheck content exists, but diagnostic limits and laboratory requirements are incomplete.'],
  treatment_evidence_quality: ['REQUIRES_SPECIALIST_INPUT', 'No structured treatment section; medication/protocol claims remain held.'],
  medication_contraindications_species: ['REQUIRES_SPECIALIST_INPUT', 'No structured contraindication field; species/livestock applicability unresolved.'],
  recovery_monitoring: ['REQUIRES_SPECIALIST_INPUT', 'No recovery or monitoring content.'],
  escalation_veterinary_referral: ['REQUIRES_SPECIALIST_INPUT', 'No escalation or whenToSeekHelp content.'],
  water_type_applicability: ['REQUIRES_SPECIALIST_INPUT', 'Water type is stored for some records; source applicability still needs review.'],
}

function dimensionInfo(slug, dimension) {
  const special = DIMENSION_APPLICABILITY[slug]?.[dimension]
  if (special) return { status: special[0], rationale: special[1] }
  const def = CLINICAL_DIMENSION_DEFAULT[dimension]
  if (dimension === 'water_type_applicability') {
    const has = claims.some((c) => c.slug === slug && c.claimKey === 'waterType')
    return has
      ? { status: 'PARTIAL_REVIEW_REQUIRED', rationale: 'Water type is stored for some records; source applicability still needs review.' }
      : { status: 'REQUIRES_SPECIALIST_INPUT', rationale: 'No stored water-type claim; do not infer.' }
  }
  return { status: def[0], rationale: def[1] }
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

const phase1 = parseCsv(fs.readFileSync('reports/SPEC29/problem-claim-adjudication.csv', 'utf8'))
const p1Header = phase1[0]
const p1Rows = phase1.slice(1).map((r) => Object.fromEntries(p1Header.map((k, i) => [k, r[i]])))
const p1ByClaim = new Map(p1Rows.map((r) => [r.claim_id, r]))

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

function riskLevel(slug, key) {
  if (key === 'category') return 'LOW'
  if (key === 'identity' || key === 'waterType') return 'MEDIUM'
  if (key === 'whatToCheck' || key === 'whatNotToDo') return 'HIGH'
  if (PRIORITY[slug] === 'A') return 'HIGH'
  return 'MEDIUM'
}

const DIMENSIONS = [
  ['differential_diagnosis', 'Differential diagnosis'],
  ['immediate_safety_stabilization', 'Immediate safety and stabilization'],
  ['diagnostic_methods_limitations', 'Diagnostic methods and limitations'],
  ['treatment_evidence_quality', 'Treatment evidence and quality'],
  ['medication_contraindications_species', 'Medication contraindications and species applicability'],
  ['recovery_monitoring', 'Recovery and monitoring'],
  ['escalation_veterinary_referral', 'Escalation and veterinary referral'],
  ['water_type_applicability', 'Freshwater/marine applicability'],
]

fs.mkdirSync(DOSSIER_DIR, { recursive: true })

// 1. Record review index
const indexHeader = ['record_id','record_slug','display_name','category','stored_water_type','priority','primary_disposition','evidence_disposition','claim_count','partially_supported_count','needs_evidence_count','dossier_path','required_reviewer_type','reviewer_status','approval_status','notes']
const indexLines = [indexHeader.map(csvCell).join(',')]
for (const doc of targetDocs) {
  const list = claims.filter((c) => c.slug === doc.slugCurrent)
  const partial = list.filter((c) => c.status === 'PARTIALLY_SUPPORTED').length
  const needs = list.filter((c) => c.status === 'NEEDS_EVIDENCE').length
  const row = dispBySlug.get(doc.slugCurrent)
  indexLines.push([
    doc._id, doc.slugCurrent, doc.title || doc.name, doc.category || '', doc.waterType || '', PRIORITY[doc.slugCurrent],
    row[pi], row[ei], String(list.length), String(partial), String(needs),
    `reports/SPEC29/specialist-review/dossiers/${doc.slugCurrent}.md`, REVIEWER[PRIORITY[doc.slugCurrent]],
    'NOT_ASSIGNED', 'NOT_APPROVED', 'Dossier prepared; no qualified reviewer assigned.',
  ].map(csvCell).join(','))
}
fs.writeFileSync(path.join(OUT, 'record-review-index.csv'), indexLines.join('\n') + '\n')

// 2. Claim review register
const claimHeader = ['claim_id','record_id','record_slug','claim_key','current_value','current_status','canonical_source_ids','source_locator','evidence_limitations','risk_level','required_reviewer_type','required_decision','reviewer_notes','final_decision','approval_status']
const claimLines = [claimHeader.map(csvCell).join(',')]
for (const c of claims) {
  const p1 = p1ByClaim.get(`problem:${c.slug}:${c.claimKey}`)
  if (!p1) throw new Error(`Missing Phase 1 row for ${c.slug}:${c.claimKey}`)
  const correction = LOCATOR_CORRECTIONS[`${c.slug}:${c.claimKey}`]
  claimLines.push([
    `problem:${c.slug}:${c.claimKey}`, c.recordId, c.slug, c.claimKey, c.claim, c.status,
    (c.sourceIds || []).join('; '), correction?.locator || p1.evidence_passage_or_locator,
    correction?.limitations || p1.limitations_contradictions,
    riskLevel(c.slug, c.claimKey), REVIEWER[PRIORITY[c.slug]], DECISION[c.claimKey] || 'Review the claim and decide.',
    '', 'PENDING', 'NOT_APPROVED',
  ].map(csvCell).join(','))
}
fs.writeFileSync(path.join(OUT, 'claim-review-register.csv'), claimLines.join('\n') + '\n')

// 3. Clinical dimension matrix
const dimHeader = ['record_id','record_slug','dimension','dimension_label','status','existing_content_summary','applicability_rationale','required_reviewer_type','reviewer_notes','final_decision']
const dimLines = [dimHeader.map(csvCell).join(',')]
for (const doc of targetDocs) {
  for (const [dimension, label] of DIMENSIONS) {
    const info = dimensionInfo(doc.slugCurrent, dimension)
    dimLines.push([
      doc._id, doc.slugCurrent, dimension, label, info.status, info.rationale,
      info.status === 'NOT_APPLICABLE' ? info.rationale : '',
      REVIEWER[PRIORITY[doc.slugCurrent]], '', 'PENDING',
    ].map(csvCell).join(','))
  }
}
fs.writeFileSync(path.join(OUT, 'clinical-dimension-matrix.csv'), dimLines.join('\n') + '\n')

// 4. Dossiers
for (const doc of targetDocs) {
  const list = claims.filter((c) => c.slug === doc.slugCurrent)
  const partial = list.filter((c) => c.status === 'PARTIALLY_SUPPORTED').length
  const needs = list.filter((c) => c.status === 'NEEDS_EVIDENCE').length
  const row = dispBySlug.get(doc.slugCurrent)
  const sourceIds = [...new Set(list.flatMap((c) => c.sourceIds || []))]
  const sources = sourceIds.map((id) => sourceById.get(id)).filter(Boolean)
  const claimRows = list.map((c) => {
    const p1 = p1ByClaim.get(`problem:${c.slug}:${c.claimKey}`)
    const correction = LOCATOR_CORRECTIONS[`${c.slug}:${c.claimKey}`]
    const locator = correction?.locator || p1.evidence_passage_or_locator
    const limitations = correction?.limitations || p1.limitations_contradictions
    return `| \`problem:${c.slug}:${c.claimKey}\` | \`${c.claimKey}\` | ${String(c.claim).replace(/\|/g, '\\|').replace(/\n/g, ' ')} | ${c.status} | ${(c.sourceIds || []).join(', ') || '—'} | ${String(locator).replace(/\|/g, '\\|').replace(/\n/g, ' ')} | ${String(limitations).replace(/\|/g, '\\|').replace(/\n/g, ' ')} | ${riskLevel(c.slug, c.claimKey)} | PENDING |`
  }).join('\n')
  const sourceRows = sources.map((s) => `| ${s.sourceId} | ${s.author || ''} / ${s.publisher || ''} | ${s.sourceType} | ${s.publishedAt || ''}${s.updatedAt ? ` / ${s.updatedAt}` : ''} | ${s.url} | ${(s.supportedClaimKeys || []).join(', ')} | ${String(s.limitations).replace(/\|/g, '\\|')} | ${s.sourceType === 'HOBBYIST' ? 'Hobby/context only — not veterinary evidence' : s.sourceType === 'PEER_REVIEWED' ? 'Peer-reviewed; check species/context scope' : 'Veterinary/specialist reference; check claim scope'} |`).join('\n') || '| — | — | — | — | — | — | — | — |'
  const dimRows = DIMENSIONS.map(([dimension, label]) => {
    const info = dimensionInfo(doc.slugCurrent, dimension)
    return `| ${label} | ${info.status} | ${String(info.rationale).replace(/\|/g, '\\|')} | PENDING |`
  }).join('\n')

  const md = `# Specialist Review Dossier — ${doc.title || doc.name}

**Dossier ID:** \`P3-${doc.slugCurrent}\`
**Record ID:** \`${doc._id}\`
**Record slug:** \`${doc.slugCurrent}\`
**Priority:** ${PRIORITY[doc.slugCurrent]}
**Primary disposition:** ${row[pi]}
**Evidence disposition:** ${row[ei]}
**Claims:** ${list.length} (${partial} partially supported, ${needs} needs evidence)
**Reviewer status:** NOT_ASSIGNED
**Approval status:** NOT_APPROVED
**Final decisions:** ALL PENDING

---

## A. Record identity

| Field | Value |
|---|---|
| Display name | ${doc.title || doc.name} |
| Category | ${doc.category || 'NOT_SUPPLIED'} |
| Stored water type | ${doc.waterType || 'NOT_SUPPLIED — do not infer'} |
| Primary disposition | ${row[pi]} |
| Evidence disposition | ${row[ei]} |
| Required reviewer type | ${REVIEWER[PRIORITY[doc.slugCurrent]]} |

## B. Claim-level review table

Allowed decisions: \`APPROVE\`, \`APPROVE_WITH_QUALIFICATION\`, \`REJECT\`, \`REQUEST_MORE_EVIDENCE\`, \`DEFER\`.

| Claim ID | Key | Current value | Status | Sources | Locator / passage | Limitations | Risk | Final |
|---|---|---|---|---|---|---|---|---|
${claimRows}

## C. Clinical review dimensions

| Dimension | Status | Rationale / existing content | Final |
|---|---|---|---|
${dimRows}

## D. Source review

| Source | Author / publisher | Type | Published / updated | URL | Supported keys | Limitations | Appropriate? |
|---|---|---|---|---|---|---|---|
${sourceRows}

## E. Reviewer assignment and sign-off

| Field | Value |
|---|---|
| Reviewer name | NOT_SUPPLIED |
| Credentials | NOT_SUPPLIED |
| Specialty | NOT_SUPPLIED |
| Organization | NOT_SUPPLIED |
| Conflict-of-interest declaration | NOT_SUPPLIED |
| Review date | NOT_SUPPLIED |
| Records/claims reviewed | NOT_SUPPLIED |
| Decision and rationale | PENDING |
| Approval scope | NOT_SUPPLIED |

**No claim or record is approved by this dossier. A real named, qualified reviewer must complete the sign-off.**
`
  fs.writeFileSync(path.join(DOSSIER_DIR, `${doc.slugCurrent}.md`), md)
}

console.log(JSON.stringify({
  records: targetDocs.length,
  claims: claims.length,
  dossiers: fs.readdirSync(DOSSIER_DIR).filter((f) => f.endsWith('.md')).length,
  indexRows: indexLines.length - 1,
  claimRows: claimLines.length - 1,
  dimensionRows: dimLines.length - 1,
  statuses: claims.reduce((a, c) => { a[c.status] = (a[c.status] || 0) + 1; return a }, {}),
}, null, 2))
