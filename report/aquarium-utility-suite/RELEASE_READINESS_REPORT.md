# Aquarium Utility Suite — Release Readiness Report

**Date:** 2026-11-29
**Candidate branch:** `feat/aquarium-utility-suite-2026-11-29`
**Final candidate commit:** `8a33201d0f6ef9899a4e0af7a061a652b56851bb`
**Production base before release:** `e4234d1cb8713ad503a7a29439df1ff439196ab4`
**Production release commit:** `8a33201d0f6ef9899a4e0af7a061a652b56851bb`
**Production deployment:** `8140717742`, state `success` — `https://aqua-mind-blog-o3inmhf2p-xing-zhuang-s-projects.vercel.app` (alias `https://www.aquamind.life`)
**Preview deployment:** `8140551736`, state `success`
**Preview URL:** `https://aqua-mind-blog-nsh2iras3-xing-zhuang-s-projects.vercel.app`
**Release status:** **DEPLOYED TO PRODUCTION** (user explicitly authorized release after the Preview SSO blocker was reported)

---

## 1. Baseline snapshot

| Item | Value |
|---|---|
| Production commit | `e4234d1` |
| Candidate commit | `8a33201` |
| Parent/base | `e4234d1` |
| Branch remote | `origin/feat/aquarium-utility-suite-2026-11-29` |
| Worktree | `tmp/utility-suite-2026-11-29` (clean after commits) |
| Unrelated active worktree | 74 entries, untouched |
| Other worktrees | SEO/CWV/Sanity/release 0 entries |

The candidate is a direct descendant of production; no unrelated commits are included.

---

## 2. Full-suite failure reconciliation

Both runs used the same Windows-safe command:

```text
npx vitest run --pool=threads --maxWorkers=1 --no-file-parallelism
```

| Tree | Commit | Files | Tests |
|---|---|---|---|
| Production baseline (isolated worktree) | `e4234d1` | 5 failed / 54 passed (59) | **678 passed / 5 failed (683)** |
| Candidate | `8a33201` | 5 failed / 59 passed (64) | **789 passed / 5 failed (794)** |

Exact failing tests (identical on baseline and candidate):

1. `tests/search.test.ts` — suite import error: `Cannot find package '@/lib/search'` (0 tests).
2. `tests/compare.test.ts > compare config > covers all four database types` — expects 4 types; project has 5.
3. `tests/compatibility.test.ts > checkCompatibility > known compatible pair with no other issues → ok severity` — legacy engine assertion.
4. `tests/phase9-ux.test.ts > database hub > each category has a count` — undefined count.
5. `tests/phase9-ux.test.ts > navigation consistency > all databaseNav hrefs are valid routes`.
6. `tests/spec10n-integration.test.ts > SPEC 10N — GROQ projection integration > compatibility-checker query` — source projection no longer matches the legacy string.

Five failed test cases plus the search suite import error, matching the previously documented baseline. The candidate adds only the 111 new passing tests. **No candidate-introduced failure.** The `search.test.ts` import is a stale test harness path against a removed `lib/search` module; fixing it would require adapting the old test/API, not a simple path change, so it remains classified baseline debt.

Evidence: `evidence/baseline-full-tests.log`, `evidence/full-tests-release.log`.

---

## 3. Required gates

| Gate | Result |
|---|---|
| New tool tests (compat 24, water 28, SOS 26, budget 28, UI 5) | **111/111 pass** |
| `tsc --noEmit` | 0 |
| `npm run lint` | 0 |
| `next build` | 0 |
| `git diff --check` | pass |
| Existing SEO checks | **44/44 pass** |
| Full suite | 789 passed / 5 failed (794), proven baseline |
| Local production-mode browser QA | pass |
| No horizontal overflow 320–1440 | pass |
| Console errors on four routes | 0 |
| **Actual Preview accessible and verified** | **FAIL — 302 Vercel SSO** |
| Production deployment | **not performed** |

---

## 4. Browser QA (local production build, port 3001)

Built from the final tested source and served with `next start -p 3001`.

