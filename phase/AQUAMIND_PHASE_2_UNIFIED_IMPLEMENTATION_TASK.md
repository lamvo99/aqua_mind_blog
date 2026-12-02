# OpenCode Task — AQUAMIND DATABASE PHASE 2
## Unified implementation task: Discovery integrity, search coverage, Native Vietnam UX, listing accessibility, and filter URL SEO

Implement **AquaMind Blog — Database Phase 2** as one consolidated engineering task. Do not split the work into separately proposed batches or phases. Execute the complete in-scope task continuously, respecting the preflight, safety boundaries, dependencies, and verification requirements below.

This task authorizes application-code, test, and project-report changes within the scope below. It does **not** authorize Sanity mutations, schema changes, content publishing, commits, pushes, deploys, or production operations.

## 1. Mission and expected outcome

Improve discovery and listing integrity using the existing schema and existing content only.

The completed implementation must:
1. Fix filtered-listing hydration error React #418 and make filter state server-readable and stable.
2. Expand search to Problems, Inspiration, and Collections.
3. Make existing `origin` and `region` values searchable.
4. Improve Native Vietnam discovery while distinguishing native range from broader origin/distribution text.
5. Resolve known listing accessibility findings (contrast and heading order).
6. Apply a consistent SEO policy to query-filtered listing URLs.
7. Update tests, validation evidence, and project current-state/checkpoint reports.

Do not repeat Phase 1 discovery/audit work unless a specific implementation question cannot be answered from its reports or current code.

## 2. Mandatory preflight — verify before editing

Work from the intended implementation worktree, previously reported as `tmp/core-impl-worktree`.

The historical Phase 1 baseline was reported as:
- HEAD `b4a467b` (`origin/main`)
- clean worktree before and after Phase 1
- root checkout may contain a separate older dirty state

These are historical facts, **not assumptions**. Before editing:
1. Record actual repository root, branch, HEAD SHA, upstream relationship, and worktree status.
2. Confirm this is the intended isolated worktree. Do not switch branches, reset, clean, stash, or overwrite unrelated changes.
3. Confirm and read the relevant Phase 1 reports:
   - `report/AQUAMIND_DATABASE_COVERAGE_PHASE_1.md`
   - `report/AQUAMIND_DATABASE_DISCOVERY_UX_AUDIT.md`
   - `report/AQUAMIND_DATABASE_TAXONOMY_AND_SCHEMA_REVIEW.md`
   - `report/AQUAMIND_CONTENT_PLAN_RECONCILIATION.md`
   - `report/AQUAMIND_DATABASE_PHASE_1_IMPLEMENTATION_ROADMAP.md`
   - `report/AQUAMIND_DATABASE_COVERAGE_CHECKPOINT.md`
   - `report/AQUA_BLOG_CURRENT_STATE.md`
4. Inspect current routing, listing, search, metadata/robots/canonical, and accessibility implementation before designing changes.
5. Verify the baseline test command and reproduce or record known baseline failures before editing. Phase 1 reported 571 tests / 566 passing, with five known failures plus a `search.test.ts` suite error. Verify the current baseline; do not assume these exact counts.
6. Check whether `AQUAMIND_CONTENT_PRODUCTION_WORKFLOW(1).md` exists in the repository. It was available as a Project attachment but previously absent from the repository. Do not mark this task blocked solely because it is not repo-local.

If the actual worktree/branch/HEAD differs materially from the reported baseline, or unrelated user changes would be at risk, stop before editing and report `BLOCKED` with the exact reason and safe next step.

## 3. Scope of implementation

### A. Filtered listing integrity and hydration

Phase 1 found React hydration error #418 on filtered routes including:
- `/species?difficulty=...`
- `/corals?coralType=...`

Plain listing routes were reported to work.

Requirements:
1. Reproduce the failure on current code before changing it.
2. Inspect affected routes and other listing families sharing the same filter/query-state implementation. Extend the fix only where the same root cause is demonstrated.
3. Make query parameters the stable source of truth for filter state. Server rendering and client hydration must produce equivalent initial output.
4. Ensure direct navigation, refresh, browser back/forward, and filter changes preserve correct state.
5. Preserve existing filter semantics, sorting, pagination, and UX unless change is necessary to fix the defect.
6. Avoid client-only initial state, nondeterministic ordering, locale/time-dependent rendering, or post-hydration correction that causes flicker.
7. Add focused regression tests for affected listing families and direct-load/refresh behavior where supported.

