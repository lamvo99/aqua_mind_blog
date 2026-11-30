# SEO and crawl report

Environment: local production build, Vercel Preview and production, 2026-11-30.

## Final result

| Check | Result |
| --- | --- |
| Local smoke | pass |
| Preview access | pass without SSO |
| Production access | pass |
| Local sitemap crawl | **597/597** |
| Preview sitemap crawl | **597/597** |
| Production sitemap crawl | **597/597** |
| Sitemap URL count | 597 unique www URLs |
| Canonical host | `https://www.aquamind.life` on every URL |
| Title + description on every sitemap URL | pass |
| Accidental noindex in sitemap | none |
| `/tools/setup-planner` | 308 → `/setup-planner` |
| `/tools/diagnostic` | 308 → `/problems/diagnose` |
| Remediation redirects | 38 static + 1 middleware + 1 Wave 1, all single-hop |
| Unknown route | 404 |
| Robots | www sitemap, disallows `/studio` |

Evidence: `evidence/local-smoke.txt`, `evidence/preview-access.txt`, `evidence/production-access.txt`, `evidence/sitemap-crawl.*`, `evidence/production-crawl.txt`, `evidence/redirect-verification.json`.

## Sitemap count reconciliation

- **599** — earlier local build before tool-route/document changes.
- **607** — earlier Preview build before diagnostic removal and data merges.
- **597** — final count after merging 11 duplicate records and removing `/tools/diagnostic`; verified on local, Preview and production.

The count comes from published documents plus static routes, not a hard-coded value.

## Data-driven URL changes

- 26 slugs lost redundant `coral-`, `plant-`, `equip-` or `problem-` prefixes.
- 11 duplicate slugs were merged; one canonical slug per pair remains.
- The malformed post slug is now `neocaridina-shrimp-reproduction-cycle`.
- `co-cylinder` is now `co2-cylinder`.
- Old URLs return a single 301 to the new canonical URL; new URLs are in the sitemap and return 200.

## Canonical and metadata

- `lib/site.ts` is the single public-origin constant.
- Root title template adds the brand once.
- Default OG image at `app/opengraph-image.tsx`; detail images only when present.
- `htmlLimitedBots: /.*/` forces metadata into `<head>` for every user agent.
- No sitewide `meta keywords`.

## Rendering and pagination

- `/wiki`, `/finder`, compatibility, water interpreter and stocking review render meaningful server HTML.
- `/posts` exposes crawlable `/posts?page=n` anchors; Load More is progressive enhancement.
- Filtered/paginated posts remain `noindex, follow` with canonical `/posts`.

## Redirects

- 38 static remediation redirects in `lib/remediation-redirects.json`.
- 1 middleware redirect for the space-containing legacy post slug.
- 1 Wave 1 redirect for `neocaridina-davidi-cherry`.
- Superseded Wave 1 groups W1-02, W1-07 and W1-11 are marked and cannot activate.
- No chains/loops; every target returns 200 with matching canonical.

## Structured data

Organization/WebSite, BlogPosting, BreadcrumbList, ItemList, WebApplication and ImageObject remain in place and unit-tested. No Product/Offer schema is emitted without real price/offer data.

## Not verified

- GSC/Bing index coverage (no credentials).
- Rich Results Test on live URLs.
- PSI/CrUX field data.
