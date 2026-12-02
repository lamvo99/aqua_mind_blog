/**
 * SPEC29 Batch A — force ISR revalidation for the 9 affected Problem pages.
 * This only invalidates cached pages; it does not modify content.
 */
const fs = require('node:fs')
const path = require('node:path')
const https = require('node:https')

const ROOT = path.resolve(__dirname, '..')
const OUT = path.join(ROOT, 'reports', 'SPEC29', 'spec29-batch-a-write')
const RESULT = path.join(OUT, 'result.json')
const SITE = 'https://www.aquamind.life'

function env(name) {
  const text = fs.readFileSync(path.join(ROOT, '.env.local'), 'utf8')
  const m = new RegExp('^\\s*' + name + '\\s*=\\s*"?([^"\\r\\n]+)"?', 'm').exec(text)
  return m ? m[1].trim() : null
}
function postJson(url, headers, body) {
  return new Promise((resolve, reject) => {
    const u = new URL(url)
    const payload = Buffer.from(JSON.stringify(body))
    const req = https.request({
      method: 'POST', hostname: u.hostname, path: u.pathname + u.search,
      headers: Object.assign({ 'Content-Type': 'application/json', 'Content-Length': payload.length }, headers),
      timeout: 60000,
    }, (res) => {
      const chunks = []
      res.on('data', (c) => chunks.push(c))
      res.on('end', () => resolve({ status: res.statusCode, body: Buffer.concat(chunks).toString('utf8') }))
    })
    req.on('timeout', () => req.destroy(new Error('timeout')))
    req.on('error', reject)
    req.write(payload); req.end()
  })
}

async function main() {
  const secret = env('SANITY_REVALIDATE_SECRET')
  if (!secret) throw new Error('SANITY_REVALIDATE_SECRET missing')
  const result = JSON.parse(fs.readFileSync(RESULT, 'utf8'))
  const slugs = [...new Set(result.documents.map((d) => d.slug))].sort()
  const rows = []
  for (const slug of slugs) {
    const res = await postJson(`${SITE}/api/revalidate`, { 'x-verification-key': secret }, { _type: 'problem', slug: { current: slug } })
    let json = null
    try { json = JSON.parse(res.body) } catch {}
    rows.push({ slug, status: res.status, revalidated: json?.revalidated ?? false, error: json?.error || null })
    console.log(slug, res.status, json?.revalidated ?? json?.error ?? '')
  }
  const out = { generatedAt: new Date().toISOString(), site: SITE, pages: rows }
  fs.writeFileSync(path.join(OUT, 'revalidate.json'), JSON.stringify(out, null, 2) + '\n')
  if (rows.some((r) => r.status !== 200 || !r.revalidated)) process.exitCode = 1
}
main().catch((e) => { console.error(e.message); process.exit(1) })
