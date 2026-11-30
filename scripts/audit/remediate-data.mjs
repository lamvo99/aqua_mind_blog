#!/usr/bin/env node
/**
 * Audited Sanity remediation: dry-run by default.
 *
 *   node --no-warnings --experimental-strip-types scripts/audit/remediate-data.mjs
 *   node --no-warnings --experimental-strip-types scripts/audit/remediate-data.mjs --execute --backup <archive>
 *
 * Scope: CJK/prose fixes, malformed slugs, scientific-name quoting, the seven
 * taxonomy corrections and the 11 confirmed duplicate merges.
 *
 * The script refuses to execute without a fresh backup and a verified write
 * token. It never prints secrets.
 */
import fs from "node:fs"
import path from "node:path"
import { createClient } from "@sanity/client"
import {
  TAXONOMY_TARGETS,
  TEXT_FIXES,
  SLUG_FIXES,
  SCIENTIFIC_NAME_FIXES,
  applyStringFix,
  replaceReferences,
  changedTopLevelKeys,
  appendUnique,
  redirectFor,
  planMerge,
} from "../../lib/migrations/remediation.ts"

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
const projectId = env.NEXT_PUBLIC_SANITY_PROJECT_ID
const dataset = env.NEXT_PUBLIC_SANITY_DATASET
const token = env.SANITY_API_TOKEN
const execute = process.argv.includes("--execute")
const backupArg = process.argv.indexOf("--backup")
const backupPath = backupArg > -1 ? process.argv[backupArg + 1] : null

if (!projectId || !dataset) {
  console.error("Missing Sanity project/dataset environment.")
  process.exit(2)
}
const client = createClient({
  projectId,
  dataset,
  apiVersion: env.NEXT_PUBLIC_SANITY_API_VERSION || "2024-10-01",
  useCdn: false,
  token: token || undefined,
})

const slugOf = (doc) => doc?.slug?.current || ""
const titleOf = (doc) => doc?.name || doc?.title || ""

async function fetchBySlug(slug) {
  return client.fetch(`*[slug.current == $slug][0]`, { slug })
}

async function verifyWriteAccess() {
  if (!token) throw new Error("SANITY_API_TOKEN is not set")
  const response = await fetch(
    `https://${projectId}.api.sanity.io/v2021-06-07/data/mutate/${dataset}`,
    {
      method: "POST",
      headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
      body: JSON.stringify({ mutations: [] }),
    }
  )
  if (!response.ok) {
    throw new Error(
      `Sanity write token is not usable for mutations (HTTP ${response.status}). ` +
        "Provide a valid Editor/Deploy token before executing."
    )
  }
}

function assertBackup() {
  if (!backupPath || !fs.existsSync(backupPath)) {
    throw new Error("--backup <path> must point to a fresh dataset export")
  }
  const size = fs.statSync(backupPath).size
  if (size < 1_000_000) {
    throw new Error(`Backup looks too small (${size} bytes); refusing to execute`)
  }
  return { path: backupPath, bytes: size }
}

/**
 * Sanity's patch.set object treats keys as field names. Convert a dotted
 * `slug.current` key into a full slug object so the mutation cannot create a
 * literal "slug.current" field.
 */
async function normalizeSet(id, set) {
  if (!("slug.current" in set)) return set
  const doc = await client.getDocument(id)
  const { ["slug.current"]: current, ...rest } = set
  return { ...rest, slug: { ...(doc?.slug || {}), current } }
}

const patches = []
const redirects = []
const warnings = []

// 1. Mechanical text fixes.
for (const fix of TEXT_FIXES) {
  const doc = await fetchBySlug(fix.slug)
  if (!doc) {
    warnings.push(`text fix ${fix.slug}: record not found`)
    continue
  }
  const result = applyStringFix(doc[fix.field], fix.from, fix.to)
  if (result.changed) {
    patches.push({
      id: doc._id,
      slug: fix.slug,
      reason: `text:${fix.field}`,
      set: { [fix.field]: result.value },
      before: doc[fix.field],
      after: result.value,
    })
  }
}

// 2. Scientific-name quoting.
for (const fix of SCIENTIFIC_NAME_FIXES) {
  const doc = await fetchBySlug(fix.slug)
  if (!doc) {
    warnings.push(`scientific name ${fix.slug}: record not found`)
    continue
  }
  if (doc.scientificName === fix.from) {
    patches.push({
      id: doc._id,
      slug: fix.slug,
      reason: "scientific-name",
      set: { scientificName: fix.to },
      before: doc.scientificName,
      after: fix.to,
    })
  }
}

// 3. Malformed slugs.
for (const fix of SLUG_FIXES) {
  const doc = await fetchBySlug(fix.from)
  if (!doc) {
    warnings.push(`slug ${fix.from}: record not found (already fixed?)`)
    continue
  }
  const collision = await fetchBySlug(fix.to)
  if (collision && collision._id !== doc._id) {
    warnings.push(`slug ${fix.from}: target ${fix.to} already used by ${collision._id}; skipped`)
    continue
  }
  patches.push({
    id: doc._id,
    slug: fix.from,
    reason: "slug",
    set: { "slug.current": fix.to },
    before: fix.from,
    after: fix.to,
  })
  redirects.push(redirectFor(fix.type, fix.from, fix.to))
}

