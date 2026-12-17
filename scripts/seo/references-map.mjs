import fs from "node:fs"
import { SOURCES } from "./source-pool.mjs"

export const REFERENCES_BY_SLUG = {
  "gh-kh-aquarium-water-hardness": ["osu-water-quality", "uf-water-quality"],
  "nature-aquarium-takashi-amano-philosophy": ["ada-guide", "ada-iwagumi"],
  "why-does-aquarium-tds-keep-increasing": ["uf-water-quality", "merck-management"],
  "aquarium-ph-fluctuations-day-and-night": ["osu-aquaponics", "merck-environmental", "merck-ranges"],
  "live-rock-saltwater-aquarium": ["noaa-coral-reefs", "osu-nitrification"],
  "magnesium-in-reef-tank": ["pmc-coral-mg-calcite", "pmc-coral-alkalinity", "merck-ranges"],
  "how-to-set-up-100l-saltwater-aquarium": ["noaa-coral-reefs", "rspca-aquarium", "noaa-salinity", "merck-home"],
  "keeping-aquarium-fish-where-to-start-a-complete-beginner-s-guide": ["rspca-water-quality", "merck-home", "rspca-aquarium"],
  "budgeting-for-your-first-aquarium-how-much-is-enough": ["rspca-aquarium", "merck-home"],
  "aquarium-fish-food-types-and-how-to-use-them": ["merck-nutrition", "merck-home"],
  "the-easiest-aquarium-fish-for-beginners": ["rspca-water-quality", "rspca-aquarium", "merck-home"],
  "the-nitrogen-cycle-explained-simply": ["osu-nitrification", "rspca-water-quality", "merck-management"],
  "different-types-of-aquarium-filters-pros-and-cons": ["osu-nitrification", "merck-management"],
  "how-to-change-aquarium-water-without-stressing-fish": ["rspca-water-quality", "merck-management"],
  "first-aquarium-equipment-checklist": ["rspca-aquarium", "merck-home"],
  "how-to-create-depth-in-aquascaping": ["ada-guide", "ada-iwagumi"],
  "why-is-my-aquarium-nitrate-always-high": ["epa-nutrients", "merck-environmental", "osu-nitrification"],
  "protein-skimmer-saltwater-aquarium": ["gsa-skimmers", "merck-management"],
  "aquarium-ph-understanding-adjusting-safely": ["osu-aquaponics", "uf-water-quality", "merck-ranges"],
  "tds-meter-aquarium-total-dissolved-solids": ["uf-water-quality", "merck-management"],
  "aquarium-ph-buffering": ["osu-aquaponics", "uf-water-quality"],
  "fowrl-vs-reef-tank": ["noaa-coral-reefs", "merck-home", "noaa-salinity"],
  "aquarium-phosphate": ["epa-nutrients", "pennstate-algae"],
  "iwagumi-aquascaping": ["ada-iwagumi", "ada-guide"],
  "choosing-seiryu-stone-iwagumi": ["ada-iwagumi", "ada-guide"],
  "low-tech-aquarium": ["tropica-guides", "pmc-aquatic-plants", "pennstate-algae"],
  "brown-diatoms-in-a-new-aquarium": ["rspca-water-quality", "pennstate-algae", "tropica-guides"],
  "the-art-of-using-driftwood-in-nature-aquarium": ["ada-guide", "ada-iwagumi"],
  "20-30l-nano-aquarium-the-perfect-choice-for-beginners": ["rspca-aquarium", "merck-home"],
  "saltwater-aquarium-cycling": ["noaa-coral-reefs", "osu-nitrification", "merck-management", "noaa-salinity"],
  "nano-iwagumi-aquascape": ["ada-iwagumi", "ada-guide"],
  "ammonia-nitrite-nitrate-aquarium": ["merck-environmental", "merck-management", "osu-nitrification"],
  "soft-corals-beginners-guide-reef-aquarium": ["noaa-coral-reefs", "pmc-coral-alkalinity"],
  "refractometer-vs-hydrometer-salinity": ["noaa-salinity", "uf-water-quality"],
  "zoanthids-care": ["noaa-coral-reefs", "pmc-coral-acidification"],
  "hammer-coral-care-guide": ["pmc-coral-alkalinity", "pmc-coral-acidification", "noaa-coral-reefs"],
  "lps-corals-guide": ["pmc-coral-alkalinity", "noaa-coral-reefs"],
  "cloudy-aquarium-water": ["merck-environmental", "rspca-water-quality"],
  "how-to-cycle-a-shrimp-tank": ["osu-nitrification", "rspca-water-quality", "merck-management"],
  "neocaridina-shrimp-reproduction-cycle": ["pmc-neocaridina-biology", "pmc-neocaridina-molt"],
  "low-tech-aquarium-without-co2": ["tropica-guides", "pmc-aquatic-plants", "ada-guide"],
  "aquarium-algae-types-causes-identification": ["pennstate-algae", "epa-nutrients", "tropica-guides"],
  "how-often-should-you-change-aquarium-water": ["rspca-water-quality", "merck-management"],
  "setting-up-a-40cm-aquarium-for-beginners-step-by-step": ["rspca-aquarium", "merck-home", "merck-management"],
  "your-first-30-days-with-an-aquarium-a-beginner-s-journal": ["rspca-water-quality", "osu-nitrification", "merck-management"],
  "the-nitrogen-cycle-the-foundation-of-every-aquarium": ["osu-nitrification", "rspca-water-quality", "merck-management"],
  "new-tank-syndrome": ["merck-management", "osu-nitrification", "merck-environmental"],
  "why-does-a-planted-aquarium-need-co2": ["pmc-aquatic-plants", "tropica-guides", "ada-guide"],
  "black-beard-algae-bba-causes-and-how-to-get-rid-of-it": ["pennstate-algae", "tropica-guides", "epa-nutrients"],
  "ph-gh-kh-tds-and-ammonia-explained-simply": ["uf-water-quality", "osu-water-quality", "merck-ranges"],
  "green-spot-algae-causes-and-how-to-get-rid-of-it": ["pennstate-algae", "tropica-guides"],
  "how-to-set-up-a-neocaridina-shrimp-tank": ["pmc-neocaridina-biology", "rspca-water-quality", "merck-home"],
  "what-is-biofilm-and-why-shrimp-need-it": ["pmc-neocaridina-biology", "pmc-aquatic-plants"],
  "essential-minerals-for-aquarium-shrimp": ["pmc-neocaridina-molt", "uf-water-quality"],
  "why-do-shrimp-fail-to-molt-successfully": ["pmc-neocaridina-molt", "pmc-neocaridina-biology"],
  "mini-cycle-after-cleaning-aquarium-filter": ["osu-nitrification", "merck-management", "merck-environmental"],
}

export function buildReferenceEntries(slug, accessedAt = "2026-12-17") {
  const ids = REFERENCES_BY_SLUG[slug]
  if (!ids) return null
  return ids.map((id) => {
    const s = SOURCES[id]
    if (!s) throw new Error(`Unknown source ${id}`)
    return { _key: id, title: s.title, publisher: s.publisher, url: s.url, accessedAt }
  })
}

if (process.argv[2] === "verify") {
  const out = []
  for (const [id, s] of Object.entries(SOURCES)) {
    let status = 0
    try {
      const { execFileSync } = await import("node:child_process")
      status = Number(execFileSync("curl.exe", ["-s", "-o", "NUL", "-w", "%{http_code}", "-L", "--max-redirs", "10", "--max-time", "30", "-A", "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/120 Safari/537.36", s.url]).toString().trim())
    } catch {}
    out.push({ id, title: s.title, publisher: s.publisher, url: s.url, status, accessedAt: "2026-12-17" })
  }
  fs.writeFileSync("reports/reference-verification.json", JSON.stringify(out, null, 1))
  console.log("verified", out.length, "failures", out.filter((o) => o.status !== 200).map((o) => o.id))
}
