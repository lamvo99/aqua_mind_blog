import fs from "node:fs"

const backupPath = process.argv[2]
const crawlPath = process.argv[3] || "reports/BASELINE-crawl-live.json"
const raw = fs.readFileSync(backupPath, "utf8").split(/\r?\n/).filter(Boolean).map((l) => JSON.parse(l))
const docs = raw.filter((d) => !d._id.startsWith("drafts."))
const crawl = JSON.parse(fs.readFileSync(crawlPath, "utf8"))
const tmpl = JSON.parse(fs.readFileSync("reports/TEMPLATE-AUDIT.json", "utf8"))
const results = crawl.results

const docByTypeSlug = new Map()
for (const d of docs) if (d.slug?.current) docByTypeSlug.set(`${d._type}:${d.slug.current}`, d)
const docByPostSlug = new Map(docs.filter((d) => d._type === "post").map((d) => [d.slug?.current, d]))

// inbound link graph over sitemap URLs
const norm = (u) => u.replace(/\/$/, "").replace(/^https?:\/\/(www\.)?aquamind\.life/, "https://www.aquamind.life")
const sitemapSet = new Set(results.map((r) => norm(r.url)))
const inbound = new Map()
for (const r of results) {
  for (const link of r.internalLinks || []) {
    const full = norm("https://www.aquamind.life" + (link.startsWith("/") ? link : "/" + link))
    if (sitemapSet.has(full) && full !== norm(r.url)) inbound.set(full, (inbound.get(full) || 0) + 1)
  }
}

function classify(url) {
  const p = new URL(url).pathname.split("/").filter(Boolean)
  if (!p.length) return { type: "home", template: "home" }
  const first = p[0]
  if (first === "posts") return p.length === 1 ? { type: "hub", template: "posts-hub" } : { type: "post", template: "article", slug: p[1] }
  if (["species", "plants", "corals", "invertebrates", "equipment", "problems"].includes(first)) {
    const tmap = { species: "species", plants: "plant", corals: "coral", invertebrates: "invertebrate", equipment: "equipment", problems: "problem" }
    return p.length === 1 ? { type: "hub", template: `${first}-hub` } : { type: tmap[first], template: `${tmap[first]}-detail`, slug: p[1] }
  }
  if (["category", "hubs", "collections", "learn", "styles", "inspiration", "authors"].includes(first)) {
    if (p.length === 1) return { type: "hub", template: `${first}-hub` }
    return { type: first === "authors" ? "author" : "collection", template: `${first}-detail`, slug: p[1] }
  }
  if (first === "tools") return p.length === 1 ? { type: "hub", template: "tools-hub" } : { type: "tool", template: "tool", slug: p[1] }
  return { type: "page", template: first }
}

const CLUSTER_RULES = [
  ["shrimp", /shrimp|neocaridina|biofilm|molt|molting/i],
  ["algae-pests", /algae|bba|diatom|spot-algae|pest|problem/i],
  ["saltwater-reef", /saltwater|reef|fowlr|live-rock|protein-skimmer|refractometer|hydrometer|salinity|soft-coral|zoanthid|hammer-coral|magnesium|coral|lps|sps|marine/i],
  ["aquascaping-nature", /aquascap|iwagumi|seiryu|amano|nature-aquarium|driftwood|depth|low-tech|planted|co2/i],
  ["water-parameters", /nitrogen|ammonia|nitrite|nitrate|ph-|ph\b|phosphate|tds|gh-kh|hardness|buffering|cloudy|new-tank|mini-cycle|water-change/i],
  ["beginner-setup", /beginner|first-aquarium|setup|budget|nano|checklist|food|filter|equipment|easiest/i],
]
function clusterFor(post) {
  const hay = `${post.slug?.current || ""} ${post.title || ""}`
  for (const [name, re] of CLUSTER_RULES) if (re.test(hay)) return name
  return "general"
}

function postScore(r, post, doc) {
  const tables = r.tables || 0
  const h2 = r.h2Count || 0
  const words = r.mainWordCount || 0
  const qa = Array.isArray(post?.quickAnswer) && post.quickAnswer.length ? 2 : 0
  const faqs = Array.isArray(post?.faqs) && post.faqs.length ? 2 : 0
  const hasH1Artifact = (r.h1Count || 0) !== 1
  const markdown = Object.values(r.markdownArtifacts || {}).some(Boolean)
  const internalOut = (r.internalLinks || []).filter((l) => l.startsWith("/posts/") || l.startsWith("/species/") || l.startsWith("/plants/") || l.startsWith("/corals/") || l.startsWith("/tools/") || l.startsWith("/equipment/")).length
  const inCount = inbound.get(norm(r.url)) || 0
  const areas = {}
  areas.intent = 15
  // No published post currently renders a verified references block.
  areas.accuracy = 6
  areas.infoGain = Math.min(15, 6 + (tables >= 1 ? 3 : 0) + (words >= 3000 ? 2 : 0) + (qa ? 2 : 0) + (faqs ? 2 : 0))
  areas.experience = 5
  areas.structure = Math.max(0, 8 + (tables >= 1 ? 1 : 0) + (h2 >= 5 ? 1 : 0) - (hasH1Artifact ? 4 : 0) - (markdown ? 3 : 0))
  areas.uniqueness = 7
  areas.internalLinking = Math.min(5, (inCount >= 5 ? 2 : inCount >= 1 ? 1 : 0) + (internalOut >= 3 ? 3 : internalOut >= 1 ? 2 : 0))
  areas.technical = 5 - (hasH1Artifact ? 2 : 0) - (markdown ? 3 : 0) - ((r.encodingIssues || []).length ? 2 : 0)
  areas.trust = (post?.author ? 2 : 0) + (post?.publishedAt ? 1 : 0) + (post?.updatedAt ? 1 : 0) + (post?.excerpt ? 1 : 0)
  areas.freshness = 4
  const score = Math.max(0, Math.min(100, Object.values(areas).reduce((a, b) => a + b, 0)))
  const verdict = score >= 80 ? "KEEP" : score >= 60 ? "IMPROVE" : score >= 40 ? "REWRITE" : "MERGE/NOINDEX/DELETE candidate"
  return { score, verdict, areas, cluster: clusterFor(post || {}), tables, h2, words, qa: qa > 0, faqs: faqs > 0, inCount, internalOut }
}

