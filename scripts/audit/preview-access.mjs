#!/usr/bin/env node
/**
 * Preview access check using the Vercel automation bypass secret.
 * The secret is read from VERCEL_AUTOMATION_BYPASS_SECRET and never printed.
 *
 * Usage:
 *   SMOKE_BASE=https://<preview>.vercel.app node scripts/audit/preview-access.mjs
 */
const BASE = process.env.SMOKE_BASE
const SECRET = process.env.VERCEL_AUTOMATION_BYPASS_SECRET
if (!BASE) {
  console.error("SMOKE_BASE is required")
  process.exit(2)
}

const headers = SECRET ? { "x-vercel-protection-bypass": SECRET } : {}
const ROUTES = [
  "/",
  "/posts",
  "/species",
  "/corals",
  "/plants",
  "/invertebrates",
  "/equipment",
  "/problems",
  "/problems/diagnose",
  "/wiki",
  "/finder",
  "/tools",
  "/tools/compatibility-checker",
  "/tools/aquarium-water-test-interpreter",
  "/tools/aquarium-setup-cost-calculator",
  "/sitemap.xml",
  "/robots.txt",
]

const failures = []
const lines = []
for (const route of ROUTES) {
  const response = await fetch(`${BASE}${route}`, { headers, redirect: "manual" })
  const body = await response.text()
  const location = response.headers.get("location") || ""
  const title = body.match(/<title>([^<]*)<\/title>/i)?.[1] || ""
  const canonical = body.match(/<link[^>]+rel="canonical"[^>]+href="([^"]+)"/i)?.[1] || ""
  const sso = /vercel\.com\/sso|vercel\.com\/login|Authentication Required/i.test(body) || location.includes("vercel.com")
  const ok = response.status === 200 && !sso
  if (!ok) failures.push(`${route}: status=${response.status} sso=${sso} location=${location}`)
  lines.push(
    `${ok ? "PASS" : "FAIL"} ${route} status=${response.status} sso=${sso}` +
      (title ? ` title="${title}"` : "") +
      (canonical ? ` canonical=${canonical}` : "")
  )
}

const sitemap = await (await fetch(`${BASE}/sitemap.xml`, { headers })).text()
const urls = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => match[1])
const www = urls.filter((url) => url.startsWith("https://www.aquamind.life")).length
lines.push(`sitemap URLs: ${urls.length} (www: ${www})`)
if (urls.length === 0) failures.push("sitemap has no <loc> URLs")

console.log(lines.join("\n"))
console.log(`\nPREVIEW ${failures.length === 0 ? "ACCESS PASS" : `ACCESS FAIL (${failures.length})`}`)
if (failures.length) {
  console.log(failures.map((failure) => ` - ${failure}`).join("\n"))
  process.exit(1)
}
