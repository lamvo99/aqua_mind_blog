const fs = require('node:fs')
const path = require('node:path')

const ROOT = path.resolve(__dirname, '..')
const DIR = path.join(ROOT, 'reports', 'SPEC28_DATABASE_TRANSFORMATION')
const readJson = (file) => JSON.parse(fs.readFileSync(path.join(DIR, file), 'utf8'))
const exportDoc = readJson('production-readonly-export.json')
const overlay = readJson('../../lib/content/spec28-overlay.json')
const evidence = readJson('evidence-register.json')
const docs = exportDoc.documents
const byKey = new Map(docs.map((doc) => [`${doc._type}:${doc.slugCurrent}`, doc]))
const overlayIndex = new Map(overlay.entries.map((entry) => [`${entry.type}:${entry.slug}`, entry]))

function csvCell(value) {
  const text = value === undefined || value === null ? '' : Array.isArray(value) ? value.join(';') : String(value)
  return `"${text.replace(/"/g, '""')}"`
}
function blocksText(blocks) {
  if (!Array.isArray(blocks)) return ''
  return blocks.map((b) => (b.children || []).map((c) => c.text || '').join('')).filter(Boolean).join(' ')
}
function parseCsv(text) {
  const rows = []
  let row = []
  let cur = ''
  let q = false
  for (let i = 0; i < text.length; i++) {
    const c = text[i]
    if (q) {
      if (c === '"') {
        if (text[i + 1] === '"') { cur += '"'; i++ } else q = false
      } else cur += c
    } else if (c === '"') q = true
    else if (c === ',') { row.push(cur); cur = '' }
    else if (c === '\n') {
      row.push(cur)
      if (row.some((cell) => cell.trim() !== '')) rows.push(row)
      row = []
      cur = ''
    } else if (c !== '\r') cur += c
  }
  if (cur || row.length) { row.push(cur); rows.push(row) }
  return rows
}

