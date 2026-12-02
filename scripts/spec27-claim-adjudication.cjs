const fs = require('node:fs')
const path = require('node:path')

const ROOT = path.resolve(__dirname, '..')
const EXPORT = path.join(ROOT, 'reports', 'SPEC27_DATABASE_EXPORT', 'full-local-export.json')
const SNAPSHOT = path.join(ROOT, 'reports', 'SPEC27_EVIDENCE_ACQUISITION', 'local-snapshot.json')
const REGISTER = path.join(ROOT, 'reports', 'SPEC27_EVIDENCE_ACQUISITION', 'claim-evidence-register.csv')
const RELATIONSHIPS = path.join(ROOT, 'reports', 'SPEC27_DATABASE_EXPORT', 'relationship-inventory.json')
const OUT_DIR = path.join(ROOT, 'reports', 'SPEC27_CLAIM_ADJUDICATION')

function readJson(file) {
  return JSON.parse(fs.readFileSync(file, 'utf8'))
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
      if (row.some((x) => x.trim() !== '')) rows.push(row)
      row = []
      cur = ''
    } else if (c !== '\r') cur += c
  }
  if (cur || row.length) { row.push(cur); rows.push(row) }
  const header = rows.shift()
  return rows.map((values) => Object.fromEntries(header.map((key, i) => [key, values[i] ?? ''])))
}

function toText(value) {
  if (typeof value === 'string') return value
  if (!Array.isArray(value)) return value ?? null
  return value.map((block) => (block.children || []).map((child) => child.text || '').join('')).filter(Boolean).join('\n\n')
}

function stateOf(rawRecord, keys) {
  const present = keys.filter((key) => Object.prototype.hasOwnProperty.call(rawRecord, key))
  if (present.length === 0) return { state: 'MISSING', value: null }
  const value = present.length === 1 ? rawRecord[present[0]] : Object.fromEntries(present.map((key) => [key, rawRecord[key]]))
  if (value === null) return { state: 'NULL', value: null }
  return { state: 'PRESENT', value }
}

function claimIdForKey(key) {
  const map = {
    taxonomy: 'XEN-TAXONOMY', pulsing: 'XEN-PULSING', photosynthetic: 'XEN-NUTRITION',
    temperature: 'XEN-TEMP', temperatureTolerance: 'XEN-TEMP-TOL', salinity: 'XEN-SALINITY',
    ph: 'XEN-PH', alkalinity: 'XEN-ALK', calcium: 'XEN-CA', magnesium: 'XEN-MG',
    nitrate: 'XEN-NO3', phosphate: 'XEN-PO4', par: 'XEN-PAR', flow: 'XEN-FLOW',
    placement: 'XEN-PLACEMENT', growthRisk: 'XEN-GROWTH', reefSafety: 'XEN-REEF', difficulty: 'XEN-DIFF',
  }
  return map[key] || key
}

function sourceInfo(ids, sourceById) {
  const sources = ids.map((id) => sourceById.get(id)).filter(Boolean)
  return {
    sourceIds: sources.map((source) => source.sourceId),
    sourceScope: sources.map((source) => `${source.title}: ${source.limitations || 'no recorded limitation'}`).join(' | '),
  }
}

function makeClaim(options) {
  const {
    fieldPath, claimKey, currentState, currentValue, fixtureOverlayValue, provenance,
    proposedValue, disposition, sourceIds = [], sourceScope = '', confidence = 'UNVERIFIED',
    rationale, specialistReviewRequired = false, humanApprovalRequired = false,
    namedReviewerRequired = true, changesMeaning = 'NONE', enumChange = false,
  } = options
  return {
    fieldPath,
    claimKey,
    currentState,
    currentValue,
    fixtureOverlayValue: fixtureOverlayValue ?? null,
    provenance,
    proposedValue: proposedValue ?? null,
    disposition,
    sourceIds,
    sourceScope,
    confidence,
    rationale,
    specialistReviewRequired,
    humanApprovalRequired,
    namedReviewerRequired,
    changesMeaning,
    enumChange,
  }
}

