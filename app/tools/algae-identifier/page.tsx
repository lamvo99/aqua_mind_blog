import type { Metadata } from "next"
import CalculatorLayout from "@/app/components/tools/CalculatorLayout"
import AlgaeIdentifier from "@/app/components/tools/AlgaeIdentifier"
import { JsonLd, webApplicationSchema } from "@/lib/seo/jsonld"

const description =
  "Describe the algae you can see and get the most likely type, its common causes, first steps and the full removal guide. Covers black beard, green spot, brown diatoms, hair, staghorn, cyanobacteria and green water."

export const metadata: Metadata = {
  title: "Aquarium Algae Identifier: What Is Growing in Your Tank?",
  description,
  alternates: { canonical: "https://www.aquamind.life/tools/algae-identifier" },
  openGraph: {
    title: "Aquarium Algae Identifier: What Is Growing in Your Tank?",
    description,
    type: "website",
    locale: "en_US",
    images: [{ url: `https://www.aquamind.life/tools/og?title=${encodeURIComponent("Aquarium Algae Identifier")}`, width: 1200, height: 630 }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Aquarium Algae Identifier: What Is Growing in Your Tank?",
    description,
  },
}

export default function AlgaeIdentifierPage() {
  return (
    <>
      <JsonLd
        data={webApplicationSchema({
          name: "Aquarium Algae Identifier",
          description,
          url: "/tools/algae-identifier",
        })}
      />
      <CalculatorLayout
        title="Aquarium Algae Identifier"
        description="Match what you see to the most likely algae or bacterial bloom, then get a cause checklist and the first steps that actually address it."
        disclaimer="Algae identification from a description is a starting point. Two growths can look similar, and the fix depends on your light, CO₂, nutrient and stocking baseline. Confirm with water tests before using any treatment."
        related={[
          { href: "/tools/filter-finder", label: "Filter Finder" },
          { href: "/tools/aquarium-water-test-interpreter", label: "Water Test Interpreter" },
          { href: "/tools/lighting", label: "Lighting Calculator" },
        ]}
        learn={[
          { href: "/posts/aquarium-algae-types-causes-identification", label: "Algae identification guide" },
          { href: "/posts/black-beard-algae-bba-causes-and-how-to-get-rid-of-it", label: "Black beard algae" },
          { href: "/posts/green-spot-algae-causes-and-how-to-get-rid-of-it", label: "Green spot algae" },
          { href: "/posts/brown-diatoms-in-a-new-aquarium", label: "Brown diatoms" },
        ]}
        howTo={{
          url: "/tools/algae-identifier",
          steps: [
            { name: "Describe the growth", text: "Pick the closest appearance: tufts, dots, dust, strands, antlers, film, green water or brown snot." },
            { name: "Set the tank age", text: "New tanks, established tanks and reefs have different likely causes." },
            { name: "Review the result", text: "Check the likely causes and first steps before treating anything." },
            { name: "Confirm with tests", text: "Use water tests and the full guide to confirm the cause, then adjust light, CO₂, nutrients and maintenance." },
          ],
        }}
      >
        <AlgaeIdentifier />
      </CalculatorLayout>
    </>
  )
}
