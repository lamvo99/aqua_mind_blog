#!/usr/bin/env node
/**
 * Read-only collector for every record named by the current content-quality
 * audit. Writes a before snapshot outside the repo (or to --out) and a compact
 * evidence summary. Never mutates Sanity.
 */
import fs from "node:fs"
import path from "node:path"
import { createClient } from "@sanity/client"

const client = createClient({
  projectId: "zeohjejw",
  dataset: "production",
  apiVersion: "2024-10-01",
  useCdn: true,
})

const quality = JSON.parse(
  fs.readFileSync("report/master-audit-remediation/evidence/content-quality.json", "utf8")
)
const ids = [...new Set(quality.findings.map((finding) => finding.id))]
const extraSlugs = [
  "betta-splendens",
  "chrysiptera-cyanea",
  "astronotus-ocellatus",
  "cyprinus-carpio",
  "barbonymus-schwanenfeldii",
  "pterygoplichthys-gibbiceps",
]
const docs = await client.fetch(
  `*[_id in $ids || slug.current in $slugs]`,
  { ids, slugs: extraSlugs }
)
const out = process.argv[2] || `F:/AquaMind/backups/aquamind-affected-before-${Date.now()}.json`
fs.mkdirSync(path.dirname(out), { recursive: true })
fs.writeFileSync(out, JSON.stringify({ generatedAt: new Date().toISOString(), docs }, null, 2))

const summary = docs.map((doc) => ({
  id: doc._id,
  type: doc._type,
  name: doc.name || doc.title,
  slug: doc.slug?.current,
  category: doc.category,
  scientificName: doc.scientificName,
  excerpt: doc.excerpt,
}))
fs.writeFileSync(
  "report/master-audit-remediation/evidence/affected-records-before.json",
  JSON.stringify({ generatedAt: new Date().toISOString(), count: docs.length, docs: summary }, null, 2)
)
console.log(`Wrote ${docs.length} records to ${out}`)
