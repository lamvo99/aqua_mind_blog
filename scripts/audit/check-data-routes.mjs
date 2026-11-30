import fs from "node:fs"
const BASE = process.env.SMOKE_BASE
const SECRET = process.env.VERCEL_AUTOMATION_BYPASS_SECRET
const headers = SECRET ? { "x-vercel-protection-bypass": SECRET } : {}
const checks = [
  ["/plants/java-fern-windelov", "Java Fern Windelov"],
  ["/problems/coral-bleaching", "Coral Bleaching"],
  ["/invertebrates/neocaridina-davidi", "Red Cherry Shrimp"],
  ["/invertebrates/vittina-natalensis", "Zebra Nerite"],
  ["/species/poecilia-sphenops", "Short-finned Molly"],
  ["/equipment/co2-cylinder", "CO₂ Cylinder"],
  ["/posts/neocaridina-shrimp-reproduction-cycle", "Neocaridina"],
]
const failures = []
for (const [path, text] of checks) {
  const response = await fetch(`${BASE}${path}`, { headers, redirect: "manual" })
  const html = response.status === 200 ? await response.text() : ""
  if (response.status !== 200) failures.push(`${path}: status ${response.status}`)
  else if (!html.includes(text)) failures.push(`${path}: missing text "${text}"`)
  console.log(response.status === 200 && html.includes(text) ? "PASS" : "FAIL", path)
}
const redirects = [
  ["/plants/plant-java-fern-windelov", "/plants/java-fern-windelov"],
  ["/problems/problem-coral-bleaching", "/problems/coral-bleaching"],
  ["/invertebrates/neocaridina-davidi-cherry", "/invertebrates/neocaridina-davidi"],
  ["/invertebrates/neritina-natalensis", "/invertebrates/vittina-natalensis"],
  ["/species/poecilia-sphenops-molly", "/species/poecilia-sphenops"],
  ["/equipment/co-cylinder", "/equipment/co2-cylinder"],
  ["/posts/Slug neocaridina-shrimp-reproduction-cycle", "/posts/neocaridina-shrimp-reproduction-cycle"],
]
for (const [from, to] of redirects) {
  const response = await fetch(`${BASE}${encodeURI(from)}`, { headers, redirect: "manual" })
  const location = response.headers.get("location") || ""
  if (![301, 302, 307, 308].includes(response.status) || !location.endsWith(to)) {
    failures.push(`${from}: status ${response.status} location ${location}`)
    console.log("FAIL", from)
  } else {
    console.log("PASS", from, "->", to)
  }
}
console.log(failures.length ? `DATA ROUTE FAIL (${failures.length})` : "DATA ROUTE PASS")
fs.writeFileSync("report/master-audit-remediation/evidence/data-route-check.json", JSON.stringify({ generatedAt: new Date().toISOString(), base: BASE, failures }, null, 2))
if (failures.length) process.exit(1)
