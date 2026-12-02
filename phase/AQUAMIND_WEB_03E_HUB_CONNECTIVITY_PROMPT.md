# AQUAMIND WEB-03E — HUB CONNECTIVITY
## OpenCode Implementation Prompt

**Phase:** WEB-03E  
**Scope:** Category / hub internal-link connectivity  
**Approval:** User explicitly approved WEB-03E on 2026-11-17  
**Baseline commit:** `56d3bde6e0fe0833dc134c3f62a62084e8907eec`  
**References:** `report/AQUAMIND_INTERNAL_LINK_MATRIX.md`, `report/AQUAMIND_WEB_03_CHECKPOINT.md`

---

## 0. Mission

Implement only the approved category/hub connectivity improvements:

1. Homepage category links use `/category/<slug>` instead of query-style `?category=<slug>` URLs.
2. Article category chips/links use `/category/<slug>`.
3. Suppress links to empty categories (the historical inventory found 30 empty categories among homepage category links; re-verify current data before implementation).
4. Preserve category discovery/navigation behavior.
5. Validate route, canonical, sitemap, and internal-link consequences.

This is an implementation phase, not a redesign or broad SEO remediation.

## 1. Mandatory safety and execution rules

- Read `AGENTS.md` and applicable nested instruction files first.
- Read the current project state and the complete reports listed above before changing code.
- Follow all mandatory SPEC gates in their prescribed order. Do not skip, combine, or reorder gates.
- **Stop immediately** if any mandatory gate returns FAIL or BLOCKED. Do not continue implementation. Report the exact failed gate and evidence.
- Verify the exact baseline commit, branch/remotes, and worktree.
- Use `tmp/core-impl-worktree` only after verifying its state. Do not switch to or modify the root checkout.
- WEB-03C/D changes in this worktree are approved carry-over and must be preserved. Do not reset, clean, stash, checkout over, or overwrite them.
- Record pre-existing dirty/untracked entries before work and distinguish them from WEB-03E changes.
- No git add, commit, push, merge, rebase, reset, clean, stash, or branch deletion.
- No deployment, Vercel mutation, DNS change, redirect configuration change, or production mutation.
- No Sanity writes, content edits, schema changes, dataset changes, or editorial data mutation.
- Do not modify article content, SEO metadata, titles, descriptions, slugs, sitemap policy, or unrelated navigation.
- Do not implement WEB-03F, 03G, 03H, or 03I in this phase.
- If something cannot be safely implemented within scope, document it as deferred rather than expanding scope.

## 2. Required preflight — read and report before implementation

Inspect and record:

1. `AGENTS.md` and nested instructions.
2. `report/AQUA_BLOG_CURRENT_STATE.md`.
3. `report/AQUAMIND_WEB_03_CHECKPOINT.md`.
4. `report/AQUAMIND_INTERNAL_LINK_CURRENT_STATE.md`.
5. `report/AQUAMIND_INTERNAL_LINK_MATRIX.md`.
6. `report/AQUAMIND_WEB_03C_RELATIONSHIP_MODEL.md`.
7. `report/AQUAMIND_WEB_03D_RELATIONSHIP_COMPONENTS.md`.
8. Relevant category route, homepage category module, article category-chip implementation, category query helpers, canonical generation, sitemap generation, and tests.
9. Existing route consumers and links to both `/category/<slug>` and `?category=`.

If a required report/path is absent, do not invent its contents. Determine whether project gates permit proceeding; stop if a mandatory dependency is unavailable.

### Baseline / worktree checks

- Confirm the baseline is `56d3bde6e0fe0833dc134c3f62a62084e8907eec`, accounting explicitly for approved uncommitted WEB-03C/D carry-over.
- Confirm root checkout remains untouched.
- Capture exact `git status --short` and diff statistics before edits.
- Identify all existing WEB-03C/D modifications and preserve them unchanged.
- Do not assume historical inventory counts remain current; re-query current source.

## 3. Architecture decisions to preserve

- Query-style category links are a confirmed issue; intended destination is `/category/<slug>`.
- `parentCategory` data exists (historically populated for 39/40 categories), but hierarchy UI was not approved. **Do not introduce parent/child navigation or hierarchy UI.**
- Empty category links should not be emitted. Determine emptiness from current published/eligible category data using existing data access patterns.
- Do not create, rename, merge, or delete categories.
- Do not change article relationship logic introduced in WEB-03D.
- Preserve existing category page semantics and labels unless a minimal change is required for this URL transition.

## 4. Implementation requirements

### 4.1 Homepage category links

- Locate the exact homepage module(s) rendering category links.
- Use `/category/${slug}` or the project’s safe route helper for valid, non-empty categories.
- Exclude categories with zero eligible published content.
- Do not use hardcoded allowlists or stale counts.
- Avoid N+1 Sanity queries; prefer existing projections/query results or a single aggregated query consistent with project conventions.
- Preserve ordering and presentation for remaining categories.
- Ensure missing, malformed, or unsafe slugs cannot produce malformed internal URLs.

### 4.2 Article category chips

- Locate the article category-chip/link implementation.
- Link only to valid category routes using `/category/<slug>`.
- If a category is empty or cannot resolve to a valid route, render the established non-link label or omit it according to the current component contract. Do not fall back to query URLs.
- Preserve accessible names, keyboard behavior, focus visibility, and existing visual treatment.
- Do not alter article body content or metadata.

### 4.3 Route and legacy query compatibility

Before changing links, establish current behavior of:

