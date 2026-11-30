#!/usr/bin/env node
/** Verify every remediation redirect is single-hop and targets a 200 page. */
import fs from "node:fs"

const BASE = process.env.SMOKE_BASE || "http://localhost:3001"
const SECRET = process.env.VERCEL_AUTOMATION_BYPASS_SECRET
const headers = SECRET ? { "x-vercel-protection-bypass": SECRET } : {}
const redirects = JSON.parse(fs.readFileSync("lib/remediation-redirects.json", "utf8"))
const failures = []
const postOld = "/posts/Slug neocaridina-shrimp-reproduction-cycle"
const postNew = "/posts/neocaridina-shrimp-reproduction-cycle"
{
  const response = await fetch(`${BASE}${encodeURI(postOld)}`, { headers, redirect: "manual" })
  const location = response.headers.get("location") || ""
  if (![301, 302, 307, 308].includes(response.status)) {
    failures.push(`${postOld}: expected redirect, got ${response.status}`)
  } else if (!location.endsWith(postNew)) {
    failures.push(`${postOld}: location ${location}, expected ${postNew}`)
  } else {
    const target = await fetch(`${BASE}${postNew}`, { headers, redirect: "manual" })
    if (target.status !== 200) failures.push(`${postNew}: target status ${target.status}`)
  }
}
for (const redirect of redirects) {
  const response = await fetch(`${BASE}${encodeURI(redirect.source)}`, { headers, redirect: "manual" })
  const location = response.headers.get("location") || ""
  if (![301, 302, 307, 308].includes(response.status)) {
    failures.push(`${redirect.source}: expected redirect, got ${response.status}`)
    continue
  }
  if (!location.endsWith(redirect.destination)) {
    failures.push(`${redirect.source}: location ${location}, expected ${redirect.destination}`)
    continue
  }
  const target = await fetch(`${BASE}${redirect.destination}`, { headers, redirect: "manual" })
  if (target.status !== 200) failures.push(`${redirect.destination}: target status ${target.status}`)
  const chain = await fetch(`${BASE}${location.replace(/^https?:\/\/[^/]+/, "")}`, { headers, redirect: "manual" })
  if ([301, 302, 307, 308].includes(chain.status)) failures.push(`${redirect.destination}: chain to ${chain.headers.get("location")}`)
}
const out = { generatedAt: new Date().toISOString(), base: BASE, total: redirects.length, failures }
fs.writeFileSync("report/master-audit-remediation/evidence/redirect-verification.json", JSON.stringify(out, null, 2))
console.log(failures.length ? `REDIRECT FAIL (${failures.length})` : `REDIRECT PASS (${redirects.length})`)
for (const failure of failures) console.log(` - ${failure}`)
if (failures.length) process.exit(1)
