import type { Metadata } from "next"
import Link from "next/link"
import { CheckCircle2 } from "lucide-react"
import Breadcrumb from "@/app/components/Breadcrumb"
import NewsletterSection from "@/app/components/NewsletterSection"
import PrintButton from "@/app/components/PrintButton"
import { JsonLd, breadcrumbSchema } from "@/lib/seo/jsonld"
import { SITE_URL } from "@/lib/site"

export const metadata: Metadata = {
  title: "Beginner Aquarium Checklist (Printable)",
  description:
    "A free printable checklist for setting up a first freshwater aquarium: equipment, cycling, first fish, weekly maintenance and red flags.",
  alternates: { canonical: `${SITE_URL}/checklist` },
  openGraph: {
    title: "Beginner Aquarium Checklist (Printable)",
    description: "Equipment, cycling, first fish and weekly maintenance — a free printable checklist.",
    type: "article",
    url: `${SITE_URL}/checklist`,
  },
}

const sections = [
  {
    title: "1. Tank and equipment",
    items: [
      "Tank with a lid and a stable stand",
      "Filter sized for the tank (prefer reusable media)",
      "Heater with a thermostat and a separate thermometer",
      "Light with a timer",
      "Dechlorinator and a liquid test kit",
      "Substrate, hardscape and a bucket reserved for aquarium use",
    ],
  },
  {
    title: "2. Water and setup",
    items: [
      "Rinse substrate and hardscape before use",
      "Fill with temperature-matched water",
      "Dechlorinate before water reaches the tank",
      "Start the filter and heater; confirm flow and temperature",
      "Add plants and hardscape before livestock",
    ],
  },
  {
    title: "3. Cycle before fish",
    items: [
      "Add a ammonia source or use a fishless cycle method",
      "Test ammonia, nitrite and nitrate regularly",
      "Wait until ammonia and nitrite read zero",
      "Confirm the cycle with a second test before adding fish",
      "Do not clean all filter media during the cycle",
    ],
  },
  {
    title: "4. First fish",
    items: [
      "Add a small group, not the whole stocking plan",
      "Match temperature and acclimate slowly",
      "Feed lightly for the first week",
      "Test ammonia and nitrite after adding fish",
      "Keep the tank lid secure",
    ],
  },
  {
    title: "5. Weekly routine",
    items: [
      "Change 20–30% water (adjust to nitrate trend)",
      "Test ammonia, nitrite, nitrate and pH",
      "Remove debris and clean the glass",
      "Check filter flow and heater temperature",
      "Trim plants and remove dead leaves",
    ],
  },
  {
    title: "6. Red flags",
    items: [
      "Ammonia or nitrite above zero in a cycled tank",
      "Fish gasping at the surface or hiding constantly",
      "Cloudy water that does not clear",
      "Sudden temperature or pH swing",
      "Filter output dropping or a burning smell",
    ],
  },
]

export default function ChecklistPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <JsonLd data={breadcrumbSchema([{ label: "Home", href: "/" }, { label: "Beginner checklist" }])} />
      <div className="mb-6 print:hidden">
        <Breadcrumb items={[{ label: "Home", href: "/" }, { label: "Beginner checklist" }]} />
      </div>

      <header className="max-w-3xl">
        <p className="text-xs font-semibold uppercase tracking-wide text-aqua-700 dark:text-aqua-300">Free printable</p>
        <h1 className="mt-1 text-3xl md:text-4xl font-bold text-gray-900 dark:text-slate-100">
          Beginner aquarium checklist
        </h1>
        <p className="mt-3 text-lg leading-relaxed text-gray-600 dark:text-slate-300">
          A practical checklist for the first freshwater tank. Print it, tick it off, and use the linked tools when
          you need the maths.
        </p>
        <div className="mt-4 flex flex-wrap gap-2 print:hidden">
          <PrintButton />
          <Link href="/start-here" className="inline-flex items-center rounded-xl bg-aqua-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-aqua-800">
            Open the beginner path
          </Link>
          <Link href="/setup-planner" className="inline-flex items-center rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm font-semibold text-gray-700 hover:border-aqua-300 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200">
            Build a setup plan
          </Link>
        </div>
      </header>

      <div className="mt-8 grid gap-4 sm:grid-cols-2">
        {sections.map((section) => (
          <section key={section.title} className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-slate-700 dark:bg-slate-800">
            <h2 className="font-bold text-gray-900 dark:text-slate-100">{section.title}</h2>
            <ul className="mt-3 space-y-2">
              {section.items.map((item) => (
                <li key={item} className="flex gap-2 text-sm leading-relaxed text-gray-600 dark:text-slate-300">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" />
                  {item}
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>

      <div className="mt-8 rounded-2xl border border-aqua-100 bg-aqua-50/70 p-5 print:hidden dark:border-aqua-900/60 dark:bg-aqua-950/30">
        <h2 className="font-bold text-gray-900 dark:text-slate-100">Want the next step by email?</h2>
        <p className="mt-1 text-sm text-gray-600 dark:text-slate-300">
          Join the AquaMind newsletter for new care guides, tools and build videos. No spam.
        </p>
        <div className="mt-4">
          <NewsletterSection />
        </div>
      </div>

      <div className="mt-8 grid gap-3 sm:grid-cols-3 print:hidden">
        <Link href="/tools/aquarium-volume" className="rounded-xl border border-gray-200 bg-white p-4 text-sm font-medium text-aqua-700 dark:border-slate-700 dark:bg-slate-800 dark:text-aqua-300">
          Volume calculator →
        </Link>
        <Link href="/tools/aquarium-water-test-interpreter" className="rounded-xl border border-gray-200 bg-white p-4 text-sm font-medium text-aqua-700 dark:border-slate-700 dark:bg-slate-800 dark:text-aqua-300">
          Water test interpreter →
        </Link>
        <Link href="/tools/maintenance-schedule" className="rounded-xl border border-gray-200 bg-white p-4 text-sm font-medium text-aqua-700 dark:border-slate-700 dark:bg-slate-800 dark:text-aqua-300">
          Maintenance schedule →
        </Link>
      </div>
    </div>
  )
}
