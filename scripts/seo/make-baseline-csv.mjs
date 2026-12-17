import fs from "node:fs"
const d = JSON.parse(fs.readFileSync("reports/BASELINE-crawl-live.json", "utf8"))
const rows = [["url", "path_type", "status", "title", "canonical", "word_count", "h1_count", "tables", "has_references_heading", "jsonld_types"]]
for (const r of d.results) {
  const p = new URL(r.url).pathname.split("/").filter(Boolean)
  const t = p[0] || "home"
  rows.push([r.url, t, r.status, r.title || "", r.canonical || "", r.mainWordCount || 0, r.h1Count || 0, r.tables || 0, r.hasReferencesHeading ? "yes" : "no", (r.jsonLd?.types || []).join(";")])
}
const esc = (v) => '"' + String(v ?? "").replace(/"/g, '""') + '"'
fs.writeFileSync("reports/BASELINE-urls.csv", rows.map((r) => r.map(esc).join(",")).join("\n"))
console.log("wrote reports/BASELINE-urls.csv", rows.length - 1, "rows")
