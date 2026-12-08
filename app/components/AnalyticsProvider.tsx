"use client"

import { useEffect } from "react"
import { track as vercelTrack } from "@vercel/analytics"

/**
 * Attaches a privacy-friendly provider to the existing provider-neutral
 * `window.__AQUAMIND_ANALYTICS__` interface. Vercel Analytics is cookieless and
 * does not receive query text or user identifiers; only bounded event props.
 */
export default function AnalyticsProvider() {
  useEffect(() => {
    window.__AQUAMIND_ANALYTICS__ = {
      track: (event, props) =>
        vercelTrack(event, props as unknown as Record<string, string | number | boolean | null | undefined>),
    }
    return () => {
      delete window.__AQUAMIND_ANALYTICS__
    }
  }, [])

  return null
}
