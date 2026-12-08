import type { Metadata } from "next"
import CalculatorLayout from "@/app/components/tools/CalculatorLayout"
import StockingPlanner from "@/app/components/tools/StockingPlanner"
import { getStockingSpecies } from "@/lib/tool-data"

const TITLE = "Aquarium Stocking Planner"
const DESCRIPTION =
  "Build a multi-species stocking plan, screen adult size, tank minimums, group size, temperature/pH overlap and filtration before you buy."

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: "https://www.aquamind.life/tools/stocking-planner" },
  openGraph: { title: TITLE, description: DESCRIPTION, type: "website", locale: "en_US", images: [{ url: `https://www.aquamind.life/tools/og?title=${encodeURIComponent(TITLE)}`, width: 1200, height: 630 }] },
  twitter: { card: "summary_large_image", title: TITLE, description: DESCRIPTION },
}

export default async function StockingPlannerPage() {
  const species = await getStockingSpecies()

  return (
    <CalculatorLayout
      title={TITLE}
      description="Add the fish you are considering. The planner screens adult size, minimum tank, footprint, group size, temperature/pH overlap and filtration — then shows what still needs a manual check."
      disclaimer="This is a screening checklist, not a safe fish-count guarantee. Adult size, body shape, territory, filtration, planting and maintenance all affect the real carrying capacity. Verify every species before purchase."
      related={[
        { href: "/tools/compatibility-checker", label: "Compatibility Checker" },
        { href: "/tools/stocking", label: "Single-plan Stocking Review" },
        { href: "/tools/pump-flow", label: "Filter Flow Calculator" },
        { href: "/species", label: "Fish Database" },
      ]}
      learn={[
        { href: "/posts/the-nitrogen-cycle-explained-simply", label: "Nitrogen cycle for beginners" },
        { href: "/posts/20-30l-nano-aquarium-the-perfect-choice-for-beginners", label: "Nano tank guide" },
      ]}
      schemaUrl="/tools/stocking-planner"
      howTo={{
        url: "/tools/stocking-planner",
        steps: [
          { name: "Enter the tank", text: "Use the actual water volume and, if possible, the tank length and width." },
          { name: "Add species", text: "Search the fish database and add the species you are considering." },
          { name: "Set counts", text: "Enter the planned group size for each species." },
          { name: "Screen the plan", text: "Review minimum tank, footprint, group size, temperature/pH overlap and filtration flags." },
        ],
      }}
    >
      <StockingPlanner species={species} />
    </CalculatorLayout>
  )
}
