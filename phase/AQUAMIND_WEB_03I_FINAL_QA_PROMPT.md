# AQUAMIND WEB-03I — Final Internal Linking QA & Remediation Plan

## Mission

Execute the final **WEB-03I QA phase** for the AquaMind internal-linking initiative (WEB-03A through WEB-03H).

This phase is an evidence-based, **read-only final QA and remediation-planning pass**. It must verify the implemented work, inspect the outstanding findings, and produce a prioritized remediation plan. It must not silently turn into a code-fix, Sanity-mutation, URL-policy, sitemap-policy, or deployment phase.

## Mandatory project rules

1. Follow all repository SPEC/preflight gates in their documented order. Stop immediately on any `FAIL` or `BLOCKED`; do not work around a failed gate.
2. Read and respect:
   - `report/AQUA_BLOG_CURRENT_STATE.md`
   - `report/AQUAMIND_WEB_03_CHECKPOINT.md`
   - `report/AQUAMIND_WEB_03A_INTERNAL_LINK_CURRENT_STATE.md` (or the exact report filename present)
   - `report/AQUAMIND_INTERNAL_LINK_MATRIX.md`
   - `report/AQUAMIND_WEB_03C_RELATIONSHIP_MODEL.md`
   - `report/AQUAMIND_WEB_03D_RELATIONSHIP_COMPONENTS.md` (or exact report filename present)
   - `report/AQUAMIND_WEB_03E_HUB_CONNECTIVITY.md`
   - `report/AQUAMIND_WEB_03F_PROBLEM_TOOL_LOOP.md`
   - `report/AQUAMIND_WEB_03G_ENTITY_CONNECTIVITY.md`
   - `report/AQUAMIND_WEB_03H_ORPHAN_DETECTION.md`
   - Any relevant SPEC, architecture, test, and workflow documents referenced by the current-state report.
3. The reports may use slightly different filenames. Locate the actual files; do not assume a filename if it is not present.
4. Database V1 is frozen. No schema changes.
5. **No Sanity writes or content mutations.**
6. **No publish or draft-status changes.**
7. **No commit, push, merge, deploy, production write, or branch/worktree cleanup.**
8. Do not modify application code, tests, configuration, routes, metadata, sitemap generation, content, or reports until the read-only audit is complete. Report updates are allowed only after all checks have been performed, and only to record evidence/results.
9. Do not touch the root checkout's pre-existing dirty state. Use the established worktree only.
10. Do not claim a check passed unless it was actually run and its output recorded.
11. Preserve existing user work and WEB-03C through WEB-03H carry-over changes.
12. If a required permission or external evidence is missing, record `BLOCKED / NEEDS APPROVAL`; do not infer approval.

## Known baseline and inherited state

Use these as starting facts to verify, not as substitutes for fresh checks:

- Production baseline commit: `56d3bde6e0fe0833dc134c3f62a62084e8907eec`.
- WEB-03C through WEB-03H were implemented in `tmp/core-impl-worktree`, with uncommitted work carried forward. Last known state: HEAD remained at `56d3bde`; worktree had 37 entries.
- WEB-03A–03H were accepted as completed phases; WEB-03I had not yet started.
- WEB-03H crawled 589 rendered pages and audited 597 resources across 14 families:
  - 566 indexable resources; 31 excluded.
  - 221 connected (at least two contextual inbound links), 255 hub/index discoverable, 90 weakly connected.
  - 0 true orphans; 0 sitemap-only resources.
  - All 566 indexable routes returned HTTP 200.
  - Sitemap contained 579 URLs; 558/566 indexable resources were included.
- WEB-03H findings requiring final verification:
  1. Three malformed internal links on `/posts/why-is-my-aquarium-nitrate-always-high`, resolving to `/posts/www.aquamind.life/posts/...` and returning 404.
  2. `/collections` and eight `/collections/*` setup collection routes were reachable from hubs but absent from sitemap.
  3. `/styles` returned 404; style pages were reachable through `/inspiration`.
  4. Four duplicate link instances across three routes: `/collections/low-tech-planted`, `/setup-planner`, `/problems/diagnose`.
  5. Breadcrumb and relationship-component accessibility needed review.
  6. 90 resources were weakly connected; patterns included species, corals, invertebrates, style hubs, and Inspiration records.
  7. Coral content still had no `relatedPosts` relationships; do not add generic freshwater links to solve this.
  8. One malformed post slug remained excluded: post `_id` `29185395-aafd-44b6-bb37-3f489d604a56`. Do not repair or replace it.
