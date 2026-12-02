# AQUAMIND WEB-03D — RELATIONSHIP COMPONENTS & ARTICLE-PAGE CONSOLIDATION

**Phase:** WEB-03D  
**Type:** Implementation — UI/components and relationship data wiring  
**Approval:** Explicitly approved by the user on 2026-11-17  
**Baseline:** `56d3bde6e0fe0833dc134c3f62a62084e8907eec`  
**Repository:** `F:\AquaMind\aqua_mind_blog`  
**Implementation worktree:** `tmp/core-impl-worktree`  
**Production:** `https://www.aquamind.life`

---

## 0. Mission and hard boundaries

Implement the WEB-03D items from the approved WEB-03B roadmap using the pure selectors introduced in WEB-03C. Improve relationship rendering and reduce article-page module crowding without changing the underlying content model.

**This is not approval to commit, push, deploy, publish, mutate Sanity, or change URLs.**

### Allowed in WEB-03D

1. Migrate article-to-article related posts to `selectRelatedArticles`.
2. Split the existing article-to-database relationship display into distinct, clearly labelled **Related Entities** and **Troubleshoot** groups using `selectRelatedEntities` and `selectRelatedProblems`.
3. Wire article-to-tool relationships to `selectRelatedTools`, preferring reverse `tool.relatedPosts` references and retaining existing keyword/static fallback only when there are no valid explicit matches.
4. Add article/tool-to-learning-path contextual links using `selectLearningPaths`, strictly based on actual `collection.steps[].post` membership.
5. Consolidate the article page's relationship modules to **no more than three contextual relationship blocks**, without removing useful destinations or duplicating the same target across blocks.
6. Update/add focused tests and the designated WEB-03D report/checkpoint/current-state notes as required by repository conventions.

### Explicitly out of scope

- Tool → Problem rendering (`selectProblemsForTool`) — reserved for **WEB-03F**.
- Category URL or hub-link changes — reserved for **WEB-03E**.
- Sanity schema changes, content/reference backfills, editorial changes, Sanity writes, publishing.
- Fixing the three malformed Portable Text links — reserved for **WEB-03I**.
- Breadcrumb accessibility changes — reserved for **WEB-03I**.
- Entity/problem schema proposals, Inspiration data, new relationship fields.
- SEO metadata, canonical, sitemap, robots, redirects, URL behaviour.
- Production, Vercel, DNS, deployment, Git commit/push.
- Any unrelated refactor or visual redesign.

If a requirement appears to need an out-of-scope change, STOP and report it as a blocker instead of expanding scope.

---

## 1. Mandatory preflight — run gates in order

Do not edit any file until every applicable gate passes. Record evidence for each gate in the final report.

### Gate 1 — Repository instructions

Inspect root and nested `AGENTS.md`, `CLAUDE.md`, and any repository-specific instruction files. Read and follow them. If instructions conflict with this prompt or project specs, stop and report the conflict.

### Gate 2 — Source specifications and project state

Read the complete current versions of:

- `docs/AQUAMIND_WEB_03_INTERNAL_LINKING_ARCHITECTURE.md` — authoritative WEB-03 specification.
- `docs/AQUAMIND_WEB_02_INFORMATION_ARCHITECTURE_AUDIT.md` — relevant IA, hub, and breadcrumb rules.
- `report/AQUAMIND_INTERNAL_LINK_CURRENT_STATE.md` — WEB-03A.
- `report/AQUAMIND_INTERNAL_LINK_MATRIX.md` — WEB-03B.
- `report/AQUAMIND_WEB_03C_RELATIONSHIP_MODEL.md` — WEB-03C.
- `report/AQUA_BLOG_CURRENT_STATE.md`.
- The latest relevant checkpoint and any phase-specific SPEC / Definition of Done documents.

Also inspect `git status`, branch/HEAD, remotes, and worktree layout. Do not assume the root checkout is safe to use.

If the WEB-03 specification, latest current-state file, or required checkpoint cannot be found/read, STOP. Do not infer missing rules from this prompt alone.

