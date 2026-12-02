/**
 * SPEC 27 — build a sanitized local snapshot from the repository fixture.
 *
 * This reads only `lib/pilots/spec24-fixtures.ts`. It never connects to Sanity
 * or reads credentials. The output is intentionally marked PARTIAL because the
 * fixture does not contain full database records or relationship arrays.
 */

const fs = require('node:fs')
const os = require('node:os')
const path = require('node:path')
const { spawnSync } = require('node:child_process')

const ROOT = path.resolve(__dirname, '..')
const SOURCE = path.join(ROOT, 'lib', 'pilots', 'spec24-fixtures.ts')
const OUT_DIR = path.join(ROOT, 'reports', 'SPEC27_EVIDENCE_ACQUISITION')
const OUT_FILE = path.join(OUT_DIR, 'local-snapshot.json')

function compile(outDir) {
  const tsc = require.resolve('typescript/bin/tsc')
  const result = spawnSync(
    process.execPath,
    [
      tsc,
      SOURCE,
      '--outDir',
      outDir,
      '--module',
      'commonjs',
      '--target',
      'ES2020',
      '--moduleResolution',
      'node',
      '--esModuleInterop',
      '--skipLibCheck',
      '--strict',
    ],
    { encoding: 'utf8', maxBuffer: 20 * 1024 * 1024 }
  )
  if (result.status !== 0) {
    throw new Error([result.stdout, result.stderr].filter(Boolean).join('\n'))
  }
}

function text(value) {
  if (typeof value === 'string') return value
  if (!Array.isArray(value)) return null
  return value
    .map((block) => (block.children || []).map((child) => child.text || '').join(''))
    .filter(Boolean)
    .join('\n\n')
}

function sourceSubset(ids) {
  return ids
    .map((id) => (globalSources || []).find((source) => source.sourceId === id))
    .filter(Boolean)
}

let globalSources = []

