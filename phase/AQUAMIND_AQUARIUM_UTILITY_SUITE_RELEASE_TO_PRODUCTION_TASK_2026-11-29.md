# AQUAMIND — Aquarium Utility Suite Release Completion & Production Deployment

**Task type:** Release hardening, regression resolution, preview verification, production release  
**Date:** 2026-11-29  
**Priority:** P0 release task  
**Authorized outcome:** Complete the Aquarium Utility Suite release and deploy to production **only after every release gate in this task is satisfied**. The user explicitly authorized OpenCode to continue through production deployment; do not stop at a preview candidate if all gates pass.

---

## 0. Mission and current known state

Finish the four-tool Aquarium Utility Suite, close all release blockers, verify the actual Vercel Preview deployment, merge/release using the repository's established release process, and deploy to production with post-deploy verification.

### Current candidate (reported; independently verify before acting)
- Branch: `feat/aquarium-utility-suite-2026-11-29`
- Candidate commit: `39d2314f7a215f1d8f5d838e265b09d3a4bb95e3`
- Preview deployment ID: `8139865041`
- Preview URL: `https://aqua-mind-blog-c10z805dh-xing-zhuang-s-projects.vercel.app`
- Preview access currently reported as `302 -> Vercel SSO`; direct preview QA was blocked.
- Production commit reported as `e4234d1`; production must remain unchanged until release gates pass.
- New tests reported: `111/111` pass.
- `tsc --noEmit`: 0 errors; lint: 0; production build: pass; existing SEO checks: `44/44` pass; `git diff --check`: pass.
- Full suite reported: `789 passed / 5 failed (794)`; described as 5 baseline failures plus `search.test.ts` import error. This description is **not accepted without evidence**; determine exact failures and whether any are regressions.
- Local browser QA reported at `localhost:3001`, dev and production-mode; mobile widths 320, 360, 390, 768, 1024, 1440 with no horizontal overflow.

### Implemented scope (do not reimplement without a demonstrated defect)
1. Aquarium SOS: extend `/problems/diagnose`, symptom-first deterministic screening, urgent-first/safe-first.
2. Fish Compatibility Checker: canonical `/tools/compatibility-checker`, published Sanity species data, missing data as unknown.
3. Water Test Interpreter: `/tools/aquarium-water-test-interpreter`, freshwater/saltwater/brackish context, unit conversions and guarded NH3 estimate.
4. Setup Cost Planner: `/tools/aquarium-setup-cost-calculator`, US/USD dated price snapshot, source/provenance, estimate/limited labels.

Tank Builder and AquaMind Tank Passport are separate projects and explicitly **out of scope**. Do not implement, modify, or integrate them in this release.

### Existing reports/evidence (inspect and reconcile)
- `report/aquarium-utility-suite/PHASE_0_AUDIT.md`
- `report/aquarium-utility-suite/IMPLEMENTATION_REPORT.md`
- `report/aquarium-utility-suite/QA_MATRIX.md`
- `report/aquarium-utility-suite/evidence/`

Read the original implementation specification if present:
- `AQUAMIND_AQUARIUM_UTILITY_SUITE_IMPLEMENTATION_SPEC_2026-11-29.md` (or its repository copy)

Use current repository code and current production state as source of truth; the report above is a starting snapshot, not proof of current state.

---

## 1. Non-negotiable safety and repository rules