| Scenario | Result |
|---|---|
| SOS urgent: gasping | Emergency low-oxygen guidance immediately; safe actions; do-not-do; sources |
| SOS non-urgent: white spots | `possible` confidence; canonical “Ich (White Spot Disease)” link; no medication certainty |
| Compatibility: Black Neon Tetra + Harlequin Rasbora, 100 L, default group size 6 | **No known conflict in available data**; 100% coverage both |
| Same pair with count 1 | **Caution** (schooling below general minimum 6) — confirms the schooling warning |
| Compatibility hard conflict: Neon + Ocellaris Clownfish | **Not recommended**; freshwater/saltwater conflict and no shared pH window |
| Water: 25 C, pH 7.2, ammonia 0.5, nitrite 0, nitrate 10, GH 8 | Urgent review; NH3 estimate 0.0045 mg/L; nitrate within general band |
| Water: saltwater 25 C, pH 8.1, ammonia 0.5 | No freshwater NH3 estimate displayed (guard works) |
| Budget: default 20 L freshwater community | Low $299 / median $578 / high $1,277; monthly $7–$32; electricity 0.72 kWh/day, $45/yr |
| Budget: 10-gallon profile + starter kit | $284 / $470 / $962; 13 lines; tank/lid/filter/heater/thermometer marked included, no double count |
| Direct route load / refresh / reset | pass |
| Mobile overflow 320/360/390/768/1024/1440 | 0 overflow |
| Console errors | 0 on all four routes |

Evidence: `evidence/screens/*-390.png`, `evidence/localhost-3001-smoke.txt`, `evidence/mobile-overflow.json.log`.

---

## 5. SEO / routes

- Four canonical routes verified: `/problems/diagnose`, `/tools/compatibility-checker`, `/tools/aquarium-water-test-interpreter`, `/tools/aquarium-setup-cost-calculator`.
- Tools hub includes all four.
- Local production build sitemap: **591 URLs**; live production sitemap after release: **594 URLs** (3 additional published content URLs from Sanity), including both new tool routes; no duplicates/localhost/query states.
- Compatibility metadata is `noindex, follow` when state query parameters are present; no indexable result pages.
- Existing SEO checks 44/44.

---

## 6. Preview gate — STILL BLOCKED (user override)

The final Preview deployment is `8140551736` for SHA `8a33201`, state `success`:

```text
https://aqua-mind-blog-nsh2iras3-xing-zhuang-s-projects.vercel.app
```

Every request returns:

```text
HTTP/1.1 302 Found
Location: https://vercel.com/sso-api?url=...
```

The OpenCode browser is redirected to `vercel.com/login`; no authenticated Vercel session was present. No `VERCEL_TOKEN`, CLI auth file, `.vercel` project link, or `VERCEL_AUTOMATION_BYPASS_SECRET` exists in the environment. No deployment protection setting was changed and the Preview was not made public.

After this blocker was reported, the user explicitly instructed: **“đẩy lên main để deploy production lun đi”**. The release therefore proceeded on that explicit override, using post-deploy production smoke as compensating verification. Preview itself remains unverified.

---

## 7. Production release and post-deploy smoke

| Item | Value |
|---|---|
| `origin/main` | `8a33201d0f6ef9899a4e0af7a061a652b56851bb` |
| Method | fast-forward `e4234d1..8a33201` |
| Production deployment | `8140717742`, state **success** |
| Deployment URL | `https://aqua-mind-blog-o3inmhf2p-xing-zhuang-s-projects.vercel.app` |
| Alias | `https://www.aquamind.life` |
| Deployed SHA | `8a33201` |

Post-deploy production checks:

- `/`, `/tools`, all four utility routes, `/sitemap.xml`, `/robots.txt`: **200**.
- Canonicals verified for all four routes on `https://www.aquamind.life`.
- Live sitemap: **594 URLs**, including both new routes.
- SOS gasping → emergency low-oxygen safe-first guidance; white spots → possible ich with canonical link.
- Compatibility Neon + Harlequin (100 L, group 6) → No known conflict; Neon + Ocellaris → Not recommended (water type + pH).
- Water freshwater sample → urgent review, NH3 0.0045 mg/L; saltwater → no NH3 estimate, pH band warning.
- Budget 20 L → $299/$578/$1,277; 10-gallon kit → $284/$470/$962, no double count.
- Console errors on four utility routes: **0**.
- Mobile 320/390/768/1440: **no horizontal overflow**.
- No Sanity schema/content changes, no new dependencies, no secrets, no analytics provider.

Evidence: `evidence/production-smoke.txt`, `evidence/production-deployment-status.json`, `evidence/production-mobile-overflow.json.log`, `evidence/console-errors.txt`.

---

## 8. Release gate checklist

- [x] Four tools implemented within scope; Tank Builder/Passport untouched.
- [x] No candidate-introduced test failures; baseline proven with exact names.
- [x] tsc, lint, build, `git diff --check` pass.
- [x] SEO checks pass; sitemap/canonical verified.
- [x] Local functional/safety/accessibility/responsive browser QA pass.
- [ ] **Actual Vercel Preview accessible and verified — BLOCKED by SSO (user override accepted).**
- [x] Final commit matched to tested/released SHA — `8a33201`.
- [x] Production deployment completed under the normal Vercel workflow.
- [x] Post-deploy production smoke passed.

**Recommendation:** released and healthy. Preview verification remains an outstanding follow-up; resolve Vercel access and run the same scenarios against Preview when available.
