# SEO and crawl report

Environment: local production build, `next start -p 3001`, 2026-11-29.  
Evidence: `evidence/local-smoke.txt`.

## Result

`node scripts/audit/local-smoke.mjs` passed after the final build (see `evidence/local-smoke.txt`).

| Check | Result |
| --- | --- |
| Representative routes return 200 | 17/17 |
| Every checked route has an H1 | 17/17 |
| Every checked canonical starts with `https://www.aquamind.life` | 17/17 |
| No `Loading finder/species/wiki` placeholder in HTML | 17/17 |
| `X-Content-Type-Options: nosniff` present | 17/17 |
| Home has `og:image` and `twitter:card` | pass |
| Home has no `meta keywords` | pass |
| Home H1 is not concatenated with the tagline | pass |
| `/tools/setup-planner` redirects once to `/setup-planner` | 308 |
| Unknown route returns 404 | pass |
| Sitemap returns 200 and 599 unique URLs | pass |
| Sitemap URLs all use the www host | pass |
| Sitemap excludes the redirect source | pass |
| Robots points at the www sitemap and disallows `/studio` | pass |

## Canonical host

`lib/site.ts` is the single source of the public origin. `app/layout.tsx`, `app/sitemap.ts`, `app/robots.ts`, `app/feed.xml`, `app/llms.txt` and `lib/listing-seo.ts` consume it. A source test fails if a non-www `https://aquamind.life` literal reappears in `app/` or `lib/`.

## Metadata

- Root template: `%s | AquaMind Blog`, brand once.
- Detail fallback title: `{Name} — {profile label}` without the brand, so the template adds it once.
- Detail Twitter and Open Graph values derive from the same variables and image.
- Default 1200×630 social image added at `app/opengraph-image.tsx`.
- No sitewide `meta keywords`.

## Rendering

- `/wiki`, `/finder` and the utility pages await their Sanity data server-side.
- The Finder now server-renders the questions it asks, how results are ranked, and the compatibility follow-up link.
- `/posts` keeps the Load More button but adds real `/posts?page=n` anchors for crawlers and JS-off users.
- Paginated/filtered `/posts` URLs are `noindex, follow` to avoid cumulative duplicate indexing; the canonical remains `/posts`.
- `htmlLimitedBots: /.*/` disables Next.js streaming metadata for every user agent, so title/description/canonical are emitted inside `<head>` on dynamic routes. Verified for `/posts` and `/species`; before the change their `<title>` appeared after `</head>`.

## Sitemap and robots

- 599 unique URLs in the local build.
- Published records only; Wave 1 redirect sources filtered.
- `lastModified` uses record `_updatedAt` where available.
- No preview/staging host or draft URL observed.

## Preview crawl

Preview deployment `8148071356` was accessed with the Vercel automation bypass
(`x-vercel-protection-bypass`, secret kept in `.env.local` only).

- 17 representative routes returned `200` without an SSO redirect.
- Titles and canonicals match the local build; `/finder` is `Aquarium Stocking Finder`.
- Sitemap: 607 unique URLs, all on `https://www.aquamind.life`.
- `robots.txt` reachable.
- No protection setting was changed; the preview was not made public.

Evidence: `evidence/preview-access.txt`, `evidence/preview-qa.md`.

## Not verified

- Google Search Console / Bing index coverage, because no GSC/Bing credentials or export are available in this environment.
- Actual Vercel Preview crawl, because Preview is SSO-blocked.
- Rich Results Test / schema validator on live URLs; JSON-LD is present and unit-tested but not validated against the live rich-results endpoint.

## Risks

1. The post slug `Slug neocaridina-shrimp-reproduction-cycle` is invalid and needs a 301 when corrected.
2. Duplicate records still compete for the same queries until the approved merge runs.
3. The sitemap is a single file; splitting by collection is optional at the current 599-URL scale.
