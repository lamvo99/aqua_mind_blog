const fs = require('node:fs')
const path = require('node:path')

const ROOT = path.resolve(__dirname, '..')
const OUT_DIR = path.join(ROOT, 'reports', 'SPEC27_PRODUCTION_RECONCILIATION')
const EXPORT = path.join(OUT_DIR, 'production-readonly-export.json')
const MANIFEST = path.join(OUT_DIR, 'export-manifest.json')
const APPLIED = path.join(ROOT, 'reports', 'SPEC27_EDITORIAL_DECISIONS_PATCH', 'applied-editorial-patch.json')
const PROPOSED = path.join(ROOT, 'reports', 'SPEC27_CLAIM_ADJUDICATION', 'proposed-data-patch.json')
const RELATIONSHIPS = path.join(ROOT, 'reports', 'SPEC27_DATABASE_EXPORT', 'relationship-inventory.json')

const production = JSON.parse(fs.readFileSync(EXPORT, 'utf8'))
const manifest = JSON.parse(fs.readFileSync(MANIFEST, 'utf8'))
const applied = JSON.parse(fs.readFileSync(APPLIED, 'utf8'))
const proposed = JSON.parse(fs.readFileSync(PROPOSED, 'utf8'))
const relationships = JSON.parse(fs.readFileSync(RELATIONSHIPS, 'utf8'))
const bySlug = new Map(production.documents.map((doc) => [doc.slugCurrent, doc]))

function csv(value) {
  const text = value == null ? '' : typeof value === 'string' ? value : JSON.stringify(value)
  return `"${text.replace(/"/g, '""')}"`
}

function short(value) {
  return value == null ? 'MISSING' : typeof value === 'string' ? value : JSON.stringify(value)
}

function has(doc, path) {
  return path.split('.').reduce((value, key) => (value && Object.prototype.hasOwnProperty.call(value, key) ? value[key] : undefined), doc) !== undefined
}

const fieldMap = {
  'xenia-temperatureTolerance': { path: 'careConfidence.temperatureTolerance', absent: true },
  'xenia-salinity': { path: 'salinityMin/salinityMax', absent: true },
  'xenia-calcium': { path: 'caMin/caMax', absent: true },
  'xenia-magnesium': { path: 'mgMin/mgMax', absent: true },
  'xenia-placement': { path: 'suitabilityConditions', absent: true, note: 'Production placement remains "Mid rock"; qualification field is absent.' },
  'xenia-growthRisk': { path: 'growthRisk', absent: true },
  'xenia-difficulty': { path: 'difficultyContext', absent: true },
  'oscar-tankSizeMinL': { path: 'tankSizeMinL' },
  'oscar-difficultyContext': { path: 'difficultyContext', absent: true },
  'oscar-notRecommendedFor': { path: 'notRecommendedFor', absent: true },
  'koi-difficultyContext': { path: 'difficultyContext', absent: true },
  'koi-notRecommendedFor': { path: 'notRecommendedFor', absent: true },
  'koi-indoorSuitability': { path: 'excerpt' },
  'rtn-whatToCheck': { path: 'whatToCheck' },
  'aiptasia-whatToCheck': { path: 'whatToCheck' },
}

function productionValue(doc, spec) {
  if (!doc) return 'MISSING'
  if (spec.path === 'careConfidence.temperatureTolerance') {
    return { tempMinC: doc.tempMinC ?? 'MISSING', tempMaxC: doc.tempMaxC ?? 'MISSING', careConfidence: 'MISSING' }
  }
  if (spec.path === 'suitabilityConditions') {
    return { placement: doc.placement ?? 'MISSING', suitabilityConditions: 'MISSING' }
  }
  if (spec.path === 'difficultyContext') {
    return { difficulty: doc.difficulty ?? 'MISSING', difficultyContext: 'MISSING' }
  }
  if (spec.path === 'salinityMin/salinityMax') return { salinityMin: doc.salinityMin ?? 'MISSING', salinityMax: doc.salinityMax ?? 'MISSING' }
  if (spec.path === 'caMin/caMax') return { caMin: doc.caMin ?? 'MISSING', caMax: doc.caMax ?? 'MISSING' }
  if (spec.path === 'mgMin/mgMax') return { mgMin: doc.mgMin ?? 'MISSING', mgMax: doc.mgMax ?? 'MISSING' }
  if (spec.path.includes('.')) return has(doc, spec.path) ? spec.path.split('.').reduce((v, k) => v?.[k], doc) : 'MISSING'
  return Object.prototype.hasOwnProperty.call(doc, spec.path) ? doc[spec.path] : 'MISSING'
}

function same(a, b) {
  return JSON.stringify(a) === JSON.stringify(b)
}

