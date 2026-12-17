import fs from "node:fs"
const file = process.argv[2]
const type = process.argv[3]
const docs = fs.readFileSync(file, "utf8").split(/\r?\n/).filter(Boolean).map((l) => JSON.parse(l)).filter((d) => !d._id.startsWith("drafts.") && d._type === type)
console.log("count", docs.length)
const summary = (v, depth = 0) => {
  if (v === null || v === undefined) return v
  if (typeof v === "string") return v.slice(0, 100)
  if (Array.isArray(v)) return `[${v.length}]` + (v.length ? ` first=${JSON.stringify(summary(v[0], depth + 1)).slice(0, 300)}` : "")
  if (typeof v === "object") {
    if (depth > 2) return "{...}"
    return Object.fromEntries(Object.entries(v).map(([k, val]) => [k, summary(val, depth + 1)]))
  }
  return v
}
console.log(JSON.stringify(summary(docs[0]), null, 1).slice(0, 5000))
const sysKeys = new Set()
for (const d of docs) for (const k of Object.keys(d._system || {})) sysKeys.add(k)
console.log("_system keys", [...sysKeys])
console.log("fields presence", Object.fromEntries([...new Set(docs.flatMap((d) => Object.keys(d)))].map((k) => [k, docs.filter((d) => d[k] !== undefined && d[k] !== null && !(Array.isArray(d[k]) && !d[k].length)).length])))
