import { MetadataRoute } from "next"
import { client } from "@/lib/sanity"
import { STYLE_SLUGS } from "@/lib/styles"
import { HUB_SLUGS } from "@/lib/hubs"
import { SETUP_COLLECTION_SLUGS } from "@/lib/collections"
import { isValidSlugValue } from "@/lib/slug"
import { filterWave1RedirectSources } from "@/lib/wave1-redirects"
import { SITE_URL } from "@/lib/site"

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || SITE_URL

export const revalidate = 3600

const LIST_PATHS = [
  { path: "/posts", priority: 0.9, frequency: "daily" },
  { path: "/videos", priority: 0.7, frequency: "weekly" },
  { path: "/database", priority: 0.8, frequency: "weekly" },
  { path: "/wiki", priority: 0.8, frequency: "weekly" },
  { path: "/start-here", priority: 0.8, frequency: "monthly" },
  { path: "/checklist", priority: 0.7, frequency: "monthly" },
  { path: "/species", priority: 0.6, frequency: "weekly" },
  { path: "/invertebrates", priority: 0.6, frequency: "weekly" },
  { path: "/plants", priority: 0.6, frequency: "weekly" },
  { path: "/corals", priority: 0.6, frequency: "weekly" },
  { path: "/equipment", priority: 0.6, frequency: "weekly" },
  { path: "/problems", priority: 0.6, frequency: "weekly" },
  { path: "/problems/diagnose", priority: 0.6, frequency: "weekly" },
  { path: "/inspiration", priority: 0.6, frequency: "weekly" },
  { path: "/tools", priority: 0.7, frequency: "monthly" },
  { path: "/tools/aquarium-volume", priority: 0.6, frequency: "monthly" },
  { path: "/tools/water-change", priority: 0.6, frequency: "monthly" },
  { path: "/tools/maintenance-schedule", priority: 0.7, frequency: "monthly" },
  { path: "/tools/co2", priority: 0.6, frequency: "monthly" },
  { path: "/tools/dosing", priority: 0.6, frequency: "monthly" },
  { path: "/tools/reef-dosing", priority: 0.6, frequency: "monthly" },
  { path: "/tools/pump-flow", priority: 0.6, frequency: "monthly" },
  { path: "/tools/heater-calculator", priority: 0.7, frequency: "monthly" },
  { path: "/tools/salt-mixing", priority: 0.6, frequency: "monthly" },
  { path: "/tools/lighting", priority: 0.6, frequency: "monthly" },
  { path: "/tools/stocking", priority: 0.6, frequency: "monthly" },
  { path: "/tools/stocking-planner", priority: 0.8, frequency: "monthly" },
  { path: "/tools/compatibility-checker", priority: 0.6, frequency: "monthly" },
  { path: "/tools/filter-finder", priority: 0.7, frequency: "monthly" },
  { path: "/tools/plant-finder", priority: 0.8, frequency: "monthly" },
  { path: "/tools/algae-identifier", priority: 0.7, frequency: "monthly" },
  { path: "/tools/snail-identifier", priority: 0.7, frequency: "monthly" },
    { path: "/tools/aquarium-water-test-interpreter", priority: 0.6, frequency: "monthly" },
  { path: "/tools/test-strip-decoder", priority: 0.7, frequency: "monthly" },
    { path: "/tools/aquarium-setup-cost-calculator", priority: 0.6, frequency: "monthly" },
  { path: "/tools/aquarium-calculator", priority: 0.6, frequency: "monthly" },
  { path: "/setup-planner", priority: 0.7, frequency: "monthly" },
  { path: "/learn", priority: 0.6, frequency: "weekly" },
  { path: "/collections", priority: 0.6, frequency: "weekly" },
  { path: "/hubs", priority: 0.7, frequency: "weekly" },
  { path: "/styles", priority: 0.6, frequency: "monthly" },
  { path: "/about", priority: 0.5, frequency: "monthly" },
  { path: "/methodology", priority: 0.5, frequency: "monthly" },
  { path: "/contact", priority: 0.5, frequency: "monthly" },
  { path: "/privacy-policy", priority: 0.2, frequency: "yearly" },
  { path: "/terms-of-service", priority: 0.2, frequency: "yearly" },
  { path: "/cookie-policy", priority: 0.2, frequency: "yearly" },
  { path: "/finder", priority: 0.7, frequency: "monthly" },
] as const

