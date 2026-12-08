import { urlFor } from "@/lib/sanity"
import { SOCIAL_LINK_LIST } from "@/lib/site"

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://www.aquamind.life"

/**
 * One entity definition for the whole site. "AquaMind Blog" alone is ambiguous
 * in brand search (there are unrelated AquaMind retailers and apps), so the
 * canonical name is "AquaMind" with "AquaMind Blog" as an alternate name, and
 * the real social profiles act as entity reconciliation signals.
 */
export function organizationSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: "AquaMind",
    alternateName: "AquaMind Blog",
    url: siteUrl,
    logo: {
      "@type": "ImageObject",
      url: `${siteUrl}/logo-3d.png`,
      width: 512,
      height: 512,
    },
    description:
      "Free aquarium and aquascaping knowledge: care guides, a verified fish, plant, coral and invertebrate database, problem diagnosis and practical calculators.",
    disambiguatingDescription:
      "AquaMind at aquamind.life is an independent aquarium education site. It is not affiliated with aquarium retailers, pet-store software, or pet-product brands that share the AquaMind name.",
    sameAs: SOCIAL_LINK_LIST,
    contactPoint: {
      "@type": "ContactPoint",
      contactType: "customer support",
      url: `${siteUrl}/contact`,
      availableLanguage: ["English"],
    },
  }
}

export function articleImage(post: any) {
  if (!post.mainImage) return undefined
  try {
    return urlFor(post.mainImage).width(1200).url()
  } catch {
    return undefined
  }
}

export function articleSchema(post: any) {
  return {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: post.title,
    description: post.excerpt,
    image: articleImage(post),
    datePublished: post.publishedAt,
    dateModified: post.updatedAt || post.publishedAt,
    articleSection: post.categories?.[0]?.title,
    inLanguage: "en",
    author: post.author
      ? {
          "@type": "Person",
          name: post.author.name,
          url: post.author.slug?.current ? `${siteUrl}/authors/${post.author.slug.current}` : undefined,
          ...(post.author.role ? { jobTitle: post.author.role } : {}),
        }
      : {
          "@type": "Organization",
          name: "AquaMind",
          url: siteUrl,
        },
    publisher: {
      "@type": "Organization",
      name: "AquaMind",
      url: siteUrl,
      logo: {
        "@type": "ImageObject",
        url: `${siteUrl}/logo-3d.png`,
        width: 512,
        height: 512,
      },
    },
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": `${siteUrl}/posts/${post.slug?.current}`,
    },
  }
}

function detailImage(item: any) {
  if (!item?.mainImage) return undefined
  try {
    return {
      "@type": "ImageObject",
      url: urlFor(item.mainImage).width(1200).height(630).url(),
      width: 1200,
      height: 630,
    }
  } catch {
    return undefined
  }
}

function detailModified(item: any) {
  return item?.lastReviewedAt || item?.updatedAt || item?._updatedAt || undefined
}

/**
 * Species and invertebrate profiles are taxonomy pages, not blog posts. Emit a
 * `Taxon` node for the organism plus an `Article` node that explains the care
 * content and carries author/date signals Google can use for E-E-A-T.
 */
export function taxonArticleSchema(
  item: any,
  options: { url: string; typeLabel: string }
) {
  const name = item?.name || options.typeLabel
  const description = item?.excerpt || `${name} care profile`
  const image = detailImage(item)
  const about: Record<string, unknown> = {
    "@type": "Taxon",
    name,
    url: options.url,
    ...(item?.scientificName ? { alternateName: item.scientificName } : {}),
    ...(description ? { description } : {}),
    ...(image ? { image } : {}),
  }

  return [
    {
      "@context": "https://schema.org",
      ...about,
    },
    {
      "@context": "https://schema.org",
      "@type": "Article",
      headline: `${name}: care, tank size and water parameters`,
      description,
      url: options.url,
      mainEntityOfPage: { "@type": "WebPage", "@id": options.url },
      ...(image ? { image } : {}),
      ...(detailModified(item) ? { dateModified: detailModified(item) } : {}),
      author: { "@type": "Organization", name: "AquaMind", url: siteUrl },
      ...(item?.lastReviewedAt
        ? {
            reviewedBy: {
              "@type": "Person",
              name: "Xing Zhuang",
              url: `${siteUrl}/authors/xing-zhuang`,
            },
          }
        : {}),
      publisher: {
        "@type": "Organization",
        name: "AquaMind",
        url: siteUrl,
        logo: {
          "@type": "ImageObject",
          url: `${siteUrl}/logo-3d.png`,
          width: 512,
          height: 512,
        },
      },
      about,
      inLanguage: "en",
    },
  ]
}