1. Start with `git status --short --branch`, `git worktree list`, current branch, HEAD, and remote status. Save a baseline snapshot in the release report.
2. Confirm the candidate branch and commit. If the branch/commit differs, identify why and update the report; do not blindly reset or cherry-pick.
3. **Preserve all unrelated worktrees and uncommitted changes.** Known unrelated worktrees reportedly have 74 active entries and SEO/CWV/Sanity/release 0 entries. Re-check; do not assume.
4. Do not run destructive commands: no `git reset --hard`, `git clean -fd`, force push, deleting branches/worktrees, or overwriting user changes.
5. Do not amend/rewrite existing commits. Create focused commits for release fixes. Do not commit secrets, `.env*`, credentials, tokens, generated private data, or browser profiles.
6. Do not change unrelated SEO/CWV/Sanity/release work except a clearly demonstrated release blocker; if touching it, document exact reason and scope.
7. No blanket suppression: do not disable tests, remove tests, skip failing suites, loosen assertions, add broad `eslint-disable`, mask build output, or treat exit code 0 from a wrapper as success when underlying checks failed.
8. Maintain aquarium welfare/safety language. No medical/veterinary diagnosis or medication prescription. Unknown data must remain unknown. No fabricated compatibility, price, citations, or live availability.
9. Do not add analytics providers or transmit user-entered readings, symptoms/free text, livestock selections, or budget edits. Preserve privacy behavior.
10. Production deployment is authorized **only after all gates pass**. If a critical gate cannot be satisfied (e.g. Preview remains inaccessible, production smoke fails, unexpected baseline/regression cannot be resolved), stop before production and provide a precise blocker report. Do not ask for approval again if all gates pass.

---

## 2. Phase 0 — Baseline, scope and release safety audit

- Verify branch, commit, remotes, worktrees, working tree, package manager, Node/Next versions, environment configuration, deployment project and production target.
- Confirm candidate is based on the currently deployed production lineage and inspect `git diff <production-base>...HEAD` plus changed-file list.
- Check whether generated route/sitemap counts and route names match actual code.
- Inspect all existing reports and evidence; identify stale or contradictory statements.
- Verify no secrets were introduced into source, logs, screenshots, reports, Git history, client bundles, or public environment variables.
- Confirm Sanity queries only published documents and have robust null/reference handling, caching/revalidation appropriate to existing site architecture, and no draft leakage.
- Record baseline commit, candidate commit, exact commands, timestamps, results, and environment in `report/aquarium-utility-suite/RELEASE_READINESS_REPORT.md`.

**Exit:** cleanly understood diff and release lineage; unrelated work preserved; no secret or scope issue.

---

## 3. Phase 1 — Resolve full test suite failures rigorously

Run the complete test suite from a clean, documented environment and capture raw output. Identify all five reported failures by exact test name, assertion/stack, and failure class. Investigate `search.test.ts` import error separately.

### Required comparison
- Determine the exact production/base commit that represents the reported baseline.
- Run the same test command against that baseline in an isolated temporary worktree or equivalent non-destructive checkout. Do not modify the user's active worktree.
- Use identical runtime, lockfile, environment variables, and command where possible.
- Compare failing tests and root causes, not merely counts.

### Resolution policy
- If failure is introduced by this candidate: fix it.
- If failure is a pre-existing defect in touched code or blocks reliable release validation: fix it unless a narrowly scoped, well-supported reason makes it unsafe; then stop and report.
- If genuinely unrelated and pre-existing: document proof, exact baseline result, issue/stack, and why it cannot affect release. Do not claim full suite is green; mark as verified baseline debt and assess whether release policy permits it. Prefer fixing the `search.test.ts` import error if it is a test harness/path issue and safe.
- Never reduce coverage or remove meaningful tests to obtain a pass.

Run and report:
- Full test suite (all tests, no filtering)
- New utility tests: compatibility, water, SOS, budget, UI
- Existing SEO checks (44 checks or current equivalent)
- `tsc --noEmit`
- lint
- `git diff --check`

**Exit:** zero candidate-introduced failures; full suite green if feasible. Any accepted pre-existing failure must be independently proven and explicitly classified, not hidden.

---

## 4. Phase 2 — Functional, data and safety review of each utility

Review the actual source, not just screenshots. Fix all defects found.

### 4.1 Aquarium SOS — `/problems/diagnose`
- Confirm urgent signs trigger safe-first actions immediately, before optional questions.
- Ensure urgent rules have priority over lower-risk matches and no contradictory advice is shown.
- Review all 20+ deterministic rules for coverage, precedence, confidence (`strong/possible/limited`), false positives, and rule explanations.
- Validate `why matched`, next checks, safe actions, do-not-do, source links, escalation and restart behavior.
- Canonical problem links must only be emitted when title/slug mapping is verified; never fuzzy-link to an unrelated condition.
- No diagnosis, medication/dosing instructions, or unsafe treatment recommendation.
- Check keyboard operation, screen reader labels, focus order, mobile readability, and state reset.

