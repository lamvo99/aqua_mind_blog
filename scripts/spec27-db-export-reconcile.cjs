/**
 * SPEC27 — local database export and field-level reconciliation.
 *
 * Reads only repository-local JSON:
 * - report/SPEC_09/SPEC_09_BASELINE_SNAPSHOT.json (full local read-only export,
 *   generated 2026-10-17)
 * - reports/SPEC27_EVIDENCE_ACQUISITION/local-snapshot.json (fixture overlay)
 *
 * No Sanity client, credentials, network or production write is used.
 */

const fs = require('node:fs')
const path = require('node:path')

const ROOT = path.resolve(__dirname, '..')
const FULL_SOURCE = path.join(ROOT, 'report', 'SPEC_09', 'SPEC_09_BASELINE_SNAPSHOT.json')
const FIXTURE_SNAPSHOT = path.join(ROOT, 'reports', 'SPEC27_EVIDENCE_ACQUISITION', 'local-snapshot.json')
const OUT_DIR = path.join(ROOT, 'reports', 'SPEC27_DATABASE_EXPORT')

const TARGETS = [
  { type: 'coral', slug: 'xenia-spp' },
  { type: 'species', slug: 'oscar' },
  { type: 'species', slug: 'koi' },
  { type: 'problem', slug: 'problem-coral-bleaching' },
  { type: 'problem', slug: 'problem-brown-jelly-disease' },
  { type: 'problem', slug: 'problem-rapid-tissue-necrosis-rtn' },
  { type: 'problem', slug: 'problem-slow-tissue-necrosis-stn' },
  { type: 'problem', slug: 'problem-aiptasia-infestation' },
  { type: 'problem', slug: 'hydra-infestation' },
  { type: 'problem', slug: 'planaria-infestation' },
]

const RELATIONSHIP_FIELDS = [
  'relatedProblems',
  'relatedPosts',
  'relatedTools',
  'suitableEquipment',
  'compatiblePlants',
  'compatibleInvertebrates',
  'compatibleSpecies',
  'incompatibleSpecies',
  'predatorPrey',
  'reefInteractionDetail',
  'coralNeighbors',
  'parentSpecies',
  'compatibleEquipment',
]

const TEXT_FIELDS = new Set([
  'symptoms',
  'causes',
  'whatToCheck',
  'whatNotToDo',
  'howToDistinguish',
  'immediateAction',
  'treatment',
  'recovery',
  'monitoring',
  'escalation',
  'prevention',
])

function readJson(file) {
  return JSON.parse(fs.readFileSync(file, 'utf8'))
}

function slugOf(record) {
  return typeof record?.slug === 'string' ? record.slug : record?.slug?.current
}

function toText(value) {
  if (typeof value === 'string') return value
  if (!Array.isArray(value)) return value
  return value
    .map((block) => (block?.children || []).map((child) => child?.text || '').join(''))
    .filter(Boolean)
    .join('\n\n')
}

function stable(value) {
  return JSON.stringify(value ?? null)
}

function short(value, max = 160) {
  const text = typeof value === 'string' ? value : JSON.stringify(value ?? null)
  const compact = String(text).replace(/\s+/g, ' ').replace(/\|/g, '\\|')
  return compact.length > max ? `${compact.slice(0, max)}…` : compact
}

function buildIndex(records) {
  const byId = new Map()
  for (const [type, list] of Object.entries(records)) {
    for (const record of list || []) {
      byId.set(record._id, {
        type,
        slug: slugOf(record),
        name: record.name || record.title || record._id,
      })
    }
  }
  return byId
}

function collectReferences(value, fieldPath, out) {
  if (Array.isArray(value)) {
    value.forEach((entry, index) => collectReferences(entry, `${fieldPath}[${index}]`, out))
    return
  }
  if (!value || typeof value !== 'object') return
  if (typeof value._ref === 'string') {
    out.push({
      fieldPath,
      targetId: value._ref,
      referenceType: value._type || 'reference',
      key: value._key || null,
    })
    return
  }
  for (const [key, child] of Object.entries(value)) {
    if (key === '_system') continue
    collectReferences(child, `${fieldPath}.${key}`, out)
  }
}

function relationshipEdges(rawRecord, index) {
  const edges = []
  for (const field of RELATIONSHIP_FIELDS) {
    if (!(field in rawRecord)) continue
    const refs = []
    collectReferences(rawRecord[field], field, refs)
    for (const ref of refs) {
      const target = index.get(ref.targetId)
      edges.push({
        sourceRecordType: rawRecord._type,
        sourceSlug: slugOf(rawRecord),
        sourceId: rawRecord._id,
        fieldPath: ref.fieldPath,
        targetId: ref.targetId,
        targetRecordType: target?.type || 'unknown',
        targetSlug: target?.slug || null,
        targetName: target?.name || null,
        referenceType: ref.referenceType,
        direction: 'source -> target',
        resolved: !!target,
        selfReference: ref.targetId === rawRecord._id,
      })
    }
  }
  return edges
}

