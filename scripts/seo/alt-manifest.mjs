import fs from "node:fs"
const backupPath = process.argv[2]
const docs = fs.readFileSync(backupPath, "utf8").split(/\r?\n/).filter(Boolean).map((l) => JSON.parse(l)).filter((d) => !d._id.startsWith("drafts.") && d._type === "post")
const items = []
for (const p of docs) {
  const body = Array.isArray(p.body) ? p.body : []
  for (const b of body) {
    if (b._type === "image" && !(typeof b.alt === "string" && b.alt.trim()) && b.asset?._ref) {
      items.push({
        index: items.length + 1,
        docId: p._id,
        slug: p.slug?.current,
        postTitle: p.title,
        key: b._key,
        assetRef: b.asset._ref,
        caption: b.caption || "",
      })
    }
  }
}
fs.mkdirSync("reports/alt-manifest", { recursive: true })
fs.writeFileSync("reports/alt-manifest/manifest.json", JSON.stringify(items, null, 1))
console.log("missing alt", items.length)
for (const it of items.slice(0, 12)) console.log(it.index, it.slug, it.key, it.assetRef)
