# AquaMind WEB-03C — Relationship Model & Pure Selectors

## 0. Mission

Implement **WEB-03C — Relationship Model** for AquaMind, using the approved WEB-03 architecture and WEB-03B Link Graph Matrix.

This is the first implementation phase of WEB-03. The scope is deliberately narrow:

- formalize the relationship source-of-truth model;
- implement or refine pure selectors for the approved reverse relationships;
- add focused unit tests;
- document the result and stop.

**Do not implement UI components or start WEB-03D.**

## 1. Approval and baseline

The user has explicitly approved WEB-03C only.

- Repository: `F:\AquaMind\aqua_mind_blog`
- Required baseline: `56d3bde6e0fe0833dc134c3f62a62084e8907eec`
- Expected clean inspection/implementation worktree: `tmp/core-impl-worktree`
- Expected baseline relationship: worktree HEAD = `origin/main` = production baseline.
- WEB-03B report: `report/AQUAMIND_INTERNAL_LINK_MATRIX.md`
- WEB-03A report: `report/AQUAMIND_INTERNAL_LINK_CURRENT_STATE.md`
- WEB-03 specification: `docs/AQUAMIND_WEB_03_INTERNAL_LINKING_ARCHITECTURE.md`
- WEB-02 specification: `docs/AQUAMIND_WEB_02_INFORMATION_ARCHITECTURE_AUDIT.md`
- Current-state source: `report/AQUA_BLOG_CURRENT_STATE.md`

Read the actual repository documents. Do not rely solely on this prompt or chat summaries.

## 2. Mandatory preflight gates

Execute project-defined SPEC gates in their documented order. Do not skip, reorder, or reinterpret any gate.

Before editing:

1. Read all applicable repository instructions (`AGENTS.md`, `CLAUDE.md`, nested instructions, and project workflow/spec rules).
2. Read `report/AQUA_BLOG_CURRENT_STATE.md` and relevant checkpoints.
3. Read WEB-02 and WEB-03 specifications in full, especially relationship directionality, link types, and Definition of Done.
4. Read WEB-03A and WEB-03B reports in full, including evidence, source-of-truth decisions, safeguards, roadmap, and open questions.
5. Verify current branch, HEAD, and worktree status.
6. Verify the implementation worktree is at exactly `56d3bde6e0fe0833dc134c3f62a62084e8907eec`.
7. Verify `origin/main` still points to the expected baseline. If remote access is unavailable, report that fact; do not silently substitute another ref.
8. Confirm the implementation worktree is clean before changes.
9. Identify the exact files and tests required for WEB-03C, and confirm the proposed scope does not require schema, UI, URL, Sanity, or Production changes.

**Stop immediately with BLOCKED** if:
- baseline differs;
- implementation worktree is dirty;
- current-state/spec gates fail;
- repository instructions conflict;
- the relevant source model cannot be established;
- implementation would require an unapproved schema, URL, UI, Sanity, or production change.

Do not clean, reset, stash, checkout, or otherwise repair a dirty worktree. Do not work from the stale/dirty root checkout. As in WEB-03A/03B, use only the verified clean worktree.

## 3. Approved WEB-03B architecture decisions

Treat these as the approved design basis for WEB-03C:

### 3.1 Relationship sources of truth