// ---------- Conflict resolution report ----------
const ichCanonical = byKey.get('problem:ich-white-spot-disease')
const ichLegacy = byKey.get('problem:white-spot-disease')
const inbound = []
for (const doc of docs) {
  if (!Array.isArray(doc.relatedProblems)) continue
  for (const item of doc.relatedProblems) {
    const ref = item && (item._ref || (item.ref && item.ref._ref))
    if (ref === ichLegacy._id || ref === ichCanonical._id) inbound.push({ source: `${doc._type}:${doc.slugCurrent}`, target: ref })
  }
}
const canonicalInbound = inbound.filter((edge) => edge.target === ichCanonical._id).length
const legacyInbound = inbound.filter((edge) => edge.target === ichLegacy._id).length
const conflictReport = `# SPEC28 Continuation — Ich Conflict Resolution

**Decision:** same condition, **keep both records**, designate \`ich-white-spot-disease\` as the canonical content record, keep \`white-spot-disease\` as the inbound-compatible legacy record, and **do not merge, redirect or delete** in this SPEC.

## 1. Record comparison

| Item | \`ich-white-spot-disease\` | \`white-spot-disease\` |
|---|---|---|
| Sanity \`_id\` | \`${ichCanonical._id}\` | \`${ichLegacy._id}\` |
| Title | ${ichCanonical.title} | ${ichLegacy.title} |
| Cause stated | *Ichthyophthirius multifiliis*; marine *Cryptocaryon* explicitly separated | *Ichthyophthirius multifiliis* |
| Category / water type | fish / both | fish / **missing** (corrected locally to freshwater) |
| Symptoms | 3 bullets, includes gill involvement and life-cycle multiplication | 3 bullets, includes sub-1 mm spots, flashing, appetite loss |
| Causes | Parasite, introduction without quarantine, stress/temperature swings | Parasite, introduction without quarantine, temperature stress |
| Diagnosis detail | Whole-tank treatment, freshwater vs marine distinction, water quality | Quarantine, temperature stability, full treatment duration |
| Treatment wording | "temperature increase and medication" — corrected locally | No drug named; warns not to stop early or mix treatments |
| Prevention | Quarantine/fallow and cleaning mentioned in causes/checks | Quarantine and stress reduction |
| Outbound links | none | 1 post, 1 tool |
| Inbound \`relatedProblems\` | **${canonicalInbound}** | **${legacyInbound}** |
| \`publishedAt\` | ${ichCanonical.publishedAt} | ${ichLegacy.publishedAt} |

Both records describe the same freshwater disease and name the same pathogen. They are not different conditions. The legacy record lacks a water type and the canonical record has the more complete freshwater/marine distinction.

## 2. Decision

- **Canonical content:** \`ich-white-spot-disease\`.
- **Retained:** \`white-spot-disease\` because **${legacyInbound} inbound organism→problem edges** point to it and there is no redirect/alias mechanism in the schema or routing layer.
- **No merge, no deletion, no relationship rewrite.** A merge would silently break ${legacyInbound} related-problem links or require a redirect plan that does not exist.
- **Local content changes:**
  - canonical excerpt rewritten as a **non-universal** statement: formalin/copper are veterinary-listed options, but copper is toxic to invertebrates and plants and disrupts biofilters, formalin requires vigorous aeration, repeated treatment/product guidance is required, and heat alone is not a substitute; no dose is given;
  - legacy record water type corrected to \`freshwater\`;
  - both records receive the same claim-level veterinary sources (S10 and S15) and \`IN_REVIEW\` status;
  - the \`treatment\` field remains empty and specialist-gated.
- **Residual work:** a canonical merge needs (a) an alias/redirect field or route, (b) a reviewed mapping of ${legacyInbound} inbound edges to the canonical id, and (c) an editorial decision on the public slug. None is fabricated here.

## 3. Relationship impact

| Direction | Count | Action |
|---|---:|---|
| Inbound to \`white-spot-disease\` | ${legacyInbound} | unchanged |
| Inbound to \`ich-white-spot-disease\` | ${canonicalInbound} | unchanged |
| Outbound from \`white-spot-disease\` | 2 (post, tool) | unchanged |
| Outbound from \`ich-white-spot-disease\` | 0 | unchanged |
| New edges proposed | 0 | — |

## 4. Evidence

Both records are linked to **S10 - Merck Veterinary Manual, Parasitic Diseases of Fish** and **S15 - Merck Veterinary Manual, Management of Aquarium Fish** (accessed 2026-11-02). S10 supports identity, transmission, clinical signs, mortality risk and the formalin/copper treatment class. S15 adds the system/livestock limits: copper is extremely toxic to invertebrates and plants and disrupts nitrifying biofilters; formalin treatment requires vigorous aeration. Neither source provides a universal home-aquarium dose; no dose or protocol is written, and treatment remains held for specialist/product guidance.

## 5. Coral duplicate pairs (documented, not merged)

| Pair | Shared scientific name | Finding | Decision |
|---|---|---|---|
| \`candy-cane-coral\` / \`caulastrea-furcata\` | Caulastrea furcata | Same species; WoRMS corrects the genus spelling to **Caulastraea furcata** | Keep both; accepted spelling added as alias; \`caulastrea-furcata\` recommended canonical, no merge/redirect |
| \`favia-favus\` / \`honeycomb-brain-coral\` | Favia favus | Same species; WoRMS treats it as **Dipsastraea favus** | Keep both; accepted name added as alias; \`favia-favus\` recommended canonical, no merge/redirect |
| \`cauliflower-coral\` / \`pocillopora\` | Pocillopora damicornis | Same species under common and scientific slugs | Keep both; taxonomy already verified in Batch 1; no merge |
| \`stylophora-pistillata\` / \`stylophora-pistillata-catspaw\` | Stylophora pistillata | Same species under two slugs | Keep both; no merge without inbound review |

No relationship was rewritten. Duplicate pairs remain a search/SEO and canonical-content decision for a later pass.

## 6. Dendrophyllia internal consistency

- Stored: \`light=None\`, \`photosynthetic=true\`, excerpt says “non-photosynthetic (NPS)”.
- Schema previously did **not** allow \`None\` in the coral light enum; the record was therefore both internally and schema-inconsistent.
- S17 supports the genus-level azooxanthellate statement. Local decision:
  - \`photosynthetic\` corrected to **false** (PARTIALLY_SUPPORTED, tertiary source);
  - \`light=None\` retained as an explicit **not-applicable/not-reported** value and **None** added to the local coral light enum;
  - no feeding schedule or light intensity invented or inferred from photosynthetic status;
  - conflict history retained in this report.
- If a primary species-level source later contradicts S17, reopen the flag rather than assuming all Dendrophyllia species are identical.

## 7. Conflict review (11 records)

| Record | Conflict type | Status |
|---|---|---|
| \`paracheirodon-innesi\` | Measurement basis (SL vs total length) + GH disagreement | OPEN — stored values retained |
| \`corydoras-aeneus\` | Taxonomy update (*Osteogaster aenea*) + temperature/GH disagreement | OPEN — stored name/value retained |
| \`poecilia-reticulata\` | Female size basis + pH/GH disagreement | OPEN — stored values retained |
| \`oscar\` | Tank-size qualification beyond schema | OPEN — 400 L held |
| \`koi\` | Adult-size source disagreement + pond-scale qualification | OPEN — 90 cm / 1,000 L held |
| \`euphyllia-divisa\` | Taxonomy update (*Fimbriaphyllia divisa*) | RESOLVED BY ALIAS |
| \`caulastrea-furcata\` | Genus spelling (*Caulastraea*) | RESOLVED BY ALIAS |
| \`candy-cane-coral\` | Same species/spelling as caulastrea | RESOLVED BY ALIAS + duplicate doc |
| \`favia-favus\` | Taxonomy update (*Dipsastraea favus*) | RESOLVED BY ALIAS |
| \`honeycomb-brain-coral\` | Same species as favia | RESOLVED BY ALIAS + duplicate doc |
| \`hammer-coral\` | Taxonomy update (*Fimbriaphyllia ancora*) | RESOLVED BY ALIAS |

Details: \`coral-conflict-review.csv\`. No conflict was closed by silently replacing a stored value.

## 8. Tests

- \`tests/spec28-continuation.test.ts\` asserts both records remain, the inbound counts are unchanged, the canonical record contains the freshwater/marine distinction, and both carry S10/S15 claim confidence.
- Full render and transformation suites remain green (see HANDOFF).
`
fs.writeFileSync(path.join(DIR, 'conflict-resolution-report.md'), conflictReport, 'utf8')

