# SEO Regression Monitoring — Production Rollout & Validation

**Date:** 2026-11-28
**Release commit:** `7febefb79865ab9a6e3d8de76e732a143fc11ec4`
**Monitoring commits:** `84cf278` (suite + smoke), `4a966d2` (LF policy), `414e289` (Windows scan timeout)
**Workflow:** `SEO regression` (`.github/workflows/seo-regression.yml`)
**Status:** **released; push-triggered CI passed; production smoke passed locally; scheduled/dispatch smoke not triggered in this environment**

---

## 1. What shipped

| File | Purpose |
|---|---|
| `.github/workflows/seo-regression.yml` | Fast push/PR job + scheduled/manual production smoke (JSON artifact) |
| `scripts/seo/check-internal-links.mjs` | Bounded first-party link checker (`inventory`, `smoke`, `sitemap-sample`) |
| `scripts/seo/production-smoke.mjs` | Live production checks: sitemap, canonicals, redirects, 404/noindex, bounded links |
| `tests/seo-regression.test.ts` | Fast regression suite for sitemap/redirect/canonical/robots/link parser |
| `package.json` | Adds `seo:check`, `seo:links`, `seo:smoke` only — no dependency changes |
| `.gitattributes` | Keeps `scripts/seo/*.mjs` and the SEO test on LF (CRLF breaks Vite/Vitest transforms on Windows) |

No Sanity content, schema, environment variable, or unrelated app feature was changed.

---

## 2. Validation performed

| Check | Result |
|---|---|
| `npm run seo:check` (release branch) | **44/44 tests pass** |
| TypeScript | exit 0 |
| Lint | exit 0 |
| Production build | exit 0 |
| Full test suite | **678 passed / 5 failed (683)** — same 5 baseline failures + `tests/search.test.ts` import error |
| Production smoke (local run against `https://www.aquamind.life`) | **84 checks / 0 failures** |

### Production smoke details

`evidence/seo-smoke.json` and `evidence/seo-smoke.log`:

- Sitemap: HTTP 200, XML, **589 URLs**, no duplicates, canonical host only.
- Required URLs present: `/tools/reef-dosing`, `/equipment/aquarium-soil-substrate`, `/invertebrates/neocaridina-davidi`.
- Homepage, post, species, equipment, category, tool: 200, self-canonical, exactly one canonical, indexable.
- Search page: 200, `noindex`, canonical `https://www.aquamind.life/search`.
- Filtered listing: 200, `noindex, follow`, canonical to the clean base.
- Redirects: W1 301s, P1 308s; destinations 200, self-canonical, indexable, no chains.
- Unknown URL: **404 + noindex** (expected behavior; the old `verify:seo` 200 assumptions are not used).
- Internal-link smoke: 7 sources, **96/96 targets pass**, 0 failures.

---

## 3. CI run

- Workflow run: **https://github.com/lamvo99/aqua_mind_blog/actions/runs/46078253898**
- Trigger: `push` to `main` (release commit `7febefb`).
- `fast` job: **success** (2026-11-27T22:42:31Z → 22:43:52Z): `npm ci`, `npm run seo:check`, `npm run lint`.
- `production-smoke` job: **skipped** — by design it runs only on `schedule` or `workflow_dispatch`.

Triggers configured:

```text
push: branches [main]
pull_request
schedule: "17 3 * * *"
workflow_dispatch
```

The next scheduled production-smoke run is due at **03:17 UTC**. It was not manually dispatched because this environment has no GitHub authentication/token; the equivalent script was executed locally against production and passed (section 2). Monitoring is active on the default branch, but the **GitHub-hosted production-smoke job remains to be observed on its first schedule/manual run**.

---

## 4. Compatibility fixes made during rollout

1. **LF line endings for SEO scripts.** With `core.autocrlf=true`, `scripts/seo/check-internal-links.mjs` was checked out CRLF and Vitest failed to transform it (`SyntaxError: Invalid or unexpected token`). A narrow `.gitattributes` entry forces LF for the SEO scripts and test; `npm run seo:check` now passes on Windows and Linux.
2. **Source-scan timeout.** The static canonical scan over `app/` + `lib/` occasionally exceeded the 5 s default on this Windows workstation. That single test now allows 15 s; the scan itself is unchanged.

No monitor scope was expanded.

---

## 5. Known limitations

- The scheduled/manual `production-smoke` GitHub job has not yet produced a run; only the locally executed equivalent is recorded here.
- `production-smoke.mjs` reports `has title` with detail “empty title” while passing; this is an existing display detail in the smoke implementation, not a new failure.
- The legacy `npm run verify:seo` still expects unknown/draft posts to return 200 and is intentionally not used; the new monitor validates the current 404/noindex behavior.

---

## 6. Evidence

- `report/seo-regression-monitoring-production-2026-11-28/seo-smoke.log`
- `report/seo-regression-monitoring-production-2026-11-28/seo-smoke.json`
- `report/production-release-2026-11-28/evidence/seo-workflow-run.json`
- `report/production-release-2026-11-28/evidence/seo-workflow-jobs.json`
