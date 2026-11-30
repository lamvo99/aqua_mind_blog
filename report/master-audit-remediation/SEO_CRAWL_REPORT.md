# SEO and crawl report

Environment: local production build and Vercel Preview, 2026-11-30.

## Result

| Check | Result |
| --- | --- |
| Local smoke (`local-smoke.mjs`) | pass |
| Preview access (`preview-access.mjs`) | pass, 17 routes, no SSO |
| Local full sitemap crawl | **606/606 passed** |
| Preview full sitemap crawl | **606/606 passed** |
| Sitemap URL count | 606 unique URLs |
| Canonical host | `https://www.aquamind.life` on every crawled URL |
| Title + description on every sitemap URL | pass |
| Accidental noindex in sitemap | none |
| `/tools/setup-planner` redirect | 308 → `/setup-planner` |
| `/tools/diagnostic` redirect | 308 → `/problems/diagnose` |
| Unknown route | 404 |
| Robots | www sitemap, disallows `/studio` |

Evidence: `evidence/local-smoke.txt`, `evidence/preview-access.txt`, `evidence/sitemap-crawl.json`, `evidence/sitemap-crawl.md`.

## Sitemap count reconciliation

The count has changed across builds and data snapshots:

- **599** — earlier local build before the final tool-route and document-set changes.
- **607** — earlier Preview build with an extra published document set and `/tools/diagnostic` still present.
- **606** — current local and Preview build after removing `/tools/diagnostic` from the sitemap.

The count is generated from published documents plus static routes; it is not hard-coded. The current authoritative number for this release candidate is **606**, verified by a full crawl of both local and Preview.

## Canonical host and metadata

- `lib/site.ts` is the single public-origin constant; layout, sitemap, robots, feed, llms.txt and listing helpers consume it.
- Root title template adds the brand once; detail fallbacks do not duplicate it.
- Default 1200×630 OG image at `app/opengraph-image.tsx`; detail pages use their record image when present.
- `htmlLimitedBots: /.*/` forces blocking metadata into `<head>` for every user agent; verified on `/posts` and `/species`.
- No sitewide `meta keywords`.

## Rendering and pagination

- `/wiki`, `/finder`, compatibility, water interpreter and stocking review render meaningful server HTML.
- `/posts` exposes crawlable `/posts?page=n` anchors and keeps Load More as progressive enhancement.
- Filtered/paginated posts stay `noindex, follow` with a canonical to `/posts`.

## Redirects

- `/tools/setup-planner` → `/setup-planner`
- `/tools/diagnostic` → `/problems/diagnose`
- Existing Wave 1 and legacy redirects remain single-hop and are excluded from the sitemap.

The 13 data-remediation redirects are prepared in `evidence/redirects-needed.json` but are **not active** because the corresponding Sanity slug/duplicate changes have not executed.

## Structured data

- Organization/WebSite, BlogPosting, BreadcrumbList, ItemList, WebApplication and ImageObject remain in place and unit-tested.
- No Product/Offer schema is emitted for records without real current price/offer data.

## Not verified

- Google Search Console / Bing index coverage; no credentials or export in this environment.
- Rich Results Test against live URLs.
- Field CrUX/PSI data.

## Residual risks

1. The three live data blockers and 11 duplicate pairs still affect content until the approved migration runs.
2. The 13 prepared redirects must go live at the same time as the slug/duplicate migration, never before.
3. The 31 redundant slug prefixes remain a separate redirect-heavy SEO migration.
