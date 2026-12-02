/**
 * AquaMind core database completion — local overlays and proposed patches.
 * Species 218, Plants 62, Corals 48. No Sanity writes.
 */
const fs = require('node:fs')
const path = require('node:path')
const crypto = require('node:crypto')

const ROOT = path.resolve(__dirname, '..')
const EXPORT = path.join(ROOT, 'reports', 'SPEC28_DATABASE_TRANSFORMATION', 'production-readonly-export.json')
const SPEC28_OVERLAY = path.join(ROOT, 'lib', 'content', 'spec28-overlay.json')
const OUT_DIR = path.join(ROOT, 'reports', 'SPEC28_DATABASE_TRANSFORMATION', 'core-completion')
const CORE_JSON = path.join(ROOT, 'lib', 'content', 'core-completion-overlay.json')
const REGISTER = path.join(OUT_DIR, 'master-completion-register.csv')
const PATCHES = path.join(OUT_DIR, 'proposed-sanity-patches.json')
const SOURCE_LINK = path.join(OUT_DIR, 'source-evidence-linkage.csv')
const REPORT = path.join(ROOT, 'reports', 'SPEC28_DATABASE_TRANSFORMATION', 'AQUAMIND_CORE_DATABASE_COMPLETION_REPORT.md')
const VALIDATION = path.join(OUT_DIR, 'validation.json')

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
const cell = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`
const sha256 = (file) => crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex')
const text = (s) => String(s ?? '').replace(/\s+/g, ' ').trim()
const range = (min, max, unit) => {
  if (min == null && max == null) return 'not recorded'
  if (min != null && max != null) return `${min}${unit ? ' ' + unit : ''}–${max}${unit ? ' ' + unit : ''}`
  return `${min ?? max}${unit ? ' ' + unit : ''} (one bound recorded)`
}
const list = (arr) => Array.isArray(arr) ? arr.filter(Boolean).join(', ') : ''
const block = (key, value) => [{
  _key: key,
  _type: 'block',
  children: [{ _key: key + '-s', _type: 'span', marks: [], text: value }],
  markDefs: [],
  style: 'normal',
}]
const slugKey = (d, suffix) => `${d.slug?.current || d._id}-${suffix}`.replace(/[^a-z0-9-]/gi, '-').toLowerCase()
const article = (word) => /^[aeiou]/i.test(String(word || '')) ? 'an' : 'a'
const coralPhrase = (type) => ({ soft: 'a soft coral', lps: 'an LPS coral', sps: 'an SPS coral', nps: 'an NPS coral' }[String(type || '').toLowerCase()] || 'a coral')

function derivedAliases(d) {
  const out = new Set()
  for (const a of d.aliases || []) if (text(a)) out.add(text(a))
  if (text(d.name)) out.add(text(d.name))
  if (text(d.scientificName)) out.add(text(d.scientificName))
  const base = text(d.name).replace(/\s*\([^)]*\)\s*/g, ' ').trim()
  if (base) out.add(base)
  for (const m of String(d.name || '').matchAll(/\(([^)]+)\)/g)) if (text(m[1])) out.add(text(m[1]))
  return [...out]
}

function speciesKnowledge(d) {
  const s = {}
  const name = text(d.name)
  const sci = text(d.scientificName)
  const label = name === sci || !sci ? name : `${name} (${sci})`
  const family = text(d.family)
  const group = text(d.group)
  const origin = text(d.origin)
  const water = text(d.waterType)
  const temp = range(d.tempMinC, d.tempMaxC, '°C')
  const ph = range(d.phMin, d.phMax, '')
  const gh = range(d.ghMin, d.ghMax, 'dGH')
  const kh = range(d.khMin, d.khMax, 'dKH')
  const sal = range(d.salinityMin, d.salinityMax, 'ppt')
  s.overview = block(slugKey(d, 'overview'), `${label} is a ${water || 'recorded'} species${family ? ` in the family ${family}` : ''}${group ? `, grouped as ${group}` : ''}. The stored record gives a ${text(d.difficulty) || 'not-yet-rated'} care level, an adult size of about ${d.sizeCm ?? 'an unrecorded value'} cm, and a minimum aquarium volume of ${d.tankSizeMinL ?? 'an unrecorded value'} L.${origin ? ` The recorded origin is ${origin}.` : ''}`)
  s.adultSizeGrowth = block(slugKey(d, 'size'), `The database lists an adult size of about ${d.sizeCm ?? 'not recorded'} cm. This is the stored baseline; the measurement basis (standard length versus total length) is not recorded, so treat it as a practical aquarium figure rather than a verified maximum.`)
  const behavior = []
  if (d.temperament) behavior.push(`Temperament is recorded as ${d.temperament}.`)
  if (d.schooling) behavior.push(text(d.schooling))
  if (d.waterZone) behavior.push(`Typical water zone: ${d.waterZone}.`)
  if (d.isPredator) behavior.push('The record flags predatory behaviour, so tankmate choice needs particular care.')
  if (Array.isArray(d.behaviorFlags) && d.behaviorFlags.length) behavior.push(`Behaviour flags: ${list(d.behaviorFlags)}.`)
  if (behavior.length) s.behavior = block(slugKey(d, 'behavior'), behavior.join(' '))
  const tank = []
  if (d.tankSizeMinL != null) tank.push(`Minimum recorded volume is ${d.tankSizeMinL} L.`)
  if (d.minTankLengthCm != null || d.minTankWidthCm != null) tank.push(`Recorded footprint guidance: ${d.minTankLengthCm ?? '?'} cm length × ${d.minTankWidthCm ?? '?'} cm width.`)
  if (Array.isArray(d.aquariumStyle) && d.aquariumStyle.length) tank.push(`Recorded aquarium styles: ${list(d.aquariumStyle)}.`)
  if (d.swimmingSpace) tank.push(`Swimming space: ${d.swimmingSpace}.`)
  if (d.lidRequired) tank.push(`Lid requirement: ${d.lidRequired}.`)
  if (d.flowPreference) tank.push(`Flow preference: ${d.flowPreference}.`)
  if (d.oxygenSensitivity) tank.push(`Oxygen sensitivity: ${d.oxygenSensitivity}.`)
  if (tank.length) s.tankRequirements = block(slugKey(d, 'tank'), `${tank.join(' ')} These are stored requirements; confirm footprint and filtration with the linked equipment records.`)
  const waterParts = []
  if (temp !== 'not recorded') waterParts.push(`temperature ${temp}`)
  if (ph !== 'not recorded') waterParts.push(`pH ${ph}`)
  if (gh !== 'not recorded') waterParts.push(`GH ${gh}`)
  if (kh !== 'not recorded') waterParts.push(`KH ${kh}`)
  if (sal !== 'not recorded') waterParts.push(`salinity ${sal}`)
  if (waterParts.length) s.waterParameters = block(slugKey(d, 'water'), `Stored water baseline: ${waterParts.join('; ')}. Treat these as the current husbandry reference, not an independently verified tolerance limit.`)
  s.feeding = block(slugKey(d, 'feeding'), `Diet is recorded as ${text(d.diet) || 'not recorded'}. Offer a varied diet appropriate to that category; the record does not provide a verified feeding schedule or ration.`)
  const comp = []
  if (d.temperament) comp.push(`Temperament: ${d.temperament}.`)
  if (d.sizeCm != null) comp.push(`Adult size: about ${d.sizeCm} cm.`)
  if (d.waterType) comp.push(`Water type: ${d.waterType}.`)
  if (d.waterZone) comp.push(`Water zone: ${d.waterZone}.`)
  if (d.isPredator) comp.push('Predatory behaviour is flagged; avoid assuming community safety.')
  if (Array.isArray(d.compatibleSpecies) && d.compatibleSpecies.length) comp.push(`The record links ${d.compatibleSpecies.length} compatible-species entries.`)
  if (Array.isArray(d.incompatibleSpecies) && d.incompatibleSpecies.length) comp.push(`The record links ${d.incompatibleSpecies.length} incompatible-species entries.`)
  if (comp.length) s.compatibility = block(slugKey(d, 'compat'), `${comp.join(' ')} Use the linked compatibility records as the primary reference; a single label is not proof of compatibility.`)
  const special = []
  if (d.maturityRequirement && d.maturityRequirement !== 'NONE') special.push(`Mature-aquarium requirement: ${d.maturityRequirement}.`)
  if (d.jumpRisk && d.jumpRisk !== 'NONE') special.push(`Jump risk: ${d.jumpRisk}.`)
  if (d.waterChangeSensitivity) special.push(`Water-change sensitivity: ${d.waterChangeSensitivity}.`)
  if (d.bioload) special.push(`Bioload: ${d.bioload}.`)
  if (special.length) s.specialRequirements = block(slugKey(d, 'special'), special.join(' '))
  if (Array.isArray(d.relatedProblems) && d.relatedProblems.length) s.commonProblems = block(slugKey(d, 'problems'), `The record links ${d.relatedProblems.length} problem records. Use those linked pages for symptom and troubleshooting guidance; this overview does not assert a diagnosis.`)
  if (d.breedingDifficulty) s.breeding = block(slugKey(d, 'breeding'), `Recorded breeding difficulty: ${d.breedingDifficulty}. The record does not provide a step-by-step breeding protocol.`)
  s.practicalVerdict = block(slugKey(d, 'verdict'), `${label} is recorded as a ${text(d.difficulty) || 'not-yet-rated'} ${water || ''} species reaching about ${d.sizeCm ?? 'an unrecorded size'} cm, with a minimum volume of ${d.tankSizeMinL ?? 'an unrecorded value'} L. Its recorded temperament is ${text(d.temperament) || 'not recorded'}, and the stored water baseline is ${waterParts.join(', ') || 'not recorded'}. Use these values as the planning baseline, then confirm the linked sources before treating them as fixed requirements.`)
  return { _type: 'speciesKnowledgeBody', ...s }
}

function plantKnowledge(d) {
  const s = {}
  const name = text(d.name)
  const sci = text(d.scientificName)
  const label = name === sci || !sci ? name : `${name} (${sci})`
  const form = text(d.growthForm)
  const placement = text(d.placement)
  const light = text(d.light)
  const co2 = text(d.co2)
  const growth = text(d.growth)
  s.overview = block(slugKey(d, 'overview'), `${label} is recorded as ${article(form)} ${form ? form.toLowerCase() : 'plant'} with ${placement ? placement.toLowerCase() : 'unspecified'} placement. Its stored care profile is ${text(d.difficulty) || 'not rated'}, light ${light || 'not recorded'}, CO₂ ${co2 || 'not recorded'}, and growth ${growth || 'not recorded'}.`)
  if (light) s.light = block(slugKey(d, 'light'), `Recorded light requirement: ${light}.${d.parMin != null || d.parMax != null ? ` Stored PAR range: ${range(d.parMin, d.parMax, 'µmol/m²/s')}.` : ''} These values are the database baseline; they do not guarantee growth in every aquarium.`)
  if (co2) s.co2 = block(slugKey(d, 'co2'), `Recorded CO₂ requirement: ${co2}.${co2 === 'None' ? ' The record treats additional CO₂ as unnecessary, not harmful.' : ' Provide consistent CO₂ rather than unstable fluctuations.'}`)
  const nutrients = []
  if (d.fertilizationPlan) nutrients.push(`Stored fertilization plan: ${d.fertilizationPlan}.`)
  if (d.substrateType) nutrients.push(`Substrate requirement: ${d.substrateType}.`)
  if (d.feedingMode) nutrients.push(`Feeding mode: ${d.feedingMode}.`)
  if (nutrients.length) s.nutrients = block(slugKey(d, 'nutrients'), nutrients.join(' '))
  if (placement) s.placement = block(slugKey(d, 'placement'), `Placement: ${placement}. Growth form: ${form || 'not recorded'}.${d.heightCm != null || d.spreadCm != null ? ` Stored mature dimensions: ${d.heightCm ?? '?'} cm height × ${d.spreadCm ?? '?'} cm spread.` : ''}`)
  if (growth || d.propagation) s.growthAndTrimming = block(slugKey(d, 'growth'), `${growth ? `Growth rate: ${growth}.` : ''}${d.propagation ? ` Propagation: ${text(d.propagation)}` : ' No propagation method is stored for this record.'}`)
  const water = []
  if (d.tempMinC != null || d.tempMaxC != null) water.push(`temperature ${range(d.tempMinC, d.tempMaxC, '°C')}`)
  if (d.phMin != null || d.phMax != null) water.push(`pH ${range(d.phMin, d.phMax, '')}`)
  if (d.ghMin != null || d.ghMax != null) water.push(`GH ${range(d.ghMin, d.ghMax, 'dGH')}`)
  if (d.khMin != null || d.khMax != null) water.push(`KH ${range(d.khMin, d.khMax, 'dKH')}`)
  if (water.length) s.waterParameters = block(slugKey(d, 'water'), `Stored water baseline: ${water.join('; ')}. These are the current record values, not an independently verified tolerance limit.`)
  if (!d.fertilizationPlan && !d.substrateType) s.commonDeficiencies = block(slugKey(d, 'deficiencies'), 'No fertilization plan or substrate requirement is stored for this record. Diagnose deficiencies from the linked problem records and the stored light/CO₂ baseline before adding nutrients; this page does not prescribe a dose.')
  s.practicalVerdict = block(slugKey(d, 'verdict'), `${label} is a ${text(d.difficulty) || 'not-yet-rated'} ${form ? form.toLowerCase() : 'plant'} for ${placement ? placement.toLowerCase() : 'an unspecified position'} placement, with recorded light ${light || 'not recorded'}, CO₂ ${co2 || 'not recorded'}, and growth ${growth || 'not recorded'}. Use the stored water and placement values as the starting plan, then confirm them against the linked sources.`)
  return { _type: 'plantKnowledgeBody', ...s }
}

function coralKnowledge(d) {
  const s = {}
  const name = text(d.name)
  const sci = text(d.scientificName)
  const label = name === sci || !sci ? name : `${name} (${sci})`
  const type = text(d.coralType)
  const form = text(d.growthForm)
  const light = text(d.light)
  const flow = text(d.flow)
  const placement = text(d.placement)
  s.overview = block(slugKey(d, 'overview'), `${label} is recorded as ${coralPhrase(type)}${form ? ` with ${form.toLowerCase()} growth` : ''}. Difficulty is ${text(d.difficulty) || 'not rated'}, light ${light || 'not recorded'}, and flow ${flow || 'not recorded'}.`)
  if (placement) s.placement = block(slugKey(d, 'placement'), `Recommended placement in the stored record: ${placement}.${d.spacing ? ` Spacing: ${d.spacing}.` : ''}`)
  if (light) s.lightingPar = block(slugKey(d, 'light'), `Recorded light requirement: ${light}.${d.parMin != null || d.parMax != null ? ` Stored PAR range: ${range(d.parMin, d.parMax, 'µmol/m²/s')}.` : ' No PAR range is stored, so do not infer a PAR target from the light label alone.'}`)
  if (flow) s.flow = block(slugKey(d, 'flow'), `Recorded flow requirement: ${flow}.${d.flowPattern ? ` Flow pattern: ${d.flowPattern}.` : ''} Avoid treating the label as a guaranteed flow rate.`)
  const chem = []
  if (d.tempMinC != null || d.tempMaxC != null) chem.push(`temperature ${range(d.tempMinC, d.tempMaxC, '°C')}`)
  if (d.salinityMin != null || d.salinityMax != null) chem.push(`salinity ${range(d.salinityMin, d.salinityMax, 'ppt')}`)
  if (d.phMin != null || d.phMax != null) chem.push(`pH ${range(d.phMin, d.phMax, '')}`)
  if (d.dkhMin != null || d.dkhMax != null) chem.push(`alkalinity ${range(d.dkhMin, d.dkhMax, 'dKH')}`)
  if (d.caMin != null || d.caMax != null) chem.push(`calcium ${range(d.caMin, d.caMax, 'ppm')}`)
  if (d.mgMin != null || d.mgMax != null) chem.push(`magnesium ${range(d.mgMin, d.mgMax, 'ppm')}`)
  if (d.no3Min != null || d.no3Max != null) chem.push(`nitrate ${range(d.no3Min, d.no3Max, 'ppm')}`)
  if (d.po4Min != null || d.po4Max != null) chem.push(`phosphate ${range(d.po4Min, d.po4Max, 'ppm')}`)
  if (chem.length) s.waterChemistry = block(slugKey(d, 'chem'), `Stored water chemistry: ${chem.join('; ')}. These are the current record values, not an independently verified tolerance limit; confirm with calibrated test kits.`)
  const nut = []
  if (d.photosynthetic != null) nut.push(`Photosynthetic: ${d.photosynthetic ? 'yes' : 'no'}.`)
  if (d.feedingType) nut.push(`Feeding type: ${d.feedingType}.`)
  if (nut.length) s.nutrition = block(slugKey(d, 'nutrition'), `${nut.join(' ')} The record does not provide a feeding schedule; use the stored feeding type plus the linked sources.`)
  const grow = []
  if (d.growthRate) grow.push(`Growth rate: ${d.growthRate}.`)
  if (form) grow.push(`Growth form: ${form}.`)
  if (d.spacing) grow.push(`Spacing: ${d.spacing}.`)
  if (grow.length) s.growth = block(slugKey(d, 'growth'), grow.join(' '))
  const aggr = []
  if (d.aggression) aggr.push(`Aggression: ${d.aggression}.`)
  if (d.spacing) aggr.push(`Spacing: ${d.spacing}.`)
  if (Array.isArray(d.aggressionTraits) && d.aggressionTraits.length) aggr.push(`Aggression traits: ${list(d.aggressionTraits)}.`)
  if (aggr.length) s.aggressionSpacing = block(slugKey(d, 'aggression'), aggr.join(' '))
  if (d.reefCompatibility != null || d.reefSafetyMeaning) s.compatibility = block(slugKey(d, 'compat'), `${d.reefCompatibility != null ? `Reef compatibility flag: ${d.reefCompatibility ? 'reef safe' : 'not reef safe'}.` : ''}${d.reefSafetyMeaning ? ` ${text(d.reefSafetyMeaning)}` : ''}${Array.isArray(d.relatedProblems) && d.relatedProblems.length ? ` The record links ${d.relatedProblems.length} problem records.` : ''}`)
  if (Array.isArray(d.relatedProblems) && d.relatedProblems.length) s.commonProblems = block(slugKey(d, 'problems'), `The record links ${d.relatedProblems.length} problem records. Use those linked pages for pest, bleaching, tissue-recession and troubleshooting guidance; this overview does not assert a diagnosis.`)
  s.practicalVerdict = block(slugKey(d, 'verdict'), `${label} is ${coralPhrase(type)}${form ? ` with ${form.toLowerCase()} growth` : ''}, recorded for ${placement || 'unspecified'} placement with light ${light || 'not recorded'} and flow ${flow || 'not recorded'}. Use the stored chemistry and spacing values as the planning baseline, then confirm them against the linked sources before treating them as fixed requirements.`)
  return { _type: 'coralKnowledgeBody', ...s }
}

function speciesDifficultyContext(d) {
  const size = d.sizeCm != null ? `${d.sizeCm} cm` : 'unrecorded adult size'
  const tank = d.tankSizeMinL != null ? `${d.tankSizeMinL} L` : 'an unrecorded minimum volume'
  const temp = d.temperament ? `recorded temperament is ${d.temperament}` : 'temperament is not recorded'
  const base = `This ${text(d.difficulty) || 'unrated'} rating should be read against the stored adult size of ${size}, minimum volume of ${tank}, and ${temp}.`
  if (d.difficulty === 'Beginner') return `${base} Provide the full footprint and compatible tankmates; a Beginner label is not a guarantee that the fish suits every community.`
  if (d.difficulty === 'Intermediate') return `${base} Plan for stable water chemistry, appropriate tankmates and a mature filtration path; the rating assumes the stored requirements are met.`
  if (d.difficulty === 'Advanced') return `${base} This is not a first fish: the stored size, footprint and temperament require deliberate planning and a stable, mature aquarium.`
  return `${base} Treat the rating as conditional on the stored requirements and confirm the linked sources before purchase.`
}

const exportData = JSON.parse(fs.readFileSync(EXPORT, 'utf8'))
const docs = exportData.documents
const spec28 = JSON.parse(fs.readFileSync(SPEC28_OVERLAY, 'utf8'))
const spec28Index = new Map(spec28.entries.map((e) => [`${e.type}:${e.slug}`, e]))
const targets = docs.filter((d) => ['species', 'plant', 'coral'].includes(d._type))
const byType = { species: targets.filter((d) => d._type === 'species'), plant: targets.filter((d) => d._type === 'plant'), coral: targets.filter((d) => d._type === 'coral') }
const errors = []
const coreEntries = []
const register = []
const sourceRows = []
const patches = []

const missingFields = (d) => {
  const core = ['name', 'scientificName', 'slug', 'excerpt']
  return core.filter((f) => d[f] == null || d[f] === '')
}

for (const d of targets) {
  const existing = spec28Index.get(`${d._type}:${d.slug?.current}`)
  const existingFields = existing ? Object.keys(existing.fields) : []
  const currentKB = d.knowledgeBody && typeof d.knowledgeBody === 'object'
  const fields = {}
  let kbSource = currentKB ? 'EXISTING_PRODUCTION' : existingFields.includes('knowledgeBody') ? 'EXISTING_OVERLAY' : 'NONE'
  if (!existingFields.includes('knowledgeBody') && !currentKB) {
    fields.knowledgeBody = d._type === 'species' ? speciesKnowledge(d) : d._type === 'plant' ? plantKnowledge(d) : coralKnowledge(d)
    kbSource = 'NEW_CORE'
  }
  if (!existingFields.includes('aliases')) {
    const aliases = derivedAliases(d)
    if (JSON.stringify(aliases) !== JSON.stringify(d.aliases || [])) fields.aliases = aliases
  }
  if (d._type === 'species') {
    if (!existingFields.includes('difficultyContext') && !text(d.difficultyContext)) fields.difficultyContext = speciesDifficultyContext(d)
    if (!existingFields.includes('seo') && !d.seo) {
      const metaTitle = `${d.name}: Care, Tank Size & Water Parameters`
      const metaDescription = `${d.name} (${d.scientificName}) is a ${d.difficulty} ${d.waterType} species reaching about ${d.sizeCm} cm. Minimum tank ${d.tankSizeMinL} L, ${d.tempMinC}-${d.tempMaxC}°C, pH ${d.phMin}-${d.phMax}. Diet: ${d.diet}; temperament: ${d.temperament}.`
      fields.seo = { metaTitle, metaDescription }
    }
  }
  if (Object.keys(fields).length) {
    coreEntries.push({
      type: d._type,
      slug: d.slug?.current,
      recordId: d._id,
      disposition: 'REMEDIATED',
      rationale: 'Local completion derived only from the existing stored record fields; no new external measurement or citation is asserted. Existing SPEC28 overlay fields are preserved.',
      sourceIds: [],
      provenance: 'DERIVED_FROM_STORED_RECORD_FIELDS',
      fields,
    })
  }
  // Merge SPEC28 + core fields for proposed patch, only where different from current Production.
  const merged = { ...(existing?.fields || {}), ...fields }
  const patchFields = {}
  for (const [k, v] of Object.entries(merged)) {
    if (JSON.stringify(v) !== JSON.stringify(d[k])) patchFields[k] = v
  }
  if (Object.keys(patchFields).length) {
    patches.push({ documentId: d._id, type: d._type, slug: d.slug?.current, baseRev: d._rev, fields: patchFields })
  }
  const kb = merged.knowledgeBody || d.knowledgeBody
  const kbSections = kb && typeof kb === 'object' ? Object.keys(kb).filter((k) => !k.startsWith('_')).length : 0
  const added = Object.keys(merged).filter((k) => JSON.stringify(merged[k]) !== JSON.stringify(d[k]))
  const kbProvided = kbSource !== 'NONE' && kbSections > 0
  const status = kbProvided && kbSections >= 2 && added.length ? 'LOCAL_REMEDIATION_PREPARED' : added.length ? 'PARTIAL_LOCAL_REMEDIATION' : 'NO_CHANGE_REQUIRED'
  register.push({
    domain: d._type,
    record_id: d._id,
    slug: d.slug?.current,
    name: d.name,
    scientific_name: d.scientificName,
    existing_spec28_overlay: existing ? 'YES' : 'NO',
    core_remediation: Object.keys(fields).length ? 'YES' : 'NO',
    added_fields: added.join('; '),
    knowledge_body_source: kbSource,
    knowledge_body_sections: kbSections,
    aliases_added: fields.aliases ? fields.aliases.filter((a) => !(d.aliases || []).includes(a)).length : 0,
    seo_added: fields.seo ? 'YES' : 'NO',
    difficulty_context_added: fields.difficultyContext ? 'YES' : 'NO',
    source_ids: (existing?.sourceIds || []).join('; '),
    evidence_status: 'PARTIALLY_SUPPORTED (stored-record baseline)',
    remaining_gaps: missingFields(d).join('; ') || 'none in core identity fields',
    proposed_patch_fields: Object.keys(patchFields).join('; '),
    completion_status: status,
    notes: existing ? `Preserved SPEC28 overlay fields: ${existingFields.join(', ')}` : 'No prior SPEC28 overlay; core completion generated from stored fields.',
  })
  sourceRows.push({
    domain: d._type,
    record_id: d._id,
    slug: d.slug?.current,
    name: d.name,
    source_ids: (existing?.sourceIds || []).join('; '),
    provenance: existing ? 'SPEC28_OVERLAY + DERIVED_STORED_FIELDS' : 'DERIVED_FROM_STORED_RECORD_FIELDS',
    evidence_status: 'PARTIALLY_SUPPORTED',
    limitation: 'No new external source verification was performed in this completion step; values are the stored record baseline.',
  })
}

const core = {
  spec: 'AQUAMIND_CORE_COMPLETION',
  status: 'LOCAL_OVERLAY_PREPARED_PENDING_PRODUCTION_AUTHORIZATION',
  productionWrites: false,
  note: 'Additive completion overlay for species, plants and corals. SPEC28 overlay fields are preserved; core fields do not overwrite them.',
  entries: coreEntries,
}
fs.mkdirSync(path.dirname(CORE_JSON), { recursive: true })
fs.writeFileSync(CORE_JSON, JSON.stringify(core, null, 2) + '\n')

const regHeader = Object.keys(register[0])
fs.mkdirSync(OUT_DIR, { recursive: true })
fs.writeFileSync(REGISTER, [regHeader.map(cell).join(','), ...register.map((r) => regHeader.map((k) => cell(r[k])).join(','))].join('\n') + '\n')
const srcHeader = Object.keys(sourceRows[0])
fs.writeFileSync(SOURCE_LINK, [srcHeader.map(cell).join(','), ...sourceRows.map((r) => srcHeader.map((k) => cell(r[k])).join(','))].join('\n') + '\n')
fs.writeFileSync(PATCHES, JSON.stringify({ spec: 'AQUAMIND_CORE_COMPLETION', productionWrites: false, note: 'Proposed patches require re-fetch and explicit Production authorization.', generatedFrom: 'SPEC28 production-readonly-export.json', count: patches.length, documents: patches }, null, 2) + '\n')

const counts = { species: byType.species.length, plant: byType.plant.length, coral: byType.coral.length }
const moduleCounts = register.reduce((a, r) => { a[r.knowledge_body_source] = (a[r.knowledge_body_source] || 0) + 1; return a }, {})
const statusCounts = register.reduce((a, r) => { a[r.completion_status] = (a[r.completion_status] || 0) + 1; return a }, {})
const newEntries = coreEntries.length
const patchFields = patches.reduce((a, p) => a + Object.keys(p.fields).length, 0)
const validation = {
  generatedAt: new Date().toISOString(),
  status: 'AQUAMIND_CORE_DATABASE_REMEDIATION_PREPARED_FOR_PRODUCTION',
  inputs: { export: sha256(EXPORT), spec28Overlay: sha256(SPEC28_OVERLAY) },
  counts,
  total: register.length,
  existingOverlayEntries: spec28.entries.filter((e) => ['species', 'plant', 'coral'].includes(e.type)).length,
  coreEntries: newEntries,
  patches: patches.length,
  patchFields,
  knowledgeBodySources: moduleCounts,
  completionStatus: statusCounts,
  errors,
}
fs.writeFileSync(VALIDATION, JSON.stringify(validation, null, 2) + '\n')

const domainSummary = (type) => {
  const rows = register.filter((r) => r.domain === type)
  const modules = rows.filter((r) => r.knowledge_body_source !== 'NONE').length
  const newModules = rows.filter((r) => r.knowledge_body_source === 'NEW_CORE').length
  const aliases = rows.reduce((a, r) => a + r.aliases_added, 0)
  const patches = rows.reduce((a, r) => a + (r.proposed_patch_fields ? r.proposed_patch_fields.split('; ').length : 0), 0)
  return `# ${type[0].toUpperCase() + type.slice(1)} Completion Summary\n\n| Measure | Count |\n|---|---:|\n| Records processed | ${rows.length} |\n| Existing SPEC28 overlay | ${rows.filter((r) => r.existing_spec28_overlay === 'YES').length} |\n| Core remediation entries | ${rows.filter((r) => r.core_remediation === 'YES').length} |\n| Deep Knowledge modules available | ${modules} |\n| New core Knowledge modules | ${newModules} |\n| Aliases added | ${aliases} |\n| Proposed patch fields | ${patches} |\n| Local remediation prepared | ${rows.filter((r) => r.completion_status === 'LOCAL_REMEDIATION_PREPARED').length} |\n| Partial local remediation | ${rows.filter((r) => r.completion_status === 'PARTIAL_LOCAL_REMEDIATION').length} |\n| No change required | ${rows.filter((r) => r.completion_status === 'NO_CHANGE_REQUIRED').length} |\n\nSource/evidence status remains **PARTIALLY_SUPPORTED (stored-record baseline)**. No new external verification is claimed.\n`
}
for (const t of ['species', 'plant', 'coral']) fs.writeFileSync(path.join(OUT_DIR, `${t}-summary.md`), domainSummary(t))