// ---------- Specialist review register ----------
const dispositions = parseCsv(fs.readFileSync(path.join(DIR, 'record-dispositions.csv'), 'utf8'))
const header = dispositions[0]
const primaryIndex = header.indexOf('primaryDisposition')
const specialistRows = dispositions.slice(1).filter((row) => row[primaryIndex] === 'NEEDS_SPECIALIST_REVIEW')
const clinicalTerms = /antibiotic|copper|formalin|praziquantel|metronidazole|medication|medicate|dosage|dose|treat with|treatment|bath|dip|inject/i
const tissueTerms = /cut|fragment|euthan/i
const specialistHeader = ['recordId', 'slug', 'title', 'category', 'riskTier', 'riskFlags', 'diagnosisStatus', 'symptomsStatus', 'causesStatus', 'severityDecision', 'timeSensitivityDecision', 'immediateActionDecision', 'treatmentDecision', 'recoveryDecision', 'monitoringDecision', 'preventionDecision', 'escalationDecision', 'overallDecision', 'notes']
const specialistLines = [specialistHeader.map(csvCell).join(',')]
for (const row of specialistRows) {
  const recordId = row[0]
  const doc = docs.find((item) => item._id === recordId)
  const text = JSON.stringify([doc.symptoms, doc.causes, doc.whatToCheck, doc.whatNotToDo, doc.excerpt])
  const clinical = text.match(clinicalTerms)
  const tissue = text.match(tissueTerms)
  const flags = [...new Set([...(clinical || []), ...(tissue || [])].map((value) => value.toLowerCase()))]
  const riskTier = clinical ? 'HIGH_CLINICAL' : tissue ? 'MEDIUM_TISSUE' : 'LOW_WORD_ONLY'
  const overall =
    riskTier === 'HIGH_CLINICAL'
      ? 'SPECIALIST_REQUIRED_TREATMENT_HELD'
      : riskTier === 'MEDIUM_TISSUE'
        ? 'SPECIALIST_REQUIRED_TISSUE_HELD'
        : 'KEEP_GENERAL_TEXT_NEEDS_EVIDENCE'
  specialistLines.push([
    recordId,
    doc.slugCurrent,
    doc.title || doc.name,
    doc.category,
    riskTier,
    flags,
    'UNVERIFIED',
    'PRESENT_UNVERIFIED',
    'PRESENT_UNVERIFIED',
    'HELD',
    'HELD',
    'NOT_WRITTEN',
    riskTier === 'LOW_WORD_ONLY' ? 'NO_CLINICAL_DRUG_CLAIM_IDENTIFIED' : 'HELD_SPECIALIST',
    'HELD',
    'HELD',
    'HELD',
    'HELD',
    overall,
    riskTier === 'HIGH_CLINICAL'
      ? 'Stored text mentions a drug/medication/treatment class but carries no source, dose, duration or specialist approval. Treatment text is preserved but marked specialist-gated; no new dose or instruction was written.'
      : riskTier === 'MEDIUM_TISSUE'
        ? 'Stored text mentions cutting/fragmentation. No procedure, instrument or recovery instruction is written; specialist review required before use.'
        : 'Stored text uses general "treatment" language without naming a drug or dose. Kept as general guidance; evidence still required before promotion.',
  ].map(csvCell).join(','))
}
// Ich records touched in this continuation.
for (const doc of [ichCanonical, ichLegacy]) {
  specialistLines.push([
    doc._id,
    doc.slugCurrent,
    doc.title,
    doc.category,
    'HIGH_CLINICAL',
    'medication,treatment',
    'VERIFIED_WITH_EVIDENCE',
    'VERIFIED_WITH_EVIDENCE',
    'VERIFIED_WITH_EVIDENCE',
    'NOT_ASSIGNED',
    'NOT_ASSIGNED',
    'PARTIALLY_SUPPORTED',
    'SUPPORTED_BY_S10_PRODUCT_GUIDANCE',
    'HELD',
    'HELD',
    'SUPPORTED_BY_S10',
    'HELD',
    'PARTIALLY_SUPPORTED_SPECIALIST_GATE',
    'S10 supports formalin/copper as the treatment class and repeated treatment. S15 adds that copper is toxic to invertebrates/plants and disrupts biofilters, and formalin requires vigorous aeration. No universal home-aquarium dose is given; product labelling, local regulation and aquatic-veterinary advice still govern use. Treatment remains specialist-gated.',
  ].map(csvCell).join(','))
}
fs.writeFileSync(path.join(DIR, 'specialist-review-register.csv'), specialistLines.join('\n'), 'utf8')

