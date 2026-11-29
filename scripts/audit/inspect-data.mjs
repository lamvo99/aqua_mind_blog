#!/usr/bin/env node
/** Read-only inspection of the specific records named in the audit. */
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

const SLUGS = [
  "limnobium-laevigatum",
  "salvinia-cucullata",
  "Slug neocaridina-shrimp-reproduction-cycle",
  "planaria-infestation",
  "aiptasia",
  "brown-jelly-disease",
  "coral-bleaching",
  "rtn",
  "stn",
  "hydra",
  "co-cylinder",
]
const docs = await client.fetch(
  `*[_type in ["species","invertebrate","plant","coral","equipment","problem","inspiration","post"] && slug.current in $slugs] {
    _id, _type, name, title, "slug": slug.current, category, excerpt, description,
    scientificName, localNames, aliases, commonNames
  }`,
  { slugs: SLUGS }
)

const DUPLICATE_PAIRS = [
  ["species", "Hatchetfish", "Silver Hatchetfish", "Gasteropelecus sternicla"],
  ["species", "Molly", "Short-finned Molly", "Poecilia sphenops"],
  ["coral", "Candy Cane Coral", "Trumpet Coral", "Caulastrea furcata"],
  ["coral", "Cat's Paw Coral", "Stylophora Coral", "Stylophora pistillata"],
  ["coral", "Cauliflower Coral", "Pocillopora", "Pocillopora damicornis"],
  ["coral", "Favia Brain Coral", "Honeycomb Brain Coral", "Favia favus"],
  ["plant", "Red Rotala", "Rotala rotundifolia", "Rotala rotundifolia"],
  ["invertebrate", "Cherry Shrimp", "Red Cherry Shrimp", "Neocaridina davidi"],
  ["invertebrate", "Nerite Snail", "Zebra Nerite Snail", "Neritina natalensis"],
  ["invertebrate", "Sulawesi Cardinal Shrimp", "Caridina omnipos", "Caridina dennerli"],
  ["problem", "Ich (White Spot Disease)", "White Spot Disease (Ich)", "Ichthyophthirius multifiliis"],
]

const pairs = []
for (const [type, a, b, taxon] of DUPLICATE_PAIRS) {
  const rows = await client.fetch(
    `*[_type == $type && (
      name in $names || title in $names || scientificName == $taxon ||
      $taxon in coalesce(aliases, []) || $taxon in coalesce(localNames, [])
    )] { _id, name, title, "slug": slug.current, scientificName, aliases, localNames }`,
    { type, names: [a, b], taxon }
  )
  pairs.push({ type, a, b, taxon, records: rows })
}

const outDir = path.join("report", "master-audit-remediation", "evidence")
fs.mkdirSync(outDir, { recursive: true })
fs.writeFileSync(
  path.join(outDir, "data-inspection.json"),
  JSON.stringify({ generatedAt: new Date().toISOString(), docs, pairs }, null, 2)
)
console.log(`Inspected ${docs.length} named records and ${pairs.length} duplicate pairs.`)
for (const pair of pairs) {
  console.log(`${pair.type}: ${pair.records.length} records for ${pair.taxon} (${pair.a} / ${pair.b})`)
}
