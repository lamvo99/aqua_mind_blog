const fs = require('node:fs')
const path = require('node:path')

const ROOT = path.resolve(__dirname, '..')
const DIR = path.join(ROOT, 'reports', 'SPEC28_DATABASE_TRANSFORMATION')
const docs = JSON.parse(fs.readFileSync(path.join(DIR, 'production-readonly-export.json'), 'utf8')).documents
const evidence = JSON.parse(fs.readFileSync(path.join(DIR, 'evidence-register.json'), 'utf8'))
const overlay = JSON.parse(fs.readFileSync(path.join(ROOT, 'lib', 'content', 'spec28-overlay.json'), 'utf8'))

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

const dispositions = parseCsv(fs.readFileSync(path.join(DIR, 'record-dispositions.csv'), 'utf8'))
const header = dispositions[0]
const idx = (name) => header.indexOf(name)
const dish = new Map(dispositions.slice(1).map((row) => [row[0], row]))
const overlayIndex = new Map(overlay.entries.map((entry) => [`${entry.type}:${entry.slug}`, entry]))

const reviewed = new Set([
  'neocaridina-davidi',
  'caridina-multidentata',
  'neritina-natalensis',
  'vittina-natalensis',
  'pomacea-bridgesii',
  'melanoides-tuberculata',
  'anentome-helena',
  'lysmata-wurdemanni',
  'entacmaea-quadricolor',
  'hymenocera-picta',
  'tridacna-maxima',
  'fromia-starfish',
  'holothuria',
  'procambarus-clarkii-blue',
  'perisesarma-bidens',
  'tylomelania-spp',
  'caridina-cantonensis',
  'atya-gabonensis',
  'planorbarius-corneus',
  'lysmata-amboinensis',
  'stenopus-hispidus',
  'mithraculus-sculptus',
  'mespilia-globulus',
  'sabellastarte-magnifica',
  'caridina-babaulti',
  'palaemon-paludosus',
  'limnopilos-naiyanetri',
  'nassarius-spp',
  'trochus-snail',
  'lysmata-debelius',
  'chocolate-chip-starfish',
  'pencil-urchin',
  'caridina-dennerli',
  'atyopsis-moluccensis',
  'geosesarma-dennerle',
  'astraea-snail',
  'cerith-snail',
  'paguristes-cadenati',
  'phymanthus-crucifer',
  'brittle-star',
  'caridina-cantonensis-blue-bolt',
  'caridina-cantonensis-king-kong',
  'caridina-cantonensis-taiwan-bee',
  'neocaridina-blue-diamond',
  'neocaridina-davidi-cherry',
  'neocaridina-golden-back-yellow',
  'caridina-dennerli-red-cherry',
  'caridina-omnipos-sulawesi-cardinal-shrimp',
  'astropecten-polyacanthus',
  'caridina-blue-tiger',
  'caridina-snowball',
  'magnificent-anemone',
  'pom-pom-crab',
  'sebae-anemone',
  'sexy-anemone-shrimp',
  'turbo-spp',
])

const claimsBySlug = new Map()
for (const claim of evidence.claims) {
  if (!claimsBySlug.has(claim.slug)) claimsBySlug.set(claim.slug, [])
  claimsBySlug.get(claim.slug).push(claim)
}

const invertebrateCore = ['name', 'scientificName', 'slug', 'excerpt', 'group', 'waterType', 'sizeCm', 'tempMinC', 'tempMaxC', 'phMin', 'phMax', 'diet', 'temperament', 'difficulty']
const husbandryKeys = new Set(['waterType', 'sizeCm', 'temperature', 'ph', 'diet', 'temperament', 'difficulty'])

