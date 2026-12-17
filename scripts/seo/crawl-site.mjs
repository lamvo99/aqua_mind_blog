#!/usr/bin/env node
/**
 * Read-only crawl of every sitemap URL for audit evidence.
 * Usage: node scripts/seo/crawl-site.mjs <baseUrl> <outJson>
 */
import fs from "node:fs"
import path from "node:path"

const BASE = (process.argv[2] || process.env.SMOKE_BASE || "https://www.aquamind.life").replace(/\/$/, "")
const OUT = process.argv[3] || "reports/crawl-latest.json"
const CONCURRENCY = Number(process.env.CRAWL_CONCURRENCY || 6)

function decodeEntities(input) {
  return input
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&nbsp;/g, " ")
    .replace(/&#x27;/g, "'")
    .replace(/&#x2F;/g, "/")
    .replace(/&#(\d+);/g, (_, n) => String.fromCharCode(Number(n)))
    .replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCharCode(parseInt(n, 16)))
}

function visibleText(html) {
  return decodeEntities(
    html
      .replace(/<script[\s\S]*?<\/script>/gi, " ")
      .replace(/<style[\s\S]*?<\/style>/gi, " ")
      .replace(/<noscript[\s\S]*?<\/noscript>/gi, " ")
      .replace(/<svg[\s\S]*?<\/svg>/gi, " ")
      .replace(/<template[\s\S]*?<\/template>/gi, " ")
      .replace(/<!--[\s\S]*?-->/g, " ")
      .replace(/<[^>]+>/g, " ")
  )
    .replace(/\s+/g, " ")
    .trim()
}

function extractMainText(html) {
  const main = html.match(/<main[\s\S]*?<\/main>/i)?.[0] || html.match(/<article[\s\S]*?<\/article>/i)?.[0] || html
  return visibleText(main)
}

function attr(tag, name) {
  const m = tag.match(new RegExp(`${name}\\s*=\\s*["']([^"']*)["']`, "i"))
  return m ? decodeEntities(m[1]) : ""
}

function parseJsonLd(html) {
  const blocks = [...html.matchAll(/<script[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)]
  const types = []
  let invalid = 0
  for (const match of blocks) {
    try {
      const data = JSON.parse(match[1].trim())
      const items = Array.isArray(data) ? data : data["@graph"] ? data["@graph"] : [data]
      for (const item of items) {
        const t = item?.["@type"]
        if (Array.isArray(t)) types.push(...t)
        else if (t) types.push(t)
      }
    } catch {
      invalid++
    }
  }
  return { count: blocks.length, invalid, types }
}

const sitemapRes = await fetch(`${BASE}/sitemap.xml`)
const sitemapXml = await sitemapRes.text()
const urls = [...sitemapXml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => decodeEntities(m[1]))
if (!urls.length) {
  console.error("No sitemap URLs found at", `${BASE}/sitemap.xml`)
  process.exit(2)
}
const isLocalBase = /^http:\/\/(localhost|127\.0\.0\.1)/.test(BASE)
const fetchUrlFor = (url) => {
  if (!isLocalBase) return url
  const u = new URL(url)
  return `${BASE}${u.pathname}${u.search}`
}

const results = []
let cursor = 0
async function worker() {
  while (cursor < urls.length) {
    const url = urls[cursor++]
    const record = { url, status: 0 }
    try {
      const res = await fetch(fetchUrlFor(url), {
        redirect: "manual",
        headers: {
          "User-Agent": "AquaMindSEOAudit/1.0 (+https://www.aquamind.life)",
          "Cache-Control": "no-cache",
        },
      })
      record.status = res.status
      record.location = res.headers.get("location") || ""
      const html = res.status === 200 ? await res.text() : ""
      if (html) {
        const titleTag = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[0] || ""
        record.title = decodeEntities(titleTag.replace(/<[^>]+>/g, "")).trim()
        const metaTags = [...html.matchAll(/<meta\b[^>]*>/gi)].map((m) => m[0])
        const descTag = metaTags.find((tag) => /name=["']description["']/i.test(tag))
        record.description = descTag ? attr(descTag, "content") : ""
        const robotsTag = metaTags.find((tag) => /name=["']robots["']/i.test(tag))
        record.robots = robotsTag ? attr(robotsTag, "content") : ""
        record.noindex = /noindex/i.test(record.robots)
        const canonicalTag = [...html.matchAll(/<link\b[^>]*>/gi)].map((m) => m[0]).find((tag) => /rel=["']canonical["']/i.test(tag))
        record.canonical = canonicalTag ? attr(canonicalTag, "href") : ""
        const ogTags = metaTags.filter((tag) => /property=["']og:/i.test(tag))
        record.ogCount = ogTags.length
        const h1s = [...html.matchAll(/<h1\b[^>]*>([\s\S]*?)<\/h1>/gi)].map((m) => visibleText(m[1]))
        record.h1Count = h1s.length
        record.h1 = h1s.join(" | ")
        const h2s = [...html.matchAll(/<h2\b[^>]*>([\s\S]*?)<\/h2>/gi)].map((m) => visibleText(m[1]))
        record.h2Count = h2s.length
        record.h2Sample = h2s.slice(0, 40)
        const text = visibleText(html)
        const mainText = extractMainText(html)
        record.mainWordCount = mainText.split(/\s+/).filter(Boolean).length
        record.visibleWordCount = text.split(/\s+/).filter(Boolean).length
        record.mainTextSample = mainText.slice(0, 800)
        record.encodingIssues = [...new Set(html.match(/â€|Ã©|Ã¨|Ã |Ã¢|Â|�/g) || [])]
        record.markdownArtifacts = {
          escapedHash: /\\#/.test(mainText),
          visibleHashes: /(^|\s)={0,6}#{1,6}\s/.test(mainText),
          codeFence: /```/.test(mainText),
          rawLink: /\[[^\]]+\]\([^)]+\)/.test(mainText),
        }
        record.placeholderHits = ["Loading page", "undefined", "[object Object]", "Lorem ipsum", "TODO"].filter((needle) =>
          mainText.toLowerCase().includes(needle.toLowerCase())
        )
        record.jsonLd = parseJsonLd(html)
        const imgs = [...html.matchAll(/<img\b[^>]*>/gi)].map((m) => m[0])
        record.imageCount = imgs.length
        record.imagesMissingAlt = imgs.filter((tag) => !/\balt\s*=\s*["'][^"']+["']/i.test(tag)).length
        record.imgSrcPrefixes = [...new Set(imgs.map((tag) => attr(tag, "src")).filter(Boolean).map((s) => (s.startsWith("http") ? new URL(s).host : "local")))].slice(0, 5)
        const hrefs = [...html.matchAll(/<a\b[^>]*href=["']([^"']+)["'][^>]*>/gi)].map((m) => decodeEntities(m[1]))
        record.internalLinks = [...new Set(hrefs.filter((h) => h.startsWith("/") || h.startsWith(BASE) || h.startsWith("https://www.aquamind.life")).map((h) => (h.startsWith("http") ? new URL(h).pathname : h.split("#")[0])))].filter(Boolean)
        record.externalLinks = [...new Set(hrefs.filter((h) => /^https?:\/\//.test(h) && !h.startsWith(BASE) && !h.startsWith("https://www.aquamind.life")))]
        record.hasReferencesHeading = /references|sources|further reading/i.test(mainText)
        record.tables = (html.match(/<table\b/gi) || []).length
        record.wordCount = record.mainWordCount
      }
    } catch (error) {
      record.error = String(error.message || error)
    }
    results.push(record)
  }
}
await Promise.all(Array.from({ length: CONCURRENCY }, worker))
results.sort((a, b) => urls.indexOf(a.url) - urls.indexOf(b.url))

const summary = {
  base: BASE,
  generatedAt: new Date().toISOString(),
  sitemapStatus: sitemapRes.status,
  total: urls.length,
  statusCounts: results.reduce((acc, r) => ((acc[r.status] = (acc[r.status] || 0) + 1), acc), {}),
  missingCanonical: results.filter((r) => r.status === 200 && !r.canonical).length,
  canonicalMismatch: results.filter((r) => r.status === 200 && r.canonical && r.canonical !== r.url).length,
  noindex: results.filter((r) => r.noindex).length,
  missingTitle: results.filter((r) => r.status === 200 && !r.title).length,
  missingDescription: results.filter((r) => r.status === 200 && !r.description).length,
  h1Issues: results.filter((r) => r.status === 200 && r.h1Count !== 1).length,
  encodingIssueUrls: results.filter((r) => r.encodingIssues && r.encodingIssues.length).length,
  markdownIssueUrls: results.filter((r) => r.markdownArtifacts && Object.values(r.markdownArtifacts).some(Boolean)).length,
  placeholderIssueUrls: results.filter((r) => r.placeholderHits && r.placeholderHits.length).length,
  missingAltImages: results.reduce((n, r) => n + (r.imagesMissingAlt || 0), 0),
  invalidJsonLdUrls: results.filter((r) => r.jsonLd && r.jsonLd.invalid > 0).length,
  faqPageJsonLd: results.filter((r) => r.jsonLd?.types?.includes("FAQPage")).length,
  duplicateTitles: Object.entries(results.reduce((acc, r) => ((r.title ? (acc[r.title] = (acc[r.title] || 0) + 1) : 0), acc), {})).filter(([, n]) => n > 1),
  duplicateDescriptions: Object.entries(results.reduce((acc, r) => ((r.description ? (acc[r.description] = (acc[r.description] || 0) + 1) : 0), acc), {})).filter(([, n]) => n > 1),
}
fs.mkdirSync(path.dirname(OUT), { recursive: true })
fs.writeFileSync(OUT, JSON.stringify({ summary, results }, null, 1))
console.log(JSON.stringify(summary, null, 1))
