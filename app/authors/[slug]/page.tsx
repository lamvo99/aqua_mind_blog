import type { Metadata } from "next"
import { notFound } from "next/navigation"
import Link from "next/link"
import { ArrowLeft } from "lucide-react"
import Breadcrumb from "@/app/components/Breadcrumb"
import { JsonLd } from "@/lib/seo/jsonld"
import PortableText from "@/app/components/PortableText"
import PostCard from "@/app/components/PostCard"
import SanityImage from "@/app/components/SanityImage"
import { getAllPosts, getAuthorBySlug } from "@/lib/posts"
import { urlFor } from "@/lib/sanity"
import { SITE_URL } from "@/lib/site"

interface Props {
  params: Promise<{ slug: string }>
}

export const revalidate = 3600

function bioText(author: any): string {
  return (author?.bio || [])
    .filter((block: any) => block?._type === "block")
    .flatMap((block: any) => (block.children || []).map((child: any) => child.text || ""))
    .join(" ")
    .replace(/\s+/g, " ")
    .trim()
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const author = await getAuthorBySlug(slug)
  if (!author) return { title: "Author not found", robots: { index: false, follow: true } }

  const description = bioText(author).slice(0, 180) || `Articles by ${author.name} on AquaMind Blog.`
  return {
    title: `${author.name} — Aquarium Writer`,
    description,
    alternates: { canonical: `${SITE_URL}/authors/${slug}` },
    openGraph: {
      title: author.name,
      description,
      type: "profile",
      url: `${SITE_URL}/authors/${slug}`,
      images: author.image ? [urlFor(author.image).width(1200).height(630).url()] : undefined,
    },
    twitter: { card: "summary_large_image", title: author.name, description },
  }
}

export default async function AuthorPage({ params }: Props) {
  const { slug } = await params
  const [author, posts] = await Promise.all([getAuthorBySlug(slug), getAllPosts()])
  if (!author) notFound()

  const authored = posts
    .filter((post: any) => post.author?.slug?.current === slug)
    .sort((a: any, b: any) => String(b.publishedAt).localeCompare(String(a.publishedAt)))

  const description = bioText(author)
  const imageUrl = author.image ? urlFor(author.image).width(160).height(160).url() : null

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "ProfilePage",
          mainEntity: {
            "@type": "Person",
            name: author.name,
            description,
            url: `${SITE_URL}/authors/${slug}`,
            image: imageUrl || undefined,
            ...(author.role ? { jobTitle: author.role } : {}),
            ...(author.socialLinks ? { sameAs: Object.values(author.socialLinks).filter(Boolean) } : {}),
            knowsAbout: [
              "Aquarium keeping",
              "Aquascaping",
              "Planted aquariums",
              "Freshwater fish care",
              "Aquarium water chemistry",
            ],
            worksFor: { "@type": "Organization", name: "AquaMind", url: SITE_URL },
          },
        }}
      />
      <Breadcrumb items={[{ label: "Home", href: "/" }, { label: "Articles", href: "/posts" }, { label: author.name }]} />

      <Link href="/posts" className="mt-4 inline-flex items-center gap-1.5 text-sm text-gray-500 hover:text-aqua-700 dark:text-slate-400 dark:hover:text-aqua-300">
        <ArrowLeft className="w-4 h-4" />
        Back to articles
      </Link>

      <header className="mt-6 flex flex-col gap-5 sm:flex-row sm:items-center">
        {imageUrl ? (
          <SanityImage src={imageUrl} alt={author.name} width={96} height={96} className="h-24 w-24 rounded-2xl object-cover" />
        ) : (
          <div className="flex h-24 w-24 items-center justify-center rounded-2xl bg-aqua-50 text-3xl dark:bg-aqua-950/40" aria-hidden="true">
            🐠
          </div>
        )}
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-aqua-700 dark:text-aqua-300">Author</p>
          <h1 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-slate-100">{author.name}</h1>
          <p className="mt-2 max-w-3xl text-sm leading-relaxed text-gray-600 dark:text-slate-300">{description}</p>
          <p className="mt-2 text-xs text-gray-500 dark:text-slate-400">
            {authored.length} published {authored.length === 1 ? "article" : "articles"}
          </p>
        </div>
      </header>

      {author.bio?.length > 0 && (
        <section className="mt-8 rounded-2xl border border-gray-200 bg-white p-5 dark:border-slate-700 dark:bg-slate-800">
          <h2 className="mb-2 text-sm font-semibold text-gray-900 dark:text-slate-100">About the author</h2>
          <div className="prose prose-sm max-w-none dark:prose-invert">
            <PortableText value={author.bio} />
          </div>
        </section>
      )}

      <section className="mt-10">
        <h2 className="mb-5 text-xl font-bold text-gray-900 dark:text-slate-100">Articles by {author.name}</h2>
        {authored.length > 0 ? (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {authored.map((post: any) => (
              <PostCard key={post._id} post={post} />
            ))}
          </div>
        ) : (
          <p className="text-sm text-gray-500 dark:text-slate-400">No published articles yet.</p>
        )}
      </section>
    </div>
  )
}
