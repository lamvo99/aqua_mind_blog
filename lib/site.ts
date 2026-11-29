/**
 * Single source of truth for the public canonical origin.
 *
 * Every canonical link, sitemap entry, feed URL, JSON-LD `url` and generated
 * share URL must derive from this value so the www host cannot drift between
 * route types. The production host is verified as https://www.aquamind.life.
 */
export const SITE_URL = "https://www.aquamind.life"

export const SITE_HOST = new URL(SITE_URL).host

/** Build an absolute canonical URL for a site-relative path. */
export function absoluteUrl(path = "/"): string {
  if (!path || path === "/") return SITE_URL
  return `${SITE_URL}${path.startsWith("/") ? path : `/${path}`}`
}