Acceptance:
- No React #418 on affected filtered routes.
- Filtered content and selected controls are correct on first server-rendered response and after hydration.
- No regression to unfiltered listings or other listing templates.

### B. Search coverage expansion

Phase 1 reported that the search corpus covered five entity families, posts, and tools, but excluded Problems, Inspiration, and Collections. The Phase 1 roadmap calls for adding those three types.

Requirements:
1. Inspect search architecture, indexing/query strategy, type definitions, result rendering, and tests.
2. Add Problems, Inspiration, and Collections using existing published/public records and existing fields.
3. Index relevant `origin` and `region` values for entity types where those fields exist.
4. Preserve current ranking and type behavior as much as possible; adjust only as justified.
5. Ensure labels, links, and type identifiers are correct for each type.
6. Keep drafts and unpublished/private records excluded.
7. Do not add Categories unless current architecture already includes them in the approved search model and this requires no scope expansion. The Phase 1 roadmap specifically names Problems, Inspiration, and Collections.
8. Add tests proving:
   - a known Problem can be found by a relevant term (including `ammonia` where applicable);
   - published Inspiration and Collection records can be found;
   - `origin` and `region` terms find relevant entities;
   - drafts/unpublished records are excluded;
   - existing search types still work.

Acceptance:
- Search covers the three requested types and relevant origin/region values.
- Result links resolve to correct detail/collection routes.
- Existing search behavior is not regressed.

### C. Native Vietnam discovery UX — existing data only

Phase 1 found five species whose `origin` text mentions Vietnam, but whose `region` field is not Vietnam; the current region filter returned zero and a `vietnam` search returned zero.

Important distinction:
- `origin` may describe origin, distribution, habitat, or a broad geographic note.
- `region` may represent a controlled native-range taxonomy.
- A mention of Vietnam in free text is **not sufficient evidence** to assert Vietnam as a species’ native range.

Requirements:
1. Inspect those five records and existing field semantics/UI before changing the experience.
2. Do not write to Sanity, backfill region values, infer native range, or alter species facts.
3. Use existing `origin` and `region` values to improve discoverability through search.
4. Ensure the Native Vietnam entry point communicates clearly what it searches:
   - if it is a native-range filter, rely only on verified existing `region` values;
   - if no verified Vietnam region values exist, do not present a false zero-result filter as a populated native species index.
5. Where appropriate, provide a useful search path based on existing origin text, clearly labeled as an origin/distribution text search rather than a verified native-range filter.
6. Provide honest no-results messaging. Do not imply the database proves there are no native Vietnamese aquarium species.
7. Do not add unsupported species names or geographic claims.

Acceptance:
- No false claim that the five records are native to Vietnam based only on origin text.
- Search discovers existing Vietnam-related origin text after indexing is expanded.
- UX distinguishes verified region filters from free-text origin discovery.

### D. Listing accessibility

Phase 1 reported listing-page contrast and heading-order findings; detail and collection pages were reported axe-clean.

Requirements:
1. Re-run accessibility checks on relevant listing templates and identify current exact findings.
2. Fix contrast and heading-order issues at shared component/design-token level where appropriate.
3. Maintain the established visual system; no unrelated redesign.
4. Check keyboard focus visibility, control labels/names, and semantic headings around filters and result lists.
5. Run axe or the project’s established equivalent on representative filtered and unfiltered listing pages, plus detail and collection regression samples.

Acceptance:
- No outstanding critical/serious listing findings from the known contrast/heading issues.
- No regressions on previously clean detail/collection templates.
- Report remaining findings with route, rule, impact, and why they cannot safely be fixed here.

### E. Filter URL SEO policy

Implement one consistent policy for query-filtered listing URLs.

Recommended policy:
- Preserve query parameters for UX, sharing, and filter state.
- Treat query-filtered variants as non-indexable discovery states: emit `noindex,follow`.
- Canonicalize filtered variants to the clean base listing URL (without filter query parameters).
- Keep clean base listing URLs indexable and self-canonical.
- Do not add filtered query variants to the sitemap.
- Do not alter canonical/indexability of clean detail pages, collection pages, or other non-filtered routes.

