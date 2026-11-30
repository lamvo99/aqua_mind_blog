import fs from "node:fs"
import { createClient } from "@sanity/client"
import { TAXONOMY_TARGETS, TEXT_FIXES, SCIENTIFIC_NAME_FIXES } from "../../lib/migrations/remediation.ts"

const env = {}
for (const line of fs.readFileSync(".env.local", "utf8").split(/\r?\n/)) {
  const m = line.match(/^\uFEFF?([A-Z0-9_]+)=(.*)$/)
  if (m) env[m[1]] = m[2].replace(/^["']|["']$/g, "")
}
const client = createClient({
  projectId: env.NEXT_PUBLIC_SANITY_PROJECT_ID,
  dataset: env.NEXT_PUBLIC_SANITY_DATASET,
  apiVersion: "2024-10-01",
  useCdn: false,
  token: env.SANITY_API_TOKEN,
})

const failures = []
const redirects = JSON.parse(fs.readFileSync("lib/remediation-redirects.json", "utf8"))
for (const redirect of redirects) {
  const oldSlug = redirect.source.split("/").pop()
  const newSlug = redirect.destination.split("/").pop()
  const oldDoc = await client.fetch(`*[slug.current == $slug][0]{_id}`, { slug: oldSlug })
  const newDoc = await client.fetch(`*[slug.current == $slug][0]{_id}`, { slug: newSlug })
  if (oldDoc) failures.push(`old slug still exists: ${oldSlug} (${oldDoc._id})`)
  if (!newDoc) failures.push(`redirect target missing: ${newSlug}`)
}

for (const fix of TEXT_FIXES) {
  const doc = await client.fetch(`*[slug.current == $slug][0]{_id,${fix.field}}`, { slug: fix.slug })
  if (!doc) {
    failures.push(`text fix target missing: ${fix.slug}`)
    continue
  }
  const value = doc[fix.field] || ""
  if (value.includes(fix.from) || !value.includes(fix.to)) {
    failures.push(`text fix mismatch: ${fix.slug}.${fix.field}`)
  }
}
for (const fix of SCIENTIFIC_NAME_FIXES) {
  const doc = await client.fetch(`*[slug.current == $slug][0]{_id,scientificName}`, { slug: fix.slug })
  if (!doc) failures.push(`name fix target missing: ${fix.slug}`)
  else if (doc.scientificName !== fix.to) failures.push(`name fix mismatch: ${fix.slug}`)
}
const TAXONOMY_SLUG_MAP = {
  "problem-coral-bleaching": "coral-bleaching",
  "problem-brown-jelly-disease": "brown-jelly-disease",
  "problem-rapid-tissue-necrosis-rtn": "rapid-tissue-necrosis-rtn",
  "problem-slow-tissue-necrosis-stn": "slow-tissue-necrosis-stn",
  "problem-aiptasia-infestation": "aiptasia-infestation",
}
for (const [oldSlug, category] of Object.entries(TAXONOMY_TARGETS)) {
  const slug = TAXONOMY_SLUG_MAP[oldSlug] || oldSlug
  const doc = await client.fetch(`*[slug.current == $slug][0]{_id,category}`, { slug })
  if (!doc) failures.push(`taxonomy target missing: ${slug}`)
  else if (doc.category !== category) failures.push(`taxonomy mismatch: ${slug} is ${doc.category}, expected ${category}`)
}

const corrected = [
  ["invertebrate-neocaridina-davidi", "neocaridina-davidi"],
  ["invertebrate-vittina-natalensis", "vittina-natalensis"],
  ["species-poecilia-sphenops", "poecilia-sphenops"],
]
for (const [id, slug] of corrected) {
  const doc = await client.getDocument(id)
  if (!doc) failures.push(`corrected canonical missing: ${id}`)
  else if (doc.slug?.current !== slug) failures.push(`corrected slug mismatch: ${id}`)
}

const deletedIds = [
  "5oQB2MZ7gmZXjdwFqSs4kl",
  "5oQB2MZ7gmZXjdwFqSs8fJ",
  "PZ8Kai1VvEL468NS2LLaqK",
  "1z8rQFHeojDMTUo2hXSV4m",
  "coral-candy-cane-coral",
  "sebdKYryWZgYP2rm3or0mk",
  "BruaGKYCGDRQjkiQDnlmlr",
  "BruaGKYCGDRQjkiQDnlmrB",
  "7kdig6Bk6SZq4GZkXcVaBK",
  "sebdKYryWZgYP2rm3or1AM",
  "problem-white-spot-disease",
]
for (const id of deletedIds) {
  if (await client.getDocument(id)) failures.push(`deleted document still exists: ${id}`)
  const refs = await client.fetch(`count(*[references($id)])`, { id })
  if (refs !== 0) failures.push(`references remain to ${id}: ${refs}`)
}

const output = { generatedAt: new Date().toISOString(), redirects: redirects.length, failures }
fs.writeFileSync("report/master-audit-remediation/evidence/data-verification.json", JSON.stringify(output, null, 2))
console.log(failures.length ? `FAIL (${failures.length})` : "DATA VERIFICATION PASS")
for (const failure of failures) console.log(` - ${failure}`)
if (failures.length) process.exit(1)
