import type { Metadata } from "next"
import CalculatorLayout from "@/app/components/tools/CalculatorLayout"
import SetupCostCalculator from "@/app/components/tools/SetupCostCalculator"
import { UtilitySection } from "@/app/components/tools/utility/UtilityUi"
import { TOOL_LEARN_LINKS } from "@/lib/related"

const CANONICAL = "https://www.aquamind.life/tools/aquarium-setup-cost-calculator"
const TITLE = "Aquarium Setup Cost Calculator"
const DESCRIPTION =
  "Estimate aquarium setup and running costs with an itemized US price snapshot: low/median/high bands, owned items, editable prices, setup profiles, electricity and recurring costs."

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: CANONICAL },
  openGraph: { title: TITLE, description: DESCRIPTION, url: CANONICAL, type: "website", locale: "en_US" },
  twitter: { card: "summary_large_image", title: TITLE, description: DESCRIPTION },
}

export default function SetupCostCalculatorPage() {
  return (
    <CalculatorLayout
      title={TITLE}
      description="See what is included, what you already own and what the setup really costs. The planner separates upfront equipment from monthly consumables and electricity, and keeps low/median/high bands explicit."
      disclaimer="Prices are a dated US planning snapshot, not a quote or a global average. Retail prices vary by region and change often. Edit any price, mark owned items, and add tax/shipping locally before buying."
      related={[
        { href: "/tools/aquarium-volume", label: "Aquarium Volume Calculator" },
        { href: "/tools/water-change", label: "Aquarium Water Change Calculator" },
        { href: "/tools/compatibility-checker", label: "Compatibility Checker" },
        { href: "/start-here", label: "Start Here" },
      ]}
      learn={TOOL_LEARN_LINKS["/tools/aquarium-volume"]}
      howTo={{
        url: CANONICAL,
        steps: [
          { name: "Choose a profile", text: "Freshwater community, planted low/high-tech, FOWLR or reef." },
          { name: "Set the tank", text: "Enter volume and choose the items you need." },
          { name: "Mark owned items and edit prices", text: "Owned items are excluded from the purchase total." },
          { name: "Review the bands", text: "Compare low/median/high upfront and recurring estimates." },
        ],
      }}
    >
      <SetupCostCalculator />

      <UtilitySection title="What is included in the estimate">
        <p>
          The planner itemizes tank, support, filtration, heating/lighting, water care/testing,
          substrate/hardscape, maintenance, marine equipment and running costs. Livestock and plants are
          optional line items, not a fixed basket. A 10-gallon starter kit is shown with its included
          components so those items are not double-counted.
        </p>
      </UtilitySection>

      <UtilitySection title="Price methodology and limitations">
        <p>
          The base catalog is a US/USD snapshot reviewed on 2026-11-29. Items with fewer than three
          comparable regular-price observations are labelled limited or estimate; sale prices are kept
          separate and are not mixed into the regular median. Prices are not converted into local-market
          quotes outside the US.
        </p>
        <p>
          Electricity uses watts × hours/day × duty cycle / 1000 for kWh/day, then × 365 × your price per
          kWh. A heater&apos;s nameplate wattage is maximum draw, not continuous use; adjust the duty cycle
          for your room, season and lid.
        </p>
      </UtilitySection>

      <UtilitySection title="What this planner does not do">
        <p>
          It does not scrape retailers, promise a current price, include tax/shipping, or recommend a
          specific brand. It does not turn a starter-kit sale price into a global average. Marine and reef
          coverage is limited; verify equipment sizing and current prices before purchase.
        </p>
      </UtilitySection>

      <UtilitySection title="Before you buy">
        <ul className="list-disc pl-5 space-y-1">
          <li>Confirm the tank stand is load-rated for the filled weight.</li>
          <li>Use GFCI protection and drip loops for every powered device.</li>
          <li>Budget quarantine and test kits before adding livestock.</li>
          <li>Plan recurring media, reagents, food, salt and electricity, not just the tank.</li>
        </ul>
        <p className="text-xs text-gray-500 dark:text-slate-400">
          Research references: PetSmart/Petco product pages, Petco setup cost guide, Tank &amp; Tech 20-gallon
          breakdown, Aquarium for Beginners 20-gallon example. Prices observed 2026-11-29, US only.
        </p>
      </UtilitySection>
    </CalculatorLayout>
  )
}