// ---------- Reef safety review ----------
const reefHeader = ['recordId', 'slug', 'name', 'coralType', 'aggression', 'reefCompatibility', 'meaningBefore', 'meaningAdded', 'provenance', 'status', 'safetyTowardFish', 'safetyTowardCorals', 'safetyTowardInvertebrates', 'overgrowthOrContactRisk', 'mechanismClaimed', 'storedAggressionBasis', 'universalSafetyImplied', 'note']
const reefLines = [reefHeader.map(csvCell).join(',')]
for (const doc of docs.filter((item) => item._type === 'coral')) {
  const entry = overlayIndex.get(`coral:${doc.slugCurrent}`)
  const added = Boolean(entry && entry.fields && entry.fields.reefSafetyMeaning && doc.slugCurrent !== 'xenia-spp')
  const hasMeaning = Boolean((entry && entry.fields && entry.fields.reefSafetyMeaning) || doc.reefSafetyMeaning)
  const derived = entry && entry.provenance === 'DERIVED_FROM_STORED_FIELDS'
  const contact = ['Aggressive', 'Semi-aggressive'].includes(doc.aggression)
  reefLines.push([
    doc._id,
    doc.slugCurrent,
    doc.name,
    doc.coralType,
    doc.aggression || 'MISSING',
    doc.reefCompatibility,
    doc.reefSafetyMeaning || 'MISSING',
    String(added || doc.slugCurrent === 'xenia-spp'),
    doc.slugCurrent === 'xenia-spp' ? 'SPEC24_EVIDENCE_LAYER' : derived ? 'DERIVED_FROM_STORED_FIELDS' : 'NONE',
    hasMeaning ? 'PARTIALLY_SUPPORTED' : 'NEEDS_EVIDENCE',
    'NOT_ESTABLISHED',
    contact ? 'SPACING_CAUTION_UNVERIFIED_MECHANISM' : 'NOT_ESTABLISHED',
    'NOT_ESTABLISHED',
    contact ? 'POSSIBLE_BUT_UNVERIFIED' : 'NOT_ASSESSED',
    'false',
    contact ? 'true' : 'false',
    'false',
    hasMeaning
      ? 'Meaning separates the legacy reef-aquarium suitability flag from livestock safety. Stored aggression is used only as a spacing signal; stinging, chemical competition and predation are explicitly not claimed.'
      : 'No stored aggression value or species-specific evidence; the UI keeps the existing “meaning not established” caveat. No blanket statement was added.',
  ].map(csvCell).join(','))
}
fs.writeFileSync(path.join(DIR, 'reef-safety-review.csv'), reefLines.join('\n'), 'utf8')

