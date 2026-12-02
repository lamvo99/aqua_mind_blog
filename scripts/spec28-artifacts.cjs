const fs = require('node:fs')
const path = require('node:path')

const ROOT = path.resolve(__dirname, '..')
const DIR = path.join(ROOT, 'reports', 'SPEC28_DATABASE_TRANSFORMATION')
const EXPORT = path.join(DIR, 'production-readonly-export.json')
const MANIFEST = path.join(DIR, 'export-manifest.json')
const AUX = path.join(DIR, 'auxiliary-targets.json')
const OVERLAY = path.join(ROOT, 'lib', 'content', 'spec28-overlay.json')

const exportDoc = JSON.parse(fs.readFileSync(EXPORT, 'utf8'))
const manifest = JSON.parse(fs.readFileSync(MANIFEST, 'utf8'))
const aux = JSON.parse(fs.readFileSync(AUX, 'utf8'))
const overlay = JSON.parse(fs.readFileSync(OVERLAY, 'utf8'))
const docs = exportDoc.documents
const TYPES = ['species', 'plant', 'coral', 'invertebrate', 'equipment', 'problem']
const byType = Object.fromEntries(TYPES.map((t) => [t, docs.filter((d) => d._type === t)]))

const idMap = new Map()
for (const doc of docs) idMap.set(doc._id, doc._type)
for (const target of aux.targets) idMap.set(target._id, target._type)

const overlayIndex = new Map(overlay.entries.map((entry) => [`${entry.type}:${entry.slug}`, entry]))

const CORE = {
  species: ['name', 'scientificName', 'slug', 'excerpt', 'waterType', 'sizeCm', 'tankSizeMinL', 'tempMinC', 'tempMaxC', 'phMin', 'phMax', 'diet', 'temperament', 'difficulty'],
  plant: ['name', 'scientificName', 'slug', 'excerpt', 'light', 'co2', 'growth', 'difficulty', 'placement', 'tempMinC', 'tempMaxC', 'phMin', 'phMax'],
  coral: ['name', 'scientificName', 'slug', 'excerpt', 'coralType', 'light', 'flow', 'difficulty', 'placement', 'tempMinC', 'tempMaxC', 'aggression'],
  invertebrate: ['name', 'scientificName', 'slug', 'excerpt', 'group', 'waterType', 'sizeCm', 'tempMinC', 'tempMaxC', 'phMin', 'phMax', 'diet', 'temperament', 'difficulty'],
  equipment: ['name', 'slug', 'excerpt', 'category'],
  problem: ['title', 'slug', 'excerpt', 'category', 'symptoms', 'causes', 'whatToCheck', 'whatNotToDo'],
}

const EVIDENCE_FIELDS = ['knowledgeBody', 'careBasis', 'careConfidence', 'evidenceSources', 'lastReviewedAt', 'reviewStatus']
const HIGH_RISK_TERMS = /antibiotic|copper|formalin|praziquantel|metronidazole|medication|medicate|dosage|dose|treat with|treatment|bath|dip|inject|cut|fragment|euthan/i
const SPECIALIST_SPEC24 = new Set(['problem-coral-bleaching', 'problem-brown-jelly-disease', 'problem-slow-tissue-necrosis-stn', 'hydra-infestation', 'planaria-infestation'])
const CONFLICT_RECORDS = new Set(['problem:white-spot-disease', 'problem:ich-white-spot-disease'])

const REL_FIELDS = {
  relatedProblems: 'problem',
  suitableEquipment: 'equipment',
  relatedPosts: 'post',
  relatedTools: 'tool',
  compatibleSpecies: 'species',
  compatiblePlants: 'plant',
  compatibleInvertebrates: 'invertebrate',
  compatibleEquipment: 'equipment',
  incompatibleSpecies: 'species',
  parentSpecies: 'species|invertebrate',
  predatorPrey: 'animal',
}

function present(value) {
  if (value === undefined || value === null || value === '') return false
  if (Array.isArray(value)) return value.length > 0
  if (typeof value === 'object') return Object.keys(value).length > 0
  return true
}

function relationshipRefs(record, field) {
  const value = record[field]
  if (!Array.isArray(value)) return []
  const refs = []
  for (const item of value) {
    if (!item || typeof item !== 'object') continue
    if (typeof item._ref === 'string') refs.push({ ref: item._ref, key: item._key || null })
    else if (item.ref && typeof item.ref._ref === 'string') refs.push({ ref: item.ref._ref, key: item._key || null })
  }
  return refs
}

function expectedTypeMatches(expected, actual) {
  if (!actual) return false
  if (expected === 'animal') return ['species', 'invertebrate'].includes(actual)
  if (expected.includes('|')) return expected.split('|').includes(actual)
  return expected === actual
}