function main() {
  const full = readJson(EXPORT)
  const snapshot = readJson(SNAPSHOT)
  const register = parseCsv(fs.readFileSync(REGISTER, 'utf8'))
  const relationship = readJson(RELATIONSHIPS)
  const sourceById = new Map((snapshot.sources || []).map((source) => [source.sourceId, source]))
  const fixtureByKey = new Map((snapshot.records || []).map((record) => [`${record.recordType}:${record.slug}`, record]))
  const recordByKey = new Map(full.records.map((record) => [`${record.recordType}:${record.slug}`, record]))
  const registerByClaim = new Map()
  for (const row of register) {
    const key = `${row.recordSlug}:${row.claimId}`
    if (!registerByClaim.has(key)) registerByClaim.set(key, [])
    registerByClaim.get(key).push(row)
  }

  const records = []

  // Xenia claim adjudication.
  const xenia = recordByKey.get('coral:xenia-spp')
  const xeniaFixture = fixtureByKey.get('coral:xenia-spp')
  const xeniaClaims = []
  const xeniaSpecs = [
    { key: 'taxonomy', path: 'scientificName', rawKeys: ['scientificName'], disposition: 'ACCEPT_AS_SUPPORTED', rationale: 'The export identifies the record as Xenia spp.; S1/S2 support Unomia stolonifera taxonomy but not a species-level rewrite.' },
    { key: 'pulsing', path: 'excerpt', rawKeys: ['excerpt'], disposition: 'ACCEPT_AS_SUPPORTED', rationale: 'The export excerpt describes pulsing polyps; S2 directly supports pulsing behaviour.' },
    { key: 'photosynthetic', path: 'photosynthetic', rawKeys: ['photosynthetic'], disposition: 'ACCEPT_AS_SUPPORTED', rationale: 'The export stores photosynthetic=true; S2 supports zooxanthellae and photosynthetic nutrition.' },
    { key: 'temperature', path: 'tempMinC/tempMaxC', rawKeys: ['tempMinC', 'tempMaxC'], disposition: 'ACCEPT_AS_SUPPORTED', rationale: 'Export temperature 24–27 °C is within the hobby ranges; keep target separate from lab tolerance.' },
    { key: 'temperatureTolerance', path: 'careConfidence.temperatureTolerance', rawKeys: [], disposition: 'PROPOSE_EDITORIAL_CHANGE', proposed: { displayValue: '26–32 °C (experimental tolerance)', basis: 'TOLERANCE', note: 'Laboratory tolerance only; not a home-aquarium target.' }, changesMeaning: 'DISPLAY', rationale: 'S3 supports laboratory tolerance; it must not be promoted to a target.' },
    { key: 'salinity', path: 'salinity', rawKeys: ['salinityMin', 'salinityMax'], disposition: 'PROPOSE_EDITORIAL_CHANGE', proposed: { displayValue: '1.023–1.026 SG', unit: 'SG', referenceTemperature: 'not stated' }, changesMeaning: 'FACTUAL', rationale: 'S4/S5/S6 support a hobby SG range; numeric ppt fields are absent and SG must not be mixed with ‰.' },
    { key: 'ph', path: 'phMin/phMax', rawKeys: ['phMin', 'phMax'], disposition: 'CONFLICT', rationale: 'Sources disagree (8.1–8.4 vs >8.3); laboratory pH 8.6 is context only.' },
    { key: 'alkalinity', path: 'dkhMin/dkhMax', rawKeys: ['dkhMin', 'dkhMax'], disposition: 'CONFLICT', rationale: 'Sources disagree (8–12 vs 8–11 dKH); laboratory °dH is a different unit and stability causality is unresolved.' },
    { key: 'calcium', path: 'caMin/caMax', rawKeys: ['caMin', 'caMax'], disposition: 'PROPOSE_EDITORIAL_CHANGE', proposed: { min: 400, max: 450, unit: 'ppm' }, changesMeaning: 'FACTUAL', rationale: 'S4/S5/S6 support a 400–450 ppm hobby range; S5 extends the source-specific range to 380–450.' },
    { key: 'magnesium', path: 'mgMin/mgMax', rawKeys: ['mgMin', 'mgMax'], disposition: 'PROPOSE_EDITORIAL_CHANGE', proposed: { min: 1250, max: 1350, unit: 'ppm' }, changesMeaning: 'FACTUAL', rationale: 'S4/S6 support 1250–1350 ppm; laboratory mean is higher and variable, not a target.' },
    { key: 'nitrate', path: 'no3Min/no3Max', rawKeys: ['no3Min', 'no3Max'], disposition: 'CONFLICT', rationale: 'S4 5–25 ppm vs S6 5–15 ppm; laboratory <0.5 mg/L. No universal target.' },
    { key: 'phosphate', path: 'po4Min/po4Max', rawKeys: ['po4Min', 'po4Max'], disposition: 'CONFLICT', rationale: 'Hobby 0.03–0.1 ppm vs experimental 1–8 µM; no universal target.' },
    { key: 'par', path: 'parMin/parMax', rawKeys: ['parMin', 'parMax'], disposition: 'CONFLICT', rationale: 'S4 50–150 vs S5/S6 100–200; laboratory ~100. Do not average.' },
    { key: 'flow', path: 'flow', rawKeys: ['flow'], disposition: 'ACCEPT_AS_SUPPORTED', rationale: 'Export stores Moderate; S4/S5/S6 support a qualitative low–moderate/indirect description. No numeric velocity.' },
    { key: 'placement', path: 'suitabilityConditions', rawKeys: ['placement'], disposition: 'PROPOSE_EDITORIAL_CHANGE', proposed: 'Placement is conditional on light, flow and an isolation/containment plan; “mid rock” is not a universal rule.', changesMeaning: 'DISPLAY', rationale: 'S4/S5 support isolated-rock/containment placement, not a universal mid-rock rule.' },
    { key: 'growthRisk', path: 'growthRisk', rawKeys: [], disposition: 'PROPOSE_EDITORIAL_CHANGE', proposed: 'HIGH', changesMeaning: 'FACTUAL', rationale: 'S2 supports rapid growth, vegetative spread and overgrowth risk; introduced-range cover is not an aquarium spread rate.' },
    { key: 'reefSafety', path: 'reefCompatibility/reefSafetyMeaning', rawKeys: ['reefCompatibility'], disposition: 'PROPOSE_EDITORIAL_CHANGE', proposed: { reefCompatibility: true, reefSafetyMeaning: 'Not an unconditional reef-safe guarantee; rapid overgrowth can affect neighbouring corals.' }, changesMeaning: 'DISPLAY', rationale: 'S2 supports overgrowth/competition, not a universal reef-safe definition; legacy true must not render as an unconditional yes.' },
    { key: 'difficulty', path: 'difficultyContext', rawKeys: ['difficulty'], disposition: 'PROPOSE_EDITORIAL_CHANGE', proposed: 'Beginner only with isolation/containment and stable parameters; not a set-and-forget coral.', changesMeaning: 'DISPLAY', rationale: 'S4/S5/S6 call it beginner-friendly, but containment and stability are the actual constraints.' },
  ]

  for (const spec of xeniaSpecs) {
    const state = stateOf(xenia.rawRecord, spec.rawKeys)
    const fixtureClaim = (xeniaFixture?.careConfidence || []).find((claim) => claim.claimKey === spec.key)
    const info = sourceInfo(fixtureClaim?.sourceIds || [], sourceById)
    const registerRows = registerByClaim.get(`xenia-spp:${claimIdForKey(spec.key)}`) || []
    const region = registerRows[0]
    const specialist = ['ph', 'alkalinity', 'nitrate', 'phosphate', 'par', 'reefSafety'].includes(spec.key)
    xeniaClaims.push(makeClaim({
      fieldPath: spec.path,
      claimKey: spec.key,
      currentState: state.state,
      currentValue: state.value,
      fixtureOverlayValue: fixtureClaim?.displayValue || fixtureClaim?.note || null,
      provenance: state.state === 'MISSING' ? 'ABSENT' : 'LOCAL_BASELINE_EXPORT',
      proposedValue: spec.proposed ?? null,
      disposition: spec.disposition,
      sourceIds: info.sourceIds,
      sourceScope: region ? `${region.sourceTitle}: ${region.supports}` : info.sourceScope,
      confidence: fixtureClaim?.confidence || (spec.disposition === 'CONFLICT' ? 'LOW' : 'MEDIUM'),
      rationale: spec.rationale,
      specialistReviewRequired: specialist,
      humanApprovalRequired: spec.disposition === 'PROPOSE_EDITORIAL_CHANGE' || spec.disposition === 'CONFLICT' || specialist,
      changesMeaning: spec.changesMeaning || 'NONE',
      enumChange: false,
    }))
  }
  records.push({ recordType: 'coral', recordId: 'xenia-spp', claims: xeniaClaims })

  // Oscar adjudication.
  const oscar = recordByKey.get('species:oscar')
  const oscarFixture = fixtureByKey.get('species:oscar')
  const oscarClaims = []
  const oscarSpecs = [
    { path: 'sizeCm', key: 'sizeCm', rawKeys: ['sizeCm'], disposition: 'ACCEPT_AS_SUPPORTED', sourceIds: ['S7'], rationale: 'Export size 35 cm matches S7 350 mm standard length.' },
    { path: 'tankSizeMinL', key: 'tankSizeMinL', rawKeys: ['tankSizeMinL'], disposition: 'PROPOSE_EDITORIAL_CHANGE', proposed: { min: 540, unit: 'L', note: 'Approximately 540 L for one adult; larger for a pair or group.' }, changesMeaning: 'FACTUAL', sourceIds: ['S7'], rationale: 'S7 gives a 150 × 60 cm base (~540 L) as minimum for one adult; export stores 400 L.' },
    { path: 'difficulty', key: 'difficulty', rawKeys: ['difficulty'], disposition: 'PROPOSE_EDITORIAL_CHANGE', proposed: 'Intermediate', changesMeaning: 'ENUM', sourceIds: ['S7'], rationale: 'S7 rates Oscar Moderate (5/8); stored Beginner is contested. This is an enum proposal, not a silent rewrite.' },
    { path: 'difficultyContext', key: 'difficultyContext', rawKeys: [], disposition: 'PROPOSE_EDITORIAL_CHANGE', proposed: oscarFixture?.fields?.difficultyContext || null, changesMeaning: 'DISPLAY', sourceIds: ['S7'], rationale: 'Add the SPEC24.2 contextual qualification; no enum change is implied by this row alone.' },
    { path: 'notRecommendedFor', key: 'notRecommendedFor', rawKeys: [], disposition: 'PROPOSE_EDITORIAL_CHANGE', proposed: oscarFixture?.fields?.notRecommendedFor || [], changesMeaning: 'DISPLAY', sourceIds: ['S7'], rationale: 'Add the recorded exclusions for small tanks and short-term setups.' },
    { path: 'lifespan', key: 'lifespan', rawKeys: [], disposition: 'NOT_ASSESSABLE_FROM_SNAPSHOT', sourceIds: ['S7'], rationale: 'S7 supports 10–20 years, but the full local export has no lifespan field; cannot produce a field-level patch.' },
  ]
  for (const spec of oscarSpecs) {
    const state = stateOf(oscar.rawRecord, spec.rawKeys)
    const info = sourceInfo(spec.sourceIds, sourceById)
    oscarClaims.push(makeClaim({
      fieldPath: spec.path, claimKey: spec.key, currentState: state.state, currentValue: state.value,
      fixtureOverlayValue: spec.key === 'difficultyContext' ? oscarFixture?.fields?.difficultyContext : spec.key === 'notRecommendedFor' ? (oscarFixture?.fields?.notRecommendedFor || []).join('; ') : null,
      provenance: state.state === 'MISSING' ? 'ABSENT' : 'LOCAL_BASELINE_EXPORT',
      proposedValue: spec.proposed ?? null, disposition: spec.disposition, sourceIds: info.sourceIds,
      sourceScope: info.sourceScope, confidence: 'HIGH', rationale: spec.rationale,
      specialistReviewRequired: false, humanApprovalRequired: spec.disposition === 'PROPOSE_EDITORIAL_CHANGE',
      changesMeaning: spec.changesMeaning || 'NONE', enumChange: spec.changesMeaning === 'ENUM',
    }))
  }
  records.push({ recordType: 'species', recordId: 'oscar', claims: oscarClaims })

  // Koi adjudication.
  const koi = recordByKey.get('species:koi')
  const koiFixture = fixtureByKey.get('species:koi')
  const koiClaims = []
  const koiSpecs = [
    { path: 'sizeCm', key: 'sizeCm', rawKeys: ['sizeCm'], disposition: 'CONFLICT', sourceIds: ['S8', 'S9'], rationale: 'Export stores 90 cm; S8 Longfin Koi gives 24–30 inches; S9 standard Koi gives 80 cm. The record does not identify standard vs Longfin, so the size is not safely mergeable.' },
    { path: 'tankSizeMinL', key: 'tankSizeMinL', rawKeys: ['tankSizeMinL'], disposition: 'PROPOSE_EDITORIAL_CHANGE', proposed: { min: 3785, unit: 'L', note: 'Pond minimum volume; 1,000 L is not an adequate pond size.' }, changesMeaning: 'FACTUAL', sourceIds: ['S8', 'S9'], rationale: 'Export stores 200 L; S8 gives 1,000 gallons pond minimum and S9 gives 3,785 L minimum. 3,785 L is a minimum, not a recommended pond size.' },
    { path: 'difficulty', key: 'difficulty', rawKeys: ['difficulty'], disposition: 'NO_CHANGE', sourceIds: ['S8', 'S9'], rationale: 'S8 calls Longfin Koi beginner; S9 does not give a beginner rating. Keep the enum unchanged; context carries the pond qualification.' },
    { path: 'difficultyContext', key: 'difficultyContext', rawKeys: [], disposition: 'PROPOSE_EDITORIAL_CHANGE', proposed: koiFixture?.fields?.difficultyContext || null, changesMeaning: 'DISPLAY', sourceIds: ['S8', 'S9'], rationale: 'Add pond-versus-indoor-aquarium qualification; enum change is a separate decision.' },
    { path: 'notRecommendedFor', key: 'notRecommendedFor', rawKeys: [], disposition: 'PROPOSE_EDITORIAL_CHANGE', proposed: koiFixture?.fields?.notRecommendedFor || [], changesMeaning: 'DISPLAY', sourceIds: ['S8', 'S9'], rationale: 'Add explicit exclusions for typical indoor aquariums and undersized ponds.' },
    { path: 'excerpt', key: 'indoorSuitability', rawKeys: ['excerpt'], disposition: 'PROPOSE_EDITORIAL_CHANGE', proposed: 'Primarily a pond fish; not suited to typical indoor aquariums.', changesMeaning: 'DISPLAY', sourceIds: ['S9'], rationale: 'Export excerpt says it can be kept in very large indoor tanks; S9 says koi are entirely unsuitable for indoor aquariums. Reword to the source-supported scope.' },
  ]
  for (const spec of koiSpecs) {
    const state = stateOf(koi.rawRecord, spec.rawKeys)
    const info = sourceInfo(spec.sourceIds, sourceById)
    koiClaims.push(makeClaim({
      fieldPath: spec.path, claimKey: spec.key, currentState: state.state, currentValue: state.value,
      fixtureOverlayValue: spec.key === 'difficultyContext' ? koiFixture?.fields?.difficultyContext : spec.key === 'notRecommendedFor' ? (koiFixture?.fields?.notRecommendedFor || []).join('; ') : null,
      provenance: state.state === 'MISSING' ? 'ABSENT' : 'LOCAL_BASELINE_EXPORT',
      proposedValue: spec.proposed ?? null, disposition: spec.disposition, sourceIds: info.sourceIds,
      sourceScope: info.sourceScope, confidence: spec.disposition === 'CONFLICT' ? 'LOW' : 'MEDIUM', rationale: spec.rationale,
      specialistReviewRequired: false, humanApprovalRequired: spec.disposition === 'PROPOSE_EDITORIAL_CHANGE' || spec.disposition === 'CONFLICT',
      changesMeaning: spec.changesMeaning || 'NONE', enumChange: false,
    }))
  }
  records.push({ recordType: 'species', recordId: 'koi', claims: koiClaims })

  // Problem adjudication.
  const problemSlugs = [
    'problem-coral-bleaching', 'problem-brown-jelly-disease', 'problem-rapid-tissue-necrosis-rtn',
    'problem-slow-tissue-necrosis-stn', 'problem-aiptasia-infestation', 'hydra-infestation', 'planaria-infestation',
  ]
  for (const slug of problemSlugs) {
    const exported = recordByKey.get(`problem:${slug}`)
    const fixture = fixtureByKey.get(`problem:${slug}`)
    const claims = []
    const fields = ['symptoms', 'causes', 'whatToCheck', 'whatNotToDo']
    for (const field of fields) {
      const state = stateOf(exported.rawRecord, [field])
      const special =
        (slug === 'problem-aiptasia-infestation' && field === 'whatToCheck') ||
        (slug === 'problem-rapid-tissue-necrosis-rtn' && field === 'whatToCheck')
      const proposed = slug === 'problem-aiptasia-infestation' && field === 'whatToCheck'
        ? 'Targeted removal options exist in the hobby, but their safety and effectiveness are not reviewed by this SPEC. No specific method is recommended here.'
        : slug === 'problem-rapid-tissue-necrosis-rtn' && field === 'whatToCheck'
          ? 'Identify how far the tissue loss has progressed. Do not cut or fragment the colony without specialist guidance; a treatment decision is not yet verified.'
          : null
      claims.push(makeClaim({
        fieldPath: field,
        claimKey: field,
        currentState: state.state,
        currentValue: state.state === 'PRESENT' ? toText(state.value) : state.value,
        fixtureOverlayValue: fixture?.fields?.[field] ?? null,
        provenance: state.state === 'MISSING' ? 'ABSENT' : 'LOCAL_BASELINE_EXPORT',
        proposedValue: proposed,
        disposition: special ? 'PROPOSE_EDITORIAL_CHANGE' : 'INSUFFICIENT',
        sourceIds: [],
        sourceScope: 'No external source acquired; legacy text contains unresolved (E1) markers.',
        confidence: 'UNVERIFIED',
        rationale: special
          ? 'Safety wording removes unverified treatment methods; human editorial approval required.'
          : 'Legacy general-information text has no source in the acquisition register; (E1) markers remain unresolved.',
        specialistReviewRequired: false,
        humanApprovalRequired: special,
        changesMeaning: special ? 'DISPLAY' : 'NONE',
      }))
    }

    const distinguish = stateOf(exported.rawRecord, ['howToDistinguish'])
    claims.push(makeClaim({
      fieldPath: 'howToDistinguish',
      claimKey: 'howToDistinguish',
      currentState: distinguish.state,
      currentValue: distinguish.value,
      fixtureOverlayValue: fixture?.fields?.howToDistinguish ?? null,
      provenance: 'ABSENT',
      proposedValue: null,
      disposition: 'INSUFFICIENT',
      sourceIds: [],
      sourceScope: 'No external source acquired; fixture draft only where present.',
      confidence: 'UNVERIFIED',
      rationale: 'The legacy export has no differential field; any fixture text is draft and unsourced.',
      specialistReviewRequired: false,
      humanApprovalRequired: false,
    }))

    claims.push(makeClaim({
      fieldPath: 'severity/timeSensitivity',
      claimKey: 'urgency',
      currentState: 'MISSING',
      currentValue: null,
      fixtureOverlayValue: fixture?.fields?.severity ? `${fixture.fields.severity} / ${fixture.fields.timeSensitivity}` : null,
      provenance: 'ABSENT',
      proposedValue: null,
      disposition: 'SPECIALIST_REVIEW_REQUIRED',
      sourceIds: [],
      sourceScope: 'Legacy draft urgency; not clinically reviewed.',
      confidence: 'UNVERIFIED',
      rationale: 'Urgency/escalation claims require qualified aquatic-health review; no thresholds may be invented.',
      specialistReviewRequired: true,
      humanApprovalRequired: true,
    }))

    claims.push(makeClaim({
      fieldPath: 'treatment/recovery/monitoring/escalation/prevention',
      claimKey: 'clinicalActionFields',
      currentState: 'MISSING',
      currentValue: null,
      fixtureOverlayValue: null,
      provenance: 'ABSENT',
      proposedValue: null,
      disposition: 'SPECIALIST_REVIEW_REQUIRED',
      sourceIds: [],
      sourceScope: 'Held by SPEC24.2; no authoritative treatment protocol in the local artifacts.',
      confidence: 'UNVERIFIED',
      rationale: 'No medication, dosage, invasive procedure, recovery timeline, monitoring interval or emergency threshold may be added without specialist review.',
      specialistReviewRequired: true,
      humanApprovalRequired: true,
    }))

    records.push({ recordType: 'problem', recordId: slug, claims })
  }

  // Relationship adjudication.
  const relationships = relationship.edges.map((edge, index) => {
    const unresolved = !edge.resolved
    return {
      edgeId: `REL-${String(index + 1).padStart(2, '0')}`,
      sourceRecordType: edge.sourceRecordType,
      sourceRecordId: edge.sourceId,
      sourceSlug: edge.sourceSlug,
      fieldPath: edge.fieldPath,
      targetId: edge.targetId,
      targetRecordType: edge.targetRecordType,
      targetSlug: edge.targetSlug,
      targetName: edge.targetName,
      referenceType: edge.referenceType,
      existsInLegacyExport: true,
      targetResolution: unresolved ? 'UNRESOLVED_IN_473_RECORD_SNAPSHOT' : 'RESOLVED',
      disposition: unresolved ? 'UNRESOLVED' : 'HOLD',
      semanticValidity: 'NOT_ASSESSABLE',
      staleRisk: true,
      confidence: 'LOW',
      rationale: unresolved
        ? `Target ${edge.targetId} is absent from the 473-record local snapshot; do not guess a replacement.`
        : 'The edge exists in the legacy export, but the available record fields do not establish its semantic rationale. Inventory existence is not validation.',
      namedReviewerRequired: true,
      humanApprovalRequired: true,
    }
  })

  const summary = { records: records.length, claims: records.reduce((sum, record) => sum + record.claims.length, 0), relationships: relationships.length }
  summary.dispositions = {}
  for (const record of records) for (const claim of record.claims) summary.dispositions[claim.disposition] = (summary.dispositions[claim.disposition] || 0) + 1
  summary.relationshipDispositions = relationships.reduce((acc, edge) => { acc[edge.disposition] = (acc[edge.disposition] || 0) + 1; return acc }, {})
  summary.proposedChanges = records.reduce((sum, record) => sum + record.claims.filter((claim) => claim.disposition === 'PROPOSE_EDITORIAL_CHANGE').length, 0)
  summary.specialistReview = records.reduce((sum, record) => sum + record.claims.filter((claim) => claim.specialistReviewRequired).length, 0)
  summary.conflicts = records.reduce((sum, record) => sum + record.claims.filter((claim) => claim.disposition === 'CONFLICT').length, 0)
  summary.insufficient = records.reduce((sum, record) => sum + record.claims.filter((claim) => claim.disposition === 'INSUFFICIENT').length, 0)
  summary.notAssessable = records.reduce((sum, record) => sum + record.claims.filter((claim) => claim.disposition === 'NOT_ASSESSABLE_FROM_SNAPSHOT').length, 0)
  summary.noChange = records.reduce((sum, record) => sum + record.claims.filter((claim) => claim.disposition === 'NO_CHANGE').length, 0)

  const patch = {
    spec: 'SPEC27',
    status: 'PROPOSAL_ONLY',
    dataMutationAuthorized: false,
    productionAccess: false,
    generatedAt: '2026-11-02',
    inputs: [
      'reports/SPEC27_EVIDENCE_ACQUISITION/local-snapshot.json',
      'reports/SPEC27_EVIDENCE_ACQUISITION/claim-evidence-register.csv',
      'reports/SPEC27_EVIDENCE_ACQUISITION/UNBLOCKER_REPORT.md',
      'reports/SPEC27_DATABASE_EXPORT/full-local-export.json',
      'reports/SPEC27_DATABASE_EXPORT/reconciliation-report.md',
      'reports/SPEC27_DATABASE_EXPORT/relationship-inventory.json',
    ],
    records,
    relationships,
    summary,
  }

  fs.mkdirSync(OUT_DIR, { recursive: true })
  fs.writeFileSync(path.join(OUT_DIR, 'proposed-data-patch.json'), JSON.stringify(patch, null, 2), 'utf8')

  const report = []
  report.push('# SPEC27 — Claim Adjudication Report')
  report.push('')
  report.push('**Status:** `PROPOSAL_READY_WITH_HELD_ITEMS`')
  report.push('**Data mutation:** not authorized')
  report.push('**Production access:** none')
  report.push('')
  report.push('## Executive summary')
  report.push('')
  report.push(`- Records: ${summary.records}`)
  report.push(`- Claims: ${summary.claims}`)
  report.push(`- Proposed changes: ${summary.proposedChanges}`)
  report.push(`- Specialist review required: ${summary.specialistReview}`)
  report.push(`- Relationships: ${summary.relationships}`)
  report.push('')
  report.push('### Dispositions')
  report.push('')
  report.push('| Disposition | Count |')
  report.push('|---|---:|')
  for (const [key, value] of Object.entries(summary.dispositions).sort()) report.push(`| ${key} | ${value} |`)
  report.push('')
  report.push('### Relationship dispositions')
  report.push('')
  report.push('| Disposition | Count |')
  report.push('|---|---:|')
  for (const [key, value] of Object.entries(summary.relationshipDispositions).sort()) report.push(`| ${key} | ${value} |`)
  report.push('')
  for (const record of records) {
    report.push(`## ${record.recordType}: \`${record.recordId}\``)
    report.push('')
    report.push('| Claim | Current state | Disposition | Proposed | Sources | Specialist |')
    report.push('|---|---|---|---|---|---|')
    for (const claim of record.claims) {
      report.push(`| \`${claim.claimKey}\` | ${claim.currentState} | **${claim.disposition}** | ${claim.proposedValue == null ? '—' : JSON.stringify(claim.proposedValue)} | ${claim.sourceIds.join(', ') || '—'} | ${claim.specialistReviewRequired ? 'Yes' : 'No'} |`)
    }
    report.push('')
  }
  report.push('## Supported facts')
  report.push('')
  for (const record of records) {
    const accepted = record.claims.filter((claim) => claim.disposition === 'ACCEPT_AS_SUPPORTED')
    if (accepted.length) report.push(`- \`${record.recordId}\`: ${accepted.map((claim) => claim.claimKey).join(', ')}`)
  }
  report.push('')
  report.push('These are evidence decisions, not writes or approvals.')
  report.push('')
  report.push('## Editorial recommendations')
  report.push('')
  for (const record of records) {
    const proposals = record.claims.filter((claim) => claim.disposition === 'PROPOSE_EDITORIAL_CHANGE')
    for (const claim of proposals) report.push(`- \`${record.recordId}\` / \`${claim.claimKey}\`: ${claim.rationale}`)
  }
  report.push('')
  report.push('## Conflicts')
  report.push('')
  for (const record of records) {
    for (const claim of record.claims.filter((item) => item.disposition === 'CONFLICT')) {
      report.push(`- \`${record.recordId}\` / \`${claim.claimKey}\`: ${claim.rationale}`)
    }
  }
  report.push('')
  report.push('## Insufficient evidence')
  report.push('')
  for (const record of records) {
    const insufficient = record.claims.filter((claim) => claim.disposition === 'INSUFFICIENT')
    if (insufficient.length) report.push(`- \`${record.recordId}\`: ${insufficient.map((claim) => claim.claimKey).join(', ')}`)
  }
  report.push('')
  report.push('## Specialist holds')
  report.push('')
  for (const record of records) {
    for (const claim of record.claims.filter((item) => item.specialistReviewRequired)) {
      report.push(`- \`${record.recordId}\` / \`${claim.claimKey}\`: ${claim.rationale}`)
    }
  }
  report.push('')
  report.push('## Not assessable from snapshot')
  report.push('')
  for (const record of records) {
    for (const claim of record.claims.filter((item) => item.disposition === 'NOT_ASSESSABLE_FROM_SNAPSHOT')) {
      report.push(`- \`${record.recordId}\` / \`${claim.claimKey}\`: ${claim.rationale}`)
    }
  }
  fs.writeFileSync(path.join(OUT_DIR, 'claim-adjudication-report.md'), report.join('\n'), 'utf8')

  const relationshipReport = []
  relationshipReport.push('# SPEC27 — Relationship Review')
  relationshipReport.push('')
  relationshipReport.push(`**Edges:** ${relationships.length}`)
  relationshipReport.push(`**HOLD:** ${relationships.filter((edge) => edge.disposition === 'HOLD').length}`)
  relationshipReport.push(`**UNRESOLVED:** ${relationships.filter((edge) => edge.disposition === 'UNRESOLVED').length}`)
  relationshipReport.push('')
  relationshipReport.push('Inventory existence is separate from semantic validity. No new edges were created and no existing edge was removed or rewritten.')
  relationshipReport.push('')
  relationshipReport.push('| Edge | Source | Field | Target | Resolution | Disposition | Rationale |')
  relationshipReport.push('|---|---|---|---|---|---|---|')
  for (const edge of relationships) {
    relationshipReport.push(`| ${edge.edgeId} | ${edge.sourceSlug} | \`${edge.fieldPath}\` | ${edge.targetSlug || edge.targetId} | ${edge.targetResolution} | **${edge.disposition}** | ${edge.rationale} |`)
  }
  relationshipReport.push('')
  relationshipReport.push('## Unresolved Koi edge')
  const unresolved = relationships.find((edge) => edge.disposition === 'UNRESOLVED')
  if (unresolved) {
    relationshipReport.push('')
    relationshipReport.push(`- Source: \`koi\` (${unresolved.sourceRecordId})`)
    relationshipReport.push(`- Field: \`${unresolved.fieldPath}\``)
    relationshipReport.push(`- Missing target ID: \`${unresolved.targetId}\``)
    relationshipReport.push('- Absent from the 473-record local snapshot; no replacement is guessed.')
  }
  fs.writeFileSync(path.join(OUT_DIR, 'relationship-review.md'), relationshipReport.join('\n'), 'utf8')

  const held = []
  held.push('# SPEC27 — Held Claims and Relationships')
  held.push('')
  held.push('Every claim below remains held, conflicting, insufficient, specialist-gated or not assessable. No proposed value is approved.')
  held.push('')
  for (const record of records) {
    const rows = record.claims.filter((claim) => ['CONFLICT', 'INSUFFICIENT', 'SPECIALIST_REVIEW_REQUIRED', 'NOT_ASSESSABLE_FROM_SNAPSHOT'].includes(claim.disposition))
    if (rows.length === 0) continue
    held.push(`## ${record.recordType}: \`${record.recordId}\``)
    held.push('')
    for (const claim of rows) {
      held.push(`### \`${claim.claimKey}\` — ${claim.disposition}`)
      held.push('')
      held.push(`- Field: \`${claim.fieldPath}\``)
      held.push(`- Current: ${claim.currentState}`)
      held.push(`- Rationale: ${claim.rationale}`)
      held.push(`- Unblocker: ${claim.disposition === 'SPECIALIST_REVIEW_REQUIRED' ? 'Qualified aquatic-health specialist review and record-specific evidence.' : claim.disposition === 'CONFLICT' ? 'Evidence reconciliation or a documented scope/unit decision; do not average conflicting values.' : 'A source that supports the exact claim and scope, or a deliberate editorial decision to leave it unresolved.'}`)
      held.push('')
    }
  }
  held.push('## Relationships')
  held.push('')
  for (const edge of relationships.filter((item) => item.disposition !== 'KEEP_CANDIDATE')) {
    held.push(`- \`${edge.edgeId}\` ${edge.sourceSlug} \`${edge.fieldPath}\` → \`${edge.targetSlug || edge.targetId}\` — **${edge.disposition}**. ${edge.rationale}`)
  }
  fs.writeFileSync(path.join(OUT_DIR, 'held-claims.md'), held.join('\n'), 'utf8')

  console.log(JSON.stringify({ outputDir: OUT_DIR, summary }, null, 2))
}

main()
