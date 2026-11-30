#!/usr/bin/env node
/**
 * Crawl every URL in the sitemap and verify status, canonical, metadata and
 * accidental noindex. Optional Vercel bypass header for protected previews.
 *
 *   SMOKE_BASE=http://localhost:3001 node scripts/audit/crawl-sitemap.mjs
 */
import fs from "node:fs"
import path from "node:path"

const BASE = process.env.SMOKE_BASE || "http://localhost:3001"
const SECRET = process.env.VERCEL_AUTOMATION_BYPASS_SECRET
const headers = SECRET ? { "x-vercel-protection-bypass": SECRET } : {}
const CONCURRENCY = 6

const sitemapXml = await (await fetch(`${BASE}/sitemap.xml`, { headers })).text()
const urls = [...sitemapXml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => match[1])
if (urls.length === 0) {
  console.error("Sitemap has no URLs")
  process.exit(2)
}

const failures = []
const results = []
let index = 0

async function worker() {
  while (index < urls.length) {
    const position = index++
    const url = urls[position]
    const localPath = new URL(url).pathname + new URL(url).search
    try {
      const response = await fetch(`${BASE}${localPath}`, { headers, redirect: "manual" })
      const html = response.status === 200 ? await response.text() : ""
      const canonical = html.match(/<link[^>]+rel="canonical"[^>]+href="([^"]+)"/i)?.[1] || ""
      const title = html.match(/<title>([^<]*)<\/title>/i)?.[1] || ""
      const description = html.match(/<meta[^>]+name="description"[^>]+content="([^"]*)"/i)?.[1] || ""
      const noindex = /<meta[^>]+name="robots"[^>]+content="[^"]*noindex/i.test(html)
      const issues = []
      if (response.status !== 200) issues.push(`status ${response.status}`)
      if (canonical && canonical !== url) issues.push(`canonical ${canonical}`)
      if (!canonical) issues.push("missing canonical")
      if (!title) issues.push("missing title")
      if (!description) issues.push("missing description")
      if (noindex) issues.push("noindex")
      if (issues.length) failures.push({ url, issues })
      results.push({ url, status: response.status, issues })
    } catch (error) {
      failures.push({ url, issues: [`fetch error: ${error.message}`] })
    }
  }
}

await Promise.all(Array.from({ length: CONCURRENCY }, worker))

const outDir = path.join("report", "master-audit-remediation", "evidence")
fs.mkdirSync(outDir, { recursive: true })
const summary = {
  generatedAt: new Date().toISOString(),
  base: BASE,
  total: urls.length,
  passed: urls.length - failures.length,
  failed: failures.length,
  failures,
}
fs.writeFileSync(path.join(outDir, "sitemap-crawl.json"), JSON.stringify(summary, null, 2))
const lines = [
  "# Sitemap crawl",
  "",
  `Base: ${BASE}`,
  `URLs: ${summary.total}`,
  `Passed: ${summary.passed}`,
  `Failed: ${summary.failed}`,
  "",
  ...failures.map((failure) => `- ${failure.url}: ${failure.issues.join("; ")}`),
  "",
]
fs.writeFileSync(path.join(outDir, "sitemap-crawl.md"), lines.join("\n"))
console.log(`Crawled ${summary.total}; passed ${summary.passed}; failed ${summary.failed}.`)
if (failures.length) {
  for (const failure of failures.slice(0, 20)) console.log(`  ${failure.url}: ${failure.issues.join("; ")}`)
  process.exit(1)
}
