# Content, SEO & growth audit — 2026-12-03

## 1. Baseline

| Item | Value |
| --- | --- |
| Stack | Next.js 15.5.22 (App Router), React 19, Sanity, Tailwind |
| Production | `https://www.aquamind.life`, commit `9b4e7b7` at audit start |
| Sitemap | 597 URLs before this pass; 598 after the author archive |
| Published articles | 48 |
| Tools | 15 (SOS, compatibility, water, cost, stocking, reef, etc.) |
| Public content model | Sanity (no local Markdown article store) |
| GSC / Analytics exports | Not present in the repository or environment |
| Analytics provider | Provider-neutral no-op interface only; no GA/GTM/Ads script |

## 2. Technical SEO audit

Verified with `npm run seo:check` and `scripts/seo/production-smoke.mjs --base http://localhost:3001`:

- 44/44 SEO regression tests passed.
- Production-smoke checked the live/local sitemap, canonical tags, exactly one canonical per page, robots meta, approved redirects, true 404, and a bounded internal-link sample: **all passed**, no broken links.
- Canonical host is consistently `https://www.aquamind.life`; no non-www canonical.
- Title/description/canonical/OG/Twitter are present on articles and database detail pages.
- `robots.txt` allows the site, disallows `/studio`, points at the canonical sitemap.
- Sitemap contains published documents only, uses `_updatedAt` where available, excludes redirect sources.
- Article pages use BlogPosting, BreadcrumbList, author, datePublished/dateModified and publisher data.
- Middleware handles the legacy malformed post URL with a single 301.
- `/search` is intentionally `noindex`; filtered/paginated listings stay `noindex, follow` with canonical to the clean listing.
- No sitewide `meta keywords`.
- No Google Search Console verification tag or Analytics provider is configured in the repo. That limits measurement, not crawlability.

## 3. On-page and content audit

Read-only Sanity audit of all 48 published posts (`article-audit.json`):

| Check | Result |
| --- | --- |
| Posts under 600 words | 0 |
| Posts with no H2 | 0 |
| Posts with no internal links | 0 |
| Posts missing SEO title | 0 |
| Posts missing SEO description | 0 |
| Posts missing author | 1 (`black-beard-algae-bba-causes-and-how-to-get-rid-of-it`) |
| Shortest articles | ~1,490–1,550 words |
| Longest articles | ~3,700 words |

The content set is not thin. The weaker posts have only 2–3 explicit in-body links and rely on the template’s related/tool blocks. The main growth opportunities were discovery, author/E-E-A-T, social previews and structured listing data—not rewriting 48 long articles.

## 4. UI/UX audit

Strengths already present:

- Responsive header/dropdown, skip link, dark mode, reading progress, TOC, share/save, compare tray.
- Accessible filters and native inputs in the tool suite.
- Article bylines, related reading, next-step tools, database recommendations.
- Lighthouse 100/100/100 on the previously checked routes.

Weak points addressed in this pass:

1. Homepage “Discover” grid had 7 cards in a 3-column layout, leaving an awkward final row and no direct SOS/stocking entry.
2. The global search modal opened to an empty box with no popular searches or high-intent destinations.
3. Author bylines were plain text; there was no crawlable author archive for E-E-A-T or internal linking.
4. Article social cards fell back to the generic site image when a post had no image; the new article OG route needed the metadata empty-array suppression fixed.
5. `/posts` had no ItemList structured data.
6. Article publisher/Organization schema still referenced the old `/logo.png` instead of the current `/logo-3d.png`.

## 5. Implemented changes

- Home: added **Aquarium SOS** and **Stocking Finder** cards; renamed the CTA to “Open Stocking Finder”.
- Search: added popular searches and quick links (`Browse fish`, `Diagnose a problem`, `Calculators & tools`); renamed the dialog to “Search AquaMind”.
- Authors: new `/authors/[slug]` archive with bio, avatar, ProfilePage/Person schema, article grid and canonical; article bylines link to it; sitemap includes authors with published posts.
- Article OG: new `app/posts/[slug]/opengraph-image.tsx`; metadata no longer suppresses the file-based OG image with `images: []`; added `modifiedTime` and `siteName`.
- `/posts`: CollectionPage/ItemList JSON-LD for the clean first page only.
- Schema: Person author URL and current brand logo.
- Test environment: replaced jsdom with happy-dom because jsdom 29 worker startup exceeded Vitest’s hard 60/90s startup timeout on this Windows host; all component tests now run reliably.

## 6. Traffic / index measurement gap

No GSC export, GA4 export, Bing export or CrUX file exists in the workspace. Therefore this audit cannot report real impressions, CTR, index coverage or traffic declines. The site is technically crawlable and internally linked; the next measurement step is to connect GSC/GA4 (with consent) and review:

- High-impression / low-CTR queries and their titles/descriptions.
- Pages “Discovered – currently not indexed” and “Crawled – currently not indexed”.
- Queries where a database record exists but no article/landing page serves the intent.
- Tool and no-result search queries to prioritise content/data coverage.

Without that data, inventing query-level opportunities would be misleading.

## 7. Verification

| Gate | Result |
| --- | --- |
| Full test suite | 888/888 passed (74 files) |
| Typecheck | pass |
| Lint | pass |
| Build | pass |
| SEO regression | 44/44 pass |
| Production smoke (local) | all pass, sitemap 598 URLs, no broken links |
| Author page | 200, H1 “Xing Zhuang”, canonical, ProfilePage, 48 article links |
| Article OG route | 200, image/png, 1200×630 |
| Sitemap | contains `/authors/xing-zhuang`; 598 URLs |

## 8. Residual / next

- One article has no author in Sanity; fix editorially.
- A few posts have only 2–3 in-body links; add 1–2 genuinely relevant links each where the content supports it.
- Connect GSC/GA4 for measurement; no analytics vendor change was made in this pass.
- Real-device screen-reader/PSO field data remains an operational QA item.
