import type { Metadata } from "next"
import { Suspense } from "react"
import CalculatorLayout from "@/app/components/tools/CalculatorLayout"
import WaterTestInterpreter from "@/app/components/tools/WaterTestInterpreter"
import { UtilitySection } from "@/app/components/tools/utility/UtilityUi"
import { client } from "@/lib/sanity"
import type { SpeciesWaterRange } from "@/lib/tools/water/types"
import { TOOL_LEARN_LINKS } from "@/lib/related"

const CANONICAL = "https://www.aquamind.life/tools/aquarium-water-test-interpreter"
const TITLE = "Aquarium Water Test Interpreter"
const DESCRIPTION =
  "Interpret aquarium test readings in context: freshwater, planted, brackish, marine or reef, cycling stage, species ranges, units and ammonia toxicity caveats."

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: CANONICAL },
  openGraph: { title: TITLE, description: DESCRIPTION, url: CANONICAL, type: "website", locale: "en_US" },
  twitter: { card: "summary_large_image", title: TITLE, description: DESCRIPTION },
}

export const revalidate = 86400

async function getSpecies(): Promise<SpeciesWaterRange[]> {
  return await client.fetch<SpeciesWaterRange[]>(
    `*[_type == "species" && defined(slug.current) && defined(name) && !(_id in path("drafts.**"))] | order(name asc) {
      _id, name, "slug": slug.current, tempMinC, tempMaxC, phMin, phMax, ghMin, ghMax
    }`
  )
}

export default async function WaterInterpreterPage() {
  const species = await getSpecies()

  return (
    <CalculatorLayout
      title={TITLE}
      description="Turn test numbers into context. Choose your system and tank stage, enter the readings you have, and see which values are within the selected guidance, which need a next check, and what not to change blindly."
      disclaimer="This is an interpretation aid, not a fish-health diagnosis or treatment prescription. Test kits have resolution limits and units/bases differ. Do not use medication, salt or pH adjusters without identifying the cause."
      related={[
        { href: "/tools/water-change", label: "Water Change Calculator" },
        { href: "/problems/diagnose", label: "Aquarium SOS" },
        { href: "/problems", label: "Problem Guides" },
        { href: "/tools/compatibility-checker", label: "Compatibility Checker" },
      ]}
      learn={TOOL_LEARN_LINKS["/tools/water-change"]}
      howTo={{
        url: CANONICAL,
        steps: [
          { name: "Choose system and stage", text: "Freshwater, planted, brackish, marine or reef; cycling or established." },
          { name: "Enter readings", text: "Use the units and basis printed on your test kit." },
          { name: "Review each parameter", text: "See within-band, outside-band or potential concern with the reason." },
          { name: "Take the next check", text: "Verify units, repeat boundary readings and use the linked tools." },
        ],
      }}
    >
      <Suspense fallback={<p className="text-sm text-gray-500 dark:text-slate-400">Loading species context…</p>}>
        <WaterTestInterpreter species={species} />
      </Suspense>

      <UtilitySection title="Why one “ideal range” is not enough">
        <p>
          Water quality depends on the system, species, tank stage and test method. Ammonia toxicity
          changes with pH and temperature; total ammonia (TAN) and un-ionized NH3 are not interchangeable.
          Nitrate and salinity targets differ between freshwater, brackish, fish-only marine and reef tanks.
        </p>
        <p>
          The interpreter uses cautious general screening bands only when no species range is selected.
          When species are selected, it compares the reading against each species range and reports how
          many include the value — it never averages the ranges.
        </p>
      </UtilitySection>

      <UtilitySection title="Ammonia safety boundary">
        <p>
          For freshwater only, TAN + pH + temperature can produce a screening estimate of un-ionized
          NH3 using the Emerson et al. (1975) equilibrium approximation. It is shown as an estimate, not
          a toxicity verdict. The freshwater formula is deliberately not applied to saltwater or brackish
          water, where salinity changes the equilibrium.
        </p>
        <ul className="list-disc pl-5 space-y-1">
          <li>Detectable ammonia or nitrite in an established stocked tank is a potential concern.</li>
          <li>During cycling, some ammonia/nitrite can be expected but still needs monitoring.</li>
          <li>Check filter flow and aeration before adding products; do not clean all biofilter media at once.</li>
        </ul>
      </UtilitySection>

      <UtilitySection title="Units and conversions">
        <p>
          The tool accepts C/F and mg/L or ppm. Nitrate can be entered as NO3 or NO3-N
          (NO3 = NO3-N × 4.43); nitrite as NO2 or NO2-N (NO2 = NO2-N × 3.29). If the basis is unknown,
          the reading is marked unknown rather than converted. Salinity must specify specific gravity or
          ppt/PSU; no conversion is applied without calibration context.
        </p>
        <p className="text-xs text-gray-500 dark:text-slate-400">
          Sources: Merck Veterinary Manual (aquarium fish management; environmental diseases), UF/IFAS
          ammonia in aquatic systems, Emerson et al. 1975, API test kit instructions.
        </p>
      </UtilitySection>
    </CalculatorLayout>
  )
}
