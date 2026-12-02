# AQUAMIND WEB-03F — Problem/Tool Loop Implementation Prompt

## Mission

Implement **WEB-03F: Problem/Tool Loop** in the AquaMind blog repository.

This phase is explicitly approved by the user. Its scope is limited to:
1. **Tool → Problem** relationship UI.
2. **Tool → Guide** relationship UI.

Do not expand this phase into Entity Connectivity, orphan detection, global QA remediation, editorial data cleanup, or SEO policy changes.

## Mandatory project rules

- Follow the repository's mandatory SPEC gates in their required order.
- Stop immediately if any required gate is `FAIL` or `BLOCKED`. Do not work around a failed gate.
- Read and follow the latest `report/AQUA_BLOG_CURRENT_STATE.md`, `report/AQUAMIND_INTERNAL_LINK_MATRIX.md`, `report/AQUAMIND_WEB_03C_RELATIONSHIP_MODEL.md`, `report/AQUAMIND_WEB_03_CHECKPOINT.md`, and `report/AQUAMIND_WEB_03E_HUB_CONNECTIVITY.md` if present.
- Treat the WEB-03A–03E reports and existing implementation as the accepted baseline. Do not rewrite or undo them.
- Use the existing implementation in `lib/relationship-model.ts`, `lib/article-relationships.ts`, and `lib/relationship-data.ts` where appropriate. Inspect actual exports and types before use; do not assume signatures.
- Keep `report/AQUA_BLOG_CURRENT_STATE.md` and the WEB-03 checkpoint/report current as required by project convention.
- No Sanity writes, schema changes, editorial content changes, or data migrations.
- No commit, push, merge, rebase, reset, clean, stash, deploy, Vercel/DNS/environment action, or production mutation.
- Do not modify the root checkout or disturb its pre-existing dirty/untracked files. Work only in the established isolated worktree `tmp/core-impl-worktree`.
- Do not change URL, canonical, robots, sitemap, metadata, redirect, or category behavior.
- Do not touch WEB-03G Entity Connectivity, WEB-03H Orphan Detection, or WEB-03I final QA/deferred fixes.
- Do not modify unrelated components or perform opportunistic refactors.

## Accepted baseline and carry-over

Expected baseline:
`56d3bde6e0fe0833dc134c3f62a62084e8907eec`

Expected worktree:
`tmp/core-impl-worktree`

WEB-03A through WEB-03E are accepted as PASS. Preserve all their work.

Before changing files:
1. Verify repository, branch, HEAD, worktree path, baseline ancestry, and working-tree status.
2. Confirm the isolated worktree is the intended worktree.
3. Inventory all current changes and classify them as approved WEB-03C/03D/03E carry-over or unrelated.
4. Do not overwrite, delete, revert, or stage unrelated/pre-existing changes.
5. If the expected baseline or worktree state differs materially, stop and report `BLOCKED` with evidence.

## Scope decisions — authoritative

### A. Tool → Problem

- Use `problem.relatedTools` as the source of truth for the relationship.
- Render the relevant Problems on a Tool detail page only when actual published related Problem documents exist.
- Use the existing selector `selectProblemsForTool` if its actual signature and behavior match the accepted WEB-03C model.
- Preserve the accepted selector behavior and deterministic ordering.
- Validate every rendered destination against the actual Problem route pattern and published document data. Do not guess hrefs.
- Do not create reverse relationships by writing to Sanity.
- Do not infer relationships from keyword similarity or category overlap.
- Do not render empty headings, empty sections, placeholder cards, or broken links.
- Apply a sensible, consistent display limit only if supported by existing component conventions; document the limit and ordering.

### B. Tool → Guide

- For Tool documents that exist in Sanity, use `tool.relatedPosts` as the source of truth.
- Use the existing selector `selectToolGuides` if its actual signature and behavior match the accepted WEB-03C model.
- Use `TOOL_LEARN_LINKS` static fallback only for tool routes that do not have a Sanity Tool document, as established in WEB-03B.
- Do not combine static fallback links with valid explicit Sanity relationships.
- Validate guide destinations against actual published Post data and the real article route.
- Do not invent guides or add editorial relationships.
- Do not render an empty section or broken destination.

### C. UX

- Inspect current Tool detail page layouts, headings, cards, spacing, responsive behavior, accessibility patterns, and existing relationship modules before implementation.
- Keep the two relationship groups semantically distinct and clearly labeled (for example, troubleshooting/problem-solving versus related guides). Choose wording consistent with the site's existing editorial voice.
- Preserve existing Tool page content, calculator behavior, metadata, breadcrumbs, and route semantics.
- Avoid duplicate links within the new modules and, where practical, avoid repeating a link already prominently displayed in the same Tool page.
- Use server components unless the existing architecture requires otherwise. Do not add client-side JavaScript for static relationship rendering.
- Ensure links have descriptive accessible names and keyboard-visible focus consistent with the design system.

## Required investigation before implementation

