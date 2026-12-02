#!/usr/bin/env node
/**
 * Phase 3 read-only data-quality audit.
 *
 * Fetches published Sanity records over GET, extracts the local content-plan
 * workbook through scripts/phase3/extract-workbook.py, and writes deterministic
 * review queues under report/phase-3/.
 *
 * There is no mutation path in this script: no Sanity mutation calls, no
 * POST/PUT/PATCH/DELETE, and no Sanity write token is used for anything except
 * authenticated GET.
 *
 * Usage:
 *   node --no-warnings --experimental-strip-types scripts/phase3/audit.mjs
 */
import { execFileSync } from 'node:child_process'
import fs from 'node:fs'
import path from 'node:path'
import {
  auditEquipmentField,
  auditProblemCategory,
  auditVietnamEvidence,
  equipmentApplicability,
  isAuditValuePresent,
  matchWorkbookTopic,
  normalizeAuditText,
  PHASE3_SETUP_COLLECTIONS,
  toCsv,
} from '../../lib/phase3-data-quality.ts'

const ROOT = process.cwd()
const OUT_DIR = path.join(ROOT, 'report', 'phase-3')
const RAW_WORKBOOK = path.join(ROOT, 'tmp', 'phase3-workbook-raw.json')
const WORKBOOK = path.join(ROOT, 'aquarium_content_plan.xlsx')

function loadEnv() {
  const text = fs.readFileSync(path.join(ROOT, '.env.local'), 'utf8').replace(/^\ufeff/, '')
  const env = {}
  for (const line of text.split(/\r?\n/)) {
    const match = line.match(/^([A-Z0-9_]+)="?([^"]*)"?$/)
    if (match) env[match[1]] = match[2]
  }
  const projectId = env.NEXT_PUBLIC_SANITY_PROJECT_ID
  const dataset = env.NEXT_PUBLIC_SANITY_DATASET
  const token = env.SANITY_API_TOKEN
  if (!projectId || !dataset || !token) throw new Error('Phase 3 audit requires Sanity project, dataset and read token in .env.local')
  return { projectId, dataset, token }
}

const ENV = loadEnv()

async function sanityQuery(query, params = {}, perspective = 'published') {
  let url = `https://${ENV.projectId}.api.sanity.io/v2023-05-03/data/query/${ENV.dataset}?query=${encodeURIComponent(query)}&perspective=${perspective}`
  for (const [key, value] of Object.entries(params)) {
    url += `&%24${key}=${encodeURIComponent(JSON.stringify(value))}`
  }
  const response = await fetch(url, {
    method: 'GET',
    headers: { Authorization: `Bearer ${ENV.token}` },
  })
  if (!response.ok) throw new Error(`Sanity GET failed (${response.status}): ${await response.text()}`)
  return (await response.json()).result
}

function writeJson(name, payload) {
  fs.writeFileSync(path.join(OUT_DIR, name), `${JSON.stringify(payload, null, 2)}\n`, 'utf8')
}

function writeCsv(name, rows, columns) {
  fs.writeFileSync(path.join(OUT_DIR, name), `\ufeff${toCsv(rows, columns)}`, 'utf8')
}

function list(value) {
  return Array.isArray(value) ? value : []
}

function text(value) {
  return value === null || value === undefined ? '' : String(value)
}

function coverageCount(records, field) {
  return records.filter((record) => isAuditValuePresent(record[field])).length
}

function countBy(records, selector) {
  const counts = {}
  for (const record of records) {
    const key = selector(record)
    counts[key] = (counts[key] || 0) + 1
  }
  return Object.fromEntries(Object.entries(counts).sort(([a], [b]) => a.localeCompare(b)))
}

const PROBLEM_TRIAGE_FIELDS = [
  'severity', 'timeSensitivity', 'affectedTypes', 'tags', 'immediateAction', 'treatment',
  'recovery', 'prevention', 'monitoring', 'escalation', 'howToDistinguish',
  'whenToSeekHelp', 'claimConfidence', 'evidenceSources', 'lastReviewedAt', 'reviewStatus',
]
const PROBLEM_CORE_FIELDS = ['symptoms', 'causes', 'whatToCheck', 'whatNotToDo', 'waterType', 'relatedPosts', 'relatedTools', 'publishedAt']
const EQUIPMENT_FIELDS = ['brand', 'model', 'waterType', 'flowRateLh', 'powerW', 'tankSizeMinL', 'tankSizeMaxL', 'category', 'aquariumStyle']

