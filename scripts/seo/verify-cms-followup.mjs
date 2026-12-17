import fs from "node:fs"
import { createClient } from "@sanity/client"
for (const line of fs.readFileSync(".env.local", "utf8").split(/\r?\n/)) {
  const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/)
  if (m && !process.env[m[1]]) process.env[m[1]] = m[2].replace(/^["']|["']$/g, "")
}
const client = createClient({ projectId: process.env.NEXT_PUBLIC_SANITY_PROJECT_ID, dataset: process.env.NEXT_PUBLIC_SANITY_DATASET, apiVersion: process.env.NEXT_PUBLIC_SANITY_API_VERSION || "2024-01-01", token: process.env.SANITY_API_TOKEN, useCdn: false, perspective: "published" })
const posts = await client.fetch(`*[_type == "post"]{title,"slug":slug.current,status,publishedAt,references,body[]{_type,alt}}`)
const live = posts.filter((p) => p.publishedAt)
const refsOk = live.filter((p) => Array.isArray(p.references) && p.references.length > 0).length
const imgBlocks = posts.flatMap((p) => (p.body || []).filter((b) => b._type === "image").map((b) => ({ slug: p.slug, alt: b.alt })))
const missingAlt = imgBlocks.filter((b) => !(typeof b.alt === "string" && b.alt.trim())).length
const dbTypes = ["species", "plant", "coral", "invertebrate", "equipment", "problem"]
let dbTotal = 0, dbSources = 0
const byType = {}
for (const t of dbTypes) {
  const docs = await client.fetch(`*[_type == $t]{sources}`, { t })
  byType[t] = { total: docs.length, withSources: docs.filter((d) => Array.isArray(d.sources) && d.sources.length > 0).length }
  dbTotal += docs.length
  dbSources += byType[t].withSources
}
const draftStatus = live.filter((p) => p.status !== "published").map((p) => p.slug)
const titles = await client.fetch(`*[_type == "post" && defined(publishedAt)]{title,"slug":slug.current}`)
console.log(JSON.stringify({ postsTotal: posts.length, livePosts: live.length, liveWithReferences: refsOk, bodyImages: imgBlocks.length, bodyImagesMissingAlt: missingAlt, dbTotal, dbSources, byType, liveNonPublishedStatus: draftStatus, changedTitles: titles.filter((t) => ["the-nitrogen-cycle-the-foundation-of-every-aquarium", "low-tech-aquarium", "low-tech-aquarium-without-co2"].includes(t.slug)) }, null, 1))