### 4.2 Compatibility — `/tools/compatibility-checker`
- Confirm Sanity query excludes drafts and reads only published species.
- Verify GROQ references are dereferenced/handled correctly and query limits/pagination do not silently truncate the species catalog.
- Check hard conflicts cannot be overridden by positive scores; unknown values never count as compatible.
- Verify adult size, predation, temperament, water type, temperature, pH, GH, schooling/group needs, tank volume and footprint where data exists.
- Check pairwise and whole-tank evaluation, 2–8 species limit, duplicate selections, missing species, stale/empty dataset, and loading/error states.
- Coverage must communicate field/data completeness, not imply biological certainty.
- Test representative species with known conflict, known caution, no known conflict, and insufficient data. Ensure verdict copy distinguishes “no known conflict” from “compatible”.

### 4.3 Water Test Interpreter — `/tools/aquarium-water-test-interpreter`
- Validate freshwater, marine and brackish context, tank stage, units, allowed input ranges, precision and invalid values.
- Verify C/F, nitrate `NO3`/`NO3-N`, nitrite `NO2`/`NO2-N`, SG/ppt conversions and labels.
- Verify species ranges are compared separately and never averaged into a false target range.
- Verify NH3 estimation is freshwater-only and uses correct temperature/pH/TAN basis; prevent display for saltwater/brackish and show uncertainty/limitations.
- Ensure “urgent review” and parameter bands are cautious screening, not universal ideal ranges or diagnosis.
- Check each result includes reason, next checks, safe action and relevant source where applicable.
- Test missing parameters, zero, boundary values, extreme/invalid inputs, conflicting context, and reset.

### 4.4 Setup Cost Planner — `/tools/aquarium-setup-cost-calculator`
- Verify all catalog prices have retailer/source URL, captured date, currency/region, sale flag and confidence/availability label.
- Validate sale prices are not mixed into regular-price median; stale prices are visibly marked; no unsupported “current price” claims.
- Confirm US/USD scope and local override are obvious. Do not imply Vietnam or global prices.
- Audit low/median/high math, quantity, owned items, price override, kit bundle double-counting, required/optional equipment, startup/recurring separation and electricity formula.
- Heater duty cycle must be clearly an estimate; wattage alone is not actual consumption.
- Explicitly label exclusions (tax, shipping, livestock, etc.) and limited marine/reef coverage.
- Test 10-gallon kit scenario, 20 L default, owned items, duplicate equipment, zero/negative/large quantity, invalid override, empty catalog and stale prices.
- Check no broken retailer links and no fake stock/availability.

### Shared UI/UX and accessibility
- Consistent page title, intro, primary action, result hierarchy, explanatory content, related links and clear reset/edit path.
- Loading, empty, error, partial-data, stale-data and no-result states are intentional and accessible.
- No horizontal overflow at 320/360/390/768/1024/1440 widths.
- Keyboard-only interaction; visible focus; semantic headings; labels; contrast; reduced motion; touch targets.
- Ensure no console errors, hydration mismatch, React key warnings, uncaught exceptions, or broken images.

**Exit:** each utility passes source-level logic review and regression tests; all safety-critical cases verified.

---

## 5. Phase 3 — SEO, routes, sitemap and content quality

- Verify all four canonical routes and tools hub links; do not create duplicate route aliases.
- Confirm canonical URLs, metadata title/description, OG/Twitter metadata, robots directives, structured data where appropriate, breadcrumb consistency, internal links and 404 behavior.
- SOS remains aligned with existing `/problems/diagnose` architecture; problem canonical links must be accurate.
- Verify sitemap generated from production build: expected current URL count, no duplicate URLs, no preview/localhost URLs, no draft routes, no query-string states, and all intended utility pages included.
- Verify sitemap count is explainable (reported 591 local URLs; do not hardcode this if the real count differs legitimately). Compare against production baseline and explain additions/removals.
- Check `robots.txt`, sitemap index/location, canonical host and trailing slash policy against current site conventions.
- Ensure tool interaction states are not separately indexable and no thin/duplicated SEO content was introduced.
- Run all existing SEO checks and relevant route tests.

