import Link from "next/link"
import Image from "next/image"
import { getAllPosts, getFeaturedPosts, getCategoriesWithCounts } from "@/lib/posts"
import PostCard from "./components/PostCard"
import NewsletterSection from "./components/NewsletterSection"
import CategoryGrid from "./components/category/CategoryGrid"
import { selectCategoryLinks } from "@/lib/category-links"
import { getDatabaseCounts } from "@/lib/database-counts"
import { AQUAMIND_VIDEOS, videoThumbnail } from "@/lib/videos"
import { Sparkles, ArrowRight, Database, Wrench, Bug, Palette, GraduationCap, BookOpen, Compass, LifeBuoy, Fish, Filter, Microscope, Flag, Play, ArrowUpRight, Siren, FlaskConical } from "lucide-react"
import strings from "@/lib/i18n/strings"
import type { Metadata } from "next"

export const revalidate = 300

export const metadata: Metadata = {
  // The root page shares its segment with app/layout.tsx, so the global
  // title template does not apply here — include the brand once explicitly.
  title: { absolute: "AquaMind — Aquarium Fish, Plant & Problem Database" },
  description:
    "AquaMind is a free aquarium database and care library: fish, plants, corals and invertebrates, problem diagnosis, calculators and beginner aquascaping guides.",
  alternates: { canonical: "https://www.aquamind.life" },
}

