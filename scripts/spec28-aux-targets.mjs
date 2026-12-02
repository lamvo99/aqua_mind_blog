import { createClient } from '@sanity/client'
import fs from 'node:fs'
import path from 'node:path'

const ROOT = process.cwd()
const DIR = path.join(ROOT, 'reports', 'SPEC28_DATABASE_TRANSFORMATION')
const env = fs.readFileSync(path.join(ROOT, '.env.local'), 'utf8').replace(/^\uFEFF/, '')
for (const line of env.split(/\r?\n/)) {
  const match = line.match(/^([A-Za-z0-9_]+)\s*=\s*(.*)$/)
  if (match) process.env[match[1]] = match[2].trim().replace(/^["']|["']$/g, '')
}
const client = createClient({
  projectId: process.env.NEXT_PUBLIC_SANITY_PROJECT_ID,
  dataset: process.env.NEXT_PUBLIC_SANITY_DATASET,
  apiVersion: process.env.NEXT_PUBLIC_SANITY_API_VERSION || '2026-05-25',
  useCdn: false,
  token: process.env.SANITY_API_TOKEN,
  perspective: 'published',
})
const targets = await client.fetch('*[_type in ["post","tool","evidenceSource","author","category"]]{_id,_type,"slug":slug.current}')
fs.writeFileSync(path.join(DIR, 'auxiliary-targets.json'), JSON.stringify({ readOnly: true, fetchedAt: new Date().toISOString(), targets }, null, 2), 'utf8')
console.log(JSON.stringify({ count: targets.length, byType: targets.reduce((acc, t) => { acc[t._type] = (acc[t._type] || 0) + 1; return acc }, {}) }, null, 2))
