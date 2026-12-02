# AQUAMIND — WEB-03I POLICY FOLLOW-UP
## Unified Implementation Prompt: Collections Sitemap + Styles Index

**Task type:** Website implementation / SEO architecture  
**Project:** AquaMind Blog  
**Execution workspace:** Use the established implementation worktree `tmp/core-impl-worktree` unless the repository's current instructions explicitly designate another workspace.  
**Baseline expected:** Production / `origin/main` at `56d3bde6e0fe0833dc134c3f62a62084e8907eec` (`fix(seo): complete phase 02 remediation and restore 3d branding`). Verify this before doing anything; do not assume it is still the current baseline.  
**Authorization:** Implement only the two policy decisions explicitly approved below.  
**Hard restrictions:** NO commit, NO push, NO deploy, NO production mutation.

---

# 1. Approved decisions — binding scope

The user has explicitly approved these two policies:

### Policy A — Collections sitemap: INCLUDE

Include these 9 routes in the XML sitemap:

1. `/collections`
2. The 8 existing collection detail routes currently confirmed by the WEB-03I audit.

Before editing, retrieve the exact eight route paths from the latest repository reports/source and verify each route exists. Do not guess route names or infer them from labels. The previously audited collection routes were reported as HTTP 200, self-canonical, and `index,follow`; confirm their current status in this worktree before including them.

**Important exception:** `fowlr` was previously reported as intentionally unpublished / without a route. It is not one of the eight eligible collection routes. Do not create, publish, or add a `fowlr` route.

### Policy B — `/styles`: CREATE INDEX

Create a real `/styles` index page that aggregates and links to the 8 existing style detail routes.

- Retrieve the exact eight existing style route paths, titles, and available descriptions from the current code/content source and latest WEB-03I reports.
- Reuse existing style route destinations and existing content data.
- Do not rename, redirect, delete, or otherwise change any of the 8 detail routes.
- Do not redirect `/styles` to `/inspiration`.
- `/inspiration` remains intact and continues serving its existing purpose.
- The index should be a useful navigation page, not a thin list of bare links. Use only information already available in the project. Do not invent descriptions, claims, or taxonomy.
- Include clear page title/H1, concise introductory copy, and accessible links/cards to all 8 detail pages.
- Match the existing AquaMind design system and responsive patterns.

These decisions authorize implementation of these two policies only. They do not authorize unrelated SEO remediation or editorial changes.

---

# 2. Mandatory project governance

Follow the repository's current `AGENTS.md`, project instructions, SPEC documents, architecture rules, and established WEB-03 implementation conventions.

The following controls are mandatory:

- Read the current project instructions and all applicable SPEC/gate documents before editing.
- Preserve the frozen database V1 and existing Sanity schema.
- No Sanity writes, content mutations, publication changes, or dataset changes.
- No changes to existing style detail URLs or collection URLs.
- No changes to unrelated sitemap inclusion/exclusion policy.
- No broad SEO refactor, noindex/canonical policy change, redirect policy change, metadata overhaul, or unrelated route repair.
- Do not fix unrelated findings from WEB-03I unless a SPEC explicitly requires it for this task. If a blocking dependency is found, report it and stop for approval.
- Do not overwrite or discard existing uncommitted work.
- Do not use the dirty root checkout as an implementation workspace if the established isolated worktree is available.
- Do not commit, push, deploy, publish, or trigger production actions.
- Do not claim a check passed unless its command actually ran and its exit/result was recorded.

The earlier WEB-03I consolidated remediation left an existing implementation worktree with uncommitted changes. Treat those changes as approved carry-over and preserve them. Do not reset, clean, stash, rebase, cherry-pick, or replace them.

---

# 3. Phase 0 — Read-only preflight (STOP GATE)

Before modifying any file:

## 3.1 Establish repository state

Record:

