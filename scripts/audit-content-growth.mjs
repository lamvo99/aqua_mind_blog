import fs from "node:fs"
import { createClient } from "@sanity/client"

const env = {}
for (const line of fs.readFileSync(".env.local", "utf8").split(/\r?\n/)) {
  const m = line.match(/^\uFEFF?([A-Z0-9_]+)=(.*)$/)
  if (m) env[m[1]] = m[2].replace(/^["']|["']$/g, "")
}
const client = createClient({
  projectId: env.NEXT_PUBLIC_SANITY_PROJECT_ID,
  dataset: env.NEXT_PUBLIC_SANITY_DATASET,
  apiVersion: env.NEXT_PUBLIC_SANITY_API_VERSION || "2024-10-01",
  useCdn: false,
})
const posts = await client.fetch(`*[_type=="post" && defined(publishedAt)] | order(publishedAt desc) {
  _id, title, "slug": slug.current, excerpt, publishedAt, _updatedAt,
  "bodyText": pt::text(body),
  "links": count(body[].markDefs[_type=="link"]),
  "h2": count(body[_type=="block" && style=="h2"]),
  "h3": count(body[_type=="block" && style=="h3"]),
  "images": count(body[_type=="image"]),
  categories[]->{title}, tags, seo, "author": author->name
}`)
const rows = posts.map((p) => {
  const words = (p.bodyText || "").trim().split(/\s+/).filter(Boolean).length
  return {
    title: p.title,
    slug: p.slug,
    words,
    links: p.links || 0,
    h2: p.h2 || 0,
    h3: p.h3 || 0,
    images: p.images || 0,
    categories: (p.categories || []).map((c) => c.title).join(", "),
    tags: (p.tags || []).join(", "),
    hasSeoTitle: Boolean(p.seo?.metaTitle),
    hasSeoDescription: Boolean(p.seo?.metaDescription),
    updatedAt: p._updatedAt,
    author: p.author,
  }
})
const summary = {
  total: rows.length,
  thinUnder600: rows.filter((r) => r.words < 600).length,
  noInternalLinks: rows.filter((r) => r.links === 0).length,
  noH2: rows.filter((r) => r.h2 === 0).length,
  noSeoTitle: rows.filter((r) => !r.hasSeoTitle).length,
  noSeoDescription: rows.filter((r) => !r.hasSeoDescription).length,
  noAuthor: rows.filter((r) => !r.author).length,
}
fs.mkdirSync("report/content-growth-2026-12-03", { recursive: true })
fs.writeFileSync("report/content-growth-2026-12-03/article-audit.json", JSON.stringify({ summary, rows }, null, 2))
console.log(JSON.stringify(summary, null, 2))
console.log(rows.slice(0, 15).map((r) => `${r.words}w ${r.links}links h2=${r.h2} ${r.slug}`).join("\n"))
