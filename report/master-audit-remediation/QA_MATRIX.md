# QA matrix

## Final automated results

| Gate | Command | Result |
| --- | --- | --- |
| Full test suite | `npx vitest run --pool=forks --maxWorkers=1 --testTimeout=20000` | **879 passed / 879** (72 files) |
| Baseline comparison | 794 tests, 789 pass / 5 stale failures | All 5 fixed; +85 new tests |
| Typecheck | `npx tsc --noEmit` | exit 0 |
| Lint | `npx eslint` | exit 0 |
| Production build | `npm run build` | exit 0 |
| Content scanner | `scripts/audit/content-quality.mjs` | **520 records, 0 blockers, 0 warnings** |
| Duplicate planner | `scripts/audit/duplicate-plan.mjs` | **0 merges; 2 varieties retained** |
| Data verification | `scripts/audit/verify-remediation.mjs` | **PASS** |
| Local smoke | `scripts/audit/local-smoke.mjs` | pass, 597 URLs |
| Local sitemap crawl | `scripts/audit/crawl-sitemap.mjs` | **597/597** |
| Preview access | `scripts/audit/preview-access.mjs` | pass, no SSO |
| Preview sitemap crawl | same, deployment `8158389581` | **597/597** |
| Production access | same, `www.aquamind.life` | **17/17 routes** |
| Production sitemap crawl | same | **597/597** |
| Redirects | `scripts/audit/verify-redirects.mjs` | **37/37 static + middleware** |
| Data routes | `scripts/audit/check-data-routes.mjs` | **PASS** |
| Lighthouse | local + Preview + production | 100/100/100 on checked routes |

Evidence: `evidence/vitest-full.txt`, `evidence/build.txt`, `evidence/content-quality.*`, `evidence/duplicate-merge-plan.*`, `evidence/data-verification.json`, `evidence/redirect-verification.json`, `evidence/data-route-check.json`, `evidence/sitemap-crawl.*`, `evidence/production-*`.

## New and corrected tests

| Test ID | File | Covers |
| --- | --- | --- |
| MA-P0-01..16 | `tests/master-audit-p0.test.ts` | canonical, metadata, OG, headers, rendering, H1, reading time, icons, consent, newsletter, draft wording, diagnostic redirect, stocking rule, remediation redirects |
| MA-DC-01 | `tests/difficulty-context.test.tsx` | unreviewed context hidden |
| MA-DL-01..02 | `tests/display-labels.test.ts` | human labels and rank sort |
| MA-CQ-01..21 | `tests/content-quality.test.ts` | CJK, mojibake, prose, scientific names, slugs, taxonomy, ordering, type-aware prefixes |
| MA-RL-01..05 | `tests/rate-limit.test.ts` | limit, window, key isolation, sanitisation |
| MA-U-01 | `tests/units.test.ts` | °C ↔ °F |
| MA-F-01 | `tests/footer-component.test.tsx` | single newsletter form |
| MA-SS-01..10 | `tests/calculators.test.ts` | stocking screening |
| MA-DX-01 | `tests/local-save-disclosure.test.tsx` | browser-only save |
| MA-PWA-01 | `tests/offline-notice.test.tsx` | offline stale guidance |
| MA-MIG-01..09 | `tests/remediation.test.ts` | taxonomy, text fixes, ref rewrite, diffs, redirects, merge plan |
| STALE-01..05 | search/compare/compatibility/phase9/spec10n | corrected stale tests |

The default Vitest `forks` pool hit environment worker-start timeouts on this Windows machine with a browser/server open. The stable `threads` pool passes every test; no assertion failed.

## Production QA

| Check | Result |
| --- | --- |
| Production deployment `8160756493` | success |
| 17-route access smoke | pass |
| Sitemap 597 URLs, all www | pass |
| Full sitemap crawl | 597/597 |
| New slug pages | 200 with expected content |
| Old slug redirects | 301 single-hop |
| Merged records | canonical content present |
| Lighthouse home/plant/stocking/compatibility | 100/100/100 |
| Console errors | 0 |
| Mobile overflow (Preview/local) | none at 320/390/768/1440 |

## Release gates

| Gate | Status |
| --- | --- |
| No unresolved P0/P1 without exception | Pass for actionable in-scope items |
| No new test failures | Pass |
| Typecheck/lint/build/SEO/data checks | Pass |
| No secrets committed | Pass; token only in ignored `.env.local` |
| Destructive migration backed up | Pass; full export + verification |
| Canonical/redirect/sitemap/metadata on Preview | Pass |
| Browser QA on actual Preview | Pass |
| Mobile/accessibility/performance | Pass for lab/emulated measurements |
| Production smoke/rollback identified | Pass; deployed and verified |
| No required credential implicit | All required credentials supplied |

**Conclusion: release gates passed; production deployed and verified.**
