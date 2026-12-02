const fs = require('node:fs')
const path = require('node:path')

const ROOT = path.resolve(__dirname, '..')
const DIR = path.join(ROOT, 'reports', 'SPEC28_DATABASE_TRANSFORMATION')
const readJson = (file) => JSON.parse(fs.readFileSync(path.join(DIR, file), 'utf8'))
const exportDoc = readJson('production-readonly-export.json')
const manifest = readJson('export-manifest.json')
const overlay = readJson('../../lib/content/spec28-overlay.json')
const sourceFile = JSON.parse(fs.readFileSync(path.join(ROOT, 'lib', 'content', 'spec28-evidence-sources.json'), 'utf8'))
const docs = exportDoc.documents
const TYPES = ['species', 'plant', 'coral', 'invertebrate', 'equipment', 'problem']
const byType = Object.fromEntries(TYPES.map((t) => [t, docs.filter((d) => d._type === t)]))
const overlayIndex = new Map(overlay.entries.map((entry) => [`${entry.type}:${entry.slug}`, entry]))
const docByKey = new Map(docs.map((doc) => [`${doc._type}:${doc.slugCurrent}`, doc]))

function csvCell(value) {
  const text = value === undefined || value === null ? '' : Array.isArray(value) ? value.join(';') : String(value)
  return `"${text.replace(/"/g, '""')}"`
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
function blocksText(blocks) {
  if (!Array.isArray(blocks)) return ''
  return blocks.map((b) => (b.children || []).map((c) => c.text || '').join('')).filter(Boolean).join(' ')
}

const CLAIM_DEFS = {
  species: [
    ['identity', (r) => `${r.name || r.title} (${r.scientificName || 'no scientific name'})`],
    ['sizeCm', (r) => (r.sizeCm == null ? null : `${r.sizeCm} cm`)],
    ['tankSizeMinL', (r) => (r.tankSizeMinL == null ? null : `${r.tankSizeMinL} L minimum`)],
    ['temperature', (r) => (r.tempMinC == null && r.tempMaxC == null ? null : `${r.tempMinC ?? '?'}–${r.tempMaxC ?? '?'} °C`)],
    ['ph', (r) => (r.phMin == null && r.phMax == null ? null : `pH ${r.phMin ?? '?'}–${r.phMax ?? '?'}`)],
    ['hardness', (r) => (r.ghMin == null && r.ghMax == null ? null : `GH ${r.ghMin ?? '?'}–${r.ghMax ?? '?'}`)],
    ['groupSize', (r) => (r.groupSize && (r.groupSize.min != null || r.groupSize.max != null) ? `${r.groupSize.min ?? '?'}–${r.groupSize.max ?? '?'} individuals` : null)],
    ['diet', (r) => r.diet || null],
    ['temperament', (r) => r.temperament || null],
    ['difficulty', (r) => r.difficulty || null],
    ['waterType', (r) => r.waterType || null],
  ],
  plant: [
    ['identity', (r) => `${r.name || r.title} (${r.scientificName || 'no scientific name'})`],
    ['light', (r) => r.light || null],
    ['co2', (r) => r.co2 || null],
    ['growth', (r) => r.growth || null],
    ['placement', (r) => r.placement || null],
    ['temperature', (r) => (r.tempMinC == null && r.tempMaxC == null ? null : `${r.tempMinC ?? '?'}–${r.tempMaxC ?? '?'} °C`)],
    ['ph', (r) => (r.phMin == null && r.phMax == null ? null : `pH ${r.phMin ?? '?'}–${r.phMax ?? '?'}`)],
    ['difficulty', (r) => r.difficulty || null],
    ['region', (r) => r.region || null],
  ],
  coral: [
    ['identity', (r) => `${r.name || r.title} (${r.scientificName || 'no scientific name'})`],
    ['coralType', (r) => r.coralType || null],
    ['light', (r) => r.light || null],
    ['flow', (r) => r.flow || null],
    ['placement', (r) => r.placement || null],
    ['temperature', (r) => (r.tempMinC == null && r.tempMaxC == null ? null : `${r.tempMinC ?? '?'}–${r.tempMaxC ?? '?'} °C`)],
    ['aggression', (r) => r.aggression || null],
    ['reefSafety', (r) => (r.reefCompatibility == null ? null : `reefCompatibility=${r.reefCompatibility}`)],
    ['photosynthetic', (r) => (r.photosynthetic == null ? null : String(r.photosynthetic))],
    ['naturalHabitat', (r) => (r.slugCurrent === 'plerogyra-sinuosa' ? 'Reef-associated, 0–40 m, protected turbid reef environments (Indo-Pacific)' : null)],
    ['difficulty', (r) => r.difficulty || null],
  ],
  invertebrate: [
    ['identity', (r) => `${r.name || r.title} (${r.scientificName || 'no scientific name'})`],
    ['group', (r) => r.group || null],
    ['waterType', (r) => r.waterType || null],
    ['sizeCm', (r) => (r.sizeCm == null ? null : `${r.sizeCm} cm`)],
    ['temperature', (r) => (r.tempMinC == null && r.tempMaxC == null ? null : `${r.tempMinC ?? '?'}–${r.tempMaxC ?? '?'} °C`)],
    ['ph', (r) => (r.phMin == null && r.phMax == null ? null : `pH ${r.phMin ?? '?'}–${r.phMax ?? '?'}`)],
    ['diet', (r) => r.diet || null],
    ['temperament', (r) => r.temperament || null],
    ['difficulty', (r) => r.difficulty || null],
  ],
  equipment: [
    ['identity', (r) => r.name || r.title],
    ['category', (r) => r.category || null],
    ['description', (r) => r.excerpt || null],
    ['flowRateLh', (r) => (r.flowRateLh == null ? null : `${r.flowRateLh} L/h`)],
    ['powerW', (r) => (r.powerW == null ? null : `${r.powerW} W`)],
    ['tankSize', (r) => (r.tankSizeMinL == null && r.tankSizeMaxL == null ? null : `${r.tankSizeMinL ?? '?'}–${r.tankSizeMaxL ?? '?'} L`)],
  ],
  problem: [
    ['identity', (r) => r.title || r.name],
    ['category', (r) => r.category || null],
    ['waterType', (r) => r.waterType || null],
    ['symptoms', (r) => blocksText(r.symptoms) || null],
    ['causes', (r) => blocksText(r.causes) || null],
    ['whatToCheck', (r) => blocksText(r.whatToCheck) || null],
    ['whatNotToDo', (r) => blocksText(r.whatNotToDo) || null],
  ],
}

function coralCareNeeds(note = 'No claim-specific aquarium source acquired in this batch.') {
  return {
    coralType: { status: 'NEEDS_EVIDENCE', sources: [], note: 'WoRMS supports the order/family but not the hobby SPS/LPS/Soft label.' },
    light: { status: 'NEEDS_EVIDENCE', sources: [], note },
    flow: { status: 'NEEDS_EVIDENCE', sources: [], note },
    placement: { status: 'NEEDS_EVIDENCE', sources: [], note },
    temperature: { status: 'NEEDS_EVIDENCE', sources: [], note },
    aggression: { status: 'NEEDS_EVIDENCE', sources: [], note: 'Stored aggression classification is not mechanism evidence.' },
    photosynthetic: { status: 'NEEDS_EVIDENCE', sources: [], note },
    difficulty: { status: 'NEEDS_EVIDENCE', sources: [], note },
    reefSafety: { status: 'PARTIALLY_SUPPORTED', sources: [], note: 'Only the legacy boolean semantics and stored aggression spacing caution are recorded.' },
  }
}

const OVERRIDES = {
  'species:paracheirodon-innesi': {
    identity: { status: 'PARTIALLY_SUPPORTED', sources: ['S11'], note: 'FishBase accepts Paracheirodon innesi; the common name and scientific name are consistent.' },
    sizeCm: { status: 'CONFLICT', sources: ['S11'], note: 'FishBase lists 2.5 cm SL (standard length) while the record stores 3.5 cm. SL excludes the caudal fin and hobby figures are often total length, so the values are not interchangeable. Stored value retained.' },
    temperature: { status: 'PARTIALLY_SUPPORTED', sources: ['S11'], note: 'FishBase gives 20–26 °C; the stored 22–26 °C is a narrower subset.' },
    ph: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S11'], note: 'FishBase gives pH 5.0–7.0, matching the stored 5–7.' },
    hardness: { status: 'CONFLICT', sources: ['S11'], note: 'FishBase gives dH 1–2; the stored GH 1–10 is much wider and has no supporting source. Stored value retained pending a specific source.' },
    tankSizeMinL: { status: 'NEEDS_EVIDENCE', sources: ['S11'], note: 'FishBase gives a 60 cm minimum aquarium length, not a volume; it cannot validate the stored 40 L.' },
    diet: { status: 'PARTIALLY_SUPPORTED', sources: ['S11'], note: 'FishBase describes worms, small insects, crustaceans and plant matter, consistent with the stored omnivore label at a general level.' },
    temperament: { status: 'NEEDS_EVIDENCE', sources: [], note: 'No source acquired for the peaceful label.' },
    difficulty: { status: 'NEEDS_EVIDENCE', sources: [], note: 'No source acquired for the beginner label; hardiness is not established by FishBase.' },
  },
  'species:corydoras-aeneus': {
    identity: { status: 'CONFLICT', sources: ['S12'], note: 'FishBase currently indexes the species as Osteogaster aenea; the stored name Corydoras aeneus is an older synonym. The stored name is retained pending a taxonomy/SEO decision.' },
    sizeCm: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S12'], note: 'FishBase max length 7.5 cm SL matches the stored 7.5 cm; note the SL basis.' },
    temperature: { status: 'CONFLICT', sources: ['S12'], note: 'FishBase gives 25–28 °C; the stored 21–27 °C extends below the source range. Stored value retained pending a source for cooler acclimation.' },
    ph: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S12'], note: 'FishBase gives pH 6.0–8.0, matching the stored 6–8.' },
    hardness: { status: 'CONFLICT', sources: ['S12'], note: 'FishBase gives dH 5–19; the stored GH 2–15 differs at both ends. Stored value retained.' },
    groupSize: { status: 'PARTIALLY_SUPPORTED', sources: ['S12'], note: 'FishBase recommends groups of 5 or more; the stored group-size value should be checked against that.' },
  },
  'species:poecilia-reticulata': {
    identity: { status: 'PARTIALLY_SUPPORTED', sources: ['S13'], note: 'FishBase accepts Poecilia reticulata; domestic strains vary.' },
    sizeCm: { status: 'PARTIALLY_SUPPORTED', sources: ['S13'], note: 'FishBase gives 5 cm SL male and 6 cm SL female; the stored 5 cm does not cover the female maximum.' },
    temperature: { status: 'PARTIALLY_SUPPORTED', sources: ['S13'], note: 'FishBase gives 18–28 °C; the stored 22–28 °C is a narrower subset.' },
    ph: { status: 'CONFLICT', sources: ['S13'], note: 'FishBase gives pH 7.0–8.0; the stored 6.8–7.8 extends below the source range. Stored value retained.' },
    hardness: { status: 'CONFLICT', sources: ['S13'], note: 'FishBase gives dH 9–19; the stored GH 8–25 is wider at both ends. Stored value retained.' },
    diet: { status: 'PARTIALLY_SUPPORTED', sources: ['S13'], note: 'FishBase describes zooplankton, small insects and detritus, consistent with an omnivore label.' },
  },
  'plant:anubias-barteri': {
    identity: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S14'], note: 'Tropica documents Anubias barteri var. barteri.' },
    region: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S14'], note: 'Tropica states West Africa; the stored Southeast Asia value was corrected in the local overlay.', proposedChange: 'Applied locally: region changed from Southeast Asia to West Africa; excerpt replaced with source-supported planting/growth wording.' },
    growth: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S14'], note: 'Tropica lists slow growth, matching the stored value.' },
    light: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S14'], note: 'Tropica lists low light demand, matching the stored value.' },
    co2: { status: 'PARTIALLY_SUPPORTED', sources: ['S14'], note: 'Tropica lists low CO2 demand; the stored "None" is about not injecting CO2, which is a different question. No value change.' },
    placement: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S14'], note: 'Tropica says the rhizome must not be buried; epiphyte placement is consistent.' },
  },
  'coral:xenia-spp': {
    identity: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S1', 'S2'], note: 'Genus-level Xenia accepted; species-level laboratory findings are not generalised.' },
    temperature: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S4', 'S6'], note: '24–27 °C hobby target; the 26–32 °C laboratory tolerance is kept separate.' },
    ph: { status: 'PARTIALLY_SUPPORTED', sources: ['S4', 'S5', 'S6'], note: 'Sources disagree (>8.3 vs 8.1–8.4); ranges are preserved separately.' },
    reefSafety: { status: 'NEEDS_EVIDENCE', sources: ['S2', 'S4', 'S6'], note: 'No universal reef-safe meaning; the legacy boolean remains an unverified suitability flag.' },
    aggression: { status: 'NEEDS_EVIDENCE', sources: [], note: 'No source acquired for the stored aggression value.' },
  },
  'coral:staghorn-acropora': {
    identity: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S16'], note: 'WoRMS accepts Acropora millepora (AphiaID 207023), family Acroporidae.' },
    coralType: { status: 'NEEDS_EVIDENCE', sources: [], note: 'WoRMS supports Scleractinia/Acroporidae but not the hobby SPS label.' },
    light: { status: 'NEEDS_EVIDENCE', sources: [], note: 'WoRMS is a taxonomic source only; it does not establish an aquarium light requirement.' },
    flow: { status: 'NEEDS_EVIDENCE', sources: [], note: 'No source acquired for aquarium flow.' },
    placement: { status: 'NEEDS_EVIDENCE', sources: [], note: 'No source acquired for aquarium placement.' },
    temperature: { status: 'NEEDS_EVIDENCE', sources: [], note: 'No species-specific aquarium temperature source acquired.' },
    aggression: { status: 'NEEDS_EVIDENCE', sources: [], note: 'No source acquired for aggression; stored classification is not mechanism evidence.' },
    photosynthetic: { status: 'NEEDS_EVIDENCE', sources: [], note: 'No source acquired in this batch.' },
    difficulty: { status: 'NEEDS_EVIDENCE', sources: [], note: 'No source acquired for the difficulty label.' },
    reefSafety: { status: 'PARTIALLY_SUPPORTED', sources: [], note: 'Only the legacy boolean semantics and stored aggression spacing caution are recorded; no livestock-safety claim is verified.' },
  },
  'coral:coral-table-acropora': {
    identity: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S16'], note: 'WoRMS accepts Acropora hyacinthus (AphiaID 207044), family Acroporidae.' },
    coralType: { status: 'NEEDS_EVIDENCE', sources: [], note: 'WoRMS supports Scleractinia/Acroporidae but not the hobby SPS label.' },
    light: { status: 'NEEDS_EVIDENCE', sources: [], note: 'Taxonomic source only; no aquarium light claim verified.' },
    flow: { status: 'NEEDS_EVIDENCE', sources: [], note: 'No source acquired for aquarium flow.' },
    placement: { status: 'NEEDS_EVIDENCE', sources: [], note: 'No source acquired for aquarium placement.' },
    temperature: { status: 'NEEDS_EVIDENCE', sources: [], note: 'No species-specific aquarium temperature source acquired.' },
    aggression: { status: 'NEEDS_EVIDENCE', sources: [], note: 'No source acquired for aggression.' },
    photosynthetic: { status: 'NEEDS_EVIDENCE', sources: [], note: 'No source acquired in this batch.' },
    difficulty: { status: 'NEEDS_EVIDENCE', sources: [], note: 'No source acquired for the difficulty label.' },
    reefSafety: { status: 'PARTIALLY_SUPPORTED', sources: [], note: 'Only the legacy boolean semantics and stored aggression spacing caution are recorded.' },
  },
  'coral:galaxea': {
    identity: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S16'], note: 'WoRMS accepts Galaxea fascicularis (AphiaID 207366), family Euphylliidae.' },
    coralType: { status: 'NEEDS_EVIDENCE', sources: [], note: 'WoRMS supports Scleractinia but not the hobby LPS label.' },
    light: { status: 'NEEDS_EVIDENCE', sources: [], note: 'No aquarium light source acquired.' },
    flow: { status: 'NEEDS_EVIDENCE', sources: [], note: 'No aquarium flow source acquired.' },
    placement: { status: 'NEEDS_EVIDENCE', sources: [], note: 'No aquarium placement source acquired.' },
    temperature: { status: 'NEEDS_EVIDENCE', sources: [], note: 'No species-specific aquarium temperature source acquired.' },
    aggression: { status: 'NEEDS_EVIDENCE', sources: [], note: 'Stored Aggressive classification is not mechanism evidence; no source acquired.' },
    photosynthetic: { status: 'NEEDS_EVIDENCE', sources: [], note: 'No source acquired in this batch.' },
    difficulty: { status: 'NEEDS_EVIDENCE', sources: [], note: 'No source acquired for the difficulty label.' },
    reefSafety: { status: 'PARTIALLY_SUPPORTED', sources: [], note: 'Only the legacy boolean semantics and stored aggression spacing caution are recorded.' },
  },
  'coral:pocillopora': {
    identity: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S16'], note: 'WoRMS accepts Pocillopora damicornis (AphiaID 206953), family Pocilloporidae.' },
    coralType: { status: 'NEEDS_EVIDENCE', sources: [], note: 'WoRMS supports Scleractinia but not the hobby SPS label.' },
    light: { status: 'NEEDS_EVIDENCE', sources: [], note: 'No aquarium light source acquired.' },
    aggression: { status: 'NEEDS_EVIDENCE', sources: [], note: 'Record has no aggression value.' },
    photosynthetic: { status: 'NEEDS_EVIDENCE', sources: [], note: 'No source acquired in this batch.' },
    difficulty: { status: 'NEEDS_EVIDENCE', sources: [], note: 'No source acquired for the difficulty label.' },
    reefSafety: { status: 'NEEDS_EVIDENCE', sources: [], note: 'No stored aggression and no reef-safety source.' },
  },
  'coral:euphyllia-divisa': {
    identity: { status: 'CONFLICT', sources: ['S16'], note: 'WoRMS treats Euphyllia divisa as a superseded combination of Fimbriaphyllia divisa (AphiaID 1048074). The trade name is retained; the accepted name is added as an alias.', proposedChange: 'Applied locally: accepted name added to aliases; scientificName retained; taxonomy Deep Knowledge note added.' },
    coralType: { status: 'NEEDS_EVIDENCE', sources: [], note: 'WoRMS supports Scleractinia but not the hobby LPS label.' },
    light: { status: 'NEEDS_EVIDENCE', sources: [], note: 'Taxonomic source only; no aquarium light claim verified.' },
    flow: { status: 'NEEDS_EVIDENCE', sources: [], note: 'No aquarium flow source acquired.' },
    placement: { status: 'NEEDS_EVIDENCE', sources: [], note: 'No aquarium placement source acquired.' },
    temperature: { status: 'NEEDS_EVIDENCE', sources: [], note: 'No species-specific aquarium temperature source acquired.' },
    aggression: { status: 'NEEDS_EVIDENCE', sources: [], note: 'Stored Aggressive classification is not mechanism evidence.' },
    photosynthetic: { status: 'NEEDS_EVIDENCE', sources: [], note: 'No source acquired in this batch.' },
    difficulty: { status: 'NEEDS_EVIDENCE', sources: [], note: 'No source acquired for the difficulty label.' },
    reefSafety: { status: 'PARTIALLY_SUPPORTED', sources: [], note: 'Only the legacy boolean semantics and stored aggression spacing caution are recorded.' },
  },
  'coral:toadstool-leather': {
    identity: { status: 'PARTIALLY_SUPPORTED', sources: ['S16'], note: 'WoRMS accepts the genus Sarcophyton (AphiaID 205483); the record is genus-level and does not identify a species.' },
    coralType: { status: 'NEEDS_EVIDENCE', sources: [], note: 'WoRMS supports Octocorallia but not the hobby Soft Coral label.' },
    light: { status: 'NEEDS_EVIDENCE', sources: [], note: 'No aquarium light source acquired.' },
    flow: { status: 'NEEDS_EVIDENCE', sources: [], note: 'No aquarium flow source acquired.' },
    placement: { status: 'NEEDS_EVIDENCE', sources: [], note: 'No aquarium placement source acquired.' },
    temperature: { status: 'NEEDS_EVIDENCE', sources: [], note: 'No species-specific aquarium temperature source acquired.' },
    aggression: { status: 'NEEDS_EVIDENCE', sources: [], note: 'Stored Aggressive classification is not mechanism evidence.' },
    photosynthetic: { status: 'NEEDS_EVIDENCE', sources: [], note: 'No source acquired in this batch.' },
    difficulty: { status: 'NEEDS_EVIDENCE', sources: [], note: 'No source acquired for the difficulty label.' },
    reefSafety: { status: 'PARTIALLY_SUPPORTED', sources: [], note: 'Only the legacy boolean semantics and stored aggression spacing caution are recorded.' },
  },
  'coral:dendrophyllia-spp': {
    identity: { status: 'PARTIALLY_SUPPORTED', sources: ['S16'], note: 'WoRMS accepts the genus Dendrophyllia (AphiaID 135110); the record is genus-level.', proposedChange: 'Applied locally: taxonomy unchanged; no species-level identification is asserted.' },
    coralType: { status: 'NEEDS_EVIDENCE', sources: [], note: 'WoRMS supports Scleractinia but not the hobby LPS label.' },
    light: { status: 'PARTIALLY_SUPPORTED', sources: ['S17'], note: 'The stored None is retained as a not-applicable/not-reported value; the coral schema now permits None. S17 does not provide an aquarium light intensity, and none is inferred from photosynthetic status.', proposedChange: 'Applied locally: coral light enum now permits None; stored value retained.' },
    flow: { status: 'NEEDS_EVIDENCE', sources: [], note: 'No aquarium flow source acquired.' },
    placement: { status: 'NEEDS_EVIDENCE', sources: [], note: 'No aquarium placement source acquired.' },
    temperature: { status: 'NEEDS_EVIDENCE', sources: [], note: 'No species-specific aquarium temperature source acquired.' },
    aggression: { status: 'NEEDS_EVIDENCE', sources: [], note: 'Stored Semi-aggressive classification is not mechanism evidence.' },
    photosynthetic: { status: 'PARTIALLY_SUPPORTED', sources: ['S17'], note: 'S17 states the genus is azooxanthellate; the record excerpt already described it as non-photosynthetic. This supports correcting the genus-level flag to false, but S17 is a tertiary summary and does not establish feeding requirements.', proposedChange: 'Applied locally: photosynthetic corrected from true to false; no feeding schedule added.' },
    difficulty: { status: 'NEEDS_EVIDENCE', sources: [], note: 'No source acquired for the difficulty label.' },
    reefSafety: { status: 'PARTIALLY_SUPPORTED', sources: [], note: 'Only the legacy boolean semantics and stored aggression spacing caution are recorded.' },
  },
  'coral:palythoa-spp': {
    identity: { status: 'PARTIALLY_SUPPORTED', sources: ['S16'], note: 'WoRMS accepts the genus Palythoa (AphiaID 205785), family Sphenopidae; the record is genus-level.' },
    coralType: { status: 'NEEDS_EVIDENCE', sources: [], note: 'WoRMS supports Zoantharia but not the hobby Soft Coral label.' },
    light: { status: 'NEEDS_EVIDENCE', sources: [], note: 'No aquarium light source acquired.' },
    flow: { status: 'NEEDS_EVIDENCE', sources: [], note: 'No aquarium flow source acquired.' },
    placement: { status: 'NEEDS_EVIDENCE', sources: [], note: 'No aquarium placement source acquired.' },
    temperature: { status: 'NEEDS_EVIDENCE', sources: [], note: 'No species-specific aquarium temperature source acquired.' },
    aggression: { status: 'NEEDS_EVIDENCE', sources: [], note: 'Stored Semi-aggressive classification is not mechanism evidence.' },
    photosynthetic: { status: 'NEEDS_EVIDENCE', sources: [], note: 'No source acquired in this batch.' },
    difficulty: { status: 'NEEDS_EVIDENCE', sources: [], note: 'No source acquired for the difficulty label.' },
    reefSafety: { status: 'PARTIALLY_SUPPORTED', sources: [], note: 'Only the legacy boolean semantics and stored aggression spacing caution are recorded.' },
  },
  'coral:candy-cane-coral': {
    identity: { status: 'CONFLICT', sources: ['S16'], note: 'WoRMS records Caulastrea furcata as an incorrect subsequent spelling of Caulastraea furcata. The trade name is retained; the accepted spelling is added as an alias. Same species as caulastrea-furcata.', proposedChange: 'Applied locally: accepted spelling added to aliases; no merge or redirect.' },
    ...coralCareNeeds(),
  },
  'coral:caulastrea-furcata': {
    identity: { status: 'CONFLICT', sources: ['S16'], note: 'WoRMS records Caulastrea furcata as an incorrect subsequent spelling of Caulastraea furcata. Same species as candy-cane-coral.', proposedChange: 'Applied locally: accepted spelling added to aliases; duplicate topic documented; no merge or redirect.' },
    ...coralCareNeeds(),
  },
  'coral:favia-favus': {
    identity: { status: 'CONFLICT', sources: ['S16'], note: 'WoRMS treats Favia favus as a superseded combination of Dipsastraea favus. Same species as honeycomb-brain-coral.', proposedChange: 'Applied locally: accepted name added to aliases; taxonomy Deep Knowledge note added; no merge or redirect.' },
    ...coralCareNeeds(),
  },
  'coral:honeycomb-brain-coral': {
    identity: { status: 'CONFLICT', sources: ['S16'], note: 'WoRMS treats Favia favus as a superseded combination of Dipsastraea favus. Same species as favia-favus.', proposedChange: 'Applied locally: accepted name added to aliases; duplicate topic documented; no merge or redirect.' },
    ...coralCareNeeds(),
  },
  'coral:hammer-coral': {
    identity: { status: 'CONFLICT', sources: ['S16'], note: 'WoRMS treats Euphyllia ancora as a superseded combination of Fimbriaphyllia ancora.', proposedChange: 'Applied locally: accepted name added to aliases; taxonomy Deep Knowledge note added; trade name retained.' },
    ...coralCareNeeds(),
  },
  'coral:elegance-coral': {
    identity: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S16'], note: 'WoRMS accepts Catalaphyllia jardinei (AphiaID 207618), family Merulinidae.' },
    ...coralCareNeeds(),
  },
  'coral:bird-s-nest-coral': {
    identity: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S16'], note: 'WoRMS accepts Seriatopora hystrix (AphiaID 206973), family Pocilloporidae.' },
    ...coralCareNeeds(),
  },
  'coral:open-brain-coral': {
    identity: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S16'], note: 'WoRMS accepts Trachyphyllia geoffroyi (AphiaID 207495), family Merulinidae.' },
    ...coralCareNeeds(),
  },
  'coral:cauliflower-coral': {
    identity: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S16'], note: 'WoRMS accepts Pocillopora damicornis (AphiaID 206953), family Pocilloporidae. Same species as the pocillopora record; handled as a duplicate pair in Batch 4.' },
    ...coralCareNeeds(),
  },
  'coral:stylophora-pistillata': {
    identity: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S16'], note: 'WoRMS accepts Stylophora pistillata (AphiaID 206982), family Pocilloporidae. Same species as stylophora-pistillata-catspaw.' },
    ...coralCareNeeds(),
  },
  'coral:stylophora-pistillata-catspaw': {
    identity: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S16'], note: 'WoRMS accepts Stylophora pistillata (AphiaID 206982), family Pocilloporidae. Same species as stylophora-pistillata; duplicate pair documented, not merged.' },
    ...coralCareNeeds(),
  },
  'coral:euphyllia-glabrescens': {
    identity: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S16'], note: 'WoRMS accepts Euphyllia glabrescens (AphiaID 207617), family Euphylliidae.' },
    ...coralCareNeeds(),
  },
  'coral:lobophyllia-spp': {
    identity: { status: 'PARTIALLY_SUPPORTED', sources: ['S16'], note: 'WoRMS accepts the genus Lobophyllia (AphiaID 205310), family Lobophylliidae; the record is genus-level.' },
    ...coralCareNeeds(),
  },
  'coral:rhodactis-spp': {
    identity: { status: 'PARTIALLY_SUPPORTED', sources: ['S16'], note: 'WoRMS accepts the genus Rhodactis (AphiaID 267806), family Discosomidae; the record is genus-level.' },
    ...coralCareNeeds(),
  },
  'coral:zoanthids': {
    identity: { status: 'PARTIALLY_SUPPORTED', sources: ['S16'], note: 'WoRMS accepts the genus Zoanthus (AphiaID 206284), family Zoanthidae; the record is genus-level.' },
    ...coralCareNeeds(),
  },
  'coral:plerogyra-sinuosa': {
    identity: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S16'], note: 'WoRMS accepts Plerogyra sinuosa (AphiaID 207498), family Plerogyridae.' },
    naturalHabitat: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S18'], note: 'SeaLifeBase/Corals of the World: reef-associated, 0–40 m, usually protected turbid reef environments, Indo-Pacific. Natural-habitat data, not an aquarium care target.', proposedChange: 'Applied locally: natural-habitat Deep Knowledge module added; no care value changed.' },
    ...coralCareNeeds(),
  },
  'coral:acan-lord': {
    identity: { status: 'CONFLICT', sources: ['S16'], note: 'WoRMS treats Acanthastrea lordhowensis as a superseded combination of Micromussa lordhowensis (AphiaID 886929). The trade name is retained; the accepted name is added as an alias.', proposedChange: 'Applied locally: accepted name added to aliases; taxonomy Deep Knowledge note added; no care value changed.' },
    ...coralCareNeeds(),
  },
  'coral:alveopora-coral': {
    identity: { status: 'PARTIALLY_SUPPORTED', sources: ['S16'], note: 'WoRMS accepts the genus Alveopora (AphiaID 206945), family Acroporidae; the record is genus-level.' },
    ...coralCareNeeds(),
  },
  'coral:dendronephthya': {
    identity: { status: 'PARTIALLY_SUPPORTED', sources: ['S16'], note: 'WoRMS accepts the genus Dendronephthya (AphiaID 206503), family Nephtheidae; the record is genus/species-unspecified.' },
    ...coralCareNeeds(),
  },
  'coral:fungia-coral': {
    identity: { status: 'PARTIALLY_SUPPORTED', sources: ['S16'], note: 'WoRMS accepts the genus Fungia (AphiaID 206375), family Fungiidae; the record is genus-level.' },
    ...coralCareNeeds(),
  },
  'coral:goniopora': {
    identity: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S16'], note: 'WoRMS accepts Goniopora stokesi (AphiaID 207219), family Poritidae.' },
    ...coralCareNeeds(),
  },
  'coral:scolymia': {
    identity: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S16'], note: 'WoRMS accepts Scolymia lacera (AphiaID 287853), family Faviidae.' },
    ...coralCareNeeds(),
  },
  'coral:sun-coral': {
    identity: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S16'], note: 'WoRMS accepts Tubastraea faulkneri (AphiaID 291253), family Dendrophylliidae.' },
    ...coralCareNeeds(),
  },
  'coral:tubing-coral': {
    identity: { status: 'PARTIALLY_SUPPORTED', sources: ['S16'], note: 'WoRMS lists an accepted Tubastraea coccinea (Lesson, 1830; AphiaID 291251) and a separate taxon inquirendum record (Ehrenberg, 1834). The stored record has no authority, so the name is supported but the authority is ambiguous.' },
    ...coralCareNeeds(),
  },
  'plant:alternanthera-reineckii-mini': {
    identity: { status: 'PARTIALLY_SUPPORTED', sources: ['S19'], note: 'GBIF accepts the species Alternanthera reineckii; “Mini” is a cultivar name, not a separate accepted taxon.' },
    growth: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S20'], note: 'Tropica lists medium growth for this cultivar.' },
    placement: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S20'], note: 'Tropica recommends small aquariums or foreground use in larger scapes.' },
    light: { status: 'CONFLICT', sources: ['S20'], note: 'Tropica rates light as medium; the stored value is High. Stored value retained.' },
    co2: { status: 'CONFLICT', sources: ['S20'], note: 'Tropica rates CO2 as medium; the stored value is Low. Stored value retained.' },
    region: { status: 'NOT_APPLICABLE', sources: ['S19'], note: 'Cultivar; no wild geographic origin is asserted.' },
  },
  'plant:ludwigia-red': {
    identity: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S19'], note: 'GBIF accepts Ludwigia palustris.' },
    growth: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S21'], note: 'Tropica describes fast growth.' },
    placement: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S21'], note: 'Tropica recommends background use.' },
    light: { status: 'PARTIALLY_SUPPORTED', sources: ['S21'], note: 'Tropica recommends strong light for best colour; stored Medium-High is compatible as a category, not a measured target.' },
    co2: { status: 'CONFLICT', sources: ['S21'], note: 'Tropica recommends CO2 injection; stored value is Low. Stored value retained.' },
    region: { status: 'PARTIALLY_SUPPORTED', sources: ['S21'], note: 'Tropica describes a cosmopolitan species; no single aquarium origin is claimed.' },
  },
  'plant:dwarf-baby-tears': {
    identity: { status: 'CONFLICT', sources: ['S19'], note: 'GBIF treats Hemianthus callitrichoides as a synonym of Micranthemum callitrichoides; accepted name added as an alias.' },
    region: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S22'], note: 'Tropica says found west of Havana, Cuba, origin North America; stored Europe was unsupported and corrected locally.' },
    light: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S22'], note: 'Tropica lists high light demand.' },
    co2: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S22'], note: 'Tropica lists high CO2 demand; no concentration is given.' },
    growth: { status: 'PARTIALLY_SUPPORTED', sources: ['S22'], note: 'Tropica lists medium growth, while the stored value is Fast; stored value retained.' },
    placement: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S22'], note: 'Tropica describes a foreground carpet.' },
  },
  'plant:java-fern': {
    identity: { status: 'CONFLICT', sources: ['S19'], note: 'GBIF treats Microsorum pteropus as a synonym of Leptochilus pteropus; accepted name added as an alias, trade name retained.' },
    light: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S23'], note: 'Tropica lists low light demand.' },
    co2: { status: 'PARTIALLY_SUPPORTED', sources: ['S23'], note: 'Tropica lists low CO2 demand; stored None and source Low answer slightly different questions.' },
    growth: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S23'], note: 'Tropica lists slow growth.' },
    placement: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S23'], note: 'Tropica recommends attaching to rock or wood, not burying the rhizome.' },
    region: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S23'], note: 'Tropica describes an Asian water fern.' },
  },
  'plant:monte-carlo': {
    identity: { status: 'CONFLICT', sources: ['S19'], note: 'GBIF treats Micranthemum tweediei as a synonym of Micranthemum tweedei; the trade name is retained and the spelling discrepancy recorded, not silently renamed.' },
    light: { status: 'CONFLICT', sources: ['S24'], note: 'Tropica rates light as medium; stored value is High. Stored value retained.' },
    co2: { status: 'PARTIALLY_SUPPORTED', sources: ['S24'], note: 'Tropica rates CO2 as medium; stored Medium is consistent at category level.' },
    growth: { status: 'PARTIALLY_SUPPORTED', sources: ['S24'], note: 'Tropica lists medium growth, while stored is Fast; stored value retained.' },
    placement: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S24'], note: 'Tropica describes a foreground carpet.' },
  },
  'plant:red-rotala': {
    identity: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S19'], note: 'GBIF accepts Rotala rotundifolia. Same species as rotala-rotundifolia; duplicate pair documented.' },
    light: { status: 'CONFLICT', sources: ['S25'], note: 'Tropica rates light as low; stored is Medium-High. Stored value retained.' },
    co2: { status: 'CONFLICT', sources: ['S25'], note: 'Tropica rates CO2 as low; stored is Medium. Stored value retained.' },
    growth: { status: 'PARTIALLY_SUPPORTED', sources: ['S25'], note: 'Tropica lists medium growth, while stored is Fast; stored value retained.' },
    placement: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S25'], note: 'Tropica describes a background stem plant.' },
  },
  'plant:rotala-rotundifolia': {
    identity: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S19', 'S25'], note: 'GBIF and Tropica accept Rotala rotundifolia. Tropica repeats “Rotala indica” as a trade synonym, but that is a separate species and is not aliased.' },
    light: { status: 'CONFLICT', sources: ['S25'], note: 'Tropica rates light as low; stored is Medium-High. Stored value retained.' },
    co2: { status: 'CONFLICT', sources: ['S25'], note: 'Tropica rates CO2 as low; stored is Medium. Stored value retained.' },
    growth: { status: 'PARTIALLY_SUPPORTED', sources: ['S25'], note: 'Tropica lists medium growth, while stored is Fast; stored value retained.' },
    placement: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S25'], note: 'Tropica describes a background stem plant.' },
  },
  'plant:water-wisteria': {
    identity: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S19', 'S26'], note: 'GBIF and Tropica accept Hygrophila difformis.' },
    light: { status: 'CONFLICT', sources: ['S26'], note: 'Tropica rates light low; stored is Medium. Stored value retained.' },
    co2: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S26'], note: 'Tropica rates CO2 low, matching the stored Low category.' },
    growth: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S26'], note: 'Tropica lists high growth rate, matching the stored Fast category.' },
    placement: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S26'], note: 'Tropica describes a background stem plant.' },
    region: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S26'], note: 'Tropica lists Asia.' },
    difficulty: { status: 'PARTIALLY_SUPPORTED', sources: ['S26'], note: 'Tropica calls it a beginner plant; that is a commercial rating, not a universal guarantee.' },
  },
  'plant:dwarf-hairgrass': {
    identity: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S19', 'S27'], note: 'GBIF and Tropica accept Eleocharis parvula.' },
    region: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S27'], note: 'Tropica lists a cosmopolitan origin; stored Europe was narrower and corrected locally.' },
    light: { status: 'CONFLICT', sources: ['S27'], note: 'Tropica rates light low; stored is Medium-High. Stored value retained.' },
    co2: { status: 'CONFLICT', sources: ['S27'], note: 'Tropica rates CO2 low; stored is Medium. Stored value retained.' },
    growth: { status: 'PARTIALLY_SUPPORTED', sources: ['S27'], note: 'Tropica leaves growth rate blank; stored Fast is not directly supported.' },
    placement: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S27'], note: 'Tropica describes a foreground carpet planted in small bunches.' },
  },
  'plant:hornwort': {
    identity: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S19', 'S28'], note: 'GBIF and Tropica accept Ceratophyllum demersum.' },
    light: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S28'], note: 'Tropica rates light low, matching stored Low.' },
    co2: { status: 'PARTIALLY_SUPPORTED', sources: ['S28'], note: 'Tropica rates CO2 low; stored None is a different category and neither is a measured concentration.' },
    growth: { status: 'PARTIALLY_SUPPORTED', sources: ['S28'], note: 'Tropica leaves growth rate blank; stored Fast is not directly supported.' },
    placement: { status: 'PARTIALLY_SUPPORTED', sources: ['S28'], note: 'Tropica allows floating or planting; stored Background is one practical option, not the only one.' },
    region: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S28'], note: 'Tropica lists a cosmopolitan origin.' },
  },
  'plant:scarlet-temple': {
    identity: { status: 'PARTIALLY_SUPPORTED', sources: ['S19', 'S29'], note: 'GBIF accepts Alternanthera reineckii; “Rosanervig” is a cultivar name, not a separate species.' },
    growth: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S29'], note: 'Tropica lists medium growth for this cultivar.' },
    placement: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S29'], note: 'Tropica recommends mid-section, or front when trimmed.' },
    light: { status: 'CONFLICT', sources: ['S29'], note: 'Tropica rates light medium; stored is High. Stored value retained.' },
    co2: { status: 'CONFLICT', sources: ['S29'], note: 'Tropica rates CO2 medium; stored is Low. Stored value retained.' },
    region: { status: 'NOT_APPLICABLE', sources: ['S29'], note: 'Cultivar; no wild geographic origin is asserted.' },
  },
  'plant:anubias-nana-petite': {
    identity: { status: 'CONFLICT', sources: ['S19', 'S30'], note: 'GBIF accepts the parent variety Anubias barteri var. nana; Tropica identifies “Petite” as a cultivated mutation. Stored scientific name is the parent variety, not the cultivar; alias added.' },
    region: { status: 'PARTIALLY_SUPPORTED', sources: ['S30'], note: 'Tropica says the mutation appeared at a Singapore nursery; stored “Southeast Asia” is corrected to “Cultivar (Singapore nursery)”, which is not a wild range.' },
    light: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S30'], note: 'Tropica lists low light demand.' },
    co2: { status: 'PARTIALLY_SUPPORTED', sources: ['S30'], note: 'Tropica lists low CO2; stored None is a different category.' },
    growth: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S30'], note: 'Tropica lists slow growth.' },
    placement: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S30'], note: 'Tropica says attach to stone/wood and do not bury the rhizome.' },
  },
  'plant:bacopa-caroliniana': {
    identity: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S19', 'S31'], note: 'GBIF and Tropica accept Bacopa caroliniana.' },
    light: { status: 'CONFLICT', sources: ['S31'], note: 'Tropica rates light low; stored is Low-Medium. Stored value retained.' },
    co2: { status: 'CONFLICT', sources: ['S31'], note: 'Tropica rates CO2 low; stored is None. Different categories, retained.' },
    growth: { status: 'CONFLICT', sources: ['S31'], note: 'Tropica lists slow growth; stored is Medium. Stored value retained.' },
    placement: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S31'], note: 'Tropica describes a background stem plant planted in small groups.' },
    region: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S31'], note: 'Tropica lists North America.' },
  },
  'plant:anacharis': {
    identity: { status: 'CONFLICT', sources: ['S19'], note: 'GBIF treats Egeria densa as a synonym of Elodea densa; the trade name Anacharis is retained and the accepted name is not silently substituted.' },
    region: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S32'], note: 'Tropica lists a cosmopolitan origin.' },
    light: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S32'], note: 'Tropica rates light low, matching stored Low.' },
    co2: { status: 'PARTIALLY_SUPPORTED', sources: ['S32'], note: 'Tropica rates CO2 low; stored None is a different category.' },
    growth: { status: 'PARTIALLY_SUPPORTED', sources: ['S32'], note: 'Tropica leaves growth rate blank; stored Fast is not directly confirmed.' },
    placement: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S32'], note: 'Tropica describes a background stem plant.' },
  },
  'plant:dwarf-sagittaria': {
    identity: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S19', 'S33'], note: 'GBIF and Tropica accept Sagittaria subulata.' },
    light: { status: 'PARTIALLY_SUPPORTED', sources: ['S33'], note: 'Tropica rates light low; stored Low-Medium is a broader category.' },
    co2: { status: 'CONFLICT', sources: ['S33'], note: 'Tropica rates CO2 medium; stored is None. Stored value retained.' },
    growth: { status: 'PARTIALLY_SUPPORTED', sources: ['S33'], note: 'Tropica leaves growth rate blank; stored Medium is not directly confirmed.' },
    placement: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S33'], note: 'Tropica describes a foreground rosette planted in small groups.' },
    region: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S33'], note: 'Tropica lists South America.' },
  },
  'plant:pygmy-chain-sword': {
    identity: { status: 'CONFLICT', sources: ['S19'], note: 'GBIF treats Echinodorus tenellus as a synonym of Helanthium tenellum; accepted name added as alias. Tropica’s care source is the ‘Green’ cultivar, not the whole species.' },
    light: { status: 'CONFLICT', sources: ['S34'], note: 'Tropica rates the ‘Green’ cultivar low light; stored Medium differs. Cultivar scope and stored value retained.' },
    co2: { status: 'PARTIALLY_SUPPORTED', sources: ['S34'], note: 'Tropica rates the ‘Green’ cultivar low CO2; stored None is a different category.' },
    growth: { status: 'CONFLICT', sources: ['S34'], note: 'Tropica lists slow growth for the ‘Green’ cultivar; stored Medium differs. Stored value retained.' },
    placement: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S34'], note: 'Tropica describes a foreground carpet.' },
  },
  'plant:cryptocoryne-wendtii': {
    identity: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S19', 'S35'], note: 'GBIF accepts Cryptocoryne wendtii; TFH describes the species and its variability.' },
    light: { status: 'PARTIALLY_SUPPORTED', sources: ['S35'], note: 'TFH says the species tolerates low or high light; stored Low-Medium is a narrower category, not a target.' },
    co2: { status: 'PARTIALLY_SUPPORTED', sources: ['S35'], note: 'TFH says it grows without CO2 but responds to injection; stored Low is a category, not a requirement.' },
    growth: { status: 'PARTIALLY_SUPPORTED', sources: ['S35'], note: 'TFH describes generally slow growth; stored Medium is not directly confirmed.' },
    placement: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S35'], note: 'TFH allows foreground, midground or background depending on size and tank.' },
    region: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S35'], note: 'TFH and GBIF place the species in Sri Lanka.' },
  },
  'plant:cryptocoryne-beckettii': {
    identity: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S19', 'S36'], note: 'GBIF accepts Cryptocoryne beckettii; the Tropica source is the ‘Petchii’ cultivar.' },
    region: { status: 'PARTIALLY_SUPPORTED', sources: ['S36'], note: 'Tropica places the ‘Petchii’ cultivar in Asia/Sri Lanka; the source is cultivar-scoped, so the region is partial rather than species-wide.' },
    light: { status: 'CONFLICT', sources: ['S36'], note: 'Tropica rates low light; stored is Low-Medium. Stored value retained.' },
    co2: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S36'], note: 'Tropica rates CO2 low, matching stored Low.' },
    growth: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S36'], note: 'Tropica lists medium growth.' },
  },
  'plant:cryptocoryne-balansae': {
    identity: { status: 'CONFLICT', sources: ['S19', 'S37'], note: 'GBIF treats Cryptocoryne balansae as a synonym of Cryptocoryne crispatula; Tropica presents it as C. crispatula var. balansae. Alias added; trade name retained.' },
    region: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S37'], note: 'Tropica places the variety in Asia (Southern Thailand).' },
    light: { status: 'NEEDS_EVIDENCE', sources: ['S37'], note: 'Tropica gives no light rating; stored Medium remains unconfirmed.' },
    co2: { status: 'NEEDS_EVIDENCE', sources: ['S37'], note: 'Tropica gives no CO2 rating; stored Low remains unconfirmed.' },
    growth: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S37'], note: 'Tropica lists medium growth.' },
  },
  'plant:bucephalandra': {
    identity: { status: 'PARTIALLY_SUPPORTED', sources: ['S19', 'S38'], note: 'GBIF accepts the genus Bucephalandra; the Tropica source is the ‘Red’ cultivar, not the whole genus.' },
    region: { status: 'PARTIALLY_SUPPORTED', sources: ['S38'], note: 'Tropica lists Asia; stored Southeast Asia is a broader region and is retained.' },
    light: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S38'], note: 'Tropica says the red cultivar does best at lower light.' },
    co2: { status: 'NEEDS_EVIDENCE', sources: ['S38'], note: 'Tropica leaves the CO2 rating blank.' },
    growth: { status: 'PARTIALLY_SUPPORTED', sources: ['S38'], note: 'Tropica leaves growth rate blank; stored Slow is not directly confirmed.' },
    placement: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S38'], note: 'Tropica says attach to rock/wood and do not cover the rhizome.' },
  },
  'plant:marsilea-hirsuta': {
    identity: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S19', 'S39'], note: 'GBIF and Tropica accept Marsilea hirsuta.' },
    region: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S39'], note: 'Tropica lists Australia.' },
    light: { status: 'PARTIALLY_SUPPORTED', sources: ['S39'], note: 'Tropica rates low light; stored Low-Medium is a broader category.' },
    co2: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S39'], note: 'Tropica rates CO2 low, matching stored Low.' },
    growth: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S39'], note: 'Tropica lists medium growth.' },
    placement: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S39'], note: 'Tropica describes a carpet plant spread by runners.' },
  },
  'plant:vallisneria-spiralis': {
    identity: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S19', 'S40'], note: 'GBIF and Tropica accept Vallisneria spiralis; the Tropica source is the ‘Tiger’ cultivar.' },
    region: { status: 'PARTIALLY_SUPPORTED', sources: ['S40'], note: 'Tropica lists Asia for the cultivar; the species is more widespread, so stored South America was replaced with the source-supported Asia/cultivar scope.' },
    light: { status: 'CONFLICT', sources: ['S40'], note: 'Tropica rates low light and says the cultivar grows in virtually all light; stored Medium differs and is retained.' },
    co2: { status: 'PARTIALLY_SUPPORTED', sources: ['S40'], note: 'Tropica rates CO2 low; stored None is a different category.' },
    growth: { status: 'PARTIALLY_SUPPORTED', sources: ['S40'], note: 'Tropica leaves growth rate blank; stored Medium is not directly confirmed.' },
    placement: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S40'], note: 'Tropica describes a background rosette/stolon plant.' },
  },
  'plant:aegagropila-linnaei': {
    identity: { status: 'PARTIALLY_SUPPORTED', sources: ['S19', 'S41'], note: 'GBIF accepts Aegagropila linnaei in the green algae; Tropica calls it Cladophora aegagropila and says it is a ball of algae, not a moss. The trade name is retained but the “moss” label is not botanical.' },
    region: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S41'], note: 'Tropica lists a cosmopolitan origin.' },
    light: { status: 'NEEDS_EVIDENCE', sources: ['S41'], note: 'The page text gives no light rating; stored Low remains unconfirmed.' },
    co2: { status: 'NEEDS_EVIDENCE', sources: ['S41'], note: 'The page text gives no CO2 rating; stored None remains unconfirmed.' },
    growth: { status: 'NEEDS_EVIDENCE', sources: ['S41'], note: 'The page text gives no growth-rate rating; stored Very Slow remains unconfirmed.' },
    placement: { status: 'NEEDS_EVIDENCE', sources: ['S41'], note: 'Tropica describes a free-standing ball, not a placement category; stored Foreground remains unconfirmed.' },
  },
  'plant:taxiphyllum-barbieri': {
    identity: { status: 'PARTIALLY_SUPPORTED', sources: ['S19', 'S42', 'S53'], note: 'Adjudicated TAXONOMIC_SYNONYM: GBIF and Catalogue of Life both treat Taxiphyllum barbieri as a synonym of Ectropothecium barbieri. This is a nomenclatural synonym, not a biological reidentification. Tropica still sells it as Taxiphyllum barbieri ‘Bogor Moss’; alias added and trade name retained.' },
    region: { status: 'PARTIALLY_SUPPORTED', sources: ['S42'], note: 'Tropica places the ‘Bogor Moss’ trade form in South-East Asia, matching stored Southeast Asia; the source does not establish the full species distribution, so the region is partial.' },
    light: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S42'], note: 'Tropica rates light low, matching stored Low.' },
    co2: { status: 'PARTIALLY_SUPPORTED', sources: ['S42'], note: 'Tropica rates CO2 low; stored None is a different category, retained.' },
    growth: { status: 'CONFLICT', sources: ['S42'], note: 'Tropica lists medium growth; stored Fast differs. Stored value retained.' },
    placement: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S42'], note: 'Tropica says it grows on any surface and is tied to stones/roots.' },
  },
  'plant:vesicularia-montagnei': {
    identity: { status: 'CONFLICT', sources: ['S19', 'S43', 'S53'], note: 'Adjudicated TAXONOMIC_CONFLICT: GBIF treats Vesicularia montagnei as a synonym of V. vesicularis, while Catalogue of Life accepts V. montagnei. This is a genuine taxonomic-authority disagreement, not a biological reidentification. Trade name Christmas moss retained.' },
    region: { status: 'PARTIALLY_SUPPORTED', sources: ['S43'], note: 'Tropica describes the ‘Christmas Moss’ trade form as South American/Brazilian; the source does not establish the full species distribution, so the region is partial.' },
    light: { status: 'CONFLICT', sources: ['S43'], note: 'Tropica rates medium light; stored Low differs and is retained.' },
    co2: { status: 'PARTIALLY_SUPPORTED', sources: ['S43'], note: 'Tropica rates CO2 low; stored None is a different category, retained.' },
    growth: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S43'], note: 'Tropica lists medium growth, matching stored Medium.' },
    placement: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S43'], note: 'Tropica says it attaches readily to roots and stones and needs pruning.' },
  },
  'plant:amazon-sword': {
    identity: { status: 'PARTIALLY_SUPPORTED', sources: ['S19', 'S44', 'S53'], note: 'Adjudicated TAXONOMIC_SYNONYM plus TAXONOMIC_SCOPE_MISMATCH: GBIF and Catalogue of Life treat Echinodorus grisebachii as a synonym of Aquarius grisebachii, while horticultural sources still use Echinodorus. This is a generic-placement/nomenclatural disagreement, not a biological reidentification. The care source is the ‘Bleherae’ cultivar, not the whole species; aliases added and trade name retained.' },
    region: { status: 'PARTIALLY_SUPPORTED', sources: ['S19', 'S44'], note: 'The Tropica source is the ‘Bleherae’ cultivar and places it in South America; species-level South American distribution is consistent but not independently established here, so the region is partial.' },
    light: { status: 'CONFLICT', sources: ['S44'], note: 'Tropica rates the ‘Bleherae’ cultivar low light; stored Medium differs and is retained.' },
    co2: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S44'], note: 'Tropica rates CO2 low, matching stored Low.' },
    growth: { status: 'NEEDS_EVIDENCE', sources: ['S44'], note: 'Tropica leaves growth rate blank; stored Medium remains unconfirmed.' },
    placement: { status: 'PARTIALLY_SUPPORTED', sources: ['S44'], note: 'Tropica describes a large solitary 20–50 cm rosette for large aquariums; stored Midground is consistent but not a source category.' },
  },
  'plant:plant-bolbitis-heudelotii': {
    identity: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S19', 'S45'], note: 'GBIF and Tropica accept Bolbitis heudelotii.' },
    region: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S45'], note: 'Tropica places it in West Africa/Africa, matching stored Africa.' },
    light: { status: 'PARTIALLY_SUPPORTED', sources: ['S45'], note: 'Tropica rates medium light; stored Low-Medium is a narrower category, retained.' },
    co2: { status: 'CONFLICT', sources: ['S45'], note: 'Tropica rates medium CO2; stored None differs and is retained.' },
    growth: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S45'], note: 'Tropica lists slow growth, matching stored Slow.' },
    placement: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S45'], note: 'Tropica says plant on a root or stone and do not cover the rhizome.' },
  },
  'plant:plant-cryptocoryne-parva': {
    identity: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S19', 'S46'], note: 'GBIF and Tropica accept Cryptocoryne parva.' },
    region: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S46'], note: 'Tropica places it in Sri Lanka (South Asia); the stored Southeast Asia value had no support and was replaced.' },
    light: { status: 'PARTIALLY_SUPPORTED', sources: ['S46'], note: 'Tropica rates medium light and says it needs more than most Cryptocorynes; stored Low-Medium is a narrower category, retained.' },
    co2: { status: 'CONFLICT', sources: ['S46'], note: 'Tropica rates CO2 low; stored None differs and is retained.' },
    growth: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S46'], note: 'Tropica lists slow growth, matching stored Slow.' },
    placement: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S46'], note: 'Tropica describes a foreground plant to be spaced a few centimetres apart and never overshadowed.' },
  },
  'plant:rotala-indica': {
    identity: { status: 'PARTIALLY_SUPPORTED', sources: ['S19', 'S47'], note: 'GBIF accepts Rotala indica, but the Tropica source is the ‘Bonsai’ cultivar with Origin: Cultivar, so it neither defines a wild range nor proves the trade form is typical R. indica.' },
    light: { status: 'CONFLICT', sources: ['S47'], note: 'Tropica rates medium light; stored Medium-High differs and is retained.' },
    co2: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S47'], note: 'Tropica rates CO2 medium, matching stored Medium.' },
    growth: { status: 'CONFLICT', sources: ['S47'], note: 'Tropica lists slow growth; stored Fast differs and is retained.' },
    placement: { status: 'PARTIALLY_SUPPORTED', sources: ['S47'], note: 'Tropica recommends small groups and nano-aquariums; stored Background is consistent but not a source category.' },
    region: { status: 'NEEDS_EVIDENCE', sources: ['S47'], note: 'Tropica gives Origin: Cultivar, not a natural region; stored Southeast Asia remains unconfirmed.' },
  },
  'plant:ludwigia-super-red': {
    identity: { status: 'PARTIALLY_SUPPORTED', sources: ['S19', 'S48'], note: 'Record is genus-level Ludwigia sp.; Tropica identifies the ‘Super Red’ cultivar of L. palustris. Alias added, but the stored scientificName is not overwritten and species identity is not proven.' },
    region: { status: 'PARTIALLY_SUPPORTED', sources: ['S48'], note: 'Tropica describes the cultivar as cosmopolitan; stored Southeast Asia was unsupported and replaced, but the source is cultivar-scoped.' },
    light: { status: 'CONFLICT', sources: ['S48'], note: 'Tropica rates low light; stored Medium-High differs and is retained.' },
    co2: { status: 'CONFLICT', sources: ['S48'], note: 'Tropica rates low CO2; stored Medium differs and is retained.' },
    growth: { status: 'CONFLICT', sources: ['S48'], note: 'Tropica lists medium growth; stored Fast differs and is retained.' },
    placement: { status: 'PARTIALLY_SUPPORTED', sources: ['S48'], note: 'Tropica describes a 10–30 cm stem; stored Background is consistent but not a source category.' },
  },
  'plant:hydrocotyle-tripartita': {
    identity: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S19', 'S49'], note: 'GBIF accepts Hydrocotyle tripartita; Tropica says “Hydrocotyle sp. Japan” is a trade name for a variant of it.' },
    region: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S49'], note: 'Tropica places the variant in South-East Asia/Asia.' },
    light: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S49'], note: 'Tropica rates medium light, matching stored Medium.' },
    co2: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S49'], note: 'Tropica rates CO2 low, matching stored Low.' },
    growth: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S49'], note: 'Tropica describes the growth as fast and compact, matching stored Fast; no numeric rate is given.' },
    placement: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S49'], note: 'Tropica describes a 5–10 cm carpet-forming foreground plant.' },
  },
  'plant:lilaeopsis-brasiliensis': {
    identity: { status: 'PARTIALLY_SUPPORTED', sources: ['S19', 'S50'], note: 'GBIF treats Lilaeopsis brasiliensis as a synonym of L. minor; the horticultural trade name is retained and the stored scientificName is not overwritten.' },
    region: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S50'], note: 'Tropica places the species in South America.' },
    light: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S50'], note: 'Tropica rates medium light, matching stored Medium.' },
    co2: { status: 'CONFLICT', sources: ['S50'], note: 'Tropica rates medium CO2; stored Low differs and is retained.' },
    growth: { status: 'CONFLICT', sources: ['S50'], note: 'Tropica lists slow growth; stored Medium differs and is retained.' },
    placement: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S50'], note: 'Tropica describes a foreground carpet/lawn planted in small clumps.' },
  },
  'plant:plant-thai-onion-plant': {
    identity: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S19', 'S51'], note: 'GBIF and Tropica accept Crinum thaianum.' },
    region: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S51'], note: 'Tropica places it in Thailand/Asia, matching stored Southeast Asia.' },
    light: { status: 'CONFLICT', sources: ['S51'], note: 'Tropica rates low light; stored Medium differs and is retained.' },
    co2: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S51'], note: 'Tropica rates CO2 low, matching stored Low.' },
    growth: { status: 'CONFLICT', sources: ['S51'], note: 'Tropica lists medium growth; stored Slow differs and is retained.' },
    placement: { status: 'PARTIALLY_SUPPORTED', sources: ['S51'], note: 'Tropica says the 60–200 cm plant needs plenty of space; stored Background is consistent but not a source category.' },
  },
  'plant:staurogyne-repens': {
    identity: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S19', 'S52'], note: 'GBIF and Tropica accept Staurogyne repens.' },
    region: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S52'], note: 'Tropica places it in the Rio Cristalino, southern Amazonas/South America.' },
    light: { status: 'CONFLICT', sources: ['S52'], note: 'Tropica rates low light; stored Medium differs and is retained.' },
    co2: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S52'], note: 'Tropica rates CO2 low, matching stored Low.' },
    growth: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S52'], note: 'Tropica lists medium growth, matching stored Medium.' },
    placement: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S52'], note: 'Tropica describes a 5–10 cm compact foreground plant.' },
  },
  'plant:ceratopteris-thalictroides': {
    identity: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S19', 'S54'], note: 'GBIF and Tropica accept Ceratopteris thalictroides.' },
    light: { status: 'PARTIALLY_SUPPORTED', sources: ['S54'], note: 'Tropica rates medium light; stored Low-Medium is a narrower category, retained.' },
    co2: { status: 'PARTIALLY_SUPPORTED', sources: ['S54'], note: 'Tropica rates CO2 low; stored None is a different category, retained.' },
    growth: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S54'], note: 'Tropica describes fast growth and stored Fast matches.' },
    placement: { status: 'PARTIALLY_SUPPORTED', sources: ['S54'], note: 'Tropica describes a fern that can grow out of the tank and form surface leaves; stored Floating or Background is consistent but not a source category.' },
    region: { status: 'PARTIALLY_SUPPORTED', sources: ['S19', 'S54'], note: 'Tropica’s Origin field says Asia while the text calls the fern pantropical; the region is recorded with that scope caveat.' },
  },
  'plant:glossostigma-elatinoides': {
    identity: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S19', 'S55'], note: 'GBIF and Tropica accept Glossostigma elatinoides.' },
    light: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S55'], note: 'Tropica rates high light, matching stored High.' },
    co2: { status: 'CONFLICT', sources: ['S55'], note: 'Tropica rates high CO2; stored Medium differs and is retained.' },
    growth: { status: 'NEEDS_EVIDENCE', sources: ['S55'], note: 'Tropica leaves growth rate blank; stored Fast remains unconfirmed.' },
    placement: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S55'], note: 'Tropica describes a 2–3 cm foreground carpet.' },
    region: { status: 'PARTIALLY_SUPPORTED', sources: ['S55'], note: 'The text says New Zealand while the Origin field says Australia; the region keeps that source-level conflict visible.' },
  },
  'plant:plant-pogostemon-helferi': {
    identity: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S19', 'S56'], note: 'GBIF and Tropica accept Pogostemon helferi.' },
    light: { status: 'CONFLICT', sources: ['S56'], note: 'Tropica rates medium light; stored High differs and is retained.' },
    co2: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S56'], note: 'Tropica rates CO2 medium, matching stored Medium.' },
    growth: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S56'], note: 'Tropica lists medium growth, matching stored Medium.' },
    placement: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S56'], note: 'Tropica describes a 5–10 cm foreground carpet.' },
    region: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S56'], note: 'Tropica places it at the Thailand/Burma border, consistent with stored Southeast Asia.' },
  },
  'plant:taxiphyllum-alternans': {
    identity: { status: 'PARTIALLY_SUPPORTED', sources: ['S19', 'S57'], note: 'GBIF accepts Taxiphyllum alternans, but Tropica says the full identity is not established and studies may place it in Isopterygium; the uncertainty is kept visible.' },
    light: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S57'], note: 'Tropica rates low light, matching stored Low.' },
    co2: { status: 'PARTIALLY_SUPPORTED', sources: ['S57'], note: 'Tropica rates low CO2; stored None is a different category, retained.' },
    growth: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S57'], note: 'Tropica lists medium growth, matching stored Medium.' },
    placement: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S57'], note: 'Tropica recommends attaching it to branching wood or vertical rock.' },
    region: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S57'], note: 'Tropica lists Asia.' },
  },
  'plant:vesicularia-ferriei': {
    identity: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S19', 'S58'], note: 'GBIF accepts Vesicularia ferriei; Weeping Moss is retained as a trade name.' },
    light: { status: 'CONFLICT', sources: ['S58'], note: 'Tropica rates medium light; stored Low differs and is retained.' },
    co2: { status: 'PARTIALLY_SUPPORTED', sources: ['S58'], note: 'Tropica rates low CO2; stored None is a different category, retained.' },
    growth: { status: 'CONFLICT', sources: ['S58'], note: 'Tropica’s growth field says medium while its text says fast-growing; stored Slow differs from both and is retained.' },
    placement: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S58'], note: 'Tropica says attach to driftwood or roots because the shoots hang.' },
    region: { status: 'PARTIALLY_SUPPORTED', sources: ['S58'], note: 'Tropica says the plant is believed to originate from China; the Origin field says Asia, so the region is partial.' },
  },
  'plant:rotala-macrandra': {
    identity: { status: 'PARTIALLY_SUPPORTED', sources: ['S19', 'S59'], note: 'GBIF accepts Rotala macrandra, but the care source is the ‘Japan’ cultivar, so its values are not a species-wide guarantee.' },
    light: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S59'], note: 'Tropica rates high light, matching stored High.' },
    co2: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S59'], note: 'Tropica rates high CO2, matching stored High.' },
    growth: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S59'], note: 'Tropica lists medium growth, matching stored Medium.' },
    placement: { status: 'PARTIALLY_SUPPORTED', sources: ['S59'], note: 'Tropica describes a 20–30 cm stem; stored Background is consistent but not a source category.' },
    region: { status: 'PARTIALLY_SUPPORTED', sources: ['S59'], note: 'The source is the ‘Japan’ cultivar and gives Origin: Asia; stored Southeast Asia is retained with cultivar-scope caveat.' },
  },
  'plant:blyxa-japonica': {
    identity: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S19', 'S60'], note: 'GBIF and Tropica accept Blyxa japonica.' },
    light: { status: 'PARTIALLY_SUPPORTED', sources: ['S60'], note: 'Tropica rates medium light; stored Medium-High is higher and is retained as partial.' },
    co2: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S60'], note: 'Tropica rates CO2 medium, matching stored Medium.' },
    growth: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S60'], note: 'Tropica lists medium growth, matching stored Medium.' },
    placement: { status: 'PARTIALLY_SUPPORTED', sources: ['S60'], note: 'Tropica describes a 10–20 cm grass-like plant; stored Midground is consistent but not a source category.' },
    region: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S60'], note: 'Tropica places it in East and South-East Asia.' },
  },
  'plant:alternanthera-reineckii': {
    identity: { status: 'PARTIALLY_SUPPORTED', sources: ['S19', 'S61'], note: 'GBIF accepts Alternanthera reineckii, but the care source is the ‘Pink’ cultivar, so its values are not a species-wide guarantee.' },
    light: { status: 'PARTIALLY_SUPPORTED', sources: ['S61'], note: 'Tropica rates medium light; stored Medium-High is higher and is retained as partial.' },
    co2: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S61'], note: 'Tropica rates CO2 medium, matching stored Medium.' },
    growth: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S61'], note: 'Tropica lists medium growth, matching stored Medium.' },
    placement: { status: 'PARTIALLY_SUPPORTED', sources: ['S61'], note: 'Tropica describes a 25–50 cm stem; stored Midground is consistent but not a source category.' },
    region: { status: 'PARTIALLY_SUPPORTED', sources: ['S61'], note: 'Tropica says the ‘Pink’ cultivar originated in South America; species-level range is consistent but the source is cultivar-scoped.' },
  },
  'plant:ambulia': {
    identity: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S19', 'S62'], note: 'GBIF and Tropica accept Limnophila sessiliflora; Ambulia is retained as an old trade name.' },
    light: { status: 'CONFLICT', sources: ['S62'], note: 'Tropica rates low light; stored Medium differs and is retained.' },
    co2: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S62'], note: 'Tropica rates CO2 low, matching stored Low.' },
    growth: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S62'], note: 'Tropica describes fast growth to 40 cm, matching stored Fast; the growth-rate field is blank.' },
    placement: { status: 'PARTIALLY_SUPPORTED', sources: ['S62'], note: 'Tropica describes a 40 cm stem planted in groups; stored Background is consistent but not a source category.' },
    region: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S62'], note: 'Tropica places it in South-East Asia/Asia.' },
  },
  'plant:limnobium-laevigatum': {
    identity: { status: 'PARTIALLY_SUPPORTED', sources: ['S19', 'S63'], note: 'GBIF treats Limnobium laevigatum as a synonym of Hydrocharis laevigata; the trade name is retained and the stored scientific name is not overwritten.' },
    light: { status: 'CONFLICT', sources: ['S63'], note: 'Tropica rates low light; stored Medium differs and is retained.' },
    co2: { status: 'PARTIALLY_SUPPORTED', sources: ['S63'], note: 'Tropica rates low CO2; stored None is a different category, retained.' },
    growth: { status: 'CONFLICT', sources: ['S63'], note: 'Tropica lists medium growth; stored Fast differs and is retained.' },
    placement: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S63'], note: 'Tropica describes a floating plant, matching stored Floating.' },
    region: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S63'], note: 'Tropica places it in South America.' },
  },
  'plant:ludwigia-repens': {
    identity: { status: 'PARTIALLY_SUPPORTED', sources: ['S19', 'S64'], note: 'GBIF accepts Ludwigia repens, but the care source is the ‘Rubin’ variety, so its values are variety-scoped.' },
    light: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S64'], note: 'Tropica rates medium light, matching stored Medium.' },
    co2: { status: 'PARTIALLY_SUPPORTED', sources: ['S64'], note: 'Tropica rates low CO2; stored Low-Medium is a broader category, retained.' },
    growth: { status: 'CONFLICT', sources: ['S64'], note: 'Tropica lists medium growth; stored Fast differs and is retained.' },
    placement: { status: 'PARTIALLY_SUPPORTED', sources: ['S64'], note: 'Tropica describes a 20–50 cm stem; stored Background is consistent but not a source category.' },
    region: { status: 'PARTIALLY_SUPPORTED', sources: ['S64'], note: 'Tropica describes the ‘Rubin’ variety as North American; stored Southeast Asia had no support and is replaced with that variety-scope caveat.' },
  },
  'plant:phyllanthus-fluitans': {
    identity: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S19', 'S65'], note: 'GBIF and Tropica accept Phyllanthus fluitans.' },
    light: { status: 'CONFLICT', sources: ['S65'], note: 'Tropica rates low light; stored Medium-High differs and is retained.' },
    co2: { status: 'PARTIALLY_SUPPORTED', sources: ['S65'], note: 'Tropica rates low CO2; stored None is a different category, retained.' },
    growth: { status: 'CONFLICT', sources: ['S65'], note: 'Tropica lists medium growth; stored Fast differs and is retained.' },
    placement: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S65'], note: 'Tropica describes a floating plant, matching stored Floating.' },
    region: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S65'], note: 'Tropica places it in the American tropics/South America.' },
  },
  'plant:plant-rotala-wallichii': {
    identity: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S19', 'S66'], note: 'GBIF and Tropica accept Rotala wallichii.' },
    light: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S66'], note: 'Tropica rates high light, matching stored High.' },
    co2: { status: 'CONFLICT', sources: ['S66'], note: 'Tropica rates high CO2; stored Medium differs and is retained.' },
    growth: { status: 'CONFLICT', sources: ['S66'], note: 'Tropica lists medium growth; stored Fast differs and is retained.' },
    placement: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S66'], note: 'Tropica says it is good as a background and midground plant, supporting stored Background.' },
    region: { status: 'PARTIALLY_SUPPORTED', sources: ['S66'], note: 'Tropica gives Origin: Asia; stored Southeast Asia is narrower and is retained as partial.' },
  },
  'plant:pogostemon-stellatus': {
    identity: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S19', 'S67'], note: 'GBIF and Tropica accept Pogostemon stellatus.' },
    light: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S67'], note: 'Tropica rates high light, matching stored High.' },
    co2: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S67'], note: 'Tropica rates high CO2, matching stored High.' },
    growth: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S67'], note: 'Tropica lists medium growth, matching stored Medium.' },
    placement: { status: 'PARTIALLY_SUPPORTED', sources: ['S67'], note: 'Tropica describes a 20–60 cm stem; stored Background is consistent but not a source category.' },
    region: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S67'], note: 'Tropica places it in Asia and Australia.' },
  },
  'plant:rotala-sp-hra': {
    identity: { status: 'PARTIALLY_SUPPORTED', sources: ['S19', 'S68'], note: 'Record is genus-level “Rotala sp. h’ra”; Tropica identifies it as Rotala rotundifolia ‘H’ra’ and says it is probably a variation. Alias added, but the stored scientific name is not overwritten and identification remains partial.' },
    light: { status: 'CONFLICT', sources: ['S68'], note: 'Tropica rates medium light; stored High differs and is retained.' },
    co2: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S68'], note: 'Tropica rates CO2 medium, matching stored Medium.' },
    growth: { status: 'NEEDS_EVIDENCE', sources: ['S68'], note: 'Tropica leaves growth rate blank; stored Fast remains unconfirmed.' },
    placement: { status: 'CONFLICT', sources: ['S68'], note: 'Tropica describes a midground cushion or foreground carpet; stored Background differs and is retained.' },
    region: { status: 'PARTIALLY_SUPPORTED', sources: ['S68'], note: 'Tropica gives Origin: Asia; stored Southeast Asia is narrower and retained as partial.' },
  },
  'plant:cabomba-caroliniana': {
    identity: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S19', 'S69'], note: 'GBIF and Wikipedia accept Cabomba caroliniana.' },
    light: { status: 'NEEDS_EVIDENCE', sources: ['S69'], note: 'The source gives no aquarium light category; stored Medium remains unconfirmed.' },
    co2: { status: 'NEEDS_EVIDENCE', sources: ['S69'], note: 'The source gives no CO2 category; stored Medium remains unconfirmed.' },
    growth: { status: 'NEEDS_EVIDENCE', sources: ['S69'], note: 'The source gives no growth-rate category; stored Fast remains unconfirmed.' },
    placement: { status: 'NEEDS_EVIDENCE', sources: ['S69'], note: 'The source gives no placement category; stored Background remains unconfirmed.' },
    region: { status: 'PARTIALLY_SUPPORTED', sources: ['S69'], note: 'Native to North and South America; the schema has no combined Americas value, so North America is recorded with that caveat.' },
  },
  'plant:flame-moss': {
    identity: { status: 'PARTIALLY_SUPPORTED', sources: ['S19', 'S76', 'S77'], note: 'Genus-level Taxiphyllum ‘Flame Moss’ trade form; the species is not resolved.' },
    light: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S76'], note: 'Tropica rates low light, matching stored Low; Buce gives a broader low-to-medium range.' },
    co2: { status: 'PARTIALLY_SUPPORTED', sources: ['S76', 'S77'], note: 'Tropica rates low CO2 and Buce calls it optional; stored None is a different category, retained.' },
    growth: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S76'], note: 'Tropica lists slow growth, matching stored Slow; Buce gives slow-to-moderate.' },
    placement: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S76'], note: 'Tropica recommends attaching it to small stones or tree roots.' },
    region: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S76'], note: 'Tropica lists Asia; Buce gives East and South Asia.' },
  },
  'plant:lemna-minor': {
    identity: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S19', 'S73'], note: 'GBIF and Glass Box Diaries accept Lemna minor.' },
    light: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S73'], note: 'Glass Box rates low light, matching stored Low.' },
    co2: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S73'], note: 'Glass Box says CO2 is not required, matching stored None.' },
    growth: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S73'], note: 'Glass Box rates fast to very fast, matching stored Very Fast.' },
    placement: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S73'], note: 'Glass Box describes a water-surface plant, matching stored Floating.' },
    region: { status: 'NEEDS_EVIDENCE', sources: ['S19'], note: 'The care source does not confirm the stored Cosmopolitan region; it remains unverified.' },
  },
  'plant:limnophila-aromatica': {
    identity: { status: 'PARTIALLY_SUPPORTED', sources: ['S19', 'S74'], note: 'GBIF accepts L. aromatica, but the guide notes genuine confusion with L. hippuridoides.' },
    light: { status: 'PARTIALLY_SUPPORTED', sources: ['S74'], note: 'The guide calls for medium-or-higher light; stored High is consistent but not a measured requirement.' },
    co2: { status: 'NEEDS_EVIDENCE', sources: ['S74'], note: 'The guide gives no CO2 category; stored High remains unconfirmed.' },
    growth: { status: 'PARTIALLY_SUPPORTED', sources: ['S74'], note: 'The guide calls it easy but tall and aggressive; stored Medium is not a source category.' },
    placement: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S74'], note: 'The guide says it is best used as a background plant.' },
    region: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S74'], note: 'The guide describes it as native to Asia.' },
  },
  'plant:ludwigia-arcuata': {
    identity: { status: 'PARTIALLY_SUPPORTED', sources: ['S19', 'S75'], note: 'GBIF accepts L. arcuata, but the guide notes confusion with L. brevipes.' },
    light: { status: 'PARTIALLY_SUPPORTED', sources: ['S75'], note: 'The guide requires sufficient light and reports PAR ranges; stored Medium-High is not converted from those values.' },
    co2: { status: 'PARTIALLY_SUPPORTED', sources: ['S75'], note: 'The guide says CO2 is necessary for coloration and dense growth; stored Medium is not a source category.' },
    growth: { status: 'PARTIALLY_SUPPORTED', sources: ['S75'], note: 'The guide calls it an easy background plant but gives no growth-rate category; stored Medium is unconfirmed.' },
    placement: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S75'], note: 'The guide says it is used as a mid/background plant.' },
    region: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S75'], note: 'The guide says it is native to the USA; stored Southeast Asia was unsupported and is replaced.' },
  },
  'plant:myriophyllum-aquaticum': {
    identity: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S19', 'S70'], note: 'GBIF and Wikipedia accept Myriophyllum aquaticum.' },
    light: { status: 'NEEDS_EVIDENCE', sources: ['S70'], note: 'The source gives no aquarium light category; stored Medium remains unconfirmed.' },
    co2: { status: 'NEEDS_EVIDENCE', sources: ['S70'], note: 'The source gives no CO2 category; stored Low remains unconfirmed.' },
    growth: { status: 'NEEDS_EVIDENCE', sources: ['S70'], note: 'The source gives no growth-rate category; stored Fast remains unconfirmed.' },
    placement: { status: 'NEEDS_EVIDENCE', sources: ['S70'], note: 'The source gives no placement category; stored Background remains unconfirmed.' },
    region: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S70'], note: 'The source says it is native to South America.' },
  },
  'plant:peacock-moss': {
    identity: { status: 'PARTIALLY_SUPPORTED', sources: ['S19', 'S78'], note: 'Genus-level Taxiphyllum ‘Peacock Moss’ trade form; the species is not resolved.' },
    light: { status: 'PARTIALLY_SUPPORTED', sources: ['S78'], note: 'Buce gives low-to-medium light; stored Low is within the lower end and is recorded as partial.' },
    co2: { status: 'PARTIALLY_SUPPORTED', sources: ['S78'], note: 'Buce calls CO2 optional; stored None is a different category, retained.' },
    growth: { status: 'PARTIALLY_SUPPORTED', sources: ['S78'], note: 'Buce gives slow-to-moderate growth; stored Medium is at the upper end and is recorded as partial.' },
    placement: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S78'], note: 'Buce describes hardscape attachment and foreground-carpet use.' },
    region: { status: 'PARTIALLY_SUPPORTED', sources: ['S78'], note: 'Buce gives Southeast Asia for a cultivated trade form, not a confirmed wild species range.' },
  },
  'plant:pistia-stratiotes': {
    identity: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S19', 'S72', 'S79'], note: 'GBIF, Wikipedia and Buce accept Pistia stratiotes.' },
    light: { status: 'PARTIALLY_SUPPORTED', sources: ['S79'], note: 'Buce gives low-to-high light; stored Medium is within the range and is recorded as partial.' },
    co2: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S79'], note: 'Buce says CO2 is not required, matching stored None.' },
    growth: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S79'], note: 'Buce lists fast growth, matching stored Fast.' },
    placement: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S79'], note: 'Buce describes water-surface placement, matching stored Floating.' },
    region: { status: 'PARTIALLY_SUPPORTED', sources: ['S72'], note: 'Native range is uncertain and probably pantropical; stored Europe was unsupported and is replaced with a cosmopolitan note.' },
  },
  'plant:sagittaria-platyphylla': {
    identity: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S19', 'S71', 'S80'], note: 'GBIF, Wikipedia and Buce accept Sagittaria platyphylla.' },
    light: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S80'], note: 'Buce gives low-to-medium light, matching stored Low-Medium.' },
    co2: { status: 'PARTIALLY_SUPPORTED', sources: ['S80'], note: 'Buce calls CO2 optional; stored None is a different category, retained.' },
    growth: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S80'], note: 'Buce lists moderate growth, matching stored Medium.' },
    placement: { status: 'CONFLICT', sources: ['S80'], note: 'Buce places it midground to background because of its 8–16 inch height; stored Foreground differs and is retained.' },
    region: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S71', 'S80'], note: 'Native to the southeastern United States; stored South America was unsupported and is replaced.' },
  },
  'plant:salvinia-cucullata': {
    identity: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S19', 'S81'], note: 'GBIF and Buce accept Salvinia cucullata.' },
    light: { status: 'PARTIALLY_SUPPORTED', sources: ['S81'], note: 'Buce gives low-to-high light; stored Low-Medium is within the range and is recorded as partial.' },
    co2: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S81'], note: 'Buce says CO2 is not required, matching stored None.' },
    growth: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S81'], note: 'Buce lists fast growth, matching stored Fast.' },
    placement: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S81'], note: 'Buce describes water-surface placement, matching stored Floating.' },
    region: { status: 'PARTIALLY_SUPPORTED', sources: ['S81'], note: 'Buce gives a cosmopolitan/Southeast Asian origin; stored blank is filled with Southeast Asia as a partial, source-scoped value.' },
  },
  'plant:plant-java-fern-narrow-leaf': {
    identity: { status: 'PARTIALLY_SUPPORTED', sources: ['S19', 'S82', 'S84'], note: 'GBIF accepts Microsorum pteropus; the record is the ‘Narrow’ cultivar, not the whole species; Buce gives the synonym Leptochilus pteropus.' },
    light: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S82'], note: 'Tropica rates low light, matching stored Low; Buce gives a broader low-to-medium range.' },
    co2: { status: 'PARTIALLY_SUPPORTED', sources: ['S82', 'S84'], note: 'Tropica rates low CO2 and Buce calls it not required but beneficial; stored None is a different category, retained.' },
    growth: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S82'], note: 'Tropica lists slow growth, matching stored Slow; Buce gives slow-to-moderate.' },
    placement: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S82'], note: 'Tropica says it attaches readily to roots and stones.' },
    region: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S82'], note: 'Tropica lists Asia; stored Southeast Asia is consistent.' },
  },
  'plant:plant-java-fern-windelov': {
    identity: { status: 'PARTIALLY_SUPPORTED', sources: ['S19', 'S83', 'S85'], note: 'GBIF accepts Microsorum pteropus; the record is the patented ‘Windeløv’ cultivar, not the whole species.' },
    light: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S83'], note: 'Tropica rates low light, matching stored Low; Buce gives a broader low-to-medium range.' },
    co2: { status: 'PARTIALLY_SUPPORTED', sources: ['S83', 'S85'], note: 'Tropica rates low CO2 and Buce calls it not required but beneficial; stored None is a different category, retained.' },
    growth: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S83'], note: 'Tropica lists slow growth, matching stored Slow.' },
    placement: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S83'], note: 'Tropica says to plant on stone or root and not cover the rhizome.' },
    region: { status: 'PARTIALLY_SUPPORTED', sources: ['S83'], note: 'Tropica gives Origin: Cultivar; stored Southeast Asia is cultivar/commercial provenance, not a confirmed wild range.' },
  },
  'invertebrate:neocaridina-davidi': {
    identity: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S19', 'S86'], note: 'GBIF and Wikipedia accept Neocaridina davidi; Cherry/Red Cherry Shrimp are trade names.' },
    group: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S19'], note: 'Decapoda, Atyidae; the stored shrimp group is supported.' },
    waterType: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S86', 'S97'], note: 'Freshwater species, matching stored freshwater.' },
    sizeCm: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S86'], note: 'Wikipedia gives 3–4 cm; stored 3 cm is within range.' },
    temperature: { status: 'PARTIALLY_SUPPORTED', sources: ['S101'], note: 'LiveAquaria gives about 16–27 °C; stored 20–28 °C is broader and retained.' },
    ph: { status: 'PARTIALLY_SUPPORTED', sources: ['S101'], note: 'LiveAquaria gives pH 6.6–7.0; stored 6.5–8 is broader and retained.' },
    diet: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S86', 'S97'], note: 'Omnivore, grazing algae/biofilm and prepared food, matching stored Omnivore.' },
    temperament: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S97', 'S101'], note: 'Peaceful, matching stored Peaceful; larger fish can still eat shrimp.' },
    difficulty: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S101'], note: 'LiveAquaria rates it easy, matching stored Beginner.' },
  },
  'invertebrate:caridina-multidentata': {
    identity: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S19', 'S87'], note: 'GBIF and Wikipedia accept Caridina multidentata; Amano/Yamato Shrimp are trade names.' },
    group: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S19'], note: 'Decapoda, Atyidae; stored shrimp group is supported.' },
    waterType: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S87', 'S95'], note: 'Freshwater adult, matching stored freshwater; larvae need salt water.' },
    sizeCm: { status: 'CONFLICT', sources: ['S87', 'S99'], note: 'Wikipedia gives 25–35 mm; LiveAquaria gives 2 in / ~5 cm. Stored 5 cm matches LiveAquaria but conflicts with the scientific range.' },
    temperature: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S87'], note: 'Wikipedia gives 18–28 °C, matching stored.' },
    ph: { status: 'PARTIALLY_SUPPORTED', sources: ['S99'], note: 'LiveAquaria gives pH 6.0–7.6; stored 6.5–7.5 is narrower and retained.' },
    diet: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S95', 'S99'], note: 'Omnivore, matching stored Omnivore.' },
    temperament: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S95', 'S99'], note: 'Peaceful, matching stored Peaceful.' },
    difficulty: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S99'], note: 'LiveAquaria rates it easy, matching stored Beginner.' },
  },
  'invertebrate:neritina-natalensis': {
    identity: { status: 'PARTIALLY_SUPPORTED', sources: ['S19', 'S88'], note: 'GBIF treats Neritina natalensis as a synonym of Vittina natalensis. Nomenclatural synonym, not a biological reidentification; trade name retained.' },
    group: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S19'], note: 'Gastropoda, Neritidae; stored snail group is supported.' },
    waterType: { status: 'PARTIALLY_SUPPORTED', sources: ['S88', 'S93'], note: 'Adults are kept in freshwater but reproduce in brackish/salt water; stored freshwater is adult-scope.' },
    sizeCm: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S88'], note: 'Wikipedia gives about 2.5 cm in the aquarium, matching stored.' },
    temperature: { status: 'PARTIALLY_SUPPORTED', sources: ['S88'], note: 'Wikipedia gives 22–26 °C; stored 20–28 °C is broader and retained.' },
    ph: { status: 'PARTIALLY_SUPPORTED', sources: ['S93'], note: 'Aquarium Co-Op says above 7.0; stored 7–8.5 is broader and retained.' },
    diet: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S88', 'S93'], note: 'Algae eater, matching stored Herbivore.' },
    temperament: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S93'], note: 'Peaceful, matching stored Peaceful.' },
    difficulty: { status: 'PARTIALLY_SUPPORTED', sources: ['S93'], note: 'The guide describes easy care but does not use a Beginner/Intermediate scale; stored Beginner is consistent, not a measured rating.' },
  },
  'invertebrate:vittina-natalensis': {
    identity: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S19', 'S88'], note: 'GBIF and Wikipedia accept Vittina natalensis; Neritina natalensis is a synonym and is added as an alias.' },
    group: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S19'], note: 'Gastropoda, Neritidae; stored snail group is supported.' },
    waterType: { status: 'PARTIALLY_SUPPORTED', sources: ['S88', 'S93'], note: 'Adults are kept in freshwater but reproduce in brackish/salt water; stored freshwater is adult-scope.' },
    sizeCm: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S88'], note: 'Wikipedia gives about 2.5 cm in the aquarium, matching stored.' },
    temperature: { status: 'PARTIALLY_SUPPORTED', sources: ['S88'], note: 'Wikipedia gives 22–26 °C; stored 20–28 °C is broader and retained.' },
    ph: { status: 'PARTIALLY_SUPPORTED', sources: ['S93'], note: 'Aquarium Co-Op says above 7.0; stored 7–8.5 is broader and retained.' },
    diet: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S88', 'S93'], note: 'Algae eater, matching stored Herbivore.' },
    temperament: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S93'], note: 'Peaceful, matching stored Peaceful.' },
    difficulty: { status: 'PARTIALLY_SUPPORTED', sources: ['S93'], note: 'The guide describes easy care but does not use a Beginner/Intermediate scale; stored Beginner is consistent, not a measured rating.' },
  },
  'invertebrate:pomacea-bridgesii': {
    identity: { status: 'PARTIALLY_SUPPORTED', sources: ['S19', 'S89', 'S94'], note: 'GBIF accepts P. bridgesii, but “mystery snail” covers both P. diffusa and P. bridgesii; the trade record may not resolve to one species.' },
    group: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S19'], note: 'Gastropoda, Ampullariidae; stored snail group is supported.' },
    waterType: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S89', 'S94'], note: 'Freshwater species, matching stored freshwater.' },
    sizeCm: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S94'], note: 'Aquarium Co-Op gives about 5 cm diameter, matching stored.' },
    temperature: { status: 'PARTIALLY_SUPPORTED', sources: ['S94'], note: 'The guide gives 21–26 °C; stored 20–28 °C is broader and retained.' },
    ph: { status: 'PARTIALLY_SUPPORTED', sources: ['S94'], note: 'The guide gives pH at least 7.2; stored 7–8.5 is broader and retained.' },
    diet: { status: 'CONFLICT', sources: ['S94'], note: 'The guide describes scavenging on fish food, dead animals and leaves, not strict herbivory; stored Herbivore conflicts and is retained.' },
    temperament: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S94'], note: 'Peaceful, matching stored Peaceful.' },
    difficulty: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S94'], note: 'The guide describes easy care, matching stored Beginner.' },
  },
  'invertebrate:melanoides-tuberculata': {
    identity: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S19', 'S90'], note: 'GBIF and Wikipedia accept Melanoides tuberculata.' },
    group: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S19'], note: 'Gastropoda, Thiaridae; stored snail group is supported.' },
    waterType: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S90'], note: 'Freshwater species, matching stored freshwater.' },
    sizeCm: { status: 'PARTIALLY_SUPPORTED', sources: ['S90'], note: 'Wikipedia gives 20–36 mm typical and up to 80 mm exceptional; stored 4 cm is above the typical lower range but within the exceptional range.' },
    temperature: { status: 'NEEDS_EVIDENCE', sources: ['S90'], note: 'The source gives no aquarium temperature category; stored 21–27 °C remains unconfirmed.' },
    ph: { status: 'NEEDS_EVIDENCE', sources: ['S90'], note: 'The source gives no aquarium pH category; stored 6.5–8 remains unconfirmed.' },
    diet: { status: 'PARTIALLY_SUPPORTED', sources: ['S90'], note: 'Wikipedia says algae and detritus; stored Omnivore is broader and is retained as partial.' },
    temperament: { status: 'NEEDS_EVIDENCE', sources: ['S90'], note: 'The source gives no temperament category; stored Peaceful remains unconfirmed.' },
    difficulty: { status: 'NEEDS_EVIDENCE', sources: ['S90'], note: 'The source gives no care-difficulty category; stored Beginner remains unconfirmed.' },
  },
  'invertebrate:anentome-helena': {
    identity: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S19', 'S91'], note: 'GBIF and Wikipedia accept Anentome helena; Clea helena is a synonym.' },
    group: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S19'], note: 'Gastropoda, Nassariidae; stored snail group is supported.' },
    waterType: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S91', 'S96'], note: 'Freshwater species, matching stored freshwater.' },
    sizeCm: { status: 'CONFLICT', sources: ['S91', 'S96', 'S100'], note: 'Wikipedia gives 18–32 mm and Aquarium Co-Op up to ~2.5 cm, while LiveAquaria gives 3 in / ~7.6 cm. Stored 2.5 cm matches the first two but conflicts with LiveAquaria.' },
    temperature: { status: 'PARTIALLY_SUPPORTED', sources: ['S96', 'S100'], note: 'Aquarium Co-Op gives 21–27 °C; LiveAquaria gives 68–74 °F (~20–23 °C); stored 20–28 °C spans both and is partial.' },
    ph: { status: 'CONFLICT', sources: ['S96', 'S100'], note: 'Aquarium Co-Op gives pH 7.2–8.0; LiveAquaria gives 6.5–7.5. Stored 6.5–8.5 spans both and is retained as a conflict.' },
    diet: { status: 'PARTIALLY_SUPPORTED', sources: ['S91', 'S100'], note: 'Wikipedia says carnivorous on worms/gastropods; LiveAquaria lists Omnivore. Stored Carnivore is supported by the biological source but not the commercial one.' },
    temperament: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S96', 'S100'], note: 'Peaceful toward non-prey animals, matching stored Peaceful, though it preys on snails.' },
    difficulty: { status: 'CONFLICT', sources: ['S96', 'S100'], note: 'Aquarium Co-Op describes easy care; LiveAquaria rates Moderate. Stored Beginner matches one source and conflicts with the other.' },
  },
  'invertebrate:lysmata-wurdemanni': {
    identity: { status: 'CONFLICT', sources: ['S19', 'S92', 'S102'], note: 'Taxonomic revisions show many traded “peppermint shrimp” are L. boggessi or other species; L. wurdemanni is a narrower western Atlantic species and may not be the animal sold.' },
    group: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S19'], note: 'Decapoda, Lysmatidae; stored shrimp group is supported.' },
    waterType: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S92', 'S102'], note: 'Marine species, matching stored saltwater.' },
    sizeCm: { status: 'CONFLICT', sources: ['S92', 'S98'], note: 'Wikipedia gives 7 cm; LiveAquaria gives 2 in / ~5 cm. Stored 5 cm matches LiveAquaria but conflicts with the scientific description.' },
    temperature: { status: 'PARTIALLY_SUPPORTED', sources: ['S98'], note: 'LiveAquaria gives 72–78 °F (~22–26 °C); stored 22–28 °C is broader and retained.' },
    ph: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S98'], note: 'LiveAquaria gives pH 8.1–8.4, matching stored.' },
    diet: { status: 'PARTIALLY_SUPPORTED', sources: ['S92', 'S98'], note: 'Wikipedia describes cleaner feeding on parasites/necrotic tissue/detritus; LiveAquaria lists Carnivore. Stored Scavenger is broader and partially supported.' },
    temperament: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S98'], note: 'LiveAquaria lists Peaceful, matching stored.' },
    difficulty: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S98'], note: 'LiveAquaria rates it easy, matching stored Beginner.' },
  },
  'invertebrate:entacmaea-quadricolor': {
    identity: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S19', 'S103'], note: 'GBIF, WoRMS and Wikipedia accept Entacmaea quadricolor.' },
    group: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S19'], note: 'Actiniaria, Actiniidae; stored anemone group is supported.' },
    waterType: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S103', 'S119'], note: 'Marine species, matching stored saltwater.' },
    sizeCm: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S103'], note: 'Wikipedia gives up to about 30 cm, matching stored 30 cm.' },
    temperature: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S116'], note: 'Aquarium Source gives 22–28 °C; stored 24–28 °C is within range.' },
    ph: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S116'], note: 'Aquarium Source gives pH 8.1–8.4, matching stored.' },
    diet: { status: 'PARTIALLY_SUPPORTED', sources: ['S103', 'S116'], note: 'Zooxanthellae/filter feeding plus meaty foods; stored Carnivore is partial, not the whole nutrition.' },
    temperament: { status: 'PARTIALLY_SUPPORTED', sources: ['S116'], note: 'Peaceful toward fish, but it stings adjacent corals; “peaceful” is not universal reef safety.' },
    difficulty: { status: 'PARTIALLY_SUPPORTED', sources: ['S116'], note: 'The guide describes anemone care but does not use an Intermediate scale; stored Intermediate is consistent, not a measured rating.' },
  },
  'invertebrate:hymenocera-picta': {
    identity: { status: 'PARTIALLY_SUPPORTED', sources: ['S19', 'S104', 'S111'], note: 'H. picta is accepted, but some authors split H. picta from H. elegans and trade identifications can differ.' },
    group: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S19'], note: 'Decapoda, Palaemonidae; stored shrimp group is supported.' },
    waterType: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S104', 'S119'], note: 'Marine species, matching stored saltwater.' },
    sizeCm: { status: 'CONFLICT', sources: ['S104', 'S111'], note: 'Wikipedia gives about 5 cm; LiveAquaria gives 1.5 in / ~3.8 cm. Stored 5 cm matches Wikipedia but conflicts with LiveAquaria.' },
    temperature: { status: 'PARTIALLY_SUPPORTED', sources: ['S111'], note: 'LiveAquaria gives 72–78 °F (~22–26 °C); stored 24–28 °C is broader and retained.' },
    ph: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S111'], note: 'LiveAquaria gives pH 8.1–8.4, matching stored.' },
    diet: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S104', 'S111'], note: 'Obligate starfish predator; stored Carnivore is supported.' },
    temperament: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S111'], note: 'LiveAquaria lists Peaceful, matching stored, though it eats starfish.' },
    difficulty: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S111'], note: 'LiveAquaria rates Moderate, consistent with stored Intermediate.' },
  },
  'invertebrate:tridacna-maxima': {
    identity: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S19', 'S105'], note: 'GBIF, WoRMS and Wikipedia accept Tridacna maxima.' },
    group: { status: 'CONFLICT', sources: ['S105'], note: 'The animal is a bivalve/clam, while the stored group is “other”; the stored value is retained and the conflict recorded.' },
    waterType: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S105', 'S119'], note: 'Marine species, matching stored saltwater.' },
    sizeCm: { status: 'PARTIALLY_SUPPORTED', sources: ['S105', 'S114', 'S115'], note: 'Sources give about 20 cm typical, under 8 in captivity, or 30–40 cm claims; stored 30 cm is within the wider claims but not a single agreed value.' },
    temperature: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S115'], note: 'Reeflings gives 24–28 °C, matching stored.' },
    ph: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S115'], note: 'Reeflings gives pH 8.1–8.4, matching stored.' },
    diet: { status: 'PARTIALLY_SUPPORTED', sources: ['S105', 'S115'], note: 'Zooxanthellae provide most nutrition; stored Photosynthetic is partial, not a complete feeding description.' },
    temperament: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S115'], note: 'Reeflings lists Peaceful, matching stored.' },
    difficulty: { status: 'CONFLICT', sources: ['S114', 'S115'], note: 'Saltwater Aquarium Blog says Moderate; Reeflings says Moderate-to-easy; stored Advanced is more conservative and is retained as a conflict.' },
  },
  'invertebrate:fromia-starfish': {
    identity: { status: 'PARTIALLY_SUPPORTED', sources: ['S19', 'S106'], note: 'F. nodosa is accepted, but it is difficult to distinguish from F. monilis and F. heffernani.' },
    group: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S19'], note: 'Valvatida, Goniasteridae; stored starfish group is supported.' },
    waterType: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S106', 'S119'], note: 'Marine species, matching stored saltwater.' },
    sizeCm: { status: 'CONFLICT', sources: ['S106'], note: 'Wikipedia gives a maximum of about 10 cm; stored 15 cm differs and is retained.' },
    temperature: { status: 'NEEDS_EVIDENCE', sources: ['S106'], note: 'The source gives no aquarium temperature category; stored 24–28 °C remains unconfirmed.' },
    ph: { status: 'NEEDS_EVIDENCE', sources: ['S106'], note: 'The source gives no aquarium pH category; stored 8–8.4 remains unconfirmed.' },
    diet: { status: 'PARTIALLY_SUPPORTED', sources: ['S106'], note: 'Bivalves, corals, detritus and microalgae; stored Scavenger is broader and partial.' },
    temperament: { status: 'NEEDS_EVIDENCE', sources: ['S106'], note: 'The source gives no temperament category; stored Peaceful remains unconfirmed.' },
    difficulty: { status: 'NEEDS_EVIDENCE', sources: ['S106'], note: 'The source gives no care-difficulty category; stored Beginner remains unconfirmed.' },
  },
  'invertebrate:holothuria': {
    identity: { status: 'PARTIALLY_SUPPORTED', sources: ['S19', 'S107'], note: 'The record is identified only to the genus Holothuria; no species-level identification is established.' },
    group: { status: 'PARTIALLY_SUPPORTED', sources: ['S107'], note: 'Holothuria is an echinoderm (sea cucumber), while the stored group is “worm”; the stored value is retained with that scope caveat.' },
    waterType: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S107', 'S119'], note: 'Marine genus, matching stored saltwater.' },
    difficulty: { status: 'CONFLICT', sources: ['S112'], note: 'LiveAquaria’s generic sea-cucumber listing is Expert Only; stored Intermediate is less conservative and is retained as a conflict.' },
  },
  'invertebrate:procambarus-clarkii-blue': {
    identity: { status: 'PARTIALLY_SUPPORTED', sources: ['S19', 'S108', 'S118'], note: 'P. clarkii is accepted, but the trade name “Blue Crayfish” may refer to P. alleni or a blue P. clarkii morph; the care source is P. alleni, so identification is partial.' },
    group: { status: 'CONFLICT', sources: ['S108'], note: 'The animal is a crayfish (Cambaridae), while the stored group is “shrimp”; the stored value is retained and the conflict recorded.' },
    waterType: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S108'], note: 'Freshwater species, matching stored freshwater.' },
    sizeCm: { status: 'NEEDS_EVIDENCE', sources: ['S108'], note: 'The P. clarkii source gives no aquarium adult size; the available blue-crayfish care page is for P. alleni and is not transferred. Stored 10 cm remains unconfirmed.' },
    temperature: { status: 'NEEDS_EVIDENCE', sources: ['S108'], note: 'No P. clarkii aquarium temperature category; stored 18–26 °C remains unconfirmed.' },
    ph: { status: 'NEEDS_EVIDENCE', sources: ['S108'], note: 'No P. clarkii aquarium pH category; stored 7–8 remains unconfirmed.' },
    diet: { status: 'NEEDS_EVIDENCE', sources: ['S108'], note: 'No P. clarkii aquarium diet category; stored Omnivore remains unconfirmed.' },
    temperament: { status: 'NEEDS_EVIDENCE', sources: ['S108'], note: 'No P. clarkii aquarium temperament category; stored Semi-aggressive remains unconfirmed.' },
    difficulty: { status: 'NEEDS_EVIDENCE', sources: ['S108'], note: 'No P. clarkii care-difficulty category; stored Beginner remains unconfirmed.' },
  },
  'invertebrate:perisesarma-bidens': {
    identity: { status: 'PARTIALLY_SUPPORTED', sources: ['S19', 'S109'], note: 'GBIF treats Perisesarma bidens as a synonym of Parasesarma bidens; the trade name is retained and the accepted name is added as an alias.' },
    group: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S19'], note: 'Decapoda, Sesarmidae; stored crab group is supported.' },
    waterType: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S113'], note: 'The care source describes a brackish species, matching stored brackish.' },
    sizeCm: { status: 'PARTIALLY_SUPPORTED', sources: ['S109', 'S113'], note: 'Wikipedia gives a leg span up to 100 mm and carapace up to 51 mm; the guide gives ~4 in. Stored 4 cm may be carapace rather than leg span, so the measurement basis is partial.' },
    temperature: { status: 'PARTIALLY_SUPPORTED', sources: ['S113'], note: 'The guide gives 70–88 °F (~21–31 °C); stored 24–28 °C is narrower and retained.' },
    ph: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S113'], note: 'The guide gives pH 7.5–8.5, matching stored.' },
    diet: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S113'], note: 'Omnivore, matching stored Omnivore.' },
    temperament: { status: 'PARTIALLY_SUPPORTED', sources: ['S113'], note: 'The guide calls the crab aggressive; stored Semi-aggressive is a softer category and is retained.' },
    difficulty: { status: 'CONFLICT', sources: ['S113'], note: 'The guide rates care as Difficult; stored Intermediate is less conservative and is retained as a conflict.' },
  },
  'invertebrate:tylomelania-spp': {
    identity: { status: 'PARTIALLY_SUPPORTED', sources: ['S19', 'S110'], note: 'The record is genus-level Tylomelania; the genus is accepted but no species is identified.' },
    group: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S19'], note: 'Gastropoda, Pachychilidae; stored snail group is supported.' },
    waterType: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S110'], note: 'Freshwater genus, matching stored freshwater.' },
    sizeCm: { status: 'PARTIALLY_SUPPORTED', sources: ['S117'], note: 'The guide gives up to 10–12 cm depending on species; stored 5 cm is plausible for some species but not genus-wide.' },
    temperature: { status: 'CONFLICT', sources: ['S117'], note: 'The guide gives 26–30 °C; stored 24–28 °C is lower and is retained as a conflict.' },
    ph: { status: 'PARTIALLY_SUPPORTED', sources: ['S117'], note: 'The guide gives pH 7.8–8.2 (tolerance 7.3–8.5); stored 7–8 is broader and partial.' },
    diet: { status: 'PARTIALLY_SUPPORTED', sources: ['S117'], note: 'Algae/omnivore diet with shell-health needs; stored Herbivore is partial.' },
    temperament: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S117'], note: 'The guide describes peaceful behaviour, matching stored.' },
    difficulty: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S117'], note: 'The guide describes easy keeping, matching stored Beginner.' },
  },
  'invertebrate:caridina-cantonensis': {
    identity: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S19', 'S120'], note: 'GBIF and Wikipedia accept Caridina cantonensis; Crystal Red and Bee Shrimp are trade/colour names.' },
    group: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S19'], note: 'Decapoda, Atyidae; stored shrimp group is supported.' },
    waterType: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S120'], note: 'Freshwater species, matching stored freshwater.' },
    sizeCm: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S128'], note: 'The Shrimp Farm gives up to 3 cm, matching stored.' },
    temperature: { status: 'PARTIALLY_SUPPORTED', sources: ['S120', 'S128'], note: 'Wikipedia gives 21–26 °C; The Shrimp Farm gives 20–23 °C; stored 20–24 °C spans them but is not a single agreed range.' },
    ph: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S128'], note: 'The Shrimp Farm gives pH 5.8–6.8, matching stored.' },
    diet: { status: 'PARTIALLY_SUPPORTED', sources: ['S120', 'S128'], note: 'Sources describe an omnivore eating biofilm, algae, vegetables and pellets; stored Detritivore is narrower.' },
    temperament: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S128'], note: 'Peaceful, matching stored.' },
    difficulty: { status: 'PARTIALLY_SUPPORTED', sources: ['S128'], note: 'The Shrimp Farm gives Intermediate-to-Advanced; stored Advanced is within the range but not the only rating.' },
  },
  'invertebrate:atya-gabonensis': {
    identity: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S19', 'S121'], note: 'GBIF and Wikipedia accept Atya gabonensis; Vampire/African Fan Shrimp are trade names.' },
    group: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S19'], note: 'Decapoda, Atyidae; stored shrimp group is supported.' },
    waterType: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S121'], note: 'Freshwater species, matching stored freshwater.' },
    sizeCm: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S121', 'S131'], note: 'Wikipedia gives 15 cm; Aquarium Breeder gives 12–15 cm; stored 15 cm matches.' },
    temperature: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S131'], note: 'Aquarium Breeder gives 22–28 °C, matching stored.' },
    ph: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S131'], note: 'Aquarium Breeder gives pH 6.8–7.2 optimum (tolerance 6.0–8.0); stored 6.5–7.5 is within tolerance.' },
    diet: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S121', 'S131'], note: 'Omnivorous filter feeder, matching stored Filter feeder.' },
    temperament: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S121', 'S131'], note: 'Peaceful and non-aggressive, matching stored.' },
    difficulty: { status: 'CONFLICT', sources: ['S131'], note: 'Aquarium Breeder rates keeping Easy-Medium; stored Advanced is more conservative and is retained as a conflict. Breeding is separately described as very difficult.' },
  },
  'invertebrate:planorbarius-corneus': {
    identity: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S19', 'S122'], note: 'GBIF and Wikipedia accept Planorbarius corneus.' },
    group: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S19'], note: 'Gastropoda, Planorbidae; stored snail group is supported.' },
    waterType: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S122'], note: 'Freshwater species, matching stored freshwater.' },
    sizeCm: { status: 'NEEDS_EVIDENCE', sources: ['S122'], note: 'The source gives no adult size; stored 3.5 cm remains unconfirmed.' },
    temperature: { status: 'PARTIALLY_SUPPORTED', sources: ['S129'], note: 'The Shrimp Farm gives 65–75 °F (~18–24 °C); stored 10–26 °C is broader and retained.' },
    ph: { status: 'NEEDS_EVIDENCE', sources: ['S122'], note: 'The source gives no aquarium pH; stored 6.5–8.5 remains unconfirmed.' },
    diet: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S129'], note: 'Opportunistic omnivore, matching stored Omnivore.' },
    temperament: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S129'], note: 'Peaceful, matching stored.' },
    difficulty: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S129'], note: 'Low-demand care, matching stored Beginner.' },
  },
  'invertebrate:lysmata-amboinensis': {
    identity: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S19', 'S123'], note: 'GBIF, WoRMS and Wikipedia accept Lysmata amboinensis.' },
    group: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S19'], note: 'Decapoda, Lysmatidae; stored shrimp group is supported.' },
    waterType: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S123', 'S119'], note: 'Marine species, matching stored saltwater.' },
    sizeCm: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S123'], note: 'Wikipedia gives 5–6 cm, matching stored 6 cm.' },
    temperature: { status: 'PARTIALLY_SUPPORTED', sources: ['S132'], note: 'LiveAquaria gives 72–78 °F (~22–26 °C); stored 24–28 °C is broader and retained.' },
    ph: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S132'], note: 'LiveAquaria gives pH 8.1–8.4, matching stored.' },
    diet: { status: 'CONFLICT', sources: ['S123', 'S132'], note: 'Wikipedia describes an omnivore eating parasites/dead tissue; LiveAquaria lists Carnivore. Stored Omnivore matches Wikipedia but conflicts with the commercial profile.' },
    temperament: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S123', 'S132'], note: 'Peaceful, matching stored.' },
    difficulty: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S132'], note: 'LiveAquaria rates it easy, matching stored Beginner.' },
  },
  'invertebrate:stenopus-hispidus': {
    identity: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S19', 'S124'], note: 'GBIF, WoRMS and Wikipedia accept Stenopus hispidus; the LiveAquaria listing is a yellow colour form.' },
    group: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S19'], note: 'Decapoda, Stenopodidae; stored shrimp group is supported.' },
    waterType: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S124', 'S119'], note: 'Marine species, matching stored saltwater.' },
    sizeCm: { status: 'CONFLICT', sources: ['S124', 'S133'], note: 'Wikipedia gives about 60 mm; LiveAquaria gives 1.5 in / ~3.8 cm; stored 7 cm differs from both and is retained.' },
    temperature: { status: 'PARTIALLY_SUPPORTED', sources: ['S133'], note: 'LiveAquaria gives 72–78 °F (~22–26 °C); stored 22–27 °C is broader and retained.' },
    ph: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S133'], note: 'LiveAquaria gives pH 8.1–8.4; stored 8–8.4 spans it.' },
    diet: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S133'], note: 'Carnivore, matching stored.' },
    temperament: { status: 'CONFLICT', sources: ['S133'], note: 'LiveAquaria lists Peaceful; stored Semi-aggressive is more cautious and is retained as a conflict. The species can be territorial.' },
    difficulty: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S133'], note: 'LiveAquaria rates it easy, matching stored Beginner.' },
  },
  'invertebrate:mithraculus-sculptus': {
    identity: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S19', 'S125'], note: 'GBIF, WoRMS and Wikipedia accept Mithraculus sculptus.' },
    group: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S19'], note: 'Decapoda, Mithracidae; stored crab group is supported.' },
    waterType: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S125', 'S119'], note: 'Marine species, matching stored saltwater.' },
    sizeCm: { status: 'CONFLICT', sources: ['S125', 'S134'], note: 'Wikipedia gives about 4 cm carapace length; LiveAquaria gives 2.5 in / ~6.4 cm maximum; stored 5 cm falls between and is retained.' },
    temperature: { status: 'PARTIALLY_SUPPORTED', sources: ['S134'], note: 'LiveAquaria gives 72–78 °F (~22–26 °C); stored 24–28 °C is broader and retained.' },
    ph: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S134'], note: 'LiveAquaria gives pH 8.1–8.4, matching stored.' },
    diet: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S134'], note: 'Omnivore including bubble algae and meaty foods, matching stored.' },
    temperament: { status: 'CONFLICT', sources: ['S134'], note: 'LiveAquaria lists Semi-Aggressive; stored Peaceful is less cautious and is retained as a conflict.' },
    difficulty: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S134'], note: 'LiveAquaria rates it easy, matching stored Beginner.' },
  },
  'invertebrate:mespilia-globulus': {
    identity: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S19', 'S126'], note: 'GBIF, WoRMS and Wikipedia accept Mespilia globulus.' },
    group: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S19'], note: 'Camarodonta, Temnopleuridae; stored urchin group is supported.' },
    waterType: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S126', 'S119'], note: 'Marine species, matching stored saltwater.' },
    sizeCm: { status: 'CONFLICT', sources: ['S126', 'S135'], note: 'Wikipedia gives up to about 5 cm test diameter; LiveAquaria gives 3 in / ~7.6 cm maximum; stored 7 cm differs and is retained.' },
    temperature: { status: 'PARTIALLY_SUPPORTED', sources: ['S135'], note: 'LiveAquaria gives 72–78 °F (~22–26 °C); stored 23–28 °C is broader and retained.' },
    ph: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S135'], note: 'LiveAquaria gives pH 8.1–8.4, matching stored.' },
    diet: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S135'], note: 'Herbivore, matching stored.' },
    temperament: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S135'], note: 'Peaceful, matching stored.' },
    difficulty: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S135'], note: 'LiveAquaria rates it easy, matching stored Beginner.' },
  },
  'invertebrate:sabellastarte-magnifica': {
    identity: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S19', 'S127'], note: 'GBIF, WoRMS and Wikipedia accept Sabellastarte magnifica.' },
    group: { status: 'PARTIALLY_SUPPORTED', sources: ['S127'], note: 'The animal is a polychaete worm, while the stored group is “other”; the stored value is retained with that scope caveat.' },
    waterType: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S127', 'S119'], note: 'Marine species, matching stored saltwater.' },
    sizeCm: { status: 'PARTIALLY_SUPPORTED', sources: ['S127', 'S136'], note: 'Wikipedia gives 10 cm body with a crown up to 15 cm; LiveAquaria gives a generic 7 in radiole; stored 8 cm is between the measurements.' },
    temperature: { status: 'PARTIALLY_SUPPORTED', sources: ['S136'], note: 'LiveAquaria gives 72–78 °F (~22–26 °C); stored 24–28 °C is broader and retained.' },
    ph: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S136'], note: 'LiveAquaria gives pH 8.1–8.4, matching stored.' },
    diet: { status: 'PARTIALLY_SUPPORTED', sources: ['S127', 'S136'], note: 'Species source describes filter feeding; the generic LiveAquaria listing says Omnivore. Stored Filter feeder is supported by the species source.' },
    temperament: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S136'], note: 'Peaceful, matching stored.' },
    difficulty: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S136'], note: 'LiveAquaria rates it easy, matching stored Beginner.' },
  },
  'invertebrate:caridina-babaulti': {
    identity: { status: 'PARTIALLY_SUPPORTED', sources: ['S19', 'S137', 'S153'], note: 'GBIF accepts Caridina babaulti, but the care source warns that several shrimp sold as “Babaulti” may not be the same species (Caridina cf. babaulti).' },
    group: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S19'], note: 'Decapoda, Atyidae; stored shrimp group is supported.' },
    waterType: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S137'], note: 'Freshwater species, matching stored freshwater.' },
    sizeCm: { status: 'NEEDS_EVIDENCE', sources: ['S137'], note: 'The source gives no adult size; stored 2.5 cm remains unconfirmed.' },
    temperature: { status: 'PARTIALLY_SUPPORTED', sources: ['S137', 'S153'], note: 'The source gives ~18–28 °C; stored 20–26 °C is narrower and retained.' },
    ph: { status: 'PARTIALLY_SUPPORTED', sources: ['S137'], note: 'The source gives pH 6.5–8.0; stored 6.5–7.5 is narrower and retained.' },
    diet: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S137'], note: 'Omnivore with a detritivore preference, matching stored Omnivore.' },
    temperament: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S137'], note: 'Peaceful/shy, matching stored Peaceful.' },
    difficulty: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S137'], note: 'The source rates it Easy, matching stored Beginner.' },
  },
  'invertebrate:palaemon-paludosus': {
    identity: { status: 'PARTIALLY_SUPPORTED', sources: ['S19', 'S138', 'S139'], note: 'GBIF and Wikipedia accept Palaemon paludosus (Palaemonetes synonym), but “ghost shrimp” is applied to several translucent species.' },
    group: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S19'], note: 'Decapoda, Palaemonidae; stored shrimp group is supported.' },
    waterType: { status: 'PARTIALLY_SUPPORTED', sources: ['S138'], note: 'Freshwater or slightly brackish; stored freshwater is the adult aquarium scope.' },
    sizeCm: { status: 'CONFLICT', sources: ['S138'], note: 'Wikipedia gives up to about 2.5 cm; stored 4 cm differs and is retained.' },
    temperature: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S139'], note: 'The Shrimp Farm gives 18–28 °C, matching stored.' },
    ph: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S139'], note: 'The Shrimp Farm gives pH 6.5–8.0, matching stored.' },
    diet: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S139'], note: 'Scavenging omnivore, matching stored Omnivore.' },
    temperament: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S139'], note: 'Peaceful, matching stored; larger fish can still eat it.' },
    difficulty: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S139'], note: 'The source rates it Easy, matching stored Beginner.' },
  },
  'invertebrate:limnopilos-naiyanetri': {
    identity: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S19', 'S140'], note: 'GBIF and Wikipedia accept Limnopilos naiyanetri.' },
    group: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S19'], note: 'Decapoda, Hymenosomatidae; stored crab group is supported.' },
    waterType: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S140'], note: 'Freshwater species, matching stored freshwater.' },
    sizeCm: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S140'], note: 'Wikipedia gives a 1 cm carapace, matching stored.' },
    temperature: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S141'], note: 'Aquarium Source gives 22–28 °C; stored 21–28 °C is within range.' },
    ph: { status: 'PARTIALLY_SUPPORTED', sources: ['S141'], note: 'Aquarium Source gives pH 6.5–8.0; stored 6.5–7.5 is narrower and retained.' },
    diet: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S141'], note: 'Docile scavenger, matching stored Omnivore.' },
    temperament: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S141'], note: 'Docile, matching stored Peaceful.' },
    difficulty: { status: 'PARTIALLY_SUPPORTED', sources: ['S140', 'S141'], note: 'Sources note husbandry information is scarce and the crab is sensitive; stored Intermediate is plausible but not a measured rating.' },
  },
  'invertebrate:nassarius-spp': {
    identity: { status: 'PARTIALLY_SUPPORTED', sources: ['S19', 'S142'], note: 'The record is genus-level Nassarius; no species-level identification is established.' },
    group: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S19'], note: 'Gastropoda, Nassariidae; stored snail group is supported.' },
    waterType: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S142'], note: 'Marine genus, matching stored saltwater.' },
    sizeCm: { status: 'CONFLICT', sources: ['S143'], note: 'LiveAquaria gives 1/2 in / ~1.3 cm; stored 2 cm differs and is retained.' },
    temperature: { status: 'PARTIALLY_SUPPORTED', sources: ['S143'], note: 'LiveAquaria gives ~22–26 °C; stored 24–28 °C is broader and retained.' },
    ph: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S143'], note: 'LiveAquaria gives pH 8.1–8.4, matching stored.' },
    diet: { status: 'PARTIALLY_SUPPORTED', sources: ['S142', 'S143'], note: 'Wikipedia describes scavenging on carrion; LiveAquaria lists Carnivore. Stored Scavenger is broader and partial.' },
    temperament: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S143'], note: 'Peaceful, matching stored.' },
    difficulty: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S143'], note: 'LiveAquaria rates it easy, matching stored Beginner.' },
  },
  'invertebrate:trochus-snail': {
    identity: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S19', 'S144'], note: 'GBIF and Wikipedia accept Trochus maculatus.' },
    group: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S19'], note: 'Gastropoda, Trochidae; stored snail group is supported.' },
    waterType: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S144'], note: 'Marine species, matching stored saltwater.' },
    sizeCm: { status: 'CONFLICT', sources: ['S144', 'S145'], note: 'Wikipedia gives a 25–65 mm shell; stored 2 cm is below the usual range and is retained as a conflict.' },
    temperature: { status: 'PARTIALLY_SUPPORTED', sources: ['S145'], note: 'The care source gives 23–26 °C; stored 24–28 °C is broader and retained.' },
    ph: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S145'], note: 'The care source gives pH 8.1–8.4; stored 8–8.4 spans it.' },
    diet: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S145'], note: 'Herbivorous algae grazer, matching stored Herbivore.' },
    temperament: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S145'], note: 'Peaceful, matching stored.' },
    difficulty: { status: 'PARTIALLY_SUPPORTED', sources: ['S145'], note: 'The care source rates easy-medium; stored Beginner is more optimistic and is retained as partial.' },
  },
  'invertebrate:lysmata-debelius': {
    identity: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S19', 'S146'], note: 'GBIF, WoRMS and Wikipedia accept Lysmata debelius; L. splendida is a closely related species.' },
    group: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S19'], note: 'Decapoda, Lysmatidae; stored shrimp group is supported.' },
    waterType: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S146'], note: 'Marine species, matching stored saltwater.' },
    sizeCm: { status: 'CONFLICT', sources: ['S146', 'S147'], note: 'Wikipedia gives up to 3 cm; LiveAquaria gives 2 in / ~5 cm; stored 5 cm matches the commercial value but conflicts with the scientific description.' },
    temperature: { status: 'PARTIALLY_SUPPORTED', sources: ['S147'], note: 'LiveAquaria gives ~22–26 °C; stored 24–28 °C is broader and retained.' },
    ph: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S147'], note: 'LiveAquaria gives pH 8.1–8.4, matching stored.' },
    diet: { status: 'CONFLICT', sources: ['S147'], note: 'LiveAquaria lists Carnivore; stored Omnivore is retained as a conflict.' },
    temperament: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S147'], note: 'Peaceful, matching stored.' },
    difficulty: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S147'], note: 'LiveAquaria rates it easy, matching stored Beginner.' },
  },
  'invertebrate:chocolate-chip-starfish': {
    identity: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S19', 'S148'], note: 'GBIF and Wikipedia accept Protoreaster nodosus.' },
    group: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S19'], note: 'Valvatida, Oreasteridae; stored starfish group is supported.' },
    waterType: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S148'], note: 'Marine species, matching stored saltwater.' },
    sizeCm: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S148'], note: 'Wikipedia gives up to about 30 cm; stored 25 cm is within range.' },
    temperature: { status: 'PARTIALLY_SUPPORTED', sources: ['S149'], note: 'The care source gives 24–27 °C; stored 24–28 °C is slightly broader and retained.' },
    ph: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S149'], note: 'The care source gives pH 8.1–8.4; stored 8–8.4 spans it.' },
    diet: { status: 'PARTIALLY_SUPPORTED', sources: ['S149'], note: 'Mostly carnivore/omnivore and known to eat corals; stored Scavenger is partial.' },
    temperament: { status: 'PARTIALLY_SUPPORTED', sources: ['S149'], note: 'Non-aggressive toward fish but explicitly “Reef Safe: No”; stored Peaceful is only a fish-temperament statement.' },
    difficulty: { status: 'PARTIALLY_SUPPORTED', sources: ['S149'], note: 'The care source rates easy-medium; stored Beginner is more optimistic and retained as partial.' },
  },
  'invertebrate:pencil-urchin': {
    identity: { status: 'PARTIALLY_SUPPORTED', sources: ['S19', 'S150', 'S152'], note: 'GBIF/WoRMS/Wikipedia accept Heterocentrotus mamillatus, but the trade name “Pencil Urchin” also refers to Eucidaris; the LiveAquaria profile is not species-confirmed.' },
    group: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S19'], note: 'Camarodonta, Echinometridae; stored urchin group is supported.' },
    waterType: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S150'], note: 'Marine species, matching stored saltwater.' },
    sizeCm: { status: 'PARTIALLY_SUPPORTED', sources: ['S150', 'S151'], note: 'Wikipedia gives a test over 8 cm with spines up to 10 cm; Reeflings gives about 10 cm; stored 15 cm may include spines and is partial.' },
    temperature: { status: 'PARTIALLY_SUPPORTED', sources: ['S151'], note: 'Reeflings gives 22–27 °C; stored 24–28 °C is broader and retained.' },
    ph: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S151'], note: 'Reeflings gives pH 8.1–8.4; stored 8–8.4 spans it.' },
    diet: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S151'], note: 'Herbivore grazing algae, matching stored.' },
    temperament: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S151'], note: 'Peaceful, matching stored.' },
    difficulty: { status: 'PARTIALLY_SUPPORTED', sources: ['S151'], note: 'Reeflings gives moderate-to-easy; stored Beginner is more optimistic and retained as partial.' },
  },
  'invertebrate:caridina-dennerli': {
    identity: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S19', 'S154'], note: 'GBIF and Wikipedia accept Caridina dennerli.' },
    group: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S19'], note: 'Decapoda, Atyidae; stored shrimp group is supported.' },
    waterType: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S154'], note: 'Freshwater species, matching stored freshwater.' },
    sizeCm: { status: 'PARTIALLY_SUPPORTED', sources: ['S154', 'S160'], note: 'Wikipedia gives up to 2.5 cm; stored 2 cm is close but not the maximum.' },
    temperature: { status: 'PARTIALLY_SUPPORTED', sources: ['S160'], note: 'The care source gives 28–30 °C; stored 26–30 °C extends lower and is retained as partial.' },
    ph: { status: 'PARTIALLY_SUPPORTED', sources: ['S160'], note: 'The care source gives pH 7.8–8.5; stored 7.5–8.5 is broader and retained.' },
    diet: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S154', 'S160'], note: 'Detritus/omnivore feeding, matching stored Omnivore as a broad category.' },
    temperament: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S160'], note: 'Peaceful, matching stored.' },
    difficulty: { status: 'PARTIALLY_SUPPORTED', sources: ['S160'], note: 'The care source rates it very hard; stored Advanced is less severe and is retained as partial.' },
  },
  'invertebrate:atyopsis-moluccensis': {
    identity: { status: 'PARTIALLY_SUPPORTED', sources: ['S19', 'S161'], note: 'GBIF accepts A. moluccensis, but “bamboo shrimp” can also refer to A. spinipes.' },
    group: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S19'], note: 'Decapoda, Atyidae; stored shrimp group is supported.' },
    waterType: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S161'], note: 'Freshwater species, matching stored freshwater.' },
    sizeCm: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S161'], note: 'The care source gives 3–4 in (~7.6–10 cm); stored 8 cm is within range.' },
    temperature: { status: 'PARTIALLY_SUPPORTED', sources: ['S161'], note: 'The care source gives ~22–28 °C; stored 23–29 °C extends higher and is retained as partial.' },
    ph: { status: 'PARTIALLY_SUPPORTED', sources: ['S161'], note: 'The care source gives pH 6.5–7.5; stored 6.5–7.8 is broader and retained.' },
    diet: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S161'], note: 'Filter feeder, matching stored.' },
    temperament: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S161'], note: 'Peaceful, matching stored.' },
    difficulty: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S161'], note: 'The care source rates it Intermediate, matching stored.' },
  },
  'invertebrate:geosesarma-dennerle': {
    identity: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S19', 'S155'], note: 'GBIF and Wikipedia accept Geosesarma dennerle; it is one of several species sold as vampire crab.' },
    group: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S19'], note: 'Decapoda, Sesarmidae; stored crab group is supported.' },
    waterType: { status: 'PARTIALLY_SUPPORTED', sources: ['S162'], note: 'It is a terrestrial/freshwater crab needing a humid land-and-water setup; stored freshwater is partial.' },
    sizeCm: { status: 'PARTIALLY_SUPPORTED', sources: ['S162'], note: 'The care source gives ~2.5 cm carapace / ~5 cm leg span; stored 3 cm falls between the measurements.' },
    temperature: { status: 'PARTIALLY_SUPPORTED', sources: ['S162'], note: 'The care source gives ~21–28 °C; stored 22–26 °C is narrower and retained.' },
    ph: { status: 'PARTIALLY_SUPPORTED', sources: ['S162'], note: 'The care source gives pH 7.5–8.0; stored 7–8 is broader and retained.' },
    diet: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S162'], note: 'Omnivore, matching stored.' },
    temperament: { status: 'CONFLICT', sources: ['S162'], note: 'The care source says vampire crabs can show aggression toward other creatures; stored Peaceful is retained as a conflict.' },
    difficulty: { status: 'PARTIALLY_SUPPORTED', sources: ['S162'], note: 'The care source rates it Easy; stored Intermediate is more conservative and is retained as partial.' },
  },
  'invertebrate:astraea-snail': {
    identity: { status: 'PARTIALLY_SUPPORTED', sources: ['S19', 'S163'], note: 'GBIF treats Astraea tecta as a synonym of Lithopoma tectum; the trade name is retained and the accepted name is added as an alias.' },
    group: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S19'], note: 'Gastropoda, Turbinidae; stored snail group is supported.' },
    waterType: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S163'], note: 'Marine species, matching stored saltwater.' },
    sizeCm: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S163'], note: 'LiveAquaria gives max 1 in / ~2.5 cm; stored 2 cm is close to that maximum.' },
    temperature: { status: 'PARTIALLY_SUPPORTED', sources: ['S163'], note: 'LiveAquaria gives ~22–26 °C; stored 24–28 °C is broader and retained.' },
    ph: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S163'], note: 'LiveAquaria gives pH 8.1–8.4; stored 8–8.4 spans it.' },
    diet: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S163'], note: 'Herbivorous algae grazer, matching stored Herbivore.' },
    temperament: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S163'], note: 'Peaceful, matching stored.' },
    difficulty: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S163'], note: 'LiveAquaria rates it easy, matching stored Beginner.' },
  },
  'invertebrate:cerith-snail': {
    identity: { status: 'PARTIALLY_SUPPORTED', sources: ['S19', 'S156'], note: 'The record is genus-level Cerithium; no species-level identification is established.' },
    group: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S19'], note: 'Gastropoda, Cerithiidae; stored snail group is supported.' },
    waterType: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S156'], note: 'Marine genus, matching stored saltwater.' },
    difficulty: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S164'], note: 'LiveAquaria rates the generic Cerith easy, matching stored Beginner; this is genus-level context.' },
  },
  'invertebrate:paguristes-cadenati': {
    identity: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S19', 'S157'], note: 'GBIF and Wikipedia accept Paguristes cadenati.' },
    group: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S19'], note: 'Decapoda, Diogenidae; stored crab group is supported.' },
    waterType: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S157'], note: 'Marine species, matching stored saltwater.' },
    sizeCm: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S157', 'S166'], note: 'Wikipedia gives about 3 cm; Fancy Reef gives 1–1.5 in; stored 3 cm matches Wikipedia.' },
    temperature: { status: 'PARTIALLY_SUPPORTED', sources: ['S166'], note: 'Fancy Reef gives ~24–27 °C; stored 24–28 °C is slightly broader and retained.' },
    ph: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S166'], note: 'Fancy Reef gives pH 8.1–8.4, matching stored.' },
    diet: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S165', 'S166'], note: 'Film algae, detritus, leftover food and carrion; stored Scavenger is supported.' },
    temperament: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S165', 'S166'], note: 'Usually peaceful but opportunistic, matching stored Peaceful with that caveat.' },
    difficulty: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S166'], note: 'Fancy Reef rates it easy, matching stored Beginner.' },
  },
  'invertebrate:phymanthus-crucifer': {
    identity: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S19', 'S158'], note: 'GBIF and Wikipedia accept Phymanthus crucifer.' },
    group: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S19'], note: 'Actiniaria, Phymanthidae; stored anemone group is supported.' },
    waterType: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S158'], note: 'Marine species, matching stored saltwater.' },
    sizeCm: { status: 'PARTIALLY_SUPPORTED', sources: ['S158', 'S167'], note: 'Wikipedia gives a disk up to ~15 cm; LiveAquaria gives 8 in / ~20 cm; stored 10 cm is below both and is partial.' },
    temperature: { status: 'PARTIALLY_SUPPORTED', sources: ['S167'], note: 'LiveAquaria gives ~22–26 °C; stored 24–27 °C extends higher and is retained.' },
    ph: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S167'], note: 'LiveAquaria gives pH 8.1–8.4, matching stored.' },
    diet: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S167'], note: 'Carnivore, matching stored.' },
    temperament: { status: 'PARTIALLY_SUPPORTED', sources: ['S167'], note: 'LiveAquaria calls it Semi-Aggressive; stored Aggressive is more severe and is retained as partial/conflict.' },
    difficulty: { status: 'PARTIALLY_SUPPORTED', sources: ['S167'], note: 'LiveAquaria rates Moderate; stored Beginner is more optimistic and is retained as partial.' },
  },
  'invertebrate:brittle-star': {
    identity: { status: 'PARTIALLY_SUPPORTED', sources: ['S19', 'S159'], note: 'The record is genus-level Ophiocoma; no species-level identification is established.' },
    group: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S19'], note: 'Ophiuroidea, Ophiocomidae; stored starfish group is supported.' },
    waterType: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S159'], note: 'Marine genus, matching stored saltwater.' },
    difficulty: { status: 'PARTIALLY_SUPPORTED', sources: ['S168'], note: 'The generic Ophiuroidea guide rates moderate care; stored Beginner is more optimistic and is retained as partial.' },
  },
  'invertebrate:caridina-cantonensis-blue-bolt': {
    identity: { status: 'PARTIALLY_SUPPORTED', sources: ['S19', 'S120', 'S169'], note: 'C. cantonensis is accepted; Blue Bolt is a colour/trade form within the bee-shrimp complex with unresolved colour-form taxonomy.' },
    group: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S19'], note: 'Decapoda, Atyidae; stored shrimp group is supported.' },
    waterType: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S120'], note: 'Freshwater species, matching stored freshwater.' },
    sizeCm: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S169'], note: 'The care source gives 2.5–3 cm, matching stored 2.5 cm.' },
    temperature: { status: 'PARTIALLY_SUPPORTED', sources: ['S169'], note: 'The care source gives 20–22 °C; stored 20–24 °C extends higher and is retained as partial.' },
    ph: { status: 'PARTIALLY_SUPPORTED', sources: ['S169'], note: 'The care source gives pH 6.0–6.8; stored 6–6.5 is narrower and retained.' },
    diet: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S169'], note: 'Algae/omnivore, matching stored Omnivore.' },
    temperament: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S169'], note: 'Peaceful, matching stored.' },
    difficulty: { status: 'CONFLICT', sources: ['S169'], note: 'The care source rates keeping Medium; stored Expert is more cautious and is retained as a conflict.' },
  },
  'invertebrate:caridina-cantonensis-king-kong': {
    identity: { status: 'PARTIALLY_SUPPORTED', sources: ['S19', 'S120', 'S170', 'S171'], note: 'C. cantonensis is accepted; King Kong/Black King Kong is a colour/trade form, not a separate species.' },
    group: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S19'], note: 'Decapoda, Atyidae; stored shrimp group is supported.' },
    waterType: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S120'], note: 'Freshwater species, matching stored freshwater.' },
    sizeCm: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S170'], note: 'The care source gives 2.5–3 cm, matching stored 2.5 cm.' },
    temperature: { status: 'PARTIALLY_SUPPORTED', sources: ['S171'], note: 'AquaAnswers gives ~20–23 °C; stored 20–24 °C is broader and retained.' },
    ph: { status: 'PARTIALLY_SUPPORTED', sources: ['S171'], note: 'AquaAnswers gives pH 5.5–6.5; stored 6–6.5 is narrower and retained.' },
    diet: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S170', 'S171'], note: 'Biofilm, algae, leaves and prepared foods; stored Omnivore is supported as a broad category.' },
    temperament: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S170'], note: 'Peaceful, matching stored.' },
    difficulty: { status: 'PARTIALLY_SUPPORTED', sources: ['S170'], note: 'The care source rates keeping Medium; stored Expert is more cautious and is retained as partial.' },
  },
  'invertebrate:caridina-cantonensis-taiwan-bee': {
    identity: { status: 'PARTIALLY_SUPPORTED', sources: ['S19', 'S120', 'S170'], note: 'C. cantonensis is accepted; Taiwan Bee is a colour/trade form within the bee-shrimp complex.' },
    group: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S19'], note: 'Decapoda, Atyidae; stored shrimp group is supported.' },
    waterType: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S120'], note: 'Freshwater species, matching stored freshwater.' },
    sizeCm: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S170'], note: 'The care source gives 2.5–3 cm, matching stored 2.5 cm.' },
    temperature: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S170'], note: 'The care source gives 20–24 °C, matching stored.' },
    ph: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S170'], note: 'The care source gives pH 6.0–6.8, matching stored.' },
    diet: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S170'], note: 'Algae/omnivore, matching stored Omnivore.' },
    temperament: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S170'], note: 'Peaceful, matching stored.' },
    difficulty: { status: 'PARTIALLY_SUPPORTED', sources: ['S170'], note: 'The care source rates keeping Medium; stored Advanced is more cautious and is retained as partial.' },
  },
  'invertebrate:neocaridina-blue-diamond': {
    identity: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S19', 'S86'], note: 'GBIF and Wikipedia accept Neocaridina davidi; Blue Diamond is a colour/trade form.' },
    group: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S19'], note: 'Decapoda, Atyidae; stored shrimp group is supported.' },
    waterType: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S86'], note: 'Freshwater species, matching stored freshwater.' },
    sizeCm: { status: 'PARTIALLY_SUPPORTED', sources: ['S86'], note: 'Wikipedia gives 3–4 cm; stored 2.5 cm is below the range and is retained as partial.' },
    temperature: { status: 'PARTIALLY_SUPPORTED', sources: ['S101'], note: 'LiveAquaria gives ~16–27 °C; stored 18–26 °C is narrower and retained.' },
    ph: { status: 'PARTIALLY_SUPPORTED', sources: ['S101'], note: 'LiveAquaria gives pH 6.6–7.0; stored 6.5–7.5 is broader and retained.' },
    diet: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S86', 'S97'], note: 'Omnivore, matching stored.' },
    temperament: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S97', 'S101'], note: 'Peaceful, matching stored.' },
    difficulty: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S101'], note: 'Easy ≈ Beginner.' },
  },
  'invertebrate:neocaridina-davidi-cherry': {
    identity: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S19', 'S86'], note: 'GBIF and Wikipedia accept Neocaridina davidi; Cherry is the red colour/trade form.' },
    group: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S19'], note: 'Decapoda, Atyidae; stored shrimp group is supported.' },
    waterType: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S86'], note: 'Freshwater species, matching stored freshwater.' },
    sizeCm: { status: 'PARTIALLY_SUPPORTED', sources: ['S86'], note: 'Wikipedia gives 3–4 cm; stored 2.5 cm is below the range and is retained as partial.' },
    temperature: { status: 'PARTIALLY_SUPPORTED', sources: ['S101'], note: 'LiveAquaria gives ~16–27 °C; stored 18–26 °C is narrower and retained.' },
    ph: { status: 'PARTIALLY_SUPPORTED', sources: ['S101'], note: 'LiveAquaria gives pH 6.6–7.0; stored 6.5–7.5 is broader and retained.' },
    diet: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S86', 'S97'], note: 'Omnivore, matching stored.' },
    temperament: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S97', 'S101'], note: 'Peaceful, matching stored.' },
    difficulty: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S101'], note: 'Easy ≈ Beginner.' },
  },
  'invertebrate:neocaridina-golden-back-yellow': {
    identity: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S19', 'S86'], note: 'GBIF and Wikipedia accept Neocaridina davidi; Golden Back Yellow is a colour/trade form.' },
    group: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S19'], note: 'Decapoda, Atyidae; stored shrimp group is supported.' },
    waterType: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S86'], note: 'Freshwater species, matching stored freshwater.' },
    sizeCm: { status: 'PARTIALLY_SUPPORTED', sources: ['S86'], note: 'Wikipedia gives 3–4 cm; stored 2.5 cm is below the range and is retained as partial.' },
    temperature: { status: 'PARTIALLY_SUPPORTED', sources: ['S101'], note: 'LiveAquaria gives ~16–27 °C; stored 18–26 °C is narrower and retained.' },
    ph: { status: 'PARTIALLY_SUPPORTED', sources: ['S101'], note: 'LiveAquaria gives pH 6.6–7.0; stored 6.5–7.5 is broader and retained.' },
    diet: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S86', 'S97'], note: 'Omnivore, matching stored.' },
    temperament: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S97', 'S101'], note: 'Peaceful, matching stored.' },
    difficulty: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S101'], note: 'Easy ≈ Beginner.' },
  },
  'invertebrate:caridina-dennerli-red-cherry': {
    identity: { status: 'PARTIALLY_SUPPORTED', sources: ['S19', 'S154'], note: 'C. dennerli is accepted; Sulawesi Red Cherry is a trade/colour form, not a separate species.' },
    group: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S19'], note: 'Decapoda, Atyidae; stored shrimp group is supported.' },
    waterType: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S154'], note: 'Freshwater species, matching stored freshwater.' },
    difficulty: { status: 'PARTIALLY_SUPPORTED', sources: ['S160'], note: 'The care source rates the species very hard; stored Intermediate is more optimistic and retained as partial.' },
  },
  'invertebrate:caridina-omnipos-sulawesi-cardinal-shrimp': {
    identity: { status: 'CONFLICT', sources: ['S19', 'S172'], note: 'GBIF does not match “Caridina omnipos” to a species; Wikipedia recognises the genus Caridina but not this name. The trade name may be a colour form or an undescribed species.' },
    group: { status: 'PARTIALLY_SUPPORTED', sources: ['S172'], note: 'Caridina is a freshwater shrimp genus; the record’s group is inferred from the genus, not from a confirmed species.' },
    waterType: { status: 'PARTIALLY_SUPPORTED', sources: ['S172'], note: 'Caridina is a freshwater genus; the Sulawesi trade context is freshwater, but no species-level confirmation exists.' },
    difficulty: { status: 'NEEDS_EVIDENCE', sources: ['S19', 'S172'], note: 'No species-level care source exists; stored Intermediate remains unconfirmed.' },
  },
  'invertebrate:astropecten-polyacanthus': {
    identity: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S19'], note: 'GBIF and WoRMS accept Astropecten polyacanthus, matching the stored scientific name.' },
    group: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S19', 'S119'], note: 'Asteroidea/Astropectinidae; the stored starfish group is supported.' },
    waterType: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S119'], note: 'Marine species, matching stored saltwater.' },
    sizeCm: { status: 'PARTIALLY_SUPPORTED', sources: ['S183'], note: 'Fishkeeping World gives 10 in (about 25 cm); stored 20 cm is close but not identical.' },
    temperature: { status: 'PARTIALLY_SUPPORTED', sources: ['S177', 'S183'], note: 'Fast Aquatics gives about 24–28 °C; Fishkeeping World gives about 22–26 °C. Stored 22–26 °C matches one range only.' },
    ph: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S177', 'S183'], note: 'Both sources give pH 8.1–8.4, matching stored.' },
    diet: { status: 'CONFLICT', sources: ['S177', 'S183'], note: 'Fast Aquatics says carnivore; Fishkeeping World says omnivore. Stored Carnivore is supported by one source and contradicted by the other.' },
    temperament: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S177', 'S183'], note: 'Both sources describe it as peaceful, matching stored.' },
    difficulty: { status: 'PARTIALLY_SUPPORTED', sources: ['S177', 'S183'], note: 'Sources rate it Easy or Intermediate; stored Beginner is plausible but not uniformly supported.' },
  },
  'invertebrate:caridina-blue-tiger': {
    identity: { status: 'PARTIALLY_SUPPORTED', sources: ['S19', 'S173', 'S174'], note: 'GBIF/WoRMS accept Caridina mariae; both care sources identify Blue Tiger as that species, while the stored record remains genus-only Caridina sp.' },
    group: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S19'], note: 'Decapoda, Atyidae; stored shrimp group is supported.' },
    waterType: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S119'], note: 'Freshwater species, matching stored.' },
    sizeCm: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S173'], note: 'The care source gives 2.5–3 cm, matching stored 2.5 cm.' },
    temperature: { status: 'PARTIALLY_SUPPORTED', sources: ['S173', 'S174'], note: 'Sources give 19–24 °C and 18.5–24 °C; stored 20–24 °C is close but slightly narrower.' },
    ph: { status: 'CONFLICT', sources: ['S173', 'S174'], note: 'Sources give pH 7.2–7.4 (6.5–8.0) and 6–7.5; stored 6–6.8 is more acidic than the main source range.' },
    diet: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S173', 'S174'], note: 'Algae/omnivore, matching stored Omnivore.' },
    temperament: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S173'], note: 'Peaceful, matching stored.' },
    difficulty: { status: 'PARTIALLY_SUPPORTED', sources: ['S173', 'S174'], note: 'Both sources rate keeping Moderate; stored Advanced is more cautious and is retained as partial.' },
  },
  'invertebrate:caridina-snowball': {
    identity: { status: 'CONFLICT', sources: ['S19', 'S175', 'S176'], note: 'GBIF/WoRMS accept Neocaridina zhangjiajiensis and both care sources use that species, while the stored record says Caridina sp. The genus-level stored identity conflicts with the species-level evidence.' },
    group: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S19'], note: 'Decapoda, Atyidae; stored shrimp group is supported.' },
    waterType: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S119'], note: 'Freshwater species, matching stored.' },
    sizeCm: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S175'], note: 'The care source gives 2.5–3 cm, matching stored 2.5 cm.' },
    temperature: { status: 'PARTIALLY_SUPPORTED', sources: ['S175', 'S176'], note: 'Sources give 22–28 °C and about 18–29 °C; stored 20–24 °C overlaps the lower end only.' },
    ph: { status: 'PARTIALLY_SUPPORTED', sources: ['S175', 'S176'], note: 'Sources give pH 7.0–7.5 (6.0–8.0) and 6.2–7.8; stored 6–6.8 overlaps the lower end only.' },
    diet: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S175'], note: 'Algae/omnivore, matching stored Omnivore.' },
    temperament: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S175'], note: 'Peaceful, matching stored.' },
    difficulty: { status: 'CONFLICT', sources: ['S175', 'S176'], note: 'Both sources rate keeping Easy; stored Advanced disagrees materially and is retained as a conflict.' },
  },
  'invertebrate:magnificent-anemone': {
    identity: { status: 'PARTIALLY_SUPPORTED', sources: ['S19', 'S119', 'S178'], note: 'WoRMS/GBIF treat Heteractis magnifica as a synonym of Radianthus magnifica; the stored name is retained and documented.' },
    group: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S119'], note: 'Actiniaria; stored anemone group is supported.' },
    waterType: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S119'], note: 'Marine species, matching stored saltwater.' },
    sizeCm: { status: 'PARTIALLY_SUPPORTED', sources: ['S178'], note: 'Reeflings gives an average size of 1 m; stored 30 cm is much smaller and is retained as partial.' },
    temperature: { status: 'PARTIALLY_SUPPORTED', sources: ['S178'], note: 'Reeflings gives 22–26 °C; stored 24–28 °C is warmer and only partly overlaps.' },
    ph: { status: 'PARTIALLY_SUPPORTED', sources: ['S178'], note: 'Reeflings gives pH 8.1–8.4; stored 8–8.4 is slightly broader.' },
    diet: { status: 'CONFLICT', sources: ['S178'], note: 'Reeflings describes a carnivore; stored Filter feeder is a different feeding category.' },
    temperament: { status: 'CONFLICT', sources: ['S178'], note: 'Reeflings calls it semi-aggressive and territorial; stored Peaceful disagrees.' },
    difficulty: { status: 'PARTIALLY_SUPPORTED', sources: ['S178'], note: 'Reeflings rates care moderate–difficult; stored Advanced is directionally consistent but not identical.' },
  },
  'invertebrate:pom-pom-crab': {
    identity: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S19', 'S119'], note: 'GBIF and WoRMS accept Lybia tessellata, matching the stored scientific name.' },
    group: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S19'], note: 'Decapoda; stored crab group is supported.' },
    waterType: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S119'], note: 'Marine species, matching stored saltwater.' },
    sizeCm: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S180'], note: 'Reeflings gives an average size of 3 cm, matching stored.' },
    temperature: { status: 'PARTIALLY_SUPPORTED', sources: ['S180'], note: 'Reeflings gives 24–27 °C; stored 24–28 °C is slightly broader.' },
    ph: { status: 'PARTIALLY_SUPPORTED', sources: ['S180'], note: 'Reeflings gives pH 8–8.5; stored 8–8.4 is slightly narrower.' },
    diet: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S180'], note: 'Omnivore feeding on small particles, plankton and detritus; stored Omnivore is supported.' },
    temperament: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S180'], note: 'Peaceful/shy, matching stored.' },
    difficulty: { status: 'PARTIALLY_SUPPORTED', sources: ['S180'], note: 'Reeflings rates care moderate–easy; stored Beginner is close but not identical.' },
  },
  'invertebrate:sebae-anemone': {
    identity: { status: 'PARTIALLY_SUPPORTED', sources: ['S19', 'S119', 'S179'], note: 'WoRMS/GBIF treat Heteractis crispa as a synonym of Radianthus crispa; the stored name is retained and documented.' },
    group: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S119'], note: 'Actiniaria; stored anemone group is supported.' },
    waterType: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S119'], note: 'Marine species, matching stored saltwater.' },
    sizeCm: { status: 'PARTIALLY_SUPPORTED', sources: ['S179'], note: 'Reeflings gives an average size of 50 cm; stored 30 cm is smaller and is retained as partial.' },
    temperature: { status: 'PARTIALLY_SUPPORTED', sources: ['S179'], note: 'Reeflings gives 22–26 °C; stored 24–28 °C is warmer and only partly overlaps.' },
    ph: { status: 'PARTIALLY_SUPPORTED', sources: ['S179'], note: 'Reeflings gives pH 8.1–8.4; stored 8–8.4 is slightly broader.' },
    diet: { status: 'CONFLICT', sources: ['S179'], note: 'Reeflings describes a carnivore; stored Filter feeder is a different feeding category.' },
    temperament: { status: 'CONFLICT', sources: ['S179'], note: 'Reeflings calls it semi-aggressive and territorial; stored Peaceful disagrees.' },
    difficulty: { status: 'PARTIALLY_SUPPORTED', sources: ['S179'], note: 'Reeflings rates care moderate–easy; stored Intermediate is more cautious and is retained as partial.' },
  },
  'invertebrate:sexy-anemone-shrimp': {
    identity: { status: 'CONFLICT', sources: ['S19', 'S119', 'S181'], note: 'Periclimenes brevicarpalis is a superseded combination of Ancylocaris brevicarpalis, and “Sexy Anemone Shrimp” is normally Thor amboinensis. The stored common/scientific pairing does not describe one confirmed species.' },
    group: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S19', 'S181'], note: 'Palaemonidae shrimp; stored shrimp group is supported.' },
    waterType: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S119'], note: 'Marine species, matching stored saltwater.' },
    difficulty: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S181'], note: 'Aquairi lists the species as intermediate, matching stored Intermediate.' },
  },
  'invertebrate:turbo-spp': {
    identity: { status: 'PARTIALLY_SUPPORTED', sources: ['S19', 'S119', 'S182'], note: 'GBIF/WoRMS accept the genus Turbo; the record stays genus-only because the trade name covers Turbo fluctuosus, T. fluctuatus and T. castanea.' },
    group: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S19'], note: 'Turbinidae gastropod; stored snail group is supported.' },
    waterType: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S119'], note: 'Marine species, matching stored saltwater.' },
    sizeCm: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S182'], note: 'The care source gives 4–5 cm, matching stored 5 cm.' },
    temperature: { status: 'PARTIALLY_SUPPORTED', sources: ['S182'], note: 'The care source gives 22–26 °C; stored 24–28 °C is warmer and only partly overlaps.' },
    ph: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S182'], note: 'The care source gives pH 8.1–8.4, matching stored.' },
    diet: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S182'], note: 'Herbivore grazing hair/film algae and diatoms, matching stored.' },
    temperament: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S182'], note: 'Peaceful, matching stored.' },
    difficulty: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S182'], note: 'Beginner, matching stored.' },
  },
  'species:oscar': {
    identity: { status: 'PARTIALLY_SUPPORTED', sources: ['S7'], note: 'Seriously Fish accepts Astronotus ocellatus.' },
    difficulty: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S7'], note: 'The stored Beginner enum is qualified by the source-supported context; the enum itself remains held.' },
    tankSizeMinL: { status: 'CONFLICT', sources: ['S7'], note: 'The source supports ~540 L for one adult from a 150 × 60 cm footprint; the stored 400 L is retained because the schema cannot carry the qualification.' },
  },
  'species:koi': {
    identity: { status: 'PARTIALLY_SUPPORTED', sources: ['S8', 'S9'], note: 'Koi identity is supported; the stored adult size 90 cm conflicts with the 80 cm / 24–30 in source figures.' },
    sizeCm: { status: 'CONFLICT', sources: ['S8', 'S9'], note: 'Stored 90 cm versus 80 cm (S9) and 24–30 in (S8); conflict remains unresolved.' },
    tankSizeMinL: { status: 'CONFLICT', sources: ['S8', 'S9'], note: 'The stored 1,000 L is not a pond-scale recommendation; the source-reported lower bound is ~3,785 L. Held.' },
    difficulty: { status: 'PARTIALLY_SUPPORTED', sources: ['S8', 'S9'], note: 'Pond-first context is supported; the stored Beginner enum remains held.' },
  },
  'problem:ich-white-spot-disease': {
    identity: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S10'], note: 'Merck identifies freshwater ich as Ichthyophthirius multifiliis and separates marine Cryptocaryon.', proposedChange: 'Applied locally: canonical excerpt rewritten as a non-universal treatment statement; claimConfidence/evidenceSources added.' },
    symptoms: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S10'], note: 'White spots, lethargy, clamped fins and dark coloration are described; gill-only cases may lack visible spots.' },
    causes: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S10'], note: 'Direct exposure to infected fish or fomites; obligate pathogen.' },
    whatToCheck: { status: 'PARTIALLY_SUPPORTED', sources: ['S10'], note: 'Wet-mount diagnosis and freshwater/marine distinction are supported; the stored heat/medication wording is qualified.', proposedChange: 'Applied locally: excerpt/claim confidence updated; treatment field remains empty and specialist-gated.' },
    whatNotToDo: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S10', 'S15'], note: 'Do not use freshwater-ich treatment for marine Cryptocaryon; do not rely on heat alone; copper is not invertebrate/plant safe and formalin requires aeration.' },
  },
  'problem:white-spot-disease': {
    identity: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S10'], note: 'Same freshwater Ichthyophthirius multifiliis condition as ich-white-spot-disease.' },
    symptoms: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S10'], note: 'Salt-grain spots and flashing are consistent with the veterinary description.' },
    causes: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S10'], note: 'Parasite introduction and stress are consistent.' },
    waterType: { status: 'VERIFIED_WITH_EVIDENCE', sources: ['S10'], note: 'Freshwater; the record previously had no water type.' },
  },
}

// SPEC29 Phase 2: problem evidence completion. Only non-treatment/diagnostic
// claims are promoted to PARTIALLY_SUPPORTED. Treatment claims stay at
// NEEDS_EVIDENCE until a named qualified reviewer approves them.
const SPEC29_PROBLEM_EVIDENCE = {
  'anchor-worm-lernaea': {
    sources: ['S10'],
    keys: {
      identity: 'Merck describes Lernaea spp as anchor worms on aquarium/pond fish; species-level identification still needs confirmation.',
      waterType: 'Merck lists Lernaea on freshwater aquarium and pond fish; it also mentions marine copepods, so freshwater is common context, not exclusive.',
      symptoms: 'Merck describes barb-like attachments, hemorrhage, anemia and tissue destruction; the exact forked-anchor wording is morphological detail.',
      causes: 'Merck supports a parasitic copepod that embeds and feeds on blood/tissue fluids; “introduced with new stock” is plausible but not explicit.',
    },
  },
  'black-beard-algae': {
    sources: ['S187'],
    keys: {
      identity: '2Hr Aquarist describes black beard/brush algae as dark fuzzy tufts; hobby source, not peer-reviewed.',
      symptoms: '2Hr Aquarist describes dark fuzzy tufts on leaves, hardscape and equipment; visual identification remains non-diagnostic.',
      causes: '2Hr Aquarist identifies plant stress, organic waste and fluctuating CO2 as triggers; hobby weighting, not experimental.',
    },
  },
  'brown-diatom-algae': {
    sources: ['S189'],
    keys: {
      identity: '2Hr Aquarist describes diatoms as single-celled silica-walled algae forming a dusty brown layer in new tanks.',
      symptoms: '2Hr Aquarist describes a dusty brown layer on glass, rocks and plant leaves; microscopy is still needed to confirm diatoms.',
      causes: '2Hr Aquarist supports new-tank/light/nutrient context but explicitly disputes silicate alone as the cause; stored “high silicate” is only partial.',
    },
  },
  'columnaris-cotton-mouth': {
    sources: ['S184', 'S185'],
    keys: {
      identity: 'Merck names Flavobacterium columnare as the cause of columnaris/cottonmouth disease.',
      waterType: 'Merck says columnaris is most common in warmwater species; “warmwater” is not identical to freshwater.',
      symptoms: 'Merck describes slimy/cotton-like skin lesions and lethargy/dyspnea; the exact “death within a day or two” is not in the passage.',
      causes: 'Merck lists poor water quality, organic loading, handling/transport, temperature changes and hypoxia as predisposing factors.',
      whatToCheck: 'Merck supports wet-mount visualization and sensitivity testing; visual inspection alone is not diagnostic.',
    },
  },
  dinoflagellates: {
    sources: ['S191'],
    keys: {
      identity: 'TheSea.Org lists reef-tank genera Ostreopsis, Amphidinium, Coolia and Prorocentrum; hobby source, not peer-reviewed.',
      symptoms: 'TheSea.Org describes slimy brown mats with trapped bubbles and toxin risk; visual ID needs microscopy.',
      causes: 'TheSea.Org associates blooms with ultra-low/unstable nutrients and disrupted competition; hobby causal weighting.',
    },
  },
  dropsy: {
    sources: ['S185'],
    keys: {
      identity: 'Merck describes dropsy/pinecone as a sign of Aeromonas or related bacterial infection, not a single disease.',
      symptoms: 'Merck supports fluid accumulation/pinecone and enlarged eyes; “lethargy/loss of appetite” is general bacterial signs.',
      causes: 'Merck supports bacterial infection and poor water quality/stress; overfeeding is not established in the passage.',
      whatToCheck: 'Merck states bacterial diagnosis requires laboratory testing; antibiotic choice is lab/veterinary-dependent.',
    },
  },
  'fin-rot': {
    sources: ['S184', 'S185'],
    keys: {
      identity: 'Merck describes ragged fins as a sign of Aeromonas/Vibrio infection; fin rot is a descriptive syndrome.',
      symptoms: 'Merck supports ragged fins and fin/tail ulceration; exact colour margins/progression are not verbatim.',
      causes: 'Merck lists poor water quality, handling, temperature changes, hypoxia and stress as predisposing factors.',
      whatToCheck: 'Merck states bacterial diagnosis requires laboratory testing; water-quality checks are supportive, not diagnostic.',
    },
  },
  'fish-lice-argulus': {
    sources: ['S10'],
    keys: {
      identity: 'Merck describes Argulus as fish lice on freshwater aquarium/pond fish.',
      symptoms: 'Merck describes flattened lice attaching with hooks/suckers and a piercing stylet; the 2–5 mm range is not in the passage.',
      causes: 'Merck places Argulus on aquarium/pond/wild freshwater fish; introduction with new fish is plausible but not explicit.',
    },
  },
  'flukes-gill-skin-parasites': {
    sources: ['S10'],
    keys: {
      identity: 'Merck lists Gyrodactylus (skin) and Dactylogyridae (gill) monogeneans.',
      waterType: 'Merck lists freshwater and marine monogeneans; “both” is supported as two contexts, not one cross-water parasite.',
      symptoms: 'Merck supports excess mucus, flashing, weight loss, piping/coughing and skin lesions; exact clamped fins are not verbatim.',
      causes: 'Merck supports parasitic flatworms; introduction and warm-water spread are not explicit in the cited passages.',
    },
  },
  'pop-eye-exophthalmia': {
    sources: ['S185', 'S10'],
    keys: {
      identity: 'Merck describes pop-eye/exophthalmia as a sign with injury, infection, parasites or gas bubble disease; not a single disease.',
      waterType: 'Merck lists Tetrahymena (freshwater) and Uronema/Miamiensis (saltwater) with exophthalmos; “both” is context-level.',
      symptoms: 'Merck describes swollen/enlarged, bloody or ulcerated eyes; cloudy eye/appetite loss are plausible but not verbatim.',
      causes: 'Merck supports injury, infection, parasites and gas bubble disease; bacterial infection is one cause among several.',
    },
  },
  'saprolegnia-water-mold': {
    sources: ['S10', 'S185'],
    keys: {
      identity: 'Merck describes Saprolegnia as an oomycete causing grayish-white cotton-like growths.',
      waterType: 'Merck associates Saprolegnia with freshwater fish and eggs.',
      symptoms: 'Merck supports cotton-like growths on skin/gills/eyes/fins; growth/listlessness/gill signs are plausible but not verbatim.',
      causes: 'Merck describes Saprolegnia as opportunistic on injured/stressed fish, with suboptimal temperature and sanitation as predisposing factors.',
      whatToCheck: 'Merck supports direct smear for nonseptate filaments; visual inspection alone is not diagnostic.',
    },
  },
  'staghorn-algae': {
    sources: ['S190'],
    keys: {
      identity: '2Hr Aquarist describes staghorn algae attached to slow-growing plant edges; hobby source, not peer-reviewed.',
      symptoms: '2Hr Aquarist describes staghorn attached to plant edges; the grey-green antler wording is a hobby description.',
      causes: '2Hr Aquarist associates staghorn with plant stress/adaptation, unstable CO2, irregular fertilisation and ammonia/organic spikes.',
    },
  },
  'swim-bladder-disease': {
    sources: ['S186'],
    keys: {
      identity: 'PetMD describes swim bladder disease as a buoyancy condition/syndrome, not a single disease.',
      symptoms: 'PetMD supports floating, sinking and abnormal swimming; distended belly/eating difficulty are plausible but not verbatim.',
      causes: 'PetMD says poor water quality is a common cause and treatment depends on the underlying cause; overfeeding/constipation are not established.',
    },
  },
  'temperature-shock': {
    sources: ['S15'],
    keySources: { causes: ['S15', 'S188'] },
    keys: {
      identity: 'Merck describes temperature as a major physiological influence; “temperature shock” remains a descriptive term, not a single diagnostic entity.',
      causes: 'Merck links marked temperature changes to disease predisposition; S188 adds species-specific evidence of physiological change after a sudden drop, but no universal threshold.',
      whatToCheck: 'Merck supports history-taking and temperature physiology; heater/thermometer checks are prudent but not a validated diagnostic protocol.',
    },
  },
  'velvet-disease-oodinium': {
    sources: ['S10'],
    keys: {
      identity: 'Merck lists Piscinoodinium (freshwater) and Amyloodinium (saltwater) as external dinoflagellates.',
      waterType: 'Merck separates freshwater and marine forms; “both” means two distinct forms, not one cross-water parasite.',
      symptoms: 'Merck supports golden spots, lethargy, piping and gill-only cases; rust dusting/flicking are consistent but not verbatim.',
      causes: 'Merck supports a parasitic dinoflagellate; stress/temperature/poor water multipliers and introduction route are not explicit.',
    },
  },
}
for (const [slug, config] of Object.entries(SPEC29_PROBLEM_EVIDENCE)) {
  const key = `problem:${slug}`
  OVERRIDES[key] = OVERRIDES[key] || {}
  for (const [claimKey, note] of Object.entries(config.keys)) {
    OVERRIDES[key][claimKey] = {
      status: 'PARTIALLY_SUPPORTED',
      sources: config.keySources?.[claimKey] || config.sources,
      note,
    }
  }
}

// Overlay-derived internal/structural claims.
for (const entry of overlay.entries) {
  if (entry.type === 'problem' && entry.sourceIds.includes('SPEC24_TAXONOMY')) {
    OVERRIDES[`problem:${entry.slug}`] = {
      ...(OVERRIDES[`problem:${entry.slug}`] || {}),
      category: { status: 'PARTIALLY_SUPPORTED', sources: [], note: 'Internal SPEC24 taxonomy decision; the primary category describes the affected subject and is not a biological verification of the diagnosis.', proposedChange: 'Applied locally: primary category normalized to the SPEC24 canonical value.' },
    }
  }
  if (entry.type === 'coral' && entry.provenance === 'DERIVED_FROM_STORED_FIELDS') {
    OVERRIDES[`coral:${entry.slug}`] = {
      ...(OVERRIDES[`coral:${entry.slug}`] || {}),
      reefSafety: { status: 'PARTIALLY_SUPPORTED', sources: [], note: 'Meaning derived from the stored coral group and aggression value; it deliberately does not claim safety toward fish or mobile invertebrates.', proposedChange: 'Applied locally: cautious reefSafetyMeaning added; no mechanism or universal-safety claim.' },
    }
  }
  if (entry.type === 'species' && !['oscar', 'koi', 'paracheirodon-innesi'].includes(entry.slug)) {
    OVERRIDES[`species:${entry.slug}`] = {
      ...(OVERRIDES[`species:${entry.slug}`] || {}),
      difficulty: { status: 'PARTIALLY_SUPPORTED', sources: [], note: 'Context derived only from the record’s stored size/tank/predator values; no external source was added.', proposedChange: 'Applied locally: difficultyContext added; stored enum unchanged.' },
    }
  }
  if (entry.type === 'equipment') {
    OVERRIDES[`equipment:${entry.slug}`] = {
      ...(OVERRIDES[`equipment:${entry.slug}`] || {}),
      description: { status: 'PARTIALLY_SUPPORTED', sources: [], note: 'Generic equipment description; no manufacturer/model-specific source exists in the record, so no specification claim is verified.', proposedChange: 'Applied locally: zero placeholder replaced with null; no specification invented.' },
    }
  }
}

const claims = []
const sourceById = new Map(sourceFile.sources.map((source) => [source.sourceId, source]))
const HIGH_CONFIDENCE_TYPES = new Set(['AUTHORITATIVE_INSTITUTION', 'VETERINARY_REFERENCE', 'SCIENTIFIC_DATABASE', 'MANUFACTURER'])
for (const doc of docs) {
  const key = `${doc._type}:${doc.slugCurrent}`
  const overlayEntry = overlayIndex.get(key)
  const view = overlayEntry ? { ...doc, ...overlayEntry.fields } : doc
  const defs = CLAIM_DEFS[doc._type] || []
  const overrides = OVERRIDES[key] || {}
  for (const [claimKey, getValue] of defs) {
    const value = getValue(view)
    if (value === null || value === undefined || value === '') continue
    const override = overrides[claimKey]
    let status = override?.status || 'NEEDS_EVIDENCE'
    let sourceIds = override?.sources || []
    // Structural fixes and internal decisions never inherit external verification.
    if (!override && status === 'NEEDS_EVIDENCE') {
      sourceIds = []
    }
    const claimSources = sourceIds.map((id) => sourceById.get(id)).filter(Boolean)
    const confidence =
      override?.confidence ||
      (status === 'VERIFIED_WITH_EVIDENCE'
        ? claimSources.some((source) => HIGH_CONFIDENCE_TYPES.has(source.sourceType))
          ? 'HIGH'
          : 'MEDIUM'
        : status === 'PARTIALLY_SUPPORTED'
          ? 'LOW'
          : status === 'CONFLICT'
            ? 'LOW'
            : 'UNVERIFIED')
    const sourceScope =
      claimSources.length > 0
        ? [...new Set(claimSources.map((source) => `${source.sourceId} ${source.sourceType}`))].join('; ')
        : 'No claim-specific source'
    const limitations =
      claimSources.length > 0
        ? [...new Set(claimSources.map((source) => source.limitations))].join(' | ')
        : 'No claim-specific source acquired in this batch. Stored value is preserved; it is not verified.'
    claims.push({
      recordId: doc._id,
      type: doc._type,
      slug: doc.slugCurrent,
      claimKey,
      claim: String(value).slice(0, 500),
      status,
      confidence,
      sourceIds,
      sourceScope,
      limitations,
      note: override?.note || 'No claim-specific source acquired in this batch. Stored value is preserved; it is not verified.',
      proposedChange: override?.proposedChange || 'none',
    })
  }
}

// Record-level evidence disposition.
const claimsByRecord = new Map()
for (const claim of claims) {
  if (!claimsByRecord.has(claim.recordId)) claimsByRecord.set(claim.recordId, [])
  claimsByRecord.get(claim.recordId).push(claim)
}
const dispositionsCsv = parseCsv(fs.readFileSync(path.join(DIR, 'record-dispositions.csv'), 'utf8'))
const dispositionsHeader = dispositionsCsv[0]
const dispositionsRows = dispositionsCsv.slice(1)
const evidenceDispositionByRecord = new Map()
for (const row of dispositionsRows) {
  const recordId = row[0]
  const list = claimsByRecord.get(recordId) || []
  const statuses = new Set(list.map((claim) => claim.status))
  let disposition
  if (statuses.has('CONFLICT')) disposition = 'CONFLICT'
  else if (row[4] === 'NEEDS_SPECIALIST_REVIEW') disposition = 'SPECIALIST_REVIEW_REQUIRED'
  else if (list.length && list.every((claim) => claim.status === 'VERIFIED_WITH_EVIDENCE')) disposition = 'VERIFIED_WITH_EVIDENCE'
  else if (list.some((claim) => ['VERIFIED_WITH_EVIDENCE', 'PARTIALLY_SUPPORTED', 'NOT_APPLICABLE'].includes(claim.status))) disposition = 'PARTIALLY_SUPPORTED'
  else disposition = 'NEEDS_EVIDENCE'
  evidenceDispositionByRecord.set(recordId, disposition)
}

const newHeader = [...dispositionsHeader, 'evidenceDisposition', 'claimCount', 'verifiedClaimCount', 'conflictingClaimCount']
const newRows = dispositionsRows.map((row) => {
  const list = claimsByRecord.get(row[0]) || []
  return [
    ...row,
    evidenceDispositionByRecord.get(row[0]),
    String(list.length),
    String(list.filter((claim) => claim.status === 'VERIFIED_WITH_EVIDENCE').length),
    String(list.filter((claim) => claim.status === 'CONFLICT').length),
  ]
})
fs.writeFileSync(path.join(DIR, 'record-dispositions.csv'), [newHeader.map(csvCell).join(','), ...newRows.map((row) => row.map(csvCell).join(','))].join('\n'), 'utf8')

// Record changes (overlay is the source of truth; rerun the before/after comparison).
const changes = overlay.entries.map((entry) => {
  const doc = docByKey.get(`${entry.type}:${entry.slug}`)
  const before = {}
  const after = {}
  for (const [field, value] of Object.entries(entry.fields)) {
    before[field] = doc ? (doc[field] === undefined ? null : doc[field]) : null
    after[field] = value
  }
  return {
    recordId: entry.recordId,
    type: entry.type,
    slug: entry.slug,
    disposition: 'REMEDIATED',
    changedFields: Object.keys(entry.fields),
    before,
    after,
    sourceIds: entry.sourceIds,
    rationale: entry.rationale,
    heldFields: entry.heldFields || [],
    provenance: entry.provenance || 'SPEC27_LOCAL_PATCH',
    specialistReviewRequired: entry.type === 'problem',
    productionApprovalRequired: true,
    reviewerName: null,
    reviewedAt: null,
  }
})
fs.writeFileSync(path.join(DIR, 'record-changes.json'), JSON.stringify({
  spec: 'SPEC28',
  generatedAt: new Date().toISOString(),
  productionWrites: false,
  note: 'Before values are read from the fresh read-only production export. After values are the local overlay only; nothing was written to production. reviewerName/reviewedAt remain null because no human review occurred.',
  count: changes.length,
  changes,
}, null, 2), 'utf8')

// Evidence register.
const sources = sourceFile.sources
for (const source of sources) {
  source.usedByRecords = overlay.entries.filter((entry) => entry.sourceIds.includes(source.sourceId)).map((entry) => `${entry.type}:${entry.slug}`)
  source.usedByClaims = claims.filter((claim) => claim.sourceIds.includes(source.sourceId)).map((claim) => `${claim.type}:${claim.slug}:${claim.claimKey}`)
}
const recordEvidence = docs.map((doc) => {
  const list = claimsByRecord.get(doc._id) || []
  const disposition = evidenceDispositionByRecord.get(doc._id)
  return {
    recordId: doc._id,
    type: doc._type,
    slug: doc.slugCurrent,
    evidenceDisposition: disposition,
    claimCount: list.length,
    verifiedClaimCount: list.filter((claim) => claim.status === 'VERIFIED_WITH_EVIDENCE').length,
    partiallySupportedClaimCount: list.filter((claim) => claim.status === 'PARTIALLY_SUPPORTED').length,
    conflictingClaimCount: list.filter((claim) => claim.status === 'CONFLICT').length,
    needsEvidenceClaimCount: list.filter((claim) => claim.status === 'NEEDS_EVIDENCE').length,
    specialistClaimCount: list.filter((claim) => claim.status === 'SPECIALIST_REVIEW_REQUIRED').length,
    sourceIds: [...new Set(list.flatMap((claim) => claim.sourceIds))].sort(),
  }
})
const evidenceRegister = {
  spec: 'SPEC28',
  generatedAt: new Date().toISOString(),
  externalSourcesAddedInSpec28: sources.filter((source) => Number(source.sourceId.slice(1)) >= 10).length,
  note: 'Claim-level evidence. S1-S9 were acquired in SPEC24/27. S10-S16 were fetched read-only on 2026-11-02 for these continuation batches. S184-S191 were verified and ingested read-only on 2026-11-05 in SPEC29 Phase 2. A source is attached only to the exact claims it supports.',
  sources,
  internalDecisions: [
    {
      id: 'SPEC24_TAXONOMY',
      title: 'SPEC24 problem taxonomy mapping',
      file: 'lib/pilots/spec24-taxonomy-mapping.json',
      scope: 'Primary category normalization for 17 problem records.',
      limitations: 'Editorial classification of the affected subject, not a biological source. It does not verify the diagnostic content.',
    },
    {
      id: 'SPEC27_EDITORIAL',
      title: 'SPEC27 editorial decisions and local patch',
      file: 'reports/SPEC27_EDITORIAL_DECISIONS_PATCH/applied-editorial-patch.json',
      scope: 'Xenia claim layer, Oscar/Koi difficulty context and exclusions, RTN/Aiptasia safety wording.',
      limitations: 'Contains explicit holds (Xenia reef safety, Oscar difficulty enum, Koi numeric tank size). No reviewer identity or review date exists.',
    },
    {
      id: 'SPEC28_DATA_QUALITY',
      title: 'SPEC28 data-quality rules',
      file: 'scripts/spec28-build-overlay.cjs',
      scope: 'Zero-placeholder cleanup; stored-value difficulty conditions; reef-safety meaning derived from stored aggression/type.',
      limitations: 'Structural/editorial derivation only. It does not verify the underlying stored facts.',
    },
  ],
  claims,
  recordEvidence,
  limitations: [
    'Claim-specific external evidence now covers 6 species/plants, 8 corals (taxonomy only for 7) and freshwater ich.',
    'Species, plant and equipment schemas do not store careConfidence/evidenceSources in-record, so those claim mappings live only in this register.',
    'Coral taxonomy is verified through WoRMS, but WoRMS does not establish aquarium light, flow, placement, temperature, aggression or feeding requirements.',
    'S10–S16 were fetched read-only on 2026-11-02; their content may change.',
    'No reviewer identity, approval or review timestamp exists for any SPEC28 change.',
  ],
}
fs.writeFileSync(path.join(DIR, 'evidence-register.json'), JSON.stringify(evidenceRegister, null, 2), 'utf8')

const claimStatusCounts = claims.reduce((acc, claim) => { acc[claim.status] = (acc[claim.status] || 0) + 1; return acc }, {})
const evidenceDispositionCounts = [...evidenceDispositionByRecord.values()].reduce((acc, status) => { acc[status] = (acc[status] || 0) + 1; return acc }, {})
fs.writeFileSync(path.join(DIR, 'spec28-continuation-counters.json'), JSON.stringify({ claimStatusCounts, evidenceDispositionCounts, claimTotal: claims.length, sourceCount: sources.length, overlayCount: overlay.entries.length }, null, 2), 'utf8')

console.log(JSON.stringify({
  claims: claims.length,
  claimStatusCounts,
  evidenceDispositionCounts,
  sources: sources.length,
  overlayEntries: overlay.entries.length,
  changes: changes.length,
}, null, 2))
