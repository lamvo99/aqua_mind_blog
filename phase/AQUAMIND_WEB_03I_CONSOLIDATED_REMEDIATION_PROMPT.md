# AQUAMIND WEB-03I — CONSOLIDATED REMEDIATION & FINAL VALIDATION

## Mission
Complete one consolidated remediation pass for the remaining actionable WEB-03I findings. Inspect the current repository state, plan internally, implement all safe in-scope fixes, run comprehensive validation, update project reports, and deliver one evidence-based final report. Do not split the work into separately reported micro-tasks or stop after each component.

This is an execution task, not permission to make product/SEO policy decisions or perform production release actions.

## Required source documents
Read these current worktree documents before changing anything:
- `report/AQUAMIND_WEB_03I_FINAL_QA.md`
- `report/AQUAMIND_WEB_03I_BATCH_1_REMEDIATION.md`
- `report/AQUAMIND_WEB_03_CHECKPOINT.md`
- `report/AQUA_BLOG_CURRENT_STATE.md`
- `report/AQUAMIND_WEB_03H_ORPHAN_DETECTION.md`
- `report/AQUAMIND_INTERNAL_LINK_MATRIX.md`
- `report/AQUAMIND_INTERNAL_LINK_CURRENT_STATE.md`

If a listed file is absent, locate the latest corresponding report and record the discrepancy. Do not fabricate source findings.

## Baseline and worktree safety
Known historical baseline (verify, do not assume):
- Production / `origin/main`: `56d3bde6e0fe0833dc134c3f62a62084e8907eec`.
- Worktree: `tmp/core-impl-worktree`.
- WEB-03I Batch 1 completed successfully.
- Worktree previously had 39 entries, including approved WEB-03C through WEB-03I carry-over changes.
- Root checkout has a separate pre-existing dirty state and must remain untouched.

Mandatory safeguards:
1. Work only in `tmp/core-impl-worktree`.
2. Do not switch branches, reset, clean, stash, rebase, cherry-pick, or overwrite existing work.
3. Preserve every WEB-03C through WEB-03I change.
4. Do not touch the root checkout or its pre-existing dirty files.
5. Capture before-state: branch, HEAD, upstream relationship, status including untracked files, diff stat, and changed-file list.
6. Compare against before-state at the end and explain every added/modified/deleted file.
7. No commit, push, deploy, release, or production mutation.
8. No Sanity writes, schema changes, editorial content changes, publication changes, or document mutations.
9. If an action risks data loss or requires an unresolved product decision, do not perform it. Continue independent safe work and report the blocker.
10. Never claim a check passed unless its command and result are recorded.

## Scope A — Remaining duplicate-link findings
WEB-03I reported four cross-module duplicate link instances on:
- `/hubs/planted-tank`
- `/start-here`
- `/tools/diagnostic`
- `/hubs/aquarium-problems`

Reproduce each finding against the current implementation. Decide whether each is genuinely redundant to users or an intentional repeat in distinct navigational contexts.

For genuine duplicates:
- Fix at the narrowest shared component/data-selection layer.
- Preserve useful navigation and module hierarchy.
- Do not remove links merely to force a zero count.
- Add regression tests for exact route/module cases.
- Ensure no regression to article-page deduplication or relationship selectors.

For intentional repeats, leave unchanged and document why.

## Scope B — Accessibility remediation
Verify the Batch 1 breadcrumb Home accessible-name fix remains intact. Re-run accessibility checks and inspect remaining WEB-03I findings, including:
- Contrast findings in metadata.
- Heading-order findings in author/footer regions.
- Global search button accessible name.
- Any other unnamed interactive controls or invalid ARIA relationships found in a fresh audit.

Implement safe, global, reusable fixes for genuine application-owned defects. Avoid arbitrary redesign or unsubstantiated brand changes. For contrast, make the smallest token/component adjustment that meets the relevant WCAG criterion while preserving the visual system.

Do not modify vendor content or suppress rules to make the report green. Document false positives/out-of-control findings with evidence. Add/update automated tests where practical. Run axe or the repository’s existing equivalent against representative routes and report exact coverage and rule counts.

## Scope C — Internal-link and crawl regression
Re-run the WEB-03H/03I crawl and validate:
- Broken internal links, including the nitrate article links fixed in Batch 1.
- Duplicate internal links, distinguishing same-module duplicates from intentional cross-module repeats.
- Query-only links and fragment-only links.
- Unresolved stored references.
- Indexable resources and true orphans.
- Sitemap coverage.

Do not change editorial content or Sanity data. If a malformed Sanity URL or broken content link is found, report its document/route and exact evidence; do not patch Sanity.

