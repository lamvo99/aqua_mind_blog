import type { Metadata } from "next"
import { notFound } from "next/navigation"
import SanityImage from "@/app/components/SanityImage"
import Link from "next/link"
import { urlFor } from "@/lib/sanity"
import { buildDetailMetadata } from "@/lib/seo/detail-metadata"
import { getDatabaseItem, getDatabaseList } from "@/lib/database"
import Breadcrumb from "@/app/components/Breadcrumb"
import { JsonLd, breadcrumbSchema, databaseArticleSchema } from "@/lib/seo/jsonld"
import { ArrowLeft, Sun, Wind, Ruler } from "lucide-react"
import WikiPromo from "@/app/components/database/WikiPromo"
import EntityResources from "@/app/components/EntityResources"
import RelationshipSection from "@/app/components/database/RelationshipSection"
import RelatedArticles from "@/app/components/RelatedArticles"
import PortableText from "@/app/components/PortableText"
import LastUpdated from "@/app/components/database/LastUpdated"
import SourcesBlock from "@/app/components/database/SourcesBlock"
import { dualTemperatureRange } from "@/lib/units-format"
import { plantKnowledgeBodySections, linkedProblemsHeading } from "@/lib/species-facts"
import KnowledgeHubLinks from "@/app/components/KnowledgeHubLinks"
import { getHubLinksForEntity } from "@/lib/hubs"

interface Props {
  params: Promise<{ slug: string }>
}

export const revalidate = 3600
export const dynamicParams = true

export async function generateStaticParams() {
  const items = await getDatabaseList("plant")
  return items.filter((item) => !!item.slug?.current).map((item) => ({ slug: item.slug!.current }))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const item = await getDatabaseItem("plant", slug)
  if (!item) notFound()
  return buildDetailMetadata(item, {
    pathPrefix: "plants",
    slug,
    profileLabel: "Care Guide: Light, CO₂ & Placement",
    imageAltSuffix: "aquatic plant profile",
    fallbackDescription: (name) => `${name} care guide: light, CO₂, growth rate, placement and common problems.`,
  })
}

function Parameter({ icon, label, value }: { icon?: React.ReactNode; label: string; value?: string | number }) {
  if (value === undefined || value === null || value === "") return null
  return (
    <div className="rounded-xl bg-white dark:bg-slate-800 border border-gray-200 dark:border-slate-700 p-3">
      <div className="flex items-center gap-1.5 text-xs text-gray-500 dark:text-slate-400 mb-1">
        {icon}
        {label}
      </div>
      <div className="text-sm font-semibold text-gray-900 dark:text-slate-100 capitalize">{value}</div>
    </div>
  )
}

export default async function PlantDetailPage({ params }: Props) {
  const { slug } = await params
  const item = await getDatabaseItem("plant", slug)
  if (!item) notFound()

  const hubLinks = await getHubLinksForEntity("plant")
  const bodySections = plantKnowledgeBodySections(item.knowledgeBody)

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <JsonLd data={breadcrumbSchema([
        { label: "Home", href: "/" },
        { label: "Database", href: "/database" },
        { label: "Plants", href: "/plants" },
        { label: item.name, href: `/plants/${slug}` },
      ])} />
      <JsonLd data={databaseArticleSchema(item, { url: `https://www.aquamind.life/plants/${slug}`, section: "Aquatic Plant Care", headline: `${item.name}: care, light, CO₂ and placement`, aboutType: "Taxon" })} />
      <Breadcrumb items={[{ label: "Home", href: "/" }, { label: "Database", href: "/database" }, { label: "Plants", href: "/plants" }, { label: item.name }]} />
      <Link href="/plants" className="inline-flex items-center gap-1.5 text-sm text-gray-500 dark:text-slate-400 hover:text-aqua-600 dark:hover:text-aqua-400 mt-4 transition-colors">
        <ArrowLeft className="w-4 h-4" />
        Back to Plants
      </Link>

      <div className="grid lg:grid-cols-[380px_1fr] gap-8 mt-4">
        <div className="relative aspect-[4/3] rounded-2xl overflow-hidden bg-aqua-50 dark:bg-slate-900">
          {item.mainImage ? (
            <SanityImage
              src={urlFor(item.mainImage).width(760).height(570).url() || ""}
              alt={`${item.name} — aquatic plant${item.scientificName ? ` (${item.scientificName})` : ""}`}
              fill
              className="object-cover"
              priority
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-6xl">🌿</div>
          )}
        </div>

        <div>
          <h1 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-slate-100 mb-1">{item.name}</h1>
          {item.scientificName && <p className="text-lg italic text-gray-500 dark:text-slate-400 mb-4">{item.scientificName}</p>}
          {item.excerpt && <p className="text-gray-600 dark:text-slate-300 leading-relaxed mb-2">{item.excerpt}</p>}
          <LastUpdated date={item.lastReviewedAt || item._updatedAt} />
          <SourcesBlock sources={item.sources} className="max-w-2xl" />

          <h2 className="text-lg font-bold text-gray-900 dark:text-slate-100 mb-3 mt-6">Care Parameters</h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            <Parameter icon={<Sun className="w-3.5 h-3.5" />} label="Light" value={item.light} />
            <Parameter icon={<Wind className="w-3.5 h-3.5" />} label="CO₂" value={item.co2} />
            <Parameter icon={<Ruler className="w-3.5 h-3.5" />} label="Growth" value={item.growth} />
            <Parameter label="Difficulty" value={item.difficulty} />
            <Parameter label="Placement" value={item.placement} />
            <Parameter label="Temperature" value={dualTemperatureRange(item.tempMinC, item.tempMaxC)} />
            <Parameter label="pH" value={item.phMin !== undefined && item.phMax !== undefined && item.phMin !== null && item.phMax !== null ? `${item.phMin}–${item.phMax}` : undefined} />
          </div>

          {item.propagation && (
            <div className="mt-6 p-4 rounded-2xl bg-white dark:bg-slate-800 border border-gray-200 dark:border-slate-700">
              <h3 className="text-sm font-semibold text-gray-900 dark:text-slate-100 mb-1">Propagation</h3>
              <p className="text-sm text-gray-600 dark:text-slate-300 leading-relaxed">{item.propagation}</p>
            </div>
          )}

          {bodySections.map((section) => (
            <section key={section.title} className="mt-8">
              <h2 className="text-lg font-bold text-gray-900 dark:text-slate-100 mb-2">{section.title}</h2>
              <PortableText value={section.blocks} />
            </section>
          ))}

          <RelationshipSection title="Suitable Equipment" items={item.suitableEquipment || []} hrefPrefix="/equipment" />
          <RelationshipSection title={linkedProblemsHeading(bodySections)} items={item.relatedProblems || []} hrefPrefix="/problems" />

          <RelatedArticles items={item.relatedPosts} currentSlug={slug} />
          <KnowledgeHubLinks links={hubLinks} />
          <EntityResources type="plant" />
          <WikiPromo />
        </div>
      </div>
    </div>
  )
}
