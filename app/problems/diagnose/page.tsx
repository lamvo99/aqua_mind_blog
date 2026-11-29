import type { Metadata } from "next"
import Link from "next/link"
import Breadcrumb from "@/app/components/Breadcrumb"
import AquariumSos from "@/app/components/problems/AquariumSos"
import { UtilitySection } from "@/app/components/tools/utility/UtilityUi"
import { client } from "@/lib/sanity"
import type { SosProblem } from "@/lib/tools/sos/engine"
import { JsonLd, breadcrumbSchema } from "@/lib/seo/jsonld"

export const metadata: Metadata = {
  title: "Aquarium SOS — Diagnose Your Aquarium Problem",
  description: "Symptom-first aquarium troubleshooting: recognise urgent signs, collect useful water/equipment evidence, see plausible causes with uncertainty and take safe next steps.",
  alternates: { canonical: "https://www.aquamind.life/problems/diagnose" },
  openGraph: {
    title: "Aquarium SOS — Diagnose Your Aquarium Problem",
    description: "Symptom-first aquarium troubleshooting with urgent-sign guidance, evidence and safe next steps.",
    type: "website",
    locale: "en_US",
  },
  twitter: {
    card: "summary_large_image",
    title: "Aquarium SOS — Diagnose Your Aquarium Problem",
    description: "Symptom-first aquarium troubleshooting with urgent-sign guidance, evidence and safe next steps.",
  },
}

export const revalidate = 86400

async function getProblems(): Promise<SosProblem[]> {
  return await client.fetch(
    `*[_type == "problem" && defined(title) && defined(slug.current)] | order(publishedAt desc) {
      _id, title, slug, excerpt, category,
      "symptomsText": pt::text(symptoms)
    }`
  )
}

export default async function DiagnosePage() {
  const problems = await getProblems()

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <JsonLd
        data={breadcrumbSchema([
          { label: "Home", href: "/" },
          { label: "Problems", href: "/problems" },
          { label: "Aquarium SOS" },
        ])}
      />
      <div className="mb-6">
        <Breadcrumb items={[{ label: "Home", href: "/" }, { label: "Problems", href: "/problems" }, { label: "Aquarium SOS" }]} />
      </div>
      <div className="mb-8">
        <h1 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-slate-100 mb-3">Aquarium SOS</h1>
        <p className="text-lg text-gray-600 dark:text-slate-300 leading-relaxed max-w-2xl">
          Tell us what you see. We check urgent signs first, then rank plausible causes with the evidence
          that matched, what is still missing and safe next steps. This is not a veterinarian diagnosis.
        </p>
      </div>

      <AquariumSos problems={problems} />

      <UtilitySection title="How Aquarium SOS works">
        <p>
          The flow is deterministic and evidence-first: selected symptoms, tank context and optional water
          readings are matched against a reviewed rule set. Curated rules link to canonical problem guides
          when a match exists. A single symptom never produces a definitive disease label.
        </p>
        <p>
          Urgent signs — multiple fish gasping, sudden distress/deaths, suspected contamination, severe
          temperature failure or electrical hazard — show safe-first guidance before optional questions.
        </p>
      </UtilitySection>

      <UtilitySection title="Safety boundaries">
        <ul className="list-disc pl-5 space-y-1">
          <li>No medication selection or dosing.</li>
          <li>No blind salt, pH-adjuster or “detox” recommendation.</li>
          <li>Do not clean or replace all biofilter media at once.</li>
          <li>Unplug equipment before handling it; never touch wet/live plugs.</li>
          <li>Seek qualified fish-health help for multiple deaths, severe distress, lesions/neurological signs, suspected toxins or persistent symptoms after water quality is corrected.</li>
        </ul>
      </UtilitySection>

      <UtilitySection title="Related tools and guides">
        <div className="flex flex-wrap gap-2">
          <Link href="/tools/aquarium-water-test-interpreter" className="rounded-lg border border-aqua-200 dark:border-aqua-900 px-3 py-1.5 text-xs font-medium text-aqua-700 dark:text-aqua-300">Water Test Interpreter</Link>
          <Link href="/tools/water-change" className="rounded-lg border border-aqua-200 dark:border-aqua-900 px-3 py-1.5 text-xs font-medium text-aqua-700 dark:text-aqua-300">Water Change Calculator</Link>
          <Link href="/problems" className="rounded-lg border border-aqua-200 dark:border-aqua-900 px-3 py-1.5 text-xs font-medium text-aqua-700 dark:text-aqua-300">All problem guides</Link>
          <Link href="/tools/compatibility-checker" className="rounded-lg border border-aqua-200 dark:border-aqua-900 px-3 py-1.5 text-xs font-medium text-aqua-700 dark:text-aqua-300">Compatibility Checker</Link>
        </div>
      </UtilitySection>
    </div>
  )
}
