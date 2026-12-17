import fs from "node:fs"
import { createClient } from "@sanity/client"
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
const ids = ["f8d9a1bd-648b-4356-8fbd-b1aed1c95496", "ed1afb26-c583-4683-abb4-9b38a3064968"]
const log = []
for (const id of ids) {
  const doc = await client.getDocument(id)
  if (!doc) continue
  if (doc.status === "published") { console.log("already", id); continue }
  const res = await client.patch(id).set({ status: "published" }).commit()
  log.push({ timestamp: new Date().toISOString(), site: "aquamind.life", documentId: id, slug: doc.slug?.current, action: "patch", summary: "Set status to published to match live state (publishedAt already set and URL already 200; preserves publishedAt)", before: { status: doc.status, publishedAt: doc.publishedAt }, after: { status: "published", publishedAt: doc.publishedAt }, resultRev: res._rev })
  console.log("published status", id, doc.slug?.current)
}
if (log.length) fs.appendFileSync("reports/sanity-mutations.jsonl", log.map((e) => JSON.stringify(e)).join("\n") + "\n")
console.log("mutations", log.length)
