import fs from "node:fs"
const d = JSON.parse(fs.readFileSync("reports/BASELINE-crawl-live.json", "utf8"))
const tools = d.results.filter((r) => r.url.includes("/tools/"))
const pill = fs.readFileSync("lib/tool-content.ts", "utf8")
const out = []
for (const t of tools) {
  const path = new URL(t.url).pathname
  const sample = (t.mainTextSample || "").toLowerCase()
  out.push({
    path,
    words: t.mainWordCount,
    tables: t.tables,
    h2: t.h2Count,
    jsonld: (t.jsonLd?.types || []).join(","),
    hasHowTo: (t.jsonLd?.types || []).includes("HowTo"),
    hasWebApp: (t.jsonLd?.types || []).includes("WebApplication"),
    hasFaqPage: (t.jsonLd?.types || []).includes("FAQPage"),
    h2Sample: (t.h2Sample || []).slice(0, 12),
  })
}
for (const f of fs.readdirSync("tests")) {
  if (!f.endsWith(".test.ts") && !f.endsWith(".test.tsx")) continue
  if (!/calculator|tool|dosing|water|compatibility|filter|finder|budget|sos|shell|tank|unit|reef/i.test(f)) continue
  const s = fs.readFileSync("tests/" + f, "utf8")
  console.log("TEST", f, "cases", (s.match(/\b(it|test)\(/g) || []).length)
}
console.log(JSON.stringify(out, null, 1))
