# Test and Build Results — Wave 1 Master Implementation

**Task date:** 2026-11-25 / 2026-11-26  
**Worktree:** `F:\AquaMind\aqua_mind_blog\tmp\core-impl-worktree`  
**Branch/HEAD:** `gsc-p1-release-2026-11-24` / `c4a54a28927f1e9bcb2c4e009d6a4584570725a6`

---

## 1. Summary

| Check | Command | Exit | Result |
|---|---|---:|---|
| TypeScript | `npx tsc --noEmit --incremental false` | **0** | PASS |
| Lint | `npm run lint` | **0** | PASS |
| Focused SEO/redirect/sitemap tests | `npx vitest run --maxWorkers=1 tests/wave1-redirects.test.ts tests/sitemap.test.ts tests/gsc-p1-redirects.test.ts tests/seo-routes.test.ts tests/gsc-indexing.test.ts` | **0** | **5 files / 44 tests passed** |
| Full suite (default timeout) | `npm test -- --maxWorkers=2` | **1** | 50 files; **580 passed / 6 failed** (586 tests) |
| Full suite (extended timeout) | `npm test -- --maxWorkers=2 --testTimeout=30000` | **1** | 57 files; **623 passed / 6 failed** (629 tests) |
| Security audit alone, extended timeout | `npx vitest run --maxWorkers=1 tests/security-audit.test.ts --testTimeout=30000` | **0** | **3 passed** |
| Production build | `npm run build` | **0** | PASS |

**No test was skipped, weakened, deleted or rewritten to hide a failure.**

---

## 2. Full-suite failures

The full suite fails on six test files/assertions:

1. `tests/search.test.ts` — suite-level import error: cannot find `@/lib/search`. **Pre-existing baseline** (present in the P1 release report as a suite-level error).
2. `tests/compare.test.ts` — `compare config > covers all four database types`. **Pre-existing baseline.**
3. `tests/compatibility.test.ts` — `checkCompatibility > known compatible pair with no other issues → ok severity`. **Pre-existing baseline.**
4. `tests/phase9-ux.test.ts` — two assertions (`database hub > each category has a count`, `navigation consistency > all databaseNav hrefs`). **Pre-existing baseline.**
5. `tests/spec10n-integration.test.ts` — `compatibility-checker query dereferences the entry ref`. **Pre-existing baseline.**
6. `tests/security-audit.test.ts` — 5-second timeout under full-suite load. **Environmental/load-related, not a logic failure:** the same file passes 3/3 when run alone with a 30-second timeout. The worktree contains 68 pre-existing uncommitted entries, including many Phase 3 and Problem Editorial dossiers, which increase the static file walk time.

No failure references `lib/wave1-redirects.*`, `next.config.js`, `app/sitemap.ts` or `tests/wave1-redirects.test.ts`. The focused suite for the changed behavior passes 44/44.

### Baseline comparison

The P1 release baseline reported 622 tests / 617 pass with the same five known failures plus the `search.test.ts` suite error. The current worktree is no longer identical to that baseline (68 pre-existing uncommitted entries), and the full-suite test count varies with timeout/worker behavior. The failures above are documented as pre-existing or environmental; the Wave 1 change introduces no new test failure in the focused suite.

---

## 3. Focused Wave 1 tests

`tests/wave1-redirects.test.ts` adds 7 tests:

- 11 groups / 22 unique paths.
- Primary and secondary paths are distinct; no query/trailing-slash paths.
- No group is activatable by default.
- `next.config.js` adds no Wave 1 redirect source while gated.
- Existing P1 redirects are preserved.
- Activation requires `READY_FOR_ACTIVATION` plus all three approval flags.
- Sitemap filter excludes only an enabled redirect source and is a no-op while gated.

Focused result: **5 files / 44 tests passed**, including the existing sitemap, P1 redirects, SEO routes and GSC indexing tests.

---

## 4. Build

`npm run build` exited **0**. The build completed all route generation and produced the standard Next.js output. No build warnings or errors were introduced by the Wave 1 manifest/sitemap changes.

---

## 5. Local runtime verification

A local `next start` on port 3100 was used after the build. This is **local verification only; the task did not deploy**.

Assertions (all true):

| Assertion | Result |
|---|---|
| All 11 secondary URLs still return 200 (no Wave 1 redirect active) | PASS |
| All 11 primary URLs return 200 | PASS |
| No Wave 1 redirect/location header is active | PASS |
| Existing P1 redirects still work (`/tools/setup-planner`, `/plants/java-moss`, `/corals/acan-lords`) | PASS |
| Unknown route `/species/__missing__` returns 404 | PASS |
| All 22 Wave 1 paths remain in the sitemap while gated | PASS |

- Local sitemap: **589 URLs**.
- No Wave 1 path missing from the sitemap.
- P1 redirects observed: `308 -> /setup-planner`, `308 -> /plants/taxiphyllum-barbieri`, `308 -> /corals/acan-lord`.

Evidence: `evidence/local-verification.json`, `evidence/local-verification.log`.

---

## 6. Logs

- `evidence/tsc.log` (empty = success)
- `evidence/lint.log`
- `evidence/focused-tests.log`
- `evidence/full-tests.log`
- `evidence/full-tests-extended.log`
- `evidence/security-audit-extended.log`
- `evidence/build.log`
- `evidence/local-verification.log` / `.json`
