import type { Metadata } from "next"
import CalculatorLayout from "@/app/components/tools/CalculatorLayout"
import WaterChangeCalculator from "@/app/components/tools/WaterChangeCalculator"
import { TOOL_LEARN_LINKS } from "@/lib/related"

export const metadata: Metadata = {
  title: "Aquarium Water Change Calculator",
  description: "Plan aquarium water changes: calculate the volume to replace and estimate the impact on water parameters like nitrate.",
  alternates: { canonical: "https://www.aquamind.life/tools/water-change" },
  openGraph: {
    title: "Aquarium Water Change Calculator",
    description: "Plan aquarium water changes: calculate the volume to replace and estimate the impact on water parameters like nitrate.",
    type: "website",
    locale: "en_US",
  },
  twitter: {
    card: "summary_large_image",
    title: "Aquarium Water Change Calculator",
    description: "Plan aquarium water changes: calculate the volume to replace and estimate the impact on water parameters like nitrate.",
  },
}

export default function WaterChangePage() {
  return (
    <CalculatorLayout
      title="Aquarium Water Change Calculator"
      description="Work out exactly how much water to replace and see the estimated effect on your water parameters."
      disclaimer="Parameter estimates are calculated from a simple dilution model. They do not replace real test kits — always verify your water with a reliable test kit after a water change."
      related={[
        { href: "/tools/aquarium-volume", label: "Aquarium Volume Calculator" },
        { href: "/tools/co2", label: "Aquarium CO2 Calculator" },
      ]}
      learn={TOOL_LEARN_LINKS["/tools/water-change"]}
      toolSlug="water-change"
      howTo={{
        url: "/tools/water-change",
        steps: [
          { name: "Enter tank volume", text: "Enter your tank's actual water volume in liters." },
          { name: "Set the change percentage", text: "Choose how much water to replace — 10–30% weekly is a common routine." },
          { name: "Calculate", text: "The calculator returns the exact volume to remove and the estimated effect on parameters like nitrate." },
          { name: "Match the new water", text: "Prepare replacement water at the same temperature and treat it with conditioner before adding." },
        ],
      }}
    >
      <WaterChangeCalculator />
    </CalculatorLayout>
  )
}