Verify existing WEB-03C through WEB-03I relationship behavior:
- Explicit `post.relatedPosts` primary; category fallback only when explicit targets yield no valid result.
- Entity/problem reverse-reference relationships.
- Tool relationship source precedence and static fallback restrictions.
- Learning-path membership links.
- Category links use `/category/<slug>` and exclude empty categories.
- Cross-module and article relationship deduplication rules.

## Scope D — Sitemap and `/styles` policy investigation ONLY
These findings require product/SEO decisions and are NOT approved for implementation:

1. `/collections` and its eight child collection routes are reachable/indexable but absent from the sitemap.
2. `/styles` index returns 404 while style detail routes are reachable from `/inspiration`.

Perform read-only investigation and provide a concise decision brief for each:
- Current HTTP status, robots/indexability, canonical, internal discovery paths, and sitemap presence.
- Likely SEO/user implications supported by repository evidence.
- Recommended option and alternatives.
- Exact routes affected.
- Implementation risks or redirect/canonical consequences.

Do not add/remove sitemap URLs, change robots directives, canonical tags, create `/styles`, redirect routes, alter route indexability, or change URL structure. Wait for separate explicit approval.

## Scope E — Regression and build validation
Run at minimum:
- Focused relationship/component/accessibility tests.
- TypeScript checks.
- Lint.
- Production build.
- Full test suite.
- Local production-build route/crawl checks.
- Mobile viewport checks at 390px for affected pages.
- Accessibility checks for the representative route set.

Historical full-suite baseline: 565 tests, 560 passing, with 5 known failures across compare, compatibility, phase9-ux (2), and spec10n, plus a `search.test.ts` suite-level error. This is historical context only. Re-run and compare exact failure signatures; do not call failures pre-existing if signatures changed.

For failures:
- Determine whether introduced by this task or identical to the known baseline.
- Fix newly introduced failures within scope.
- Do not expand into unrelated legacy test repairs.
- Record exact commands, exit codes, counts, and failure names.

## Scope F — Reports and project state
Update relevant project records in the worktree:
- `report/AQUAMIND_WEB_03I_FINAL_QA.md` or create a clearly named consolidated remediation report linked from it.
- `report/AQUAMIND_WEB_03_CHECKPOINT.md`
- `report/AQUA_BLOG_CURRENT_STATE.md`

Do not overwrite historical findings. Append a clearly labeled remediation section with:
- Work completed and intentionally unchanged items.
- Files changed and rationale.
- Tests/checks with exact outcomes.
- Crawl/accessibility before/after comparisons where reproducible.
- Remaining blockers and required user decisions.
- Git/worktree state.
- Explicit confirmation no commit/push/deploy/Sanity write occurred.

## Acceptance criteria
1. All safe in-scope duplicate-link and accessibility defects fixed or individually justified as intentional/out-of-scope.
2. Batch 1 breadcrumb and Sanity link fixes remain valid.
3. WEB-03C through WEB-03I relationship behavior has no regression.
4. Broken-link, crawl, and accessibility results freshly measured and documented.
5. TypeScript, lint, production build, focused tests, and full suite run with exact results.
6. Sitemap and `/styles` policy-dependent areas remain unchanged and are explicit decision items.
7. No Sanity write, schema/content mutation, commit, push, or deploy occurred.
8. Existing worktree changes and root checkout state are preserved.

## Stop conditions
Stop implementation of an affected item and report it if:
- Baseline/worktree cannot be verified safely.
- A fix requires Sanity mutation, schema/content changes, URL/robots/canonical/indexability policy changes, or production action.
- Required dependency/environment is unavailable.
- Making a check pass would require suppressing a meaningful rule or weakening coverage.

Do not stop the whole task for an isolated policy-dependent finding; complete other independent safe scopes.

## Final response format
Deliver one consolidated report:
1. Overall result: PASS / PASS WITH FINDINGS / FAIL.
2. Baseline and safety: actual HEAD, branch, worktree, before/after status, root checkout untouched.
3. Implemented fixes: issue → root cause → fix → files → regression coverage.
4. Intentionally unchanged: duplicate links retained with rationale; policy-dependent sitemap/styles decisions; other blockers.
5. Validation: command, exit code, counts, exact known/new failures.
6. Crawl and accessibility: before/after metrics and route coverage.
7. Git/release state: explicit no commit/push/deploy.
8. Sanity/data state: explicit no writes or content/schema/publication changes.
9. User decisions required: concrete decisions, recommended option and consequences.
10. Next recommended action: one consolidated recommendation, not a new micro-task list.

Do not begin another WEB-03 phase. Do not create another batch sequence. Complete this single consolidated task and return the final evidence.