function problemRow(record) {
  const category = auditProblemCategory(record.category)
  const missingFields = PROBLEM_TRIAGE_FIELDS.filter((field) => !isAuditValuePresent(record[field]))
  const fieldCoverage = Object.fromEntries(
    [...PROBLEM_CORE_FIELDS, ...PROBLEM_TRIAGE_FIELDS].map((field) => [field, isAuditValuePresent(record[field])])
  )
  const evidenceCount = list(record.evidenceSources).length + list(record.claimConfidence).length
  const reviewStatus = evidenceCount === 0
    ? 'insufficient_evidence'
    : missingFields.length > 0
      ? 'needs_editorial_review'
      : 'ready_for_human_approval'
  return {
    sanity_id: record._id,
    slug: record.slug?.current || '',
    title: text(record.title),
    category: text(record.category),
    category_status: category.status,
    canonical_category: category.canonical || '',
    taxonomy_note: category.reason,
    water_type: text(record.waterType),
    published_at: text(record.publishedAt),
    severity: text(record.severity),
    time_sensitivity: text(record.timeSensitivity),
    review_status_existing: text(record.reviewStatus),
    last_reviewed_at: text(record.lastReviewedAt),
    evidence_source_count: list(record.evidenceSources).length,
    claim_confidence_count: list(record.claimConfidence).length,
    tags_count: list(record.tags).length,
    affected_types: list(record.affectedTypes).join(';'),
    symptoms: isAuditValuePresent(record.symptoms) ? 'present' : 'missing',
    immediate_action: isAuditValuePresent(record.immediateAction) ? 'present' : 'missing',
    what_to_check: isAuditValuePresent(record.whatToCheck) ? 'present' : 'missing',
    causes: isAuditValuePresent(record.causes) ? 'present' : 'missing',
    what_not_to_do: isAuditValuePresent(record.whatNotToDo) ? 'present' : 'missing',
    how_to_distinguish: isAuditValuePresent(record.howToDistinguish) ? 'present' : 'missing',
    treatment: isAuditValuePresent(record.treatment) ? 'present' : 'missing',
    recovery: isAuditValuePresent(record.recovery) ? 'present' : 'missing',
    monitoring: isAuditValuePresent(record.monitoring) ? 'present' : 'missing',
    escalation: isAuditValuePresent(record.escalation) ? 'present' : 'missing',
    prevention: isAuditValuePresent(record.prevention) ? 'present' : 'missing',
    when_to_seek_help: isAuditValuePresent(record.whenToSeekHelp) ? 'present' : 'missing',
    missing_fields: missingFields.join(';'),
    evidence_needed: 'Authoritative aquatic/veterinary source for urgency, affected types, safe immediate action and escalation; reviewer sign-off.',
    candidate_severity: '',
    candidate_time_sensitivity: '',
    candidate_affected_types: '',
    candidate_tags: '',
    candidate_rationale: evidenceCount === 0
      ? 'Withheld: no evidenceSources or claimConfidence are stored, so no value can be traced to a source.'
      : 'No candidate generated in this audit; editorial evidence review required.',
    confidence: 'none',
    review_status_phase3: reviewStatus,
    unresolved_questions: [
      'Which livestock/system types are actually affected?',
      'What safe, reversible action is supported by a cited source?',
      'Is the urgency level source-backed, and is escalation guidance present?',
    ].join(' | '),
    field_coverage: fieldCoverage,
    legacy_vocabulary: category.status === 'legacy_mapped' || category.status === 'unknown' ? text(record.category) : '',
  }
}

function equipmentFieldState(record, field) {
  if (field === 'tankSize') {
    const min = isAuditValuePresent(record.tankSizeMinL)
    const max = isAuditValuePresent(record.tankSizeMaxL)
    const applicability = equipmentApplicability(record.category, 'tankSize')
    if (applicability === 'not_applicable') return 'not_applicable'
    if (min && max) return 'populated'
    if (min || max) return 'partial'
    return applicability === 'unknown' ? 'missing_unknown_applicability' : 'missing'
  }
  const applicability = equipmentApplicability(record.category, field)
  return auditEquipmentField(record[field], applicability)
}