// ---------- Deep knowledge progress ----------
const deepHeader = ['recordId', 'type', 'slug', 'name', 'knowledgeBodyPresentInProduction', 'continuationAction', 'evidenceStatus', 'reason']
const deepLines = [deepHeader.map(csvCell).join(',')]
for (const doc of docs) {
  const present = doc.knowledgeBody && Object.keys(doc.knowledgeBody).length > 0
  let action = 'NOT_STARTED'
  let status = 'EVIDENCE_INSUFFICIENT'
  let reason = 'No claim-specific evidence batch has reached this record; writing would require generic filler.'
  if (doc.slugCurrent === 'paracheirodon-innesi') {
    action = 'ADDED_LOCAL_EVIDENCE_BACKED'
    status = 'PARTIALLY_SUPPORTED'
    reason = 'Two modules added from S11: size measurement basis and water-parameter disagreements.'
  } else if (['alternanthera-reineckii-mini', 'ludwigia-red', 'dwarf-baby-tears', 'java-fern', 'monte-carlo', 'rotala-rotundifolia', 'water-wisteria', 'dwarf-hairgrass', 'hornwort', 'scarlet-temple', 'anubias-nana-petite', 'bacopa-caroliniana', 'anacharis', 'dwarf-sagittaria', 'pygmy-chain-sword', 'cryptocoryne-wendtii', 'cryptocoryne-beckettii', 'cryptocoryne-balansae', 'bucephalandra', 'marsilea-hirsuta', 'vallisneria-spiralis', 'aegagropila-linnaei', 'taxiphyllum-barbieri', 'vesicularia-montagnei', 'amazon-sword', 'plant-bolbitis-heudelotii', 'plant-cryptocoryne-parva', 'rotala-indica', 'ludwigia-super-red', 'hydrocotyle-tripartita', 'lilaeopsis-brasiliensis', 'plant-thai-onion-plant', 'staurogyne-repens', 'ceratopteris-thalictroides', 'glossostigma-elatinoides', 'plant-pogostemon-helferi', 'taxiphyllum-alternans', 'vesicularia-ferriei', 'rotala-macrandra', 'blyxa-japonica', 'alternanthera-reineckii', 'ambulia', 'limnobium-laevigatum', 'ludwigia-repens', 'phyllanthus-fluitans', 'plant-rotala-wallichii', 'pogostemon-stellatus', 'rotala-sp-hra', 'cabomba-caroliniana', 'flame-moss', 'lemna-minor', 'limnophila-aromatica', 'ludwigia-arcuata', 'myriophyllum-aquaticum', 'peacock-moss', 'pistia-stratiotes', 'sagittaria-platyphylla', 'salvinia-cucullata', 'plant-java-fern-narrow-leaf', 'plant-java-fern-windelov'].includes(doc.slugCurrent) && doc._type === 'plant') {
    action = 'ADDED_LOCAL_EVIDENCE_BACKED'
    status = 'PARTIALLY_SUPPORTED'
    reason = 'Plant cultivation/taxonomy modules added from GBIF/Tropica; conflicting light/CO2 values remain held.'
  } else if (['neocaridina-davidi', 'caridina-multidentata', 'neritina-natalensis', 'vittina-natalensis', 'pomacea-bridgesii', 'melanoides-tuberculata', 'anentome-helena', 'lysmata-wurdemanni', 'entacmaea-quadricolor', 'hymenocera-picta', 'tridacna-maxima', 'fromia-starfish', 'holothuria', 'procambarus-clarkii-blue', 'perisesarma-bidens', 'tylomelania-spp', 'caridina-cantonensis', 'atya-gabonensis', 'planorbarius-corneus', 'lysmata-amboinensis', 'stenopus-hispidus', 'mithraculus-sculptus', 'mespilia-globulus', 'sabellastarte-magnifica', 'caridina-babaulti', 'palaemon-paludosus', 'limnopilos-naiyanetri', 'nassarius-spp', 'trochus-snail', 'lysmata-debelius', 'chocolate-chip-starfish', 'pencil-urchin', 'caridina-dennerli', 'atyopsis-moluccensis', 'geosesarma-dennerle', 'astraea-snail', 'cerith-snail', 'paguristes-cadenati', 'phymanthus-crucifer', 'brittle-star', 'caridina-cantonensis-blue-bolt', 'caridina-cantonensis-king-kong', 'caridina-cantonensis-taiwan-bee', 'neocaridina-blue-diamond', 'neocaridina-davidi-cherry', 'neocaridina-golden-back-yellow', 'caridina-dennerli-red-cherry', 'caridina-omnipos-sulawesi-cardinal-shrimp', 'astropecten-polyacanthus', 'caridina-blue-tiger', 'caridina-snowball', 'magnificent-anemone', 'pom-pom-crab', 'sebae-anemone', 'sexy-anemone-shrimp', 'turbo-spp'].includes(doc.slugCurrent) && doc._type === 'invertebrate') {
    action = 'ADDED_LOCAL_EVIDENCE_BACKED'
    status = 'PARTIALLY_SUPPORTED'
    reason = 'Invertebrate taxonomy/trade-name and husbandry modules added from GBIF/Wikipedia/Aquarium Co-Op/LiveAquaria; source disagreements remain held.'
  } else if (['euphyllia-divisa', 'caulastrea-furcata', 'favia-favus', 'hammer-coral', 'dendrophyllia-spp', 'plerogyra-sinuosa', 'acan-lord'].includes(doc.slugCurrent)) {
    action = 'ADDED_LOCAL_EVIDENCE_BACKED'
    status = 'PARTIALLY_SUPPORTED'
    reason = doc.slugCurrent === 'dendrophyllia-spp'
      ? 'Taxonomy/azooxanthellate and nutrition-limit modules added from S16/S17; no feeding schedule claimed.'
      : doc.slugCurrent === 'plerogyra-sinuosa'
        ? 'Natural-habitat module added from S18; explicitly not an aquarium care target.'
        : doc.slugCurrent === 'acan-lord'
          ? 'Taxonomy module added from S16 (Micromussa lordhowensis); no care value claimed.'
          : 'Taxonomy/duplicate-scope module added from S16; no husbandry value claimed.'
  } else if (present) {
    action = 'EXISTING_NOT_REVERIFIED'
    status = 'NEEDS_EVIDENCE'
    reason = 'Existing production Deep Knowledge content was not re-verified in this continuation.'
  }
  deepLines.push([doc._id, doc._type, doc.slugCurrent, doc.name || doc.title, String(Boolean(present)), action, status, reason].map(csvCell).join(','))
}
fs.writeFileSync(path.join(DIR, 'deep-knowledge-progress.csv'), deepLines.join('\n'), 'utf8')