function replaceBlock(blocks, matcher, replacement) {
  if (!Array.isArray(blocks)) return { ok: false, value: null }
  let found = false
  const value = blocks.map((block) => {
    const text = (block.children || []).map((child) => child.text || '').join('')
    if (!found && matcher(text)) {
      found = true
      return {
        ...block,
        children: (block.children || []).map((child, index) => (index === 0 ? { ...child, text: replacement } : child)),
      }
    }
    return block
  })
  return { ok: found, value }
}

const diffRows = []
const proposals = []
const heldRows = []

for (const entry of applied.entries.filter((item) => item.applied)) {
  const doc = bySlug.get(entry.recordId)
  const spec = fieldMap[entry.id]
  if (!doc || !spec) {
    diffRows.push({
      decisionId: entry.id,
      recordType: entry.recordType,
      recordSlug: entry.recordId,
      recordId: doc?._id || 'MISSING',
      rev: doc?._rev || '',
      fieldPath: spec?.path || entry.field,
      productionValue: doc ? productionValue(doc, spec) : 'RECORD_NOT_FOUND',
      localAppliedValue: entry.appliedValue,
      classification: 'RECORD_NOT_FOUND',
      safeForMigration: false,
      sourceIds: entry.sourceIds,
      confidence: entry.confidence,
      qualification: entry.rationale,
      heldReason: 'Record not found in the fresh read-only export.',
    })
    continue
  }

  const before = productionValue(doc, spec)
  let classification
  if (before === 'MISSING' || spec.absent) classification = 'FIELD_ABSENT_IN_PRODUCTION_SCHEMA'
  else if (same(before, entry.appliedValue)) classification = 'ALREADY_MATCHES'
  else classification = 'PRODUCTION_DIFFERS'

  let safeForMigration = false
  let heldReason = ''
  if (classification === 'PRODUCTION_DIFFERS') {
    if (entry.id === 'oscar-tankSizeMinL') {
      safeForMigration = false
      heldReason = 'The deployed species schema has no tank-size qualification note; changing the numeric field alone would lose the approved “one adult / larger for pairs or groups” qualification.'
    } else if (entry.id === 'koi-indoorSuitability' || entry.id === 'rtn-whatToCheck' || entry.id === 'aiptasia-whatToCheck') {
      safeForMigration = true
    } else {
      safeForMigration = false
      heldReason = 'Field cannot carry the approved qualification in the deployed schema.'
    }
  } else if (classification === 'FIELD_ABSENT_IN_PRODUCTION_SCHEMA') {
    heldReason = 'The deployed schema does not contain the field needed for this qualified decision.'
  }

  diffRows.push({
    decisionId: entry.id,
    recordType: entry.recordType,
    recordSlug: entry.recordId,
    recordId: doc._id,
    rev: doc._rev,
    fieldPath: spec.path,
    productionValue: before,
    localAppliedValue: entry.appliedValue,
    classification,
    safeForMigration,
    sourceIds: entry.sourceIds,
    confidence: entry.confidence,
    qualification: entry.rationale,
    heldReason,
  })

  if (classification === 'PRODUCTION_DIFFERS' && safeForMigration) {
    let after = entry.appliedValue
    if (entry.id === 'rtn-whatToCheck') {
      const replaced = replaceBlock(doc.whatToCheck, (text) => text.includes('cut back to healthy tissue'), entry.appliedValue)
      if (!replaced.ok) {
        diffRows[diffRows.length - 1].classification = 'NOT_COMPARABLE'
        diffRows[diffRows.length - 1].safeForMigration = false
        diffRows[diffRows.length - 1].heldReason = 'Could not locate the exact production block to replace; no proposal made.'
      } else {
        after = replaced.value
      }
    }
    if (entry.id === 'aiptasia-whatToCheck') {
      const replaced = replaceBlock(doc.whatToCheck, (text) => text.includes('Use targeted removal'), entry.appliedValue)
      if (!replaced.ok) {
        diffRows[diffRows.length - 1].classification = 'NOT_COMPARABLE'
        diffRows[diffRows.length - 1].safeForMigration = false
        diffRows[diffRows.length - 1].heldReason = 'Could not locate the exact production block to replace; no proposal made.'
      } else {
        after = replaced.value
      }
    }
    if (diffRows[diffRows.length - 1].safeForMigration) {
      proposals.push({
        decisionId: entry.id,
        recordType: entry.recordType,
        recordSlug: entry.recordId,
        recordId: doc._id,
        rev: doc._rev,
        fieldPath: spec.path,
        before,
        after,
        sourceIds: entry.sourceIds,
        confidence: entry.confidence,
        rationale: entry.rationale,
        qualification: entry.appliedValue,
        requiresHumanApproval: true,
      })
    }
  }
}

