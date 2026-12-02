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
const batches = {
  B1: new Set(['staghorn-acropora','coral-table-acropora','galaxea','pocillopora','euphyllia-divisa','toadstool-leather','dendrophyllia-spp','palythoa-spp']),
  B2: new Set(['candy-cane-coral','caulastrea-furcata','favia-favus','honeycomb-brain-coral','hammer-coral','elegance-coral','bird-s-nest-coral','open-brain-coral']),
  B3: new Set(['cauliflower-coral','stylophora-pistillata','stylophora-pistillata-catspaw','euphyllia-glabrescens','lobophyllia-spp','rhodactis-spp','zoanthids','plerogyra-sinuosa']),
  B4: new Set(['acan-lord','alveopora-coral','dendronephthya','fungia-coral','goniopora','scolymia','sun-coral','tubing-coral']),
}
const batchOf = (slug) => Object.entries(batches).find(([, set]) => set.has(slug))?.[0] || 'NOT_IN_BATCH'
const duplicateSlugs = new Set(['candy-cane-coral','caulastrea-furcata','favia-favus','honeycomb-brain-coral','cauliflower-coral','pocillopora','stylophora-pistillata','stylophora-pistillata-catspaw'])
const husbandryKeys = new Set(['light','flow','placement','temperature','aggression','photosynthetic','difficulty','reefSafety'])
const claimsBySlug = new Map()
for (const claim of evidence.claims) {
  if (!claimsBySlug.has(claim.slug)) claimsBySlug.set(claim.slug, [])
  claimsBySlug.get(claim.slug).push(claim)
}
const corals = docs.filter((doc) => doc._type === 'coral').map((doc) => {
  const claims = claimsBySlug.get(doc.slugCurrent) || []
  const identity = claims.find((claim) => claim.claimKey === 'identity')
  const husbandry = claims.filter((claim) => husbandryKeys.has(claim.claimKey))
  const taxonomyStatus = identity?.status || 'MISSING'
  const verifiedHusbandry = husbandry.filter((claim) => claim.status === 'VERIFIED_WITH_EVIDENCE').length
  const partialHusbandry = husbandry.filter((claim) => claim.status === 'PARTIALLY_SUPPORTED').length
  const conflictHusbandry = husbandry.filter((claim) => claim.status === 'CONFLICT').length
  const needsHusbandry = husbandry.filter((claim) => claim.status === 'NEEDS_EVIDENCE').length
  const disposition = dish.get(doc._id)
  const localEntry = overlayIndex.get(`coral:${doc.slugCurrent}`)
  const localKB = Boolean(localEntry?.fields?.knowledgeBody)
  const productionKB = Boolean(doc.knowledgeBody && Object.keys(doc.knowledgeBody).length)
  const inconsistency = []
  if (doc.light === 'None' && doc.photosynthetic === true) inconsistency.push('light=None + photosynthetic=true')
  if (doc.photosynthetic === undefined) inconsistency.push('photosynthetic missing')
  for (const field of ['flow', 'placement', 'tempMinC', 'tempMaxC', 'aggression']) {
    if (doc[field] === undefined || doc[field] === null || doc[field] === '') inconsistency.push(`missing ${field}`)
  }
  return {
    slug: doc.slugCurrent,
    scientificName: doc.scientificName,
    coralType: doc.coralType,
    batch: batchOf(doc.slugCurrent),
    primaryDisposition: disposition?.[idx('primaryDisposition')] || 'MISSING',
    evidenceDisposition: disposition?.[idx('evidenceDisposition')] || 'MISSING',
    taxonomyStatus,
    taxonomyReviewed: taxonomyStatus !== 'NEEDS_EVIDENCE' && taxonomyStatus !== 'MISSING',
    husbandryVerified: verifiedHusbandry > 0,
    husbandryPartiallySupported: partialHusbandry > 0,
    husbandryConflict: conflictHusbandry > 0,
    husbandryNeeds: needsHusbandry,
    husbandryVerifiedCount: verifiedHusbandry,
    husbandryPartialCount: partialHusbandry,
    photosynthetic: doc.photosynthetic === undefined ? 'MISSING' : String(doc.photosynthetic),
    light: doc.light,
    deepKnowledge: productionKB ? 'PRODUCTION' : localKB ? 'LOCAL_OVERLAY' : 'NONE',
    duplicateCandidate: duplicateSlugs.has(doc.slugCurrent) ? 'YES' : 'NO',
    inconsistencies: inconsistency.join('; '),
  }
})
const counts = {
  total: corals.length,
  batch: corals.reduce((acc, coral) => { acc[coral.batch] = (acc[coral.batch] || 0) + 1; return acc }, {}),
  primary: corals.reduce((acc, coral) => { acc[coral.primaryDisposition] = (acc[coral.primaryDisposition] || 0) + 1; return acc }, {}),
  evidence: corals.reduce((acc, coral) => { acc[coral.evidenceDisposition] = (acc[coral.evidenceDisposition] || 0) + 1; return acc }, {}),
  taxonomyReviewed: corals.filter((coral) => coral.taxonomyReviewed).length,
  taxonomyUnreviewed: corals.filter((coral) => !coral.taxonomyReviewed).length,
  husbandryVerifiedRecords: corals.filter((coral) => coral.husbandryVerified).length,
  husbandryPartialOnlyRecords: corals.filter((coral) => !coral.husbandryVerified && coral.husbandryPartiallySupported).length,
  husbandryNoSupportRecords: corals.filter((coral) => !coral.husbandryVerified && !coral.husbandryPartiallySupported && !coral.husbandryConflict).length,
  husbandryConflictRecords: corals.filter((coral) => coral.husbandryConflict).length,
  photosyntheticMissing: corals.filter((coral) => coral.photosynthetic === 'MISSING').length,
  photosyntheticTrue: corals.filter((coral) => coral.photosynthetic === 'true').length,
  photosyntheticFalse: corals.filter((coral) => coral.photosynthetic === 'false').length,
  deepKnowledge: corals.reduce((acc, coral) => { acc[coral.deepKnowledge] = (acc[coral.deepKnowledge] || 0) + 1; return acc }, {}),
  duplicateCandidates: corals.filter((coral) => coral.duplicateCandidate === 'YES').length,
  recordsWithInconsistency: corals.filter((coral) => coral.inconsistencies).length,
}
const csvHeader = ['slug', 'scientificName', 'coralType', 'batch', 'primaryDisposition', 'evidenceDisposition', 'taxonomyStatus', 'taxonomyReviewed', 'husbandryVerified', 'husbandryPartiallySupported', 'husbandryConflict', 'husbandryNeeds', 'photosynthetic', 'light', 'deepKnowledge', 'duplicateCandidate', 'inconsistencies']
const csvLines = [csvHeader.join(',')]
for (const coral of corals) {
  csvLines.push(csvHeader.map((key) => `"${String(coral[key]).replace(/"/g, '""')}"`).join(','))
}
fs.writeFileSync(path.join(DIR, 'coral-coverage.csv'), csvLines.join('\n'), 'utf8')

