import type { Metadata } from "next"
import Link from "next/link"
import { Suspense } from "react"
import CalculatorLayout from "@/app/components/tools/CalculatorLayout"
import FishCompatibilityChecker from "@/app/components/tools/FishCompatibilityChecker"
import { UtilitySection } from "@/app/components/tools/utility/UtilityUi"
import { client } from "@/lib/sanity"
import type { CompatSpecies } from "@/lib/tools/compatibility/engine"
import { TOOL_LEARN_LINKS } from "@/lib/related"

const CANONICAL = "https://www.aquamind.life/tools/compatibility-checker"
const TITLE = "Fish Compatibility Checker"
const DESCRIPTION =
  "Check whether fish species can share a tank using published care data: water type, temperature, pH, hardness, tank volume and footprint, temperament, social needs and curated conflicts."

const STATE_KEYS = ["fish", "volume", "system", "length", "width", "temp", "ph", "gh"] as const

export async function generateMetadata({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>
}): Promise<Metadata> {
  const params = await searchParams
  const hasState = STATE_KEYS.some((key) => {
    const value = params[key]
    return typeof value === "string" ? value.length > 0 : Array.isArray(value) && value.length > 0
  })
  return {
    title: TITLE,
    description: DESCRIPTION,
    alternates: { canonical: CANONICAL },
    ...(hasState ? { robots: { index: false, follow: true } } : {}),
    openGraph: { title: TITLE, description: DESCRIPTION, url: CANONICAL, type: "website", locale: "en_US" },
    twitter: { card: "summary_large_image", title: TITLE, description: DESCRIPTION },
  }
}

export const revalidate = 86400

async function getSpecies(): Promise<CompatSpecies[]> {
  const rows = await client.fetch<CompatSpecies[]>(
    `*[_type == "species" && defined(slug.current) && defined(name) && !(_id in path("drafts.**"))] | order(name asc) {
      _id, name, scientificName, "slug": slug.current,
      waterType, sizeCm, tankSizeMinL, minTankLengthCm, minTankWidthCm,
      tempMinC, tempMaxC, phMin, phMax, ghMin, ghMax,
      temperament, waterZone, schooling, diet, isPredator, reefCompatibility,
      compatibleSpecies[]{ "slug": ref->slug.current, conditions, confidence },
      incompatibleSpecies[]{ "slug": ref->slug.current, reason },
      predatorPrey[]{ "slug": ref->slug.current, sizeCondition }
    }`
  )
  return (rows || []).map((species) => ({
    ...species,
    compatibleSpecies: (species.compatibleSpecies || []).filter((entry) => entry && entry.slug),
    incompatibleSpecies: (species.incompatibleSpecies || []).filter((entry) => entry && entry.slug),
    predatorPrey: (species.predatorPrey || []).filter((entry) => entry && entry.slug),
  }))
}

export default async function CompatibilityCheckerPage() {
  const species = await getSpecies()

  return (
    <CalculatorLayout
      title={TITLE}
      description="Plan a community tank with evidence. Select species and tank details to see shared temperature, pH and hardness windows, footprint and volume warnings, curated conflicts and exactly which care data is missing."
      disclaimer="This is a screening tool, not a guarantee. Compatibility depends on individual temperament, tank layout, group size, quarantine and long-term care. Always verify the species profile and observe new fish closely."
      related={[
        { href: "/tools/stocking", label: "Fish Stocking Calculator" },
        { href: "/species", label: "Fish Species Database" },
        { href: "/problems", label: "Common Fish Problems" },
        { href: "/tools/aquarium-water-test-interpreter", label: "Water Test Interpreter" },
      ]}
      learn={TOOL_LEARN_LINKS["/tools/compatibility-checker"]}
      howTo={{
        url: "/tools/compatibility-checker",
        steps: [
          { name: "Choose your system", text: "Select freshwater, saltwater, brackish or reef." },
          { name: "Add tank context", text: "Enter volume, and length/width when a species has a footprint requirement." },
          { name: "Select species", text: "Search published species and add 2-8 candidates with group counts." },
          { name: "Review the factors", text: "Read hard conflicts, cautions, missing data and next checks before purchase." },
        ],
      }}
    >
      <Suspense fallback={<p className="text-sm text-gray-500 dark:text-slate-400">Loading species data…</p>}>
        <FishCompatibilityChecker species={species} />
      </Suspense>

      <UtilitySection title="How the compatibility screening works">
        <p>
          The checker compares published care fields from the AquaMind species database. Curated
          incompatible and predator/prey records are treated as hard conflicts. Water type, temperature,
          pH, GH, minimum volume, footprint, temperament and social needs are then screened in order.
        </p>
        <p>
          A missing value is shown as unknown — it is never treated as a pass. A high number of passing
          checks cannot override a curated incompatibility, a freshwater/marine mismatch or no shared
          temperature window.
        </p>
      </UtilitySection>

      <UtilitySection title="What this tool does not do">
        <p>
          It does not calculate fish per gallon, promise a disease-free community, or replace quarantine.
          It does not use a universal size ratio as proof of predation; `isPredator` is only a warning
          signal when the curated predator/prey data is absent.
        </p>
      </UtilitySection>

      <UtilitySection title="Before you buy">
        <ul className="list-disc pl-5 space-y-1">
          <li>Verify adult size, minimum footprint and group size on each species profile.</li>
          <li>Check the shared temperature and pH window; do not force a compromise with rapid additives.</li>
          <li>Plan hiding places and territories, especially with semi-aggressive species.</li>
          <li>Quarantine new fish and monitor behavior for the first weeks.</li>
        </ul>
        <p className="text-xs text-gray-500 dark:text-slate-400">
          Data source: AquaMind published species records. Related reading:{" "}
          <Link href="/posts" className="underline">aquarium articles</Link> and{" "}
          <Link href="/problems" className="underline">problem guides</Link>.
        </p>
      </UtilitySection>
    </CalculatorLayout>
  )
}
