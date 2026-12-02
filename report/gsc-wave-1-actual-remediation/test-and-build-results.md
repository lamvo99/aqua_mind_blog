# Test and Build Results — Wave 1 Actual Remediation

**Date:** 2026-11-26  
**Worktree:** `F:\AquaMind\aqua_mind_blog\tmp\core-impl-worktree`  
**Branch/HEAD:** `gsc-p1-release-2026-11-24` / `c4a54a28927f1e9bcb2c4e009d6a4584570725a6`

---

## 1. Summary

| Check | Command | Exit | Result |
|---|---|---:|---|
| TypeScript | `npx tsc --noEmit --incremental false` | **0** | PASS |
| Lint | `npm run lint` | **0** | PASS |
| Focused Wave 1 | `npx vitest run tests/wave1-redirects.test.ts` | **0** | **1 file / 11 tests passed** |
| Full suite | `npm test -- --maxWorkers=2` | **1** | **628 passed / 5 failed** (52 passed files / 5 failed files) |
| Clean build | `NEXT_DIST_DIR=.next-wave1 npm run build` | **0** | PASS |
| Local runtime | `next start -p 3100` + 33-page link crawl + 22-URL Wave 1 crawl | — | **33/33 source links PASS; 22/22 Wave 1 URLs PASS** |

No test was deleted, skipped, weakened or rewritten.

---

## 2. Full-suite failures — all pre-existing baseline

1. `tests/search.test.ts` — suite-level import error: cannot find `@/lib/search` (file absent on this baseline).
2. `tests/compare.test.ts` — `compare config > covers all four database types`.
3. `tests/compatibility.test.ts` — `known compatible pair with no other issues → ok severity`.
4. `tests/phase9-ux.test.ts` — `database hub > each category has a count` and `navigation consistency > all databaseNav hrefs are valid routes`.
5. `tests/spec10n-integration.test.ts` — `compatibility-checker query dereferences the entry ref`.

These are the same failures documented in the prior Wave 1 master implementation and GSC P1 baselines. None references the files changed by this task (`lib/database.ts`, `lib/wave1-redirects.*`, `next.config.js`, `tests/wave1-redirects.test.ts`, `app/sitemap.ts`). The focused Wave 1 suite passes 11/11.

---

## 3. Build

`NEXT_DIST_DIR=.next-wave1 npm run build` exited 0.

The first local build reused the existing `.next` cache and served stale Sanity data (old excerpt, old references). A clean build into `.next-wave1` after the Sanity mutations produced the verified output. The stale-build result was discarded; it is not counted as a failure.

No new build warning or error was introduced. The build no longer generates the two secondary pages (they are active 301 sources); the primary pages are generated normally.

---

## 4. Local runtime verification

### 4.1 Content and links

- 33 source pages checked: 32 W1-10 sources + 1 W1-09 source.
- All 33 returned 200; all contained **zero** secondary-slug references and at least one canonical-path reference.
- Result: **33/33 PASS**.

Key content assertions:

| Page | Assertion | Result |
|---|---|---|
| `/equipment/aquarium-soil-substrate` | New excerpt present; high-tech pros present; self-canonical; no noindex | PASS |
| `/invertebrates/neocaridina-davidi` | Trade-name note present; earlier-source history present; self-canonical; no noindex | PASS |
| Primary W1-10 related posts | Four refs stored; the shared module displays three, including “The Easiest Aquarium Fish for Beginners”; the fourth (“Nano Aquarium”) is stored but outside the three-item display cap | PASS with documented display cap |

### 4.2 Redirects and sitemap

| Assertion | Result |
|---|---|
| `/equipment/aquasoil-substrate` → 301 → `/equipment/aquarium-soil-substrate` | PASS |
| `/invertebrates/neocaridina-davidi-cherry` → 301 → `/invertebrates/neocaridina-davidi` | PASS |
| All 11 primaries 200 / self-canonical / in sitemap | PASS |
| Two active secondaries 301 / excluded from sitemap | PASS |
| Nine held secondaries 200 / self-canonical / in sitemap | PASS |
| Sitemap 587 URLs | PASS |
| Existing P1 redirects 308 preserved | PASS |
| Unknown route 404 | PASS |

Evidence: `evidence/local-verification.json`, `evidence/internal-link-verification-after.csv`, `evidence/redirect-verification-after.csv`, `evidence/wave1-22-url-verification-after.csv` / `.json`.

---

## 5. Logs

- `evidence/tsc.log` (empty = success)
- `evidence/lint.log`
- `evidence/focused-tests.log`
- `evidence/full-tests.log`
- `evidence/build.log`
- `evidence/build-clean.log`
- `evidence/server.log`, `evidence/server-clean.log`, `evidence/server-22.log`
