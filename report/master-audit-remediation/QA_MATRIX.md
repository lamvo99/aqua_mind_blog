# QA matrix

## Automated results (final local run)

| Gate | Command | Result |
| --- | --- | --- |
| Full test suite | `npx vitest run --maxWorkers=2` | **857 passed / 857** (69 files) |
| Baseline comparison | 794 tests, 789 pass / 5 stale failures | All 5 fixed; +63 new tests |

The first default-parallel run after the browser/Preview QA hit three Vitest fork-start timeouts (`spawn`/5s) while the local server and many browser tabs were open. Re-running with `--maxWorkers=2` after closing the QA tabs was fully green; no assertion failed in either run.
| Typecheck | `npx tsc --noEmit` | exit 0 |
| Lint | `npx eslint` | exit 0 |
| Production build | `npm run build` | exit 0 |
| Content audit | `node --experimental-strip-types scripts/audit/content-quality.mjs` | 526 records, 3 blockers, 80 review warnings (report only) |
| Duplicate dry-run | `node scripts/audit/duplicate-plan.mjs` | 12 planned, 0 executed |
| Local smoke | `node scripts/audit/local-smoke.mjs` | see `evidence/local-smoke.txt` |

Evidence: `evidence/vitest-full.txt`, `evidence/build.txt`, `evidence/content-quality.*`, `evidence/duplicate-merge-plan.*`.

## New and corrected tests

| Test ID | File | Covers |
| --- | --- | --- |
| MA-P0-01 | `tests/master-audit-p0.test.ts` | one www canonical origin; no non-www literals |
| MA-P0-02 | `tests/master-audit-p0.test.ts` | no sitewide meta keywords |
| MA-P0-03 | `tests/master-audit-p0.test.ts` | default OG image exists |
| MA-P0-04 | `tests/master-audit-p0.test.ts` | security headers present |
| MA-P0-05 | `tests/master-audit-p0.test.ts` | no Loading fallback on finder/wiki/species/tools |
| MA-P0-06 | `tests/master-audit-p0.test.ts` | home H1 separated from tagline |
| MA-P0-07 | `tests/master-audit-p0.test.ts` | no “every day” cadence claim |
| MA-P0-08 | `tests/master-audit-p0.test.ts` | Finder renamed; “All database” link |
| MA-P0-09 | `tests/master-audit-p0.test.ts` | no mojibake in app/lib |
| MA-P0-10 | `tests/master-audit-p0.test.ts` | reading time real/omitted |
| MA-P0-11 | `tests/master-audit-p0.test.ts` | entity-specific fallback icons |
| MA-P0-12 | `tests/master-audit-p0.test.ts` | advertising consent hidden |
| MA-P0-13 | `tests/master-audit-p0.test.ts` | one newsletter form + footer CTA |
| MA-P0-14 | `tests/master-audit-p0.test.ts` | no draft/stored-record wording |
| MA-DC-01 | `tests/difficulty-context.test.tsx` | unreviewed context hidden; reviewed copy reader-facing |
| MA-DL-01 | `tests/display-labels.test.ts` | water/coral/difficulty/category labels |
| MA-DL-02 | `tests/display-labels.test.ts` | difficulty rank sort; raw values preserved |
| MA-CQ-01..19 | `tests/content-quality.test.ts` | CJK, mojibake, prose, scientific names, slugs, taxonomy, ordering |
| MA-RL-01..05 | `tests/rate-limit.test.ts` | limit, window reset, key isolation, empty key, sanitisation |
| MA-U-01 | `tests/units.test.ts` | °C ↔ °F and existing length/volume conversions |
| MA-F-01 | `tests/footer-component.test.tsx` | footer links to the single newsletter form |
| STALE-01 | `tests/search.test.ts` | current search corpus, ranking, hrefs, drafts |
| STALE-02 | `tests/compare.test.ts` | five compare collections |
| STALE-03 | `tests/compatibility.test.ts` | entry-shape compatible records |
| STALE-04 | `tests/phase9-ux.test.ts` | current nav routes; no hard-coded counts |
| STALE-05 | `tests/spec10n-integration.test.ts` | current compatibility GROQ projection |

## Targeted manual/browser QA

| Check | Status |
| --- | --- |
| Local production server on port 3001 | run for smoke |
| 17 representative routes return 200 with H1/canonical | automated smoke |
| No Loading placeholder in SSR HTML | automated smoke |
| Redirect, 404, robots, sitemap | automated smoke |
| Desktop Lighthouse on home/posts/wiki/finder/compat | pass — 100/100/100 local; Preview home/finder 100/100/100 |
| Preview access with automation bypass | pass — 17 routes, sitemap 607 URLs, no SSO |
| Preview browser QA | pass — key routes, no console errors, no overflow 320/390/768/1440 |
| 320/360/390/768/1024/1440 overflow | pass on 5 key routes at 4 widths + 18 routes at 320 |
| Keyboard-only dropdown/filters/forms | **partially checked** — finder step 1→2, no console errors |
| Screen-reader spot check | **not run** — needs browser/AT |
| PSI/CrUX field data | **not run** — no field-data credential |

## Release-gate status

| Gate | Status |
| --- | --- |
| No unresolved P0/P1 without exception | Partial — code P0/P1 fixed; live-data P0 (CJK) and duplicate merges are blocked on approval |
| No new test failures | Pass |
| Typecheck/lint/build/SEO checks | Pass locally |
| No secrets/vulnerabilities requiring action | Pass for this diff |
| No unreviewed destructive migration | Pass — none executed |
| Canonical/redirect/sitemap/metadata on Preview | Pass — preview access verified with automation bypass |
| Browser QA on actual Vercel Preview | Pass for home/posts/wiki/finder/compat; console clean |
| Mobile overflow/accessibility/performance | Pass for 320/390/768/1440 and Lighthouse 100/100/100 |
| Production smoke + rollback identified | Rollback identified; production not deployed |
| No required paid service/credential implicit | Turnstile/Upstash/PSI remain optional and documented |

**Conclusion: local release candidate is green; production release is blocked by the Preview gate and by the pending approved data write.**
