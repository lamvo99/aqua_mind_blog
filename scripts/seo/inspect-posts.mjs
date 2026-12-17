import fs from "node:fs"
const docs = fs.readFileSync(process.argv[2], "utf8").split(/\r?\n/).filter(Boolean).map((l) => JSON.parse(l)).filter((d) => d._type === "post" && !d._id.startsWith("drafts."))
const slugs = process.argv.slice(3)
const txt = (blocks) => Array.isArray(blocks) ? blocks.map((b) => (b.children || []).map((c) => c.text || "").join("")).filter(Boolean).join(" ").slice(0, 500) : ""
for (const slug of slugs) {
  const p = docs.find((d) => d.slug?.current === slug)
  if (!p) { console.log("MISSING", slug); continue }
  const h2 = (p.body || []).filter((b) => b._type === "block" && b.style === "h2").map((b) => (b.children || []).map((c) => c.text || "").join(""))
  console.log("\n===", slug, "id", p._id)
  console.log("title:", p.title)
  console.log("excerpt:", p.excerpt)
  console.log("seo:", JSON.stringify(p.seo))
  console.log("quickAnswer:", txt(p.quickAnswer))
  console.log("h2s:", h2.slice(0, 14).join(" | "))
  console.log("first h2 block:", JSON.stringify((p.body || []).find((b) => b._type === "block" && b.style === "h2")))
  console.log("first normal:", JSON.stringify((p.body || []).find((b) => b._type === "block" && (b.style || "normal") === "normal")))
}