- WEB-03G had an approved Sanity mutation set of 38 rows already applied and verified. Do not repeat or expand those mutations.
- Full test suite historically had five known test failures plus one suite error. Re-run and compare; do not label them new regressions without evidence.

## Phase 0 — Preflight and safety

1. Confirm repository, branch, worktree path, HEAD, upstream relationship, and worktree status.
2. Confirm `tmp/core-impl-worktree` is the intended worktree.
3. Confirm root checkout status and record it without modifying it.
4. Confirm current baseline and whether upstream/main or production has moved since the known baseline.
5. Inventory all uncommitted changes and map them to WEB-03C–03H carry-over. Do not discard, reset, stash, rebase, or clean anything.
6. Read the current SPEC gate instructions and execute them in order.
7. If any gate fails or is blocked, stop and produce a concise blocker report. Do not proceed to later phases.

## Phase 1 — Regression and implementation integrity

Read the WEB-03A–03H reports and matrix. Verify that the current worktree still contains the accepted implementation and no accidental scope expansion.

Run, where supported by repository scripts:
- Focused relationship-model tests.
- Focused article relationship component tests.
- Focused hub connectivity tests.
- Focused problem/tool relationship tests.
- Focused entity connectivity tests.
- Full test suite.
- TypeScript/type checks.
- Lint.
- Production build.

For every command, record exact command, exit code, test totals, and relevant output. Compare full-suite failures with the known historical baseline:
- Historically: 564 tests, 559 passing, five known failures and one suite error.
- Identify each failure by exact test/suite name and determine whether it is unchanged, fixed, or new.
- If the current repository test count differs, explain why from actual evidence.
- Do not modify tests or production code to make the suite green.

Inspect the WEB-03C–03G behavior against the approved architecture:
- Article → Article: explicit `post.relatedPosts` first; category fallback only if explicit targets yield zero valid targets; never additive.
- Article → Entity and Article → Problem: reverse references, displayed as separate labeled groups.
- Article → Tool: `tool.relatedPosts` source.
- Article → Learning Path: actual membership in `collection.steps[].post`.
- Tool → Problem: `problem.relatedTools`.
- Tool → Guide: `tool.relatedPosts`; static fallback only for routes without Sanity Tool documents.
- Cross-module dedupe and empty-module suppression.
- Category links use `/category/<slug>` and exclude empty categories.
- No new schema fields or unapproved relationship rules.

## Phase 2 — Recheck the six outstanding QA areas

### 2.1 Three malformed nitrate article links

Inspect the rendered route and source data for:
`/posts/why-is-my-aquarium-nitrate-always-high`

Verify:
- Exact malformed hrefs and their count.
- Whether each target still returns 404.
- Whether the malformed value originates in Sanity content, rendering logic, or another source.
- Whether `sanitizeInternalHref` is expected to reject or normalize the value in the current implementation.
- Whether the issue can be fixed safely in code or requires a specific Sanity content edit.

Do not edit Sanity or code. Record the exact proposed fix location and the minimum required approval.

### 2.2 Sitemap coverage for collections

Inspect:
- `/collections`
- All eight setup collection routes identified by WEB-03H.
- Current sitemap generation logic and current sitemap output.
- Robots/indexability/canonical behavior for each route.
- Whether these pages are intended to be indexable under current project policy.

Do not add routes to the sitemap or change indexability. Classify each route as:
- Should be included (evidence-backed recommendation),
- Should remain excluded (evidence-backed recommendation), or
- Needs product/SEO decision.

Clearly distinguish technical discoverability from an approved indexing decision.

### 2.3 `/styles` route

Verify current behavior of `/styles`, the style detail routes, and `/inspiration`.
Determine whether `/styles` is:
- An intentionally retired route,
- A missing hub/index route,
- A stale internal link,
- Or an unresolved route-policy decision.

Check inbound links, sitemap status, canonical/noindex behavior, and route conventions. Do not create, redirect, or change the route. Provide options and trade-offs.

### 2.4 Four duplicate link instances

Recheck the four duplicate link instances reported across:
- `/collections/low-tech-planted`
- `/setup-planner`
- `/problems/diagnose`

For each duplicate, record:
- Source route and component/section.
- Repeated target href.
- Whether duplicates are in the same module or across modules.
- Whether the repetition is meaningful navigation or redundant.
- Whether it violates the current dedupe priority.

Do not remove links. Recommend the narrowest safe resolution.

### 2.5 Accessibility