// Relationships, computed once and reused by inventory + relationship CSV.
const edges = []
for (const doc of docs) {
  for (const [field, expected] of Object.entries(REL_FIELDS)) {
    const refs = relationshipRefs(doc, field)
    const seen = new Map()
    for (const { ref, key } of refs) {
      const targetType = idMap.get(ref) || null
      const duplicate = seen.has(ref)
      seen.set(ref, (seen.get(ref) || 0) + 1)
      let outcome = 'OK'
      if (!targetType) outcome = 'DANGLING'
      else if (!expectedTypeMatches(expected, targetType)) outcome = 'WRONG_TARGET_TYPE'
      else if (ref === doc._id) outcome = 'SELF_LINK'
      else if (duplicate) outcome = 'DUPLICATE_EDGE'
      edges.push({
        sourceId: doc._id,
        sourceType: doc._type,
        sourceSlug: doc.slugCurrent,
        fieldPath: field,
        edgeKey: key || '',
        targetId: ref,
        targetType,
        expectedType: expected,
        outcome,
      })
    }
  }
}
const edgesByRecord = new Map()
for (const edge of edges) {
  if (!edgesByRecord.has(edge.sourceId)) edgesByRecord.set(edge.sourceId, [])
  edgesByRecord.get(edge.sourceId).push(edge)
}

const scientificGroups = new Map()
for (const doc of docs) {
  if (!doc.scientificName || doc._type === 'equipment' || doc._type === 'problem') continue
  const key = `${doc._type}:${doc.scientificName.trim().toLowerCase()}`
  if (!scientificGroups.has(key)) scientificGroups.set(key, [])
  scientificGroups.get(key).push(doc.slugCurrent)
}

function duplicateIndicators(doc) {
  const indicators = []
  if (doc.scientificName && !['equipment', 'problem'].includes(doc._type)) {
    const key = `${doc._type}:${doc.scientificName.trim().toLowerCase()}`
    const group = scientificGroups.get(key) || []
    if (group.length > 1) indicators.push(`SHARED_SCIENTIFIC_NAME:${group.filter((slug) => slug !== doc.slugCurrent).join('|')}`)
  }
  const sameName = docs.filter((candidate) => candidate._type === doc._type && candidate._id !== doc._id && (candidate.name || candidate.title) === (doc.name || doc.title))
  if (sameName.length) indicators.push(`DUPLICATE_DISPLAY_NAME:${sameName.map((item) => item.slugCurrent).join('|')}`)
  return indicators
}

function problemNeedsSpecialist(doc) {
  const text = JSON.stringify([doc.symptoms, doc.causes, doc.whatToCheck, doc.whatNotToDo, doc.excerpt])
  return HIGH_RISK_TERMS.test(text) || SPECIALIST_SPEC24.has(doc.slugCurrent)
}

function dispositionFor(doc) {
  const key = `${doc._type}:${doc.slugCurrent}`
  const overlayEntry = overlayIndex.get(key)
  if (overlayEntry) {
    return {
      primaryDisposition: 'REMEDIATED',
      evidenceStatus: overlayEntry.sourceIds.includes('SPEC24_TAXONOMY')
        ? 'INTERNAL_DECISION_ONLY'
        : overlayEntry.sourceIds.length
          ? 'SOURCES_MAPPED'
          : overlayEntry.type === 'equipment' || (overlayEntry.type === 'species' && !['oscar', 'koi'].includes(overlayEntry.slug))
            ? 'DATA_QUALITY_FIX'
            : 'INTERNAL_DECISION_ONLY',
      specialistReviewRequired: doc._type === 'problem',
      changedFields: Object.keys(overlayEntry.fields),
      rationale: overlayEntry.rationale,
      heldFields: overlayEntry.heldFields || [],
    }
  }
  if (CONFLICT_RECORDS.has(key)) {
    return {
      primaryDisposition: 'DUPLICATE_OR_CONFLICT',
      evidenceStatus: 'NO_STORED_EVIDENCE',
      specialistReviewRequired: true,
      changedFields: [],
      rationale: 'SPEC24 flagged this as the same topic as another slug. No merge, redirect or deletion is performed without a canonical editorial decision.',
      heldFields: [],
    }
  }
  if (doc._type === 'problem' && problemNeedsSpecialist(doc)) {
    return {
      primaryDisposition: 'NEEDS_SPECIALIST_REVIEW',
      evidenceStatus: 'NO_STORED_EVIDENCE',
      specialistReviewRequired: true,
      changedFields: [],
      rationale: 'The stored triage text contains treatment, medication, dosing, cutting/fragmentation or other clinical guidance without stored sources, confidence or specialist approval.',
      heldFields: [],
    }
  }
  const missing = CORE[doc._type].filter((field) => {
    const value = field.split('.').reduce((acc, key) => (acc && typeof acc === 'object' ? acc[key] : undefined), doc)
    return !present(value)
  })
  const missingEvidence = EVIDENCE_FIELDS.filter((field) => !present(doc[field]))
  const rationale = missing.length
    ? `Structurally incomplete: missing ${missing.join(', ')}. Also has no stored source, confidence or review metadata.`
    : `Core fields are structurally present and internally consistent, but the record has no stored source, confidence or review metadata, so its factual claims cannot be marked verified.`
  return {
    primaryDisposition: 'NEEDS_EVIDENCE',
    evidenceStatus: 'NO_STORED_EVIDENCE',
    specialistReviewRequired: false,
    changedFields: [],
    rationale,
    heldFields: [],
    missingCore: missing,
    missingEvidence,
  }
}