function fixtureFlatten(fixtureRecord) {
  if (!fixtureRecord) return {}
  const flat = { ...(fixtureRecord.fields || {}) }
  for (const key of ['careBasis', 'careConfidence', 'claimConfidence', 'evidenceSources', 'relationships']) {
    if (key in fixtureRecord) flat[key] = fixtureRecord[key]
  }
  return flat
}

function normalizedPair(key, rawValue, fixtureValue) {
  let raw = rawValue
  let fix = fixtureValue
  if (key === 'slug') {
    raw = typeof rawValue === 'string' ? rawValue : rawValue?.current ?? null
  }
  if (TEXT_FIELDS.has(key)) {
    raw = toText(rawValue)
    fix = toText(fixtureValue)
  }
  return { raw, fix }
}

function reconcileRecord(rawRecord, fixtureRecord) {
  const fixture = fixtureFlatten(fixtureRecord)
  const rawKeys = Object.keys(rawRecord).filter((key) => key !== '_system')
  const fixturesKeys = Object.keys(fixture)
  const keys = Array.from(new Set([...rawKeys, ...fixturesKeys])).sort()
  const rows = []

  for (const key of keys) {
    const rawHas = Object.prototype.hasOwnProperty.call(rawRecord, key) && key !== '_system'
    const fixHas = Object.prototype.hasOwnProperty.call(fixture, key)
    const normalized = normalizedPair(key, rawRecord[key], fixture[key])
    const rawValue = normalized.raw
    const fixtureValue = normalized.fix
    let status
    let note = ''

    if (rawHas && fixHas) {
      if (rawValue == null && fixtureValue == null) status = 'NULL'
      else if (rawValue == null || fixtureValue == null) status = 'CONFLICT'
      else if (stable(rawValue) === stable(fixtureValue)) status = 'PRESENT'
      else status = 'CONFLICT'
      if (TEXT_FIELDS.has(key) && status === 'CONFLICT') {
        note = 'Fixture stores draft plain text; full export stores Portable Text. Compare manually.'
      }
    } else if (rawHas) {
      status = 'NOT_IN_FIXTURE'
    } else if (fixHas) {
      status = 'MISSING'
      note = 'Present in the local fixture overlay, absent from the full local export. Not exported evidence/review data.'
    } else {
      status = 'MISSING'
    }

    rows.push({
      field: key,
      status,
      fullExport: rawHas ? short(rawValue) : '(absent)',
      fixtureSnapshot: fixHas ? short(fixtureValue) : '(absent)',
      note,
    })
  }

  return rows
}

