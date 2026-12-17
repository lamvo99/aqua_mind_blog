import fs from "node:fs"
import { createClient } from "@sanity/client"
import { buildReferenceEntries } from "./references-map.mjs"

for (const line of fs.readFileSync(".env.local", "utf8").split(/\r?\n/)) {
  const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/)
  if (m && !process.env[m[1]]) process.env[m[1]] = m[2].replace(/^["']|["']$/g, "")
}
const client = createClient({
  projectId: process.env.NEXT_PUBLIC_SANITY_PROJECT_ID || "zeohjejw",
  dataset: process.env.NEXT_PUBLIC_SANITY_DATASET || "production",
  apiVersion: process.env.NEXT_PUBLIC_SANITY_API_VERSION || "2024-01-01",
  token: process.env.SANITY_API_TOKEN,
  useCdn: false,
})

const docs = await client.fetch(`*[_type == "post" && !(_id in path("drafts.**"))]{_id, "slug": slug.current, references}`)
const log = []
for (const doc of docs) {
  const refs = buildReferenceEntries(doc.slug)
  if (!refs) {
    console.log("no mapping", doc._id, doc.slug)
    continue
  }
  if (JSON.stringify(doc.references || []) === JSON.stringify(refs)) {
    console.log("unchanged", doc.slug)
    continue
  }
  const res = await client.patch(doc._id).set({ references: refs }).commit()
  log.push({
    timestamp: new Date().toISOString(),
    site: "aquamind.life",
    documentId: doc._id,
    slug: doc.slug,
    action: "patch",
    summary: "Add verified References block (sources fetched HTTP 200 on 2026-12-17)",
    before: { references: doc.references || null },
    after: { references: refs },
    resultRev: res._rev,
  })
  console.log("patched", doc.slug, refs.length)
}
if (log.length) fs.appendFileSync("reports/sanity-mutations.jsonl", log.map((e) => JSON.stringify(e)).join("\n") + "\n")
console.log("mutations", log.length)