| Relationship | Primary source | Fallback / rule |
|---|---|---|
| Article → Article | `post.relatedPosts` | Category overlap only when no valid explicit related posts remain; fallback is not additive |
| Article → Entity | Reverse `references(postId)` | Existing entity references only; no keyword inference |
| Article → Problem | Reverse `references(postId)`, filtered to problem type | Separate semantic group from entities at the selector/model level where practical |
| Article → Tool | Reverse `tool.relatedPosts` | Existing keyword rules only when no explicit tool relationship applies; deduplicate by destination |
| Article → Learning Path | Reverse `collection.steps[].post` | Actual path membership only |
| Entity → Article | Entity `relatedPosts` | Existing explicit references |
| Entity → Entity | Existing compatibility/equipment references | No similarity inference |
| Entity → Problem | Existing `relatedProblems` | No title/keyword matching |
| Problem → Article | Problem `relatedPosts` | Existing explicit references |
| Problem → Tool | Problem `relatedTools` | Existing explicit references |
| Tool → Article/Guide | `tool.relatedPosts` | Hardcoded `TOOL_LEARN_LINKS` only for routes with no Sanity tool document |
| Tool → Problem | Reverse `problem.relatedTools` | Actual reverse references only |
| Learning Path → Resource | `collection.steps` | Explicit ordered steps |
| Resource → Learning Path | Reverse `collection.steps[].post/tool` | Actual membership only |
| Inspiration → Entity/Article | Existing `plants`, `equipment`, `relatedPosts` | No keyword inference |

### 3.2 Explicitly deferred / not approved

- No schema additions.
- No `problem.relatedEntities` or `relatedParameters`.
- No new parameter document type.
- No `inspiration.livestock`.
- No new article relationship fields (`relatedEntities`, `relatedProblems`, `relatedTools`, `learningPaths`).
- No category URL change from `?category=` to `/category/<slug>` (WEB-03E requires separate approval).
- No Sanity content edits or reference backfills.
- No article body link repairs (three malformed links remain for WEB-03I).
- No breadcrumb or accessibility UI change (WEB-03I).
- No new UI modules; those belong to WEB-03D onward.

## 4. Scope of implementation

### 4.1 Relationship model

Inspect existing helpers and types first, especially:

- `lib/article-links.ts`
- `lib/related.ts`
- `lib/hubs.ts`
- `lib/database.ts`
- `lib/posts.ts`
- `lib/relationships.ts`
- relevant Sanity schema projections and GROQ queries
- existing unit tests and test conventions

Do not assume the file list is exhaustive. Follow the actual dependency graph and project conventions.

Create or refine a small, typed relationship model that makes the approved relationship semantics explicit. Prefer existing types and helpers over duplicate abstractions.

The model should distinguish, where needed:
- explicit reference relationships;
- reverse-derived relationships;
- editorial body links;
- deterministic fallback relationships;
- UI-generated presentation (but do not implement UI in this phase).

Do not create an over-generalized graph framework or a new runtime dependency.

### 4.2 Pure selector API

WEB-03B proposed these selector responsibilities:

- `selectRelatedEntities`
- `selectRelatedProblems`
- `selectRelatedTools`
- `selectLearningPaths`

Implement these exact names only if they fit the existing architecture and naming conventions. If an equivalent existing helper is safer, reuse/refine it and document the mapping. Do not create duplicate selector APIs.

Selectors must be pure:
- deterministic output for the same input;
- no network, Sanity client, filesystem, browser, environment, or global state access;
- no mutations of inputs;
- no hidden time-dependent behavior;
- no side effects;
- stable ordering;
- typed inputs and outputs.

Where reverse relationship data is fetched from Sanity, keep the data-fetch/query layer separate from pure selection/normalization logic. Do not place Sanity client calls inside pure selectors.

### 4.3 Required selector behavior

Implement only relationship selectors justified by WEB-03B and available source data.

At minimum cover the following behavior, subject to actual query/data shape:

1. **Article → Article**
   - explicit `post.relatedPosts` is primary;
   - filter invalid, draft, unpublished, missing-slug, or duplicate targets using existing project rules;
   - use category fallback only when no valid explicit result remains;
   - never concatenate explicit and fallback results;
   - stable deterministic order.

2. **Article → Entity / Problem**
   - preserve reverse-reference semantics;
   - keep entities and problems separable (do not collapse them into one undifferentiated list);
   - exclude draft/missing/invalid destinations;
   - deduplicate by canonical destination/type;
   - do not infer relationships from title, category, or keyword.

3. **Article → Tool**
   - derive from `tool.relatedPosts` where explicit reference data exists;
   - keep keyword fallback behavior separate and lower priority;
   - do not duplicate an explicitly derived tool destination with fallback output;
   - do not treat every tool as relevant to an article.