Audit breadcrumbs and relationship components, including:
- Accessible names for breadcrumb navigation landmarks.
- Home icon accessible name.
- Heading hierarchy and meaningful section labels.
- Link text clarity and distinguishability.
- Keyboard focus visibility and keyboard navigation.
- Semantic grouping and list markup.
- Empty modules not rendered.
- No duplicate IDs or invalid ARIA references.
- Mobile layout at 390px, with no horizontal overflow.

Use automated checks where available and manual inspection for semantic/keyboard behavior. Record the exact routes and components checked. Do not make accessibility fixes in this phase.

### 2.6 Regression of internal-link graph and crawl

Re-run the WEB-03H crawl/inventory methodology if available. If the original script is missing or no longer reproducible, state that clearly and document the closest reproducible alternative.

Report:
- Total rendered pages and resources by family.
- Indexable vs excluded counts.
- HTTP status coverage.
- Contextual inbound-link distribution.
- True orphans and sitemap-only resources.
- Sitemap inclusion coverage.
- Broken internal links.
- Duplicate links.
- Query-only and fragment-only links.
- Stored Sanity inbound relationship references and unresolved targets.
- Weakly connected resource families and any material change from WEB-03H.

Do not invent parity with WEB-03H if methodology or crawl scope differs. Explain differences.

## Phase 3 — Risk and remediation plan (no execution)

Create a prioritized remediation register with one row per distinct issue:

Required columns:
- ID
- Finding
- Evidence / affected route(s)
- Root cause (confirmed / likely / unknown)
- User impact
- SEO / accessibility impact
- Proposed minimal remediation
- Change surface (code / Sanity / route / sitemap / policy / editorial)
- Risk
- Required approval
- Dependencies
- Verification criteria
- Priority (P0–P3)

Separate the register into:
1. Safe code-only candidates that could be handled in a later approved phase.
2. Sanity/content changes requiring explicit row-level approval.
3. URL, redirect, canonical, sitemap, or indexability decisions requiring separate approval.
4. Editorial/content opportunities requiring user/editorial input.
5. Known pre-existing test failures and unrelated technical debt.

Do not group separate approval decisions into one broad approval request.

## Phase 4 — Deliverables and report updates

Create or update:
- `report/AQUAMIND_WEB_03I_FINAL_QA.md`
- `report/AQUAMIND_WEB_03_CHECKPOINT.md`
- `report/AQUA_BLOG_CURRENT_STATE.md`

The final QA report must include:
1. Executive status: PASS / PASS WITH FINDINGS / BLOCKED.
2. Preflight results and baseline.
3. Exact worktree state before and after.
4. Regression command log and outcomes.
5. Results for each of the six QA areas.
6. Updated crawl/link-graph metrics and comparison to WEB-03H.
7. Prioritized remediation register.
8. Explicit list of actions not taken.
9. Any evidence gaps and approvals needed.
10. A clear recommendation for the next separately approved phase.

Update the checkpoint/current-state files only with verified facts. Preserve historical records; do not rewrite earlier phase outcomes.

## Definition of Done

WEB-03I is complete only when:
- All preflight gates pass.
- WEB-03A–03H implementation integrity has been checked.
- Regression commands and outcomes are recorded.
- All six outstanding QA areas are rechecked or explicitly marked blocked with reasons.
- Crawl/link-graph comparison is documented, or reproducibility limitations are explicit.
- Every finding has a disposition and approval requirement.
- Reports/checkpoints/current state are updated.
- No code, test, config, route, URL, sitemap, metadata, or Sanity content was changed.
- No commit, push, merge, deploy, or production mutation occurred.

## Stop conditions

Stop and report `BLOCKED` if:
- Any mandatory SPEC gate fails.
- The intended worktree cannot be safely identified.
- Existing user changes cannot be distinguished from phase carry-over.
- A check would require Sanity mutation, production mutation, or an unapproved URL/indexing change.
- Required source data or scripts are unavailable and a reliable alternative cannot be established.

## Final response format

Return:
1. **WEB-03I status** — PASS / PASS WITH FINDINGS / BLOCKED.
2. **What was verified** — concise bullets with concrete counts.
3. **Outstanding findings** — prioritized.
4. **Changes made** — should state “none” for application code, tests, Sanity, routes, sitemap, URLs, commit/push/deploy.
5. **Reports updated** — exact paths.
6. **Next approval needed** — list each distinct decision separately.

Do not begin a remediation phase automatically. Wait for explicit user approval after presenting the final QA report.
