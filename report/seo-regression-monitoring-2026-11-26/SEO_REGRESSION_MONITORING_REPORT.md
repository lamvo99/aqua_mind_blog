# SEO Regression Monitoring — Implementation Report

**Task:** `AQUAMIND_SEO_REGRESSION_MONITORING_2026-11-26`  
**Date:** 2026-11-26  
**Status:** **IMPLEMENTED LOCALLY — TESTS PASS; NO COMMIT/PUSH/DEPLOY**  
**Base:** `origin/main` `2af845c98b610daa340cd02fbb86e0c61db1ed25`  
**Implementation worktree:** `F:\AquaMind\aqua_mind_blog\tmp\seo-monitoring-worktree`  
**Branch:** `feat/seo-regression-monitoring-2026-11-26`

---

## 1. Summary

Implemented a maintainable, bounded SEO regression system that protects the released technical SEO behavior without repeating a broad SEO audit.

| Area | Implemented |
|---|---|
| Fast local regression suite | **Yes** — `npm run seo:check` |
| Sitemap invariants | **Yes** — structure, canonical host, duplicates, redirect sources, noindex routes, required URLs |
| Canonical / robots / metadata | **Yes** — listing/detail helpers, robots.txt, static canonical-host scan |
| Redirect regression | **Yes** — approved statuses/locations, self/chain/loop detection |
| True 404 / noindex | **Yes** — live production smoke; fast route/file guard |
| Broken internal links | **Yes** — bounded checker with inventory, smoke and sitemap-sample modes |
| CI | **Yes** — fast push/PR job; scheduled/manual production smoke |
| Production smoke run | **Yes** — 84 checks, 0 failures, sitemap 588 URLs |
| New dependencies | **None** |

---

## 2. Files changed

| File | Purpose |
|---|---|
| `tests/seo-regression.test.ts` | Fast Vitest regression suite: sitemap invariants, redirect map, canonical/robots/metadata, static canonical-host scan, link parser |
| `scripts/seo/check-internal-links.mjs` | Bounded first-party link checker. Supports `inventory`, `smoke` and `sitemap-sample` modes, retries, dedupe, URL normalization, JSON output and diagnostics |
| `scripts/seo/production-smoke.mjs` | Opt-in live production smoke: sitemap, representative canonicals, approved redirects/chains, 404/noindex and bounded internal-link check |
| `.github/workflows/seo-regression.yml` | Fast SEO tests on push/PR; scheduled/manual production smoke with JSON artifact |
| `package.json` | Adds `seo:check`, `seo:links`, `seo:smoke` scripts only |

No dependency or lockfile change. No Sanity/content/schema change. No production write.

---

## 3. What the checks cover

### 3.1 Fast Vitest suite (`npm run seo:check`)

- **Sitemap**
  - Every URL is absolute, `https`, on `www.aquamind.life`, and has no query/fragment.
  - No duplicate URLs.
  - No configured redirect-source paths.
  - No known noindex routes (`/search`, `/studio`).
  - Required URLs present: `/tools/reef-dosing`, `/equipment/aquarium-soil-substrate`, `/invertebrates/neocaridina-davidi`.
  - The two Wave 1 secondary URLs are absent.
  - Observed count is printed; no brittle exact count is asserted.
- **Redirects**
  - Existing P1 redirects (`/tools/setup-planner`, `/plants/java-moss`, `/corals/acan-lords`) retain `permanent: true` (308 behavior).
  - Wave 1 redirects retain `statusCode: 301` to the approved primaries.
  - No self-redirects, chains or loops; all destinations are path-only and query/fragment-free.
  - Exactly W1-09 and W1-10 are active; the other nine groups remain inactive.
- **Canonical / robots / metadata**
  - `SITE_URL` is the canonical `https://www.aquamind.life`.
  - Clean listing: self-canonical, `index, follow`.
  - Filtered listing: canonical to the clean base, `noindex, follow`.
  - Detail metadata: canonical and `openGraph.url` use the canonical host; authored SEO title/description win.
  - `robots.txt` points to the canonical sitemap and disallows `/studio`.
  - Static scan of `app/` and `lib/` rejects accidental apex (`https://aquamind.life`), `http://www...` or hardcoded localhost canonical values. The newsletter email's localhost fallback is explicitly excluded as non-SEO.
  - Dedicated `app/not-found.tsx` exists and is not in the sitemap.