function equipmentRow(record) {
  const states = {
    brand: equipmentFieldState(record, 'brand'),
    model: equipmentFieldState(record, 'model'),
    waterType: equipmentFieldState(record, 'waterType'),
    flowRateLh: equipmentFieldState(record, 'flowRateLh'),
    powerW: equipmentFieldState(record, 'powerW'),
    tankSize: equipmentFieldState(record, 'tankSize'),
    category: auditEquipmentField(record.category, 'applicable'),
    aquariumStyle: auditEquipmentField(record.aquariumStyle, 'applicable'),
  }
  const missingFields = Object.entries(states)
    .filter(([, state]) => state === 'missing' || state === 'missing_unknown_applicability')
    .map(([field]) => field)
  const partialFields = Object.entries(states).filter(([, state]) => state === 'partial').map(([field]) => field)
  const notApplicableFields = Object.entries(states).filter(([, state]) => state === 'not_applicable').map(([field]) => field)
  const reviewStatus = missingFields.length || partialFields.length ? 'needs_editorial_review' : 'ready_for_human_approval'
  const questions = []
  if (missingFields.includes('brand')) questions.push('Confirm the exact manufacturer brand from an authoritative product page.')
  if (missingFields.includes('model')) questions.push('Confirm the exact model number.')
  if (missingFields.includes('waterType')) questions.push('Confirm freshwater/saltwater/both suitability; applicability may vary by model.')
  if (missingFields.includes('flowRateLh')) questions.push('Record manufacturer-rated flow in L/h; do not infer from category.')
  if (missingFields.includes('powerW')) questions.push('Record rated power in W from the nameplate or manufacturer.')
  if (missingFields.includes('tankSize') || partialFields.includes('tankSize')) questions.push('Record the manufacturer/tested suitable tank range; do not infer from product type.')
  return {
    sanity_id: record._id,
    slug: record.slug?.current || '',
    title: text(record.name),
    category: text(record.category),
    brand: text(record.brand),
    model: text(record.model),
    water_type: text(record.waterType),
    flow_rate_lh: text(record.flowRateLh),
    power_w: text(record.powerW),
    tank_size_min_l: text(record.tankSizeMinL),
    tank_size_max_l: text(record.tankSizeMaxL),
    aquarium_style: list(record.aquariumStyle).join(';'),
    published_at: text(record.publishedAt),
    brand_state: states.brand,
    model_state: states.model,
    water_type_state: states.waterType,
    flow_state: states.flowRateLh,
    power_state: states.powerW,
    tank_size_state: states.tankSize,
    category_state: states.category,
    aquarium_style_state: states.aquariumStyle,
    missing_fields: missingFields.join(';'),
    partial_fields: partialFields.join(';'),
    not_applicable_fields: notApplicableFields.join(';'),
    candidate_brand: '',
    candidate_water_type: '',
    candidate_flow_rate_lh: '',
    candidate_power_w: '',
    candidate_tank_size: '',
    source_reference: '',
    confidence: 'none',
    rationale: 'No manufacturer/product document or explicit model source is stored with the record; numeric and brand values are withheld.',
    unresolved_questions: questions.join(' | '),
    review_status: reviewStatus,
    field_states: states,
  }
}

function vietnamRow(record) {
  const audit = auditVietnamEvidence(record)
  return {
    sanity_id: record._id,
    slug: record.slug?.current || '',
    name: text(record.name),
    scientific_name: text(record.scientificName),
    origin: text(record.origin),
    region: text(record.region),
    local_names: list(record.localNames).join(';'),
    aliases: list(record.aliases).join(';'),
    vietnam_mention_fields: audit.mentionedFields.join(';'),
    evidence_class: audit.evidenceClass,
    native_range_status: audit.evidenceClass === 'explicit_native_field' ? 'explicit native field needs source verification' : 'not established',
    candidate_region: audit.candidateRegion || '',
    candidate_native_range: audit.candidateNativeRange || '',
    candidate_rationale: audit.reason,
    source_reference: '',
    confidence: audit.confidence,
    introduced_or_invasive_evidence: audit.evidenceClass === 'introduced_range_mention' ? 'yes' : 'not found',
    review_status: audit.reviewStatus,
    unresolved_questions: audit.evidenceClass === 'text_mention_only'
      ? 'Find an authoritative distribution source that distinguishes native from introduced/captive trade origin; do not promote free-text origin to region.'
      : audit.reason,
  }
}

const SHEET_CLASSES = [
  { match: /Social Media/i, klass: 'non_article_social', inScope: false },
  { match: /Review Thi/i, klass: 'review_article', inScope: true },
  { match: /H\u01b0\u1edbng D\u1eabn Lo\u00e0i C\u1ee5 Th\u1ec3|C\u00e1 B\u1ea3n \u0110\u1ecba Vi\u1ec7t Nam/i, klass: 'species_guide', inScope: true },
  { match: /B\u1ec7nh & \u0110i\u1ec1u Tr\u1ecb|Pest & Problem/i, klass: 'problem_guide', inScope: true },
  { match: /Terrarium|Paludarium|B\u00f2 S\u00e1t|C\u00e2u C\u00e1|Mua B\u00e1n|Nhi\u1ebfp \u1ea2nh|Tr\u1ea3i Nghi\u1ec7m|L\u1ecbch S\u1eed/i, klass: 'adjacent_out_of_scope', inScope: false },
]

function workbookClass(sheet) {
  const found = SHEET_CLASSES.find((entry) => entry.match.test(sheet))
  return found || { klass: 'in_scope_article', inScope: true }
}

function contentRecords(groups) {
  const records = []
  const push = (type, rows, titleField, hrefPrefix) => {
    for (const row of rows) {
      const title = text(row[titleField]).trim()
      if (!title || !row.slug?.current) continue
      records.push({
        type,
        title,
        slug: row.slug.current,
        href: `${hrefPrefix}/${row.slug.current}`,
        scientificName: row.scientificName || null,
        aliases: row.aliases || null,
        localNames: row.localNames || null,
      })
    }
  }
  push('species', groups.species, 'name', '/species')
  push('plant', groups.plant, 'name', '/plants')
  push('coral', groups.coral, 'name', '/corals')
  push('invertebrate', groups.invertebrate, 'name', '/invertebrates')
  push('equipment', groups.equipment, 'name', '/equipment')
  push('problem', groups.problem, 'title', '/problems')
  push('post', groups.post.filter((row) => row.publishedAt), 'title', '/posts')
  push('collection', groups.collection, 'title', '/learn')
  push('tool', groups.tool, 'name', '/tools')
  push('inspiration', groups.inspiration, 'title', '/inspiration')
  for (const collection of PHASE3_SETUP_COLLECTIONS) {
    records.push({ type: 'collection', title: collection.title, slug: collection.slug, href: collection.href, scientificName: null, aliases: null, localNames: null })
  }
  return records
}

