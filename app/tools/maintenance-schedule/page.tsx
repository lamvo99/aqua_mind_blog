import type { Metadata } from "next"
import CalculatorLayout from "@/app/components/tools/CalculatorLayout"
import MaintenanceSchedule from "@/app/components/tools/MaintenanceSchedule"

const TITLE = "Aquarium Maintenance Schedule Generator"
const DESCRIPTION =
  "Build a weekly and monthly aquarium maintenance routine, then download it as a calendar (.ics) reminder file."

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: "https://www.aquamind.life/tools/maintenance-schedule" },
  openGraph: { title: TITLE, description: DESCRIPTION, type: "website", locale: "en_US", images: [{ url: `https://www.aquamind.life/tools/og?title=${encodeURIComponent(TITLE)}`, width: 1200, height: 630 }] },
  twitter: { card: "summary_large_image", title: TITLE, description: DESCRIPTION },
}

export default function MaintenanceSchedulePage() {
  return (
    <CalculatorLayout
      title={TITLE}
      description="Turn the tank type, volume and stocking level into a practical maintenance routine, then add it to your calendar."
      disclaimer="This is a starting routine, not a guarantee. Water-change volume and testing frequency depend on nitrate trend, livestock, planting, feeding and filtration. Adjust based on tests and observation."
      related={[
        { href: "/tools/water-change", label: "Water Change Calculator" },
        { href: "/tools/aquarium-water-test-interpreter", label: "Water Test Interpreter" },
        { href: "/tools/stocking-planner", label: "Stocking Planner" },
      ]}
      learn={[
        { href: "/posts/how-often-should-you-change-aquarium-water", label: "How often to change water" },
        { href: "/posts/first-aquarium-equipment-checklist", label: "Equipment checklist" },
      ]}
      schemaUrl="/tools/maintenance-schedule"
      howTo={{
        url: "/tools/maintenance-schedule",
        steps: [
          { name: "Choose the tank type", text: "Community, planted, shrimp, saltwater or reef." },
          { name: "Enter volume and stocking", text: "Use the actual water volume and a realistic stocking level." },
          { name: "Choose the filter", text: "The filter type changes the media-cleaning advice." },
          { name: "Build the schedule", text: "Review daily, weekly, biweekly and monthly tasks." },
          { name: "Add to calendar", text: "Download the .ics file and edit the reminder time after importing." },
        ],
      }}
    >
      <MaintenanceSchedule />
    </CalculatorLayout>
  )
}
