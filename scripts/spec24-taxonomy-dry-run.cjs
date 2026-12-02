/**
 * SPEC 24 — local taxonomy migration dry run.
 *
 * Reads a read-only JSON export (default: the local seven-record fixture),
 * validates the proposed mapping, and prints a deterministic before/after diff.
 * It never connects to Sanity and never writes records.
 *
 * Usage:
 *   node scripts/spec24-taxonomy-dry-run.cjs [export.json] [--json]
 */

const fs = require('node:fs')
const path = require('node:path')

const ROOT = path.resolve(__dirname, '..')
const MAPPING_PATH = path.join(ROOT, 'lib', 'pilots', 'spec24-taxonomy-mapping.json')
const DEFAULT_EXPORT = path.join(ROOT, 'lib', 'pilots', 'spec24-problem-export.json')

function readJson(filePath) {
  return JSON.parse(fs.readFileSync(filePath, 'utf8'))
}

function planTaxonomyMigration(records, proposedMappings) {
  const errors = []
  const changes = []
  const alreadyMigrated = []
  const targeted = []
  const seen = new Set()

  if (!Array.isArray(records)) {
    return { ok: false, errors: ['export is not an array'], changes, alreadyMigrated, targeted }
  }
  if (!Array.isArray(proposedMappings) || proposedMappings.length !== 7) {
    return { ok: false, errors: ['proposed mapping must contain exactly seven records'], changes, alreadyMigrated, targeted }
  }

  for (const mapping of proposedMappings) {
    if (seen.has(mapping.slug)) {
      errors.push(`duplicate mapping target: ${mapping.slug}`)
      continue
    }
    seen.add(mapping.slug)
    const matches = records.filter((record) => record && record.slug === mapping.slug)
    if (matches.length === 0) {
      errors.push(`target ${mapping.slug} resolved to zero records`)
      continue
    }
    if (matches.length > 1) {
      errors.push(`target ${mapping.slug} resolved to multiple records (${matches.length})`)
      continue
    }

    const record = matches[0]
    targeted.push(mapping.slug)
    if (record.title && record.title !== mapping.title) {
      errors.push(`target ${mapping.slug} title mismatch: expected "${mapping.title}", found "${record.title}"`)
      continue
    }
    if (record.category !== mapping.from && record.category !== mapping.to) {
      errors.push(
        `target ${mapping.slug} category is "${record.category}", expected "${mapping.from}" or already-migrated "${mapping.to}"`
      )
      continue
    }

    if (record.category === mapping.to) {
      alreadyMigrated.push({ slug: mapping.slug, category: record.category })
      continue
    }

    changes.push({
      slug: mapping.slug,
      _id: record._id || null,
      before: { category: record.category },
      after: { category: mapping.to },
      preservedFields: Object.keys(record)
        .filter((key) => key !== 'category')
        .sort(),
      recordAfter: { ...record, category: mapping.to },
    })
  }

  if (targeted.length !== proposedMappings.length) {
    errors.push(`exactly ${proposedMappings.length} target slugs required, resolved ${targeted.length}`)
  }

  return {
    ok: errors.length === 0,
    errors,
    changes,
    alreadyMigrated,
    targeted,
    recordCount: records.length,
  }
}

function formatText(plan) {
  const lines = []
  lines.push('SPEC 24 taxonomy migration dry run (local only, no production writes)')
  lines.push(`Records in export: ${plan.recordCount}`)
  lines.push(`Targets resolved: ${plan.targeted.length}/7`)
  lines.push(`Changes: ${plan.changes.length}`)
  lines.push(`Already migrated: ${plan.alreadyMigrated.length}`)
  lines.push(`Result: ${plan.ok ? 'PASS' : 'FAIL CLOSED'}`)
  lines.push('')
  for (const error of plan.errors) lines.push(`ERROR: ${error}`)
  if (plan.errors.length > 0) lines.push('')
  for (const change of plan.changes) {
    lines.push(`--- ${change.slug} (${change._id || 'no _id'})`)
    lines.push(`category: "${change.before.category}" -> "${change.after.category}"`)
    lines.push(`preserved fields: ${change.preservedFields.join(', ') || '(none)'}`)
    lines.push('')
  }
  for (const item of plan.alreadyMigrated) {
    lines.push(`SKIP ${item.slug}: already "${item.category}" (idempotent)`)
  }
  return lines.join('\n')
}

function main() {
  const args = process.argv.slice(2)
  if (args.includes('--help')) {
    console.log('Usage: node scripts/spec24-taxonomy-dry-run.cjs [export.json] [--json]')
    return
  }
  if (args.includes('--write')) {
    console.error('Refusing --write. This SPEC only produces a dry run.')
    process.exit(1)
  }
  const json = args.includes('--json')
  const exportPath = args.find((arg) => !arg.startsWith('--')) || DEFAULT_EXPORT
  const mapping = readJson(MAPPING_PATH)
  const records = readJson(path.resolve(exportPath))
  const plan = planTaxonomyMigration(records, mapping.proposedMappings)
  if (json) {
    console.log(JSON.stringify({ ...plan, mappingFile: MAPPING_PATH, exportFile: path.resolve(exportPath) }, null, 2))
  } else {
    console.log(formatText(plan))
  }
  if (!plan.ok) process.exit(1)
}

if (require.main === module) main()

module.exports = { planTaxonomyMigration, formatText }
