import type { Metadata } from "next"
import Link from "next/link"
import { Ruler, Droplets, Wind, Syringe, Beaker, Waves, FlaskConical, Lightbulb, Fish, ListChecks, HeartCrack, LayoutDashboard, Wallet, ArrowRight, Filter, Microscope, Palette, Thermometer, Bug, CalendarClock } from "lucide-react"
import { toolsNav } from "@/lib/navigation"
import Breadcrumb from "@/app/components/Breadcrumb"
import { JsonLd, breadcrumbSchema, collectionPageSchema } from "@/lib/seo/jsonld"
import TankContextBar from "@/app/components/tools/TankContextBar"

export const metadata: Metadata = {
  title: "Free Aquarium Calculators & Tools",
  description:
    "Free aquarium tools: stocking planner, plant finder, filter finder, algae and snail identifiers, heater size, maintenance schedule, water tests, CO₂, dosing, lighting and setup cost.",
  alternates: { canonical: "https://www.aquamind.life/tools" },
  openGraph: {
    title: "Free Aquarium Calculators & Tools",
    description:
      "Free aquarium tools: stocking planner, plant finder, filter finder, algae and snail identifiers, heater size, maintenance schedule, water tests, CO₂, dosing, lighting and setup cost.",
    type: "website",
    locale: "en_US",
  },
}

const icons: Record<string, React.ReactNode> = {
  "/setup-planner": <ListChecks className="w-6 h-6" />,
  "/tools/aquarium-volume": <Ruler className="w-6 h-6" />,
  "/tools/water-change": <Droplets className="w-6 h-6" />,
  "/tools/maintenance-schedule": <CalendarClock className="w-6 h-6" />,
  "/tools/co2": <Wind className="w-6 h-6" />,
  "/tools/dosing": <Syringe className="w-6 h-6" />,
  "/tools/reef-dosing": <Beaker className="w-6 h-6" />,
  "/tools/pump-flow": <Waves className="w-6 h-6" />,
  "/tools/heater-calculator": <Thermometer className="w-6 h-6" />,
  "/tools/salt-mixing": <FlaskConical className="w-6 h-6" />,
  "/tools/lighting": <Lightbulb className="w-6 h-6" />,
  "/tools/stocking": <Fish className="w-6 h-6" />,
  "/tools/stocking-planner": <Fish className="w-6 h-6" />,
  "/tools/compatibility-checker": <HeartCrack className="w-6 h-6" />,
  "/tools/filter-finder": <Filter className="w-6 h-6" />,
  "/tools/plant-finder": <Palette className="w-6 h-6" />,
  "/tools/algae-identifier": <Microscope className="w-6 h-6" />,
  "/tools/snail-identifier": <Bug className="w-6 h-6" />,
  "/tools/aquarium-calculator": <LayoutDashboard className="w-6 h-6" />,
  "/tools/aquarium-water-test-interpreter": <Droplets className="w-6 h-6" />,
  "/tools/test-strip-decoder": <FlaskConical className="w-6 h-6" />,
  "/tools/aquarium-setup-cost-calculator": <Wallet className="w-6 h-6" />,
}

const extraTools: Record<string, { label: string; description: string; href: string }> = {
  "/problems/diagnose": {
    href: "/problems/diagnose",
    label: "Aquarium SOS",
    description: "Triage urgent fish, water and equipment symptoms with safe-first guidance",
  },
  "/finder": {
    href: "/finder",
    label: "Stocking Finder",
    description: "Rank fish, plants and corals for your tank size and experience",
  },
}

const toolGroups: { title: string; description: string; hrefs: string[] }[] = [
  {
    title: "Diagnose & identify",
    description: "Start with the symptom, the algae or the water reading.",
    hrefs: ["/problems/diagnose", "/tools/algae-identifier", "/tools/snail-identifier", "/tools/aquarium-water-test-interpreter", "/tools/test-strip-decoder", "/tools/compatibility-checker"],
  },
  {
    title: "Plan & stock",
    description: "Choose a tank direction, screen a stocking plan and pick equipment.",
    hrefs: ["/setup-planner", "/finder", "/tools/stocking", "/tools/stocking-planner", "/tools/plant-finder", "/tools/aquarium-calculator", "/tools/filter-finder"],
  },
  {
    title: "Water & chemistry",
    description: "Volume, water changes, CO₂, dosing and salt mixing.",
    hrefs: ["/tools/aquarium-volume", "/tools/water-change", "/tools/maintenance-schedule", "/tools/co2", "/tools/dosing", "/tools/reef-dosing", "/tools/salt-mixing"],
  },
  {
    title: "Light, flow & budget",
    description: "Size the light, the pump and the first setup cost.",
    hrefs: ["/tools/lighting", "/tools/pump-flow", "/tools/heater-calculator", "/tools/aquarium-setup-cost-calculator"],
  },
]

