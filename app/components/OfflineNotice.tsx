"use client"

import { useEffect, useState } from "react"
import { WifiOff } from "lucide-react"

/**
 * Shown only when the browser reports that it is offline. Cached tool pages
 * remain usable, but the reader must know the guidance may be stale.
 */
export default function OfflineNotice() {
  const [offline, setOffline] = useState(false)

  useEffect(() => {
    const update = () => setOffline(!navigator.onLine)
    update()
    window.addEventListener("online", update)
    window.addEventListener("offline", update)
    return () => {
      window.removeEventListener("online", update)
      window.removeEventListener("offline", update)
    }
  }, [])

  if (!offline) return null

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed inset-x-3 bottom-3 z-[75] mx-auto flex max-w-xl items-start gap-2 rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-950 shadow-lg dark:border-amber-800 dark:bg-amber-950 dark:text-amber-100"
    >
      <WifiOff className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
      <span>
        You are offline. Cached pages and calculator data may be stale — reconnect before acting on urgent
        water-quality, medication or safety guidance.
      </span>
    </div>
  )
}