### Gate 3 — Baseline and worktree

Use the dedicated implementation worktree `tmp/core-impl-worktree`, not a stale/dirty root checkout.

Verify:
- Worktree HEAD is exactly `56d3bde6e0fe0833dc134c3f62a62084e8907eec`.
- It matches `origin/main` at preflight, or explain and stop if it does not.
- Worktree is clean before work.
- Root checkout's pre-existing changes are recorded and left untouched.
- No concurrent worktree or process is modifying the same files.

Do not checkout, reset, clean, stash, rebase, cherry-pick, or otherwise alter the root checkout. If the dedicated worktree is missing, dirty, or at another baseline, STOP and report. Do not silently recreate or repair it.

### Gate 4 — WEB-03C artifacts and API compatibility

Inspect the actual implementation and tests:
- `lib/relationship-model.ts`
- `tests/relationship-model.test.ts`

Verify the actual exported selector signatures, input/output types, validation rules, and current tests. Do not rely only on the WEB-03C report. Do not duplicate selector logic in components.

### Gate 5 — Runtime data/projection audit (read-only)

Before implementation, inspect the current GROQ queries, page loaders, component props, Sanity schemas, and published data needed by the relationships.

Resolve and document all of the following:

1. **`publishedAt` projections:** every query expanding `post.relatedPosts` or `tool.relatedPosts` must include `publishedAt` and every other field required by the WEB-03C selectors. Add only the minimal missing projection(s) within WEB-03D.
2. **Article explicit-vs-empty semantics:** preserve the implemented WEB-03C behaviour exactly: use valid explicit `post.relatedPosts` targets first; use category fallback only when the explicit list produces zero valid targets; never concatenate both lists. The current schema cannot distinguish “unset” from “intentionally empty”; document this limitation. Do not invent a new field or semantics.
3. **Tool document coverage:** inspect the actual route map and Sanity tool documents to verify exactly which routes lack a Sanity tool document. Keep static/keyword fallback only for those routes or where no valid explicit reverse relationship exists, as specified by the selector contract. Do not assume the old list of three routes remains correct without checking.
4. **Learning-path membership:** verify the query returns the actual `collection.steps[].post` reference and path metadata required by `selectLearningPaths`. Render a path only when membership is real; do not infer membership from category, keywords, or relatedness.
5. **Duplicate destinations:** inspect all existing article-page relationship blocks and their candidate data. Establish deterministic de-duplication across modules so the same destination is not presented repeatedly.
6. **Existing UX and accessibility:** inspect responsive layouts, headings, labels, link semantics, and current empty-state behaviour. Preserve the existing design language and ordinary anchor navigation.

If any data relationship cannot be derived reliably from current published data, keep the corresponding module hidden and document the gap. Do not fabricate relationships.

### Gate 6 — Scope plan

Write a concise file-level plan and map every intended edit to an allowed item in §0. Confirm that Tool → Problem remains deferred to WEB-03F and that no category URL work is included. Only then begin implementation.

---

## 2. Implementation requirements

### 2.1 Article → Article

- Replace legacy article-link selection in the relevant presentation/data path with `selectRelatedArticles`.
- Explicit `post.relatedPosts` is primary; category fallback is used only when no valid explicit target remains.
- Never concatenate explicit and fallback targets.
- Preserve editorial order for explicit references.
- Preserve current visual component styling unless a small adjustment is essential for clear labels/responsive behaviour.
- Exclude drafts, unpublished/missing `publishedAt`, invalid slugs, the current article, and duplicates according to the selector.
- Ensure all relevant GROQ projections include `publishedAt`.
- Do not auto-reciprocate links or mutate Sanity references.

### 2.2 Article → Entities and Problems

- Replace the mixed `RelatedDatabase` selection/rendering with two distinct semantic groups:
  - **Related Entities** — only supported entity types.
  - **Troubleshoot** — only `_type === "problem"` records.