// The three editorial holds, plus the unsafe tank-size diff.
for (const entry of applied.entries.filter((item) => !item.applied)) {
  heldRows.push({
    itemId: entry.id,
    recordType: entry.recordType,
    recordSlug: entry.recordId,
    fieldPath: entry.field,
    disposition: 'HOLD',
    reason: entry.heldReason || entry.rationale,
    notProposed: true,
  })
}
const unsafeTank = diffRows.find((row) => row.decisionId === 'oscar-tankSizeMinL')
if (unsafeTank && !unsafeTank.safeForMigration) {
  heldRows.push({
    itemId: 'oscar-tankSizeMinL',
    recordType: 'species',
    recordSlug: 'oscar',
    fieldPath: 'tankSizeMinL',
    disposition: 'PRODUCTION_DIFFERS_BUT_UNSAFE',
    reason: unsafeTank.heldReason,
    notProposed: true,
  })
}

// Other held claims from claim adjudication.
for (const record of proposed.records) {
  for (const claim of record.claims) {
    if (!['CONFLICT', 'INSUFFICIENT', 'SPECIALIST_REVIEW_REQUIRED', 'NOT_ASSESSABLE_FROM_SNAPSHOT'].includes(claim.disposition)) continue
    heldRows.push({
      itemId: `${record.recordId}:${claim.claimKey}`,
      recordType: record.recordType,
      recordSlug: record.recordId,
      fieldPath: claim.fieldPath,
      disposition: claim.disposition,
      reason: claim.rationale,
      notProposed: true,
    })
  }
}

// All relationship edges remain held/unresolved.
for (const edge of relationships.edges) {
  heldRows.push({
    itemId: `REL:${edge.sourceSlug}:${edge.fieldPath}:${edge.targetId}`,
    recordType: edge.sourceRecordType,
    recordSlug: edge.sourceSlug,
    fieldPath: edge.fieldPath,
    disposition: edge.resolved ? 'HOLD' : 'UNRESOLVED',
    reason: edge.resolved
      ? 'Legacy relationship edge; semantic validity not established. No edge change is proposed.'
      : `Target ${edge.targetId} is absent from the 473-record local snapshot; no replacement is guessed.`,
    notProposed: true,
  })
}

const migration = {
  spec: 'SPEC27',
  status: 'PROPOSAL_ONLY',
  productionWrites: false,
  generatedAt: new Date().toISOString(),
  sourceExportSha256: manifest.documentsSha256,
  readOnlyExport: 'reports/SPEC27_PRODUCTION_RECONCILIATION/production-readonly-export.json',
  proposals,
  count: proposals.length,
  note: 'Only PRODUCTION_DIFFERS fields assessed as safe are proposed. Held decisions and fields lacking schema support are excluded.',
}

const fieldHeader = ['decisionId', 'recordType', 'recordSlug', 'recordId', '_rev', 'fieldPath', 'productionValue', 'localAppliedValue', 'classification', 'safeForMigration', 'sourceIds', 'confidence', 'qualification', 'heldReason']
const fieldLines = [fieldHeader.map(csv).join(',')]
for (const row of diffRows) {
  fieldLines.push([
    row.decisionId, row.recordType, row.recordSlug, row.recordId, row.rev, row.fieldPath,
    short(row.productionValue), short(row.localAppliedValue), row.classification,
    String(row.safeForMigration), row.sourceIds.join(';'), row.confidence,
    row.qualification, row.heldReason,
  ].map(csv).join(','))
}

const heldHeader = ['itemId', 'recordType', 'recordSlug', 'fieldPath', 'disposition', 'reason', 'NOT_PROPOSED']
const heldLines = [heldHeader.map(csv).join(',')]
for (const row of heldRows) {
  heldLines.push([row.itemId, row.recordType, row.recordSlug, row.fieldPath, row.disposition, row.reason, 'NOT_PROPOSED'].map(csv).join(','))
}

fs.writeFileSync(path.join(OUT_DIR, 'field-diff.csv'), fieldLines.join('\n'), 'utf8')
fs.writeFileSync(path.join(OUT_DIR, 'migration-proposal.json'), JSON.stringify(migration, null, 2), 'utf8')
fs.writeFileSync(path.join(OUT_DIR, 'held-items.csv'), heldLines.join('\n'), 'utf8')

const counts = diffRows.reduce((acc, row) => { acc[row.classification] = (acc[row.classification] || 0) + 1; return acc }, {})
console.log(JSON.stringify({
  outputDir: OUT_DIR,
  expectedRecords: manifest.requestedCount,
  foundRecords: manifest.foundCount,
  repeatedReadStable: manifest.repeatedReadStable,
  diffRows: diffRows.length,
  classifications: counts,
  proposals: proposals.length,
  proposalIds: proposals.map((item) => item.decisionId),
  heldRows: heldRows.length,
}, null, 2))
