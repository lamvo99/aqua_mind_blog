import type { Metadata } from "next"
import CalculatorLayout from "@/app/components/tools/CalculatorLayout"
import PlantFinder from "@/app/components/tools/PlantFinder"
import { getDatabaseList } from "@/lib/database"

const TITLE = "Aquarium Plant Finder"
const DESCRIPTION =
  "Find aquarium plants that fit your light, CO₂, experience and placement. Ranked from the published plant care database."

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: "https://www.aquamind.life/tools/plant-finder" },
  openGraph: { title: TITLE, description: DESCRIPTION, type: "website", locale: "en_US", images: [{ url: `https://www.aquamind.life/tools/og?title=${encodeURIComponent(TITLE)}`, width: 1200, height: 630 }] },
  twitter: { card: "summary_large_image", title: TITLE, description: DESCRIPTION },
}

export default async function PlantFinderPage() {
  const raw = await getDatabaseList("plant")
  const plants = raw
    .filter((item: any) => item?.slug?.current)
    .map((item: any) => ({
      id: item._id,
      slug: item.slug.current,
      name: item.name,
      light: item.light,
      co2: item.co2,
      difficulty: item.difficulty,
      placement: item.placement,
      growth: item.growth,
      excerpt: item.excerpt,
      redPlant: item.redPlant,
    }))

  return (
    <CalculatorLayout
      title={TITLE}
      description="Pick your light, CO₂ and experience level. The finder ranks plants from the published care database and explains why each one fits."
      disclaimer="Light and CO₂ fields are broad categories, not PAR measurements. Plant growth also depends on nutrients, substrate, temperature and maintenance. Confirm the care profile before buying."
      related={[
        { href: "/plants", label: "Plant Database" },
        { href: "/tools/lighting", label: "Lighting Calculator" },
        { href: "/tools/co2", label: "CO₂ Calculator" },
        { href: "/tools/dosing", label: "Fertilizer Dosing" },
      ]}
      learn={[
        { href: "/learn/planted-tank-essentials", label: "Planted tank essentials" },
        { href: "/posts/low-tech-aquarium", label: "Low-tech aquarium guide" },
      ]}
      schemaUrl="/tools/plant-finder"
      howTo={{
        url: "/tools/plant-finder",
        steps: [
          { name: "Set the light", text: "Choose the light level your tank actually provides." },
          { name: "Set CO₂", text: "Select none, low, medium or high CO₂ availability." },
          { name: "Set experience", text: "Choose beginner, intermediate or advanced." },
          { name: "Choose placement", text: "Foreground, midground, background, floating or any." },
          { name: "Review matches", text: "Open the care profile and confirm the plant's requirements." },
        ],
      }}
    >
      <PlantFinder plants={plants} />
    </CalculatorLayout>
  )
}