export default function ToolsPage() {
  const byHref = new Map<string, { href: string; label: string; description?: string }>([
    ...toolsNav.map((tool) => [tool.href, tool] as const),
    ...Object.entries(extraTools).map(([href, tool]) => [href, tool] as const),
  ])

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <JsonLd
        data={breadcrumbSchema([
          { label: "Home", href: "/" },
          { label: "Tools" },
        ])}
      />
      <JsonLd
        data={collectionPageSchema({
          name: "Free Aquarium Calculators & Tools",
          description:
            "Aquarium volume, water change, CO₂, dosing, flow, lighting, stocking, compatibility and cost calculators.",
          url: "https://www.aquamind.life/tools",
          items: toolsNav.map((tool) => ({
            title: tool.label,
            url: `https://www.aquamind.life${tool.href}`,
          })),
        })}
      />
      <div className="mb-6">
        <Breadcrumb items={[{ label: "Home", href: "/" }, { label: "Tools" }]} />
      </div>
      <div className="mb-10">
        <h1 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-slate-100 mb-3">Aquarium Tools &amp; Calculators</h1>
        <p className="text-lg text-gray-600 dark:text-slate-300 leading-relaxed max-w-2xl">
          Practical tools to plan and troubleshoot your aquarium — filter selection, algae identification,
          tank volume, water changes, CO₂, dosing, flow, lighting and stocking. Every tool explains its
          assumptions so you know exactly what the numbers mean.
        </p>
      </div>

      <TankContextBar />

      <div className="mb-8 grid gap-3 sm:grid-cols-3">
        <Link
          href="/problems/diagnose"
          className="rounded-2xl border border-aqua-200 bg-aqua-50/70 p-4 text-sm font-semibold text-aqua-800 hover:bg-aqua-100 dark:border-aqua-900 dark:bg-aqua-950/30 dark:text-aqua-200"
        >
          Something is wrong →
        </Link>
        <Link
          href="/setup-planner"
          className="rounded-2xl border border-aqua-200 bg-aqua-50/70 p-4 text-sm font-semibold text-aqua-800 hover:bg-aqua-100 dark:border-aqua-900 dark:bg-aqua-950/30 dark:text-aqua-200"
        >
          Plan a new tank →
        </Link>
        <Link
          href="/tools/aquarium-calculator"
          className="rounded-2xl border border-aqua-200 bg-aqua-50/70 p-4 text-sm font-semibold text-aqua-800 hover:bg-aqua-100 dark:border-aqua-900 dark:bg-aqua-950/30 dark:text-aqua-200"
        >
          Open the all-in-one calculator →
        </Link>
      </div>

      <div className="space-y-10">
        {toolGroups.map((group) => (
          <section key={group.title}>
            <div className="mb-4">
              <h2 className="text-xl font-bold text-gray-900 dark:text-slate-100">{group.title}</h2>
              <p className="mt-1 text-sm text-gray-500 dark:text-slate-400">{group.description}</p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {group.hrefs.map((href) => {
                const tool = byHref.get(href)
                if (!tool) return null
                return (
                  <Link
                    key={tool.href}
                    href={tool.href}
                    className="group rounded-2xl bg-white dark:bg-slate-800 border border-gray-200 dark:border-slate-700 p-6 hover:shadow-lg hover:border-aqua-300 dark:hover:border-aqua-800 transition-all card-hover"
                  >
                    <div className="w-12 h-12 rounded-xl gradient-bg flex items-center justify-center text-white mb-4 group-hover:scale-110 transition-transform">
                      {icons[tool.href] ?? <Waves className="w-6 h-6" />}
                    </div>
                    <h3 className="text-lg font-bold text-gray-900 dark:text-slate-100 mb-1 group-hover:text-aqua-600 dark:group-hover:text-aqua-400 transition-colors">
                      {tool.label}
                    </h3>
                    <p className="text-sm text-gray-500 dark:text-slate-400 leading-relaxed">{tool.description}</p>
                    <span className="inline-flex items-center gap-1 mt-4 text-sm font-medium text-aqua-600 dark:text-aqua-400">
                      Open tool
                      <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-1" />
                    </span>
                  </Link>
                )
              })}
            </div>
          </section>
        ))}
      </div>
    </div>
  )
}
