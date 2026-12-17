import fs from "node:fs"
const names = ["home", "magnesium", "species", "filter-finder", "problems-diagnose"]
const rows = []
for (const n of names) {
  const p = `reports/lighthouse-baseline-${n}.json`
  const j = JSON.parse(fs.readFileSync(p, "utf8"))
  const c = j.categories
  const a = j.audits
  const score = (k) => (c[k] && typeof c[k].score === "number" ? Math.round(c[k].score * 100) : "n/a")
  rows.push({ page: n, url: j.finalDisplayedUrl, perf: score("performance"), a11y: score("accessibility"), bp: score("best-practices"), seo: score("seo"), lcp: a["largest-contentful-paint"]?.displayValue, cls: a["cumulative-layout-shift"]?.displayValue, tbt: a["total-blocking-time"]?.displayValue, clsScore: a["cumulative-layout-shift"]?.score })
}
console.log(JSON.stringify(rows, null, 1))
fs.writeFileSync("reports/lighthouse-baseline-summary.json", JSON.stringify(rows, null, 1))
