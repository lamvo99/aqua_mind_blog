const BASE = "https://www.aquamind.life"
const checks = [
  { path: "/", must: ["AquaMind"], types: ["WebSite", "Organization"] },
  { path: "/posts/live-rock-saltwater-aquarium", must: ["What Is Live Rock?"], h1: 1, noText: ["####"] },
  { path: "/posts/magnesium-in-reef-tank", must: ["Hypothetical Calculation"], h1: 1, noText: ["####"] },
  { path: "/posts/how-to-cycle-a-shrimp-tank", must: ["shrimp"], h1: 1 },
  { path: "/posts/essential-minerals-for-aquarium-shrimp", must: ["shrimp"], h1: 1 },
  { path: "/invertebrates/neocaridina-davidi", must: ["Neocaridina"], h1: 1 },
  { path: "/tools/aquarium-water-test-interpreter", must: ["Water"], h1: 1 },
  { path: "/tools/filter-finder", must: ["Filter"], h1: 1 },
  { path: "/problems/diagnose", must: ["SOS"], h1: 1 },
  { path: "/hubs/water-parameters", must: ["Water"], h1: 1 },
  { path: "/species/iridescent-shark", must: ["Iridescent Shark"], h1: 1 },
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
    const hasFaqPage = /"@type":"FAQPage"/.test(html) || /"@type":\s*"FAQPage"/.test(html)
    const issues = []
    if (res.status !== 200) issues.push("status " + res.status)
    const expectedCanonical = "https://www.aquamind.life" + (c.path === "/" ? "" : c.path)
    if (canonical !== expectedCanonical) issues.push("canonical " + canonical)
    if (noindex) issues.push("noindex")
    if (c.h1 && h1 !== c.h1) issues.push("h1=" + h1)
    if (hasFaqPage) issues.push("FAQPage present")
    for (const m of c.must || []) if (!html.toLowerCase().includes(m.toLowerCase())) issues.push("missing text " + m)
    for (const n of c.noText || []) if (html.includes(n)) issues.push("forbidden text " + n)
    if (issues.length) failed++
    out.push({ path: c.path, status: res.status, h1, canonical, issues })
  } catch (e) {
    failed++
    out.push({ path: c.path, status: 0, issues: [String(e)] })
  }
}
// broken link targets
for (const p of ["/tools/water-test-interpreter", "/posts/what-is-biofilm-and-why-do-shrimp-need-it", "/posts/what-is-biofilm-and-why-shrimp-need-it"]) {
  const res = await fetch(BASE + p, { redirect: "manual" })
  out.push({ path: p, linkCheckStatus: res.status })
}
console.log(JSON.stringify({ checkedAt: new Date().toISOString(), failed, out }, null, 1))
process.exit(failed ? 1 : 0)
