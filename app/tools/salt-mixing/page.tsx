import type { Metadata } from "next"
import CalculatorLayout from "@/app/components/tools/CalculatorLayout"
import SaltMixingCalculator from "@/app/components/tools/SaltMixingCalculator"
import { TOOL_LEARN_LINKS } from "@/lib/related"

export const metadata: Metadata = {
  title: "Saltwater Mixing Calculator",
  description: "Estimate how much marine salt mix (grams or kg) you need for your reef or saltwater aquarium water changes.",
  alternates: { canonical: "https://www.aquamind.life/tools/salt-mixing" },
  openGraph: {
    title: "Saltwater Mixing Calculator",
    description: "Estimate how much marine salt mix (grams or kg) you need for your reef or saltwater aquarium water changes.",
    type: "website",
    locale: "en_US",
  },
  twitter: {
    card: "summary_large_image",
    title: "Saltwater Mixing Calculator",
    description: "Estimate how much marine salt mix (grams or kg) you need for your reef or saltwater aquarium water changes.",
  },
}

export default function SaltMixingPage() {
  return (
    <CalculatorLayout
      title="Saltwater Mixing Calculator"
      description="Plan your water change batches. Based on the widely used figure of about 35 g of salt mix per liter to reach a specific gravity of 1.023 (at 25°C), scaled linearly for your target salinity."
      disclaimer="Salt mixes differ between brands and batches. Always dissolve the salt fully in RO/DI or fresh water, aerate overnight, and verify salinity with a calibrated refractometer or hydrometer before adding to the tank. Never add dry salt directly to an aquarium."
      related={[
        { href: "/tools/aquarium-volume", label: "Aquarium Volume Calculator" },
        { href: "/tools/pump-flow", label: "Aquarium Filter Flow Rate Calculator" },
      ]}
      learn={TOOL_LEARN_LINKS["/tools/salt-mixing"]}
      toolSlug="salt-mixing"
      howTo={{
        url: "/tools/salt-mixing",
        steps: [
          { name: "Enter the batch volume", text: "Enter how many liters of fresh saltwater you want to prepare." },
          { name: "Set your target salinity", text: "Use the default 35 g/L (specific gravity ~1.023) or adjust for your system." },
          { name: "Calculate the salt weight", text: "The calculator returns the grams (or kg) of salt mix needed for the batch." },
          { name: "Mix and verify", text: "Dissolve the salt in RO/DI water, aerate overnight, and confirm salinity with a calibrated refractometer." },
        ],
      }}
    >
      <SaltMixingCalculator />
    </CalculatorLayout>
  )
}
