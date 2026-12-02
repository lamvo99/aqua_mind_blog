#!/usr/bin/env node
/**
 * Generate the Phase 3 Problem editorial triage package from local data.
 * Read-only: reads tmp/problems-full.json and writes report/problem-editorial-triage/.
 */
import fs from 'node:fs'
import path from 'node:path'
import { accessDate, records, sources } from './editorial-data.mjs'

const ROOT = process.cwd()
const OUT = path.join(ROOT, 'report', 'problem-editorial-triage')
const DOSSIERS = path.join(OUT, 'dossiers')
const INPUT = path.join(ROOT, 'tmp', 'problems-full.json')
const reviewedAction = 'Record what is observed and tested; do not start medication or chemical dosing without a diagnosis and product-specific guidance.'

const problems = JSON.parse(fs.readFileSync(INPUT, 'utf8'))
const sourceById = new Map(sources.map((source) => [source.id, source]))
const recordSlugs = Object.keys(records).sort()

if (problems.length !== 43) throw new Error(`Expected 43 published Problem records, got ${problems.length}`)
if (new Set(problems.map((problem) => problem._id)).size !== 43) throw new Error('Duplicate Problem document IDs')
if (recordSlugs.length !== 43) throw new Error(`Expected 43 editorial records, got ${recordSlugs.length}`)
for (const problem of problems) {
  if (!records[problem.slug]) throw new Error(`Missing editorial data for ${problem.slug}`)
  for (const sourceId of records[problem.slug].sourceIds || []) {
    if (!sourceById.has(sourceId)) throw new Error(`${problem.slug} references unknown source ${sourceId}`)
  }
  for (const [sourceId] of records[problem.slug].claims || []) {
    if (!sourceById.has(sourceId)) throw new Error(`${problem.slug} claim references unknown source ${sourceId}`)
  }
}
for (const slug of recordSlugs) {
  if (!problems.some((problem) => problem.slug === slug)) throw new Error(`Editorial record ${slug} has no published Problem`)
}

function value(value) {
  return value === null || value === undefined ? '' : value
}

function list(value) {
  return Array.isArray(value) ? value.join(';') : ''
}