4. **Article → Learning Path**
   - derive only from actual `collection.steps[].post` membership;
   - no category/tag inference;
   - preserve path identity and deterministic order;
   - filter non-navigable/draft targets according to existing project rules.

5. **Tool → Problem**
   - derive only from actual `problem.relatedTools` references;
   - preserve problem/tool identity;
   - no keyword inference;
   - stable order and navigability filtering.

6. **Tool → Guide**
   - use `tool.relatedPosts` as the source of truth for Sanity-backed tool documents;
   - retain `TOOL_LEARN_LINKS` only for non-Sanity tool routes, after verifying the exact route/document mapping;
   - do not merge both sources for the same tool.

If WEB-03C’s current code/query shapes do not permit one of these selectors without changing schema, UI, URL, or Sanity data, do not force it. Document the blocker and keep the phase within scope.

### 4.4 Validation and shared safeguards

Reuse existing validation helpers where possible, including slug/navigation preparation helpers. Avoid creating competing validators.

At selector boundaries:
- reject missing/empty slugs;
- reject invalid slug values using the project’s existing slug rules;
- reject drafts and unpublished records according to the established publication contract;
- deduplicate by stable identity/canonical href;
- avoid malformed or query/filter destinations;
- do not generate URLs from untrusted display text;
- do not render or return empty/invalid targets;
- preserve useful source order where editorial order exists.

Do not silently change existing route construction or canonical URL behavior.

### 4.5 Fallback behavior

Fallbacks must be explicit and predictable:
- explicit relationships always take precedence;
- fallback is used only when the explicit relationship list has zero valid navigable targets;
- fallback results must be deduplicated and validated by the same rules;
- never combine fallback and explicit lists merely to increase link count;
- fallback must not override an explicit editorial decision to have no relationship if the data model can distinguish that state. If the existing model cannot distinguish “unset” from “intentionally empty,” document the limitation rather than inventing semantics.

## 5. Tests

Add or update focused unit tests following existing test framework and conventions.

Test at least:

- explicit article related posts win over category fallback;
- category fallback runs only when no valid explicit target remains;
- explicit and fallback results are never concatenated;
- draft/unpublished/missing-slug/invalid-slug targets are excluded;
- duplicate targets are removed;
- stable ordering is preserved;
- entities and problems are classified separately;
- tool reverse relationships derive only from `tool.relatedPosts`;
- keyword fallback does not duplicate explicit tool relationships;
- learning path membership is based only on `collection.steps`;
- tool→problem derives only from `problem.relatedTools`;
- no mutation of input arrays/objects;
- empty inputs return safe empty results;
- malformed/query destinations are not emitted.

Use realistic fixtures matching actual GROQ projections/schema types. Do not fabricate fields that do not exist.

Run the narrow relevant tests first, then the project-required test/analyze/build gates if practical and safe. If full suite is expensive or environment-blocked, report exact commands and results; do not claim PASS.

## 6. Change boundaries

### Allowed
- Source code directly required for the WEB-03C relationship model and pure selectors.
- Focused unit tests for those selectors.
- A WEB-03C implementation report:
  `report/AQUAMIND_WEB_03C_RELATIONSHIP_MODEL.md`
- A narrowly scoped checkpoint/current-state update only if repository project rules explicitly require it for every completed phase; preserve existing content and do not rewrite unrelated sections.

### Forbidden
- Any Sanity dataset mutation, content/reference backfill, publish/unpublish, or Studio action.
- Schema changes or migrations.
- UI/component/page changes (WEB-03D+).
- Category URL changes, redirects, canonical/robots changes (WEB-03E or separate approval).
- Broken content-link repairs and breadcrumb accessibility changes (WEB-03I).
- Package/dependency changes unless an existing required test cannot run and separate approval is obtained.
- Changes to unrelated files or unrelated cleanup/refactoring.
- Git add/commit/push, branch changes, reset/clean/stash/rebase/merge/cherry-pick.
- Vercel, DNS, deployment, production, or external service mutations.

