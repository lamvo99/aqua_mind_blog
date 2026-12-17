import fs from "node:fs"

const backupPath = process.argv[2]
const crawlPath = process.argv[3] || "reports/BASELINE-crawl-live.json"
const raw = fs.readFileSync(backupPath, "utf8").split(/\r?\n/).filter(Boolean).map((l) => JSON.parse(l))
const docs = raw.filter((d) => !d._id.startsWith("drafts."))
const crawl = JSON.parse(fs.readFileSync(crawlPath, "utf8"))

function collectText(v, out = []) {
  if (typeof v === "string") out.push(v)
  else if (Array.isArray(v)) for (const x of v) collectText(x, out)
  else if (v && typeof v === "object") {
    for (const [k, val] of Object.entries(v)) {
      if (["_id", "_rev", "_type", "_createdAt", "_updatedAt", "_system", "slug", "seo", "mainImage", "sources", "tags", "category", "author", "relatedPosts", "relatedGuides", "relatedPlants", "relatedArticles", "relatedMaterials", "relatedScapes", "relatedTools", "prerequisites", "aka"].includes(k)) continue
      if (k === "text") { if (typeof val === "string") out.push(val) }
      else collectText(val, out)
    }
  }
  return out
}
function docText(doc) {
  const parts = []
  const skip = new Set(["_id", "_rev", "_type", "_createdAt", "_updatedAt", "_system", "slug", "seo", "mainImage", "sources", "tags", "category", "author", "relatedPosts", "relatedGuides", "relatedPlants", "relatedArticles", "relatedMaterials", "relatedScapes", "relatedTools", "prerequisites", "alias", "aliases", "localNames", "synonyms", "compatibleSpecies", "incompatibleSpecies", "relatedProblems", "suitableEquipment", "aquariumStyle", "behaviorFlags"])
  const walk = (v) => {
    if (typeof v === "string") parts.push(v)
    else if (Array.isArray(v)) for (const x of v) walk(x)
    else if (v && typeof v === "object") for (const [k, val] of Object.entries(v)) if (!skip.has(k)) walk(val)
  }
  walk(doc)
  return parts.join(" ").replace(/\s+/g, " ").trim()
}
function words(text) {
  return (text.toLowerCase().match(/[a-z0-9]+/g) || [])
}
function shingles(text, n = 5) {
  const w = words(text)
  const s = new Set()
  for (let i = 0; i + n <= w.length; i++) s.add(w.slice(i, i + n).join(" "))
  return s
}
function jaccard(a, b) {
  if (!a.size || !b.size) return 0
  let inter = 0
  for (const x of a) if (b.has(x)) inter++
  return inter / (a.size + b.size - inter)
}
const hasKeyDeep = (obj, keys) => {
  let found = false
  const walk = (v) => {
    if (found || !v || typeof v !== "object") return
    for (const [k, val] of Object.entries(v)) {
      if (keys.includes(k) && val !== null && val !== undefined && !(Array.isArray(val) && !val.length)) { found = true; return }
      walk(val)
    }
  }
  walk(obj)
  return found
}
const REQUIRED = {
  species: ["scientificName", "sizeCm", "tankSizeMinL", "tempMinC", "tempMaxC", "phMin", "phMax", "ghMin", "ghMax", "diet", "temperament", "difficulty", "knowledgeBody", "mainImage"],
  plant: ["scientificName", "light", "co2", "placement", "propagation", "phMin", "phMax", "tempMinC", "tempMaxC", "growth", "knowledgeBody", "mainImage"],
  coral: ["scientificName", "coralType", "light", "flow", "placement", "aggression", "tempMinC", "tempMaxC", "knowledgeBody", "mainImage"],
  invertebrate: ["scientificName", "diet", "temperament", "difficulty", "tempMinC", "tempMaxC", "phMin", "phMax", "sizeCm", "knowledgeBody", "mainImage"],
  equipment: ["category", "excerpt", "tankSizeMinL", "pros", "cons"],
  problem: ["causes", "symptoms", "whatToCheck", "whatNotToDo", "relatedPosts", "relatedTools"],
}
const nonEmpty = (v) => v !== undefined && v !== null && v !== "" && !(Array.isArray(v) && v.length === 0)
const out = { generatedAt: new Date().toISOString(), templates: {} }
for (const type of Object.keys(REQUIRED)) {
  const list = docs.filter((d) => d._type === type)
  const req = REQUIRED[type]
  const perDoc = list.map((d) => {
    const text = docText(d)
    const w = words(text)
    return {
      id: d._id,
      slug: d.slug?.current,
      name: d.name || d.title,
      words: w.length,
      uniqueWords: new Set(w).size,
      missingFields: req.filter((k) => !nonEmpty(d[k])),
      hasSources: hasKeyDeep(d, ["sources", "careEvidence", "careBasis", "evidenceSources", "sourceRefs"]) || Array.isArray(d.sources) && d.sources.length > 0,
      hasMainImage: !!d.mainImage,
      hasSeo: !!d.seo,
      hasPublishedAt: !!d.publishedAt,
    }
  })
  const sample = perDoc.slice(0, 40)
  const docShingles = list.slice(0, 40).map((d) => shingles(docText(d)))
  const pairSims = []
  for (let i = 0; i < docShingles.length; i++) for (let j = i + 1; j < docShingles.length; j++) pairSims.push(jaccard(docShingles[i], docShingles[j]))
  pairSims.sort((a, b) => a - b)
  const median = pairSims.length ? pairSims[Math.floor(pairSims.length / 2)] : 0
  const max = pairSims.length ? pairSims[pairSims.length - 1] : 0
  // boilerplate: shingles appearing in >= 50% of sampled docs
  const freq = new Map()
  const sampledShingles = list.slice(0, 40).map((d) => shingles(docText(d)))
  for (const set of sampledShingles) for (const s of set) freq.set(s, (freq.get(s) || 0) + 1)
  const threshold = Math.max(2, Math.ceil(sampledShingles.length * 0.5))
  let totalSh = 0, boilerSh = 0
  for (const set of sampledShingles) { totalSh += set.size; for (const s of set) if ((freq.get(s) || 0) >= threshold) boilerSh++ }
  const boilerplatePct = totalSh ? boilerSh / totalSh : 0
  const missingFieldCount = perDoc.reduce((n, p) => n + p.missingFields.length, 0)
  const completeness = 1 - missingFieldCount / (list.length * req.length)
  const withSources = perDoc.filter((p) => p.hasSources).length
  const shortDocs = perDoc.filter((p) => p.uniqueWords < 250).length
  const medUnique = perDoc.map((p) => p.uniqueWords).sort((a, b) => a - b)[Math.floor(perDoc.length / 2)]
  let verdict = "HEALTHY"
  if (withSources === 0 || completeness < 0.8 || shortDocs / list.length > 0.3) verdict = "ENRICH"
  out.templates[type] = {
    pages: list.length,
    sampleSize: Math.min(40, list.length),
    medianWords: perDoc.map((p) => p.words).sort((a, b) => a - b)[Math.floor(list.length / 2)],
    medianUniqueWords: medUnique,
    minUniqueWords: Math.min(...perDoc.map((p) => p.uniqueWords)),
    maxUniqueWords: Math.max(...perDoc.map((p) => p.uniqueWords)),
    pctUnder250UniqueWords: +(shortDocs / list.length * 100).toFixed(1),
    medianSiblingJaccard5: +median.toFixed(3),
    maxSiblingJaccard5: +max.toFixed(3),
    avgBoilerplatePct: +(boilerplatePct * 100).toFixed(1),
    fieldCompletenessPct: +(completeness * 100).toFixed(1),
    pctWithSources: +(withSources / list.length * 100).toFixed(1),
    mainImagePct: +(perDoc.filter((p) => p.hasMainImage).length / list.length * 100).toFixed(1),
    missingFieldTop: Object.entries(perDoc.flatMap((p) => p.missingFields).reduce((a, k) => ((a[k] = (a[k] || 0) + 1), a), {})).sort((a, b) => b[1] - a[1]).slice(0, 8),
    verdict,
    examplesMissing: perDoc.filter((p) => p.missingFields.length).slice(0, 6).map((p) => ({ slug: p.slug, missing: p.missingFields })),
  }
}
fs.writeFileSync("reports/TEMPLATE-AUDIT.json", JSON.stringify(out, null, 1))
for (const [type, t] of Object.entries(out.templates)) {
  console.log(type, JSON.stringify({ pages: t.pages, medWords: t.medianWords, medUnique: t.medianUniqueWords, under250: t.pctUnder250UniqueWords, simMedian: t.medianSiblingJaccard5, simMax: t.maxSiblingJaccard5, boiler: t.avgBoilerplatePct, completeness: t.fieldCompletenessPct, sources: t.pctWithSources, image: t.mainImagePct, verdict: t.verdict }))
}
