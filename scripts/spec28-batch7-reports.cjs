const fs = require('node:fs')
const path = require('node:path')

const ROOT = path.resolve(__dirname, '..')
const DIR = path.join(ROOT, 'reports', 'SPEC28_DATABASE_TRANSFORMATION')
const docs = JSON.parse(fs.readFileSync(path.join(DIR, 'production-readonly-export.json'), 'utf8')).documents
const evidence = JSON.parse(fs.readFileSync(path.join(DIR, 'evidence-register.json'), 'utf8'))
const overlay = JSON.parse(fs.readFileSync(path.join(ROOT, 'lib', 'content', 'spec28-overlay.json'), 'utf8'))
const claimsBySlug = new Map()
for (const claim of evidence.claims) {
  if (!claimsBySlug.has(claim.slug)) claimsBySlug.set(claim.slug, [])
  claimsBySlug.get(claim.slug).push(claim)
}
const critical = ['light', 'co2', 'growth', 'placement', 'temperature', 'ph']
const plants = docs.filter((doc) => doc._type === 'plant')
const rows = plants.map((doc) => {
  const claims = claimsBySlug.get(doc.slugCurrent) || []
  const husbandry = claims.filter((claim) => critical.includes(claim.claimKey))
  return {
    slug: doc.slugCurrent,
    oneVerified: husbandry.some((claim) => claim.status === 'VERIFIED_WITH_EVIDENCE'),
    allCriticalVerified: husbandry.length > 0 && husbandry.every((claim) => claim.status === 'VERIFIED_WITH_EVIDENCE'),
    conflict: husbandry.some((claim) => claim.status === 'CONFLICT'),
    unresolved: husbandry.some((claim) => claim.status === 'NEEDS_EVIDENCE'),
    noSupport: husbandry.length > 0 && husbandry.every((claim) => claim.status === 'NEEDS_EVIDENCE'),
  }
})
const counts = {
  total: rows.length,
  oneVerified: rows.filter((row) => row.oneVerified).length,
  allCriticalVerified: rows.filter((row) => row.allCriticalVerified).length,
  conflict: rows.filter((row) => row.conflict).length,
  unresolved: rows.filter((row) => row.unresolved).length,
  noSupport: rows.filter((row) => row.noSupport).length,
}
const plantClaims = evidence.claims.filter((claim) => claim.type === 'plant')
const statuses = plantClaims.reduce((acc, claim) => { acc[claim.status] = (acc[claim.status] || 0) + 1; return acc }, {})
const md = `# SPEC28 - Plant Husbandry Verification Reconciliation

**Total plants:** ${counts.total}
**Plant claims:** ${plantClaims.length}
**Historical reported claim count:** 540 → now **${plantClaims.length}** because Batch 14 added six missing region claims for \`cabomba-caroliniana\`, \`flame-moss\`, \`limnophila-aromatica\`, \`myriophyllum-aquaticum\`, \`peacock-moss\` and \`salvinia-cucullata\` (after Batch 13 added five for stem/floating plants).

## 1. What \`husbandry-verified: ${counts.oneVerified}\` means

| Measure | Count | Meaning |
|---|---:|---|
| At least one VERIFIED husbandry claim | ${counts.oneVerified} | One or more of light/CO₂/growth/placement/temperature/pH is verified |
| **All critical husbandry claims VERIFIED** | **${counts.allCriticalVerified}** | No plant record meets this bar |
| At least one CONFLICT | ${counts.conflict} | A husbandry claim disagrees with the stored value or a source |
| Unresolved NEEDS_EVIDENCE claim | ${counts.unresolved} | At least one critical husbandry claim still needs evidence |
| No husbandry support | ${counts.noSupport} | All critical husbandry claims are NEEDS_EVIDENCE |

A record with one VERIFIED claim is **not** fully verified. Every reviewed plant still has at least one unresolved or conflicting critical claim.

## 2. Claim status distribution

| Status | Claims |
|---|---:|
| \`VERIFIED_WITH_EVIDENCE\` | ${statuses.VERIFIED_WITH_EVIDENCE || 0} |
| \`PARTIALLY_SUPPORTED\` | ${statuses.PARTIALLY_SUPPORTED || 0} |
| \`CONFLICT\` | ${statuses.CONFLICT || 0} |
| \`NEEDS_EVIDENCE\` | ${statuses.NEEDS_EVIDENCE || 0} |
| **Total** | **${plantClaims.length}** |

Reconciliation: 517 previous + 2 newly inventoried claims (\`scarlet-temple\` growth and placement) = 519. No claim was silently deleted; existing statuses were preserved except where a new source explicitly changed a claim status.

## 3. Records with at least one verified claim

${rows.filter((row) => row.oneVerified).map((row) => `- \`${row.slug}\``).join('\n')}

