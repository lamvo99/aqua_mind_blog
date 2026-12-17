import fs from "node:fs"
const file = process.argv[2]
const docs = fs.readFileSync(file, "utf8").split(/\r?\n/).filter(Boolean).map((l) => JSON.parse(l)).filter((d) => !d._id.startsWith("drafts."))
const types = ["post", "species", "plant", "coral", "invertebrate", "equipment", "problem", "category", "inspiration", "tool", "collection", "author"]
for (const type of types) {
  const list = docs.filter((d) => d._type === type)
  if (!list.length) continue
  const sample = list[0]
  const keys = [...new Set(list.flatMap((d) => Object.keys(d)))]
  console.log(`\n=== ${type} (${list.length}) keys: ${keys.join(", ")}`)
  const preview = {}
  for (const [k, v] of Object.entries(sample)) {
    if (["_id", "_type", "_rev", "_createdAt", "_updatedAt", "body"].includes(k)) continue
    preview[k] = typeof v === "string" ? v.slice(0, 60) : Array.isArray(v) ? `[${v.length}]` : typeof v === "object" && v ? "{...}" : v
  }
  console.log(JSON.stringify({ _id: sample._id, title: sample.title, name: sample.name, slug: sample.slug, status: sample.status, publishedAt: sample.publishedAt, preview }, null, 1).slice(0, 2200))
}
