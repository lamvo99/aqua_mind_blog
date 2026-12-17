export interface DatabaseSource {
  title?: string
  publisher?: string
  url?: string
  accessedAt?: string
  supports?: string
}

/**
 * Database sources list. Renders only when the record carries sources, so empty
 * records do not get a placeholder block.
 */
export default function SourcesBlock({ sources, className = "" }: { sources?: DatabaseSource[] | null; className?: string }) {
  const items = (sources || []).filter((s) => s && s.url)
  if (items.length === 0) return null
  return (
    <section className={`mt-8 rounded-xl border border-gray-200 bg-gray-50/60 p-4 dark:border-slate-700 dark:bg-slate-800/40 ${className}`} aria-labelledby="record-sources">
      <h2 id="record-sources" className="text-sm font-bold text-gray-900 dark:text-slate-100 mb-2">
        Sources
      </h2>
      <ol className="list-decimal pl-5 space-y-1.5 text-xs leading-relaxed text-gray-600 dark:text-slate-300">
        {items.map((s, i) => (
          <li key={`${s.url}-${i}`}>
            <a href={s.url} target="_blank" rel="noopener noreferrer" className="font-medium text-aqua-700 underline decoration-aqua-300 underline-offset-2 dark:text-aqua-300">
              {s.title || s.url}
            </a>
            {s.publisher ? <span> — {s.publisher}</span> : null}
            {s.supports ? <span className="text-gray-500 dark:text-slate-400"> ({s.supports})</span> : null}
            {s.accessedAt ? <span className="text-gray-400 dark:text-slate-500"> · accessed {s.accessedAt}</span> : null}
          </li>
        ))}
      </ol>
    </section>
  )
}