- Current repository path and branch.
- Current HEAD SHA.
- Whether HEAD matches `origin/main`.
- Whether the worktree is the established `tmp/core-impl-worktree`.
- `git status --short` and count of changed/untracked entries.
- Root checkout status separately, if relevant; do not modify it.
- Latest production baseline SHA and whether it matches the expected baseline above.

Do not assume the previously reported 39 → 53 worktree entry counts remain current. Measure the actual state now.

## 3.2 Read instructions and SPEC

Locate and read:

- `AGENTS.md` and any nested instructions relevant to affected files.
- The project's mandatory SPEC documents and implementation gates.
- Sitemap generation rules and tests.
- Route/page conventions for collection and style pages.
- Existing metadata/canonical/robots conventions.
- Existing design-system components and accessibility patterns.
- The latest:
  - `report/AQUAMIND_WEB_03I_CONSOLIDATED_REMEDIATION.md`
  - `report/AQUAMIND_WEB_03I_FINAL_QA.md`
  - `report/AQUAMIND_WEB_03_CHECKPOINT.md`
  - `report/AQUA_BLOG_CURRENT_STATE.md`

Use the actual current file contents. Do not rely only on this prompt or prior summaries.

## 3.3 Verify the two approved route sets

Create a preflight inventory containing:

**Collections**
- `/collections`
- Exact 8 eligible collection detail paths.
- HTTP status from the local production build/runtime if available.
- Canonical URL.
- Robots/indexability state.
- Whether the route has useful published content.
- Evidence/source used to establish each path.

**Styles**
- Exact 8 existing style detail paths.
- Existing title and any source-backed description/summary.
- HTTP status.
- Canonical URL and indexability.
- Evidence/source used to establish each path.

Confirm `fowlr` remains excluded because it is intentionally unpublished / has no route.

## 3.4 Explicit gate decision

Produce a concise preflight result:

- `PASS` only if:
  - Applicable SPECs are understood and all required gates pass.
  - Baseline/worktree state is understood.
  - Both exact route inventories are verified.
  - No conflicting unapproved changes would be overwritten.
  - Implementation can be completed without schema/Sanity/URL changes.

- `BLOCKED` if:
  - A required SPEC is missing, fails, or conflicts with the approved decisions.
  - The exact eight routes cannot be established.
  - A route is missing, draft-only, non-indexable unexpectedly, or otherwise conflicts with the approved policy.
  - The worktree/baseline is unsafe or ambiguous.
  - The change requires a schema/Sanity mutation or a broader policy change.

**If BLOCKED: stop immediately. Do not edit files.** Report the exact blocker, evidence, and the one decision or information needed from the user.

Do not bypass, weaken, or silently reinterpret a SPEC gate to force a PASS.

---

# 4. Phase 1 — Implementation design

After preflight PASS, prepare a minimal implementation plan and identify exact files before editing.

## 4.1 Collections sitemap inclusion

- Find the existing sitemap implementation and its source of truth.
- Include `/collections` and the exact 8 verified detail routes using the established route/data mechanism.
- Prefer deriving routes from existing published collection data if that is already the canonical pattern.
- Avoid a second hardcoded route list if a reliable existing data source already exists.
- If the current architecture requires explicit route registration, use the smallest consistent change and add a comment/test explaining the intended inclusion.
- Ensure only the approved 9 routes are added by this policy.
- Preserve all existing sitemap routes and ordering conventions where applicable.
- Preserve `lastModified` behavior; do not invent dates.
- Do not add query-string URLs, drafts, unpublished entries, or `fowlr`.
- Avoid duplicate sitemap entries and trailing-slash inconsistencies.
- Do not change canonical or robots metadata to make a route eligible.

## 4.2 `/styles` index page

Create `/styles` following the established Next.js routing and server-rendering patterns.

The page should:

