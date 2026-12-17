import fs from "node:fs"
const items = JSON.parse(fs.readFileSync("reports/alt-manifest/manifest.json", "utf8"))
let cursor = 0
async function worker() {
  while (cursor < items.length) {
    const it = items[cursor++]
    const out = `reports/alt-manifest/thumbs/${it.index}.jpg`
    if (fs.existsSync(out) && fs.statSync(out).size > 1000) continue
    const ref = it.assetRef.replace(/^image-/, "")
    const name = ref.replace(/-(\d+x\d+)-(png|jpg|jpeg|webp)$/, "-$1.$2")
    const url = `https://cdn.sanity.io/images/zeohjejw/production/${name}?w=520&fm=jpg&q=72`
    try {
      const r = await fetch(url, { headers: { "User-Agent": "Mozilla/5.0" } })
      if (!r.ok) throw new Error("HTTP " + r.status)
      fs.writeFileSync(out, Buffer.from(await r.arrayBuffer()))
      console.log(it.index, "ok")
    } catch (e) {
      console.log(it.index, "FAIL", String(e))
    }
  }
}
await Promise.all(Array.from({ length: 10 }, worker))
console.log("done", fs.readdirSync("reports/alt-manifest/thumbs").filter((f) => f.endsWith(".jpg")).length)
