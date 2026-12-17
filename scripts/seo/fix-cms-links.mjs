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

const FIXES = [
  ["https://www.aquamind.life/posts/what-is-biofilm-and-why-do-shrimp-need-it", "https://www.aquamind.life/posts/what-is-biofilm-and-why-shrimp-need-it"],
  ["/posts/what-is-biofilm-and-why-do-shrimp-need-it", "/posts/what-is-biofilm-and-why-shrimp-need-it"],
  ["/tools/water-test-interpreter", "/tools/aquarium-water-test-interpreter"],
  ["/problems/problem-high-nitrite", "/problems/high-nitrite"],
  ["/problems/problem-high-nitrate", "/problems/high-nitrate"],
]

const ids = [
  "b712d132-61bb-41e9-bb5d-cec62964eb0f",
  "29185395-aafd-44b6-bb37-3f489d604a56",
  "1b30922e-e84b-422a-9707-de765af85426",
  "invertebrate-neocaridina-davidi",
]

function replaceDeep(value, changes) {
  if (typeof value === "string") {
    let out = value
    for (const [from, to] of FIXES) out = out.split(from).join(to)
    if (out !== value) changes.push({ from: value, to: out })
    return out
  }
  if (Array.isArray(value)) return value.map((v) => replaceDeep(v, changes))
  if (value && typeof value === "object") {
    const out = {}
    for (const [k, v] of Object.entries(value)) out[k] = replaceDeep(v, changes)
    return out
  }
  return value
}

const logPath = "reports/sanity-mutations.jsonl"
const entries = []
for (const id of ids) {
  const doc = await client.getDocument(id)
  if (!doc) { console.log("missing", id); continue }
  const changes = []
  const next = replaceDeep(doc, changes)
  if (!changes.length) { console.log("nochange", id); continue }
  const topChanged = {}
  const beforeTop = {}
  for (const key of Object.keys(doc)) {
    if (key.startsWith("_")) continue
    if (JSON.stringify(doc[key]) !== JSON.stringify(next[key])) {
      topChanged[key] = next[key]
      beforeTop[key] = doc[key]
    }
  }
  const res = await client.patch(id).set(topChanged).commit()
  const entry = { timestamp: new Date().toISOString(), site: "aquamind.life", documentId: id, action: "patch", summary: "Fix broken internal link(s) in CMS content: biofilm slug typo / old paths", changedFields: Object.keys(topChanged), before: beforeTop, after: topChanged, resultRev: res._rev }
  entries.push(entry)
  console.log("patched", id, Object.keys(topChanged), "replacements", changes.length)
}
if (entries.length) fs.appendFileSync(logPath, entries.map((e) => JSON.stringify(e)).join("\n") + "\n")
console.log("mutations", entries.length)