Do not edit `report/AQUAMIND_INTERNAL_LINK_MATRIX.md` or WEB-03A report.

If any out-of-scope change becomes necessary, stop and report the blocker rather than expanding scope.

## 7. Implementation sequence

1. Complete all preflight gates.
2. Map current types, projections, existing helpers, and tests.
3. Write a short implementation plan listing exact files and test cases.
4. Confirm each planned file is within the approved WEB-03C boundary.
5. Implement the minimal relationship model/selectors.
6. Add focused unit tests.
7. Run formatting, focused tests, static analysis, and project-required checks.
8. Review the final diff for scope and unintended behavior.
9. Write `report/AQUAMIND_WEB_03C_RELATIONSHIP_MODEL.md`.
10. Update project checkpoint/current-state only if explicitly required by repository rules.
11. Verify final Git status and diff summary.
12. Stop. Do not begin WEB-03D.

## 8. Acceptance criteria

WEB-03C is PASS only if:

- [ ] All mandatory project SPEC gates passed in order.
- [ ] Exact baseline commit verified in the clean implementation worktree.
- [ ] The stale/dirty root checkout was not used or modified.
- [ ] WEB-03, WEB-02, WEB-03A, WEB-03B, and current-state documents were read.
- [ ] Relationship source-of-truth decisions match WEB-03B.
- [ ] Pure selectors are deterministic, typed, side-effect-free, and non-mutating.
- [ ] Explicit references take precedence over fallback; no additive fallback.
- [ ] Draft/missing/invalid/duplicate destinations are safely excluded.
- [ ] Article→Entity and Article→Problem remain distinguishable.
- [ ] Article→Tool and Article→Learning Path are derived only from their approved existing references.
- [ ] Tool→Problem is derived only from `problem.relatedTools`.
- [ ] Tool→Guide source selection respects Sanity-backed vs non-Sanity routes.
- [ ] Focused tests cover positive, negative, empty, duplicate, ordering, and fallback cases.
- [ ] Relevant project checks pass, or blockers are precisely documented.
- [ ] No schema, Sanity, UI, URL, content, or Production changes occurred.
- [ ] Final diff contains only approved WEB-03C source/test/report files and any project-mandated checkpoint update.
- [ ] No commit, push, or deployment occurred.

If a criterion cannot be met, mark it PARTIAL or BLOCKED and explain why. Do not claim PASS by assumption.

## 9. Required report structure

Write `report/AQUAMIND_WEB_03C_RELATIONSHIP_MODEL.md` with:

1. **Status and Baseline**
2. **Preflight / SPEC Gate Results**
3. **Source-of-Truth Decisions Implemented**
4. **Current Code and Data-Flow Map**
5. **Files Changed and Rationale**
6. **Selector API**
   - signatures;
   - input/output types;
   - deterministic ordering;
   - validation/filter rules;
   - explicit vs fallback behavior.
7. **Test Coverage**
8. **Commands and Results**
   - formatting;
   - focused tests;
   - full tests if run;
   - analyze/lint/build if run.
9. **Out-of-Scope Items Not Changed**
10. **Risks / Limitations / Deferred Decisions**
11. **WEB-03C Acceptance Checklist**
12. **Final Git Status / Diff Summary**
13. **Recommendation for WEB-03D**

Include exact paths, symbols, test names, and relevant line ranges. Distinguish implemented behavior from deferred behavior.

## 10. Final response

Return a concise Vietnamese summary with:
- Status: PASS / PARTIAL / FAIL / BLOCKED.
- Baseline and worktree pre/post status.
- Exact files changed.
- Selector APIs and behavior implemented.
- Test/analyze/build commands and results.
- Explicit confirmation that schema, Sanity, UI, URLs, Production, commit/push/deploy were untouched.
- Whether WEB-03D is ready or what must be resolved first.

**Stop after WEB-03C and wait for review. Do not start WEB-03D automatically.**