- Render as a normal indexable page consistent with current global SEO conventions.
- Have one clear H1 and a concise, useful introduction.
- Present all 8 verified style destinations.
- Use source-backed titles and descriptions only.
- Use accessible semantic HTML and descriptive link text.
- Follow existing AquaMind spacing, typography, colors, cards, and responsive behavior.
- Reuse existing components where appropriate; avoid adding unnecessary dependencies.
- Avoid client-side JavaScript unless the existing design requires it.
- Avoid duplicate content copied verbatim from the detail pages.
- Include appropriate metadata using existing metadata conventions.
- Use a self-referencing canonical only if that is the established convention for comparable index routes.
- Be included in sitemap only if the existing sitemap policy normally includes this kind of index page and the SPEC confirms it. The user explicitly approved sitemap inclusion for `/collections` and its eight children, not a general sitemap policy change. If `/styles` inclusion is not clearly covered by existing policy, leave it out and report that separately rather than expanding scope.

## 4.3 Navigation and discoverability

- Inspect current links to `/styles` and determine whether a link from an existing relevant hub/navigation location is required for the new index to be discoverable.
- Add only the smallest, clearly relevant internal link if it is consistent with existing architecture and SPEC.
- Do not redesign navigation or modify unrelated hub relationships.
- Do not create or alter style detail pages.

---

# 5. Phase 2 — Tests and regression

Add or update focused automated tests for both policy changes.

## 5.1 Sitemap tests

Verify:

- `/collections` appears exactly once.
- Each of the 8 approved collection routes appears exactly once.
- No other collection route is accidentally added.
- `fowlr` is absent.
- No duplicate URLs.
- No query-string URLs.
- Existing sitemap routes are preserved.
- Existing URL normalization/trailing-slash conventions remain valid.
- `lastModified` values follow existing source behavior and are not fabricated.

## 5.2 Styles index tests

Verify:

- `/styles` resolves successfully.
- It renders one H1.
- It links to all 8 exact existing style routes.
- Each route appears exactly once.
- No stale or invented destinations are present.
- Metadata/title/description/canonical follow project conventions.
- Links have accessible names.
- The page is server-rendered and does not introduce unnecessary client bundles, if that is the existing project standard.

## 5.3 Regression suite

Run, at minimum, the repository's applicable commands for:

- Focused new/updated tests.
- TypeScript type checking.
- Lint.
- Production build.
- Full test suite with the project's established stable worker configuration (the WEB-03I baseline used `--maxWorkers=2`).

Compare full-suite failures with the known WEB-03I baseline:

- 5 known test failures.
- `search.test.ts` suite error.

Do not classify these known failures as newly introduced if the same baseline behavior is confirmed. Do not hide them or weaken tests. Report exact counts and failure names. Any new failure, changed failure behavior, or unexplained timeout is a regression and must be investigated before PASS.

## 5.4 Runtime / crawl / SEO validation

Against the local production build, verify:

**Collections**
- All 9 approved routes return HTTP 200.
- Self-canonical and `index,follow` behavior remains as expected.
- All 9 routes are present exactly once in sitemap.
- Sitemap contains no malformed, duplicate, query-only, or unpublished collection URLs.

**Styles**
- `/styles` returns HTTP 200.
- `/styles` has a self-canonical and intended indexability.
- All 8 detail routes remain HTTP 200 and unchanged.
- The index links to all 8 detail routes exactly once.
- Existing style detail routes remain present in sitemap if they were already present.
- No unintended redirect or route behavior change.

**General**
- Validate XML sitemap parses successfully.
- No duplicate URLs.
- No malformed internal hrefs introduced by this task.
- No new console/page errors.
- No horizontal overflow at 390px viewport.
- Keyboard focus is visible.
- Axe/accessibility checks on `/styles` and representative collection/style routes show no new violations.
- Existing global accessibility state should not be represented as fully clean if known unrelated violations remain.

If a check cannot be run, state that explicitly; do not imply it passed.

---

# 6. Phase 3 — Scope and change audit

Before finalizing, inspect the diff and prove the task stayed within scope.

Confirm:

- Only files required for sitemap inclusion, `/styles` index, relevant tests, and required reports/checkpoints changed.
- No Sanity document or dataset was modified.
- No schema was modified.
- No existing collection/style detail slug or route was changed.
- No canonical/robots/redirect policy was changed outside the approved page behavior.
- No unrelated SEO remediation was included.
- No dependency was added unless strictly required and explicitly justified.
- No generated build artifacts or secrets were added.
- No existing carry-over work was discarded.
- No commit was created.
- No push occurred.
- No deploy occurred.

Run `git diff --check` and inspect the final diff.

---

# 7. Phase 4 — Reports and checkpoint updates

Update the established reports in the same worktree:

1. `report/AQUAMIND_WEB_03I_POLICY_FOLLOWUP.md` — create a detailed implementation report.
2. `report/AQUAMIND_WEB_03_CHECKPOINT.md` — add a dated WEB-03I policy follow-up checkpoint.
3. `report/AQUA_BLOG_CURRENT_STATE.md` — update current state and remaining known issues.

The detailed report must include:

- Task objective and the two approved policy decisions.
- Preflight SPEC results and gate status.
- Baseline SHA, branch, worktree path, and before/after worktree status.
- Exact 9 collection routes and evidence.
- Exact 8 style routes and evidence.
- Files changed and concise rationale for each.
- Sitemap before/after counts and exact route delta.
- `/styles` page implementation details and metadata behavior.
- Focused test results.
- TypeScript, lint, build, full test suite results.
- Runtime HTTP/canonical/robots/sitemap checks.
- Accessibility and responsive checks.
- `git diff --check`.
- Scope audit confirming no Sanity/schema/URL mutations.
- Known baseline failures and any remaining findings.
- Explicit confirmation: no commit, no push, no deploy.

Use the actual execution date. Distinguish:
- `PASS`
- `PASS WITH FINDINGS`
- `BLOCKED`
- `FAIL`

Do not label the task a clean PASS if any new regression exists or required validation was skipped.

---

# 8. Definition of Done

The task is complete only if all applicable conditions below are satisfied:

- [ ] SPEC preflight PASS.
- [ ] Exact 9 collection routes verified.
- [ ] `/collections` and all 8 approved collection detail routes included once in sitemap.
- [ ] `fowlr` remains excluded.
- [ ] Exact 8 existing style detail routes verified.
- [ ] `/styles` index created and renders all 8 style destinations.
- [ ] Existing 8 style detail routes remain unchanged.
- [ ] Focused tests pass.
- [ ] TypeScript passes.
- [ ] Lint passes.
- [ ] Production build passes.
- [ ] Full test suite checked against known WEB-03I baseline.
- [ ] Runtime crawl/HTTP/canonical/sitemap validation completed.
- [ ] Accessibility and 390px responsive checks completed.
- [ ] Diff/scope audit passes.
- [ ] Required reports and checkpoint updated.
- [ ] No Sanity writes or schema changes.
- [ ] No commit.
- [ ] No push.
- [ ] No deploy.

If any required item fails, report the task as `FAIL` or `BLOCKED` with evidence. Do not mark it complete by weakening acceptance criteria.

---

# 9. Final response format

Return a concise but evidence-based completion report:

1. **Status:** PASS / PASS WITH FINDINGS / BLOCKED / FAIL.
2. **SPEC preflight:** gates run and results.
3. **Collections sitemap:** exact 9 routes and verification.
4. **Styles index:** exact 8 linked routes and page behavior.
5. **Regression:** focused tests, typecheck, lint, build, full suite, crawl, accessibility, responsive.
6. **Files changed:** implementation/tests/reports.
7. **Scope audit:** confirm no Sanity/schema/unapproved URL changes.
8. **Git/deployment:** explicitly state no commit, push, or deploy.
9. **Remaining findings:** distinguish known baseline issues from new issues.
10. **Next approval needed:** state whether any further user decision is required.

**Do not proceed to any other WEB-03 phase or remediation after this task.**