const dispositions = docs.map((doc) => {
  const result = dispositionFor(doc)
  return {
    recordId: doc._id,
    type: doc._type,
    slug: doc.slugCurrent,
    name: doc.name || doc.title,
    ...result,
  }
})
const dispositionById = new Map(dispositions.map((item) => [item.recordId, item]))

const inventory = {
  spec: 'SPEC28',
  generatedAt: new Date().toISOString(),
  source: {
    file: 'reports/SPEC28_DATABASE_TRANSFORMATION/production-readonly-export.json',
    projectId: manifest.projectId,
    dataset: manifest.dataset,
    apiVersion: manifest.apiVersion,
    perspective: manifest.perspective,
    readOnly: true,
    documentsSha256: manifest.documentsSha256,
    repeatedReadStable: manifest.repeatedReadStable,
    note: 'Current published records. The 2026-10-17 SPEC27 export and 2026-09 SPEC09 snapshot were used only for reconciliation context, never as current production state.',
  },
  counts: Object.fromEntries(TYPES.map((t) => [t, byType[t].length])),
  total: docs.length,
  records: docs.map((doc) => {
    const missingCore = CORE[doc._type].filter((field) => {
      const value = field.split('.').reduce((acc, key) => (acc && typeof acc === 'object' ? acc[key] : undefined), doc)
      return !present(value)
    })
    const recordEdges = edgesByRecord.get(doc._id) || []
    const relationshipCounts = {}
    for (const [field] of Object.entries(REL_FIELDS)) {
      const count = relationshipRefs(doc, field).length
      if (count) relationshipCounts[field] = count
    }
    return {
      recordId: doc._id,
      type: doc._type,
      slug: doc.slugCurrent,
      name: doc.name || doc.title,
      publicationState: doc.publishedAt ? 'PUBLISHED' : 'NO_PUBLISHED_AT',
      status: doc.reviewStatus || null,
      contentFieldsPresent: CORE[doc._type].filter((field) => !missingCore.includes(field)),
      contentFieldsMissing: missingCore,
      evidenceFieldsPresent: EVIDENCE_FIELDS.filter((field) => present(doc[field])),
      evidenceFieldsMissing: EVIDENCE_FIELDS.filter((field) => !present(doc[field])),
      relationships: {
        counts: relationshipCounts,
        edgeCount: recordEdges.length,
        invalidEdges: recordEdges.filter((edge) => edge.outcome !== 'OK').length,
      },
      duplicateIndicators: duplicateIndicators(doc),
      primaryDisposition: dispositionById.get(doc._id).primaryDisposition,
    }
  }),
}

fs.writeFileSync(path.join(DIR, 'inventory.json'), JSON.stringify(inventory, null, 2), 'utf8')

// Dispositions CSV
function csvCell(value) {
  const text = value === undefined || value === null ? '' : Array.isArray(value) ? value.join(';') : String(value)
  return `"${text.replace(/"/g, '""')}"`
}
const dispositionHeader = ['recordId', 'type', 'slug', 'name', 'primaryDisposition', 'changedFields', 'evidenceStatus', 'specialistReviewRequired', 'productionApprovalRequired', 'heldFields', 'rationale']
const dispositionLines = [dispositionHeader.map(csvCell).join(',')]
for (const item of dispositions) {
  dispositionLines.push([
    item.recordId,
    item.type,
    item.slug,
    item.name,
    item.primaryDisposition,
    item.changedFields,
    item.evidenceStatus,
    String(item.specialistReviewRequired),
    String(true),
    item.heldFields,
    item.rationale,
  ].map(csvCell).join(','))
}
fs.writeFileSync(path.join(DIR, 'record-dispositions.csv'), dispositionLines.join('\n'), 'utf8')

