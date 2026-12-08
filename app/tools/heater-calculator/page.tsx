import type { Metadata } from "next"
import CalculatorLayout from "@/app/components/tools/CalculatorLayout"
import HeaterCalculator from "@/app/components/tools/HeaterCalculator"

const TITLE = "Aquarium Heater Size Calculator"
const DESCRIPTION =
  "Estimate the heater wattage for your tank from water volume, room temperature, target temperature and whether the tank is covered."

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: "https://www.aquamind.life/tools/heater-calculator" },
  openGraph: { title: TITLE, description: DESCRIPTION, type: "website", locale: "en_US", images: [{ url: `https://www.aquamind.life/tools/og?title=${encodeURIComponent(TITLE)}`, width: 1200, height: 630 }] },
  twitter: { card: "summary_large_image", title: TITLE, description: DESCRIPTION },
}

export default function HeaterCalculatorPage() {
  return (
    <CalculatorLayout
      title={TITLE}
      description="Estimate a sensible heater wattage range for your tank. The result accounts for volume, temperature rise and whether the tank has a lid."
      disclaimer="Heater sizing is an estimate. Room insulation, air movement, lid, substrate, flow and heater placement all affect heat loss. Use a thermostat-controlled heater, a separate thermometer and a second heater for large tanks where redundancy matters."
      related={[
        { href: "/equipment", label: "Equipment Database" },
        { href: "/tools/aquarium-volume", label: "Volume Calculator" },
        { href: "/tools/aquarium-setup-cost-calculator", label: "Setup Cost Calculator" },
      ]}
      learn={[
        { href: "/posts/first-aquarium-equipment-checklist", label: "First equipment checklist" },
        { href: "/problems/temperature-shock", label: "Temperature shock" },
      ]}
      schemaUrl="/tools/heater-calculator"
      howTo={{
        url: "/tools/heater-calculator",
        steps: [
          { name: "Enter tank volume", text: "Use the actual water volume, not the empty tank size." },
          { name: "Enter room temperature", text: "Use the coldest normal room temperature, not the warmest." },
          { name: "Enter target temperature", text: "Choose the temperature your livestock needs." },
          { name: "Choose covered or open", text: "An open top loses more heat and usually needs the upper end of the range." },
          { name: "Review the range", text: "Use a thermostat and a separate thermometer; consider two smaller heaters for large tanks." },
        ],
      }}
    >
      <HeaterCalculator />
    </CalculatorLayout>
  )
}