// ---------- Schema gap decisions ----------
const schemaDecisions = `# SPEC28 Continuation — Schema Gap Decisions

**Production schema deployment:** prohibited and not performed.
**Local schema changes:** none in this continuation. One query cleanup (G3) was implemented; four proposals remain held.

| ID | Gap | Decision | Why |
|---|---|---|---|
| G1 | Species \`tankSizeContext\` | **HOLD** | Adding a field without an approved qualification value would not unblock the Oscar/Koi numeric hold. The SPEC27 holds remain in force. |
| G2 | Species \`sizeBasis\` | **HOLD** | The Koi 90 cm vs 80 cm / 24–30 in conflict is unresolved; a basis field without a resolved value adds no safety. |
| G3 | Problem legacy \`name\` | **IMPLEMENTED LOCALLY** | \`getProblemsList\` now orders by \`coalesce(name, title)\`, so the 29 records without \`name\` sort predictably. No schema field added; \`title\` remains canonical. |
| G4 | Equipment \`categoryDetail\` | **HOLD** | 17 \`Other\` records need an editorial category decision; inventing a detail list now would create a second taxonomy without data. |
| G5 | Coral/plant gradient values | **HOLD** | Mapping \`Low-Moderate\`/\`Moderate-High\` to one enum value would silently discard the range. A level+note model needs design and UI work. |
| G5a | Coral \`light=None\` for NPS corals | **IMPLEMENTED LOCALLY** | The coral light enum now permits \`None\` as an explicit not-applicable/not-reported value. It is not a measured light intensity and does not infer a requirement from photosynthetic status. Existing gradient values remain untouched and G5 stays held. |
| G6 | In-record claim evidence for species/plant/equipment | **HOLD** | Those schemas do not expose \`careConfidence\`/\`evidenceSources\`. Claim evidence is stored in \`evidence-register.json\`; adding fields would be a larger schema/UI change. |
| G7 | Evidence source type \`ENCYCLOPEDIA\` | **IMPLEMENTED LOCALLY** | A tertiary encyclopedic source was used for one genus-level zooxanthellae fact. Adding an explicit source type prevents mislabelling it as a specialist/hobbyist source; the claim remains \`PARTIALLY_SUPPORTED\`, not verified. |
| G8 | Coral light status model | **HOLD** | \`None\` currently conflates not applicable with unknown/not reported. A typed \`lightStatus\` (NOT_APPLICABLE / UNKNOWN / NOT_REPORTED / REQUIRED) is proposed but not implemented; no new enum was added in Batch 5. |

## G3 implementation detail

- File: \`lib/database.ts\`.
- Change: problem list ordering from \`order(name asc)\` to \`order(coalesce(name, title) asc)\`.
- Effect: the 29 problems without \`name\` no longer depend on a legacy field for ordering; no document or schema was changed.
- Test: full suite and the SPEC28 continuation test; no production interaction.

## G5a implementation detail

- Files: \`sanity/schemaTypes/coral.ts\` (light enum adds \`None\`), \`lib/care-evidence.ts\` + \`sanity/schemaTypes/careEvidence.ts\` (source type \`ENCYCLOPEDIA\`).
- No document was rewritten by the schema change; \`dendrophyllia-spp\` already stored \`light=None\`.
- \`photosynthetic\` was corrected to \`false\` only for the genus-level record, supported by S17 and the record’s own excerpt; it remains \`PARTIALLY_SUPPORTED\`, not \`VERIFIED\`.
- No production schema deploy occurred.

## Re-open conditions

- G1/G2 reopen when the qualification/basis wording is approved and a migration can carry it with the number.
- G4 reopens with an approved equipment taxonomy and a mapping table for the 17 \`Other\` records.
- G5 reopens with a level+note data model and a lossless mapping review.
- G6 reopens when the UI can render per-claim evidence for those domains.
`
fs.writeFileSync(path.join(DIR, 'schema-gap-decisions.md'), schemaDecisions, 'utf8')

