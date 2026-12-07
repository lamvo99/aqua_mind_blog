/**
 * Single source of truth for the public canonical origin.
 *
 * Every canonical link, sitemap entry, feed URL, JSON-LD `url` and generated
 * share URL must derive from this value so the www host cannot drift between
 * route types. The production host is verified as https://www.aquamind.life.
 */
export const SITE_URL = "https://www.aquamind.life"

export const SITE_HOST = new URL(SITE_URL).host

/**
 * Public brand profiles. Kept in one place so Organization JSON-LD, the footer
 * and the author archive all point at the same accounts. These are the accounts
 * that actually publish AquaMind content — do not add placeholders.
 */
export const SOCIAL_LINKS = {
  facebook: "https://www.facebook.com/aquamind520",
  instagram: "https://www.instagram.com/aqua_mind_520/",
  twitter: "https://x.com/aqua_mind_520",
  youtube: "https://www.youtube.com/channel/UCk9QAmT0dzEr4HWZPuSQG3Q/",
} as const

export const SOCIAL_LINK_LIST = Object.values(SOCIAL_LINKS)

/** Build an absolute canonical URL for a site-relative path. */
export function absoluteUrl(path = "/"): string {
  if (!path || path === "/") return SITE_URL
  return `${SITE_URL}${path.startsWith("/") ? path : `/${path}`}`
}
