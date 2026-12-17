const BASE = "https://www.aquamind.life"
const checks = [
  { path: "/posts/magnesium-in-reef-tank", markers: ["article-references", "gbif.org", "References"], title: "Magnesium in Reef Tanks" },
  { path: "/posts/live-rock-saltwater-aquarium", markers: ["article-references", "gbif.org"], h1: 1 },
  { path: "/posts/the-nitrogen-cycle-the-foundation-of-every-aquarium", markers: ["Nitrogen Cycle in a New Tank: Steps, Testing"], titleIncludes: "Nitrogen Cycle in a New Tank" },
  { path: "/posts/low-tech-aquarium", markers: ["Low-Tech Planted Aquarium Setup"], titleIncludes: "Low-Tech Planted Aquarium Setup" },
  { path: "/posts/low-tech-aquarium-without-co2", markers: ["Low-Tech Aquarium Without CO"], titleIncludes: "Low-Tech Aquarium Without CO" },
  { path: "/species/iridescent-shark", markers: ["record-sources", "gbif.org", "Sources"] },
  { path: "/plants/anubias-nana-petite", markers: ["record-sources"] },
  { path: "/corals/pocillopora", markers: ["record-sources"] },
  { path: "/invertebrates/neocaridina-davidi", markers: ["record-sources"] },
  { path: "/equipment/co2-diffuser", markers: ["record-sources"] },
  { path: "/problems/hydra-infestation", markers: ["record-sources"] },
  { path: "/hubs/saltwater-reef", markers: ["Saltwater & reef"], h1: 1, minPostLinks: 6 },
  { path: "/hubs/shrimp", markers: ["Freshwater shrimp"], h1: 1, minPostLinks: 4 },
]
const out = []
let failed = 0
for (const c of checks) {
  try {
    const res = await fetch(BASE + c.path, { headers: { "Cache-Control": "no-cache" } })
    const html = await res.text()
    const canonical = html.match(/<link[^>]+rel="canonical"[^>]+href="([^"]+)"/i)?.[1] || ""
    const noindex = /<meta[^>]+name="robots"[^>]+content="[^"]*noindex/i.test(html)
    const h1 = (html.match(/<h1\b/gi) || []).length
    const issues = []
    if (res.status !== 200) issues.push("status " + res.status)
    const expectedCanonical = "https://www.aquamind.life" + c.path
    if (canonical !== expectedCanonical) issues.push("canonical " + canonical)
    if (noindex) issues.push("noindex")
    if (c.h1 && h1 !== c.h1) issues.push("h1=" + h1)
    for (const m of c.markers || []) if (!html.includes(m)) issues.push("missing " + m)
    if (c.titleIncludes) {
      const t = (html.match(/<title>([^<]*)<\/title>/i) || [])[1] || ""
      if (!t.includes(c.titleIncludes)) issues.push("title=" + t)
    }
    if (c.minPostLinks) {
      const n = new Set([...html.matchAll(/href="(\/posts\/[^"]+)"/g)].map((m) => m[1])).size
      if (n < c.minPostLinks) issues.push("postLinks=" + n)
    }
    if (issues.length) failed++
    out.push({ path: c.path, status: res.status, h1, issues })
  } catch (e) {
    failed++
    out.push({ path: c.path, status: 0, issues: [String(e)] })
  }
}
const sitemap = await (await fetch(BASE + "/sitemap.xml")).text()
const locs = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1])
const sitemapChecks = { count: locs.length, saltwaterHub: locs.some((u) => u.endsWith("/hubs/saltwater-reef")), shrimpHub: locs.some((u) => u.endsWith("/hubs/shrimp")) }
console.log(JSON.stringify({ checkedAt: new Date().toISOString(), failed, sitemapChecks, out }, null, 1))
process.exit(failed || !sitemapChecks.saltwaterHub || !sitemapChecks.shrimpHub ? 1 : 0)
