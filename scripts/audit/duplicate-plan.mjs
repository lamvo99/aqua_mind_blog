#!/usr/bin/env node
/**
 * Read-only duplicate merge planner.
 *
 * Produces keep/drop candidates, reference counts and a proposed redirect for
 * the 11 pairs named in the audit. It never deletes, patches or creates a
 * Sanity document; execution requires editorial approval, a fresh export and
 * the reference-migration transaction in the release runbook.
 */
import fs from "node:fs"
import path from "node:path"
import { createClient } from "@sanity/client"

function loadEnv(file) {
  const out = {}
  if (!fs.existsSync(file)) return out
  for (const line of fs.readFileSync(file, "utf8").split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/)
    if (m) out[m[1]] = m[2].replace(/^["']|["']$/g, "")
  }
  return out
}
const env = { ...loadEnv(".env.local"), ...process.env }
const client = createClient({
  projectId: env.NEXT_PUBLIC_SANITY_PROJECT_ID,
  dataset: env.NEXT_PUBLIC_SANITY_DATASET,
  apiVersion: env.NEXT_PUBLIC_SANITY_API_VERSION || "2024-10-01",
  useCdn: true,
  token: env.SANITY_API_TOKEN || undefined,
})

const PAIRS = [
  ["species", "Gasteropelecus sternicla"],
  ["species", "Poecilia sphenops"],
  ["coral", "Caulastrea furcata"],
  ["coral", "Stylophora pistillata"],
  ["coral", "Pocillopora damicornis"],
  ["coral", "Favia favus"],
  ["plant", "Rotala rotundifolia"],
  ["invertebrate", "Neocaridina davidi"],
  ["invertebrate", "Neritina natalensis"],
  ["invertebrate", "Caridina dennerli"],
  ["problem", "Ichthyophthirius multifiliis"],
]

const KEEP_SLUG = {
  "species:Gasteropelecus sternicla": "gasteropelecus-sternicla",
  "species:Poecilia sphenops": "poecilia-sphenops-molly",
  "coral:Caulastrea furcata": "caulastrea-furcata",
  "coral:Stylophora pistillata": "stylophora-pistillata",
  "coral:Pocillopora damicornis": "pocillopora",
  "coral:Favia favus": "favia-favus",
  "plant:Rotala rotundifolia": "rotala-rotundifolia",
  "invertebrate:Neocaridina davidi": "neocaridina-davidi-cherry",
  "invertebrate:Neritina natalensis": "neritina-natalensis",
  "invertebrate:Caridina dennerli": "caridina-dennerli",
  "problem:Ichthyophthirius multifiliis": "ich-white-spot-disease",
}

// Distinct colour/trade forms of one species must stay as varieties; only the
// exact duplicate named in the audit is a merge candidate.
const VARIETY_SLUGS = new Set(["neocaridina-blue-diamond", "neocaridina-golden-back-yellow"])

const PREFIXES = ["plant-", "coral-", "equip-", "problem-", "fish-", "invert-"]

function score(doc) {
  let value = 0
  if (!PREFIXES.some((prefix) => (doc.slug || "").startsWith(prefix))) value += 5
  if (doc.mainImage) value += 3
  if ((doc.excerpt || "").length > 80) value += 2
  if ((doc.name || "").length > (doc.aliases?.[0] || "").length) value += 1
  return value
}

const plan = []
for (const [type, taxon] of PAIRS) {
  const docs = await client.fetch(
    `*[_type == $type && (scientificName == $taxon || $taxon in coalesce(aliases, []))] {
      _id, _type, name, "slug": slug.current, scientificName, aliases,
      mainImage, excerpt
    }`,
    { type, taxon }
  )
  if (docs.length < 2) {
    plan.push({ type, taxon, status: docs.length ? "single-record" : "not-found", records: docs })
    continue
  }
  const preferred = KEEP_SLUG[`${type}:${taxon}`]
  const ranked = [...docs].sort((a, b) => {
    if (a.slug === preferred) return -1
    if (b.slug === preferred) return 1
    return score(b) - score(a)
  })
  const keep = ranked[0]
  const drops = ranked.slice(1)
  for (const drop of drops) {
    if (VARIETY_SLUGS.has(drop.slug)) {
      plan.push({
        type,
        taxon,
        status: "variety-keep",
        keep: { id: keep._id, name: keep.name, slug: keep.slug },
        drop: { id: drop._id, name: drop.name, slug: drop.slug },
        action: "Distinct colour/trade form; keep as a variety and add variety/commonNames metadata instead of merging.",
      })
      continue
    }
    const references = await client.fetch(`count(*[references($id)])`, { id: drop._id })
    plan.push({
      type,
      taxon,
      status: "planned",
      keep: { id: keep._id, name: keep.name, slug: keep.slug },
      drop: { id: drop._id, name: drop.name, slug: drop.slug, references },
      redirect: `/${type === "species" ? "species" : type === "invertebrate" ? "invertebrates" : type === "problem" ? "problems" : `${type}s`}/${drop.slug} -> ${keep.slug}`,
      action: "Move the dropped display name into commonNames[], migrate references, delete the dropped document, then add a 301 redirect.",
    })
  }
}

const outDir = path.join("report", "master-audit-remediation", "evidence")
fs.mkdirSync(outDir, { recursive: true })
fs.writeFileSync(
  path.join(outDir, "duplicate-merge-plan.json"),
  JSON.stringify({ generatedAt: new Date().toISOString(), executed: false, plan }, null, 2)
)

const lines = [
  "# Duplicate merge dry-run plan",
  "",
  `Generated: ${new Date().toISOString()}`,
  "**Status: NOT EXECUTED.** Read-only plan. Execution needs editorial approval, a fresh dataset export and reference migration.",
  "",
  "| Type | Taxon | Keep | Drop | Drop references | Redirect |",
  "| --- | --- | --- | --- | ---: | --- |",
  ...plan
    .filter((entry) => entry.status === "planned")
    .map(
      (entry) =>
        `| ${entry.type} | ${entry.taxon} | ${entry.keep.name} (\`${entry.keep.slug}\`) | ${entry.drop.name} (\`${entry.drop.slug}\`) | ${entry.drop.references} | \`${entry.redirect}\` |`
    ),
  "",
]
fs.writeFileSync(path.join(outDir, "duplicate-merge-plan.md"), lines.join("\n"))
console.log(`Planned ${plan.filter((entry) => entry.status === "planned").length} merges; executed 0.`)