// ---------- Batch progress ----------
const counters = readJson('spec28-continuation-counters.json')
const batchProgress = {
  spec: 'SPEC28',
  continuation: true,
  generatedAt: new Date().toISOString(),
  productionWrites: false,
  status: 'PARTIALLY_COMPLETE_WITH_PROGRESS_SAVED',
  inventory: { total: 473, processed: 473, remaining: 0 },
  batches: [
    { id: 'C', name: 'Ich conflict resolution', processed: 2, status: 'COMPLETE', decision: 'SAME_CONDITION_KEEP_BOTH_CANONICAL_ICH', remaining: 0 },
    { id: 'B', name: 'Specialist safety review', processed: 15, status: 'COMPLETE', decision: 'TREATMENT_HELD_SPECIALIST', remaining: 0 },
    { id: 'R', name: 'Coral reef-safety review', processed: 48, status: 'COMPLETE', decision: '21_CAUTIOUS_MEANINGS_27_NO_BASIS', remaining: 0 },
    { id: 'A1', name: 'Species evidence batch 1', processed: 3, status: 'COMPLETE_WITH_BLOCKERS', decision: 'CLAIM_LEVEL_SOURCES_ADDED', remaining: 215 },
    { id: 'A2', name: 'Plant evidence batch 1', processed: 1, status: 'COMPLETE_WITH_BLOCKERS', decision: 'ORIGIN_CORRECTED_EXCERPT_IMPROVED', remaining: 61 },
    { id: 'A2b', name: 'Plant evidence batch 2', processed: 6, status: 'COMPLETE_WITH_BLOCKERS', decision: 'TAXONOMY_AND_CULTIVATION_CLAIMS_LIGHT_CO2_CONFLICTS_HELD', remaining: 55 },
    { id: 'A2c', name: 'Plant evidence batch 3', processed: 5, status: 'COMPLETE_WITH_BLOCKERS', decision: 'EMERSED_SUBMERGED_AND_CULTIVAR_SCOPE_CONFLICTS_HELD', remaining: 50 },
    { id: 'A2d', name: 'Plant evidence batch 4', processed: 5, status: 'COMPLETE_WITH_BLOCKERS', decision: 'COMMON_SPECIES_AND_MELT_CONTEXT_CONFLICTS_HELD', remaining: 45 },
    { id: 'A2e', name: 'Plant evidence batch 5', processed: 5, status: 'COMPLETE_WITH_BLOCKERS', decision: 'CRYPT_BUCE_MARSILEA_VALLISNERIA_SCOPE_CONFLICTS_HELD', remaining: 40 },
    { id: 'A2f', name: 'Plant evidence batch 6', processed: 6, status: 'COMPLETE_WITH_BLOCKERS', decision: 'MOSS_ALGAE_SWORD_FERN_PARVA_SCOPE_CONFLICTS_HELD', remaining: 34 },
    { id: 'A2g', name: 'Plant taxonomy adjudication and batch 7', processed: 6, status: 'COMPLETE_WITH_BLOCKERS', decision: 'SYNONYM_VS_SCOPE_ADJUDICATED_REGION_SCOPE_DOWNGRADED', remaining: 28 },
    { id: 'A2h', name: 'Plant evidence batch 8', processed: 7, status: 'COMPLETE_WITH_BLOCKERS', decision: 'FERN_CARPET_MOSS_AND_DEMANDING_STEM_CONFLICTS_HELD', remaining: 21 },
    { id: 'A2i', name: 'Plant evidence batch 9', processed: 8, status: 'COMPLETE_WITH_BLOCKERS', decision: 'STEM_FLOATING_AND_CULTIVAR_SCOPE_CONFLICTS_HELD', remaining: 13 },
    { id: 'A2j', name: 'Plant domain completion batch', processed: 12, status: 'COMPLETE_WITH_BLOCKERS', decision: 'ALL_PLANTS_REVIEWED_EVIDENCE_GAPS_RETAINED', remaining: 1 },
    { id: 'A3', name: 'Coral evidence batch 1', processed: 8, status: 'COMPLETE_WITH_BLOCKERS', decision: 'TAXONOMY_VERIFIED_HUSBANDRY_HELD', remaining: 40 },
    { id: 'A3b', name: 'Coral evidence batch 2', processed: 8, status: 'COMPLETE_WITH_BLOCKERS', decision: 'TAXONOMY_REVISIONS_AND_DUPLICATE_PAIRS_DOCUMENTED', remaining: 32 },
    { id: 'A3c', name: 'Coral evidence batch 3', processed: 8, status: 'COMPLETE_WITH_BLOCKERS', decision: 'TAXONOMY_AND_NATURAL_HABITAT_ONLY', remaining: 24 },
    { id: 'A3d', name: 'Coral evidence batch 4', processed: 8, status: 'COMPLETE_WITH_BLOCKERS', decision: 'FINAL_TAXONOMY_BATCH_REMAINING_CORALS_NOT_REVIEWED', remaining: 16 },
    { id: 'A4', name: 'Invertebrate evidence batch 6', processed: 48, status: 'COMPLETE_WITH_BLOCKERS', decision: 'COLOUR_FORM_SCOPE_AND_UNRESOLVED_OMNIPOS_CONFLICTS_HELD', remaining: 8 },
    { id: 'A4b', name: 'Invertebrate evidence batch 7 (domain closure)', processed: 56, status: 'COMPLETE_WITH_BLOCKERS', decision: 'ALL_INVERTEBRATES_REVIEWED_TAXONOMY_AND_HUSBANDRY_GAPS_HELD', remaining: 0 },
    { id: 'A5', name: 'Equipment evidence batch', processed: 0, status: 'PENDING', decision: 'NO_MODEL_LEVEL_SOURCE_AVAILABLE', remaining: 46 },
    { id: 'A6', name: 'Problem evidence batch', processed: 2, status: 'COMPLETE_WITH_BLOCKERS', decision: 'ICH_SOURCE_S10', remaining: 41 },
    { id: 'D', name: 'Deep Knowledge', processed: 124, status: 'IN_PROGRESS', decision: 'CORALS_PLUS_SIXTY_PLANT_PLUS_FIFTY_SIX_INVERTEBRATE_MODULES', remaining: 349 },
    { id: 'S', name: 'Schema decisions', processed: 6, status: 'COMPLETE', decision: 'G3_IMPLEMENTED_OTHERS_HELD', remaining: 0 },
  ],
  overlay: { entries: overlay.entries.length, productionWrites: 0 },
  claims: counters.claimStatusCounts,
  evidenceDispositions: counters.evidenceDispositionCounts,
  nextBatches: [
    'Species evidence: next 10 high-demand beginner species, claim by claim.',
    'Problem evidence: diagnose/differential claims for the 15 specialist records, with veterinary sources.',
    'Plant evidence: next 5 low-tech plants with Tropica/2HR sources.',
    'Invertebrate evidence: all 56 records reviewed; unresolved claims and duplicate groups remain for later reconciliation.',
    'Deep Knowledge: expand only records with verified claim sets.',
  ],
}
fs.writeFileSync(path.join(DIR, 'batch-progress.json'), JSON.stringify(batchProgress, null, 2), 'utf8')

console.log(JSON.stringify({
  conflictReport: 'written',
  specialistRows: specialistLines.length - 1,
  reefRows: reefLines.length - 1,
  deepRows: deepLines.length - 1,
  inboundLegacy: legacyInbound,
  inboundCanonical: canonicalInbound,
  claimStatusCounts: counters.claimStatusCounts,
}, null, 2))