**Exit:** no unintended SEO regressions, correct canonical/sitemap behavior, all intended pages discoverable.

---

## 6. Phase 4 — Browser QA and Preview access resolution

### Local production QA
- Build from the exact release candidate commit.
- Run production-mode server on port **3001** (verify port availability first; do not kill unrelated processes blindly).
- Test all four tools using real browser interaction at desktop and mobile breakpoints.
- Capture screenshots and browser console/network logs; check 404/500, failed Sanity requests, hydration and runtime errors.
- Repeat core flows from a fresh session and after refresh/direct route load.

### Preview QA — mandatory before production
Preview currently redirects to Vercel SSO. Resolve this through the authorized project workflow:
- Check deployment protection settings and team-approved Preview access method.
- Use existing authenticated browser/session if available; do not export or expose credentials/cookies.
- If an authorized preview bypass/token mechanism exists, use it securely and do not commit it or include it in logs.
- Confirm Preview deployment corresponds to the candidate commit and inspect deployment logs/build output.
- Run the same smoke flows on the actual Preview URL, not only local.

If Preview cannot be accessed safely, **do not deploy production**. Record the exact SSO block and what access/configuration is needed; do not weaken production security or make Preview public without authorization.

### Minimum browser scenarios
1. SOS urgent gasping -> emergency low oxygen safe-first content.
2. SOS non-urgent symptom -> questions, confidence and verified canonical links.
3. Compatibility Black Neon Tetra + Harlequin Rasbora, 100 L -> expected Caution; check coverage and explanation.
4. Compatibility hard conflict and insufficient-data cases.
5. Water sample 25°C, pH 7.2, ammonia/TAN 0.5, nitrite 0, nitrate 10 -> verify displayed result, NH3 estimate and units against engine calculation; do not blindly rely on prior screenshot.
6. Saltwater/brackish water -> no freshwater NH3 estimate.
7. Budget 20 L freshwater -> verify current computed low/median/high and monthly/electricity values; previous reported values `$299 / $578 / $1,277` are a regression reference only, not a hardcoded expected result if catalog changes.
8. 10-gallon kit avoids duplicate components.
9. Direct route load, refresh, browser back/forward, reset, narrow mobile width.
10. All external source/retailer links open correctly and have appropriate rel/target policy.

**Exit:** actual Preview verified for candidate commit, no release-blocking browser/runtime/accessibility issues.

---

## 7. Phase 5 — Performance, reliability and security

- Run production build and review bundle/build warnings.
- Check page performance and avoid unnecessary client bundle growth; lazy-load only where appropriate and do not harm SEO/initial usability.
- Verify caching/revalidation for published Sanity species and price catalog; handle Sanity outage/rate limits gracefully.
- Confirm no draft content, API token, server secret, personal data or internal debug output leaks to client.
- Validate user input is bounded and sanitized; no unsafe HTML rendering; no untrusted URL navigation.
- Verify analytics remain privacy-safe: do not send test readings, symptom free text, selections or price overrides.
- Confirm server routes/components do not fail if Sanity returns null, empty data, unexpected fields, or partial references.
- Run dependency/security checks available in the repository; do not update unrelated dependencies merely for noise. Fix critical/high issues introduced or directly affecting release.

**Exit:** no critical security/privacy issue, production runtime resilient to empty/partial upstream data.

---

## 8. Phase 6 — Commit and release preparation

- Make focused fixes on the candidate branch only.
- After each fix batch, run targeted tests; before release run the full required suite again.
- Review complete final diff and generated files. Ensure no debug code, temporary screenshots outside intended evidence, secrets, or unrelated changes.
- Commit with descriptive messages. Push the release branch using normal non-force workflow.
- Update `IMPLEMENTATION_REPORT.md`, `QA_MATRIX.md`, and create/update `RELEASE_READINESS_REPORT.md` with:
  - final branch and commit SHA;
  - exact baseline and candidate comparison for test failures;
  - commands and exit codes;
  - Preview deployment ID/URL and access method;
  - browser scenario results/screenshots;
  - sitemap/SEO results;
  - known limitations and accepted pre-existing debt;
  - explicit release gate checklist.