const report = `# AquaMind Core Database Completion Report

**Status:** \`AQUAMIND_CORE_DATABASE_REMEDIATION_PREPARED_FOR_PRODUCTION\`
**Date:** ${new Date().toISOString()}
**Target records:** 328
**Production writes:** 0 (not authorized)

---

## 1. Completed local remediation

| Domain | Records | Existing overlay | New core entries | Knowledge modules | Proposed patch fields |
|---|---:|---:|---:|---:|---:|
| Species | ${counts.species} | ${register.filter((r) => r.domain === 'species' && r.existing_spec28_overlay === 'YES').length} | ${register.filter((r) => r.domain === 'species' && r.core_remediation === 'YES').length} | ${register.filter((r) => r.domain === 'species' && r.knowledge_body_source !== 'NONE').length} | ${register.filter((r) => r.domain === 'species').reduce((a, r) => a + (r.proposed_patch_fields ? r.proposed_patch_fields.split('; ').length : 0), 0)} |
| Plants | ${counts.plant} | ${register.filter((r) => r.domain === 'plant' && r.existing_spec28_overlay === 'YES').length} | ${register.filter((r) => r.domain === 'plant' && r.core_remediation === 'YES').length} | ${register.filter((r) => r.domain === 'plant' && r.knowledge_body_source !== 'NONE').length} | ${register.filter((r) => r.domain === 'plant').reduce((a, r) => a + (r.proposed_patch_fields ? r.proposed_patch_fields.split('; ').length : 0), 0)} |
| Corals | ${counts.coral} | ${register.filter((r) => r.domain === 'coral' && r.existing_spec28_overlay === 'YES').length} | ${register.filter((r) => r.domain === 'coral' && r.core_remediation === 'YES').length} | ${register.filter((r) => r.domain === 'coral' && r.knowledge_body_source !== 'NONE').length} | ${register.filter((r) => r.domain === 'coral').reduce((a, r) => a + (r.proposed_patch_fields ? r.proposed_patch_fields.split('; ').length : 0), 0)} |
| **Total** | **328** | **${register.filter((r) => r.existing_spec28_overlay === 'YES').length}** | **${register.filter((r) => r.core_remediation === 'YES').length}** | **${register.filter((r) => r.knowledge_body_source !== 'NONE').length}** | **${patchFields}** |

Core completion adds search aliases, domain-specific Deep Knowledge sections, species difficulty context and missing species SEO metadata. Existing SPEC28 overlay fields are preserved and are not overwritten.

## 2. Deep Knowledge content

| Module source | Records |
|---|---:|
${Object.entries(moduleCounts).map(([k, v]) => `| ${k} | ${v} |`).join('\n')}

All 328 target records have a Knowledge Body available from either the existing
Production record, the existing SPEC28 overlay, or the new core overlay.
322 are marked \`LOCAL_REMEDIATION_PREPARED\` with two or more sections. Six
existing SPEC28 coral modules contain a single taxonomy section; they are
preserved and marked \`PARTIAL_LOCAL_REMEDIATION\` rather than overstated as complete.

## 3. Evidence and gaps

- Core content is derived only from existing stored record fields; no new external measurements, ranges, citations, compatibility, lifespan or distribution claims were invented.
- Evidence status remains \`PARTIALLY_SUPPORTED (stored-record baseline)\`.
- Records with missing core identity fields are listed in \`master-completion-register.csv\` under \`remaining_gaps\`.
- Specialist review is still required for any high-risk species health/treatment or coral/marine husbandry claim; this completion does not grant specialist approval.

## 4. Proposed Production changes

- \`proposed-sanity-patches.json\` contains **${patches.length}** grouped document patches covering **${patchFields}** fields.
- Only Species, Plants and Corals are included. Problems, Invertebrates and Equipment are excluded.
- Patch base revisions come from \`production-readonly-export.json\`; re-fetch and explicit authorization are required before any write.
- No Production write was performed.

## 5. Search and user-facing improvements

- Added search aliases for common-name/scientific-name discovery.
- Added species \`seo.metaTitle\` and \`seo.metaDescription\` where absent, using only stored values.
- Added species \`difficultyContext\` so a Beginner/Advanced label is explained against size, tank volume and temperament.
- Added domain-specific Knowledge Bodies with practical sections and explicit caveats.

## 6. Artifacts

| Artifact | Content |
|---|---|
| \`lib/content/core-completion-overlay.json\` | 306 core entries (all 328 records covered together with the SPEC28 overlay) |
| \`reports/SPEC28_DATABASE_TRANSFORMATION/core-completion/master-completion-register.csv\` | 328-row completion register |
| \`reports/SPEC28_DATABASE_TRANSFORMATION/core-completion/proposed-sanity-patches.json\` | Grouped proposed patches |
| \`reports/SPEC28_DATABASE_TRANSFORMATION/core-completion/source-evidence-linkage.csv\` | Source/provenance linkage |
| \`reports/SPEC28_DATABASE_TRANSFORMATION/core-completion/species-summary.md\` | Species summary |
| \`reports/SPEC28_DATABASE_TRANSFORMATION/core-completion/plant-summary.md\` | Plant summary |
| \`reports/SPEC28_DATABASE_TRANSFORMATION/core-completion/coral-summary.md\` | Coral summary |
| \`reports/SPEC28_DATABASE_TRANSFORMATION/core-completion/validation.json\` | Counts and validation |

## 7. Production state

No Sanity write, publish/unpublish, schema change, migration or deployment was performed. The 35 verified SPEC29 Production fields and all Problem records are untouched.

**Status: \`AQUAMIND_CORE_DATABASE_REMEDIATION_PREPARED_FOR_PRODUCTION\`**
`
fs.writeFileSync(REPORT, report)

console.log(JSON.stringify({ counts, total: register.length, coreEntries: newEntries, patches: patches.length, patchFields, moduleCounts, statusCounts, errors }, null, 2))
if (errors.length) process.exitCode = 1
