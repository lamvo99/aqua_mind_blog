#!/usr/bin/env node
/**
 * Read-only content-quality audit for AquaMind Sanity data.
 *
 * Usage:
 *   node --experimental-strip-types scripts/audit/content-quality.mjs
 *   node --experimental-strip-types scripts/audit/content-quality.mjs --fail-on-blocker
 *
 * Writes report/master-audit-remediation/evidence/content-quality.json and
 * content-quality.md. Never mutates Sanity.
 */
import fs from "node:fs"
import path from "node:path"
import { createClient } from "@sanity/client"
import { auditRecord, summarizeIssues } from "../../lib/content-quality.ts"

function loadEnv(file) {
  const out = {}
  if (!fs.existsSync(file)) return out
  for (const line of fs.readFileSync(file, "utf8").split(/\r?\n/)) {
    const match = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/)
    if (!match) continue
    out[match[1]] = match[2].replace(/^["']|["']$/g, "")
  }
  return out
}

const env = { ...loadEnv(".env.local"), ...process.env }
const projectId = env.NEXT_PUBLIC_SANITY_PROJECT_ID
const dataset = env.NEXT_PUBLIC_SANITY_DATASET
if (!projectId || !dataset) {
  console.error("Missing NEXT_PUBLIC_SANITY_PROJECT_ID or NEXT_PUBLIC_SANITY_DATASET.")
  process.exit(2)
}

const client = createClient({
  projectId,
  dataset,
  apiVersion: env.NEXT_PUBLIC_SANITY_API_VERSION || "2024-10-01",
  useCdn: true,
  token: env.SANITY_API_TOKEN || undefined,
})

const TYPES = ["species", "invertebrate", "plant", "coral", "equipment", "problem", "inspiration", "post"]
const query = `*[_type in $types && !(_id in path("drafts.**"))] | order(_type asc, _id asc) {
  _id, _type, name, title, scientificName, category, excerpt, description,
  "slug": slug.current
}`

const records = await client.fetch(query, { types: TYPES })
const findings = []
const byCode = {}
const byType = {}

for (const record of records) {
  const issues = auditRecord(record)
  if (issues.length === 0) continue
  findings.push({ id: record._id, type: record._type, slug: record.slug, issues })
  byType[record._type] = (byType[record._type] || 0) + issues.length
  for (const issue of issues) {
    const entry = (byCode[issue.code] ||= { code: issue.code, severity: issue.severity, count: 0 })
    entry.count += 1
  }
}

const allIssues = findings.flatMap((finding) => finding.issues)
const summary = { records: records.length, affectedRecords: findings.length, ...summarizeIssues(allIssues) }
const codes = Object.values(byCode).sort((a, b) => b.count - a.count)
const generatedAt = new Date().toISOString()

const outDir = path.join("report", "master-audit-remediation", "evidence")
fs.mkdirSync(outDir, { recursive: true })
fs.writeFileSync(
  path.join(outDir, "content-quality.json"),
  JSON.stringify({ generatedAt, dataset, projectId, summary, byType, codes, findings }, null, 2)
)

const lines = [
  "# Content quality audit (read-only)",
  "",
  `Generated: ${generatedAt}`,
  `Dataset: ${projectId}/${dataset}`,
  `Records scanned: ${summary.records}`,
  `Affected records: ${summary.affectedRecords}`,
  `Blockers: ${summary.blockers} · Review: ${summary.review} · Info: ${summary.info}`,
  "",
  "## Findings by rule",
  "",
  "| Rule | Severity | Count |",
  "| --- | --- | ---: |",
  ...codes.map((entry) => `| \`${entry.code}\` | ${entry.severity} | ${entry.count} |`),
  "",
  "## Affected records",
  "",
  "| Type | Slug / id | Rules |",
  "| --- | --- | --- |",
  ...findings.map(
    (finding) =>
      `| ${finding.type} | \`${finding.slug || finding.id}\` | ${[
        ...new Set(finding.issues.map((issue) => `${issue.code} (${issue.severity})`)),
      ].join(", ")} |`
  ),
  "",
]
fs.writeFileSync(path.join(outDir, "content-quality.md"), lines.join("\n"))

console.log(`Scanned ${summary.records} records; ${summary.blockers} blockers, ${summary.review} review warnings.`)
console.log(`Wrote ${path.join(outDir, "content-quality.json")} and .md`)

if (process.argv.includes("--fail-on-blocker") && summary.blockers > 0) {
  process.exit(1)
}