const TYPE_SEGMENTS: Record<string, string> = {
  post: "posts",
  species: "species",
  invertebrate: "invertebrates",
  plant: "plants",
  coral: "corals",
  equipment: "equipment",
  problem: "problems",
  inspiration: "inspiration",
}

const TYPE_PRIORITY: Record<string, number> = {
  post: 0.8,
  species: 0.7,
  invertebrate: 0.7,
  plant: 0.7,
  coral: 0.7,
  equipment: 0.7,
  problem: 0.6,
  inspiration: 0.6,
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const entries: MetadataRoute.Sitemap = [
    {
      url: siteUrl,
      changeFrequency: "daily",
      priority: 1,
    },
    ...LIST_PATHS.map((p) => ({
      url: `${siteUrl}${p.path}`,
      changeFrequency: p.frequency,
      priority: p.priority,
    })),
  ]

  const docs: any[] = await client.fetch(
    `*[_type in $types && defined(slug) && (_type != "post" || defined(publishedAt))] {
      _type, "slug": slug.current, publishedAt, _updatedAt
    }`,
    { types: Object.keys(TYPE_SEGMENTS) }
  )

  for (const doc of docs) {
    const segment = TYPE_SEGMENTS[doc._type]
    if (!segment || !doc.slug) continue
    if (doc._type === "post" && !doc.publishedAt) continue
    // Skip slugs that cannot form a valid URL (e.g. the known legacy
    // "Slug neocaridina-…" record). Sanity data is not modified.
    if (doc._type === "post" && !isValidSlugValue(doc.slug)) continue
    const lastModified = doc._updatedAt || doc.publishedAt
    entries.push({
      url: `${siteUrl}/${segment}/${doc.slug}`,
      ...(lastModified ? { lastModified } : {}),
      changeFrequency: doc._type === "post" ? ("weekly" as const) : ("monthly" as const),
      priority: TYPE_PRIORITY[doc._type],
    })
  }

  for (const hubSlug of HUB_SLUGS) {
    entries.push({
      url: `${siteUrl}/hubs/${hubSlug}`,
      changeFrequency: "weekly" as const,
      priority: 0.6,
    })
  }

  const [categories, learnPaths, authors] = await Promise.all([
    client.fetch(
      `*[_type == "category" && defined(slug)] {
        "slug": slug.current,
        "count": count(*[_type == "post" && defined(publishedAt) && ^.slug.current in categories[]->slug.current])
      }`
    ),
    client.fetch(`*[_type == "collection" && defined(slug)] { "slug": slug.current, _updatedAt }`),
    client.fetch(
      `*[_type == "author" && defined(slug.current) && count(*[_type == "post" && defined(publishedAt) && references(^._id)]) > 0] {
        "slug": slug.current, _updatedAt
      }`
    ),
  ])

  for (const cat of categories) {
    if (!cat.count || cat.count <= 0) continue
    entries.push({
      url: `${siteUrl}/category/${cat.slug}`,
      changeFrequency: "weekly" as const,
      priority: 0.6,
    })
  }

  for (const learn of learnPaths) {
    entries.push({
      url: `${siteUrl}/learn/${learn.slug}`,
      ...(learn._updatedAt ? { lastModified: learn._updatedAt } : {}),
      changeFrequency: "monthly" as const,
      priority: 0.5,
    })
  }

  for (const author of authors) {
    entries.push({
      url: `${siteUrl}/authors/${author.slug}`,
      ...(author._updatedAt ? { lastModified: author._updatedAt } : {}),
      changeFrequency: "monthly" as const,
      priority: 0.4,
    })
  }

  for (const slug of STYLE_SLUGS) {
    entries.push({
      url: `${siteUrl}/styles/${slug}`,
      changeFrequency: "monthly" as const,
      priority: 0.6,
    })
  }

  for (const slug of SETUP_COLLECTION_SLUGS) {
    entries.push({
      url: `${siteUrl}/collections/${slug}`,
      changeFrequency: "weekly" as const,
      priority: 0.6,
    })
  }

  return filterWave1RedirectSources(entries)
}
