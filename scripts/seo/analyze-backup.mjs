import fs from "node:fs"
const file = process.argv[2]
const docs = fs.readFileSync(file, "utf8").split(/\r?\n/).filter(Boolean).map(JSON.parse)
const nonDraft = docs.filter((d) => !d._id.startsWith("drafts."))
const todoHits = []
for (const d of nonDraft) {
  const s = JSON.stringify(d)
  let idx = s.indexOf("TODO")
  if (idx >= 0) todoHits.push({ id: d._id, type: d._type, slug: d.slug?.current, excerpt: s.slice(Math.max(0, idx - 100), idx + 120) })
}
console.log("TODO hits:", JSON.stringify(todoHits, null, 1))

const posts = nonDraft.filter((d) => d._type === "post")
function textBlocks(body) {
  if (!Array.isArray(body)) return []
  return body.filter((b) => b._type === "block").map((b) => ({ style: b.style, text: (b.children || []).map((c) => c.text || "").join("") }))
}
const h1Posts = []
for (const p of posts) {
  const blocks = textBlocks(p.body)
  const h1s = blocks.filter((b) => b.style === "h1")
  if (h1s.length) h1Posts.push({ id: p._id, slug: p.slug?.current, status: p.status, title: p.title, h1s })
}
console.log("posts with h1 body blocks:", JSON.stringify(h1Posts, null, 1))
const artifactPosts = []
for (const p of posts) {
  for (const b of textBlocks(p.body)) {
    if (/\\#/.test(b.text) || /(^|\n)\s*#{1,6}\s+\S/.test(b.text) || /```/.test(b.text)) {
      artifactPosts.push({ id: p._id, slug: p.slug?.current, style: b.style, text: b.text.slice(0, 160) })
    }
  }
}
console.log("post markdown artifact blocks:", JSON.stringify(artifactPosts, null, 1))

const drafts = docs.filter((d) => d._id.startsWith("drafts."))
console.log("draft docs:", drafts.length, drafts.reduce((a, d) => ((a[d._type] = (a[d._type] || 0) + 1), a), {}))
