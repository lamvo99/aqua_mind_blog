import type { Metadata } from "next"
import Link from "next/link"
import { getDatabaseList, getDatabaseCompareItems } from "@/lib/database"
import DatabaseGrid from "@/app/components/database/DatabaseGrid"
import Breadcrumb from "@/app/components/Breadcrumb"
import { JsonLd, breadcrumbSchema, collectionPageSchema } from "@/lib/seo/jsonld"
import { Database } from "lucide-react"
import { parseListingQuery } from "@/lib/listing-filters"
import { withListingSeo } from "@/lib/listing-seo"

const baseMetadata: Metadata = {
  title: "Aquarium Invertebrates: Shrimp, Snails & Crabs",
  description:
    "Browse aquarium invertebrates with care parameters: shrimp, snails, crabs, urchins, starfish and anemones — size, temperature, pH, diet and difficulty.",
  alternates: { canonical: "https://www.aquamind.life/invertebrates" },
  openGraph: {
    title: "Aquarium Invertebrates: Shrimp, Snails & Crabs",
    description:
      "Browse aquarium invertebrates with care parameters: shrimp, snails, crabs, urchins, starfish and anemones — size, temperature, pH, diet and difficulty.",
    type: "website",
    locale: "en_US",
  },
}

export async function generateMetadata({
  searchParams,
}: {
  searchParams?: Promise<Record<string, string | string[] | undefined>>
}): Promise<Metadata> {
  return withListingSeo(baseMetadata, "/invertebrates", searchParams ? await searchParams : {})
}

export const revalidate = 300

export default async function InvertebratesPage({
  searchParams,
}: {
  searchParams?: Promise<Record<string, string | string[] | undefined>>
}) {
  const initialQuery = parseListingQuery(searchParams ? await searchParams : {})
  const [items, compareItems] = await Promise.all([getDatabaseList("invertebrate"), getDatabaseCompareItems("invertebrate")])

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <JsonLd data={breadcrumbSchema([
        { label: "Home", href: "/" },
        { label: "Database", href: "/database" },
        { label: "Invertebrates" },
      ])} />
      <JsonLd data={collectionPageSchema({
        name: "Invertebrates Database",
        description: "Browse aquarium invertebrate profiles with care parameters.",
        url: "https://www.aquamind.life/invertebrates",
        items: items.map((i) => ({ title: i.name, url: `https://www.aquamind.life/invertebrates/${i.slug?.current}` })),
      })} />
      <div className="mb-6">
        <Breadcrumb items={[{ label: "Home", href: "/" }, { label: "Database", href: "/database" }, { label: "Invertebrates" }]} />
      </div>
      <div className="mb-8">
        <div className="flex items-center gap-2 text-aqua-700 dark:text-aqua-400 text-sm font-medium mb-2">
          <Database className="w-4 h-4" />
          Database
        </div>
        <h1 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-slate-100 mb-3">Invertebrates</h1>
        <p className="text-lg text-gray-600 dark:text-slate-300 leading-relaxed">
          Shrimp, snails, crabs, urchins, starfish and anemones — freshwater, brackish and marine.
        </p>
      </div>
      <div className="mb-6 flex flex-col gap-2 rounded-2xl border border-aqua-100 bg-aqua-50 p-4 dark:border-aqua-900 dark:bg-aqua-950/30 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-gray-600 dark:text-slate-300">Not sure which snail you have?</p>
        <Link href="/tools/snail-identifier" className="inline-flex shrink-0 items-center gap-1 text-sm font-medium text-aqua-700 dark:text-aqua-300 hover:underline">
          Open the Snail Identifier
        </Link>
      </div>
      <DatabaseGrid
        items={items}
        hrefPrefix="/invertebrates"
        finderHref="/finder"
        filterGroups={[
          { key: "waterType", label: "Water Type" },
          { key: "group", label: "Group" },
          { key: "difficulty", label: "Difficulty" },
          { key: "aquariumStyle", label: "Aquarium Style" },
          { key: "region", label: "Region" },
        ]}
        rangeFilters={[
          { key: "sizeCm", label: "Size", min: 0.1, max: 30, unit: "cm" },
          { key: "tempMinC", label: "Temp Min", min: 15, max: 35, unit: "°C" },
        ]}
        initialQuery={initialQuery}
        compareItems={compareItems}
        compareType="invertebrate"
      />
    </div>
  )
}
