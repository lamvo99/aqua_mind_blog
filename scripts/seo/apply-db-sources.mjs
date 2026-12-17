import fs from "node:fs"
import { createClient } from "@sanity/client"
import { SOURCES } from "./source-pool.mjs"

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

const accessedAt = "2026-12-17"
const entry = (id, supports) => {
  const s = SOURCES[id]
  if (!s) throw new Error("unknown source " + id)
  return { _key: id, title: s.title, publisher: s.publisher, url: s.url, accessedAt, supports }
}
const gbifCache = new Map()
async function gbifMatch(name) {
  if (!name) return null
  if (gbifCache.has(name)) return gbifCache.get(name)
  let result = null
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      const r = await fetch(`https://api.gbif.org/v1/species/match?name=${encodeURIComponent(name)}`, { signal: AbortSignal.timeout(20000) })
      if (r.ok) {
        const j = await r.json()
        if (j && j.usageKey && j.matchType && j.matchType !== "NONE") {
          result = { usageKey: j.usageKey, matchedName: j.canonicalName || j.scientificName, status: j.status || "", matchType: j.matchType, confidence: j.confidence }
        }
        break
      }
    } catch {
      await new Promise((res) => setTimeout(res, 800 * (attempt + 1)))
    }
  }
  gbifCache.set(name, result)
  return result
}

const docs = await client.fetch(`*[_type in ["species","plant","coral","invertebrate","equipment","problem"] && !(_id in path("drafts.**"))]{_id,_type,name,title,"slug":slug.current,scientificName,category,waterType,sources}`)
console.log("docs", docs.length)

// Resolve GBIF names with bounded concurrency
const names = [...new Set(docs.filter((d) => ["species", "plant", "coral", "invertebrate"].includes(d._type)).map((d) => d.scientificName).filter(Boolean))]
let cursor = 0
async function worker() {
  while (cursor < names.length) {
    const name = names[cursor++]
    await gbifMatch(name)
  }
}
await Promise.all(Array.from({ length: 6 }, worker))
console.log("gbif names", names.length, "matched", [...gbifCache.values()].filter(Boolean).length)

const EQUIP_SOURCES = {
  Filter: ["osu-nitrification", "merck-management"],
  Pump: ["merck-management"],
  Heater: ["merck-home"],
  Light: ["ada-guide", "tropica-guides"],
  "CO₂ System": ["ada-guide", "pmc-aquatic-plants"],
  Substrate: ["tropica-guides"],
  "Test Kit": ["merck-ranges", "osu-water-quality"],
  Other: ["merck-home", "rspca-aquarium"],
}
const PROBLEM_SOURCES = {
  water: ["merck-environmental", "osu-water-quality"],
  fish: ["merck-management", "merck-environmental"],
  coral: ["noaa-coral-reefs", "pmc-coral-alkalinity"],
  algae: ["pennstate-algae", "epa-nutrients"],
  plants: ["pmc-aquatic-plants", "tropica-guides"],
  pest: ["merck-management", "rspca-water-quality"],
  equipment: ["merck-home", "osu-nitrification"],
}

const unmatched = []
const nextByDoc = new Map()
for (const d of docs) {
  let list = []
  if (["species", "plant", "coral", "invertebrate"].includes(d._type)) {
    const m = await gbifMatch(d.scientificName)
    if (m) {
      list.push({
        _key: `gbif-${m.usageKey}`,
        title: `GBIF Backbone Taxonomy: ${m.matchedName}`,
        publisher: "GBIF Secretariat",
        url: `https://www.gbif.org/species/${m.usageKey}`,
        accessedAt,
        supports: `Scientific name / taxonomy (GBIF ${String(m.matchType).toLowerCase()} match${m.status ? ", " + m.status.toLowerCase() : ""})`,
      })
    } else {
      unmatched.push({ _id: d._id, type: d._type, name: d.name, scientificName: d.scientificName })
    }
    if (d._type === "species") list.push(entry("merck-home", "General aquarium fish care background (not species-specific)"))
    if (d._type === "species" && d.waterType === "saltwater") list.push(entry("noaa-salinity", "General marine salinity background (not species-specific)"))
    if (d._type === "plant") list.push(entry("tropica-guides", "General planted-aquarium plant care background (not species-specific)"))
    if (d._type === "coral") list.push(entry("noaa-coral-reefs", "General coral biology background (not species-specific)"))
    if (d._type === "invertebrate") list.push(entry("merck-home", "General aquarium animal care background (not species-specific)"))
  } else if (d._type === "equipment") {
    const ids = EQUIP_SOURCES[d.category] || EQUIP_SOURCES.Other
    list = ids.map((id) => entry(id, "General background for this equipment category (not product-specific)"))
  } else if (d._type === "problem") {
    const ids = PROBLEM_SOURCES[d.category] || ["merck-management"]
    list = ids.map((id) => entry(id, "General background for this problem category (not a claim-by-claim citation)"))
  }
  // dedupe by URL
  const seen = new Set()
  list = list.filter((x) => (seen.has(x.url) ? false : (seen.add(x.url), true)))
  nextByDoc.set(d._id, { doc: d, list })
}

const log = []
const ids = [...nextByDoc.keys()]
let c2 = 0
async function patcher() {
  while (c2 < ids.length) {
    const id = ids[c2++]
    const { doc, list } = nextByDoc.get(id)
    if (!list.length) continue
    if (JSON.stringify(doc.sources || []) === JSON.stringify(list)) continue
    try {
      const res = await client.patch(id).set({ sources: list }).commit()
      log.push({
        timestamp: new Date().toISOString(),
        site: "aquamind.life",
        documentId: id,
        documentType: doc._type,
        slug: doc.slug,
        action: "patch",
        summary: "Add verified source list (GBIF taxonomy and/or general background reference); scope stated per source",
        before: { sources: doc.sources || null },
        after: { sources: list },
        resultRev: res._rev,
      })
    } catch (e) {
      console.error("patch failed", id, String(e).slice(0, 120))
    }
  }
}
await Promise.all(Array.from({ length: 8 }, patcher))
if (log.length) fs.appendFileSync("reports/sanity-mutations.jsonl", log.map((e) => JSON.stringify(e)).join("\n") + "\n")
const summary = {
  generatedAt: new Date().toISOString(),
  docs: docs.length,
  patched: log.length,
  byType: log.reduce((a, e) => ((a[e.documentType] = (a[e.documentType] || 0) + 1), a), {}),
  gbifNames: names.length,
  gbifMatched: [...gbifCache.values()].filter(Boolean).length,
  gbifUnmatched: unmatched,
  sourceCounts: log.reduce((a, e) => { for (const s of e.after.sources) a[s.url] = (a[s.url] || 0) + 1; return a }, {}),
}
fs.writeFileSync("reports/db-sources-report.json", JSON.stringify(summary, null, 1))
console.log(JSON.stringify({ docs: summary.docs, patched: summary.patched, byType: summary.byType, gbifNames: summary.gbifNames, gbifMatched: summary.gbifMatched, unmatched: unmatched.length }, null, 1))
