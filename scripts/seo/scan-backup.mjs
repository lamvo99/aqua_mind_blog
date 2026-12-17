import fs from "node:fs"
const file = process.argv[2]
const raw = fs.readFileSync(file, "utf8").split(/\r?\n/).filter(Boolean).map((l) => JSON.parse(l))
const docs = raw.filter((d) => !d._id.startsWith("drafts."))
const MOJIBAKE = /â€|Ã[\x80-\xBF]|Â[\x80-\xBF]|�/g
const results = { mojibake: [], markdown: [], banned: [] }
const BANNED = /\b(delve|it's important to note|in today's fast-paced world|comprehensive guide|game-changer|unlock the|Lorem ipsum)\b/gi
function walkStrings(value, cb, path = "") {
  if (typeof value === "string") cb(value, path)
  else if (Array.isArray(value)) value.forEach((v, i) => walkStrings(v, cb, `${path}[${i}]`))
  else if (value && typeof value === "object") for (const [k, v] of Object.entries(value)) walkStrings(v, cb, path ? `${path}.${k}` : k)
}
for (const doc of docs) {
  const moji = [], md = [], banned = []
  walkStrings(doc, (s, p) => {
    const m = s.match(MOJIBAKE)
    if (m) moji.push({ path: p, samples: [...new Set(m)].slice(0, 5), excerpt: s.slice(Math.max(0, s.search(MOJIBAKE) - 30), s.search(MOJIBAKE) + 60) })
    if (/\\#/.test(s) || /(^|\n)\s*#{1,6}\s+\S/.test(s) || /```/.test(s) || /\*\*[^*]+\*\*/.test(s) || /\[[^\]]+\]\([^)]+\)/.test(s)) {
      const excerptMatch = s.match(/\\#|(^|\n)\s*#{1,6}\s+\S|```|\*\*[^*]+\*\*|\[[^\]]+\]\([^)]+\)/)
      const idx = excerptMatch?.index ?? 0
      md.push({ path: p, artifact: excerptMatch?.[0], excerpt: s.slice(Math.max(0, idx - 40), idx + 100) })
    }
    const b = s.match(BANNED)
    if (b) banned.push({ path: p, phrases: b, excerpt: s.slice(Math.max(0, s.search(BANNED) - 30), s.search(BANNED) + 60) })
  })
  if (moji.length) results.mojibake.push({ id: doc._id, type: doc._type, fields: moji })
  if (md.length) results.markdown.push({ id: doc._id, type: doc._type, fields: md })
  if (banned.length) results.banned.push({ id: doc._id, type: doc._type, fields: banned })
}
const countByType = (arr) => arr.reduce((a, x) => ((a[x.type] = (a[x.type] || 0) + 1), a), {})
const out = {
  totalDocs: raw.length,
  nonDraftDocs: docs.length,
  mojibake: { docs: results.mojibake.length, byType: countByType(results.mojibake), hits: results.mojibake },
  markdown: { docs: results.markdown.length, byType: countByType(results.markdown), hits: results.markdown },
  banned: { docs: results.banned.length, byType: countByType(results.banned), hits: results.banned.slice(0, 50) },
}
const outPath = process.argv[3]
if (outPath) fs.writeFileSync(outPath, JSON.stringify(out, null, 1))
console.log(JSON.stringify({ mojibake: { docs: out.mojibake.docs, byType: out.mojibake.byType }, markdown: { docs: out.markdown.docs, byType: out.markdown.byType }, banned: { docs: out.banned.docs, byType: out.banned.byType } }, null, 1))