- Confirm deployment is built from the final tested commit, not an earlier SHA.

**Exit:** final release commit is pushed, reviewable, and every required gate has evidence.

---

## 9. Phase 7 — Production deployment (authorized when gates pass)

The user authorized deployment to production as the task's final outcome. Do not stop at Preview when all gates are green.

Before deployment, verify:
- all safety, regression, full suite, type, lint, build, SEO and browser gates pass;
- actual Preview is accessible and verified;
- final commit SHA equals the tested candidate;
- production target/project/domain is the intended AquaMind blog;
- no unrelated release or worktree changes are included.

Then:
1. Follow the repository's established release strategy (PR/merge to production branch or approved Vercel production deployment). Do not invent a new release flow.
2. Merge/promote only the reviewed Aquarium Utility Suite release commit; preserve unrelated branch/worktree changes.
3. Deploy to production using the normal authorized Vercel workflow.
4. Record production deployment ID, commit SHA, URL/domain, status, and timestamp.
5. Verify deployment is ready/successful and production commit changed as expected.
6. Run post-deploy smoke tests against the live production domain:
   - home/tools hub and all four utility routes return successful responses;
   - no 404/500 or client runtime errors;
   - SOS urgent-safe flow;
   - compatibility published data loads and unknown handling works;
   - water freshwater and marine guard work;
   - budget calculator renders with provenance/limitations;
   - canonical/sitemap/robots are correct and include intended routes;
   - mobile layout does not overflow.
7. Inspect deployment/runtime logs and Vercel health for a reasonable observation window. If a release-blocking regression appears, use the repository's documented rollback/revert procedure immediately and document it. Do not force-reset Git history.

**Exit:** production deployment is healthy, live smoke tests pass, release evidence is complete.

---

## 10. Final Definition of Done

Task is complete only when:
- [ ] Four tools are fully implemented within agreed scope; Tank Builder/Passport untouched.
- [ ] Candidate-introduced test failures = 0; full suite result accurately reported with proven baseline classification if any failure remains.
- [ ] `tsc --noEmit`, lint, production build, `git diff --check` pass.
- [ ] Existing SEO checks pass; sitemap/canonical/robots verified.
- [ ] All four tools pass functional, safety, accessibility and responsive browser QA.
- [ ] Actual Vercel Preview for final commit is accessible and verified.
- [ ] Final commit SHA matches the tested/released SHA.
- [ ] Production deployment completed under normal workflow.
- [ ] Post-deploy production smoke tests pass.
- [ ] Reports/evidence updated, including production deployment ID and final URL.
- [ ] Unrelated worktrees/changes remain preserved.

## 11. Stop conditions — do not deploy

Stop before production and report a clear blocker if any of the following occurs:
- Preview remains inaccessible due to SSO and cannot be safely tested;
- candidate introduces unresolved test failures or unexplained baseline failures;
- SOS/water safety logic has a critical uncertainty or unsafe result;
- published Sanity data leaks drafts or compatibility logic falsely treats missing data as safe;
- production build/deployment target is ambiguous;
- unrelated worktree changes would be included or overwritten;
- secret/privacy/security issue is found;
- post-deploy smoke test fails (then rollback/revert using established procedure).

Do not mark the task “complete” merely because local build passes. If blocked, provide exact blocker, evidence, safe next action, and leave production unchanged.

---

## 12. OpenCode execution instructions

Work autonomously through the phases in order. Inspect the repository before making changes. Reuse existing implementation and tests; fix the root cause rather than layering workarounds. Keep the release report updated as work proceeds. Run the full gate after the final code change, verify the exact final Preview commit, and proceed to production only when the Definition of Done is satisfied. The user has already authorized production deployment conditional on these gates; no additional confirmation is needed for a routine successful release.