function csvEscape(value) {
  const text = String(value ?? '')
  return /[",\r\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text
}

function writeCsv(file, rows, columns) {
  const lines = [columns.join(',')]
  for (const row of rows) lines.push(columns.map((column) => csvEscape(row[column])).join(','))
  fs.writeFileSync(file, `\ufeff${lines.join('\n')}\n`, 'utf8')
}

function sectionKeys(problem) {
  return Object.entries(problem.sections || {}).filter(([, text]) => text && text.trim()).map(([key]) => key)
}

function existingContent(problem) {
  const sections = sectionKeys(problem)
  const refs = [
    (problem.relatedPosts || []).length ? `${problem.relatedPosts.length} related post(s)` : '',
    (problem.relatedTools || []).length ? `${problem.relatedTools.length} related tool(s)` : '',
  ].filter(Boolean)
  const keyText = ['symptoms', 'causes', 'whatToCheck', 'whatNotToDo']
    .map((key) => (problem.sections?.[key] ? `${key}: ${problem.sections[key].replace(/\s+/g, ' ').slice(0, 240)}` : ''))
    .filter(Boolean)
    .join(' | ')
  return [
    problem.excerpt || '',
    keyText,
    sections.length ? `Populated sections: ${sections.join(', ')}.` : 'No structured body sections populated.',
    refs.length ? `References: ${refs.join('; ')}.` : 'No references.',
  ].filter(Boolean).join(' ')
}

function publishedAtStatus(problem) {
  return problem.publishedAt
    ? `present: ${problem.publishedAt}`
    : 'missing: published document has no publishedAt value'
}

const rows = problems
  .slice()
  .sort((a, b) => a.slug.localeCompare(b.slug))
  .map((problem) => {
    const data = records[problem.slug]
    const claims = (data.claims || []).map(([sourceId, claim, support]) => ({
      sourceId,
      source: sourceById.get(sourceId),
      claim,
      support,
    }))
    return {
      documentId: problem._id,
      slug: problem.slug,
      title: problem.title,
      currentCategory: problem.category,
      publishedAtStatus: publishedAtStatus(problem),
      existingRelevantContent: existingContent(problem),
      candidateSeverity: value(data.severity),
      candidateTimeSensitivity: value(data.timeSensitivity),
      candidateAffectedTypes: list(data.affectedTypes),
      candidateTags: list(data.tags),
      candidateImmediateAction: value(data.immediateAction),
      candidateTreatment: value(data.treatment),
      candidatePrevention: value(data.prevention),
      candidateEscalation: value(data.escalation),
      evidenceSources: list(data.sourceIds),
      confidence: data.confidence,
      reviewStatus: data.reviewStatus,
      rationale: data.rationale,
      missingContext: data.missingContext,
      editorialQuestions: data.editorialQuestions,
      claims,
      sourceIds: data.sourceIds || [],
      sections: problem.sections,
      sectionsPresent: sectionKeys(problem),
      excerpt: problem.excerpt || '',
      publishedAt: problem.publishedAt || null,
      waterType: problem.waterType || null,
      relatedPosts: (problem.relatedPosts || []).map((post) => ({ title: post.title, slug: post.slug?.current || null })),
      relatedTools: (problem.relatedTools || []).map((tool) => ({ name: tool.name, slug: tool.slug?.current || null })),
    }
  })

fs.mkdirSync(DOSSIERS, { recursive: true })

const columns = [
  'documentId', 'slug', 'title', 'currentCategory', 'publishedAtStatus', 'existingRelevantContent',
  'candidateSeverity', 'candidateTimeSensitivity', 'candidateAffectedTypes', 'candidateTags',
  'candidateImmediateAction', 'candidateTreatment', 'candidatePrevention', 'candidateEscalation',
  'evidenceSources', 'confidence', 'reviewStatus', 'rationale', 'missingContext', 'editorialQuestions',
]
writeCsv(path.join(OUT, 'problem-editorial-triage.csv'), rows, columns)
fs.writeFileSync(
  path.join(OUT, 'problem-editorial-triage.json'),
  `${JSON.stringify({ accessDate, readOnly: true, recordCount: rows.length, rows }, null, 2)}\n`,
  'utf8'
)

const sourceRegister = sources
  .map((source) => ({
    sourceId: source.id,
    title: source.title,
    publisher: source.publisher,
    url: source.url,
    date: source.date,
    accessDate,
    sourceType: source.sourceType,
    claimsSupported: source.claims,
    recordsReferencingSource: rows
      .filter((row) => (row.sourceIds || []).includes(source.id))
      .map((row) => row.slug)
      .sort(),
  }))
  .sort((a, b) => a.sourceId.localeCompare(b.sourceId))
writeCsv(path.join(OUT, 'source-register.csv'), sourceRegister, [
  'sourceId', 'title', 'publisher', 'url', 'date', 'accessDate', 'sourceType', 'claimsSupported', 'recordsReferencingSource',
])
fs.writeFileSync(
  path.join(OUT, 'source-register.json'),
  `${JSON.stringify({ accessDate, readOnly: true, sources: sourceRegister }, null, 2)}\n`,
  'utf8'
)

function confidenceLabel(value) {
  return value ? value : 'insufficient'
}

for (const row of rows) {
  const lines = []
  lines.push(`# Problem Editorial Triage - ${row.title}`)
  lines.push('')
  lines.push(`- Document ID: \`${row.documentId}\``)
  lines.push(`- Slug: \`${row.slug}\``)
  lines.push(`- Current category: \`${row.currentCategory}\``)
  lines.push(`- PublishedAt: ${row.publishedAtStatus}`)
  lines.push(`- Review status: **${row.reviewStatus}**`)
  lines.push(`- Confidence: **${confidenceLabel(row.confidence)}**`)
  lines.push('')
  lines.push('## 1. Current record summary')
  lines.push('')
  lines.push(row.excerpt || '_No excerpt._')
  lines.push('')
  for (const [key, textValue] of Object.entries(row.sections || {})) {
    if (!textValue || !textValue.trim()) continue
    lines.push(`### ${key}`)
    lines.push('')
    lines.push(textValue)
    lines.push('')
  }
  if (row.relatedPosts.length) {
    lines.push('### Related posts')
    lines.push('')
    for (const post of row.relatedPosts) lines.push(`- ${post.title}${post.slug ? ` (\`${post.slug}\`)` : ''}`)
    lines.push('')
  }
  if (row.relatedTools.length) {
    lines.push('### Related tools')
    lines.push('')
    for (const tool of row.relatedTools) lines.push(`- ${tool.name}${tool.slug ? ` (\`${tool.slug}\`)` : ''}`)
    lines.push('')
  }
  lines.push('## 2. What can be stated from the existing record')
  lines.push('')
  lines.push(`Populated sections: ${row.sectionsPresent.length ? row.sectionsPresent.join(', ') : 'none'}.`)
  lines.push('')
  lines.push('The existing record is the only evidence for its descriptive content. It does not establish a confirmed diagnosis or source-backed urgency by itself.')
  lines.push('')
  lines.push('## 3. Candidate triage values')
  lines.push('')
  lines.push('| Field | Candidate |')
  lines.push('|---|---|')
  lines.push(`| Severity | ${row.candidateSeverity || '(blank)'} |`)
  lines.push(`| Time sensitivity | ${row.candidateTimeSensitivity || '(blank)'} |`)
  lines.push(`| Affected types | ${row.candidateAffectedTypes || '(blank)'} |`)
  lines.push(`| Tags | ${row.candidateTags || '(blank)'} |`)
  lines.push(`| Immediate action | ${row.candidateImmediateAction || '(blank)'} |`)
  lines.push(`| Treatment | ${row.candidateTreatment || '(blank)'} |`)
  lines.push(`| Prevention | ${row.candidatePrevention || '(blank)'} |`)
  lines.push(`| Escalation | ${row.candidateEscalation || '(blank)'} |`)
  lines.push('')
  lines.push('These are review candidates only. They are not Sanity values and must not be published without editorial approval.')
  lines.push('')
  lines.push('## 4. Evidence table')
  lines.push('')
  if (row.claims.length === 0) {
    lines.push('No external source was retained for this record. It is marked insufficient evidence for candidate triage values.')
  } else {
    lines.push('| Source | Publisher | URL | Claim supported | Support type |')
    lines.push('|---|---|---|---|---|')
    for (const claim of row.claims) {
      lines.push(`| ${claim.sourceId}: ${claim.source.title} | ${claim.source.publisher} | ${claim.source.url} | ${claim.claim} | ${claim.support} |`)
    }
  }
  lines.push('')
  lines.push('## 5. Safety limitations and applicability')
  lines.push('')
  lines.push(reviewedAction)
  lines.push('')
  lines.push(`Missing context: ${row.missingContext}`)
  lines.push('')
  lines.push('This package does not provide medication doses, chemical concentrations, or a diagnosis. Freshwater, marine, reef, pond, and species-specific applicability must be checked before publication.')
  lines.push('')
  lines.push('## 6. Conflicts and uncertainty')
  lines.push('')
  lines.push(row.rationale)
  lines.push('')
  lines.push('## 7. Questions requiring editor input')
  lines.push('')
  lines.push(row.editorialQuestions)
  lines.push('')
  lines.push('## 8. Final review status')
  lines.push('')
  lines.push(`**${row.reviewStatus}** - ${row.rationale}`)
  lines.push('')
  lines.push(`Access date for sources: ${accessDate}.`)
  lines.push('')
  fs.writeFileSync(path.join(DOSSIERS, `${row.slug}.md`), `${lines.join('\n')}\n`, 'utf8')
}

const statusCounts = {}
const confidenceCounts = {}
for (const row of rows) {
  statusCounts[row.reviewStatus] = (statusCounts[row.reviewStatus] || 0) + 1
  const confidence = confidenceLabel(row.confidence)
  confidenceCounts[confidence] = (confidenceCounts[confidence] || 0) + 1
}
const categoryCounts = {}
for (const row of rows) categoryCounts[row.currentCategory] = (categoryCounts[row.currentCategory] || 0) + 1
const highRisk = rows.filter((row) => ['HIGH', 'CRITICAL'].includes(row.candidateSeverity) || row.candidateTimeSensitivity === 'ACT_NOW')
const candidateCoverage = {
  severity: rows.filter((row) => row.candidateSeverity).length,
  timeSensitivity: rows.filter((row) => row.candidateTimeSensitivity).length,
  affectedTypes: rows.filter((row) => row.candidateAffectedTypes).length,
  tags: rows.filter((row) => row.candidateTags).length,
  immediateAction: rows.filter((row) => row.candidateImmediateAction).length,
  treatment: rows.filter((row) => row.candidateTreatment).length,
  prevention: rows.filter((row) => row.candidatePrevention).length,
  escalation: rows.filter((row) => row.candidateEscalation).length,
}

const summary = []
summary.push('# AQUAMIND Problem Editorial Triage - Summary')
summary.push('')
summary.push('Read-only editorial research package for the 43 published Problem records. No Sanity write or content change was made.')
summary.push('')
summary.push('## 43-record reconciliation')
summary.push('')
summary.push(`- Published Problem records reviewed: **${rows.length}**`)
summary.push(`- Unique document IDs: **${new Set(rows.map((row) => row.documentId)).size}**; unique slugs: **${new Set(rows.map((row) => row.slug)).size}**`)
summary.push('- Missing or extra records relative to the Phase 3 queue: **0**')
summary.push('- PublishedAt: 32 present, 11 missing (all are published documents with no `publishedAt` value, not drafts)')
summary.push('')
summary.push('## Review status')
summary.push('')
summary.push('| Status | Count |')
summary.push('|---|---:|')
for (const [status, count] of Object.entries(statusCounts).sort()) summary.push(`| ${status} | ${count} |`)
summary.push('')
summary.push('## Candidate field coverage')
summary.push('')
summary.push('| Field | Records with a candidate |')
summary.push('|---|---:|')
for (const [field, count] of Object.entries(candidateCoverage)) summary.push(`| ${field} | ${count}/43 |`)
summary.push('')
summary.push('## Confidence distribution')
summary.push('')
summary.push('| Confidence | Count |')
summary.push('|---|---:|')
for (const [confidence, count] of Object.entries(confidenceCounts).sort()) summary.push(`| ${confidence} | ${count} |`)
summary.push('')
summary.push('## Categories and taxonomy observations')
summary.push('')
summary.push('| Category as stored | Count |')
summary.push('|---|---:|')
for (const [category, count] of Object.entries(categoryCounts).sort()) summary.push(`| ${category} | ${count} |`)
summary.push('')
summary.push('No category value was normalized. Observations for editorial follow-up:')
summary.push('')
summary.push('- `water` (8) and `plants` (2) are legacy values; the existing UI maps them to `water_quality` and `plant`.')
summary.push('- Five coral conditions (Aiptasia, Brown Jelly, Coral Bleaching, RTN, STN) are stored under `algae`; this is a taxonomy issue, not a reason to rewrite values here.')
summary.push('- Hydra and Planaria are stored under `algae`; both are animal hitchhikers/pests, another taxonomy mismatch.')
summary.push('- Two Ich pages exist: `ich-white-spot-disease` and `white-spot-disease`. They require a canonical/redirect decision before duplicate triage values are approved.')
summary.push('')
summary.push('## Schema and representation notes')
summary.push('')
summary.push('- `severity` accepts `LOW`, `MEDIUM`, `HIGH`, `CRITICAL`; `timeSensitivity` accepts `MONITOR`, `ACT_SOON`, `ACT_NOW`.')
summary.push('- `affectedTypes` is an array limited to `fish`, `plant`, `coral`, `invertebrate`, `equipment`; `tags` is a free string array.')
summary.push('- `immediateAction`, `treatment`, `prevention`, and `escalation` are Portable Text arrays in Sanity. This package stores review text only; conversion to blocks is a separate approved write step.')
summary.push('- `evidenceSources` is an array of references to `evidenceSource` documents. None exist for these records, so the local source IDs in this package are not valid Sanity references and were not written anywhere.')
summary.push('')
summary.push('## Common evidence gaps')
summary.push('')
summary.push('- 0/43 records have `evidenceSources`, `claimConfidence`, `reviewStatus`, or `lastReviewedAt`. External sources in this package are not Sanity `evidenceSource` references.')
summary.push('- Drug/chemical treatment is withheld in most records because dose, product, species, system and legality are not established.')
summary.push('- Coral RTN/STN/Brown Jelly and several algae/pest topics lack authoritative aquarium-specific sources; they remain insufficient evidence rather than guessed.')
summary.push('- `insufficient_evidence` means at least one key triage decision lacks a specific source. Record-derived affected types/tags/context may remain, but severity/time are only retained where a cautious general source supports them, and treatment is blank unless supported.')
summary.push('- The 11 records without `publishedAt` are still visible published documents; the missing date is a metadata gap, not proof of draft status.')
summary.push('')
summary.push('## High-risk records requiring specialist review')
summary.push('')
summary.push('| Slug | Title | Severity | Time sensitivity |')
summary.push('|---|---|---|---|')
for (const row of highRisk.sort((a, b) => a.slug.localeCompare(b.slug))) {
  summary.push(`| ${row.slug} | ${row.title} | ${row.candidateSeverity || '-'} | ${row.candidateTimeSensitivity || '-'} |`)
}
summary.push('')
summary.push('## Recommended editorial decisions')
summary.push('')
summary.push('1. Approve severity/time-sensitivity only where a cited source supports the claim; do not convert the remaining blanks into defaults.')
summary.push('2. Decide the Ich canonical page and redirect strategy before approving either duplicate.')
summary.push('3. Separate generic water-quality stabilization from treatment claims; keep medication advice veterinary-guided.')
summary.push('4. Resolve the coral/animal-under-algae taxonomy mismatch in a separate taxonomy task, not by rewriting records here.')
summary.push('5. Create real Sanity `evidenceSource` documents before populating `evidenceSources`; local source IDs are not valid references.')
summary.push('6. For insufficient-evidence records, either commission specialist research or publish a conservative “not yet verified” state.')
summary.push('')
summary.push('## Outputs')
summary.push('')
summary.push(`- \`problem-editorial-triage.csv\` / \`.json\` - ${rows.length} rows`)
summary.push(`- \`dossiers/\` - ${rows.length} Markdown dossiers`)
summary.push(`- \`source-register.csv\` / \`.json\` - ${sources.length} sources`)
summary.push(`- \`PROBLEM_EDITORIAL_TRIAGE_SUMMARY.md\` - this file`)
summary.push('')
summary.push(`All sources accessed ${accessDate}.`)

fs.writeFileSync(path.join(OUT, 'PROBLEM_EDITORIAL_TRIAGE_SUMMARY.md'), `${summary.join('\n')}\n`, 'utf8')

console.log(JSON.stringify({ recordCount: rows.length, dossierCount: rows.length, sourceCount: sources.length, statusCounts, confidenceCounts, candidateCoverage }, null, 2))