Before implementing, inspect existing metadata behavior and confirm the policy can be applied consistently without conflicting with existing route-specific SEO rules. Implement this recommendation unless current code or a documented project decision proves it would create a material SEO conflict. If a conflict exists, do not silently invent another policy: document the conflict, implement the non-conflicting parts of Phase 2, and mark URL policy `NEEDS_DECISION` with evidence and the exact decision required.

Add tests for:
- clean listing URL: indexable and self-canonical;
- filtered listing URL: `noindex,follow` and canonical to clean base path;
- query state still works after refresh and navigation;
- sitemap contains intended clean listing URLs, not filter query variants.

### F. Reports and current-state reconciliation

Update existing reports rather than creating duplicate Phase 1 audits.

Update:
- `report/AQUAMIND_DATABASE_COVERAGE_CHECKPOINT.md`
- `report/AQUA_BLOG_CURRENT_STATE.md`

Create or update one Phase 2 report:
- `report/AQUAMIND_DATABASE_PHASE_2_IMPLEMENTATION.md`

Include:
1. Actual starting HEAD/branch/worktree and final worktree status.
2. Implemented changes grouped by A–E.
3. Files changed and rationale.
4. Before/after behavior for filtered routes and search.
5. SEO policy implementation and representative metadata evidence.
6. Accessibility results with routes and remaining findings.
7. Test commands and exact results.
8. Full-suite comparison against verified starting baseline, separating pre-existing failures from new failures.
9. Sitemap/indexability checks.
10. Incomplete items and reasons.
11. Confirmation that no Sanity writes, schema changes, publishing, commits, pushes, or deploys occurred.

Do not report PASS if any required acceptance criterion is unverified. Use `PASS`, `PARTIAL`, or `BLOCKED` accurately.

## 4. Explicitly out of scope — do not do these

- No Sanity mutations or content/data backfills.
- No schema changes or database model expansion.
- No bulk data cleanup or vocabulary normalization.
- No problem triage population (severity, timeSensitivity, affectedTypes, treatment, immediateAction, evidenceSources, etc.).
- No equipment metadata population (`waterType`, `brand`, tank size, flow, power).
- No coral related-post linking or new coral articles.
- No FOWLR collection publication or collection-criteria changes.
- No content creation, article drafting, or publishing.
- No changes to the content workbook’s bilingual matching/reconciliation. Phase 1 identified false HIGH-confidence entity matches (for example, unrelated Vietnamese topics mapped to unrelated English entities); therefore the reported 202 workbook matches are not trusted backlog data. Keep this separate.
- No speculative changes to species native ranges.
- No unrelated redesign.
- No commit, push, deploy, release, or production operation.
- Do not modify unrelated dirty files or the root checkout.

## 5. Engineering quality requirements

- Follow project conventions and reuse shared components where appropriate.
- Prefer minimal, maintainable changes over one-off route patches.
- Do not weaken types, disable lint rules, suppress hydration warnings, or remove tests to obtain a green result.
- Do not index all content indiscriminately; respect published visibility and access rules.
- Do not add dependencies unless essential; justify any new dependency.
- Avoid duplicate Sanity queries, oversized client bundles, and unbounded search payloads.
- Preserve accessible error, empty, and loading states.
- Preserve current URLs and content routes.

## 6. Execution and final response

Execute the complete in-scope implementation as one unified task. Work through technical dependencies in a sensible order, but do not split the deliverable into separate batches or ask for approval between the listed areas.

At the end:
1. Run focused tests for every changed area.
2. Run typecheck, lint, build, full test suite, sitemap checks, and accessibility checks using actual project scripts.
3. Compare results to the verified starting baseline.
4. Inspect final diff for accidental scope expansion or unrelated modifications.
5. Confirm final worktree status and that no commit/push/deploy occurred.
6. Update the required reports and current-state checkpoint.

Return a concise implementation summary with:
- overall status (`PASS`, `PARTIAL`, or `BLOCKED`);
- outcomes for A–E;
- key files changed;
- exact test/build/a11y/sitemap results;
- residual issues or required decisions;
- confirmation of no Sanity writes/schema changes/commit/push/deploy.

If preflight is unsafe or blocked, stop before editing. Otherwise complete the entire task without pausing for batch approvals.
