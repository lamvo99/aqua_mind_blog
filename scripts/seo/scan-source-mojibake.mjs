import fs from "node:fs"
import path from "node:path"
const roots = ["app", "lib", "components", "sanity", "scripts", "tests", "src"].filter((d) => fs.existsSync(d))
const exts = /\.(ts|tsx|js|mjs|cjs|json|md)$/
const re = /[\u00e2][\u20ac\u201a\u201e\u2020\u2021\u02c6\u2030\u0160\u2039\u0152\u017d\u2018\u2019\u201c\u201d\u2022\u2013\u2014\u02dc\u2122\u0161\u203a\u0153\u017e\u0178]|[\u00c3\u00c2][\u0080-\u00bf]|\uFFFD/g
const hits = []
function walk(p) {
  for (const e of fs.readdirSync(p, { withFileTypes: true })) {
    if (["node_modules", ".next", ".git", "dist"].includes(e.name)) continue
    const fp = path.join(p, e.name)
    if (e.isDirectory()) walk(fp)
    else if (exts.test(e.name)) {
      if (fp.replace(/\\/g, "/").includes("scripts/seo/")) continue
      const s = fs.readFileSync(fp, "utf8")
      const m = s.match(re)
      if (m) hits.push({ file: fp.replace(/\\/g, "/"), samples: [...new Set(m)], count: m.length })
    }
  }
}
for (const r of roots) walk(r)
fs.writeFileSync("reports/source-encoding-scan.json", JSON.stringify(hits, null, 1))
console.log("files with suspect encoding:", hits.length)
for (const h of hits.slice(0, 30)) console.log(h.file, JSON.stringify(h.samples))
