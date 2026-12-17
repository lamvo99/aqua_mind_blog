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
const PROFILES = {
  "CO2 Diffuser": {
    pros: ["Dissolves injected CO2 into fine bubbles so plants can use it", "Simple inline or in-tank installation"],
    cons: ["Ceramic discs can clog or glaze over time and need cleaning or replacement", "Poor diffusion wastes CO2 and can create larger bubbles"],
  },
  "CO2 Drop Checker": {
    pros: ["Gives a visual colour indicator of CO2 status in the tank", "Low-cost way to sanity-check changes over hours"],
    cons: ["Reading lags behind actual CO2 changes", "Needs indicator solution and reference water; colour can be hard to read"],
  },
  "T5 Fluorescent Light": {
    pros: ["Established spectrum for growing aquarium plants", "Easy to replace tubes and mix colour temperatures"],
    cons: ["Output declines with tube age and tubes need periodic replacement", "Less energy-efficient than modern LEDs and produces more heat"],
  },
  "Planted LED Light": {
    pros: ["Energy-efficient light with controllable photoperiod", "Compact fixtures suited to planted aquariums"],
    cons: ["Intensity and spectrum vary widely between models", "May be too weak for high-light or CO2-injected plants"],
  },
  "Dosing Pump": {
    pros: ["Delivers small, consistent daily doses automatically", "Useful for multi-part fertiliser or reef dosing routines"],
    cons: ["Requires calibration and periodic tubing maintenance", "A dosing error can overdose the tank; test and verify output"],
  },
  "Algae Scraper": {
    pros: ["Removes algae from glass quickly without draining the tank", "Long handles reach the bottom of deeper tanks"],
    cons: ["Metal blades can scratch glass or acrylic if used at the wrong angle", "Blade material must match the tank material"],
  },
  "Reef LED Light": {
    pros: ["High output and blue-heavy spectrum for coral photosynthesis", "Programmable schedules help keep lighting consistent"],
    cons: ["Higher upfront cost than basic LEDs", "Excess intensity can stress corals; acclimation and PAR checks matter"],
  },
  "Digital Heater": {
    pros: ["Digital control makes the target temperature easy to set", "Compact units suit smaller or sump-based setups"],
    cons: ["Thermostat or controller faults can overheat or fail; use a separate thermometer", "Must be unplugged or protected during water changes"],
  },
  "Aquasoil Substrate": {
    pros: ["Nutrient-rich substrate that supports rooted plants", "Often buffers water toward softer, slightly acidic conditions"],
    cons: ["May leach ammonia during the first weeks of a new setup", "Granules break down over time and can cloud water if disturbed"],
  },
}
const docs = await client.fetch(`*[_type == "equipment" && !(_id in path("drafts.**")) && name in $names]{_id,name,slug,pros,cons}`, { names: Object.keys(PROFILES) })
const log = []
for (const doc of docs) {
  const p = PROFILES[doc.name]
  if (!p) continue
  const set = {}
  if (!Array.isArray(doc.pros) || doc.pros.length === 0) set.pros = p.pros
  if (!Array.isArray(doc.cons) || doc.cons.length === 0) set.cons = p.cons
  if (!Object.keys(set).length) continue
  const res = await client.patch(doc._id).set(set).commit()
  log.push({ timestamp: new Date().toISOString(), site: "aquamind.life", documentId: doc._id, slug: doc.slug?.current, action: "patch", summary: "Fill missing pros/cons with type-level trade-offs (not product-test claims)", before: { pros: doc.pros || null, cons: doc.cons || null }, after: set, resultRev: res._rev })
  console.log("patched", doc.name)
}
if (log.length) fs.appendFileSync("reports/sanity-mutations.jsonl", log.map((e) => JSON.stringify(e)).join("\n") + "\n")
console.log("mutations", log.length)
