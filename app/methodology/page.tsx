import type { Metadata } from "next"
import Link from "next/link"
import { ArrowRight, BookOpenCheck, FlaskConical, ShieldCheck, Wrench } from "lucide-react"
import Breadcrumb from "@/app/components/Breadcrumb"
import { JsonLd, breadcrumbSchema } from "@/lib/seo/jsonld"
import { SITE_URL } from "@/lib/site"

export const metadata: Metadata = {
  title: "How AquaMind Builds & Reviews Aquarium Guides",
  description:
    "AquaMind's editorial method: how care data is compiled, how pages are reviewed, how corrections work, and where the limits of aquarium advice are.",
  alternates: { canonical: `${SITE_URL}/methodology` },
  openGraph: {
    title: "How AquaMind Builds & Reviews Aquarium Guides",
    description:
      "How AquaMind compiles care data, reviews pages, handles corrections and uses AI — without pretending every tank is the same.",
    type: "article",
    url: `${SITE_URL}/methodology`,
  },
}

const principles = [
  {
    icon: BookOpenCheck,
    title: "Published references first",
    body: "Care parameters and husbandry guidance are compiled from published aquarium references, manufacturer documentation and established hobby practice. We prefer stable, checkable information over confident guesses.",
  },
  {
    icon: FlaskConical,
    title: "Uncertainty is labelled",
    body: "Aquarium advice is context-dependent. Where a value changes with water chemistry, stocking, equipment or livestock, the page should say so instead of presenting one number as universal.",
  },
  {
    icon: Wrench,
    title: "Tools show their assumptions",
    body: "Calculators state what they assume and where the result stops being reliable. A calculator is a starting point for a decision, not a substitute for testing the tank.",
  },
  {
    icon: ShieldCheck,
    title: "No fake experience or sources",
    body: "We do not invent first-hand observations, test results, product specifications, credentials or citations. When a page links to an AquaMind build video, that is real footage from our own channel.",
  },
]

export default function MethodologyPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <JsonLd data={breadcrumbSchema([{ label: "Home", href: "/" }, { label: "Methodology" }])} />

      <div className="mb-6">
        <Breadcrumb items={[{ label: "Home", href: "/" }, { label: "Methodology" }]} />
      </div>

      <header className="max-w-3xl">
        <p className="text-xs font-semibold uppercase tracking-wide text-aqua-700 dark:text-aqua-300">Editorial standards</p>
        <h1 className="mt-1 text-3xl md:text-4xl font-bold text-gray-900 dark:text-slate-100">
          How AquaMind builds and reviews its guides
        </h1>
        <p className="mt-3 text-lg leading-relaxed text-gray-600 dark:text-slate-300">
          AquaMind is a free aquarium reference and tool set. The goal is to help you make a better decision for
          your tank — not to publish the largest possible volume of content.
        </p>
      </header>

      <section className="mt-10 grid gap-4 sm:grid-cols-2">
        {principles.map((item) => (
          <div key={item.title} className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-slate-700 dark:bg-slate-800">
            <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-aqua-50 text-aqua-700 dark:bg-aqua-950/40 dark:text-aqua-300">
              <item.icon className="h-5 w-5" />
            </div>
            <h2 className="font-bold text-gray-900 dark:text-slate-100">{item.title}</h2>
            <p className="mt-1 text-sm leading-relaxed text-gray-600 dark:text-slate-300">{item.body}</p>
          </div>
        ))}
      </section>

      <section className="prose prose-lg mt-10 max-w-none dark:prose-invert">
        <h2>What “reviewed” means here</h2>
        <p>
          A page marked as reviewed has been checked for internal consistency, obvious factual errors and broken
          references. It does not mean the advice is guaranteed for every aquarium. Water chemistry, livestock,
          equipment, maintenance and local water vary too much for that.
        </p>
        <p>
          Database pages show the last update date. If a page has no update date, treat the information as a
          starting point and verify it against a test kit, the manufacturer or a veterinarian where health is
          involved.
        </p>

        <h2>Corrections</h2>
        <p>
          If you find an error, a broken link or a claim that needs a better source, send the page URL and the
          specific issue through the <Link href="/contact">contact page</Link>. Corrections are reviewed before the
          page is changed; we do not silently rewrite a page to win an argument.
        </p>

        <h2>AI policy</h2>
        <p>
          AI-assisted drafting and editing tools may be used to help prepare content, summaries or consistency
          checks. AI output is never treated as a source or as first-hand experience: factual claims on technical
          pages are checked against the references listed on the page, or softened or removed when they cannot be
          supported. Drafts are prepared for editorial review under the AquaMind editorial team, and this
          editorial checking is not external peer review. AquaMind does not invent studies, citations, product
          tests or aquarium measurements.
        </p>

        <h2>Health and safety</h2>
        <p>
          AquaMind is not a veterinary practice. For a sick fish, suspected disease or a medication decision, use
          the problem guides to organize your observations, then confirm with a qualified aquatic veterinarian
          where possible. Do not use a calculator as the only basis for a medication dose.
        </p>

        <h2>Why some pages are shorter</h2>
        <p>
          There is no required word count. A short page that answers the question is better than a long page
          padded with definitions. The same rule applies to tools: a calculator should explain its assumptions and
          stop, not add filler to look comprehensive.
        </p>
      </section>

      <div className="mt-10 flex flex-wrap gap-3">
        <Link
          href="/about"
          className="inline-flex items-center gap-2 rounded-xl bg-aqua-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-aqua-800"
        >
          About AquaMind <ArrowRight className="h-4 w-4" />
        </Link>
        <Link
          href="/contact"
          className="inline-flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm font-semibold text-gray-700 hover:border-aqua-300 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
        >
          Report a correction
        </Link>
      </div>
    </div>
  )
}