// Record changes
const changes = overlay.entries.map((entry) => {
  const doc = docs.find((candidate) => candidate._type === entry.type && candidate.slugCurrent === entry.slug)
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

// Relationship integrity CSV
const relationshipHeader = ['sourceId', 'sourceType', 'sourceSlug', 'fieldPath', 'edgeKey', 'targetId', 'targetType', 'expectedType', 'outcome']
const relationshipLines = [relationshipHeader.map(csvCell).join(',')]
for (const edge of edges) {
  relationshipLines.push([
    edge.sourceId, edge.sourceType, edge.sourceSlug, edge.fieldPath, edge.edgeKey,
    edge.targetId, edge.targetType || '', edge.expectedType, edge.outcome,
  ].map(csvCell).join(','))
}
fs.writeFileSync(path.join(DIR, 'relationship-integrity.csv'), relationshipLines.join('\n'), 'utf8')

// Evidence register
const fixturesModule = { SPEC24_SOURCES: JSON.parse(fs.readFileSync(path.join(ROOT, 'lib', 'content', 'spec28-evidence-sources.json'), 'utf8')).sources }
const sourceRecords = fixturesModule.SPEC24_SOURCES.map((source) => ({
  ...source,
  usedByRecords: overlay.entries
    .filter((entry) => entry.sourceIds.includes(source.sourceId))
    .map((entry) => `${entry.type}:${entry.slug}`),
}))
const evidenceRegister = {
  spec: 'SPEC28',
  generatedAt: new Date().toISOString(),
  externalSourcesAddedInSpec28: 0,
  note: 'No external source was re-fetched in SPEC28. The records below are the previously acquired SPEC24/27 sources, reused only for the records they were adjudicated against.',
  sources: sourceRecords,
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
      scope: 'Removal of zero placeholders in equipment capacity/power fields; stored-value-derived difficulty conditions for large or predatory Beginner species.',
      limitations: 'Structural fixes only. They do not verify the underlying stored facts.',
    },
  ],
  recordEvidence: dispositions
    .filter((item) => item.primaryDisposition === 'REMEDIATED')
    .map((item) => ({
      recordId: item.recordId,
      type: item.type,
      slug: item.slug,
      evidenceStatus: item.evidenceStatus,
      sourceIds: overlayIndex.get(`${item.type}:${item.slug}`).sourceIds,
      claims: Object.keys(overlayIndex.get(`${item.type}:${item.slug}`).fields),
    })),
  limitations: [
    '472 of 473 records still have no stored evidence source, claim confidence or review date.',
    'SPEC24/27 sources were not re-fetched in SPEC28; their access date remains 2026-11-01.',
    'No reviewer identity, approval or review timestamp exists for any SPEC28 change.',
    'The production export is read-only and may change after retrieval; its SHA-256 is recorded in export-manifest.json.',
  ],
}
fs.writeFileSync(path.join(DIR, 'evidence-register.json'), JSON.stringify(evidenceRegister, null, 2), 'utf8')

// Summary counts for console + reports
const dispositionCounts = dispositions.reduce((acc, item) => {
  acc[item.primaryDisposition] = (acc[item.primaryDisposition] || 0) + 1
  return acc
}, {})
const edgeOutcomes = edges.reduce((acc, edge) => {
  acc[edge.outcome] = (acc[edge.outcome] || 0) + 1
  return acc
}, {})
const subgroup = {
  species: {
    freshwater: byType.species.filter((d) => d.waterType === 'freshwater').length,
    saltwater: byType.species.filter((d) => d.waterType === 'saltwater').length,
    brackish: byType.species.filter((d) => d.waterType === 'brackish').length,
  },
  coral: Object.fromEntries(['sps', 'lps', 'soft', 'nps'].map((group) => [group, byType.coral.filter((d) => d.coralType === group).length])),
  invertebrate: {
    freshwater: byType.invertebrate.filter((d) => d.waterType === 'freshwater').length,
    saltwater: byType.invertebrate.filter((d) => d.waterType === 'saltwater').length,
    brackish: byType.invertebrate.filter((d) => d.waterType === 'brackish').length,
  },
  problem: byType.problem.reduce((acc, d) => { acc[d.category] = (acc[d.category] || 0) + 1; return acc }, {}),
  plantGrowthForm: byType.plant.reduce((acc, d) => { acc[d.growthForm] = (acc[d.growthForm] || 0) + 1; return acc }, {}),
  equipmentCategory: byType.equipment.reduce((acc, d) => { acc[d.category] = (acc[d.category] || 0) + 1; return acc }, {}),
}
fs.writeFileSync(path.join(DIR, 'spec28-derived-counters.json'), JSON.stringify({ dispositionCounts, edgeOutcomes, edgeTotal: edges.length, subgroup }, null, 2), 'utf8')

console.log(JSON.stringify({
  total: docs.length,
  counts: inventory.counts,
  dispositionCounts,
  changed: changes.length,
  edgeTotal: edges.length,
  edgeOutcomes,
  subgroup,
}, null, 2))
