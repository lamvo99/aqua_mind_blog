import fs from "node:fs"
const BASE = "https://www.aquamind.life"
const d = JSON.parse(fs.readFileSync(process.argv[2] || "reports/BASELINE-crawl-live.json", "utf8"))
const norm = (u) => u.replace(/\/$/, "").replace(/^https?:\/\/(www\.)?aquamind\.life/, BASE)
const sitemap = new Set(d.results.map((r) => norm(r.url)))
const targets = new Set()
for (const r of d.results) for (const l of r.internalLinks || []) {
  const u = norm(l.startsWith("http") ? l : BASE + (l.startsWith("/") ? l : "/" + l))
  if (!u.startsWith(BASE)) continue
  targets.add(u)
}
const notInSitemap = [...targets].filter((u) => !sitemap.has(u))
const checked = []
for (const u of notInSitemap) {
  try {
    const res = await fetch(u, { redirect: "manual" })
    checked.push({ url: u, status: res.status, location: res.headers.get("location") || "" })
  } catch (e) {
    checked.push({ url: u, status: 0, error: String(e) })
  }
}
const broken = checked.filter((c) => c.status !== 200 && c.status !== 301 && c.status !== 302 && c.status !== 307 && c.status !== 308)
console.log(JSON.stringify({ sitemapUrls: sitemap.size, uniqueInternalTargets: targets.size, notInSitemap: notInSitemap.length, notInSitemapStatusCounts: checked.reduce((a, c) => ((a[c.status] = (a[c.status] || 0) + 1), a), {}), broken: broken.slice(0, 20), redirectTargets: checked.filter((c) => c.status >= 300 && c.status < 400).slice(0, 20) }, null, 1))
fs.writeFileSync("reports/internal-link-check.json", JSON.stringify({ checked, broken }, null, 1))
