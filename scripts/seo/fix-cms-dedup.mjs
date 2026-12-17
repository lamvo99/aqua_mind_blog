import fs from "node:fs"
import { createClient } from "@sanity/client"
for (const line of fs.readFileSync(".env.local", "utf8").split(/\r?\n/)) {
  const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/)
  if (m && !process.env[m[1]]) process.env[m[1]] = m[2].replace(/^["']|["']$/g, "")
}
const client = createClient({
  projectId: process.env.NEXT_PUBLIC_SANITY_PROJECT_ID || "zeohjejw",
  dataset: process.env.NEXT_PUBLIC_SANITY_DATASET || "production",
  apiVersion: process.env.NEXT_PUBLIC_SANITY_API_VERSION || "2024-01-01",
  token: process.env.SANITY_API_TOKEN,
  useCdn: false,
})

const log = []
let seq = 0
function block(text, links = []) {
  seq++
  const markDefs = links.map((l, i) => ({ _key: `lk${seq}${i}`, _type: "link", href: l.href }))
  const children = []
  let cursor = 0
  // links: [{href, text}] appearing in text; simple split
  let remaining = text
  let idx = 0
  for (const l of links) {
    const pos = remaining.indexOf(l.text)
    if (pos < 0) continue
    if (pos > 0) children.push({ _key: `sp${seq}_${children.length}`, _type: "span", marks: [], text: remaining.slice(0, pos) })
    children.push({ _key: `sp${seq}_${children.length}`, _type: "span", marks: [markDefs[links.indexOf(l)]._key], text: l.text })
    remaining = remaining.slice(pos + l.text.length)
  }
  if (remaining.length) children.push({ _key: `sp${seq}_${children.length}`, _type: "span", marks: [], text: remaining })
  if (!children.length) children.push({ _key: `sp${seq}_0`, _type: "span", marks: [], text })
  return { _key: `dedup-${seq}`, _type: "block", style: "normal", markDefs, children }
}

async function patch(id, mutate) {
  const doc = await client.getDocument(id)
  if (!doc) { console.log("missing", id); return }
  const change = mutate(doc)
  if (!change || !Object.keys(change.set || {}).length) { console.log("nochange", id); return }
  const before = {}
  for (const k of Object.keys(change.set)) before[k] = doc[k]
  const set = { ...change.set, updatedAt: new Date().toISOString() }
  before.updatedAt = doc.updatedAt
  const res = await client.patch(id).set(set).commit()
  log.push({ timestamp: new Date().toISOString(), site: "aquamind.life", documentId: id, slug: doc.slug?.current, action: "patch", summary: change.summary, before, after: set, resultRev: res._rev })
  console.log("patched", doc.slug?.current, change.summary)
}

// 1) Nitrogen pair: keep explained-simply as the beginner explainer; re-differentiate the other into new-tank testing/crashes and cross-link.
await patch("657b9f2f-25df-4dcb-9104-fc1e77f181a4", (doc) => {
  if ((doc.body || []).some((b) => (b.children || []).some((c) => (c.text || "").includes("troubleshooting and stalled-cycle guide")))) return { set: {}, summary: "noop" }
  const body = [...(doc.body || []), block("Once you understand the cycle, the next step is diagnosing a new tank: read the troubleshooting and stalled-cycle guide  ", [{ href: "/posts/the-nitrogen-cycle-the-foundation-of-every-aquarium", text: "Nitrogen Cycle in a New Tank: Steps, Testing & Cycle Crashes" }])]
  return { set: { body, excerpt: doc.excerpt, seo: { ...(doc.seo || {}), metaTitle: "Nitrogen Cycle for Beginners: Ammonia, Nitrite & Nitrate" } }, summary: "Keep as plain-language beginner explainer; add cross-link to re-differentiated new-tank troubleshooting article" }
})

await patch("54ee737f-b6ca-4a29-8711-9a8f7c6c7067", (doc) => {
  const title = "Nitrogen Cycle in a New Tank: Steps, Testing & Cycle Crashes"
  const excerpt = "A step-by-step new-tank nitrogen cycle guide: how ammonia becomes nitrite and nitrate, how to test each stage, why a cycle stalls or crashes, and how to fix it."
  const metaTitle = "Nitrogen Cycle in a New Tank: Steps, Testing & Crashes"
  const metaDescription = "Track a new tank through the nitrogen cycle: test ammonia, nitrite and nitrate, recognise a stalled or crashed cycle, and know when fish are safe."
  let body = doc.body || []
  const firstIdx = body.findIndex((b) => b._type === "block" && (b.style || "normal") === "normal")
  const newFirst = block("This guide is the practical new-tank companion to the plain-language Nitrogen Cycle Explained Simply. It focuses on the step-by-step sequence, what each test result means, and how to diagnose a stalled or crashed cycle. For the basic idea first, read the beginner explainer  ", [{ href: "/posts/the-nitrogen-cycle-explained-simply", text: "The Nitrogen Cycle Explained Simply" }])
  if (firstIdx >= 0) body = body.map((b, i) => (i === firstIdx ? { ...newFirst, _key: body[firstIdx]._key } : b))
  else body = [newFirst, ...body]
  return { set: { title, excerpt, body, seo: { ...(doc.seo || {}), metaTitle, metaDescription } }, summary: "Re-differentiate duplicate nitrogen-cycle article as new-tank step/testing/crash troubleshooting guide; update title/excerpt/SEO/intro and link beginner explainer" }
})

// 2) Low-tech pair: differentiate into (A) no-CO2 plant/light/balance guide and (B) setup/equipment/maintenance guide.
await patch("11836483-abee-4e5c-84c7-883dee551e33", (doc) => {
  const title = "Low-Tech Aquarium Without CO₂: Plants, Light & Balance"
  const excerpt = "How to grow healthy aquarium plants without supplemental CO₂: choose suitable low-tech plants, balance light and nutrients, avoid algae, and keep a simple routine."
  const metaTitle = "Low-Tech Aquarium Without CO₂: Plants, Light & Balance"
  const metaDescription = "Learn how to grow aquarium plants without supplemental CO₂: choose low-tech plants, balance lighting and nutrients, prevent algae, and maintain a stable planted tank."
  let body = doc.body || []
  const firstIdx = body.findIndex((b) => b._type === "block" && (b.style || "normal") === "normal")
  const newFirst = block("A low-tech aquarium works by matching plants to the light and nutrients you already have, without injecting CO₂. This guide focuses on plant choice, lighting, nutrient balance and algae control. If you are ready to build one instead, the step-by-step setup, equipment and maintenance guide  ", [{ href: "/posts/low-tech-aquarium", text: "Low-Tech Planted Aquarium Setup: Equipment & Maintenance" }])
  if (firstIdx >= 0) body = body.map((b, i) => (i === firstIdx ? { ...newFirst, _key: body[firstIdx]._key } : b))
  else body = [newFirst, ...body]
  return { set: { title, excerpt, body, seo: { ...(doc.seo || {}), metaTitle, metaDescription } }, summary: "Differentiate low-tech pair: keep this as no-CO2 plant/light/nutrient balance guide; update title/excerpt/SEO/intro and link setup guide" }
})

await patch("c3921190-4e48-48d3-9c86-b93e22316aee", (doc) => {
  const title = "Low-Tech Planted Aquarium Setup: Equipment & Maintenance"
  const excerpt = "Build and maintain a low-tech planted aquarium without injected CO2: essential equipment, substrate, lighting, fertilisation, setup steps and a practical maintenance routine."
  const metaTitle = "Low-Tech Planted Aquarium Setup: Equipment & Maintenance"
  const metaDescription = "Set up and maintain a low-tech planted aquarium without injected CO2: equipment, substrate, lighting, nutrients, algae control and a simple maintenance routine."
  let body = doc.body || []
  const firstIdx = body.findIndex((b) => b._type === "block" && (b.style || "normal") === "normal")
  const newFirst = block("Building a low-tech planted tank is mostly about choosing simple, reliable equipment and keeping the routine consistent. This guide covers setup, substrate, filtration, lighting, nutrients and maintenance. For the plant physiology and nutrient-balance side, read Low-Tech Aquarium Without CO₂: Plants, Light & Balance  ", [{ href: "/posts/low-tech-aquarium-without-co2", text: "Low-Tech Aquarium Without CO₂: Plants, Light & Balance" }])
  if (firstIdx >= 0) body = body.map((b, i) => (i === firstIdx ? { ...newFirst, _key: body[firstIdx]._key } : b))
  else body = [newFirst, ...body]
  return { set: { title, excerpt, body, seo: { ...(doc.seo || {}), metaTitle, metaDescription } }, summary: "Differentiate low-tech pair: keep this as setup/equipment/maintenance guide; update title/excerpt/SEO/intro and link plant/balance guide" }
})

// 3) Cross-link overlapping pH / TDS / water-change pages to clarify intent.
const CROSS = [
  ["f8d9a1bd-648b-4356-8fbd-b1aed1c95496", "gh-kh-aquarium-water-hardness", "GH and KH in Aquariums: What Is Water Hardness?"],
  ["2af0b8b6-f2bb-4687-ab7d-a5650b0e68ef", "aquarium-ph-fluctuations-day-and-night", "Aquarium pH Swings Day and Night: What's Normal?"],
  ["2edf9ee0-0340-4e7f-bbbc-e3d107b227d1", "aquarium-ph-understanding-adjusting-safely", "Aquarium pH: Understanding and Adjusting pH Safely"],
  ["c0fcaf2b-40e5-49ba-9329-6b83959b6df3", "aquarium-ph-buffering", "Aquarium pH Buffering: Understanding Buffer Capacity and Water Stability"],
  ["8918603b-80a2-456f-abea-d84c3c3a2dd3", "ph-gh-kh-tds-and-ammonia-explained-simply", "pH, GH, KH, TDS & Ammonia Explained Simply"],
  ["9c5b3e34-244e-4f5d-8a7d-c1d553a5efcb", "tds-meter-aquarium-total-dissolved-solids", "TDS in Aquariums: What Does a TDS Meter Actually Measure?"],
  ["c1659463-9644-45b5-a420-ab22c97755a6", "why-does-aquarium-tds-keep-increasing", "Why Aquarium TDS Keeps Rising (and How to Fix It)"],
  ["d8eebef4-6b25-4895-8e5f-8c6e546305bc", "how-often-should-you-change-aquarium-water", "How Often Should You Change Aquarium Water?"],
  ["86ba539d-352a-416c-9a7b-5031d396e7a1", "how-to-change-aquarium-water-without-stressing-fish", "How to Change Aquarium Water Without Stressing Fish"],
]
const bySlug = Object.fromEntries(CROSS.map(([id, slug, title]) => [slug, { id, title }]))
for (const [id, slug, title] of CROSS) {
  let siblings = []
  if (slug.includes("ph") || slug.includes("gh-kh")) siblings = ["ph-gh-kh-tds-and-ammonia-explained-simply", "aquarium-ph-buffering", "aquarium-ph-fluctuations-day-and-night", "aquarium-ph-understanding-adjusting-safely", "gh-kh-aquarium-water-hardness"]
  else if (slug.includes("tds")) siblings = ["tds-meter-aquarium-total-dissolved-solids", "why-does-aquarium-tds-keep-increasing"]
  else if (slug.includes("water") || slug.includes("change")) siblings = ["how-often-should-you-change-aquarium-water", "how-to-change-aquarium-water-without-stressing-fish"]
  const targets = siblings.filter((s) => s !== slug && bySlug[s]).map((s) => ({ href: `/posts/${s}`, text: bySlug[s].title }))
  if (!targets.length) continue
  await patch(id, (doc) => {
    const body = doc.body || []
    const marker = "Related guides in this cluster:"
    if (body.some((b) => (b.children || []).some((c) => (c.text || "").includes(marker)))) return { set: {}, summary: "noop" }
    const text = `Related guides in this cluster: ${targets.map((t) => t.text).join("; ")}.`
    return { set: { body: [...body, block(text, targets)] }, summary: `Add explanatory cross-links to ${targets.length} sibling guide(s) to reduce overlap ambiguity` }
  })
}

if (log.length) fs.appendFileSync("reports/sanity-mutations.jsonl", log.map((e) => JSON.stringify(e)).join("\n") + "\n")
console.log("mutations", log.length)