export default async function Home() {
  const [featuredPosts, allPosts, categories, databaseCounts] = await Promise.all([
    getFeaturedPosts(),
    getAllPosts(),
    getCategoriesWithCounts(),
    getDatabaseCounts(),
  ])

  const categoryLinks = selectCategoryLinks(categories, { requirePublishedContent: true })

  const latestPosts = allPosts.slice(0, 6)
  const totalEntries = databaseCounts
    ? [databaseCounts.species, databaseCounts.plant, databaseCounts.coral, databaseCounts.invertebrate, databaseCounts.equipment, databaseCounts.problem]
        .reduce<number>((sum, value) => sum + (value ?? 0), 0)
    : null
  const featuredVideos = AQUAMIND_VIDEOS.slice(0, 3)

  return (
    <div>
      {/* Hero */}
      <section className="relative overflow-hidden bg-gradient-to-br from-aqua-50 via-white to-ocean-50 dark:from-slate-900 dark:via-slate-900 dark:to-slate-800">
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute -top-40 -right-40 w-80 h-80 rounded-full bg-aqua-200/30 dark:bg-aqua-500/5 blur-3xl" />
          <div className="absolute -bottom-40 -left-40 w-80 h-80 rounded-full bg-ocean-200/30 dark:bg-ocean-500/5 blur-3xl" />
        </div>
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-24">
          <div className="max-w-3xl mx-auto text-center">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 bg-aqua-100 dark:bg-aqua-950/50 text-aqua-700 dark:text-aqua-300 rounded-full text-sm font-medium mb-6">
              <Sparkles className="w-4 h-4" />
              Free tools · {totalEntries ? `${totalEntries} care entries` : "verified care data"} · no ads
            </div>
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-gray-900 dark:text-slate-100 mb-4 leading-tight">
              Diagnose, plan, and stock your aquarium — in one place.
            </h1>
            <p className="text-lg sm:text-xl text-gray-500 dark:text-slate-400 mb-8 max-w-2xl mx-auto">
              AquaMind combines a fish, plant and problem database with practical calculators, a stocking finder and real
              build videos. Start with the problem in front of you.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3">
              <Link
                href="/problems/diagnose"
                className="inline-flex items-center gap-2 px-6 py-3 gradient-bg text-white font-semibold rounded-xl hover:opacity-90 transition-all shadow-lg shadow-aqua-500/25"
              >
                <Siren className="w-4 h-4" />
                Diagnose a problem
              </Link>
              <Link
                href="/setup-planner"
                className="inline-flex items-center gap-2 px-6 py-3 bg-white dark:bg-slate-800 text-gray-700 dark:text-slate-200 font-medium rounded-xl border border-gray-200 dark:border-slate-700 hover:border-aqua-300 dark:hover:border-aqua-700 transition-all"
              >
                <Wrench className="w-4 h-4" />
                Plan my tank
              </Link>
              <Link
                href="/database"
                className="inline-flex items-center gap-2 px-6 py-3 bg-white dark:bg-slate-800 text-gray-700 dark:text-slate-200 font-medium rounded-xl border border-gray-200 dark:border-slate-700 hover:border-aqua-300 dark:hover:border-aqua-700 transition-all"
              >
                <Database className="w-4 h-4" />
                Browse the database
              </Link>
            </div>
            <div className="mt-6 flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-xs text-gray-500 dark:text-slate-400">
              {databaseCounts && (
                <>
                  <span>{databaseCounts.species ?? 0} fish</span>
                  <span>{databaseCounts.plant ?? 0} plants</span>
                  <span>{databaseCounts.coral ?? 0} corals</span>
                  <span>{databaseCounts.invertebrate ?? 0} invertebrates</span>
                  <span>{databaseCounts.problem ?? 0} problems</span>
                </>
              )}
              <span>{AQUAMIND_VIDEOS.length} curated build videos</span>
            </div>
            <div className="mt-3">
              <Link href="/checklist" className="text-xs font-medium text-aqua-700 underline-offset-2 hover:underline dark:text-aqua-300">
                Free printable beginner checklist →
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Start with the problem */}
      <section className="py-14 lg:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-slate-100">Start with what you see</h2>
              <p className="mt-1 text-gray-500 dark:text-slate-400">Pick the symptom, the algae or the decision you are stuck on.</p>
            </div>
            <Link href="/tools" className="text-sm font-medium text-aqua-700 dark:text-aqua-300 hover:underline">
              All tools →
            </Link>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { href: "/problems/diagnose", icon: Siren, title: "Something is wrong", desc: "Fish gasping, cloudy water, filter crash or unexplained death." },
              { href: "/tools/algae-identifier", icon: Microscope, title: "What is this algae?", desc: "Match the growth and get the likely cause and first steps." },
              { href: "/tools/filter-finder", icon: Filter, title: "Which filter?", desc: "Match a filter type, flow rate and media plan to the tank." },
              { href: "/tools/aquarium-water-test-interpreter", icon: FlaskConical, title: "Read my test results", desc: "Turn ammonia, nitrite, nitrate and pH numbers into a next step." },
            ].map((card) => (
              <Link
                key={card.href}
                href={card.href}
                className="group rounded-2xl border border-gray-200 bg-white p-5 hover:border-aqua-300 hover:shadow-md dark:border-slate-700 dark:bg-slate-800 dark:hover:border-aqua-800"
              >
                <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-aqua-50 text-aqua-700 dark:bg-aqua-950/40 dark:text-aqua-300">
                  <card.icon className="h-5 w-5" />
                </div>
                <h3 className="font-semibold text-gray-900 dark:text-slate-100">{card.title}</h3>
                <p className="mt-1 text-sm leading-relaxed text-gray-500 dark:text-slate-400">{card.desc}</p>
                <span className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-aqua-700 dark:text-aqua-300">
                  Open <ArrowRight className="h-3 w-3 transition-transform group-hover:translate-x-0.5" />
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Posts */}
      {featuredPosts.length > 0 && (
        <section className="py-16 lg:py-20 bg-gray-50/50 dark:bg-slate-800/30">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center justify-between mb-10">
              <div>
                <h2 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-slate-100">
                  {strings.home.featured}
                </h2>
                <p className="text-gray-500 dark:text-slate-400 mt-1">{strings.home.latestDesc}</p>
              </div>
              <Link
                href="/posts"
                className="hidden sm:inline-flex items-center gap-1 text-sm font-medium text-aqua-700 dark:text-aqua-300 hover:text-aqua-800 dark:hover:text-aqua-200 transition-colors"
              >
                {strings.home.viewAll} <ArrowRight className="w-3 h-3" />
              </Link>
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {featuredPosts.slice(0, 3).map((post: any, i: number) => (
                <PostCard key={post._id} post={post} featured={i === 0} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Categories */}
      {categoryLinks.length > 0 && (
        <section className="py-16 lg:py-20">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-10">
              <h2 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-slate-100">
                {strings.footer.categories}
              </h2>
              <p className="text-gray-500 dark:text-slate-400 mt-1">{strings.posts.desc}</p>
            </div>
            <CategoryGrid links={categoryLinks} />
          </div>
        </section>
      )}

      {/* Discover */}
      <section className="py-16 lg:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-10">
            <h2 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-slate-100">
              Discover
            </h2>
            <p className="text-gray-500 dark:text-slate-400 mt-1">
              Explore our database, tools, and knowledge base
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {[
              { href: "/database", icon: Database, label: "Database", desc: "Fish, plants, corals, equipment & invertebrates" },
              { href: "/collections", icon: Compass, label: "Collections", desc: "Start from a tank goal or setup style" },
              { href: "/problems", icon: Bug, label: "Problems", desc: "Diagnose symptoms and find solutions" },
              { href: "/problems/diagnose", icon: LifeBuoy, label: "Aquarium SOS", desc: "Triage urgent fish, water and equipment problems" },
              { href: "/tools", icon: Wrench, label: "Tools", desc: "Calculators, planners & compatibility checker" },
              { href: "/tools/filter-finder", icon: Filter, label: "Filter Finder", desc: "Match a filter, flow rate and media plan to your tank" },
              { href: "/tools/algae-identifier", icon: Microscope, label: "Algae Identifier", desc: "Name the algae and get the first steps" },
              { href: "/finder", icon: Fish, label: "Stocking Finder", desc: "Rank fish, plants and corals for your tank" },
              { href: "/inspiration", icon: Palette, label: "Inspiration", desc: "Aquascaping galleries with species links" },
              { href: "/learn", icon: GraduationCap, label: "Learning Paths", desc: "Structured step-by-step guides" },
              { href: "/wiki", icon: BookOpen, label: "Wiki", desc: "Unified search across all database entries" },
              { href: "/start-here", icon: Flag, label: "Start Here", desc: "The beginner path from empty tank to stable ecosystem" },
            ].map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="group p-6 rounded-2xl bg-white dark:bg-slate-800 border border-gray-100 dark:border-slate-700 card-hover"
              >
                <div className="w-10 h-10 rounded-xl bg-aqua-50 dark:bg-aqua-950/50 flex items-center justify-center mb-3 group-hover:scale-110 transition-transform">
                  <item.icon className="w-5 h-5 text-aqua-600 dark:text-aqua-400" />
                </div>
                <h3 className="font-semibold text-gray-900 dark:text-slate-100 group-hover:text-aqua-600 dark:group-hover:text-aqua-400 transition-colors mb-1">
                  {item.label}
                </h3>
                <p className="text-sm text-gray-500 dark:text-slate-400">{item.desc}</p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Finder CTA */}
      <section className="py-16 lg:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="relative overflow-hidden rounded-3xl gradient-bg px-6 py-12 sm:px-12 text-center">
            <div className="absolute inset-0 opacity-10 pointer-events-none">
              <div className="absolute -top-20 -left-20 w-64 h-64 rounded-full bg-white blur-3xl" />
              <div className="absolute -bottom-20 -right-20 w-64 h-64 rounded-full bg-white blur-3xl" />
            </div>
            <div className="relative">
              <h2 className="text-2xl sm:text-3xl font-bold text-white mb-3">
                Not sure what to stock?
              </h2>
              <p className="text-white/80 max-w-xl mx-auto mb-8 leading-relaxed">
                Answer four quick questions and get a ranked shortlist of fish, plants and corals
                matched to your tank size, experience and lighting.
              </p>
              <Link
                href="/finder"
                className="inline-flex items-center gap-2 px-6 py-3 bg-white text-aqua-700 font-semibold rounded-xl hover:bg-aqua-50 transition-all shadow-lg"
              >
                Open Stocking Finder
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Video builds */}
      <section className="py-16 lg:py-20 bg-gray-50/50 dark:bg-slate-800/30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mb-8 flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-slate-100">Watch the actual builds</h2>
              <p className="mt-1 text-gray-500 dark:text-slate-400">
                Real tanks from the AquaMind channel, linked to the tools and care data used.
              </p>
            </div>
            <Link href="/videos" className="text-sm font-medium text-aqua-700 dark:text-aqua-300 hover:underline">
              All videos →
            </Link>
          </div>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {featuredVideos.map((video) => (
              <Link
                key={video.id}
                href={`https://www.youtube.com/watch?v=${video.id}`}
                target="_blank"
                rel="noopener noreferrer"
                className="group overflow-hidden rounded-2xl border border-gray-200 bg-white dark:border-slate-700 dark:bg-slate-800"
              >
                <span className="relative block aspect-video overflow-hidden bg-slate-900">
                  <Image
                    src={videoThumbnail(video.id)}
                    alt=""
                    fill
                    sizes="(max-width: 768px) 100vw, 33vw"
                    className="object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                  <span className="absolute inset-0 flex items-center justify-center bg-black/20">
                    <span className="flex h-11 w-11 items-center justify-center rounded-full bg-white/90 text-aqua-700 shadow-lg">
                      <Play className="ml-0.5 h-5 w-5 fill-current" />
                    </span>
                  </span>
                </span>
                <span className="block p-4">
                  <span className="text-[11px] font-semibold uppercase tracking-wide text-aqua-700 dark:text-aqua-300">
                    {video.category}
                  </span>
                  <span className="mt-1 block text-sm font-bold leading-snug text-gray-900 dark:text-slate-100">
                    {video.title}
                  </span>
                  <span className="mt-2 inline-flex items-center gap-1 text-xs font-medium text-aqua-700 dark:text-aqua-300">
                    Watch on YouTube <ArrowUpRight className="h-3 w-3" />
                  </span>
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Latest Posts */}
      <section className="py-16 lg:py-20 bg-white dark:bg-slate-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between mb-10">
              <div>
                <h2 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-slate-100">
                  {strings.home.latestPosts}
                </h2>
                <p className="text-gray-500 dark:text-slate-400 mt-1">{strings.home.latestDesc}</p>
              </div>
              <Link
                href="/posts"
                className="hidden sm:inline-flex items-center gap-1 text-sm font-medium text-aqua-700 dark:text-aqua-300 hover:text-aqua-800 dark:hover:text-aqua-200 transition-colors"
              >
                {strings.home.viewAll} <ArrowRight className="w-3 h-3" />
              </Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {latestPosts.map((post: any) => (
              <PostCard key={post._id} post={post} />
            ))}
          </div>
          <div className="mt-10 text-center">
            <Link
              href="/posts"
              className="inline-flex items-center gap-2 px-6 py-3 gradient-bg text-white font-medium rounded-xl hover:opacity-90 transition-all shadow-lg shadow-aqua-500/25"
            >
              {strings.home.viewAll}
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* Newsletter */}
      <section className="py-16 lg:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-xl mx-auto">
            <NewsletterSection />
          </div>
        </div>
      </section>
    </div>
  )
}
