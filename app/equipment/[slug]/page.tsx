import type { Metadata } from "next"
import { notFound } from "next/navigation"
import SanityImage from "@/app/components/SanityImage"
import Link from "next/link"
import { urlFor } from "@/lib/sanity"
import { getDatabaseItem, getDatabaseList } from "@/lib/database"
import Breadcrumb from "@/app/components/Breadcrumb"
import { JsonLd, breadcrumbSchema, databaseArticleSchema } from "@/lib/seo/jsonld"
import { ArrowLeft, Droplets, Zap, Waves, Check, X } from "lucide-react"
import WikiPromo from "@/app/components/database/WikiPromo"
import EntityResources from "@/app/components/EntityResources"
import RelationshipSection from "@/app/components/database/RelationshipSection"
import RelatedArticles from "@/app/components/RelatedArticles"
import KnowledgeHubLinks from "@/app/components/KnowledgeHubLinks"
import { getHubLinksForEntity } from "@/lib/hubs"
import { formatFlowRate, formatPower, formatTankSize } from "@/lib/equipment-specs"
import LastUpdated from "@/app/components/database/LastUpdated"
import SourcesBlock from "@/app/components/database/SourcesBlock"

interface Props {
  params: Promise<{ slug: string }>
}

export const revalidate = 3600
export const dynamicParams = true

export async function generateStaticParams() {
  const items = await getDatabaseList("equipment")
  return items.filter((item) => !!item.slug?.current).map((item) => ({ slug: item.slug!.current }))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const item = await getDatabaseItem("equipment", slug)
  if (!item) notFound()
  const fullName = `${item.brand ? `${item.brand} ` : ""}${item.name}`
  const title = `${fullName}: Specs & Buying Guide`
  const description =
    item.excerpt ||
    `${fullName} specifications, flow rate, tank size range and what to check before buying.`
  return {
    title,
    description,
    alternates: { canonical: `https://www.aquamind.life/equipment/${slug}` },
    openGraph: {
      title,
      description,
      type: "website",
      url: `https://www.aquamind.life/equipment/${slug}`,
      images: item.mainImage
        ? [{ url: urlFor(item.mainImage).width(1200).height(630).url(), width: 1200, height: 630, alt: `${fullName} — aquarium equipment` }]
        : undefined,
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
    },
  }
}

