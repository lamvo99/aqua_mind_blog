# QA matrix

## Automated results (final local run)

| Gate | Command | Result |
| --- | --- | --- |
| Full test suite | `npx vitest run --pool=threads --maxWorkers=2` | **877 passed / 877** (72 files) |
| Baseline comparison | 794 tests, 789 pass / 5 stale failures | All 5 fixed; +83 new tests |
| Typecheck | `npx tsc --noEmit` | exit 0 |
| Lint | `npx eslint` | exit 0 |
| Production build | `npm run build` | exit 0 |
| Content audit | `node --experimental-strip-types scripts/audit/content-quality.mjs` | 531 records, 3 blockers, 55 review (report only) |
| Duplicate dry-run | `node scripts/audit/duplicate-plan.mjs` | 11 planned + 2 retained varieties, 0 executed |
| Remediation dry-run | `node --experimental-strip-types scripts/audit/remediate-data.mjs` | 18 patches, 11 merges, 13 redirects, 0 warnings |
| Local smoke | `node scripts/audit/local-smoke.mjs` | pass, 606 sitemap URLs |
| Local sitemap crawl | `node scripts/audit/crawl-sitemap.mjs` (606 URLs) | **606/606 passed** |
| Preview sitemap crawl | same against deployment `8156715589`, bypass header | **606/606 passed** |

Evidence: `evidence/vitest-full.txt`, `evidence/build.txt`, `evidence/local-smoke.txt`, `evidence/sitemap-crawl.*`, `evidence/content-quality.*`, `evidence/duplicate-merge-plan.*`, `evidence/data-remediation-manifest.json`.

The Vitest default `forks` pool repeatedly hit environment worker-start timeouts while a browser and local server were open. The final stable command uses the `threads` pool with two workers and passes every test; no assertion failed.

## New and corrected tests

| Test ID | File | Covers |
| --- | --- | --- |
| MA-P0-01..14 | `tests/master-audit-p0.test.ts` | canonical host, metadata, no keywords, OG image, headers, no Loading placeholders, H1, reading time, icons, consent, newsletter, draft wording |
| MA-P0-15 | `tests/master-audit-p0.test.ts` | legacy diagnostic 301 consolidation |
| MA-P0-16 | `tests/master-audit-p0.test.ts` | no one-inch-per-gallon capacity claim |
| MA-DC-01 | `tests/difficulty-context.test.tsx` | unreviewed context hidden |
| MA-DL-01..02 | `tests/display-labels.test.ts` | human labels and rank sort |
| MA-CQ-01..20 | `tests/content-quality.test.ts` | CJK, mojibake, prose, scientific names, slugs, taxonomy, ordering, false positives |
| MA-RL-01..05 | `tests/rate-limit.test.ts` | limit, window reset, key isolation, sanitisation |
| MA-U-01 | `tests/units.test.ts` | °C ↔ °F and length/volume |
| MA-F-01 | `tests/footer-component.test.tsx` | footer links to single newsletter form |
| MA-SS-01 | `tests/calculators.test.ts` | stocking screening: no capacity, unknowns, footprint, group, filtration |
| MA-DX-01 | `tests/local-save-disclosure.test.tsx` | browser-only save disclosure |
| MA-PWA-01 | `tests/offline-notice.test.tsx` | offline stale-guidance warning |
| MA-MIG-01..09 | `tests/remediation.test.ts` | taxonomy map, text fixes, reference rewrite, diffs, redirects, merge plan |
| STALE-01..05 | search/compare/compatibility/phase9/spec10n | corrected stale tests |

## Preview QA

| Check | Result |
| --- | --- |
| Preview deployment | `8156715589` |
| Preview URL | `https://aqua-mind-blog-py489vqqm-xing-zhuang-s-projects.vercel.app` |
| Access without SSO | pass (automation bypass; secret kept in ignored `.env.local`) |
| 17-route access smoke | pass |
| Sitemap | 606 unique www URLs |
| Full sitemap crawl | 606/606 status 200, canonical/title/description present, no accidental noindex |
| Browser console errors | 0 on home/posts/wiki/finder/compatibility/water/stocking |
| Lighthouse desktop | 100 accessibility / 100 best practices / 100 SEO on all 7 checked routes |
| Horizontal overflow | none at 320/390/768/1440 on 7 routes |
| Screenshots | `evidence/screenshots/` desktop + 320/390 |
| Finder interaction | step 1 → 2, no console errors |
| Stocking interaction | 100 L, 6 fish, 4 cm → 24 cm total, 0 review/0 unknown; no console errors |

## Data execution gate

**Blocked by credentials, not by code.**

- `POST /data/mutate/production` with an empty transaction → HTTP 401.
- `GET /data/export/production` → HTTP 401.
- No mutation was attempted or performed.
- The exact 18-patch/11-merge/13-redirect manifest is ready in `evidence/data-remediation-manifest.json`.

## Release-gate status

| Gate | Status |
| --- | --- |
| No unresolved P0/P1 without exception | Code/UI P0/P1 fixed; live-data P0 blocked by invalid token |
| No new test failures | Pass |
| Typecheck/lint/build/SEO checks | Pass |
| No secrets/vulnerabilities requiring action | Pass for this diff; token not printed/committed |
| No unreviewed destructive migration | Pass — none executed; manifest is dry-run |
| Canonical/redirect/sitemap/metadata on Preview | Pass |
| Browser QA on actual Vercel Preview | Pass |
| Mobile overflow/accessibility/performance | Pass for measured widths and Lighthouse |
| Production smoke + rollback identified | Rollback identified; production unchanged |
| No required paid service/credential implicit | Sanity write token is explicitly required |

**Conclusion: code/UI release candidate is green and Preview-verified. Production release is blocked only by the invalid Sanity write/export credential needed to execute the approved data remediation.**