- Use `selectRelatedEntities` and `selectRelatedProblems`; do not reproduce their filters/sorting in UI code.
- Keep reverse `references(postId)` as the source. Do not add schema fields.
- Render each group only when it has valid targets.
- Avoid confusing entity types and problem records. Use descriptive headings and accessible markup.
- Respect selector ordering, deduplication, and limits.

### 2.3 Article → Tools

- Use `selectRelatedTools` for article-to-tool suggestions.
- Prefer the reverse relationship derived from `tool.relatedPosts`.
- Existing keyword/static rules may be supplied only as the selector fallback; they must not be merged with explicit matches.
- Verify route-to-Sanity-document coverage from live code and read-only published data before retaining any hardcoded fallback.
- Keep the number of tool links restrained (selector defaults/WEB-03 spec); avoid repeating a tool already linked in another module.
- Do not introduce Tool → Problem links in this phase.

### 2.4 Article/Tool → Learning Path

- Use `selectLearningPaths` for reverse path membership.
- Query the actual learning-path documents and their `steps[].post` references.
- Add a compact contextual module with a clear label such as **Part of this learning path**.
- Show only genuine membership. No keyword/category inference.
- Do not alter the learning-path page or its existing step order/CTA behaviour unless the WEB-03 specification explicitly requires a minimal shared projection change.
- If adding this module to tool pages would cross into WEB-03F or require a broader redesign, implement only the article-side portion and document the reason. Do not expand scope.

### 2.5 Article-page consolidation

- Inspect the article page's current relationship blocks and their actual render conditions.
- Consolidate the page to at most **three contextual relationship blocks**.
- The consolidation must preserve the distinct meaning and destination types; do not combine unrelated entities/problems into one ambiguous list.
- Prefer a compact layout and avoid excessive repeated headings or large empty gaps.
- Do not remove core navigation, breadcrumb, editorial body links, or knowledge-hub links.
- Deduplicate destinations across modules deterministically. If the same URL is eligible for multiple modules, use the priority defined in the WEB-03 spec; if no priority is defined, choose and document a consistent rule without hiding a materially different relationship type.
- Preserve mobile readability and avoid a crowded multi-column layout on narrow screens.

### 2.6 Component architecture

- Keep server components as the default.
- Do not add `"use client"` unless a real interaction requires it.
- Keep relationship selection in `lib/relationship-model.ts`; components should render selector outputs.
- Reuse existing link/card primitives and styling conventions.
- Keep components small and typed; avoid `any`, duplicated GROQ fragments where a shared projection already exists, and unrelated refactors.
- Preserve existing behaviour for pages with no relationship targets (no empty headings/containers).

---

## 3. Tests and validation

Add or update focused tests for:

1. Explicit related posts win over category fallback.
2. Category fallback is used only when no valid explicit target remains.
3. Explicit and fallback article targets are never concatenated.
4. Entity and problem groups remain separate and correctly labelled.
5. Draft, unpublished, missing-slug, invalid-slug, duplicate, and current-article targets are excluded.
6. Article → Tool uses explicit reverse references first and fallback only when explicit is empty/invalid.
7. Static fallback applies only to verified routes without a Sanity tool document.
8. Learning paths render only for actual `steps[].post` membership.
9. Duplicate links across article relationship modules are not rendered twice.
10. Empty relationship groups render nothing.
11. Responsive/accessibility checks for headings and anchors, where the repository test setup supports them.

Run, at minimum:

- Focused tests for every changed relationship component/query.
- `npx vitest run tests/relationship-model.test.ts`.
- Full `npx vitest run`.
- `npx tsc --noEmit --incremental false`.
- `npm run lint`.
- `npm run build`.

Compare full-suite results with the documented WEB-03C baseline: **514 tests, 509 pass, 5 failures plus 1 suite failure** (the previously documented failures in compare, compatibility, phase9-ux ×2, spec10n, and search.test.ts). Do not label existing failures as new; do not hide or rewrite them. If failures increase or new failures appear, investigate and stop at the gate.

If a command cannot run, record the exact command, exit status, and reason. Do not claim PASS without evidence.

---