const inverts = docs.filter((doc) => doc._type === 'invertebrate').map((doc) => {
  const key = `invertebrate:${doc.slugCurrent}`
  const entry = overlayIndex.get(key)
  const view = entry ? { ...doc, ...entry.fields } : doc
  const claims = claimsBySlug.get(doc.slugCurrent) || []
  const identity = claims.find((claim) => claim.claimKey === 'identity')
  const husbandry = claims.filter((claim) => husbandryKeys.has(claim.claimKey))
  const disposition = dish.get(doc._id)
  const localKB = Boolean(entry?.fields?.knowledgeBody)
  const productionKB = Boolean(doc.knowledgeBody && Object.keys(doc.knowledgeBody).length)
  const missing = invertebrateCore.filter((field) => view[field] === undefined || view[field] === null || view[field] === '')
  return {
    slug: doc.slugCurrent,
    name: doc.name,
    scientificName: doc.scientificName,
    group: doc.group,
    waterType: doc.waterType,
    reviewed: reviewed.has(doc.slugCurrent) ? 'YES' : 'NO',
    primaryDisposition: disposition?.[idx('primaryDisposition')] || 'MISSING',
    evidenceDisposition: disposition?.[idx('evidenceDisposition')] || 'MISSING',
    taxonomyStatus: identity?.status || 'MISSING',
    taxonomyReviewed: Boolean(identity && identity.status !== 'NEEDS_EVIDENCE'),
    anyVerified: claims.some((claim) => claim.status === 'VERIFIED_WITH_EVIDENCE'),
    husbandryVerified: husbandry.some((claim) => claim.status === 'VERIFIED_WITH_EVIDENCE'),
    husbandryPartial: husbandry.some((claim) => claim.status === 'PARTIALLY_SUPPORTED'),
    husbandryConflict: husbandry.some((claim) => claim.status === 'CONFLICT'),
    husbandryNeeds: husbandry.filter((claim) => claim.status === 'NEEDS_EVIDENCE').length,
    anyConflict: claims.some((claim) => claim.status === 'CONFLICT'),
    deepKnowledge: productionKB ? 'PRODUCTION' : localKB ? 'LOCAL_OVERLAY' : 'NONE',
    missing: missing.join('; '),
  }
})

const counts = {
  total: inverts.length,
  reviewed: inverts.filter((row) => row.reviewed === 'YES').length,
  notReviewed: inverts.filter((row) => row.reviewed === 'NO').length,
  primary: inverts.reduce((acc, row) => { acc[row.primaryDisposition] = (acc[row.primaryDisposition] || 0) + 1; return acc }, {}),
  evidence: inverts.reduce((acc, row) => { acc[row.evidenceDisposition] = (acc[row.evidenceDisposition] || 0) + 1; return acc }, {}),
  taxonomyReviewed: inverts.filter((row) => row.taxonomyReviewed).length,
  taxonomyUnreviewed: inverts.filter((row) => !row.taxonomyReviewed).length,
  anyVerified: inverts.filter((row) => row.anyVerified).length,
  husbandryVerified: inverts.filter((row) => row.husbandryVerified).length,
  husbandryPartialOnly: inverts.filter((row) => !row.husbandryVerified && row.husbandryPartial).length,
  allCriticalVerified: inverts.filter((row) => {
    const claims = claimsBySlug.get(row.slug) || []
    const present = new Map(claims.filter((claim) => husbandryKeys.has(claim.claimKey)).map((claim) => [claim.claimKey, claim.status]))
    return [...husbandryKeys].every((key) => present.get(key) === 'VERIFIED_WITH_EVIDENCE')
  }).length,
  anyConflict: inverts.filter((row) => row.anyConflict).length,
  husbandryConflict: inverts.filter((row) => row.husbandryConflict).length,
  husbandryNoSupport: inverts.filter((row) => {
    const claims = claimsBySlug.get(row.slug) || []
    const husbandry = claims.filter((claim) => husbandryKeys.has(claim.claimKey))
    return husbandry.length > 0 && husbandry.every((claim) => claim.status === 'NEEDS_EVIDENCE')
  }).length,
  unresolved: inverts.filter((row) => row.husbandryNeeds > 0).length,
  deepKnowledge: inverts.reduce((acc, row) => { acc[row.deepKnowledge] = (acc[row.deepKnowledge] || 0) + 1; return acc }, {}),
  missingCore: inverts.filter((row) => row.missing).length,
}

const invClaims = evidence.claims.filter((claim) => claim.type === 'invertebrate')
const claimStatuses = invClaims.reduce((acc, claim) => { acc[claim.status] = (acc[claim.status] || 0) + 1; return acc }, {})
const unresolvedHusbandryClaimCount = invClaims.filter((claim) => husbandryKeys.has(claim.claimKey) && claim.status === 'NEEDS_EVIDENCE').length

// Duplicate groups by scientific name.
const byScientificName = new Map()
for (const doc of docs.filter((item) => item._type === 'invertebrate')) {
  if (!byScientificName.has(doc.scientificName)) byScientificName.set(doc.scientificName, [])
  byScientificName.get(doc.scientificName).push(doc)
}
const targetIds = new Set(docs.filter((doc) => doc._type === 'invertebrate').map((doc) => doc._id))
const inbound = new Map()
for (const id of targetIds) inbound.set(id, 0)
function scan(value) {
  if (!value || typeof value !== 'object') return
  if (Array.isArray(value)) { for (const item of value) scan(item); return }
  if (value._ref && targetIds.has(value._ref)) inbound.set(value._ref, inbound.get(value._ref) + 1)
  for (const key of Object.keys(value)) if (key !== '_ref') scan(value[key])
}
for (const doc of docs) scan(doc)

