# Release report

## Status

**Release candidate prepared and Preview-verified; production NOT deployed.**

The local production build, full test suite, typecheck, lint, local smoke, Preview access, Preview browser QA, Lighthouse and mobile-overflow checks are green. Production remains on `8a33201` because the live-data P0s below are still not approved for a Sanity write.

## Branch and commit

| Item | Value |
| --- | --- |
| Branch | `feat/master-audit-remediation-2026-11-29` |
| Worktree | `tmp/master-audit-2026-11-29` |
| Base | `8a33201` (`origin/main`) |
| Release-candidate code commit | `89a0ac4` (`fix(ui): stack newsletter form on narrow screens`) |
| Supporting commits | `f4d0f1c`, `fbbcedc`, `fb22f08` |
| Preview deployment | `8148071356` — `https://aqua-mind-blog-dci7mh9sm-xing-zhuang-s-projects.vercel.app` |
| Production commit (unchanged) | `8a33201` |
| Production deployment (unchanged) | `8140717742` |

## What changed

### Technical SEO / rendering

- One canonical origin (`lib/site.ts`) consumed by layout, sitemap, robots, feed, llms.txt and listing helpers.
- Removed sitewide `meta keywords`.
- Added a generated 1200×630 default OG image.
- Detail metadata now shares title/description/image between Open Graph and Twitter.
- Removed `Loading…` fallbacks; wiki uses a stable skeleton Suspense boundary; finder uses a server-rendered fallback so its H1 shell prerenders.
- Finder now server-renders its criteria and ranking copy.
- Added crawlable `/posts?page=n` anchors next to Load More.
- Added security headers (nosniff, Referrer-Policy, Permissions-Policy, HSTS).

### UI/UX

- Home H1 separated from tagline; “every day” claim removed.
- Footer newsletter form replaced by a CTA to the single `#newsletter` form.
- Database menu gains an “All database” link.
- Entity-specific card fallback icons.
- Human labels for water type, coral type, difficulty, aquarium style and category.
- Difficulty filter sorted by rank.
- Difficulty context hidden until reviewed; internal draft/stored wording removed.
- Reading time computed from body text, omitted when unknown.
- Cookie banner no longer offers advertising consent.
- Compatibility checker gains Metric/Imperial units.

### Security / data

- Comment endpoint sanitises control characters and rate-limits by IP + post.
- Read-only content scanner, duplicate planner and local smoke script added.
- No Sanity document was changed.

## Verification

| Gate | Result |
| --- | --- |
| `npx vitest run` | 857/857 passed |
| `npx tsc --noEmit` | exit 0 |
| `npx eslint` | exit 0 |
| `npm run build` | exit 0 |
| `node scripts/audit/local-smoke.mjs` | pass (17 routes, sitemap, robots, redirect, 404, headers) |
| Preview access (`preview-access.mjs`) | pass — 17 routes, sitemap 607 URLs, no SSO |
| Preview browser QA | pass — no console errors, no overflow at 320/390/768/1440 on key routes |
| Lighthouse (desktop, local) | 100/100/100 on home, posts, wiki, finder and compatibility |
| Lighthouse (desktop, Preview) | 100/100/100 on home and finder |
| `npm run audit:content` | report only: 3 blockers, 80 review |
| `npm run audit:duplicates` | dry-run: 12 planned, 0 executed |

## Release blockers

1. **Live data P0s remain** — two CJK excerpts and one malformed post slug are confirmed. Duplicate merges and taxonomy corrections are planned but not executed. These need editorial approval and a dataset export.
2. **Field performance / real-device accessibility** — Preview Lighthouse is green, but PSI/CrUX field data, screen-reader spot checks and real-device INP are still not measured.
3. **No production deploy approval for this branch** — the task allows production only after every gate, including the data P0s, is green.

## Rollback

- Application rollback: revert the release-candidate commit; production is already on `8a33201`, so no production rollback is required for this pass.
- Data rollback: not applicable; no data mutation was performed.
- If a later approved data write is executed, keep the pre-write `sanity dataset export` archive and a redirect manifest for rollback.

## Required next actions

1. Approve and schedule the live data write: CJK fixes, post slug + 301, then duplicate merges in a single backed-up window.
2. Run the screen-reader and real-device spot checks; optionally add PSI field data.
3. If the data write and remaining checks pass, deploy this branch with the established Vercel process and run the production smoke checklist.