## 4. Safety and no-side-effect rules

- Sanity access must be read-only. No create/update/delete/publish/unpublish/reference mutation.
- No production URL, metadata, canonical, sitemap, robots, redirect, or content changes.
- No Vercel deployment, DNS, environment-variable, or hosting changes.
- No Git add/commit/push, branch merge, force operation, or history rewrite.
- Do not modify the root checkout or unrelated dirty files.
- Do not fix WEB-03I items early.
- Do not start WEB-03E, WEB-03F, WEB-03G, WEB-03H, or WEB-03I.
- Stop immediately if a mandatory gate fails, the baseline differs, scope expansion is required, or unexpected user changes are detected.

---

## 5. Definition of Done

WEB-03D is complete only when all applicable items below are evidenced:

- [ ] Mandatory preflight gates passed in order.
- [ ] Exact baseline verified in the clean implementation worktree.
- [ ] Root checkout and its pre-existing changes left untouched.
- [ ] WEB-03 spec, WEB-02, WEB-03A, WEB-03B, WEB-03C, current state, and checkpoints read.
- [ ] WEB-03C selectors reused; no duplicate relationship-selection logic.
- [ ] RelatedPosts migrated to `selectRelatedArticles`.
- [ ] Explicit-vs-empty fallback semantics preserved and documented.
- [ ] `publishedAt` and other required fields included in caller projections.
- [ ] Related Entities and Troubleshoot rendered as separate groups.
- [ ] Article → Tool uses reverse references first, with verified fallback coverage.
- [ ] Learning-path module is based only on real path membership.
- [ ] Article page has no more than three contextual relationship blocks.
- [ ] Cross-module duplicate destinations are handled and tested.
- [ ] No empty modules/headings.
- [ ] No category URL change, Tool → Problem implementation, schema change, Sanity write, or editorial mutation.
- [ ] Focused tests pass.
- [ ] TypeScript, lint, and build pass.
- [ ] Full-suite results compared with WEB-03C baseline; all new failures resolved or phase marked BLOCKED.
- [ ] Final diff contains only approved WEB-03D files.
- [ ] Report and `report/AQUA_BLOG_CURRENT_STATE.md` / checkpoint updated according to project conventions.
- [ ] No commit, push, deploy, or production mutation.

**If any mandatory criterion fails: status = BLOCKED. Do not proceed to the next phase.**

---

## 6. Required deliverables

Create/update only the files justified by the approved scope and repository conventions:

1. Implementation changes in `tmp/core-impl-worktree`.
2. Focused tests.
3. `report/AQUAMIND_WEB_03D_RELATIONSHIP_COMPONENTS.md` containing:
   - Status (PASS / BLOCKED).
   - Date and exact baseline.
   - Gate-by-gate preflight evidence.
   - Source/query audit and verified route-to-tool-document mapping.
   - Before/after relationship module map.
   - Files changed and rationale.
   - Selector wiring and projection details.
   - Duplicate handling and empty-state behaviour.
   - Tests/commands with exact results.
   - Full-suite comparison against WEB-03C baseline.
   - Git/worktree diff and final status.
   - Deferred issues and explicit confirmation that no remote side effects occurred.
4. Update `report/AQUA_BLOG_CURRENT_STATE.md` and the active WEB-03 checkpoint only as required by the project workflow; preserve historical records and do not rewrite unrelated sections.

Do not create a new generic roadmap or start another phase.

---

## 7. Final response format

Return a concise implementation summary with:

- **Status:** PASS or BLOCKED.
- **Baseline/worktree:** exact commit and cleanliness.
- **Implemented:** bullet list.
- **Validation:** focused tests, full suite, TypeScript, lint, build.
- **Files changed:** exact paths.
- **Deferred:** explicitly state Tool → Problem (03F), category/hub URL work (03E), malformed links and breadcrumb accessibility (03I).
- **Side effects:** explicitly confirm no Sanity writes, commit/push, deployment, or production changes.
- **Next step:** wait for explicit approval before WEB-03E. Do not start it automatically.
