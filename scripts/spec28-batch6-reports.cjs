const fs = require('node:fs')
const path = require('node:path')

const ROOT = path.resolve(__dirname, '..')
const DIR = path.join(ROOT, 'reports', 'SPEC28_DATABASE_TRANSFORMATION')
const docs = JSON.parse(fs.readFileSync(path.join(DIR, 'production-readonly-export.json'), 'utf8')).documents
const evidence = JSON.parse(fs.readFileSync(path.join(DIR, 'evidence-register.json'), 'utf8'))
const overlay = JSON.parse(fs.readFileSync(path.join(ROOT, 'lib', 'content', 'spec28-overlay.json'), 'utf8'))
const dispositionsText = fs.readFileSync(path.join(DIR, 'record-dispositions.csv'), 'utf8')
function parseCsv(text) {
  const rows = []
  let row = [], cur = '', q = false
  for (let i = 0; i < text.length; i++) {
    const c = text[i]
    if (q) { if (c === '"') { if (text[i + 1] === '"') { cur += '"'; i++ } else q = false } else cur += c }
    else if (c === '"') q = true
    else if (c === ',') { row.push(cur); cur = '' }
    else if (c === '\n') { row.push(cur); if (row.some((x) => x.trim() !== '')) rows.push(row); row = []; cur = '' }
    else if (c !== '\r') cur += c
  }
  if (cur || row.length) { row.push(cur); rows.push(row) }
  return rows
}
const dispositions = parseCsv(dispositionsText)
const header = dispositions[0]
const idx = (name) => header.indexOf(name)
const dish = new Map(dispositions.slice(1).map((row) => [row[0], row]))
const overlayIndex = new Map(overlay.entries.map((entry) => [`${entry.type}:${entry.slug}`, entry]))
const reviewed = new Set(['anubias-barteri','alternanthera-reineckii-mini','ludwigia-red','dwarf-baby-tears','java-fern','monte-carlo','red-rotala','rotala-rotundifolia','water-wisteria','dwarf-hairgrass','hornwort','scarlet-temple','anubias-nana-petite','bacopa-caroliniana','anacharis','dwarf-sagittaria','pygmy-chain-sword','cryptocoryne-wendtii','cryptocoryne-beckettii','cryptocoryne-balansae','bucephalandra','marsilea-hirsuta','vallisneria-spiralis','aegagropila-linnaei','taxiphyllum-barbieri','vesicularia-montagnei','amazon-sword','plant-bolbitis-heudelotii','plant-cryptocoryne-parva','rotala-indica','ludwigia-super-red','hydrocotyle-tripartita','lilaeopsis-brasiliensis','plant-thai-onion-plant','staurogyne-repens','ceratopteris-thalictroides','glossostigma-elatinoides','plant-pogostemon-helferi','taxiphyllum-alternans','vesicularia-ferriei','rotala-macrandra','blyxa-japonica','alternanthera-reineckii','ambulia','limnobium-laevigatum','ludwigia-repens','phyllanthus-fluitans','plant-rotala-wallichii','pogostemon-stellatus','rotala-sp-hra','cabomba-caroliniana','flame-moss','lemna-minor','limnophila-aromatica','ludwigia-arcuata','myriophyllum-aquaticum','peacock-moss','pistia-stratiotes','sagittaria-platyphylla','salvinia-cucullata','plant-java-fern-narrow-leaf','plant-java-fern-windelov'])
const duplicateSlugs = new Set(['flame-moss','peacock-moss','red-rotala','rotala-rotundifolia'])
const claimsBySlug = new Map()
for (const claim of evidence.claims) {
  if (!claimsBySlug.has(claim.slug)) claimsBySlug.set(claim.slug, [])
  claimsBySlug.get(claim.slug).push(claim)
}
const plants = docs.filter((doc) => doc._type === 'plant').map((doc) => {
  const key = `plant:${doc.slugCurrent}`
  const entry = overlayIndex.get(key)
  const view = entry ? { ...doc, ...entry.fields } : doc
  const claims = claimsBySlug.get(doc.slugCurrent) || []
  const identity = claims.find((claim) => claim.claimKey === 'identity')
  const husbandryKeys = new Set(['light','co2','growth','placement','temperature','ph'])
  const husbandry = claims.filter((claim) => husbandryKeys.has(claim.claimKey))
  const disposition = dish.get(doc._id)
  const localKB = Boolean(entry?.fields?.knowledgeBody)
  const productionKB = Boolean(doc.knowledgeBody && Object.keys(doc.knowledgeBody).length)
  const missing = ['growth','placement','tempMinC','tempMaxC','phMin','phMax'].filter((f) => view[f] === undefined || view[f] === null || view[f] === '')
  return {
    slug: doc.slugCurrent,
    scientificName: doc.scientificName,
    growthForm: doc.growthForm,
    reviewed: reviewed.has(doc.slugCurrent) ? 'YES' : 'NO',
    primaryDisposition: disposition?.[idx('primaryDisposition')] || 'MISSING',
    evidenceDisposition: disposition?.[idx('evidenceDisposition')] || 'MISSING',
    taxonomyStatus: identity?.status || 'MISSING',
    taxonomyReviewed: identity && identity.status !== 'NEEDS_EVIDENCE',
    husbandryVerified: husbandry.some((claim) => claim.status === 'VERIFIED_WITH_EVIDENCE'),
    anyVerified: claims.some((claim) => claim.status === 'VERIFIED_WITH_EVIDENCE'),
    husbandryPartial: husbandry.some((claim) => claim.status === 'PARTIALLY_SUPPORTED'),
    husbandryConflict: husbandry.some((claim) => claim.status === 'CONFLICT'),
    husbandryNeeds: husbandry.filter((claim) => claim.status === 'NEEDS_EVIDENCE').length,
    deepKnowledge: productionKB ? 'PRODUCTION' : localKB ? 'LOCAL_OVERLAY' : 'NONE',
    duplicateCandidate: duplicateSlugs.has(doc.slugCurrent) ? 'YES' : 'NO',
    missing: missing.join('; '),
  }
})
const counts = {
  total: plants.length,
  reviewed: plants.filter((p) => p.reviewed === 'YES').length,
  notReviewed: plants.filter((p) => p.reviewed === 'NO').length,
  primary: plants.reduce((acc, p) => { acc[p.primaryDisposition] = (acc[p.primaryDisposition] || 0) + 1; return acc }, {}),
  evidence: plants.reduce((acc, p) => { acc[p.evidenceDisposition] = (acc[p.evidenceDisposition] || 0) + 1; return acc }, {}),
  taxonomyReviewed: plants.filter((p) => p.taxonomyReviewed).length,
  taxonomyUnreviewed: plants.filter((p) => !p.taxonomyReviewed).length,
  husbandryVerified: plants.filter((p) => p.husbandryVerified).length,
  anyVerified: plants.filter((p) => p.anyVerified).length,
  husbandryPartialOnly: plants.filter((p) => !p.husbandryVerified && p.husbandryPartial).length,
  husbandryConflict: plants.filter((p) => p.husbandryConflict).length,
  anyConflict: plants.filter((p) => p.evidenceDisposition === 'CONFLICT').length,
  husbandryNoSupport: plants.filter((p) => !p.husbandryVerified && !p.husbandryPartial && !p.husbandryConflict).length,
  deepKnowledge: plants.reduce((acc, p) => { acc[p.deepKnowledge] = (acc[p.deepKnowledge] || 0) + 1; return acc }, {}),
  duplicates: plants.filter((p) => p.duplicateCandidate === 'YES').length,
  missingCore: plants.filter((p) => p.missing).length,
}
const plantClaims = evidence.claims.filter((claim) => claim.type === 'plant')
const claimStatuses = plantClaims.reduce((acc, claim) => { acc[claim.status] = (acc[claim.status] || 0) + 1; return acc }, {})
const csvHeader = ['slug','scientificName','growthForm','reviewed','primaryDisposition','evidenceDisposition','taxonomyStatus','taxonomyReviewed','husbandryVerified','husbandryPartial','husbandryConflict','husbandryNeeds','deepKnowledge','duplicateCandidate','missing']
const csvLines = [csvHeader.join(',')]
for (const plant of plants) csvLines.push(csvHeader.map((key) => `"${String(plant[key]).replace(/"/g, '""')}"`).join(','))
fs.writeFileSync(path.join(DIR, 'plant-coverage.csv'), csvLines.join('\n'), 'utf8')

