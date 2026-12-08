import type { Metadata } from "next"
import Link from "next/link"
import Breadcrumb from "@/app/components/Breadcrumb"
import { getDatabaseItem } from "@/lib/database"
import { COMPARE_FIELDS, MAX_COMPARE } from "@/lib/compare"
import { JsonLd, breadcrumbSchema } from "@/lib/seo/jsonld"

const TYPES = ["species", "invertebrate", "plant", "coral", "equipment"] as const
type CompareType = (typeof TYPES)[number]

const SEGMENT: Record<CompareType, string> = {
  species: "species",
  invertebrate: "invertebrates",
  plant: "plants",
  coral: "corals",
  equipment: "equipment",
}

export const metadata: Metadata = {
  title: "Compare Aquarium Species & Equipment",
  description: "Shareable side-by-side comparison of aquarium species, plants, corals, invertebrates and equipment.",
  alternates: { canonical: "https://www.aquamind.life/compare" },
  robots: { index: false, follow: true },
}

interface Props {
  searchParams: Promise<{ type?: string; a?: string; b?: string; c?: string }>
}

function parseSlugs(params: { a?: string; b?: string; c?: string }): string[] {
  const values = [params.a, params.b, params.c]
    .flatMap((value) => (value ? value.split(",") : []))
    .map((value) => value.trim())
    .filter(Boolean)
  return [...new Set(values)].slice(0, MAX_COMPARE)
}

export default async function ComparePage({ searchParams }: Props) {
  const params = await searchParams
  const type: CompareType = TYPES.includes(params.type as CompareType) ? (params.type as CompareType) : "species"
  const slugs = parseSlugs(params)
  const items = (await Promise.all(slugs.map((slug) => getDatabaseItem(type as any, slug)))).filter(Boolean)
  const fields = COMPARE_FIELDS[type] || []

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <JsonLd data={breadcrumbSchema([{ label: "Home", href: "/" }, { label: "Compare" }])} />
      <div className="mb-6">
        <Breadcrumb items={[{ label: "Home", href: "/" }, { label: "Compare" }]} />
      </div>

      <header className="mb-8 max-w-2xl">
        <h1 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-slate-100">Compare aquarium entries</h1>
        <p className="mt-2 text-gray-600 dark:text-slate-300 leading-relaxed">
          A shareable side-by-side comparison. Open a database list, choose “Compare” on two or three entries, then
          copy the comparison link.
        </p>
      </header>

      <h2 className="sr-only">Comparison results</h2>
      {items.length === 0 ? (
        <div className="rounded-2xl border border-gray-200 bg-white p-6 dark:border-slate-700 dark:bg-slate-800">
          <p className="text-sm text-gray-600 dark:text-slate-300">
            Choose entries from a database first. The comparison link will open here with the selected items.
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            {[
              { href: "/species", label: "Fish" },
              { href: "/plants", label: "Plants" },
              { href: "/corals", label: "Corals" },
              { href: "/invertebrates", label: "Invertebrates" },
              { href: "/equipment", label: "Equipment" },
            ].map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="rounded-lg border border-aqua-200 px-3 py-1.5 text-sm text-aqua-700 hover:bg-aqua-50 dark:border-aqua-800 dark:text-aqua-300"
              >
                {link.label}
              </Link>
            ))}
          </div>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-gray-200 bg-white shadow-sm dark:border-slate-700 dark:bg-slate-800">
          <table className="w-full min-w-[640px] text-sm">
            <thead>
              <tr>
                <th className="w-40 px-4 py-4 text-left text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-slate-400">
                  {items.length} selected
                </th>
                {items.map((item: any) => (
                  <th key={item._id} className="px-4 py-4 text-left align-bottom">
                    <span className="block font-bold text-gray-900 dark:text-slate-100">{item.name}</span>
                    {item.scientificName && (
                      <span className="mt-0.5 block text-xs italic text-gray-500 dark:text-slate-400">{item.scientificName}</span>
                    )}
                    <Link
                      href={`/${SEGMENT[type]}/${item.slug?.current}`}
                      className="mt-1 inline-block text-xs font-medium text-aqua-700 hover:underline dark:text-aqua-300"
                    >
                      View profile →
                    </Link>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {fields.map((field) => (
                <tr key={field.key} className="border-t border-gray-100 dark:border-slate-700">
                  <td className="px-4 py-3 text-xs font-semibold text-gray-500 dark:text-slate-400">{field.label}</td>
                  {items.map((item: any) => (
                    <td key={item._id} className="px-4 py-3 text-gray-800 dark:text-slate-200">
                      {field.extract(item) || <span className="text-gray-300 dark:text-slate-600">—</span>}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
