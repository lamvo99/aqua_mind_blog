import fs from "node:fs"
import { createClient } from "@sanity/client"

const env = {}
for (const line of fs.readFileSync(".env.local", "utf8").split(/\r?\n/)) {
  const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/)
  if (m) env[m[1]] = m[2].replace(/^["']|["']$/g, "")
}
const client = createClient({
  projectId: env.NEXT_PUBLIC_SANITY_PROJECT_ID,
  dataset: env.NEXT_PUBLIC_SANITY_DATASET,
  apiVersion: env.NEXT_PUBLIC_SANITY_API_VERSION || "2024-10-01",
  useCdn: false,
  token: env.SANITY_API_TOKEN,
})
const plan = JSON.parse(fs.readFileSync("report/master-audit-remediation/evidence/duplicate-merge-plan.json", "utf8"))
for (const entry of plan.plan.filter((item) => item.status === "planned")) {
  const refs = await client.fetch(`*[references($id)]{_id,_type}`, { id: entry.drop.id })
  const drafts = refs.filter((doc) => doc._id.startsWith("drafts.")).length
  console.log(`${entry.drop.slug}: refs=${refs.length} drafts=${drafts} types=${[...new Set(refs.map((r) => r._type))].join(",")}`)
}