export default async function EquipmentDetailPage({ params }: Props) {
  const { slug } = await params
  const item = await getDatabaseItem("equipment", slug)
  if (!item) notFound()

  const hubLinks = await getHubLinksForEntity("equipment")

  const specs: { label: string; value?: string | number }[] = [
    { label: "Category", value: item.category },
    { label: "Brand", value: item.brand },
    { label: "Model", value: item.model },
    { label: "Flow rate", value: formatFlowRate(item.flowRateLh) ?? undefined },
    { label: "Power", value: formatPower(item.powerW) ?? undefined },
    {
      label: "Suitable tank",
      value: formatTankSize(item.tankSizeMinL, item.tankSizeMaxL) ?? undefined,
    },
  ]

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <JsonLd data={breadcrumbSchema([
        { label: "Home", href: "/" },
        { label: "Database", href: "/database" },
        { label: "Equipment", href: "/equipment" },
        { label: item.name, href: `/equipment/${slug}` },
      ])} />
      <JsonLd data={databaseArticleSchema(item, { url: `https://www.aquamind.life/equipment/${slug}`, section: "Aquarium Equipment", headline: `${item.brand ? `${item.brand} ` : ""}${item.name}: specs and buying guide`, name: `${item.brand ? `${item.brand} ` : ""}${item.name}`, aboutType: "Product" })} />
      <Breadcrumb items={[{ label: "Home", href: "/" }, { label: "Database", href: "/database" }, { label: "Equipment", href: "/equipment" }, { label: item.name }]} />
      <Link href="/equipment" className="inline-flex items-center gap-1.5 text-sm text-gray-500 dark:text-slate-400 hover:text-aqua-600 dark:hover:text-aqua-400 mt-4 transition-colors">
        <ArrowLeft className="w-4 h-4" />
        Back to Equipment
      </Link>

      <div className="grid lg:grid-cols-[380px_1fr] gap-8 mt-4">
        <div className="relative aspect-[4/3] rounded-2xl overflow-hidden bg-aqua-50 dark:bg-slate-900">
          {item.mainImage ? (
            <SanityImage
              src={urlFor(item.mainImage).width(760).height(570).url() || ""}
              alt={`${item.brand ? item.brand + " " : ""}${item.name} — aquarium equipment`}
              fill
              className="object-cover"
              priority
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-6xl">⚙️</div>
          )}
        </div>

        <div>
          <h1 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-slate-100 mb-1">
            {item.brand ? `${item.brand} ` : ""}{item.name}
          </h1>
          {item.excerpt && <p className="text-gray-600 dark:text-slate-300 leading-relaxed mt-2 mb-2">{item.excerpt}</p>}
          <LastUpdated date={item.lastReviewedAt || item._updatedAt} />
          <SourcesBlock sources={item.sources} className="max-w-2xl" />

          <h2 className="text-lg font-bold text-gray-900 dark:text-slate-100 mb-3 mt-6">Specifications</h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {specs.map((s) =>
              s.value !== undefined ? (
                <div key={s.label} className="rounded-xl bg-white dark:bg-slate-800 border border-gray-200 dark:border-slate-700 p-3">
                  <div className="flex items-center gap-1.5 text-xs text-gray-500 dark:text-slate-400 mb-1">
                    {s.label === "Flow rate" ? <Waves className="w-3.5 h-3.5" /> : s.label === "Power" ? <Zap className="w-3.5 h-3.5" /> : s.label === "Suitable tank" ? <Droplets className="w-3.5 h-3.5" /> : null}
                    {s.label}
                  </div>
                  <div className="text-sm font-semibold text-gray-900 dark:text-slate-100">{s.value}</div>
                </div>
              ) : null
            )}
          </div>

          {(item.pros?.length > 0 || item.cons?.length > 0) && (
            <div className="grid sm:grid-cols-2 gap-4 mt-6">
              {item.pros?.length > 0 && (
                <div className="p-4 rounded-2xl bg-green-50/60 dark:bg-green-950/20 border border-green-100 dark:border-green-900/50">
                  <h3 className="text-sm font-semibold text-gray-900 dark:text-slate-100 mb-2 flex items-center gap-1.5">
                    <Check className="w-4 h-4 text-green-600 dark:text-green-400" /> Pros
                  </h3>
                  <ul className="space-y-1">
                    {item.pros.map((p: string, i: number) => (
                      <li key={i} className="text-sm text-gray-600 dark:text-slate-300 flex gap-1.5">
                        <Check className="w-3.5 h-3.5 text-green-500 shrink-0 mt-0.5" /> {p}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
              {item.cons?.length > 0 && (
                <div className="p-4 rounded-2xl bg-red-50/60 dark:bg-red-950/20 border border-red-100 dark:border-red-900/50">
                  <h3 className="text-sm font-semibold text-gray-900 dark:text-slate-100 mb-2 flex items-center gap-1.5">
                    <X className="w-4 h-4 text-red-500" /> Cons
                  </h3>
                  <ul className="space-y-1">
                    {item.cons.map((c: string, i: number) => (
                      <li key={i} className="text-sm text-gray-600 dark:text-slate-300 flex gap-1.5">
                        <X className="w-3.5 h-3.5 text-red-400 shrink-0 mt-0.5" /> {c}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}

          <RelationshipSection title="Common Problems" items={item.relatedProblems || []} hrefPrefix="/problems" />
          <RelationshipSection title="Compatible Equipment" items={item.compatibleEquipment || []} hrefPrefix="/equipment" />

          <RelatedArticles items={item.relatedPosts} currentSlug={slug} />
          <KnowledgeHubLinks links={hubLinks} />
          <EntityResources type="equipment" />
          <WikiPromo />
        </div>
      </div>
    </div>
  )
}
