import type { Metadata } from "next"
import CalculatorLayout from "@/app/components/tools/CalculatorLayout"
import StockingCalculator from "@/app/components/tools/StockingCalculator"
import { TOOL_LEARN_LINKS } from "@/lib/related"

const TITLE = "Aquarium Stocking Calculator"
const DESCRIPTION =
  "Screen a planned fish group without the misleading one-inch-per-gallon rule. Check adult size, footprint, group size, filtration and missing data."

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: "https://www.aquamind.life/tools/stocking" },
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    type: "website",
    locale: "en_US",
  },
  twitter: {
    card: "summary_large_image",
    title: TITLE,
    description: DESCRIPTION,
  },
}

export default function StockingPage() {
  return (
    <CalculatorLayout
      title={TITLE}
      description="A screening checklist, not a fish-count guarantee. Enter adult size, tank footprint, group size and filtration to see where the plan needs review and which data is still unknown."
      disclaimer="This tool does not calculate a safe number of fish. Adult size, body shape, activity, territory, surface area, filtration, planting and maintenance all change the real carrying capacity. Always verify each species' minimum tank size and care requirements."
      related={[
        { href: "/tools/stocking-planner", label: "Multi-species Stocking Planner" },
        { href: "/tools/compatibility-checker", label: "Compatibility Checker" },
        { href: "/tools/pump-flow", label: "Aquarium Filter Flow Rate Calculator" },
        { href: "/species", label: "Fish Species Database" },
        { href: "/problems/diagnose", label: "Aquarium SOS" },
      ]}
      learn={TOOL_LEARN_LINKS["/tools/stocking"]}
      toolSlug="stocking"
      howTo={{
        url: "/tools/stocking",
        steps: [
          { name: "Enter tank volume and footprint", text: "Volume plus length lets the screening check swimming space." },
          { name: "Add the fish plan", text: "Enter the number of fish and their average adult size, not purchase size." },
          { name: "Add optional context", text: "Group size, schooling behaviour and filter turnover improve the review." },
          { name: "Read the checks", text: "Review flags and unknown data; do not treat a no-red-flags result as a capacity guarantee." },
        ],
      }}
    >
      <StockingCalculator />
    </CalculatorLayout>
  )
}
