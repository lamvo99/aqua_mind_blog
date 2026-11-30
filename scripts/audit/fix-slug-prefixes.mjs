#!/usr/bin/env node
/**
 * Rename redundant collection prefixes (coral-, plant-, equip-, problem-) with
 * 301 redirects. Dry-run by default.
 *
 *   node scripts/audit/fix-slug-prefixes.mjs
 *   node scripts/audit/fix-slug-prefixes.mjs --execute --backup <archive>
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
const token = env.SANITY_API_TOKEN
const execute = process.argv.includes("--execute")
const backupArg = process.argv.indexOf("--backup")
const backupPath = backupArg > -1 ? process.argv[backupArg + 1] : null
const client = createClient({
  projectId: env.NEXT_PUBLIC_SANITY_PROJECT_ID,
  dataset: env.NEXT_PUBLIC_SANITY_DATASET,
  apiVersion: env.NEXT_PUBLIC_SANITY_API_VERSION || "2024-10-01",
  useCdn: false,
  token: token || undefined,
})

const PREFIX_BY_TYPE = {
  coral: ["coral-"],
  plant: ["plant-"],
  equipment: ["equip-", "equipment-"],
  problem: ["problem-"],
  species: ["fish-"],
  invertebrate: ["invert-", "invertebrate-"],
}

const quality = JSON.parse(
  fs.readFileSync("report/master-audit-remediation/evidence/content-quality.json", "utf8")
)
const candidates = quality.findings
  .filter((finding) => finding.issues.some((issue) => issue.code === "redundant-slug-prefix"))
  .map((finding) => ({ id: finding.id, type: finding.type, slug: finding.slug }))

const plan = []
for (const item of candidates) {
  const prefixes = PREFIX_BY_TYPE[item.type] || []
  const prefix = prefixes.find((candidate) => item.slug.startsWith(candidate))
  if (!prefix) continue
  const target = item.slug.slice(prefix.length)
  const collision = await client.fetch(
    `*[_type == $type && slug.current == $slug][0]{_id}`,
    { type: item.type, slug: target }
  )
  if (collision && collision._id !== item.id) {
    plan.push({ ...item, target, status: "collision", collisionId: collision._id })
    continue
  }
  plan.push({ ...item, target, status: "planned" })
}

const outDir = path.join("report", "master-audit-remediation", "evidence")
fs.mkdirSync(outDir, { recursive: true })
fs.writeFileSync(path.join(outDir, "slug-prefix-manifest.json"), JSON.stringify({ generatedAt: new Date().toISOString(), head: "dry-run", plan }, null, 2))

const collided = plan.filter((item) => item.status === "collision")
const planned = plan.filter((item) => item.status === "planned")
console.log(`Planned ${planned.length} slug renames; collisions ${collided.length}.`)
for (const item of collided) console.log(`  collision: ${item.slug} -> ${item.target} (${item.collisionId})`)

if (!execute) {
  console.log("Dry run only. Nothing was written.")
  process.exit(0)
}

if (!backupPath || !fs.existsSync(backupPath) || fs.statSync(backupPath).size < 1_000_000) {
  console.error("Refusing: --backup <fresh export> is missing or too small.")
  process.exit(1)
}
if (collided.length) {
  console.error("Refusing: resolve slug collisions before executing.")
  process.exit(1)
}

const response = await fetch(
  `https://${env.NEXT_PUBLIC_SANITY_PROJECT_ID}.api.sanity.io/v2021-06-07/data/mutate/${env.NEXT_PUBLIC_SANITY_DATASET}`,
  {
    method: "POST",
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
    body: JSON.stringify({ mutations: [] }),
  }
)
if (!response.ok) {
  console.error(`Refusing: write token unusable (HTTP ${response.status}).`)
  process.exit(1)
}

const baseFor = (type) =>
  type === "equipment"
    ? "equipment"
    : type === "invertebrate"
      ? "invertebrates"
      : type === "species"
        ? "species"
        : `${type}s`
const redirects = []
for (const item of planned) {
  const doc = await client.getDocument(item.id)
  if (!doc) throw new Error(`Missing document ${item.id}`)
  await client
    .patch(item.id)
    .set({ slug: { ...(doc.slug || {}), current: item.target } })
    .commit({ visibility: "sync" })
  const after = await client.getDocument(item.id)
  if (after?.slug?.current !== item.target) throw new Error(`Slug verification failed for ${item.id}`)
  redirects.push({
    source: `/${baseFor(item.type)}/${item.slug}`,
    destination: `/${baseFor(item.type)}/${item.target}`,
    statusCode: 301,
  })
}

const redirectFile = path.join(outDir, "redirects-needed.json")
let existing = { redirects: [] }
if (fs.existsSync(redirectFile)) existing = JSON.parse(fs.readFileSync(redirectFile, "utf8"))
const merged = [...existing.redirects, ...redirects]
const seen = new Set()
const unique = merged.filter((redirect) => {
  if (seen.has(redirect.source)) return false
  seen.add(redirect.source)
  return true
})
fs.writeFileSync(redirectFile, JSON.stringify({ redirects: unique.sort((a, b) => a.source.localeCompare(b.source)) }, null, 2))
fs.writeFileSync(path.join(outDir, "slug-prefix-manifest.json"), JSON.stringify({ generatedAt: new Date().toISOString(), head: "executed", plan }, null, 2))
console.log(`Renamed ${redirects.length} slugs and verified them. Total redirects: ${unique.length}.`)
