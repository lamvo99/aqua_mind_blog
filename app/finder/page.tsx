import type { Metadata } from "next"
import Link from "next/link"
import { Suspense } from "react"
import Breadcrumb from "@/app/components/Breadcrumb"
import FinderQuiz from "@/app/components/finder/FinderQuiz"
import TankContextBar from "@/app/components/tools/TankContextBar"
import { client } from "@/lib/sanity"
import type { FinderItem } from "@/lib/finder"
import { JsonLd, breadcrumbSchema } from "@/lib/seo/jsonld"

export const metadata: Metadata = {
  title: "Aquarium Stocking Finder",
  description: "Answer a few questions and get a ranked shortlist of fish, plants, corals, invertebrates and equipment matched to your aquarium. This is a stocking shortlist, not a guaranteed perfect match.",
  alternates: { canonical: "https://www.aquamind.life/finder" },
  openGraph: {
    title: "Aquarium Stocking Finder",
    description: "Answer a few questions and get a ranked shortlist of fish, plants, corals, invertebrates and equipment matched to your aquarium. This is a stocking shortlist, not a guaranteed perfect match.",
    type: "website",
    locale: "en_US",
  },
  twitter: {
    card: "summary_large_image",
    title: "Aquarium Stocking Finder",
    description: "Answer a few questions and get a ranked shortlist of fish, plants, corals, invertebrates and equipment matched to your aquarium. This is a stocking shortlist, not a guaranteed perfect match.",
  },
}

export const revalidate = 86400

async function getItems(): Promise<FinderItem[]> {
  return await client.fetch(
    `*[_type in ["species", "plant", "coral", "invertebrate", "equipment"] && defined(slug) && defined(name)] {
      _id, _type, name, slug, difficulty, tankSizeMinL, tankSizeMaxL, light, co2,
      waterType, sizeCm, tempMinC, tempMaxC, phMin, phMax, origin, region,
      aquariumStyle, isPredator, reefCompatibility, category, group, mainImage
    }`
  )
}

export default async function FinderPage() {
  const items = await getItems()

  return (
    <>
      <JsonLd
        data={breadcrumbSchema([
          { label: "Home", href: "/" },
          { label: "Finder" },
        ])}
      />
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="mb-6">
          <Breadcrumb items={[{ label: "Home", href: "/" }, { label: "Finder" }]} />
        </div>
      <div className="mb-10 text-center max-w-2xl mx-auto">
        <h1 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-slate-100 mb-3">
          Aquarium Stocking Finder
        </h1>
        <p className="text-lg text-gray-600 dark:text-slate-300 leading-relaxed">
          A stocking shortlist, not a guaranteed perfect match. Answer a few questions about your tank,
          experience and preferences — we rank fish, plants, corals, invertebrates and equipment from our
          published database and show why each result fits.
        </p>
      </div>

      <div className="mb-10 grid gap-4 sm:grid-cols-2">
        <section className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-slate-700 dark:bg-slate-800">
          <h2 className="mb-2 text-sm font-semibold text-gray-900 dark:text-slate-100">What the finder asks</h2>
          <ul className="list-disc space-y-1 pl-5 text-sm text-gray-600 dark:text-slate-300">
            <li>Water type and tank volume, plus length and width when footprint matters.</li>
            <li>Experience level, light/CO₂ setup and whether a heater is available.</li>
            <li>Preferred group: fish, plants, corals, invertebrates or equipment.</li>
          </ul>
        </section>
        <section className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-slate-700 dark:bg-slate-800">
          <h2 className="mb-2 text-sm font-semibold text-gray-900 dark:text-slate-100">How results are ranked</h2>
          <p className="text-sm text-gray-600 dark:text-slate-300">
            Results use the same published care fields as the database and compatibility checker. The
            shortlist is a screening aid: it shows why a record fits, which values are missing, and
            where a tank-level check is still required.
          </p>
          <p className="mt-2 text-sm text-gray-600 dark:text-slate-300">
            For a multi-species plan, use the{" "}
            <Link href="/tools/compatibility-checker" className="text-aqua-700 underline dark:text-aqua-400">
              compatibility checker
            </Link>{" "}
            after you shortlist candidates.
          </p>
        </section>
      </div>

      <TankContextBar />

      <Suspense
        fallback={
          <div className="rounded-2xl border border-gray-200 bg-white p-6 text-sm text-gray-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300">
            The interactive questionnaire uses this page. You can also browse the{" "}
            <Link href="/species" className="text-aqua-700 underline dark:text-aqua-400">
              fish database
            </Link>
            ,{" "}
            <Link href="/plants" className="text-aqua-700 underline dark:text-aqua-400">
              plants
            </Link>{" "}
            and{" "}
            <Link href="/tools/compatibility-checker" className="text-aqua-700 underline dark:text-aqua-400">
              compatibility checker
            </Link>{" "}
            directly.
          </div>
        }
      >
        <FinderQuiz items={items} />
      </Suspense>
      </div>
    </>
  )
}
