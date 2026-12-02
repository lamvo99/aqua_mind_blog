# AquaMind WEB-03B — Link Graph Matrix (Read-Only Architecture Design)

## 0. Mission

Execute **WEB-03B — Link Graph Matrix** for the AquaMind website.

This phase translates the approved WEB-03 Internal Linking Architecture and the completed WEB-03A source inventory into an evidence-based internal-link matrix and implementation sequence.

**This is an architecture/design phase only. Do not implement links or modify application code.**

Primary deliverable:

```text
report/AQUAMIND_INTERNAL_LINK_MATRIX.md
```

## 1. Project baseline and scope

- Repository: `F:\AquaMind\aqua_mind_blog`
- Branch expected: `main`
- Required baseline commit: `56d3bde6e0fe0833dc134c3f62a62084e8907eec`
- Production baseline: the production deployment associated with that commit.
- WEB-03 specification: `AQUAMIND_WEB_03_INTERNAL_LINKING_ARCHITECTURE.md`
- Prior IA specification: `AQUAMIND_WEB_02_INFORMATION_ARCHITECTURE_AUDIT.md`
- WEB-03A inventory: `report/AQUAMIND_INTERNAL_LINK_CURRENT_STATE.md`
- Project source of truth: `report/AQUA_BLOG_CURRENT_STATE.md`

Use the repository versions of these documents. Do not rely solely on this prompt or historical chat summaries.

### 1.1 Required preflight gates — execute in project-defined order

Before inspecting or writing anything:

1. Read all applicable repository instructions (`AGENTS.md`, `CLAUDE.md`, and any nested instructions that apply).
2. Read the current project state and the WEB-02 / WEB-03 specifications.
3. Read the completed WEB-03A report in full.
4. Verify the current branch, HEAD commit, and Git worktree status.
5. Verify that the baseline is exactly `56d3bde6e0fe0833dc134c3f62a62084e8907eec`.
6. Verify that the WEB-03A report exists and has status PASS.
7. Confirm that the intended operation can remain read-only except for creating the single deliverable report.

**Stop immediately with BLOCKED** if any mandatory gate fails, the baseline differs, the worktree is dirty, the WEB-03A report is missing/not PASS, repository instructions conflict, or safe read-only inspection cannot be guaranteed. Do not repair or clean anything. Do not proceed on a different baseline.

If repository instructions define additional mandatory SPEC gates, execute them in their required order. Do not skip, reorder, or reinterpret a failed gate.

## 2. Strict change boundary

### Allowed
- Read source code, tests, schemas, GROQ queries, scripts, and project reports.
- Inspect existing route/component behavior and existing data relationships.
- Run read-only commands that do not mutate project files or remote systems.
- Create or update **only** `report/AQUAMIND_INTERNAL_LINK_MATRIX.md`.

### Forbidden
- No edits to application source, tests, scripts, configuration, dependencies, schemas, or content.
- No Sanity writes, mutations, imports, migrations, or content publishing.
- No changes to `report/AQUA_BLOG_CURRENT_STATE.md`, checkpoints, WEB-03A report, or any other report.
- No Git add, commit, checkout, reset, clean, stash, rebase, merge, cherry-pick, or push.
- No deployment, Vercel action, production mutation, or URL migration.
- No mass auto-linking, keyword-based auto-linking, or speculative relationship generation.
- Do not create new Sanity fields or schema proposals as if they were approved.
- Do not fix the three broken links identified in WEB-03A during this phase.

The expected final Git difference is exactly one new/modified untracked report:
`report/AQUAMIND_INTERNAL_LINK_MATRIX.md`.
If any other file changes, stop and report the unexpected change; do not revert it.

## 3. Source evidence and interpretation rules

Treat the WEB-03 specification as the target architecture and WEB-03A as the current-state evidence baseline. Validate important claims against the current repository where practical.

For every material current-state claim, provide:
- exact repository path;
- line range or exact symbol/function/component;
- relevant schema field and GROQ projection, where applicable;
- whether the relationship is explicit, derived, editorial/body-authored, or UI-generated;
- whether the relationship is rendered for published content and under what conditions.

Use these evidence labels consistently:

- **CONFIRMED** — directly verified in source/schema/query or measured data.
- **PARTIAL** — exists but incomplete, conditional, inconsistent, or not rendered in all intended contexts.
- **MISSING** — verified absent within the inspected scope.
- **POSSIBLE** — plausible concern, not fully verified.
- **NOT VERIFIED** — unavailable evidence or access limitation.

Do not turn “not found in inspected files” into “does not exist anywhere.” Distinguish source-confirmed behavior from WEB-03A historical counts. If live Sanity data is unavailable, do not invent current document counts or relationship totals.

Do not assume that two pages should link merely because they share a keyword or category. Each proposed relationship must have a reader/task rationale.