function highPriorityScore(topic, sheetClass) {
  const title = normalizeAuditText(topic.title)
  const sheetWeights = [
    [/H\u01b0\u1edbng D\u1eabn Lo\u00e0i C\u1ee5 Th\u1ec3|C\u00e1 B\u1ea3n \u0110\u1ecba/i, 5],
    [/B\u1ec7nh|Pest/i, 5],
    [/T\u00f4m C\u1ea3nh/i, 4],
    [/C\u00e1 N\u01b0\u1edbc Ng\u1ecdt|C\u00e1 & Sinh V\u1eadt Bi\u1ec3n|San H\u00f4|Th\u1ee7y Sinh|H\u01b0\u1edbng D\u1eabn Ng\u01b0\u1eddi M\u1edbi/i, 4],
    [/K\u1ef9 Thu\u1eadt|DIY|Review/i, 3],
  ]
  let score = sheetClass.inScope ? 2 : 0
  for (const [pattern, weight] of sheetWeights) if (pattern.test(topic.sheet)) score = Math.max(score, weight)
  const keywords = [
    [/nguoi moi|beginner|bat dau/i, 3],
    [/benh|disease|tri|dieu tri|cure/i, 3],
    [/cap cuu|emergency|khung hoang/i, 3],
    [/thiet lap|setup|lap ho/i, 2],
    [/cham soc|care|nuoi/i, 2],
    [/sinh san|breeding|nhan giong/i, 2],
  ]
  for (const [pattern, weight] of keywords) if (pattern.test(title)) score += weight
  return score
}

function summarize(rows) {
  return {
    total: rows.length,
    exact_match: rows.filter((row) => row.match_status === 'exact_match').length,
    strong_candidate: rows.filter((row) => row.match_status === 'strong_candidate').length,
    weak_candidate: rows.filter((row) => row.match_status === 'weak_candidate').length,
    requires_human_review: rows.filter((row) => row.match_status === 'requires_human_review').length,
    no_match: rows.filter((row) => row.match_status === 'no_match').length,
    false_match_rejected: rows.filter((row) => row.match_status === 'false_match_rejected').length,
  }
}