const batchSummary = Object.entries(counts.batch).map(([batch, count]) => `| ${batch} | ${count} |`).join('\n')
const md = `# SPEC28 Batch 5 — Coral Coverage Reconciliation

**Total coral records:** ${counts.total}
**Batch-reviewed:** ${counts.total - counts.batch.NOT_IN_BATCH} (B1 8 + B2 8 + B3 8 + B4 8)
**Not yet in an evidence batch:** ${counts.batch.NOT_IN_BATCH}
**Taxonomy reviewed:** ${counts.taxonomyReviewed}
**Taxonomy not reviewed:** ${counts.taxonomyUnreviewed}

## 1. What the counts measure

| Measure | Count | Meaning |
|---|---:|---|
| Total corals | 48 | All published coral records |
| In evidence batches 1–4 | 32 | Record was individually opened and at least its identity/taxonomy reviewed |
| Not in an evidence batch | 16 | Not yet opened for claim review; some may still be locally remediated for reef-safety wording |
| Primary \`NEEDS_EVIDENCE\` | ${counts.primary.NEEDS_EVIDENCE} | Record-level disposition; includes records with taxonomy reviewed but husbandry unresolved |
| Taxonomy-reviewed | ${counts.taxonomyReviewed} | Identity claim is VERIFIED, PARTIALLY_SUPPORTED or CONFLICT |
| Husbandry-verified (≥1 claim) | ${counts.husbandryVerifiedRecords} | At least one husbandry claim has a claim-specific source |
| Husbandry partial only | ${counts.husbandryPartialOnlyRecords} | Only partial husbandry support; no verified husbandry claim |
| Husbandry none | ${counts.husbandryNoSupportRecords} | All husbandry claims still NEEDS_EVIDENCE |

The apparent 24 vs 25 discrepancy is expected:

- Before Batch 5: 24 records were outside batches; 25 had primary \`NEEDS_EVIDENCE\`.
- Three batch-reviewed records still had primary \`NEEDS_EVIDENCE\` (\`pocillopora\`, \`stylophora-pistillata\`, \`stylophora-pistillata-catspaw\`).
- Two non-batch records were already \`REMEDIATED\` for reef-safety wording (\`xenia-spp\`, \`echinophyllia-spp\`).
- So 24 non-batch − 2 remediated + 3 batch needs = 25 primary needs.

Taxonomy-reviewed, evidence-reviewed and husbandry-verified are different measures: a record can have verified taxonomy and zero verified husbandry claims, and a record can be locally remediated for cautious reef-safety wording without any husbandry source.

## 2. Batch distribution

| Batch | Coral records |
|---|---:|
${batchSummary}

## 3. Claim status distribution (coral only)

| Status | Claims |
|---|---:|
${['VERIFIED_WITH_EVIDENCE','PARTIALLY_SUPPORTED','CONFLICT','NEEDS_EVIDENCE'].map((status) => `| ${status} | ${evidence.claims.filter((claim) => claim.type === 'coral' && claim.status === status).length} |`).join('\n')}

## 4. Photosynthetic classification

| State | Count |
|---|---:|
| true | ${counts.photosyntheticTrue} |
| false | ${counts.photosyntheticFalse} |
| missing | ${counts.photosyntheticMissing} |

## 5. Deep Knowledge coverage

| State | Count |
|---|---:|
| Production knowledgeBody | ${counts.deepKnowledge.PRODUCTION || 0} |
| Local overlay knowledgeBody | ${counts.deepKnowledge.LOCAL_OVERLAY || 0} |
| None | ${counts.deepKnowledge.NONE || 0} |

## 6. Inconsistencies and duplicates

- Records with at least one internal inconsistency/missing core field: ${counts.recordsWithInconsistency}.
- Duplicate candidates: ${counts.duplicateCandidates} (four pairs).
- No coral is marked as specialist-review-required at the coral level; all specialist holds remain problem records.

See \`coral-coverage.csv\` for every record.
`
fs.writeFileSync(path.join(DIR, 'coral-coverage-reconciliation.md'), md, 'utf8')

console.log(JSON.stringify(counts, null, 2))