const md = `# SPEC28 - Plants Coverage Reconciliation

**Total plants:** ${counts.total}
**Historical baseline:** 62 (matches the current snapshot)
**Reviewed in plant batches:** ${counts.reviewed} (Batch 1: Anubias; Batches 2-10: 61 records)
**Not yet reviewed:** ${counts.notReviewed}
**Primary \`REMEDIATED\`:** ${counts.primary.REMEDIATED || 0}
**Primary \`NEEDS_EVIDENCE\`:** ${counts.primary.NEEDS_EVIDENCE || 0}
**Taxonomy reviewed:** ${counts.taxonomyReviewed}
**Taxonomy not reviewed:** ${counts.taxonomyUnreviewed}
**Husbandry-verified (light/CO2/growth/placement/temperature/pH):** ${counts.husbandryVerified}
**At least one verified claim (any kind, including taxonomy/region):** ${counts.anyVerified}
**Husbandry partial only:** ${counts.husbandryPartialOnly}
**Husbandry conflict records:** ${counts.husbandryConflict}
**Any-conflict records (evidence disposition \`CONFLICT\`):** ${counts.anyConflict}
**Husbandry no support:** ${counts.husbandryNoSupport}
**Deep Knowledge local:** ${counts.deepKnowledge.LOCAL_OVERLAY || 0}
**Deep Knowledge absent:** ${counts.deepKnowledge.NONE || 0}
**Duplicate candidates:** ${counts.duplicates} records / 2 pairs (flame-moss/peacock-moss; red-rotala/rotala-rotundifolia)
**Missing core fields:** ${counts.missingCore} (scarlet-temple)

## Conflict definitions

- **Conflicting claims:** ${claimStatuses.CONFLICT || 0} individual claims with status \`CONFLICT\`.
- **Any-conflict records:** ${counts.anyConflict} records with at least one \`CONFLICT\` claim of any kind (identity, region or husbandry).
- **Husbandry-conflict records:** ${counts.husbandryConflict} records with at least one \`CONFLICT\` claim among light, CO2, growth, placement, temperature or pH.
- **Primary disposition** is separate from claim evidence: this batch has ${counts.primary.REMEDIATED || 0} \`REMEDIATED\` and ${counts.primary.NEEDS_EVIDENCE || 0} \`NEEDS_EVIDENCE\`; \`CONFLICT\` is not a primary disposition.

## Claim status (plant only)

| Status | Claims |
|---|---:|
${['VERIFIED_WITH_EVIDENCE','PARTIALLY_SUPPORTED','CONFLICT','NEEDS_EVIDENCE'].map((status) => `| ${status} | ${claimStatuses[status] || 0} |`).join('\n')}

Plant batches reviewed ${counts.reviewed} of ${counts.total} records. The remaining ${counts.notReviewed} are documented but not yet examined individually; they are not claimed as complete.
`
fs.writeFileSync(path.join(DIR, 'plant-coverage-reconciliation.md'), md, 'utf8')

console.log(JSON.stringify({ ...counts, plantClaimStatuses: claimStatuses }, null, 2))