1. Locate every Tool route and identify which routes have Sanity Tool documents and which rely on static configuration.
2. Inspect the current Tool page data-loading path and all existing Tool relationship components.
3. Inspect `problem.relatedTools`, `tool.relatedPosts`, `TOOL_LEARN_LINKS`, the WEB-03C selectors, and their current callers.
4. Verify actual route patterns and published-state filtering for Tool, Problem, and Post documents.
5. Build a read-only route/data matrix before coding:
   - Tool route
   - Sanity Tool document present?
   - Related Problems available?
   - Related Guides available?
   - Static fallback eligible?
   - Expected rendered modules
6. Identify any missing projection fields or query requirements. Add only the minimum read-only query/projection needed; do not alter schema or Sanity data.
7. Record any ambiguity or missing relationship data. Do not fill gaps by guessing.

## Implementation requirements

- Implement only the two modules described above.
- Reuse existing selectors and shared relationship types rather than duplicating relationship logic.
- Keep data selection separate from presentation.
- Ensure references are resolved to published documents only.
- Sanitize/validate internal hrefs using the accepted WEB-03C rules.
- Avoid N+1 Sanity queries. Prefer existing queries/projections or a bounded query strategy consistent with the repository.
- Keep rendering deterministic.
- Handle missing, null, malformed, unpublished, duplicate, and empty relationship references safely.
- Do not silently broaden relationships using keywords, categories, or unrelated reverse references.
- Preserve WEB-03D article relationship components and WEB-03E category connectivity unchanged.

## Tests and verification

Add focused tests for both relationship selection and rendered UI. Cover at minimum:

### Tool → Problem
- Explicit `problem.relatedTools` relationship produces the correct Tool → Problem result.
- Unrelated Problems are excluded.
- Unpublished/missing/malformed references are excluded.
- Duplicate references do not produce duplicate links.
- Empty results produce no heading/module.
- Every generated href matches a real Problem route.

### Tool → Guide
- Sanity Tool document uses `tool.relatedPosts`.
- Valid explicit relationships render only published guides.
- Missing/invalid/unpublished references are excluded.
- Empty explicit relationship does not accidentally invoke static fallback for a Sanity-backed Tool document.
- Static `TOOL_LEARN_LINKS` fallback is used only for routes without a Sanity Tool document.
- Static fallback is not additive when valid explicit Sanity relationships exist.
- Empty results produce no heading/module.
- Every generated href matches a real published Post route.

### Integration / regression
- Representative Tool routes with both modules, one module, and neither module.
- No duplicate links between the two new modules.
- Existing Tool page content, calculators, breadcrumbs, metadata, and route behavior remain unchanged.
- WEB-03C/03D/03E tests continue to pass.
- Responsive check at 390px and a desktop viewport; no horizontal overflow.
- Accessibility: semantic headings, descriptive links, keyboard focus.

Run the repository's required checks (focused tests, typecheck, lint, full test suite, production build) according to project conventions. Compare full-suite failures with the accepted baseline; do not claim pre-existing failures are newly introduced. If any new failure appears, investigate and fix only if it is within WEB-03F scope. If a required gate fails, stop according to the mandatory SPEC rules.

## Required report

Create:
`report/AQUAMIND_WEB_03F_PROBLEM_TOOL_LOOP.md`

The report must include:

1. Status: `PASS`, `FAIL`, or `BLOCKED`.
2. Baseline commit and worktree identity.
3. Pre-change and post-change working-tree inventory.
4. Exact files added/modified/deleted and why.
5. Tool route/data matrix from the read-only investigation.
6. Relationship source and selector used for each module.
7. Exact behavior for Sanity-backed Tool routes versus static-only routes.
8. Rendered modules by representative route, including empty-state suppression.
9. Test commands and exact results.
10. Typecheck, lint, full-suite, build results.
11. Responsive and accessibility verification.
12. Confirmation that WEB-03C/03D/03E work was preserved.
13. Explicit confirmation that no Sanity writes, schema/content changes, commit/push, deploy, or production mutation occurred.
14. Deferred issues or blockers, without expanding scope.

Update:
`report/AQUAMIND_WEB_03_CHECKPOINT.md`
and
`report/AQUA_BLOG_CURRENT_STATE.md`
using the repository's established format. Mark WEB-03F PASS only if every required gate and verification passes. Otherwise record the precise `FAIL`/`BLOCKED` status and stop.

## Definition of Done

WEB-03F is complete only when:
- Tool → Problem is rendered from `problem.relatedTools` with valid published Problem destinations.
- Tool → Guide is rendered from `tool.relatedPosts` for Sanity-backed Tool docs.
- Static guide fallback is used only for routes without Sanity Tool docs.
- Empty/invalid relationships do not create empty UI or broken links.
- Focused tests and required project checks pass without new regressions.
- WEB-03C/03D/03E remain intact.
- Reports and checkpoints are updated.
- No prohibited side effects occur.

## Final response from OpenCode

Return a concise implementation summary with:
- Status.
- What changed.
- Tests/checks and exact counts.
- Any pre-existing versus new failures.
- Report/checkpoint paths.
- Confirmation of no commit/push/deploy/Sanity writes.
- Any blockers or deferred items.

Do not begin WEB-03G or any later phase. Wait for separate user approval.