const rows = []
const postAudit = []
for (const r of results) {
  const c = classify(r.url)
  const slug = c.slug || new URL(r.url).pathname.split("/").filter(Boolean).pop() || "home"
  const keyMap = { post: "post", species: "species", plant: "plant", coral: "coral", invertebrate: "invertebrate", equipment: "equipment", problem: "problem", tool: "tool", collection: "collection", inspiration: "inspiration" }
  const doc = c.slug && keyMap[c.type] ? docByTypeSlug.get(`${keyMap[c.type]}:${c.slug}`) || (c.type === "post" ? docByPostSlug.get(c.slug) : null) : null
  const published = doc?.publishedAt || ""
  const modified = doc?.updatedAt || doc?._updatedAt || ""
  let audit = null
  let score = 70
  let verdict = "IMPROVE"
  if (c.type === "post") {
    audit = postScore(r, doc, doc)
    score = audit.score
    verdict = audit.verdict
    postAudit.push({
      url: r.url, slug: c.slug, id: doc?._id, title: r.title, status: doc?.status, publishedAt: published, updatedAt: modified,
      words: r.mainWordCount, h1Count: r.h1Count, tables: r.tables || 0, h2Count: r.h2Count || 0,
      hasQuickAnswer: audit.qa, faqs: audit.faqs, hasReferences: false, images: r.imageCount || 0,
      jsonLd: r.jsonLd?.types || [], cluster: audit.cluster, inboundLinks: audit.inCount, outboundKeyLinks: audit.internalOut,
      ...audit.areas, score, verdict,
    })
  } else {
    const t = tmpl.templates[c.type]
    if (t) {
      const words = r.mainWordCount || 0
      score = Math.round(35 + Math.min(20, words / 40) + t.fieldCompletenessPct * 0.2 - (t.pctWithSources === 0 ? 8 : 0) + (t.avgBoilerplatePct < 10 ? 4 : 0))
      score = Math.max(30, Math.min(78, score))
      verdict = score >= 60 ? "IMPROVE" : score >= 40 ? "REWRITE" : "MERGE/NOINDEX/DELETE candidate"
    } else if (c.type === "tool") {
      score = 72; verdict = "IMPROVE"
    } else if (c.type === "hub" || c.type === "page" || c.type === "home" || c.type === "author") {
      score = 76; verdict = "IMPROVE"
    }
  }
  rows.push({
    url: r.url, type: c.type, template: c.template, slug, title: r.title || "", published, modified,
    word_count: r.mainWordCount || 0, internal_links_in: inbound.get(norm(r.url)) || 0, internal_links_out: (r.internalLinks || []).length,
    gsc_clicks: "", gsc_impressions: "", gsc_avg_position: "", verdict, score,
    status: r.status, h1_count: r.h1Count, tables: r.tables || 0, has_references_heading: r.hasReferencesHeading ? "yes" : "no",
  })
}

const header = ["url", "type", "template", "slug", "title", "published", "modified", "word_count", "internal_links_in", "internal_links_out", "gsc_clicks", "gsc_impressions", "gsc_avg_position", "verdict", "score", "status", "h1_count", "tables", "has_references_heading"]
const esc = (v) => '"' + String(v ?? "").replace(/"/g, '""') + '"'
fs.writeFileSync("reports/INVENTORY.csv", [header, ...rows.map((r) => header.map((h) => r[h]))].map((row) => row.map(esc).join(",")).join("\n"))
fs.writeFileSync("reports/post-audit.json", JSON.stringify(postAudit, null, 1))

const byVerdict = {}
for (const r of rows) byVerdict[r.verdict] = (byVerdict[r.verdict] || 0) + 1
const postScores = postAudit.map((p) => p.score).sort((a, b) => a - b)
console.log(JSON.stringify({
  rows: rows.length,
  types: rows.reduce((a, r) => ((a[r.type] = (a[r.type] || 0) + 1), a), {}),
  verdicts: byVerdict,
  postAudit: { count: postAudit.length, min: postScores[0], median: postScores[Math.floor(postScores.length / 2)], max: postScores[postScores.length - 1], under60: postAudit.filter((p) => p.score < 60).length, clusters: postAudit.reduce((a, p) => ((a[p.cluster] = (a[p.cluster] || 0) + 1), a), {}) },
  duplicateTitleCount: rows.length - new Set(rows.map((r) => r.title)).size,
}, null, 1))
