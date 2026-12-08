import type { Metadata } from "next"
import CalculatorLayout from "@/app/components/tools/CalculatorLayout"
import TestStripDecoder from "@/app/components/tools/TestStripDecoder"

const TITLE = "Aquarium Test Strip Result Decoder"
const DESCRIPTION =
  "Decode a generic aquarium test-strip band for ammonia, nitrite, nitrate, pH, GH or KH and see the next step. Confirm important readings with a liquid kit."

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: "https://www.aquamind.life/tools/test-strip-decoder" },
  openGraph: { title: TITLE, description: DESCRIPTION, type: "website", locale: "en_US", images: [{ url: `https://www.aquamind.life/tools/og?title=${encodeURIComponent(TITLE)}`, width: 1200, height: 630 }] },
  twitter: { card: "summary_large_image", title: TITLE, description: DESCRIPTION },
}

export default function TestStripDecoderPage() {
  return (
    <CalculatorLayout
      title={TITLE}
      description="Match the band on your test strip chart to a generic result and see what it usually means for a freshwater aquarium."
      disclaimer="This uses generic bands, not a specific brand's colour chart. Strip colours vary by brand, lighting and timing. For ammonia, nitrite or a sick tank, confirm with a liquid test kit."
      related={[
        { href: "/tools/aquarium-water-test-interpreter", label: "Water Test Interpreter" },
        { href: "/tools/water-change", label: "Water Change Calculator" },
        { href: "/problems/diagnose", label: "Aquarium SOS" },
      ]}
      learn={[
        { href: "/posts/ph-gh-kh-tds-and-ammonia-explained-simply", label: "Water parameters explained" },
        { href: "/posts/the-nitrogen-cycle-explained-simply", label: "Nitrogen cycle" },
      ]}
      schemaUrl="/tools/test-strip-decoder"
      howTo={{
        url: "/tools/test-strip-decoder",
        steps: [
          { name: "Choose the test", text: "Select ammonia, nitrite, nitrate, pH, GH or KH." },
          { name: "Match the band", text: "Compare the strip to the chart that came with your kit and choose the closest band." },
          { name: "Read the meaning", text: "Review what the band usually means and the next step." },
          { name: "Confirm if needed", text: "Use a liquid kit for ammonia, nitrite or any decision that affects livestock." },
        ],
      }}
    >
      <TestStripDecoder />
    </CalculatorLayout>
  )
}
