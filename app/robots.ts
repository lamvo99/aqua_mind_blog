import { MetadataRoute } from "next"
import { SITE_URL } from "@/lib/site"

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || SITE_URL

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: "/studio",
    },
    sitemap: `${siteUrl}/sitemap.xml`,
  }
}
