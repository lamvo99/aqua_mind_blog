import fs from "node:fs"
import { createClient } from "@sanity/client"
import { ALT_BY_INDEX } from "./alt-map.mjs"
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
const manifest = JSON.parse(fs.readFileSync("reports/alt-manifest/manifest.json", "utf8"))
const byDoc = new Map()
for (const it of manifest) {
  const alt = ALT_BY_INDEX[it.index]
  if (!alt) throw new Error("missing alt for " + it.index)
  if (!byDoc.has(it.docId)) byDoc.set(it.docId, [])
  byDoc.get(it.docId).push({ key: it.key, alt, index: it.index })
}
const log = []
for (const [docId, items] of byDoc) {
  const doc = await client.getDocument(docId)
  if (!doc) { console.log("missing doc", docId); continue }
  const keyMap = new Map(items.map((x) => [x.key, x.alt]))
  const beforeImgs = []
  const body = (doc.body || []).map((b) => {
    if (b._type === "image" && keyMap.has(b._key)) {
      beforeImgs.push({ key: b._key, alt: b.alt ?? null })
      return { ...b, alt: keyMap.get(b._key) }
    }
    return b
  })
  if (!beforeImgs.length) { console.log("no matching blocks", doc.slug); continue }
  const res = await client.patch(docId).set({ body }).commit()
  log.push({ timestamp: new Date().toISOString(), site: "aquamind.life", documentId: docId, slug: doc.slug?.current, action: "patch", summary: `Add descriptive alt text to ${beforeImgs.length} body image(s) after visual inspection`, before: beforeImgs, after: beforeImgs.map((x) => ({ key: x.key, alt: keyMap.get(x.key) })), resultRev: res._rev })
  console.log("patched", doc.slug?.current, beforeImgs.length)
}
if (log.length) fs.appendFileSync("reports/sanity-mutations.jsonl", log.map((e) => JSON.stringify(e)).join("\n") + "\n")
console.log("mutations", log.length)