## 4. Required analysis

### 4.1 Validate the WEB-03A findings

Recheck and classify the following reported observations. Do not blindly repeat them; confirm, refine, or mark NOT VERIFIED:

1. Three malformed contextual links on `why-is-my-aquarium-nitrate-always-high` that omit the URL scheme and render as broken destinations.
2. `post.relatedPosts` data exists but is not currently rendered as the intended explicit article-to-article relationship.
3. `RelatedPosts` currently uses category/newest-post selection rather than the article's explicit `relatedPosts` references.
4. `tool.relatedPosts` exists in data but is unused, while tool-to-guide relationships are currently hardcoded in `lib/related.ts`.
5. Article-to-entity/problem/tool/learning-path relationship coverage is uneven or indirect.
6. Entity pages have uneven related-article relationships; `knowledgeBody` contextual-link usage was reported as absent.
7. Inspiration plant/equipment modules exist but have no populated source relationships in the inspected documents.
8. Category hub links currently expose a mixture of canonical category routes and query-filter URLs; inspect whether these are appropriate as navigation destinations versus SEO relationship destinations.
9. Problem pages have uneven related-article/tool relationships.
10. Tool pages have related-resource modules, but relationship semantics and consistency need assessment.
11. Breadcrumbs exist across route families; assess their role separately from contextual/hub links.

If the source does not support a claim, say so explicitly.

### 4.2 Build the link graph matrix

Create a matrix that covers at least these relationship directions:

| From | To | Current state | Desired state | Proposed method |
|---|---|---|---|---|
| Homepage | Primary hubs | | | |
| Primary hub | Supporting resources | | | |
| Supporting resource | Primary hub | | | |
| Article | Article | | | |
| Article | Entity | | | |
| Article | Problem | | | |
| Article | Tool | | | |
| Article | Learning Path | | | |
| Entity | Article | | | |
| Entity | Related Entity | | | |
| Entity | Problem | | | |
| Problem | Article / Guide | | | |
| Problem | Entity / Parameter | | | |
| Problem | Tool | | | |
| Tool | Article / Guide | | | |
| Tool | Problem | | | |
| Learning Path | Article / Tool / Entity / Problem | | | |
| Article / Resource | Relevant Learning Path | | | |
| Inspiration | Style / Plant / Equipment / Livestock | | | |
| Inspiration | Setup Guide / Article | | | |
| Breadcrumb | Parent route / hub | | | |
| Navigation / Footer | Primary destination | | | |

For each row, include:
- current status (CONFIRMED / PARTIAL / MISSING / POSSIBLE / NOT VERIFIED);
- source evidence;
- desired status (Yes / Relevant only / No / Conditional);
- relationship type;
- proposed implementation mechanism;
- user benefit and topical/task relevance;
- risk or caveat;
- implementation phase dependency.

The matrix must be specific enough to guide WEB-03C onward, not just a generic checklist.

### 4.3 Classify relationship importance

Use the WEB-03 priority model and explain each classification:

- **Tier 1 — Critical:** required for core user journeys, essential hierarchy, or a high-value diagnostic/learning task.
- **Tier 2 — Important:** materially improves discovery and topical context but is not required on every page.
- **Tier 3 — Optional:** useful only where the specific content supports it.

For every proposed link type, state:
- whether it is mandatory, relevant-only, conditional, or discouraged;
- where it should appear (body, hub module, related-resource module, CTA, breadcrumb, navigation);
- whether it should be editorially selected or safely derived;
- what should prevent it from rendering (draft target, missing slug, irrelevant relationship, duplicate module, invalid route).

Do not force every page to link to every surface.

### 4.4 Define relationship direction and reciprocal expectations

Use WEB-03 directionality rules. Explicitly distinguish:
- one-way links that are sufficient;
- relationships that should normally be reciprocal;
- relationships where reciprocity is not required;
- cases where reciprocal links would create clutter or circular navigation.

Do not impose reciprocal links mechanically. A valid contextual link from an article to a tool does not automatically require a link back from the tool unless the tool has a genuinely useful explanatory relationship.

### 4.5 Evaluate the existing data model before recommending changes

Inventory existing fields and mechanisms relevant to:
- post references and `relatedPosts`;
- entity related articles/entities/problems;
- problem related articles/tools/entities/parameters;
- tool related posts/problems/entities;
- learning path resource references;
- inspiration style/plants/equipment/livestock/related articles;
- Portable Text internal links;
- category hierarchy and route generation.

For each relationship, recommend one preferred source of truth:
1. explicit existing Sanity reference;
2. existing structured data / deterministic derivation;
3. editorial contextual link in article body;
4. UI-generated module from validated relationships.