// 4. Taxonomy corrections.
for (const [slug, category] of Object.entries(TAXONOMY_TARGETS)) {
  const doc = await fetchBySlug(slug)
  if (!doc) {
    warnings.push(`taxonomy ${slug}: record not found`)
    continue
  }
  if (doc.category && doc.category !== category) {
    patches.push({
      id: doc._id,
      slug,
      reason: "taxonomy",
      set: { category },
      before: doc.category,
      after: category,
    })
  }
}

// 5. Duplicate merges from the refreshed planner.
const planFile = "report/master-audit-remediation/evidence/duplicate-merge-plan.json"
const mergePlan = JSON.parse(fs.readFileSync(planFile, "utf8"))
const merges = mergePlan.plan.filter((entry) => entry.status === "planned")
const mergeOps = []
for (const merge of merges) {
  const keep = await client.getDocument(merge.keep.id)
  const drop = await client.getDocument(merge.drop.id)
  if (!keep || !drop) {
    warnings.push(`merge ${merge.drop.slug}: keep or drop document missing`)
    continue
  }
  const referencing = await client.fetch(`*[references($id)]`, { id: merge.drop.id })
  const refPatches = []
  for (const doc of referencing) {
    const result = replaceReferences(doc, merge.drop.id, merge.keep.id)
    if (!result.changed) continue
    const changed = changedTopLevelKeys(doc, result.value)
    refPatches.push({
      id: doc._id,
      fields: changed,
      set: Object.fromEntries(changed.map((key) => [key, result.value[key]])),
    })
  }
  const planned = planMerge({
    type: merge.type,
    keep: { id: keep._id, slug: slugOf(keep), name: titleOf(keep), aliases: keep.aliases },
    drop: { id: drop._id, slug: slugOf(drop), name: titleOf(drop), references: merge.drop.references },
  })
  mergeOps.push({
    type: merge.type,
    keepId: keep._id,
    keepSlug: slugOf(keep),
    dropId: drop._id,
    dropSlug: slugOf(drop),
    dropName: titleOf(drop),
    referencingDocs: refPatches.length,
    referenceFields: refPatches.map((patch) => ({ id: patch.id, fields: patch.fields })),
    keepAliasesAfter: planned.keepPatch.aliases,
    redirect: planned.redirect,
  })
  redirects.push(planned.redirect)
}

const manifest = {
  generatedAt: new Date().toISOString(),
  target: `${projectId}/${dataset}`,
  execute,
  patches,
  merges: mergeOps,
  redirects,
  warnings,
}
const outDir = path.join("report", "master-audit-remediation", "evidence")
fs.mkdirSync(outDir, { recursive: true })
fs.writeFileSync(path.join(outDir, "data-remediation-manifest.json"), JSON.stringify(manifest, null, 2))
fs.writeFileSync(
  path.join(outDir, "redirects-needed.json"),
  JSON.stringify({ redirects: [...redirects].sort((a, b) => a.source.localeCompare(b.source)) }, null, 2)
)

console.log(
  `Plan: ${patches.length} field patches, ${mergeOps.length} merges, ${redirects.length} redirects, ${warnings.length} warnings.`
)
for (const warning of warnings) console.log(`  warning: ${warning}`)

if (!execute) {
  console.log("Dry run only. Nothing was written.")
  process.exit(0)
}

try {
  const backup = assertBackup()
  await verifyWriteAccess()
  console.log(`Backup verified: ${backup.bytes} bytes`)

  for (const patch of patches) {
    const set = await normalizeSet(patch.id, patch.set)
    await client.patch(patch.id).set(set).commit({ visibility: "sync" })
  }

  for (const merge of mergeOps) {
    const keep = await client.getDocument(merge.keepId)
    const transaction = client.transaction()
    if (keep) {
      transaction.patch(merge.keepId, (p) =>
        p.set({ aliases: appendUnique(keep.aliases, merge.dropName) })
      )
    }
    // Re-read referencing docs inside the transaction scope to avoid stale refs.
    const referencing = await client.fetch(`*[references($id)]`, { id: merge.dropId })
    for (const doc of referencing) {
      const result = replaceReferences(doc, merge.dropId, merge.keepId)
      if (!result.changed) continue
      const changed = changedTopLevelKeys(doc, result.value)
      transaction.patch(doc._id, (p) =>
        p.set(Object.fromEntries(changed.map((key) => [key, result.value[key]])))
      )
    }
    transaction.delete(merge.dropId)
    await transaction.commit({ visibility: "sync" })
  }

  for (const patch of patches) {
    const doc = await client.getDocument(patch.id)
    for (const [key, value] of Object.entries(patch.set)) {
      const actual = key === "slug.current" ? doc?.slug?.current : doc?.[key]
      if (actual !== value) throw new Error(`Post-write verification failed for ${patch.id} ${key}`)
    }
  }
  for (const merge of mergeOps) {
    if (await client.getDocument(merge.dropId)) {
      throw new Error(`Drop document still exists: ${merge.dropId}`)
    }
    const remaining = await client.fetch(`count(*[references($id)])`, { id: merge.dropId })
    if (remaining !== 0) throw new Error(`References remain to ${merge.dropId}: ${remaining}`)
  }
  console.log("Remediation executed and verified.")
} catch (error) {
  console.error(`Execution refused/failed: ${error.message}`)
  process.exit(1)
}
