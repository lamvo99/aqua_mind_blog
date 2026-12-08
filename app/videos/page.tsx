import type { Metadata } from "next"
import Link from "next/link"
import Image from "next/image"
import { ArrowUpRight, Play } from "lucide-react"
import Breadcrumb from "@/app/components/Breadcrumb"
import { JsonLd, breadcrumbSchema, videoObjectSchema } from "@/lib/seo/jsonld"
import { AQUAMIND_VIDEOS, VIDEO_CATEGORIES, videoThumbnail, videoEmbedUrl, type VideoCategory } from "@/lib/videos"
import { SITE_URL } from "@/lib/site"

export const metadata: Metadata = {
  title: "Aquarium Videos: Real Tanks, Builds & Experiments",
  description:
    "Watch AquaMind's real aquarium builds: planted tanks, reef setups, low-tech ecosystems, DIY projects and species-focused tanks. Each video links to the tools and care data used.",
  alternates: { canonical: `${SITE_URL}/videos` },
  openGraph: {
    title: "Aquarium Videos: Real Tanks, Builds & Experiments",
    description:
      "Watch AquaMind's real aquarium builds and link each video to the tools and care data used.",
    type: "website",
    url: `${SITE_URL}/videos`,
  },
}

interface Props {
  searchParams: Promise<{ category?: string }>
}

export default async function VideosPage({ searchParams }: Props) {
  const params = await searchParams
  const active = VIDEO_CATEGORIES.find((category) => category.toLowerCase() === params?.category?.toLowerCase())
  const videos = active ? AQUAMIND_VIDEOS.filter((video) => video.category === active) : AQUAMIND_VIDEOS

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <JsonLd data={breadcrumbSchema([{ label: "Home", href: "/" }, { label: "Videos" }])} />
      <JsonLd
        data={videos.map((video) =>
          videoObjectSchema({
            name: video.title,
            description: video.description,
            thumbnailUrl: videoThumbnail(video.id),
            embedUrl: videoEmbedUrl(video.id),
            contentUrl: `https://www.youtube.com/watch?v=${video.id}`,
          })
        )}
      />

      <div className="mb-6">
        <Breadcrumb items={[{ label: "Home", href: "/" }, { label: "Videos" }]} />
      </div>

      <header className="mb-8 max-w-3xl">
        <p className="text-xs font-semibold uppercase tracking-wide text-aqua-700 dark:text-aqua-300">AquaMind builds</p>
        <h1 className="mt-1 text-3xl md:text-4xl font-bold text-gray-900 dark:text-slate-100">
          Real tanks, real experiments
        </h1>
        <p className="mt-3 text-lg text-gray-600 dark:text-slate-300 leading-relaxed">
          Watch the actual builds behind the guides. Each video is linked to the calculator, database entry or
          troubleshooting page that helps you apply the idea to your own tank.
        </p>
      </header>

      <div className="mb-8 flex flex-wrap gap-2">
        <Link
          href="/videos"
          className={`rounded-full px-3 py-1.5 text-sm font-medium ${
            !active
              ? "bg-aqua-700 text-white"
              : "border border-gray-200 bg-white text-gray-600 hover:border-aqua-300 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
          }`}
        >
          All
        </Link>
        {VIDEO_CATEGORIES.map((category) => (
          <Link
            key={category}
            href={`/videos?category=${encodeURIComponent(category)}`}
            className={`rounded-full px-3 py-1.5 text-sm font-medium ${
              active === category
                ? "bg-aqua-700 text-white"
                : "border border-gray-200 bg-white text-gray-600 hover:border-aqua-300 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
            }`}
          >
            {category}
          </Link>
        ))}
      </div>

      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {videos.map((video) => (
          <article
            key={video.id}
            className="overflow-hidden rounded-2xl border border-gray-200 bg-white dark:border-slate-700 dark:bg-slate-800"
          >
            <a
              href={`https://www.youtube.com/watch?v=${video.id}`}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`Watch ${video.title} on YouTube`}
              className="group relative block aspect-video overflow-hidden bg-slate-900"
            >
              <Image
                src={videoThumbnail(video.id)}
                alt=""
                fill
                sizes="(max-width: 768px) 100vw, 33vw"
                className="object-cover transition-transform duration-300 group-hover:scale-105"
              />
              <span className="absolute inset-0 flex items-center justify-center bg-black/20">
                <span className="flex h-12 w-12 items-center justify-center rounded-full bg-white/90 text-aqua-700 shadow-lg">
                  <Play className="ml-0.5 h-5 w-5 fill-current" />
                </span>
              </span>
            </a>
            <div className="p-4">
              <p className="text-[11px] font-semibold uppercase tracking-wide text-aqua-700 dark:text-aqua-300">
                {video.category}
              </p>
              <h2 className="mt-1 text-sm font-bold leading-snug text-gray-900 dark:text-slate-100">{video.title}</h2>
              <p className="mt-2 text-xs leading-relaxed text-gray-500 dark:text-slate-400">{video.description}</p>
              <div className="mt-3 flex flex-wrap gap-2">
                {video.related.map((link) => (
                  <Link
                    key={link.href}
                    href={link.href}
                    className="inline-flex items-center gap-1 rounded-lg bg-aqua-50 px-2 py-1 text-[11px] font-medium text-aqua-700 hover:bg-aqua-100 dark:bg-aqua-950/40 dark:text-aqua-300"
                  >
                    {link.label}
                    <ArrowUpRight className="h-3 w-3" />
                  </Link>
                ))}
              </div>
            </div>
          </article>
        ))}
      </div>

      {active && videos.length === 0 && (
        <p className="rounded-2xl border border-gray-200 bg-white p-6 text-sm text-gray-500 dark:border-slate-700 dark:bg-slate-800">
          No videos in this category yet.
        </p>
      )}

      <div className="mt-10 rounded-2xl border border-aqua-100 bg-aqua-50/70 p-5 dark:border-aqua-900/60 dark:bg-aqua-950/30">
        <h2 className="text-lg font-bold text-gray-900 dark:text-slate-100">Want the written version?</h2>
        <p className="mt-1 text-sm text-gray-600 dark:text-slate-300">
          Every build has a care guide, database entry or calculator that explains the reasoning behind it.
        </p>
        <div className="mt-3 flex flex-wrap gap-2">
          <Link href="/posts" className="rounded-lg bg-white px-3 py-1.5 text-sm font-medium text-aqua-700 dark:bg-slate-800 dark:text-aqua-300">
            Read the guides
          </Link>
          <Link href="/tools" className="rounded-lg bg-white px-3 py-1.5 text-sm font-medium text-aqua-700 dark:bg-slate-800 dark:text-aqua-300">
            Open the tools
          </Link>
          <Link href="/database" className="rounded-lg bg-white px-3 py-1.5 text-sm font-medium text-aqua-700 dark:bg-slate-800 dark:text-aqua-300">
            Browse the database
          </Link>
        </div>
      </div>
    </div>
  )
}