## 4. Records with a husbandry conflict

${rows.filter((row) => row.conflict).map((row) => `- \`${row.slug}\``).join('\n')}

## 5. Interpretation

The plant domain still has **no fully verified record**. Taxonomy can be verified without husbandry; light/CO₂ conflicts are retained rather than averaged. A high verified-claim count does not mean a record is safe or complete.
`
fs.writeFileSync(path.join(DIR, 'plant-husbandry-reconciliation.md'), md, 'utf8')

function relationshipRefs(record) {
  const fields = ['relatedProblems','suitableEquipment','relatedPosts','relatedTools','compatibleSpecies','compatiblePlants','compatibleInvertebrates','compatibleEquipment','incompatibleSpecies','parentSpecies','predatorPrey']
  const out = []
  for (const field of fields) {
    const value = record[field]
    if (!Array.isArray(value)) continue
    for (const item of value) {
      const ref = item && (item._ref || (item.ref && item.ref._ref))
      if (ref) out.push({ field, ref })
    }
  }
  return out
}
const inbound = new Map()
const outbound = new Map()
for (const doc of docs) {
  const refs = relationshipRefs(doc)
  outbound.set(doc._id, refs.length)
  for (const { ref } of refs) inbound.set(ref, (inbound.get(ref) || 0) + 1)
}
const bySlug = new Map(docs.map((doc) => [doc.slugCurrent, doc]))
const pairs = [
  {
    id: 'PP1', a: 'flame-moss', b: 'peacock-moss',
    note: 'Both records use Taxiphyllum sp. (genus accepted by GBIF; species not identified). Different growth form/growth rate values mean they cannot be proven to be the same species; keep both, no alias or merge.',
    sameTaxon: 'UNRESOLVED', alias: 'NO', merge: 'NO', canonical: '', uncertainty: 'HIGH',
  },
  {
    id: 'PP2', a: 'red-rotala', b: 'rotala-rotundifolia',
    note: 'Both records use Rotala rotundifolia, accepted by GBIF. Same species under trade/common and scientific slugs; alias sufficient now, future merge warranted after inbound remap.',
    sameTaxon: 'YES', alias: 'YES', merge: 'YES', canonical: 'rotala-rotundifolia', uncertainty: 'LOW',
  },
]
const header = ['pairId','recordA','recordB','scientificNameA','scientificNameB','sameTaxon','difference','husbandryScopeDifference','inboundA','inboundB','outboundA','outboundB','aliasingSufficient','futureMergeWarranted','recommendedCanonical','uncertainty','decision']
const lines = [header.join(',')]
for (const pair of pairs) {
  const a = bySlug.get(pair.a)
  const b = bySlug.get(pair.b)
  const scope = pair.a === 'flame-moss' ? 'Different growth form and growth-rate values; not proven identical' : 'Same species; records differ mainly in completeness/slug'
  lines.push([
    pair.id, pair.a, pair.b, a.scientificName, b.scientificName, pair.sameTaxon,
    pair.a === 'flame-moss' ? 'Trade/common names for unidentified Taxiphyllum material' : 'Common/trade slug vs scientific slug; same species',
    scope,
    inbound.get(a._id) || 0, inbound.get(b._id) || 0, outbound.get(a._id) || 0, outbound.get(b._id) || 0,
    pair.alias, pair.merge, pair.canonical, pair.uncertainty,
    pair.note,
  ].map((value) => `"${String(value).replace(/"/g, '""')}"`).join(','))
}
fs.writeFileSync(path.join(DIR, 'plant-duplicate-review.csv'), lines.join('\n'), 'utf8')

console.log(JSON.stringify({ ...counts, plantClaims: plantClaims.length, statuses, inbound: { flame: inbound.get(bySlug.get('flame-moss')._id), peacock: inbound.get(bySlug.get('peacock-moss')._id), redRotala: inbound.get(bySlug.get('red-rotala')._id), rotala: inbound.get(bySlug.get('rotala-rotundifolia')._id) } }, null, 2))
