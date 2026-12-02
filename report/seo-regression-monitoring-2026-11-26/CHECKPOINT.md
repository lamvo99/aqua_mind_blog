# Checkpoint — SEO Regression Monitoring

**Task:** `AQUAMIND_SEO_REGRESSION_MONITORING_2026-11-26`  
**Date:** 2026-11-26  
**Status:** **IMPLEMENTED LOCALLY — TESTS PASS; NO COMMIT/PUSH/DEPLOY**  
**Base:** `origin/main` `2af845c98b610daa340cd02fbb86e0c61db1ed25`  
**Worktree:** `F:\AquaMind\aqua_mind_blog\tmp\seo-monitoring-worktree`  
**Branch:** `feat/seo-regression-monitoring-2026-11-26`

---

## 1. Final state

| Check | Result |
|---|---|
| Fast SEO suite | **5 files / 44 tests passed** |
| TypeScript | exit 0 |
| ESLint | exit 0 |
| Production build | exit 0 |
| Full suite | **662 passed / 5 known baseline failures** |
| Local link inventory | 16 sources / 400 targets / 0 failures (bounded) |
| Production smoke | **84 checks / 0 failures**; sitemap 588 |
| Production link smoke | 7 sources / 96 targets / 0 failures |
| Sitemap-sample mode | 3 sources / 50 targets / 0 failures (bounded) |
| New dependencies | None |
| Sanity / content / production writes | None |
| Commit / push / deploy | None |

---

## 2. Files added/changed

```text
M  package.json
?? .github/workflows/seo-regression.yml
?? scripts/seo/check-internal-links.mjs
?? scripts/seo/production-smoke.mjs
?? tests/seo-regression.test.ts
```

- `tests/seo-regression.test.ts` — sitemap invariants, redirect map/chains, canonical/robots/metadata, static canonical-host scan, link parser.
- `scripts/seo/check-internal-links.mjs` — bounded checker with `inventory`, `smoke`, `sitemap-sample` modes, retries, URL normalization, dedupe, JSON output.
- `scripts/seo/production-smoke.mjs` — sitemap, representative canonical/robots routes, approved redirects/chains, 404/noindex, bounded link smoke.
- `.github/workflows/seo-regression.yml` — fast push/PR job; scheduled/manual production smoke with artifact.
- `package.json` — adds `seo:check`, `seo:links`, `seo:smoke`.

---

## 3. Commands

```powershell
npm run seo:check
npx tsc --noEmit --incremental false
npm run lint
npm run build
npm test -- --maxWorkers=2

# Local rendered link check
npx next start -p 3100
npm run seo:links

# Opt-in production smoke
node scripts/seo/production-smoke.mjs --json-out seo-smoke.json
```

### Example local link output

```text
SEO internal-link check
Base: http://localhost:3100
Mode: inventory
Sources: 16; unique targets: 400; passed: 400; failed: 0
Target limit reached; additional links were not checked (--max-targets 400).
```

### Example production smoke output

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

## 4. Baseline failures

The full suite still has the five documented baseline failures:

1. `tests/search.test.ts` — suite import error: cannot find `@/lib/search`.
2. `tests/compare.test.ts` — four-vs-five database types.
3. `tests/compatibility.test.ts` — `ok` severity expectation.
4. `tests/phase9-ux.test.ts` — category count and `databaseNav` route prefixes.
5. `tests/spec10n-integration.test.ts` — old compatibility-checker query text.

No new failure references the SEO regression files. `tests/seo-regression.test.ts` passes.

---

## 5. CI

`.github/workflows/seo-regression.yml`:

- **Fast job** on `push` to `main` and `pull_request`: `npm ci`, `npm run seo:check`, `npm run lint`.
- **Production smoke** on daily schedule (`17 3 * * *`) and `workflow_dispatch`: runs the live production smoke and uploads `seo-smoke.json`.
- Network-dependent checks are opt-in/scheduled and are not part of default `npm test`.

The workflow was not executed on GitHub in this environment because the task forbids commit/push.

---

## 6. Coverage / limitations

- Fast sitemap tests use mocked Sanity data for determinism; no exact sitemap count is asserted.
- The link checker is bounded, not a full-site crawl: 16 local sources / 400 targets, 7 production sources / 96 targets, 3-source sitemap sample.
- `/studio` is excluded from link checking (CMS, robots-disallowed).
- `lib/newsletter.ts` is excluded from the static canonical scan (localhost fallback for development email, not an SEO canonical).
- Production smoke is point-in-time; the scheduled workflow provides ongoing monitoring after release.

---

## 7. Git / safety

| Location | Before | After |
|---|---|---|
| Active worktree `tmp/core-impl-worktree` | 74 entries | **74 entries, untouched** |
| Wave 1 release worktree `tmp/wave1-release-worktree` | clean | clean |
| SEO worktree `tmp/seo-monitoring-worktree` | clean at `2af845c` | 5 implementation entries |
| Root checkout | 721 entries | **732 entries** (721 + 11 report/evidence files) |

- No commit, push, merge or deploy.
- No reset, clean, stash, force push or overwrite of user work.
- No Sanity/content/schema/production writes.
- The active 74-entry worktree and release worktree were untouched.

### Release recommendation (not executed)

```text
.github/workflows/seo-regression.yml
scripts/seo/check-internal-links.mjs
scripts/seo/production-smoke.mjs
tests/seo-regression.test.ts
package.json
```

**Status: implementation complete locally; tests and production smoke pass; no release performed.**