async function main() {
  fs.mkdirSync(OUT_DIR, { recursive: true })
  execFileSync('python', [path.join(ROOT, 'scripts', 'phase3', 'extract-workbook.py'), WORKBOOK, RAW_WORKBOOK], { stdio: 'inherit' })
  const workbook = JSON.parse(fs.readFileSync(RAW_WORKBOOK, 'utf8'))

  const problemQuery = `*[_type == "problem"]{
    _id, title, slug, excerpt, publishedAt, category, waterType,
    symptoms, causes, whatToCheck, whatNotToDo, relatedPosts, relatedTools,
    howToDistinguish, immediateAction, treatment, recovery, prevention, monitoring,
    escalation, tags, affectedTypes, severity, timeSensitivity, whenToSeekHelp,
    claimConfidence, evidenceSources, lastReviewedAt, reviewStatus
  }`
  const equipmentQuery = `*[_type == "equipment"]{
    _id, name, brand, model, slug, category, excerpt, publishedAt,
    flowRateLh, powerW, tankSizeMinL, tankSizeMaxL, aquariumStyle,
    waterType, turnoverPerH, ratedCapacity, compatibleEquipment, relatedProblems, knowledgeBody
  }`
  const speciesQuery = `*[_type == "species"]{_id, name, scientificName, slug, origin, region, nativeRange, distribution, locality, introducedRange, localNames, aliases, publishedAt}`
  const inventoryQuery = `*[_type in ["species","plant","coral","invertebrate","equipment","problem","post","tool","collection","inspiration"]]{
    _id, _type, name, title, scientificName, slug, aliases, localNames, publishedAt
  }`

  const [problems, equipment, species, inventory, draftProblems, draftEquipment, draftSpecies] = await Promise.all([
    sanityQuery(problemQuery),
    sanityQuery(equipmentQuery),
    sanityQuery(speciesQuery),
    sanityQuery(inventoryQuery),
    sanityQuery(`*[_id in path("drafts.**") && _type == "problem"]{_id, title, category, severity, timeSensitivity}`, {}, 'raw'),
    sanityQuery(`*[_id in path("drafts.**") && _type == "equipment"]{_id, name, brand, waterType, flowRateLh, powerW}`, {}, 'raw'),
    sanityQuery(`*[_id in path("drafts.**") && _type == "species"]{_id, name, scientificName}`, {}, 'raw'),
  ])

  const groups = {
    species: inventory.filter((row) => row._type === 'species' && row.slug?.current),
    plant: inventory.filter((row) => row._type === 'plant' && row.slug?.current),
    coral: inventory.filter((row) => row._type === 'coral' && row.slug?.current),
    invertebrate: inventory.filter((row) => row._type === 'invertebrate' && row.slug?.current),
    equipment: inventory.filter((row) => row._type === 'equipment' && row.slug?.current),
    problem: inventory.filter((row) => row._type === 'problem' && row.slug?.current),
    post: inventory.filter((row) => row._type === 'post' && row.slug?.current),
    tool: inventory.filter((row) => row._type === 'tool' && row.slug?.current),
    collection: inventory.filter((row) => row._type === 'collection' && row.slug?.current),
    inspiration: inventory.filter((row) => row._type === 'inspiration' && row.slug?.current),
  }

  // Workstream A
  const problemRows = problems
    .map(problemRow)
    .sort((a, b) => a.slug.localeCompare(b.slug))
  const problemColumns = [
    'sanity_id', 'slug', 'title', 'category', 'category_status', 'canonical_category', 'taxonomy_note',
    'water_type', 'published_at', 'severity', 'time_sensitivity', 'review_status_existing', 'last_reviewed_at',
    'evidence_source_count', 'claim_confidence_count', 'tags_count', 'affected_types',
    'symptoms', 'immediate_action', 'what_to_check', 'causes', 'what_not_to_do', 'how_to_distinguish',
    'treatment', 'recovery', 'monitoring', 'escalation', 'prevention', 'when_to_seek_help',
    'missing_fields', 'evidence_needed', 'candidate_severity', 'candidate_time_sensitivity',
    'candidate_affected_types', 'candidate_tags', 'candidate_rationale', 'confidence',
    'review_status_phase3', 'unresolved_questions', 'legacy_vocabulary',
  ]
  writeCsv('problem-triage-review.csv', problemRows, problemColumns)
  const problemCoverage = Object.fromEntries(
    [...PROBLEM_CORE_FIELDS, ...PROBLEM_TRIAGE_FIELDS].map((field) => [field, coverageCount(problems, field)])
  )
  const problemJson = {
    generatedBy: 'scripts/phase3/audit.mjs',
    readOnly: true,
    source: { projectId: ENV.projectId, dataset: ENV.dataset, perspective: 'published' },
    counts: {
      publishedProblems: problems.length,
      draftProblems: draftProblems.length,
      publishedWithPublishedAt: coverageCount(problems, 'publishedAt'),
      publishedWithoutPublishedAt: problems.length - coverageCount(problems, 'publishedAt'),
    },
    fieldCoverage: problemCoverage,
    categoryCounts: countBy(problems, (record) => text(record.category) || '(missing)'),
    canonicalCategoryCounts: countBy(problems, (record) => auditProblemCategory(record.category).canonical || '(unresolved)'),
    taxonomy: countBy(problems, (record) => auditProblemCategory(record.category).status),
    legacyValues: Array.from(new Set(problems.filter((record) => ['legacy_mapped', 'unknown'].includes(auditProblemCategory(record.category).status)).map((record) => record.category))).sort(),
    reviewStatusCounts: countBy(problemRows, (row) => row.review_status_phase3),
    rows: problemRows,
  }
  writeJson('problem-triage-review.json', problemJson)

  // Workstream B
  const equipmentRows = equipment
    .map(equipmentRow)
    .sort((a, b) => a.slug.localeCompare(b.slug))
  const equipmentColumns = [
    'sanity_id', 'slug', 'title', 'category', 'brand', 'model', 'water_type', 'flow_rate_lh', 'power_w',
    'tank_size_min_l', 'tank_size_max_l', 'aquarium_style', 'published_at',
    'brand_state', 'model_state', 'water_type_state', 'flow_state', 'power_state', 'tank_size_state',
    'category_state', 'aquarium_style_state', 'missing_fields', 'partial_fields', 'not_applicable_fields',
    'candidate_brand', 'candidate_water_type', 'candidate_flow_rate_lh', 'candidate_power_w',
    'candidate_tank_size', 'source_reference', 'confidence', 'rationale', 'unresolved_questions', 'review_status',
  ]
  writeCsv('equipment-metadata-review.csv', equipmentRows, equipmentColumns)
  const equipmentFieldStates = {}
  for (const field of ['brand', 'model', 'waterType', 'flowRateLh', 'powerW', 'tankSize', 'category', 'aquariumStyle']) {
    equipmentFieldStates[field] = countBy(equipment, (record) => equipmentFieldState(record, field))
  }
  const equipmentJson = {
    generatedBy: 'scripts/phase3/audit.mjs',
    readOnly: true,
    source: { projectId: ENV.projectId, dataset: ENV.dataset, perspective: 'published' },
    counts: {
      publishedEquipment: equipment.length,
      draftEquipment: draftEquipment.length,
      publishedWithPublishedAt: coverageCount(equipment, 'publishedAt'),
      publishedWithoutPublishedAt: equipment.length - coverageCount(equipment, 'publishedAt'),
    },
    numericCoverage: Object.fromEntries(EQUIPMENT_FIELDS.map((field) => [field, coverageCount(equipment, field)])),
    categoryCounts: countBy(equipment, (record) => text(record.category) || '(missing)'),
    fieldStates: equipmentFieldStates,
    reviewStatusCounts: countBy(equipmentRows, (row) => row.review_status),
    rows: equipmentRows,
  }
  writeJson('equipment-metadata-review.json', equipmentJson)

  // Workstream C
  const vietnamRows = species
    .filter((record) => auditVietnamEvidence(record).evidenceClass !== 'no_vietnam_evidence')
    .map(vietnamRow)
    .sort((a, b) => a.slug.localeCompare(b.slug))
  const vietnamColumns = [
    'sanity_id', 'slug', 'name', 'scientific_name', 'origin', 'region', 'local_names', 'aliases',
    'vietnam_mention_fields', 'evidence_class', 'native_range_status', 'candidate_region',
    'candidate_native_range', 'candidate_rationale', 'source_reference', 'confidence',
    'introduced_or_invasive_evidence', 'review_status', 'unresolved_questions',
  ]
  writeCsv('vietnam-native-range-review.csv', vietnamRows, vietnamColumns)
  const vietnamJson = {
    generatedBy: 'scripts/phase3/audit.mjs',
    readOnly: true,
    source: { projectId: ENV.projectId, dataset: ENV.dataset, perspective: 'published' },
    counts: {
      publishedSpecies: species.length,
      draftSpecies: draftSpecies.length,
      originPopulated: coverageCount(species, 'origin'),
      regionPopulated: coverageCount(species, 'region'),
      regionMissing: species.length - coverageCount(species, 'region'),
      originMentionsVietnam: species.filter((record) => /viet\s*nam/i.test(text(record.origin))).length,
      regionValueVietnam: species.filter((record) => normalizeAuditText(record.region) === 'vietnam').length,
      explicitNativeFieldMentionsVietnam: species.filter((record) => auditVietnamEvidence(record).evidenceClass === 'explicit_native_field').length,
      textMentionOnly: species.filter((record) => auditVietnamEvidence(record).evidenceClass === 'text_mention_only').length,
      introducedMention: species.filter((record) => auditVietnamEvidence(record).evidenceClass === 'introduced_range_mention').length,
    },
    schemaNote: 'Current species schema exposes origin and region. No nativeRange, distribution, locality, or introducedRange field exists, so those values are absent, not empty.',
    reviewStatusCounts: countBy(vietnamRows, (row) => row.review_status),
    rows: vietnamRows,
  }
  writeJson('vietnam-native-range-review.json', vietnamJson)

  // Workstream D
  const matches = contentRecords(groups)
  const workbookRows = []
  for (const sheet of workbook.sheets) {
    const sheetClass = workbookClass(sheet.name)
    for (const topic of sheet.topics) {
      const match = matchWorkbookTopic(topic.title, matches)
      workbookRows.push({
        topic_id: topic.topicId,
        sheet: topic.sheet,
        sheet_index: topic.sheetIndex,
        row: topic.row,
        stt: text(topic.stt),
        group: topic.group,
        topic_title: topic.title,
        topic_title_original: topic.title,
        format: topic.format,
        content_class: sheetClass.klass,
        scope_status: sheetClass.inScope ? 'in_scope' : 'out_of_scope',
        match_status: match.status,
        matched_type: match.entity?.type || '',
        matched_title: match.entity?.title || '',
        matched_slug: match.entity?.slug || '',
        matched_href: match.entity?.href || '',
        confidence: match.confidence,
        reason: match.reason,
        rejected_count: match.rejected.length,
        rejected_matches: match.rejected.map((item) => `${item.entity.title} (${item.reason})`).join(' | '),
        review_required: ['strong_candidate', 'weak_candidate', 'requires_human_review'].includes(match.status),
        priority_score: highPriorityScore(topic, sheetClass),
      })
    }
  }
  const workbookColumns = [
    'topic_id', 'sheet', 'sheet_index', 'row', 'stt', 'group', 'topic_title', 'topic_title_original',
    'format', 'content_class', 'scope_status', 'match_status', 'matched_type', 'matched_title',
    'matched_slug', 'matched_href', 'confidence', 'reason', 'rejected_count', 'rejected_matches',
    'review_required', 'priority_score',
  ]
  writeCsv('content-plan-reconciliation.csv', workbookRows, workbookColumns)

  const inScopeRows = workbookRows.filter((row) => row.scope_status === 'in_scope')
  const sheetSummaries = workbook.sheets.map((sheet) => {
    const rows = workbookRows.filter((row) => row.sheet === sheet.name)
    return {
      sheet: sheet.name,
      sheetIndex: sheet.index,
      contentClass: workbookClass(sheet.name).klass,
      scopeStatus: workbookClass(sheet.name).inScope ? 'in_scope' : 'out_of_scope',
      total: rows.length,
      ...summarize(rows),
      inScopeTotal: rows.filter((row) => row.scope_status === 'in_scope').length,
    }
  })
  const entityClusters = new Map()
  for (const row of workbookRows.filter((item) => item.matched_slug && ['exact_match', 'strong_candidate', 'weak_candidate'].includes(item.match_status))) {
    const key = `${row.matched_type}:${row.matched_slug}`
    if (!entityClusters.has(key)) entityClusters.set(key, { key, type: row.matched_type, title: row.matched_title, slug: row.matched_slug, topics: [] })
    entityClusters.get(key).topics.push({ topicId: row.topic_id, title: row.topic_title, sheet: row.sheet, status: row.match_status })
  }
  const cannibalization = [...entityClusters.values()].filter((cluster) => cluster.topics.length > 1).sort((a, b) => b.topics.length - a.topics.length || a.key.localeCompare(b.key)).slice(0, 30)
  const duplicateTitles = new Map()
  for (const row of workbookRows) {
    const key = normalizeAuditText(row.topic_title)
    if (!duplicateTitles.has(key)) duplicateTitles.set(key, [])
    duplicateTitles.get(key).push({ topicId: row.topic_id, title: row.topic_title, sheet: row.sheet })
  }
  const duplicates = [...duplicateTitles.values()].filter((items) => items.length > 1).sort((a, b) => b.length - a.length || a[0].title.localeCompare(b[0].title)).slice(0, 30)
  const highPriorityGaps = inScopeRows
    .filter((row) => ['no_match', 'false_match_rejected'].includes(row.match_status))
    .sort((a, b) => b.priority_score - a.priority_score || a.sheet_index - b.sheet_index || a.row - b.row)
    .slice(0, 50)
  const workbookJson = {
    generatedBy: 'scripts/phase3/audit.mjs',
    readOnly: true,
    workbook: { file: workbook.workbook, sha256: workbook.sha256, sheetCount: workbook.sheetCount, contentSheetCount: workbook.contentSheetCount, topicCount: workbook.topicCount },
    workbookIntegrity: {
      index: workbook.index,
      indexHasTotal: workbook.index.declaredTotal !== null,
      indexGroupCount: workbook.index.declaredGroupCount,
      contentSheetCount: workbook.contentSheetCount,
      sheetsMissingFromIndex: workbook.sheets.filter((sheet) => !workbook.index.entries.some((entry) => entry.label === sheet.name)).map((sheet) => ({ sheet: sheet.name, topicCount: sheet.topicCount })),
    },
    matching: {
      overall: summarize(workbookRows),
      inScope: summarize(inScopeRows),
      confirmedCoverage: inScopeRows.filter((row) => row.match_status === 'exact_match').length,
      candidateCoverage: inScopeRows.filter((row) => ['strong_candidate', 'weak_candidate', 'requires_human_review'].includes(row.match_status)).length,
      trueGaps: inScopeRows.filter((row) => ['no_match', 'false_match_rejected'].includes(row.match_status)).length,
      outOfScope: workbookRows.filter((row) => row.scope_status === 'out_of_scope').length,
    },
    formatCounts: countBy(workbookRows, (row) => row.format || '(missing)'),
    contentClassCounts: countBy(workbookRows, (row) => row.content_class),
    bySheet: sheetSummaries,
    highPriorityGaps,
    cannibalization,
    duplicateTitles: duplicates,
    rows: workbookRows,
  }
  writeJson('content-plan-reconciliation.json', workbookJson)

  const summaryLines = []
  summaryLines.push('# AquaMind Phase 3 - Content Plan Reconciliation Summary')
  summaryLines.push('')
  summaryLines.push('Read-only audit. No Sanity writes, no content creation, no publishing.')
  summaryLines.push('')
  summaryLines.push('## Workbook integrity')
  summaryLines.push('')
  summaryLines.push(`- Workbook: \`${workbook.workbook}\` (SHA-256 \`${workbook.sha256}\`)`)
  summaryLines.push(`- Worksheets: **${workbook.sheetCount}** total, **${workbook.contentSheetCount}** content sheets`)
  summaryLines.push(`- Topics: **${workbook.topicCount}**`)
  summaryLines.push(`- Formats: ${Object.entries(workbookJson.formatCounts).map(([format, count]) => `${format}: ${count}`).join('; ')}`)
  summaryLines.push(`- Index: ${workbook.index.declaredGroupCount} groups listed, declared total ${workbook.index.declaredTotal}; listed-group sum ${workbook.index.sumOfListedGroups}`)
  summaryLines.push(`- Content sheets missing from index: **${workbookJson.workbookIntegrity.sheetsMissingFromIndex.length}** (${workbookJson.workbookIntegrity.sheetsMissingFromIndex.reduce((total, item) => total + item.topicCount, 0)} topics)`)
  for (const item of workbookJson.workbookIntegrity.sheetsMissingFromIndex) summaryLines.push(`  - ${item.sheet}: ${item.topicCount}`)
  summaryLines.push('')
  summaryLines.push('## Matching outcomes')
  summaryLines.push('')
  summaryLines.push('| Scope | Total | Exact | Strong | Weak | Human review | No match | False match rejected |')
  summaryLines.push('|---|---:|---:|---:|---:|---:|---:|---:|')
  for (const [label, value] of [['All topics', workbookJson.matching.overall], ['In scope', workbookJson.matching.inScope]]) {
    summaryLines.push(`| ${label} | ${value.total} | ${value.exact_match} | ${value.strong_candidate} | ${value.weak_candidate} | ${value.requires_human_review} | ${value.no_match} | ${value.false_match_rejected} |`)
  }
  summaryLines.push('')
  summaryLines.push(`- Confirmed coverage (exact only): **${workbookJson.matching.confirmedCoverage}**`)
  summaryLines.push(`- Candidate coverage needing review: **${workbookJson.matching.candidateCoverage}**`)
  summaryLines.push(`- True gaps in scope: **${workbookJson.matching.trueGaps}**`)
  summaryLines.push(`- Out of scope / adjacent ideas: **${workbookJson.matching.outOfScope}**`)
  summaryLines.push('')
  summaryLines.push('## By sheet')
  summaryLines.push('')
  summaryLines.push('| Sheet | Class | Total | Exact | Strong | Weak | Review | No match | Rejected | Out of scope |')
  summaryLines.push('|---|---|---:|---:|---:|---:|---:|---:|---:|---:|')
  for (const sheet of sheetSummaries) {
    summaryLines.push(`| ${sheet.sheet} | ${sheet.contentClass} | ${sheet.total} | ${sheet.exact_match} | ${sheet.strong_candidate} | ${sheet.weak_candidate} | ${sheet.requires_human_review} | ${sheet.no_match} | ${sheet.false_match_rejected} | ${sheet.total - sheet.inScopeTotal} |`)
  }
  summaryLines.push('')
  summaryLines.push('## High-priority gaps (top 30)')
  summaryLines.push('')
  summaryLines.push('| Sheet | Topic | Score | Status |')
  summaryLines.push('|---|---|---:|---|')
  for (const gap of highPriorityGaps.slice(0, 30)) summaryLines.push(`| ${gap.sheet} | ${gap.topic_title} | ${gap.priority_score} | ${gap.match_status} |`)
  summaryLines.push('')
  summaryLines.push('## Cannibalization / same-entity clusters (top 15)')
  summaryLines.push('')
  for (const cluster of cannibalization.slice(0, 15)) {
    summaryLines.push(`- **${cluster.title}** (${cluster.type}) - ${cluster.topics.length} topics: ${cluster.topics.map((topic) => `${topic.topicId} ${topic.title}`).join('; ')}`)
  }
  summaryLines.push('')
  summaryLines.push('## Editorial decisions required')
  summaryLines.push('')
  summaryLines.push('- Confirm every strong/weak candidate against the same subject and reader intent before treating a topic as covered.')
  summaryLines.push('- Resolve the index omission: the index lists 21 groups but the workbook has 28 content sheets.')
  summaryLines.push('- Decide which adjacent sheets (terrarium, reptiles, fishing, buying/community, photography, lifestyle, history) belong in AquaMind scope.')
  summaryLines.push('- Do not create posts or links from this reconciliation without editorial approval.')
  fs.writeFileSync(path.join(OUT_DIR, 'content-plan-reconciliation-summary.md'), `${summaryLines.join('\n')}\n`, 'utf8')

  const auditSummary = {
    generatedBy: 'scripts/phase3/audit.mjs',
    readOnly: true,
    source: { projectId: ENV.projectId, dataset: ENV.dataset, perspective: 'published' },
    outputs: [
      'problem-triage-review.csv', 'problem-triage-review.json',
      'equipment-metadata-review.csv', 'equipment-metadata-review.json',
      'vietnam-native-range-review.csv', 'vietnam-native-range-review.json',
      'content-plan-reconciliation.csv', 'content-plan-reconciliation.json',
      'content-plan-reconciliation-summary.md',
    ],
    counts: {
      problems: problems.length,
      equipment: equipment.length,
      species: species.length,
      contentRecords: matches.length,
      workbookTopics: workbook.topicCount,
      problemRows: problemRows.length,
      equipmentRows: equipmentRows.length,
      vietnamRows: vietnamRows.length,
      workbookRows: workbookRows.length,
      draftProblems: draftProblems.length,
      draftEquipment: draftEquipment.length,
      draftSpecies: draftSpecies.length,
    },
    problem: { categoryCounts: problemJson.categoryCounts, taxonomy: problemJson.taxonomy, legacyValues: problemJson.legacyValues, reviewStatusCounts: problemJson.reviewStatusCounts, fieldCoverage: problemCoverage },
    equipment: { categoryCounts: equipmentJson.categoryCounts, fieldStates: equipmentFieldStates, reviewStatusCounts: equipmentJson.reviewStatusCounts },
    vietnam: vietnamJson.counts,
    workbook: {
      integrity: workbookJson.workbookIntegrity,
      matching: workbookJson.matching,
      highPriorityGapCount: highPriorityGaps.length,
      cannibalizationClusterCount: cannibalization.length,
      duplicateTitleGroupCount: duplicates.length,
    },
  }
  writeJson('audit-summary.json', auditSummary)

  console.log('Phase 3 audit complete (read-only).')
  console.log(JSON.stringify(auditSummary.counts, null, 2))
  console.log(`Outputs: ${path.relative(ROOT, OUT_DIR)}`)
}

main().catch((error) => {
  console.error(error)
  process.exit(1)
})
