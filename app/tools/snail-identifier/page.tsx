import type { Metadata } from "next"
import CalculatorLayout from "@/app/components/tools/CalculatorLayout"
import SnailIdentifier from "@/app/components/tools/SnailIdentifier"

const TITLE = "Aquarium Snail Identifier"
const DESCRIPTION =
  "Identify common aquarium snails by shell shape: bladder, ramshorn, Malaysian trumpet, apple, nerite and assassin snails."

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: "https://www.aquamind.life/tools/snail-identifier" },
  openGraph: { title: TITLE, description: DESCRIPTION, type: "website", locale: "en_US", images: [{ url: `https://www.aquamind.life/tools/og?title=${encodeURIComponent(TITLE)}`, width: 1200, height: 630 }] },
  twitter: { card: "summary_large_image", title: TITLE, description: DESCRIPTION },
}

export default function SnailIdentifierPage() {
  return (
    <CalculatorLayout
      title={TITLE}
      description="Match the shell shape to the most likely snail, then see whether it is beneficial, a pest, or a mixed cleanup-crew member."
      disclaimer="Shell shape is a starting point. Colour, size, behaviour and location help confirm the species. Do not use copper-based medications without checking sensitivity; some snails are intentionally kept as cleanup crew."
      related={[
        { href: "/invertebrates", label: "Invertebrate Database" },
        { href: "/tools/algae-identifier", label: "Algae Identifier" },
        { href: "/tools/stocking-planner", label: "Stocking Planner" },
      ]}
      learn={[
        { href: "/posts/aquarium-fish-food-types-and-how-to-use-them", label: "Feeding guide" },
        { href: "/problems/planaria-infestation", label: "Planaria & pests" },
      ]}
      schemaUrl="/tools/snail-identifier"
      howTo={{
        url: "/tools/snail-identifier",
        steps: [
          { name: "Look at the shell", text: "Note whether the shell is pointed, flat-coiled, cone-shaped or round." },
          { name: "Choose the closest match", text: "Pick the description that best fits the shell and behaviour." },
          { name: "Review the result", text: "Check whether it is beneficial, mixed or a pest, and what to do next." },
          { name: "Confirm before treating", text: "Confirm the species and check livestock sensitivity before using any treatment." },
        ],
      }}
    >
      <SnailIdentifier />
    </CalculatorLayout>
  )
}
