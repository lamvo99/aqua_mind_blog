import { formatDate } from "@/lib/utils"

/**
 * Visible freshness signal for database pages. Google needs a human-readable
 * date that matches the Article `dateModified` value; this keeps both in sync.
 */
export default function LastUpdated({ date }: { date?: string | null }) {
  if (!date) return null
  const parsed = new Date(date)
  if (Number.isNaN(parsed.getTime())) return null

  return (
    <p className="mt-2 text-xs text-gray-500 dark:text-slate-400">
      Last updated {formatDate(date)} · Reviewed against current aquarium guidance
    </p>
  )
}