const duplicateGroups = [...byScientificName.entries()].filter(([, records]) => records.length > 1)
const neritina = docs.find((doc) => doc.slugCurrent === 'neritina-natalensis')
const vittina = docs.find((doc) => doc.slugCurrent === 'vittina-natalensis')
if (neritina && vittina) {
  duplicateGroups.push(['Vittina natalensis (syn. Neritina natalensis)', [neritina, vittina]])
}

const csvHeader = ['slug', 'name', 'scientificName', 'group', 'waterType', 'reviewed', 'primaryDisposition', 'evidenceDisposition', 'taxonomyStatus', 'taxonomyReviewed', 'anyVerified', 'husbandryVerified', 'husbandryPartial', 'husbandryConflict', 'husbandryNeeds', 'anyConflict', 'deepKnowledge', 'duplicateCandidate', 'missing']
const csvLines = [csvHeader.join(',')]
const duplicateSlugs = new Set(duplicateGroups.flatMap(([, records]) => records.map((record) => record.slugCurrent)))
for (const row of inverts) {
  const value = (key) => {
    if (key === 'duplicateCandidate') return duplicateSlugs.has(row.slug) ? 'YES' : 'NO'
    return row[key]
  }
  csvLines.push(csvHeader.map((key) => `"${String(value(key)).replace(/"/g, '""')}"`).join(','))
}
fs.writeFileSync(path.join(DIR, 'invertebrate-coverage.csv'), csvLines.join('\n'), 'utf8')

const md = `# SPEC28 - Invertebrate Coverage Reconciliation

**Total invertebrates:** ${counts.total}
**Reviewed in SPEC28 batches:** ${counts.reviewed}
**Not yet reviewed:** ${counts.notReviewed}
**Primary \`REMEDIATED\`:** ${counts.primary.REMEDIATED || 0}
**Primary \`NEEDS_EVIDENCE\`:** ${counts.primary.NEEDS_EVIDENCE || 0}
**Primary \`NEEDS_SPECIALIST_REVIEW\`:** ${counts.primary.NEEDS_SPECIALIST_REVIEW || 0}
**Taxonomy reviewed:** ${counts.taxonomyReviewed}
**Taxonomy not reviewed:** ${counts.taxonomyUnreviewed}
**At least one verified claim (any kind):** ${counts.anyVerified}
**Husbandry-verified (water type, size, temperature, pH, diet, temperament, difficulty):** ${counts.husbandryVerified}
**Husbandry partial only:** ${counts.husbandryPartialOnly}
**All critical husbandry claims verified:** ${counts.allCriticalVerified}
**Any-conflict records:** ${counts.anyConflict}
**Husbandry-conflict records:** ${counts.husbandryConflict}
**Husbandry no support:** ${counts.husbandryNoSupport}
**Unresolved husbandry needs:** ${counts.unresolved}
**Deep Knowledge local:** ${counts.deepKnowledge.LOCAL_OVERLAY || 0}
**Deep Knowledge absent:** ${counts.deepKnowledge.NONE || 0}
**Missing core fields:** ${counts.missingCore}

## Conflict and verification definitions

- **Conflicting claims:** ${claimStatuses.CONFLICT || 0} individual claims with status \`CONFLICT\`.
- **Any-conflict records:** ${counts.anyConflict} records with at least one \`CONFLICT\` claim of any kind.
- **Husbandry-conflict records:** ${counts.husbandryConflict} records with at least one \`CONFLICT\` claim among water type, size, temperature, pH, diet, temperament or difficulty.
- **At least one verified claim:** ${counts.anyVerified} records with any \`VERIFIED_WITH_EVIDENCE\` claim.
- **Husbandry-verified:** ${counts.husbandryVerified} records with at least one verified critical husbandry claim. This is not full verification.
- **Primary disposition** is separate from claim evidence: ${counts.primary.REMEDIATED || 0} \`REMEDIATED\` and ${counts.primary.NEEDS_EVIDENCE || 0} \`NEEDS_EVIDENCE\`; \`CONFLICT\` is not a primary disposition.

## Claim status (invertebrate only)

| Status | Claims |
|---|---:|
${['VERIFIED_WITH_EVIDENCE', 'PARTIALLY_SUPPORTED', 'CONFLICT', 'NEEDS_EVIDENCE'].map((status) => `| ${status} | ${claimStatuses[status] || 0} |`).join('\n')}

Invertebrate batches have reviewed ${counts.reviewed} of ${counts.total} records. ${counts.notReviewed === 0 ? 'All records have now been examined individually, but unresolved evidence and conflicts remain; review is not the same as full verification.' : `The remaining ${counts.notReviewed} are documented but not yet examined individually; they are not claimed as complete.`}
`
fs.writeFileSync(path.join(DIR, 'invertebrate-coverage-reconciliation.md'), md, 'utf8')

