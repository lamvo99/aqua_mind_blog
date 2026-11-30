#!/usr/bin/env node
/**
 * Correct three canonical keep decisions where the first merge chose a
 * trade-form record over the more complete/referenced species record.
 *
 * This restores the desired document from the pre-mutation export, rewrites
 * references back, merges aliases and deletes the wrong keep.
 */
import fs from "node:fs"
import { createClient } from "@sanity/client"
import { replaceReferences, changedTopLevelKeys, appendUnique } from "../../lib/migrations/remediation.ts"

function loadEnv(file) {
  const out = {}
  for (const line of fs.readFileSync(file, "utf8").split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/)
    if (m) out[m[1]] = m[2].replace(/^["']|["']$/g, "")
  }
  return out
}
const env = loadEnv(".env.local")
const token = env.SANITY_API_TOKEN
const client = createClient({
  projectId: env.NEXT_PUBLIC_SANITY_PROJECT_ID,
  dataset: env.NEXT_PUBLIC_SANITY_DATASET,
  apiVersion: env.NEXT_PUBLIC_SANITY_API_VERSION || "2024-10-01",
  useCdn: false,
  token,
})
const backupPath = process.argv[2]
if (!backupPath || !fs.existsSync(backupPath)) {
  console.error("Usage: node scripts/audit/correct-canonical-merges.mjs <backup.ndjson>")
  process.exit(2)
}
const backup = new Map()
for (const line of fs.readFileSync(backupPath, "utf8").split(/\r?\n/)) {
  if (!line.trim()) continue
  const doc = JSON.parse(line)
  backup.set(doc._id, doc)
}

const PAIRS = [
  {
    type: "invertebrate",
    desiredId: "invertebrate-neocaridina-davidi",
    currentId: "5oQB2MZ7gmZXjdwFqSs4kl",
    desiredSlug: "neocaridina-davidi",
    currentSlug: "neocaridina-davidi-cherry",
  },
  {
    type: "invertebrate",
    desiredId: "invertebrate-vittina-natalensis",
    currentId: "5oQB2MZ7gmZXjdwFqSs8fJ",
    desiredSlug: "vittina-natalensis",
    currentSlug: "neritina-natalensis",
  },
  {
    type: "species",
    desiredId: "species-poecilia-sphenops",
    currentId: "PZ8Kai1VvEL468NS2LLaqK",
    desiredSlug: "poecilia-sphenops",
    currentSlug: "poecilia-sphenops-molly",
  },
]

// Every document deleted by the first merge pass. Restoring an older doc can
// still contain one of these refs, so remap them before createOrReplace.
const REFERENCE_REMAP = {
  "1z8rQFHeojDMTUo2hXSV4m": "ofTl1CTOUWuLwM28PxTEQ3",
  "species-poecilia-sphenops": "species-poecilia-sphenops",
  "PZ8Kai1VvEL468NS2LLaqK": "species-poecilia-sphenops",
  "coral-candy-cane-coral": "IlX7xILobrukz7d5Jng29O",
  "sebdKYryWZgYP2rm3or0mk": "IlX7xILobrukz7d5JnvhK2",
  "BruaGKYCGDRQjkiQDnlmlr": "PZ8Kai1VvEL468NS2LLdGW",
  "BruaGKYCGDRQjkiQDnlmrB": "IlX7xILobrukz7d5Jng2TG",
  "7kdig6Bk6SZq4GZkXcVaBK": "plant-rotala-rotundifolia",
  "invertebrate-neocaridina-davidi": "invertebrate-neocaridina-davidi",
  "5oQB2MZ7gmZXjdwFqSs4kl": "invertebrate-neocaridina-davidi",
  "invertebrate-vittina-natalensis": "invertebrate-vittina-natalensis",
  "5oQB2MZ7gmZXjdwFqSs8fJ": "invertebrate-vittina-natalensis",
  "sebdKYryWZgYP2rm3or1AM": "J1Tx0fWCuGNPno99A7KIq7",
  "problem-white-spot-disease": "J1Tx0fWCuGNPno99A7AE36",
}

const output = []
for (const pair of PAIRS) {
  const desired = backup.get(pair.desiredId)
  const current = await client.getDocument(pair.currentId)
  if (!desired) throw new Error(`Desired document missing from backup: ${pair.desiredId}`)
  if (!current) {
    const already = await client.getDocument(pair.desiredId)
    if (already?.slug?.current === pair.desiredSlug) {
      console.log(`Already corrected: ${pair.desiredSlug}`)
      continue
    }
    throw new Error(`Current document missing and desired not restored: ${pair.currentId}`)
  }

  let aliases = desired.aliases || []
  for (const value of [...(current.aliases || []), current.name, desired.name]) {
    if (value) aliases = appendUnique(aliases, value)
  }

  let restored = { ...desired, aliases }
  for (const [from, to] of Object.entries(REFERENCE_REMAP)) {
    restored = replaceReferences(restored, from, to).value
  }
  delete restored._rev
  delete restored._updatedAt

  await client.createOrReplace(restored)

  const referencing = await client.fetch(`*[references($id)]`, { id: pair.currentId })
  for (const doc of referencing) {
    const result = replaceReferences(doc, pair.currentId, pair.desiredId)
    if (!result.changed) continue
    const changed = changedTopLevelKeys(doc, result.value)
    await client
      .patch(doc._id)
      .set(Object.fromEntries(changed.map((key) => [key, result.value[key]])))
      .commit({ visibility: "sync" })
  }

  await client.delete(pair.currentId)

  const check = await client.getDocument(pair.desiredId)
  if (!check || check.slug?.current !== pair.desiredSlug) throw new Error(`Restore verification failed for ${pair.desiredId}`)
  const remaining = await client.fetch(`count(*[references($id)])`, { id: pair.currentId })
  if (remaining !== 0) throw new Error(`References remain to ${pair.currentId}: ${remaining}`)
  if (await client.getDocument(pair.currentId)) throw new Error(`Current document still exists: ${pair.currentId}`)

  output.push({
    type: pair.type,
    restoredId: pair.desiredId,
    restoredSlug: pair.desiredSlug,
    deletedId: pair.currentId,
    deletedSlug: pair.currentSlug,
    referencesRewritten: referencing.length,
    aliases,
  })
  console.log(`Restored ${pair.desiredSlug}; deleted ${pair.currentSlug}; refs ${referencing.length}`)
}

fs.writeFileSync(
  "report/master-audit-remediation/evidence/canonical-correction.json",
  JSON.stringify({ generatedAt: new Date().toISOString(), corrections: output }, null, 2)
)