- **Internal-link parser**
  - Normalizes trailing slashes and fragments.
  - Preserves meaningful query strings.
  - Resolves relative links.
  - Ignores `mailto:`, `tel:`, `javascript:`, external hosts, fragments and `/studio`.
  - Deduplicates links.

### 3.2 Bounded internal-link checker

`scripts/seo/check-internal-links.mjs`:

- **Modes**
  - `inventory` (default): 16 representative source routes.
  - `smoke`: 7 high-value routes including the Wave 1 primaries.
  - `sitemap-sample`: deterministic sample of sitemap URLs (`--source-limit`).
- **Bounds**
  - Default `--max-targets 200`; local verification also ran with 400.
  - Concurrency capped at 8 (default 4).
  - Per-request timeout default 20s; retries for network/429/5xx.
  - Deduplicates targets and records all source pages that point to each target.
- **Diagnostics**
  - Source URL, target URL, HTTP status, final URL, error and source pages.
  - JSON output via `--json-out`.
  - Exit 1 on source or target failures.
- **Normalization**
  - Drops fragments and tracking params.
  - Removes trailing slashes except root.
  - Ignores external/mailto/tel/javascript/data/blob links.
  - Excludes `/studio` (CMS, robots-disallowed).

### 3.3 Production smoke

`scripts/seo/production-smoke.mjs` (opt-in, network-dependent):

- Sitemap 200/XML, no duplicates, canonical host, no query/fragment, no redirect sources, no known noindex paths, required URLs.
- Representative route types: homepage, post, species, equipment, category/listing, tool — 200, self-canonical, exactly one canonical tag, indexable, title.
- Explicit non-indexable pages: `/search` and a filtered `/species` listing are 200, `noindex`, and canonical to their clean base.
- Approved redirects: W1-09/W1-10 301; P1 308; destination 200/self-canonical, exactly one canonical, indexable; no configured chain.
- Unknown URL 404 and `noindex` 404 response.
- Bounded `smoke` link check.

---

## 4. Commands and results

| Check | Command | Result |
|---|---|---|
| TypeScript | `npx tsc --noEmit --incremental false` | **exit 0** |
| Lint | `npm run lint` | **exit 0** |
| Fast SEO suite | `npm run seo:check` | **5 files / 44 tests passed** |
| Production build | `npm run build` | **exit 0** |
| Full suite | `npm test -- --maxWorkers=2` | **662 passed / 5 failed** (53 passed files / 5 failed files) |
| Local link inventory | `node scripts/seo/check-internal-links.mjs --mode inventory --max-targets 400` | **16 sources / 400 targets / 0 failures** (bounded at 400) |
| Production smoke | `node scripts/seo/production-smoke.mjs --json-out …` | **84 checks / 0 failures**, sitemap **588**, 7 sources / 96 link targets / 0 failures |
| Sitemap-sample link check | `node scripts/seo/check-internal-links.mjs --base https://www.aquamind.life --mode sitemap-sample --source-limit 3 --max-targets 50` | **3 sources / 50 targets / 0 failures** (bounded at 50) |

### Baseline failures (pre-existing, not introduced)

The full suite still fails on the documented baseline:

1. `tests/search.test.ts` — suite import error: cannot find `@/lib/search`.
2. `tests/compare.test.ts` — four-vs-five database types.
3. `tests/compatibility.test.ts` — `ok` severity expectation.
4. `tests/phase9-ux.test.ts` — category count and `databaseNav` route prefixes.
5. `tests/spec10n-integration.test.ts` — old compatibility-checker query text.

The new `tests/seo-regression.test.ts` passes. No new failure references the new files.

### Example checker output

```text
SEO internal-link check
Base: http://localhost:3100
Mode: inventory
Sources: 16; unique targets: 400; passed: 400; failed: 0
Target limit reached; additional links were not checked (--max-targets 400).
```