function main() {
  const outDir = fs.mkdtempSync(path.join(os.tmpdir(), 'spec27-snapshot-'))
  try {
    compile(outDir)
    const { SPEC24_SOURCES, XENIA_PILOT, DIFFICULTY_PILOTS, TRIAGE_PILOTS } = require(
      path.join(outDir, 'pilots', 'spec24-fixtures.js')
    )
    globalSources = SPEC24_SOURCES

    const records = []

    records.push({
      recordType: 'coral',
      id: XENIA_PILOT.slug,
      slug: XENIA_PILOT.slug,
      name: XENIA_PILOT.name,
      scientificName: XENIA_PILOT.scientificName,
      fields: {
        tempMinC: XENIA_PILOT.tempMinC,
        tempMaxC: XENIA_PILOT.tempMaxC,
        phMin: XENIA_PILOT.phMin,
        phMax: XENIA_PILOT.phMax,
        dkhMin: XENIA_PILOT.dkhMin,
        dkhMax: XENIA_PILOT.dkhMax,
        caMin: XENIA_PILOT.caMin,
        caMax: XENIA_PILOT.caMax,
        mgMin: XENIA_PILOT.mgMin,
        mgMax: XENIA_PILOT.mgMax,
        salinityMin: XENIA_PILOT.salinityMin,
        salinityMax: XENIA_PILOT.salinityMax,
        no3Min: XENIA_PILOT.no3Min,
        no3Max: XENIA_PILOT.no3Max,
        po4Min: XENIA_PILOT.po4Min,
        po4Max: XENIA_PILOT.po4Max,
        parMin: XENIA_PILOT.parMin,
        parMax: XENIA_PILOT.parMax,
        flow: XENIA_PILOT.flow,
        reefCompatibility: XENIA_PILOT.reefCompatibility,
        reefSafetyMeaning: XENIA_PILOT.reefSafetyMeaning,
        growthRisk: XENIA_PILOT.growthRisk,
        growthRiskNote: XENIA_PILOT.growthRiskNote,
        difficulty: XENIA_PILOT.difficulty,
        difficultyContext: XENIA_PILOT.difficultyContext,
        difficultyConfidence: XENIA_PILOT.difficultyConfidence,
        notRecommendedFor: XENIA_PILOT.notRecommendedFor,
        suitabilityConditions: XENIA_PILOT.suitabilityConditions,
        reviewStatus: XENIA_PILOT.reviewStatus,
        lastReviewedAt: XENIA_PILOT.lastReviewedAt ?? null,
        reviewedBy: null,
      },
      careBasis: XENIA_PILOT.careBasis,
      careConfidence: XENIA_PILOT.careConfidence,
      evidenceSources: sourceSubset(['S1', 'S2', 'S3', 'S4', 'S5', 'S6']),
      relationships: null,
      inventory: {
        present: ['temperature', 'pH', 'alkalinity', 'calcium', 'magnesium', 'flow', 'reefCompatibility', 'growthRisk', 'difficulty', 'careBasis', 'careConfidence', 'evidenceSources', 'reviewStatus'],
        missingFromLocalFixture: ['parMin/parMax', 'salinityMin/salinityMax as numeric fields', 'no3Min/no3Max', 'po4Min/po4Max', 'relatedPosts', 'relatedProblems', 'coralNeighbors'],
      },
    })

    for (const item of DIFFICULTY_PILOTS.filter((entry) => entry.slug === 'oscar' || entry.slug === 'koi')) {
      records.push({
        recordType: 'species',
        id: item.slug,
        slug: item.slug,
        name: item.name,
        fields: {
          difficulty: item.storedDifficulty,
          difficultyContext: item.context,
          difficultyConfidence: item.confidence,
          notRecommendedFor: item.notRecommendedFor,
          reviewStatus: 'IN_REVIEW',
          lastReviewedAt: null,
          reviewedBy: null,
        },
        evidenceSources: sourceSubset(item.sourceIds),
        relationships: null,
        inventory: {
          present: ['difficulty', 'difficultyContext', 'difficultyConfidence', 'notRecommendedFor', 'evidenceSources'],
          missingFromLocalFixture: ['sizeCm', 'tankSizeMinL', 'tempMinC/tempMaxC', 'phMin/phMax', 'ghMin/ghMax', 'diet', 'temperament', 'waterType', 'relatedPosts', 'relatedProblems', 'suitableEquipment'],
        },
      })
    }

    for (const record of TRIAGE_PILOTS) {
      records.push({
        recordType: 'problem',
        id: record.slug,
        slug: record.slug,
        title: record.title,
        category: record.category,
        tags: record.tags || [],
        affectedTypes: record.affectedTypes || [],
        fields: {
          severity: record.severity ?? null,
          timeSensitivity: record.timeSensitivity ?? null,
          whenToSeekHelp: record.whenToSeekHelp ?? null,
          symptoms: text(record.symptoms),
          causes: text(record.causes),
          whatToCheck: text(record.whatToCheck),
          whatNotToDo: text(record.whatNotToDo),
          howToDistinguish: text(record.howToDistinguish),
          immediateAction: text(record.immediateAction),
          treatment: text(record.treatment),
          recovery: text(record.recovery),
          monitoring: text(record.monitoring),
          escalation: text(record.escalation),
          prevention: text(record.prevention),
          reviewStatus: record.reviewStatus,
          lastReviewedAt: record.lastReviewedAt ?? null,
          reviewedBy: null,
          notYetVerifiedSections: record.notYetVerifiedSections || [],
          coverageNotes: record.coverageNotes || {},
        },
        claimConfidence: record.claimConfidence || [],
        evidenceSources: record.evidenceSources || [],
        relationships: null,
        inventory: {
          present: ['symptoms', 'causes', 'whatToCheck', 'whatNotToDo', 'reviewStatus', 'claimConfidence'],
          missingFromLocalFixture: ['source-backed immediateAction for most records', 'treatment', 'recovery', 'monitoring', 'escalation', 'prevention', 'related entity references'],
        },
      })
    }

    const snapshot = {
      manifest: {
        snapshotStatus: 'PARTIAL',
        source: 'lib/pilots/spec24-fixtures.ts',
        sourceType: 'LOCAL_REPOSITORY_FIXTURE',
        exportedAt: '2026-11-02',
        timezone: 'not recorded by local fixture',
        recordCountRequested: 10,
        recordCountFound: records.length,
        missing: [],
        schemaTypes: ['coral', 'species', 'problem', 'evidenceSource'],
        relationshipAnalysisSupported: false,
        limitations: [
          'No production Sanity access was used or authorized.',
          'The local fixture contains high-risk pilot fields, not full database records.',
          'PAR and numeric salinity/nitrate/phosphate fields are intentionally null in the Xenia fixture.',
          'Species care fields beyond difficulty context are absent from the local fixture.',
          'Problem treatment, recovery, monitoring, escalation and prevention fields are intentionally absent.',
          'Relationship arrays are not present in the local fixture.',
        ],
      },
      sources: SPEC24_SOURCES,
      records,
    }

    fs.mkdirSync(OUT_DIR, { recursive: true })
    fs.writeFileSync(OUT_FILE, JSON.stringify(snapshot, null, 2), 'utf8')
    console.log(
      JSON.stringify(
        {
          output: OUT_FILE,
          snapshotStatus: snapshot.manifest.snapshotStatus,
          recordCountRequested: snapshot.manifest.recordCountRequested,
          recordCountFound: snapshot.manifest.recordCountFound,
          relationshipAnalysisSupported: snapshot.manifest.relationshipAnalysisSupported,
        },
        null,
        2
      )
    )
  } finally {
    fs.rmSync(outDir, { recursive: true, force: true })
  }
}

main()
