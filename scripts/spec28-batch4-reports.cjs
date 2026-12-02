const fs = require('node:fs')
const path = require('node:path')

const ROOT = path.resolve(__dirname, '..')
const DIR = path.join(ROOT, 'reports', 'SPEC28_DATABASE_TRANSFORMATION')
const readJson = (file) => JSON.parse(fs.readFileSync(path.join(DIR, file), 'utf8'))
const exportDoc = readJson('production-readonly-export.json')
const evidence = readJson('evidence-register.json')
const overlay = readJson('../../lib/content/spec28-overlay.json')
const docs = exportDoc.documents
const bySlug = new Map(docs.map((doc) => [doc.slugCurrent, doc]))
const overlayIndex = new Map(overlay.entries.map((entry) => [`${entry.type}:${entry.slug}`, entry]))

function csvCell(value) {
  const text = value === undefined || value === null ? '' : Array.isArray(value) ? value.join(';') : String(value)
  return `"${text.replace(/"/g, '""')}"`
}
function relationshipRefs(record) {
  const fields = ['relatedProblems', 'suitableEquipment', 'relatedPosts', 'relatedTools', 'compatibleSpecies', 'compatiblePlants', 'compatibleInvertebrates', 'compatibleEquipment', 'incompatibleSpecies', 'parentSpecies', 'predatorPrey']
  const refs = []
  for (const field of fields) {
    const value = record[field]
    if (!Array.isArray(value)) continue
    for (const item of value) {
      if (!item || typeof item !== 'object') continue
      const ref = item._ref || (item.ref && item.ref._ref)
      if (ref) refs.push({ field, ref })
    }
  }
  return refs
}
const inbound = new Map()
const outbound = new Map()
for (const doc of docs) {
  const refs = relationshipRefs(doc)
  outbound.set(doc._id, refs.length)
  for (const { ref } of refs) inbound.set(ref, (inbound.get(ref) || 0) + 1)
}

const pairs = [
  { id: 'P1', a: 'candy-cane-coral', b: 'caulastrea-furcata', accepted: 'Caulastraea furcata', same: 'YES', difference: 'Trade/common name vs scientific-name slug; both stored Caulastrea furcata (misspelling)', scope: 'NO', alias: 'YES', merge: 'YES', canonical: 'caulastrea-furcata', uncertainty: 'LOW' },
  { id: 'P2', a: 'favia-favus', b: 'honeycomb-brain-coral', accepted: 'Dipsastraea favus', same: 'YES', difference: 'Two common/trade names for the same species; both stored Favia favus', scope: 'NO', alias: 'YES', merge: 'YES', canonical: 'favia-favus', uncertainty: 'LOW' },
  { id: 'P3', a: 'cauliflower-coral', b: 'pocillopora', accepted: 'Pocillopora damicornis', same: 'YES', difference: 'Common name vs genus/common name; both stored Pocillopora damicornis', scope: 'NO', alias: 'YES', merge: 'YES', canonical: 'pocillopora', uncertainty: 'LOW' },
  { id: 'P4', a: 'stylophora-pistillata', b: 'stylophora-pistillata-catspaw', accepted: 'Stylophora pistillata', same: 'YES', difference: 'Scientific-name slug vs trade-name slug; catspaw record is less complete', scope: 'PARTIAL — catspaw lacks flow, placement, temperature and aggression values', alias: 'YES', merge: 'YES', canonical: 'stylophora-pistillata', uncertainty: 'LOW' },
]
const pairHeader = ['pairId', 'recordA', 'recordB', 'scientificNameA', 'scientificNameB', 'acceptedTaxon', 'sameTaxon', 'difference', 'husbandryScopeDifference', 'inboundA', 'inboundB', 'outboundA', 'outboundB', 'aliasingSufficient', 'futureMergeWarranted', 'recommendedCanonical', 'uncertainty', 'decision']
const pairLines = [pairHeader.map(csvCell).join(',')]
for (const pair of pairs) {
  const a = bySlug.get(pair.a)
  const b = bySlug.get(pair.b)
  if (!a || !b) throw new Error(`Missing duplicate record ${pair.a}/${pair.b}`)
  pairLines.push([
    pair.id, pair.a, pair.b, a.scientificName, b.scientificName, pair.accepted, pair.same,
    pair.difference, pair.scope,
    inbound.get(a._id) || 0, inbound.get(b._id) || 0,
    outbound.get(a._id) || 0, outbound.get(b._id) || 0,
    pair.alias, pair.merge, pair.canonical, pair.uncertainty,
    'KEEP BOTH IN BATCH 4 — no merge/redirect; alias already present or proposed; future merge needs redirect + inbound remap',
  ].map(csvCell).join(','))
}
fs.writeFileSync(path.join(DIR, 'coral-duplicate-review.csv'), pairLines.join('\n'), 'utf8')

