import Link from "next/link"
import { Droplets, Home, Search } from "lucide-react"
import ContentRequestForm from "@/app/components/ContentRequestForm"
import strings from "@/lib/i18n/strings"

const suggestions = [
  { href: "/species", label: "Fish species" },
  { href: "/plants", label: "Aquatic plants" },
  { href: "/problems", label: "Problem solver" },
  { href: "/tools/filter-finder", label: "Filter Finder" },
  { href: "/tools/algae-identifier", label: "Algae Identifier" },
  { href: "/posts", label: "All articles" },
]

export default function NotFound() {
  return (
    <div className="min-h-[80vh] flex items-center justify-center bg-gray-50/50 dark:bg-slate-900">
      <div className="text-center max-w-lg mx-auto px-4">
        <div className="w-20 h-20 rounded-2xl gradient-bg flex items-center justify-center mx-auto mb-6">
          <Droplets className="w-10 h-10 text-white" />
        </div>
        <h1 className="text-6xl font-bold text-gray-900 dark:text-slate-100 mb-2">404</h1>
        <p className="text-lg text-gray-500 dark:text-slate-400 mb-2">{strings.notFound.title}</p>
        <p className="text-sm text-gray-500 dark:text-slate-500 mb-8">{strings.notFound.hint}</p>
        <div className="flex flex-wrap items-center justify-center gap-3">
          <Link
            href="/"
            className="inline-flex items-center gap-2 px-6 py-3 gradient-bg text-white font-semibold rounded-xl hover:opacity-90 transition-all shadow-lg shadow-aqua-500/25"
          >
            <Home className="w-4 h-4" />
            {strings.notFound.backHome}
          </Link>
          <Link
            href="/search"
            className="inline-flex items-center gap-2 px-6 py-3 bg-white dark:bg-slate-800 text-gray-700 dark:text-slate-200 font-medium rounded-xl border border-gray-200 dark:border-slate-700 hover:border-aqua-300 dark:hover:border-aqua-700 transition-all"
          >
            <Search className="w-4 h-4" />
            Search AquaMind
          </Link>
        </div>
        <div className="mt-8">
          <p className="text-xs font-semibold uppercase tracking-wide text-gray-400 dark:text-slate-500 mb-3">
            Popular starting points
          </p>
          <div className="flex flex-wrap justify-center gap-2">
            {suggestions.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="rounded-lg border border-gray-200 bg-white px-3 py-1.5 text-sm text-gray-700 hover:border-aqua-300 hover:text-aqua-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:border-aqua-800 dark:hover:text-aqua-300"
              >
                {item.label}
              </Link>
            ))}
          </div>
        </div>
        <div className="mt-8 text-left">
          <ContentRequestForm page="404" />
        </div>
      </div>
    </div>
  )
}