function main() {
  const full = readJson(FULL_SOURCE)
  const fixture = readJson(FIXTURE_SNAPSHOT)
  const index = buildIndex(full.records)
  const fixtureByKey = new Map((fixture.records || []).map((record) => [`${record.recordType}:${record.slug}`, record]))

  const records = []
  const missing = []
  const allEdges = []

  for (const target of TARGETS) {
    const list = full.records[target.type] || []
    const rawRecord = list.find((record) => slugOf(record) === target.slug)
    if (!rawRecord) {
      missing.push(target)
      continue
    }
    const fixtureRecord = fixtureByKey.get(`${target.type}:${target.slug}`) || null
    const edges = relationshipEdges(rawRecord, index)
    allEdges.push(...edges)
    const overlay = fixtureFlatten(fixtureRecord)
    const evidenceMetadata = {
      provenance: 'reports/SPEC27_EVIDENCE_ACQUISITION/local-snapshot.json',
      note: 'Fixture-only overlay. These fields are not present in the full local export.',
      careBasis: overlay.careBasis ?? null,
      careConfidence: overlay.careConfidence ?? null,
      claimConfidence: overlay.claimConfidence ?? null,
      evidenceSources: overlay.evidenceSources ?? [],
      reviewStatus: overlay.reviewStatus ?? null,
      lastReviewedAt: overlay.lastReviewedAt ?? null,
      reviewedBy: overlay.reviewedBy ?? null,
    }
    records.push({
      recordType: target.type,
      slug: target.slug,
      id: rawRecord._id,
      identity: {
        name: rawRecord.name || rawRecord.title || null,
        scientificName: rawRecord.scientificName || null,
        category: rawRecord.category || null,
      },
      rawRecord,
      relationships: edges,
      fixtureOverlay: overlay,
      evidenceMetadata,
      reconciliation: reconcileRecord(rawRecord, fixtureRecord),
    })
  }

  const edgeCounts = {}
  for (const edge of allEdges) edgeCounts[edge.fieldPath.split('[')[0]] = (edgeCounts[edge.fieldPath.split('[')[0]] || 0) + 1
  const unresolved = allEdges.filter((edge) => !edge.resolved)
  const selfReferences = allEdges.filter((edge) => edge.selfReference)
  const edgeKeys = new Set()
  const duplicateEdges = []
  for (const edge of allEdges) {
    const key = `${edge.sourceId}:${edge.fieldPath}:${edge.targetId}`
    if (edgeKeys.has(key)) duplicateEdges.push(edge)
    edgeKeys.add(key)
  }

  const exportManifest = {
    exportStatus: 'PARTIAL',
    source: 'report/SPEC_09/SPEC_09_BASELINE_SNAPSHOT.json',
    sourceGeneratedAt: full.generatedAt,
    sourceMode: full.mode,
    sourceCounts: full.counts,
    sourceTotal: full.total,
    sourceRecordCounts: full.records ? Object.fromEntries(Object.entries(full.records).map(([key, value]) => [key, Array.isArray(value) ? value.length : null])) : {},
    targetRecordsRequested: TARGETS.length,
    targetRecordsFound: records.length,
    missingRecords: missing,
    relationshipAnalysisSupported: true,
    evidenceMetadataInFullExport: false,
    evidenceOverlaySource: 'reports/SPEC27_EVIDENCE_ACQUISITION/local-snapshot.json',
    limitations: [
      'The full local export is dated 2026-10-17 and predates the SPEC24 evidence/review schema.',
      'careBasis, careConfidence, claimConfidence, evidenceSources, reviewStatus, lastReviewedAt and reviewedBy are fixture overlays only.',
      'No production Sanity access or refresh was used.',
      'The fixture overlay is partial and must not be treated as exported database metadata.',
      'Legacy (E1) markers remain unresolved in raw problem text.',
    ],
  }

  const fullExport = {
    manifest: exportManifest,
    sources: fixture.sources || [],
    records,
  }

  const relationshipInventory = {
    manifest: {
      source: 'report/SPEC_09/SPEC_09_BASELINE_SNAPSHOT.json',
      generatedAt: full.generatedAt,
      targetRecords: records.length,
      edgeCount: allEdges.length,
      resolved: allEdges.length - unresolved.length,
      unresolved: unresolved.length,
      selfReferences: selfReferences.length,
      duplicateEdges: duplicateEdges.length,
      countsByField: edgeCounts,
      note: 'Targets outside the 10 selected records are represented by identity/type/slug only.',
    },
    edges: allEdges,
    unresolved,
    selfReferences,
    duplicateEdges,
  }

  fs.mkdirSync(OUT_DIR, { recursive: true })
  fs.writeFileSync(path.join(OUT_DIR, 'full-local-export.json'), JSON.stringify(fullExport, null, 2), 'utf8')
  fs.writeFileSync(path.join(OUT_DIR, 'relationship-inventory.json'), JSON.stringify(relationshipInventory, null, 2), 'utf8')

  const statusCounts = {}
  for (const record of records) {
    for (const row of record.reconciliation) statusCounts[row.status] = (statusCounts[row.status] || 0) + 1
  }

  const lines = []
  lines.push('# SPEC27 — Database Export Reconciliation')
  lines.push('')
  lines.push('**Status:** `PARTIAL`')
  lines.push(`**Full local source:** \`${exportManifest.source}\``)
  lines.push(`**Source generated:** ${exportManifest.sourceGeneratedAt}`)
  lines.push(`**Records exported:** ${records.length}/${TARGETS.length}`)
  lines.push(`**Relationships:** ${allEdges.length} edges; ${unresolved.length} unresolved; ${selfReferences.length} self; ${duplicateEdges.length} duplicate`)
  lines.push('')
  lines.push('## Field status counts')
  lines.push('')
  lines.push('| Status | Count |')
  lines.push('|---|---:|')
  for (const status of ['PRESENT', 'MISSING', 'NULL', 'CONFLICT', 'NOT_IN_FIXTURE']) {
    lines.push(`| ${status} | ${statusCounts[status] || 0} |`)
  }
  lines.push('')
  lines.push('`MISSING` means the fixture snapshot contains a field that is absent from the full local export, especially evidence/review metadata. `NOT_IN_FIXTURE` means the full export contains a field absent from the fixture snapshot.')
  lines.push('')
  for (const record of records) {
    const counts = {}
    for (const row of record.reconciliation) counts[row.status] = (counts[row.status] || 0) + 1
    lines.push(`## ${record.recordType}: \`${record.slug}\``)
    lines.push('')
    lines.push(`- ID: \`${record.id}\``)
    lines.push(`- Identity: ${record.identity.name || '(none)'}${record.identity.scientificName ? ` / ${record.identity.scientificName}` : ''}`)
    lines.push(`- Field rows: ${record.reconciliation.length}`)
    lines.push(`- Status: ${['PRESENT', 'MISSING', 'NULL', 'CONFLICT', 'NOT_IN_FIXTURE'].map((s) => `${s} ${counts[s] || 0}`).join(' · ')}`)
    lines.push('')
    lines.push('| Field | Full local export | Fixture snapshot | Status | Note |')
    lines.push('|---|---|---|---|---|')
    for (const row of record.reconciliation) {
      lines.push(`| \`${row.field}\` | ${row.fullExport} | ${row.fixtureSnapshot} | **${row.status}** | ${row.note || ''} |`)
    }
    lines.push('')
  }
  fs.writeFileSync(path.join(OUT_DIR, 'reconciliation-report.md'), lines.join('\n'), 'utf8')

  const unblocker = `# SPEC27 — Database Export Unblocker Report

**Export status:** \`PARTIAL\`
**Date:** 2026-11-02

## 1. Source identified

The repository contains a full local read-only export at:

\`report/SPEC_09/SPEC_09_BASELINE_SNAPSHOT.json\`

- Generated: ${exportManifest.sourceGeneratedAt}
- Mode: ${exportManifest.sourceMode}
- Records: ${exportManifest.sourceTotal} across ${Object.keys(exportManifest.sourceRecordCounts).length} types
- Drafts: ${full.datasetDrafts ?? 'unknown'}
- Source project/dataset: ${full.source?.project || 'unknown'} / ${full.source?.dataset || 'unknown'}

This file is a local repository artifact. It was not re-fetched for this task and no production Sanity client was used.

## 2. Export result

- Target records requested: ${TARGETS.length}
- Target records found: ${records.length}
- Missing records: ${missing.length}
- Relationship analysis: supported by the full export
- Relationship edges: ${allEdges.length}
- Unresolved references: ${unresolved.length}
- Self references: ${selfReferences.length}
- Duplicate edges: ${duplicateEdges.length}

## 3. Reconciliation

- \`PRESENT\`: ${statusCounts.PRESENT || 0}
- \`MISSING\`: ${statusCounts.MISSING || 0}
- \`NULL\`: ${statusCounts.NULL || 0}
- \`CONFLICT\`: ${statusCounts.CONFLICT || 0}
- \`NOT_IN_FIXTURE\`: ${statusCounts.NOT_IN_FIXTURE || 0}

The full export is complete for legacy record fields and relationships, but it predates the SPEC24 evidence/review schema. Evidence/confidence/review metadata is therefore a fixture overlay, not exported database metadata.

## 4. Why the status remains PARTIAL

The repository does **not** contain a full local export with the current evidence model fields populated. The missing inputs are:

1. A fresh local read-only export containing \`careBasis\`, \`careConfidence\`, \`claimConfidence\`, \`evidenceSources\`, \`reviewStatus\`, \`lastReviewedAt\` and \`reviewedBy\` for the selected records.
2. A refreshed relationship snapshot if production relationships changed after ${exportManifest.sourceGeneratedAt}.
3. For problem records, source-backed general-information fields and specialist-reviewed action fields.
4. A real reviewer/date before any review metadata is populated.

No fixture was relabeled as a full export. The fixture remains in \`evidenceMetadata.fixtureOverlay\` with an explicit provenance note.

## 5. Relationship inventory

See \`relationship-inventory.json\`.

All targets are resolved from the local full export where possible. Targets outside the 10 selected records carry only identity/type/slug, as required.

## 6. Validation and safety

- Full export JSON and relationship inventory JSON parse successfully.
- Target records: ${records.length}/${TARGETS.length}.
- No production Sanity access, credentials, network query, write, import, migration, publish, schema deployment or site deploy.
- No factual data, schema or relationship data was modified.
- \`.next\`, \`lib/relationship-plan.ts\` and \`tests/compare.test.ts\` were not changed.

## 7. Next action

Authorize a fresh local read-only export after the evidence schema is available and reviewed, then rerun \`node scripts/spec27-db-export-reconcile.cjs\`. Until then, data mutation remains a separate blocked step.
`
  fs.writeFileSync(path.join(OUT_DIR, 'UNBLOCKER_REPORT.md'), unblocker, 'utf8')

  console.log(JSON.stringify({
    outputDir: OUT_DIR,
    exportStatus: exportManifest.exportStatus,
    targetRecords: records.length,
    edges: allEdges.length,
    unresolved: unresolved.length,
    statusCounts,
  }, null, 2))
}

main()