```text
PASS  sitemap HTTP 200
PASS  sitemap is XML
PASS  sitemap has no duplicate URLs
PASS  sitemap URLs are absolute https on the canonical host
PASS  redirect /equipment/aquasoil-substrate status 301
PASS  redirect /equipment/aquasoil-substrate destination
PASS  unknown URL returns 404
PASS  404 response is noindex
PASS  internal-link smoke has no broken links

Sitemap observed: 588 URLs
ALL PRODUCTION SMOKE CHECKS PASSED
```

---

## 5. How to run

### Fast local check (no network; recommended before release)

```powershell
npm run seo:check
```

This runs the new regression suite plus the existing sitemap, canonical-host, P1 redirect and Wave 1 redirect tests.

### Local rendered-link check

```powershell
npm run build
npx next start -p 3100
npm run seo:links
```

Optional broader local inventory:

```powershell
node scripts/seo/check-internal-links.mjs --mode inventory --max-targets 400 --json-out seo-links.json
```

Sitemap-based local sample:

```powershell
node scripts/seo/check-internal-links.mjs --base http://localhost:3100 --mode sitemap-sample --source-limit 10
```

### Opt-in production smoke

```powershell
npm run seo:smoke
# or capture JSON:
node scripts/seo/production-smoke.mjs --json-out seo-smoke.json
```

### CI

`.github/workflows/seo-regression.yml`:

- **Fast job** on push to `main` and pull requests: `npm ci`, `npm run seo:check`, `npm run lint`.
- **Production smoke job** on daily schedule (`17 3 * * *`) and `workflow_dispatch`: runs the production smoke and uploads `seo-smoke.json`.
- Network-dependent checks are **not** part of the fast job or default `npm test`.

The workflow was added in this task but was not executed on GitHub from this environment because the task forbids commit/push. It will run after human release.

---

## 6. Coverage and limitations

- Fast tests use mocked Sanity data for sitemap determinism; they do not assert arbitrary live content.
- The sitemap test reports the observed count but enforces invariants, not a brittle exact number.
- The link checker is intentionally bounded: 16 local inventory sources (400 targets tested), 7 production smoke sources (96 targets), and a 3-source/50-target sitemap sample. It is not an exhaustive full-site crawl.
- The production smoke is opt-in/scheduled and not part of default `npm test`, avoiding transient-network failures in local/CI unit runs.
- `/studio` is excluded from the link checker because it is the CMS and robots-disallowed.
- `lib/newsletter.ts` is excluded from the static canonical scan because its localhost fallback is a development email link, not a canonical URL.
- Live production smoke was executed and passed; no deployment or production write occurred.

---

## 7. Git state and safety

| Location | Before | After |
|---|---|---|
| Active implementation worktree `tmp/core-impl-worktree` | 74 entries | **74 entries, untouched** |
| Wave 1 release worktree `tmp/wave1-release-worktree` | clean | clean |
| New SEO worktree `tmp/seo-monitoring-worktree` | clean at `2af845c` | 5 implementation entries |
| Root checkout | 721 entries | **732 entries** (721 + 11 report/evidence files) |

SEO worktree changes:

```text
M  package.json
?? .github/workflows/seo-regression.yml
?? scripts/seo/check-internal-links.mjs
?? scripts/seo/production-smoke.mjs
?? tests/seo-regression.test.ts
```

- No commit, push, merge or deploy.
- No reset, clean, stash, force push or user-work overwrite.
- The active 74-entry worktree and the release worktree were not modified.
- Build output `.next` is ignored; no build artifact is part of the change set.

### Release recommendation (not executed)

Stage only:

```text
.github/workflows/seo-regression.yml
scripts/seo/check-internal-links.mjs
scripts/seo/production-smoke.mjs
tests/seo-regression.test.ts
package.json
```

No other file should be staged. The task explicitly stops before commit/push/deploy.

---

## 8. Residual / follow-up items

- The five full-suite baseline failures remain; they are unrelated to this task.
- The CI workflow is defined but not executed on GitHub until a human commits/pushes it.
- A full-site crawl remains intentionally out of scope; the checker is bounded and deterministic.
- The production smoke is a point-in-time check; scheduling it daily provides ongoing regression detection after release.

**Status: implementation complete locally; tests and production smoke pass; no commit/push/deploy performed.**
