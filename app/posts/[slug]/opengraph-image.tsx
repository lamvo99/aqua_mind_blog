import { ImageResponse } from "next/og"
import { client } from "@/lib/sanity"
import { SITE_URL } from "@/lib/site"

export const alt = "AquaMind Blog article"
export const size = { width: 1200, height: 630 }
export const contentType = "image/png"
export const revalidate = 3600

interface PostCardData {
  title?: string | null
  excerpt?: string | null
  category?: string | null
}

async function getPost(slug: string): Promise<PostCardData | null> {
  return client.fetch(
    `*[_type == "post" && slug.current == $slug && defined(publishedAt)][0]{
      title, excerpt, "category": categories[0]->title
    }`,
    { slug }
  )
}

/**
 * Article-specific social card. A shared post with a readable title and topic
 * earns more clicks than the generic site card, without inventing data.
 */
export default async function PostOpengraphImage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const post = await getPost(slug)
  const title = post?.title?.trim() || "AquaMind Blog"
  const category = post?.category?.trim() || "Aquarium guide"
  const excerpt = post?.excerpt?.trim() || "Practical aquascaping and aquarium care guides."

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "64px 72px",
          background: "linear-gradient(135deg, #082f49 0%, #0e7490 58%, #22d3ee 100%)",
          color: "white",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 16, fontSize: 30, fontWeight: 700 }}>
            <span style={{ fontSize: 46 }}>🐠</span>
            AquaMind Blog
          </div>
          <div
            style={{
              display: "flex",
              borderRadius: 999,
              background: "rgba(255,255,255,0.16)",
              padding: "8px 18px",
              fontSize: 22,
              fontWeight: 600,
            }}
          >
            {category}
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
          <div
            style={{
              display: "flex",
              fontSize: title.length > 72 ? 56 : 68,
              fontWeight: 800,
              lineHeight: 1.08,
              maxWidth: 1040,
            }}
          >
            {title.length > 120 ? `${title.slice(0, 117)}…` : title}
          </div>
          <div style={{ display: "flex", fontSize: 28, lineHeight: 1.35, opacity: 0.86, maxWidth: 980 }}>
            {excerpt.length > 150 ? `${excerpt.slice(0, 147)}…` : excerpt}
          </div>
        </div>

        <div style={{ display: "flex", fontSize: 22, opacity: 0.78 }}>{SITE_URL.replace("https://", "")}</div>
      </div>
    ),
    size
  )
}