- `/category/<slug>`
- legacy `?category=<slug>` destinations and the exact route consuming that parameter
- invalid/nonexistent category slugs
- empty categories
- pagination, if supported

Do not introduce redirects in this phase. Do not change canonical rules or sitemap inclusion policy. If compatibility/redirect work appears necessary, document it and defer for separate approval.

Do not silently turn a valid destination into a 404 or create an indexing/canonical inconsistency.

### 4.4 Canonical and sitemap preservation

- Verify existing `/category/<slug>` canonical behavior remains unchanged.
- Verify sitemap category URLs remain valid and the eligible route set/policy is unchanged.
- Do not add query URLs to the sitemap.
- Do not change robots, metadata, canonical templates, or sitemap policy.
- Report mismatches between linked categories, route availability, canonical URLs, and sitemap entries.

### 4.5 Data correctness

- Use published/eligible content only, consistent with the category page’s inclusion rules.
- Do not count draft or unpublished documents.
- Handle missing category references and malformed slugs defensively.
- If emptiness cannot be determined reliably without schema/content mutation, do not mutate Sanity; document the limitation and stop/defer according to the SPEC gates.

## 5. Explicitly out of scope

Do NOT:

- Implement Tool → Problem or tool → guide UI (WEB-03F).
- Populate Entity relationships or edit Sanity content (WEB-03G).
- Build orphan-detection scripts (WEB-03H).
- Fix malformed contextual links or breadcrumb accessibility (WEB-03I).
- Change `parentCategory` behavior or add hierarchy navigation.
- Add/delete/rename categories or edit category documents.
- Change category titles, descriptions, SEO metadata, canonical policy, sitemap policy, redirects, or route naming.
- Refactor unrelated navigation or redesign homepage/category/article layouts.
- Modify WEB-03C/D selectors/components except where directly required for category-chip URLs.
- Touch production or remote services.

## 6. Testing and verification

Add/update focused tests for changed behavior.

### Homepage
- Valid category with published content links to `/category/<slug>`.
- Empty category is not rendered as a link.
- Invalid/missing slug cannot generate malformed href.
- No query-style `?category=` href remains in the homepage category module.

### Article page
- Valid category chip links to `/category/<slug>`.
- Empty/unresolvable category does not link to a query URL.
- WEB-03D relationship modules and deduplication remain unchanged.

### Routes / SEO
- Valid category route resolves.
- Invalid slug behavior remains unchanged.
- Category canonical remains correct.
- Sitemap category URLs remain valid and contain no query URLs.
- No accidental duplicate category URLs are introduced.
- No new broken internal links are introduced by changed modules.

### General
- Focused tests pass.
- TypeScript check passes.
- Lint passes.
- Production build passes.
- Run relevant SEO/route/sitemap tests.
- Run full suite if permitted by project gates; compare honestly with WEB-03D baseline: 534 tests, 529 passed, same 5 pre-existing failures plus 1 suite failure. Do not fix unrelated baseline failures.
- Inspect rendered homepage and representative article pages; verify category links and no layout regression at 390px where practical.
- Never claim a test passed unless it was executed and output inspected.

## 7. Acceptance criteria

WEB-03E is PASS only if:

1. All mandatory SPEC gates pass in order.
2. Baseline/worktree is verified; root checkout remains untouched.
3. Homepage category links use `/category/<slug>` and omit empty categories.
4. Article category chips use `/category/<slug>` and emit no query-style category links.
5. No unsafe/malformed category href is emitted.
6. Category route behavior, canonical, and sitemap remain valid and policy unchanged.
7. Focused tests, TypeScript, lint, and build pass.
8. Full-suite results are compared with WEB-03D baseline.
9. No WEB-03F/03G/03H/03I scope is included.
10. No Sanity writes, schema/content changes, commit/push, deployment, or production mutation occurred.
11. Approved WEB-03C/D work remains intact.

If any criterion cannot be met, mark PARTIAL or BLOCKED with evidence; do not label PASS.

## 8. Required deliverables

Create/update only phase-specific artifacts needed:

- `report/AQUAMIND_WEB_03E_HUB_CONNECTIVITY.md` — implementation report.
- `report/AQUAMIND_WEB_03_CHECKPOINT.md` — update WEB-03E status only after verification; preserve previous history.
- Update `report/AQUA_BLOG_CURRENT_STATE.md` only if required by established checkpoint convention, and only with verified facts.

The report must include:

1. Date and exact baseline commit.
2. Branch/worktree and before/after status.
3. SPEC gates in exact order with status and evidence.
4. Files added/modified and reason.
5. Before/after link examples and counts: homepage category links, article category chips, empty categories excluded, remaining query-style links in scoped modules (must be zero).
6. Route/canonical/sitemap verification.
7. Test commands and exact results.
8. Full-suite comparison with WEB-03D baseline.
9. Limitations/deferred items.
10. Explicit no-side-effects statement.

Do not claim completion until report and checkpoint are consistent.

## 9. Final response

Return a concise completion report:

- **WEB-03E status:** PASS / PARTIAL / BLOCKED
- **Scope delivered**
- **Verification:** focused tests, full suite, tsc, lint, build, route/canonical/sitemap
- **Files changed**
- **Remaining risks/deferred work**
- **Side effects:** explicitly confirm no Sanity writes, commit/push, deployment, or production mutation
- **Next phase:** do not start or prepare WEB-03F automatically; wait for explicit user approval.

Approval of WEB-03E does not authorize commit, push, deployment, Sanity writes, redirects, or production changes.