Avoid duplicate sources of truth. Do not recommend a new field if an existing field can serve the purpose. Any genuinely necessary schema change must be clearly marked **PROPOSAL ONLY — NOT APPROVED**, with rationale and migration/data implications. Prefer no schema change unless evidence proves it necessary.

### 4.6 Define safeguards

The matrix and recommendations must include safeguards against:
- broken or malformed internal URLs;
- links to drafts, missing documents, or invalid slugs;
- query/filter URLs being treated as canonical SEO destinations;
- duplicate link blocks or repeated destinations on the same page;
- irrelevant keyword-only links;
- excessive contextual-link density;
- automatic reciprocal-link loops;
- empty modules;
- inaccessible anchor text or non-descriptive link labels;
- exposing utility/search/filter routes as primary SEO destinations.

Preserve current URL structures unless a separately approved phase explicitly changes them.

### 4.7 Create a prioritized implementation roadmap

Map recommendations to the official WEB-03 phases:
- WEB-03C — Relationship Model
- WEB-03D — Reusable Components
- WEB-03E — Hub Connectivity
- WEB-03F — Problem / Tool Loop
- WEB-03G — Entity Connectivity
- WEB-03H — Orphan Detection
- WEB-03I — QA

For each item include:
- priority;
- dependency;
- scope;
- files/schema/data likely involved (only if evidence supports this);
- whether existing fields/components are sufficient;
- risks;
- acceptance criteria;
- whether it requires separate explicit approval because it touches Sanity data/schema, URLs, or production.

Do not start any later phase automatically.

## 5. Required report structure

Write `report/AQUAMIND_INTERNAL_LINK_MATRIX.md` with these sections:

1. **Executive Summary**
   - WEB-03B status;
   - baseline commit;
   - key architectural conclusions;
   - whether the current model can support implementation without schema changes.

2. **Scope, Sources, and Method**
   - documents and source files inspected;
   - routes and data scope;
   - limitations and unavailable access.

3. **Validated WEB-03A Findings**
   - each finding: confirmed/refined/rejected/not verified;
   - evidence and exact paths/lines.

4. **Current Relationship Inventory**
   - current relationship source;
   - rendering location/condition;
   - explicit vs derived vs editorial vs UI-generated;
   - relevant schema/query/component evidence.

5. **Target Link Graph**
   - readable graph or Mermaid diagram;
   - distinguish primary hubs, supporting resources, and task workflows.

6. **Internal Link Matrix**
   - full matrix described in section 4.2.

7. **Priority and Directionality Rules**
   - Tier 1/2/3;
   - mandatory/relevant-only/conditional/discouraged;
   - reciprocal vs one-way rules.

8. **Relationship Source-of-Truth Decision**
   - preferred existing field/mechanism per relationship;
   - duplicate/overlap concerns;
   - schema changes, if any, explicitly marked proposal only.

9. **Linking Safeguards and Rendering Rules**
   - validation, draft filtering, URL handling, accessibility, duplicate prevention, empty-state behavior.

10. **WEB-03C–03I Implementation Roadmap**
    - ordered tasks, dependencies, acceptance criteria, risk, and approval boundaries.

11. **Risks, Open Questions, and Not-Verified Items**

12. **WEB-03B Acceptance Checklist**
    - check each requirement and provide evidence.

13. **No-Change / Git Verification**
    - confirm only the designated report was created/updated;
    - confirm no source, test, script, schema, Sanity, config, current-state, Git history, or Production change;
    - show final `git status --short` and diff summary.

## 6. Acceptance criteria

WEB-03B is PASS only if:

- [ ] All mandatory preflight gates passed in order.
- [ ] Exact baseline commit verified.
- [ ] Worktree was clean before work.
- [ ] WEB-03A report was read and its important findings validated.
- [ ] Matrix covers all required route/resource relationship directions.
- [ ] Every material current-state claim has exact evidence or is clearly marked NOT VERIFIED.
- [ ] Current and desired states are clearly separated.
- [ ] Link priorities and directionality are explicit.
- [ ] Existing data model is evaluated before any schema proposal.
- [ ] Roadmap is dependency-ordered across WEB-03C–03I.
- [ ] No implementation or remote mutation occurred.
- [ ] Only `report/AQUAMIND_INTERNAL_LINK_MATRIX.md` changed/was created.

If any acceptance criterion cannot be met, mark it PARTIAL or BLOCKED and explain why. Do not claim PASS by assumption.

## 7. Final response to the user

Return a concise Vietnamese summary containing:
- Status: PASS / PARTIAL / FAIL / BLOCKED.
- Baseline and initial/final worktree status.
- Report path.
- 5–8 most important architectural decisions/findings.
- Whether WEB-03C can safely begin.
- Explicit no-change confirmation.

**Stop after WEB-03B. Wait for review and explicit approval before WEB-03C.**
