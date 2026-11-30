#!/usr/bin/env node
/**
 * Local production-build smoke test for http://localhost:3001.
 * Usage: node scripts/audit/local-smoke.mjs > report/.../evidence/local-smoke.txt
 */
const BASE = process.env.SMOKE_BASE || "http://localhost:3001"

const ROUTES = [
  { path: "/", h1: "Aquascaping guides for a healthier aquarium" },
  { path: "/posts", h1: "All Articles" },
  { path: "/database", h1: "Database" },
  { path: "/wiki", h1: "Aquarium Wiki" },
  { path: "/finder", h1: "Aquarium Stocking Finder" },
  { path: "/tools", h1: "Aquarium Tools" },
  { path: "/tools/compatibility-checker", h1: "Fish Compatibility Checker" },
  { path: "/tools/aquarium-water-test-interpreter", h1: "Aquarium Water Test Interpreter" },
  { path: "/tools/aquarium-setup-cost-calculator", h1: "Aquarium Setup Cost Calculator" },
  { path: "/tools/stocking", h1: "Aquarium Stocking Review" },
  { path: "/problems/diagnose", h1: "Aquarium SOS" },
  { path: "/species", h1: "Fish" },
  { path: "/corals", h1: "Corals" },
  { path: "/plants", h1: "Plants" },
  { path: "/invertebrates", h1: "Invertebrates" },
  { path: "/equipment", h1: "Equipment" },
  { path: "/problems", h1: "Problems" },
  { path: "/inspiration", h1: "Inspiration" },
]

const failures = []
const lines = []
function check(condition, message) {
  if (!condition) failures.push(message)
  lines.push(`${condition ? "PASS" : "FAIL"} ${message}`)
}

for (const route of ROUTES) {
  const response = await fetch(`${BASE}${route.path}`, { redirect: "manual" })
  const html = await response.text()
  check(response.status === 200, `${route.path} status ${response.status}`)
  check(html.includes(`<h1`), `${route.path} has an H1`)
  check(html.toLowerCase().includes(route.h1.toLowerCase()), `${route.path} contains expected H1 text "${route.h1}"`)
  check(!/>\s*Loading (finder|species|wiki)/i.test(html), `${route.path} has no Loading placeholder`)
  check(!/https:\/\/aquamind\.life(?!\/)/.test(html), `${route.path} uses the www canonical host`)
  check(
    response.headers.get("x-content-type-options") === "nosniff",
    `${route.path} sends X-Content-Type-Options`
  )
  const canonical = html.match(/<link[^>]+rel="canonical"[^>]+href="([^"]+)"/i)?.[1]
  check(Boolean(canonical && canonical.startsWith("https://www.aquamind.life")), `${route.path} canonical starts with www`)
  lines.push(`  canonical: ${canonical || "(missing)"}`)
}

// Home metadata and social image.
{
  const html = await (await fetch(BASE)).text()
  check(!/<meta[^>]+name="keywords"/i.test(html), "home has no meta keywords")
  check(/<meta[^>]+property="og:image"[^>]+content="[^"]+"/i.test(html), "home has og:image")
  check(/<meta[^>]+name="twitter:card"[^>]+content="summary_large_image"/i.test(html), "home has twitter card")
  check(!/AquaMind BlogDiscover/.test(html), "home H1 is not concatenated with the tagline")
}

// Redirect normalization.
{
  const response = await fetch(`${BASE}/tools/setup-planner`, { redirect: "manual" })
  check([301, 302, 307, 308].includes(response.status), `/tools/setup-planner redirects (${response.status})`)
  check(
    (response.headers.get("location") || "").endsWith("/setup-planner"),
    `/tools/setup-planner location is /setup-planner (${response.headers.get("location")})`
  )

  const diagnostic = await fetch(`${BASE}/tools/diagnostic`, { redirect: "manual" })
  check(
    [301, 302, 307, 308].includes(diagnostic.status),
    `/tools/diagnostic redirects (${diagnostic.status})`
  )
  check(
    (diagnostic.headers.get("location") || "").endsWith("/problems/diagnose"),
    `/tools/diagnostic location is /problems/diagnose (${diagnostic.headers.get("location")})`
  )
}

// 404.
{
  const response = await fetch(`${BASE}/this-route-does-not-exist-xyz`, { redirect: "manual" })
  check(response.status === 404, `unknown route returns 404 (${response.status})`)
}

// Sitemap and robots.
{
  const sitemapResponse = await fetch(`${BASE}/sitemap.xml`)
  const xml = await sitemapResponse.text()
  const urls = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => match[1])
  check(sitemapResponse.status === 200, "sitemap returns 200")
  check(urls.length > 100, `sitemap contains URLs (${urls.length})`)
  check(urls.every((url) => url.startsWith("https://www.aquamind.life")), "all sitemap URLs use www")
  check(!urls.some((url) => url.includes("/tools/setup-planner")), "sitemap excludes redirect source")
  check(new Set(urls).size === urls.length, "sitemap URLs are unique")
  lines.push(`  sitemap URLs: ${urls.length}`)

  const robots = await (await fetch(`${BASE}/robots.txt`)).text()
  check(robots.includes("https://www.aquamind.life/sitemap.xml"), "robots points at the www sitemap")
  check(robots.includes("Disallow: /studio"), "robots disallows /studio")
}

console.log(lines.join("\n"))
console.log(`\n${failures.length === 0 ? "SMOKE PASS" : `SMOKE FAIL (${failures.length})`}`)
if (failures.length) {
  console.log(failures.map((failure) => ` - ${failure}`).join("\n"))
  process.exit(1)
}