const conflictMeta = {
  'paracheirodon-innesi': { type: 'MEASUREMENT_SCOPE_AND_SOURCE_DISAGREEMENT', note: 'FishBase max length is SL (2.5 cm) while the record stores 3.5 cm; GH 1–10 vs 1–2 also differs. Stored values retained.' },
  'corydoras-aeneus': { type: 'TAXONOMY_UPDATE_AND_SOURCE_DISAGREEMENT', note: 'FishBase currently uses Osteogaster aenea; temperature 21–27 vs 25–28 and GH 2–15 vs 5–19. Stored values retained.' },
  'poecilia-reticulata': { type: 'MEASUREMENT_SCOPE_AND_SOURCE_DISAGREEMENT', note: 'Female max 6 cm SL vs stored 5 cm; pH 6.8–7.8 vs 7.0–8.0; GH 8–25 vs 9–19. Stored values retained.' },
  oscar: { type: 'HUSBANDRY_QUALIFICATION_SCHEMA_LIMIT', note: 'Source supports ~540 L for one adult from a 150 × 60 cm footprint; stored 400 L retained because the schema has no tank-size qualification field.' },
  koi: { type: 'SOURCE_DISAGREEMENT_AND_HUSBANDRY_QUALIFICATION', note: 'Stored 90 cm vs 80 cm / 24–30 in; stored 1,000 L is not a pond-scale recommendation. Both remain held.' },
  'euphyllia-divisa': { type: 'TAXONOMY_UPDATE', note: 'WoRMS accepts Fimbriaphyllia divisa; trade name retained and alias added.' },
  'caulastrea-furcata': { type: 'TAXONOMY_UPDATE', note: 'WoRMS corrects Caulastrea to Caulastraea; accepted spelling added as alias.' },
  'candy-cane-coral': { type: 'TAXONOMY_UPDATE', note: 'Same species as caulastrea-furcata; accepted spelling added as alias; duplicate pair documented.' },
  'favia-favus': { type: 'TAXONOMY_UPDATE', note: 'WoRMS accepts Dipsastraea favus; trade name retained and alias added.' },
  'honeycomb-brain-coral': { type: 'TAXONOMY_UPDATE', note: 'Same species as favia-favus; accepted name added as alias; duplicate pair documented.' },
  'hammer-coral': { type: 'TAXONOMY_UPDATE', note: 'WoRMS accepts Fimbriaphyllia ancora; trade name retained and alias added.' },
}
const claimConflictKeys = new Map()
for (const claim of evidence.claims) {
  if (claim.status !== 'CONFLICT') continue
  const key = `${claim.type}:${claim.slug}`
  if (!claimConflictKeys.has(key)) claimConflictKeys.set(key, [])
  claimConflictKeys.get(key).push(claim.claimKey)
}
const conflictHeader = ['recordKey', 'recordId', 'type', 'slug', 'conflictType', 'conflictingClaimKeys', 'classification', 'resolutionStatus', 'heldValueOrDecision', 'sourceIds', 'reopenCondition']
const conflictLines = [conflictHeader.map(csvCell).join(',')]
for (const [slug, meta] of Object.entries(conflictMeta)) {
  const doc = bySlug.get(slug)
  if (!doc) throw new Error(`Missing conflict record ${slug}`)
  const key = `${doc._type}:${slug}`
  const claimKeys = claimConflictKeys.get(key) || []
  const sourceIds = [...new Set(evidence.claims.filter((claim) => claim.slug === slug).flatMap((claim) => claim.sourceIds))].sort()
  conflictLines.push([
    key, doc._id, doc._type, slug, meta.type, claimKeys,
    meta.type === 'TAXONOMY_UPDATE' ? 'TAXONOMY_UPDATE_RESOLVED_BY_ALIAS' : 'OPEN_DOCUMENTED_CONFLICT',
    meta.type === 'TAXONOMY_UPDATE' ? 'ALIAS_ADDED_TRADE_NAME_RETAINED' : 'HELD_NO_SILENT_REPLACEMENT',
    meta.note,
    sourceIds,
    meta.type === 'TAXONOMY_UPDATE' ? 'Reopen if WoRMS changes the accepted name again or a merge/redirect is approved.' : 'Reopen with a source that covers the exact measurement basis or husbandry qualification.',
  ].map(csvCell).join(','))
}
fs.writeFileSync(path.join(DIR, 'coral-conflict-review.csv'), conflictLines.join('\n'), 'utf8')

