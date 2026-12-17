import fs from "node:fs"
const docs = fs.readFileSync(process.argv[2], "utf8").split(/\r?\n/).filter(Boolean).map((l) => JSON.parse(l)).filter((d) => !d._id.startsWith("drafts."))
const out = {}
for (const type of ["post", "guide", "article", "problem", "plant", "material", "scape"]) {
  const list = docs.filter((d) => d._type === type)
  let images = 0, withAlt = 0, withoutAlt = 0, withCaption = 0
  for (const d of list) {
    const blocks = Array.isArray(d.body) ? d.body : []
    for (const b of blocks) {
      if (b._type === "image") {
        images++
        if (typeof b.alt === "string" && b.alt.trim()) withAlt++; else withoutAlt++
        if (typeof b.caption === "string" && b.caption.trim()) withCaption++
      }
    }
    if (d.mainImage && typeof d.mainImage.alt === "string" && d.mainImage.alt.trim()) withAlt++
  }
  if (images || list.length) out[type] = { docs: list.length, bodyImages: images, withAlt, withoutAlt, withCaption }
}
console.log(JSON.stringify(out, null, 1))