/**
 * Article node for plants, corals, equipment and problem pages. These used to
 * ship with only BreadcrumbList, which left 246 database pages without any
 * author/date/publisher signals.
 */
export function databaseArticleSchema(
  item: any,
  options: { url: string; section: string; name?: string; headline?: string; aboutType?: string }
) {
  const name = options.name || item?.name || item?.title || "AquaMind database entry"
  const headline = options.headline || `${name} — ${options.section}`
  const description =
    item?.excerpt ||
    item?.description ||
    `${name}: ${options.section.toLowerCase()} from the AquaMind database.`
  const image = detailImage(item)
  const modified = detailModified(item)

  return {
    "@context": "https://schema.org",
    "@type": "Article",
    headline,
    description,
    url: options.url,
    mainEntityOfPage: { "@type": "WebPage", "@id": options.url },
    articleSection: options.section,
    ...(image ? { image } : {}),
    ...(modified ? { dateModified: modified } : {}),
    author: { "@type": "Organization", name: "AquaMind", url: siteUrl },
    ...(item?.lastReviewedAt
      ? {
          reviewedBy: {
            "@type": "Person",
            name: "Xing Zhuang",
            url: `${siteUrl}/authors/xing-zhuang`,
          },
        }
      : {}),
    publisher: {
      "@type": "Organization",
      name: "AquaMind",
      url: siteUrl,
      logo: {
        "@type": "ImageObject",
        url: `${siteUrl}/logo-3d.png`,
        width: 512,
        height: 512,
      },
    },
    about: {
      "@type": options.aboutType || "Thing",
      name,
      ...(item?.scientificName ? { alternateName: item.scientificName } : {}),
    },
    inLanguage: "en",
  }
}

export function faqSchema(faqs: { question: string; answer: string }[]) {
  if (!faqs?.length) return null
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((faq) => ({
      "@type": "Question",
      name: faq.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: faq.answer,
      },
    })),
  }
}

export function videoObjectSchema({
  name,
  description,
  thumbnailUrl,
  embedUrl,
  contentUrl,
}: {
  name: string
  description: string
  thumbnailUrl: string
  embedUrl: string
  contentUrl: string
}) {
  return {
    "@context": "https://schema.org",
    "@type": "VideoObject",
    name,
    description,
    thumbnailUrl,
    embedUrl,
    contentUrl,
    publisher: {
      "@type": "Organization",
      name: "AquaMind",
      url: siteUrl,
    },
  }
}

export function webApplicationSchema({
  name,
  description,
  url,
}: {
  name: string
  description: string
  url: string
}) {
  return {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name,
    description,
    url: `${siteUrl}${url}`,
    applicationCategory: "UtilitiesApplication",
    operatingSystem: "Any",
    isAccessibleForFree: true,
    offers: {
      "@type": "Offer",
      price: "0",
      priceCurrency: "USD",
    },
    publisher: {
      "@type": "Organization",
      name: "AquaMind",
      url: siteUrl,
    },
  }
}

export function breadcrumbSchema(items: { label: string; href?: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: item.label,
      item: item.href ? `${siteUrl}${item.href}` : undefined,
    })),
  }
}

export function websiteSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: "AquaMind",
    alternateName: "AquaMind Blog",
    url: siteUrl,
    description:
      "Aquarium and aquascaping guides, a searchable fish, plant, coral and invertebrate database, problem diagnosis and free calculators.",
    potentialAction: {
      "@type": "SearchAction",
      target: {
        "@type": "EntryPoint",
        urlTemplate: `${siteUrl}/search?q={search_term_string}`,
      },
      "query-input": "required name=search_term_string",
    },
  }
}

export function howToSchema(
  title: string,
  description: string,
  steps: { name: string; text: string }[],
  url: string
) {
  return {
    "@context": "https://schema.org",
    "@type": "HowTo",
    name: title,
    description,
    url: `${siteUrl}${url}`,
    step: steps.map((s, i) => ({
      "@type": "HowToStep",
      position: i + 1,
      name: s.name,
      text: s.text,
    })),
  }
}

export function collectionPageSchema({
  name,
  description,
  url,
  items,
}: {
  name: string
  description?: string
  url: string
  items: { title: string; url: string }[]
}) {
  return {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name,
    description,
    url,
    mainEntity: {
      "@type": "ItemList",
      itemListElement: items.map((item, i) => ({
        "@type": "ListItem",
        position: i + 1,
        name: item.title,
        url: item.url,
      })),
    },
  }
}

export function JsonLd({ data }: { data: any }) {
  const json = JSON.stringify(data).replace(/</g, "\\u003c")
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: json }}
    />
  )
}
