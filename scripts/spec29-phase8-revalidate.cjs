const fs = require('node:fs')
const path = require('node:path')
const https = require('node:https')

const ROOT = process.cwd()
const OUT = path.join(ROOT, 'reports', 'SPEC29', 'spec29-phase8-production-write')
const RESULT = path.join(OUT, 'result.json')
const result = JSON.parse(fs.readFileSync(RESULT, 'utf8'))
const slugs = result.urlRows.filter((u) => !u.contains_updated_text).map((u) => u.slug)
const site = 'https://www.aquamind.life'

function env(name) {
  const text = fs.readFileSync(path.join(ROOT, '.env.local'), 'utf8')
  const m = new RegExp('^\\s*' + name + '\\s*=\\s*"([^"]+)"', 'm').exec(text) || new RegExp('^\\s*' + name + '\\s*=\\s*([^\\r\\n]+)', 'm').exec(text)
  return m ? m[1].trim() : null
}
function postJson(url, headers, body) {
  return new Promise((resolve, reject) => {
    const u = new URL(url)
    const payload = Buffer.from(JSON.stringify(body))
    const req = https.request({ method: 'POST', hostname: u.hostname, path: u.pathname + u.search, headers: Object.assign({ 'Content-Type': 'application/json', 'Content-Length': payload.length }, headers), timeout: 60000 }, (res) => {
      const chunks = []
      res.on('data', (c) => chunks.push(c))
      res.on('end', () => resolve({ status: res.statusCode, body: Buffer.concat(chunks).toString('utf8') }))
    })
    req.on('timeout', () => req.destroy(new Error('timeout')))
    req.on('error', reject)
    req.write(payload); req.end()
  })
}
function get(url) {
  return new Promise((resolve, reject) => {
    const u = new URL(url)
    const req = https.request({ method: 'GET', hostname: u.hostname, path: u.pathname + u.search, headers: { 'User-Agent': 'AquaMind-Phase8-Verifier/1.0', Accept: 'text/html', 'Cache-Control': 'no-cache' }, timeout: 60000 }, (res) => {
      const chunks = []
      res.on('data', (c) => chunks.push(c))
      res.on('end', () => resolve({ status: res.statusCode, headers: res.headers, body: Buffer.concat(chunks).toString('utf8') }))
    })
    req.on('timeout', () => req.destroy(new Error('timeout')))
    req.on('error', reject); req.end()
  })
}
async function main() {
  const secret = env('SANITY_REVALIDATE_SECRET')
  if (!secret) throw new Error('SANITY_REVALIDATE_SECRET missing')
  const rows = []
  for (const slug of slugs) {
    const res = await postJson(`${site}/api/revalidate`, { 'x-verification-key': secret }, { _type: 'problem', slug: { current: slug } })
    let json = null
    try { json = JSON.parse(res.body) } catch {}
    rows.push({ slug, revalidateStatus: res.status, revalidated: json?.revalidated ?? false })
    console.log(slug, res.status, json?.revalidated ?? json?.error ?? '')
  }
  // Re-fetch the affected pages and confirm the updated phrase is visible.
  const after = []
  for (const slug of slugs) {
    const res = await get(`${site}/problems/${slug}`)
    const first = result.fieldRows.find((f) => f.claim_id.startsWith(`problem:${slug}:`))
    const needle = first ? first.actual_text.slice(0, 60) : ''
    after.push({ slug, status: res.status, cache: res.headers['x-vercel-cache'] || '', contains_updated_text: needle ? res.body.includes(needle) : false })
    console.log('after', slug, res.status, res.headers['x-vercel-cache'] || '', needle ? res.body.includes(needle) : false)
  }
  fs.writeFileSync(path.join(OUT, 'url-revalidation.json'), JSON.stringify({ generatedAt: new Date().toISOString(), slugs, revalidation: rows, after }, null, 2) + '\n')
  if (rows.some((r) => r.revalidateStatus !== 200 || !r.revalidated) || after.some((r) => r.status !== 200 || !r.contains_updated_text)) process.exitCode = 1
}
main().catch((e) => { console.error(e.message); process.exit(1) })