const noneLight = docs.filter((doc) => doc._type === 'coral' && doc.light === 'None')
const lightDoc = `# SPEC28 Batch 4 — Coral light=None semantics review

**Decision:** \`None\` is currently used as **not applicable** for azooxanthellate (NPS) corals. The schema cannot distinguish *not applicable*, *unknown* and *not reported*; that remains a documented limitation. No new enum value or production schema change was made.

## 1. Stored state

| Record | light | photosynthetic (effective local value) | Notes |
|---|---|---:|---|
${noneLight.map((doc) => `| \`${doc.slugCurrent}\` | None | ${doc.slugCurrent === 'dendrophyllia-spp' ? 'false (local overlay)' : String(doc.photosynthetic)} | NPS record |`).join('\n')}

- **4 records** use \`light=None\`; all four are NPS (non-photosynthetic).
- **0 records** have a missing/null \`light\`.
- No record stores an explicit \`unknown\` or \`not reported\` light state.

## 2. Schema and validation

- Coral schema options now: \`None, Low, Moderate, High, Very High\` (G5a).
- \`None\` is a string value, not a separate status field. There is no validation rule that ties \`None\` to \`photosynthetic=false\`.
- \`null\` would render as no value (not reported) but is not used.
- Therefore the schema cannot currently distinguish:
  - **Not applicable** — an NPS coral with no photosynthetic light requirement;
  - **Unknown** — light requirement not researched;
  - **Not reported** — data missing from the source.

## 3. Rendering

- The coral page renders the raw \`light\` value in a “Light” parameter tile. \`None\` is shown as “None”; it is not labelled “not applicable”.
- This is potentially ambiguous to a reader, but the UI does not currently imply a universal “no light needed” rule. The Deep Knowledge note for \`dendrophyllia-spp\` explains the limitation.
- No UI text was changed in Batch 4; a future UI pass should render an explicit status label.

## 4. Recommendation (HOLD)

- Add a typed \`lightStatus\` field (\`NOT_APPLICABLE | UNKNOWN | NOT_REPORTED | REQUIRED\`) plus optional intensity, or split the value/status model. This is a schema/UI proposal only; do not deploy in SPEC28.
- Until then:
  - \`None\` is interpreted as **not applicable** only for records whose \`photosynthetic\` is false and whose excerpt/evidence confirms NPS;
  - missing/null is treated as **not reported**, never as false or zero;
  - no new enum value is added without separate approval.
`
fs.writeFileSync(path.join(DIR, 'light-semantics-review.md'), lightDoc, 'utf8')

console.log(JSON.stringify({
  duplicatePairs: pairLines.length - 1,
  conflicts: conflictLines.length - 1,
  noneLightRecords: noneLight.length,
  inbound: Object.fromEntries(pairs.map((pair) => [pair.id, [inbound.get(bySlug.get(pair.a)._id) || 0, inbound.get(bySlug.get(pair.b)._id) || 0]])),
}, null, 2))
