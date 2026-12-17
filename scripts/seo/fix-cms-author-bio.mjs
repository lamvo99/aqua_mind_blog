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
const id = "423346a3-a608-4433-8cbf-85d2a8fabb9d"
const doc = await client.getDocument(id)
if (!doc) throw new Error("author not found")
const newBio = "Xing Zhuang is an aquarium content writer and researcher at AquaMind, focusing on planted aquariums, aquascaping, freshwater ecosystems, and terrariums. He writes evidence-led guides that help hobbyists understand aquatic environments, choose suitable plants and livestock, and maintain healthier tanks. AquaMind articles cite published references where available and state their limits; they are educational guidance, not a substitute for testing your own water or consulting a veterinarian."
const bio = [{ _key: "ae20e145f227", _type: "block", children: [{ _key: "180695818791", _type: "span", marks: [], text: newBio }], markDefs: [], style: "normal" }]
if (JSON.stringify(doc.bio) === JSON.stringify(bio)) { console.log("unchanged"); process.exit(0) }
const res = await client.patch(id).set({ bio }).commit()
const entry = { timestamp: new Date().toISOString(), site: "aquamind.life", documentId: id, slug: "xing-zhuang", action: "patch", summary: "Remove unverified 'practical experience' wording from author bio; state evidence-led/educational scope truthfully", before: { bio: doc.bio }, after: { bio }, resultRev: res._rev }
fs.appendFileSync("reports/sanity-mutations.jsonl", JSON.stringify(entry) + "\n")
console.log("patched author bio")