const husbandryMd = `# SPEC28 - Invertebrate Husbandry Verification Reconciliation

**Total invertebrates:** ${counts.total}
**Invertebrate claims:** ${invClaims.length}

## 1. What \`husbandry-verified: ${counts.husbandryVerified}\` means

| Measure | Count | Meaning |
|---|---:|---|
| At least one VERIFIED husbandry claim | ${counts.husbandryVerified} | At least one of water type, size, temperature, pH, diet, temperament or difficulty is verified |
| **All critical husbandry claims VERIFIED** | **${counts.allCriticalVerified}** | No invertebrate record meets this full bar |
| At least one CONFLICT | ${counts.husbandryConflict} | A husbandry claim disagrees with a source or another source |
| Records with an unresolved husbandry claim | ${counts.unresolved} | At least one critical husbandry claim still needs evidence |
| Unresolved husbandry claims | ${unresolvedHusbandryClaimCount} | Individual NEEDS_EVIDENCE claims among the seven critical keys |
| No husbandry support | ${counts.husbandryNoSupport} | All critical husbandry claims are NEEDS_EVIDENCE |

A record with one VERIFIED claim is **not** fully verified. No invertebrate record has all seven critical husbandry keys verified; each still has at least one critical claim that is not \`VERIFIED_WITH_EVIDENCE\`.

## 2. Claim status

| Status | Claims |
|---|---:|
${['VERIFIED_WITH_EVIDENCE', 'PARTIALLY_SUPPORTED', 'CONFLICT', 'NEEDS_EVIDENCE'].map((status) => `| ${status} | ${claimStatuses[status] || 0} |`).join('\n')}

## 3. Records with a husbandry conflict

${inverts.filter((row) => row.husbandryConflict).map((row) => `- \`${row.slug}\``).join('\n') || '- None reviewed yet.'}

## 4. Records with no husbandry support

${inverts.filter((row) => {
  const claims = claimsBySlug.get(row.slug) || []
  const husbandry = claims.filter((claim) => husbandryKeys.has(claim.claimKey))
  return husbandry.length > 0 && husbandry.every((claim) => claim.status === 'NEEDS_EVIDENCE')
}).map((row) => `- \`${row.slug}\``).join('\n') || '- None reviewed yet.'}

## 5. Interpretation

The invertebrate domain is not fully verified. Size, temperature and pH values often come from commercial quick-fact tables that disagree with scientific descriptions; those disagreements are retained rather than averaged. Taxonomy, trade names and parasite or species-complex risks are reported separately from husbandry verification.
`
fs.writeFileSync(path.join(DIR, 'invertebrate-husbandry-reconciliation.md'), husbandryMd, 'utf8')

const dupHeader = ['groupId', 'scientificName', 'recordA', 'recordB', 'inboundA', 'inboundB', 'sameAcceptedTaxon', 'decision', 'note']
const dupLines = [dupHeader.join(',')]
let groupId = 1
for (const [scientificName, records] of duplicateGroups) {
  const sorted = [...records].sort((a, b) => a.slugCurrent.localeCompare(b.slugCurrent))
  const recordA = sorted[0]
  const recordB = sorted[1]
  const sameTaxon = scientificName !== 'Caridina sp.'
  const allSlugs = sorted.map((record) => record.slugCurrent).join(', ')
  const note = sameTaxon
    ? `Group of ${sorted.length}: ${allSlugs}. Same stored scientific name (or a documented synonym); keep all records pending a separate merge/redirect decision. No inbound relationships remapped.`
    : `Group of ${sorted.length}: ${allSlugs}. Species is unresolved; keep the trade records separate. No merge or alias without evidence.`
  dupLines.push([
    `I${groupId++}`,
    scientificName,
    recordA.slugCurrent,
    recordB.slugCurrent,
    inbound.get(recordA._id) || 0,
    inbound.get(recordB._id) || 0,
    sameTaxon ? 'YES' : 'UNRESOLVED',
    'KEEP_SEPARATE',
    note,
  ].map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(','))
}
fs.writeFileSync(path.join(DIR, 'invertebrate-duplicate-review.csv'), dupLines.join('\n'), 'utf8')

console.log(JSON.stringify({ ...counts, invertebrateClaimStatuses: claimStatuses, duplicateGroups: duplicateGroups.length }, null, 2))
