import fs from "node:fs"
import { createClient } from "@sanity/client"

for (const line of fs.readFileSync(".env.local", "utf8").split(/\r?\n/)) {
  const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/)
  if (m && !process.env[m[1]]) process.env[m[1]] = m[2].replace(/^["']|["']$/g, "")
}
const projectId = process.env.NEXT_PUBLIC_SANITY_PROJECT_ID || "zeohjejw"
const dataset = process.env.NEXT_PUBLIC_SANITY_DATASET || "production"
const apiVersion = process.env.NEXT_PUBLIC_SANITY_API_VERSION || "2024-01-01"
const token = process.env.SANITY_API_TOKEN
if (!token) throw new Error("SANITY_API_TOKEN missing")
const client = createClient({ projectId, dataset, apiVersion, token, useCdn: false })

const logPath = "reports/sanity-mutations.jsonl"
const entries = []
const now = new Date().toISOString()

async function patchDoc(id, mutate, summary) {
  const before = await client.getDocument(id)
  if (!before) throw new Error("Document not found: " + id)
  const res = mutate(before)
  if (!res || !res.changed) {
    console.log("skip", id, summary)
    return false
  }
  const after = await client.patch(id).set(res.set).commit({ autoGenerateArrayKeys: false })
  entries.push({ timestamp: now, site: "aquamind.life", documentId: id, action: "patch", summary, before: res.before, after: res.after, resultRev: after._rev })
  console.log("patched", id, summary)
  return true
}

// 1. Magnesium article: convert literal markdown heading text into a real h3 block.
await patchDoc(
  "29d36bc8-9a96-447b-82e3-2a348a55da54",
  (doc) => {
    const body = Array.isArray(doc.body) ? doc.body : []
    const idx = body.findIndex((b) => b?._type === "block" && (b.children || []).some((c) => /^\s*####\s*Hypothetical Calculation/i.test(c.text || "")))
    if (idx < 0) return { changed: false }
    const before = JSON.parse(JSON.stringify(body[idx]))
    const updated = body.map((b, i) => {
      if (i !== idx) return b
      return { ...b, style: "h3", children: (b.children || []).map((c) => ({ ...c, text: (c.text || "").replace(/^\s*####\s*/, "") })) }
    })
    return { changed: true, set: { body: updated }, before, after: updated[idx] }
  },
  "Convert literal markdown heading '#### Hypothetical Calculation — For Illustration Only' to native h3 block (R4 / Phase 2 markdown artifact fix)"
)

// 2. Live Rock article: remove duplicate H1 block at start of body (page already renders the title as H1).
await patchDoc(
  "19a02b1e-19ee-4e4f-9412-0bba5ac0074a",
  (doc) => {
    const body = Array.isArray(doc.body) ? doc.body : []
    if (!body.length) return { changed: false }
    const first = body[0]
    const firstText = (first?.children || []).map((c) => c.text || "").join("").trim()
    if (first?.style !== "h1" || firstText.toLowerCase() !== String(doc.title || "").trim().toLowerCase()) return { changed: false }
    const updated = body.slice(1)
    return { changed: true, set: { body: updated }, before: first, after: null }
  },
  "Remove duplicate H1 body block that matches the article title (one-H1-per-page audit fix)"
)

if (entries.length) fs.appendFileSync(logPath, entries.map((e) => JSON.stringify(e)).join("\n") + "\n")
console.log("mutations logged:", entries.length)
