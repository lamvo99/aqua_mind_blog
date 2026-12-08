import type { Metadata } from "next"
import CalculatorLayout from "@/app/components/tools/CalculatorLayout"
import FilterFinder from "@/app/components/tools/FilterFinder"
import { JsonLd, webApplicationSchema } from "@/lib/seo/jsonld"

const description =
  "Answer five questions and get a shortlist of aquarium filter types, a target flow rate in L/h, a media plan and maintenance advice for your tank size and stocking."

export const metadata: Metadata = {
  title: "Aquarium Filter Finder: Which Filter Do You Need?",
  description,
  alternates: { canonical: "https://www.aquamind.life/tools/filter-finder" },
  openGraph: {
    title: "Aquarium Filter Finder: Which Filter Do You Need?",
    description,
    type: "website",
    locale: "en_US",
    images: [{ url: `https://www.aquamind.life/tools/og?title=${encodeURIComponent("Aquarium Filter Finder")}`, width: 1200, height: 630 }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Aquarium Filter Finder: Which Filter Do You Need?",
    description,
  },
}

export default function FilterFinderPage() {
  return (
    <>
      <JsonLd
        data={webApplicationSchema({
          name: "Aquarium Filter Finder",
          description,
          url: "/tools/filter-finder",
        })}
      />
      <CalculatorLayout
        title="Aquarium Filter Finder"
        description="Choose a filter by tank size, stocking level, noise tolerance and budget. The result includes a target flow range, the three best-fit filter types and what to watch out for."
        disclaimer="Filter choice depends on the whole system, not one number. Treat the flow range as a starting point: check the filter's rated flow at your actual head height, confirm the intake is safe for shrimp or fry, and adjust based on fish behaviour and water tests."
        related={[
          { href: "/tools/pump-flow", label: "Pump & Filter Flow" },
          { href: "/tools/aquarium-volume", label: "Aquarium Volume" },
          { href: "/tools/aquarium-setup-cost-calculator", label: "Setup Cost Planner" },
        ]}
        learn={[
          { href: "/posts/different-types-of-aquarium-filters-pros-and-cons", label: "Filter types compared" },
          { href: "/problems/filter-crash", label: "Filter crash triage" },
          { href: "/problems/low-filter-flow", label: "Low filter flow" },
        ]}
        howTo={{
          url: "/tools/filter-finder",
          steps: [
            { name: "Enter tank volume", text: "Use the actual water volume in litres." },
            { name: "Choose tank type", text: "Community, planted, shrimp/fry or marine — each has a different turnover target." },
            { name: "Set stocking and noise", text: "Heavy stocking raises the flow target; quiet systems favour sponges, internals or canisters." },
            { name: "Pick a budget tier", text: "Budget, mid-range or premium changes the recommended filter type." },
            { name: "Review the shortlist", text: "Compare the top three types, their maintenance needs and the media plan." },
          ],
        }}
      >
        <FilterFinder />
      </CalculatorLayout>
    </>
  )
}
