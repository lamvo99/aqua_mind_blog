# AquaMind WEB-03 — Internal Linking Architecture
## OpenCode Execution Prompt — Phase 03A Read-Only Baseline

**Project:** AquaMind Blog  
**Production URL:** https://www.aquamind.life  
**Expected production baseline:** `56d3bde6e0fe0833dc134c3f62a62084e8907eec`  
**Specification:** `AQUAMIND_WEB_03_INTERNAL_LINKING_ARCHITECTURE.md`  
**Execution mode:** READ-ONLY — WEB-03A only

---

## 1. Mission

Start WEB-03 using the approved WEB-03 specification.

Execute **WEB-03A — Existing Link Inventory** only. Inspect the actual repository and Sanity schema/source definitions, then produce a factual inventory of the current internal-link architecture.

This is a baseline and discovery phase. It is **not** authorization to implement, refactor, edit Sanity content, change schemas, or deploy.

Do not assume WEB-03 is unimplemented. Historical current-state documents mention prior internal-link work. Verify the current production commit and actual source before identifying gaps or proposing changes.

## 2. Mandatory project rules

1. Read the repository's current `AGENTS.md`, project instructions, `report/AQUA_BLOG_CURRENT_STATE.md`, relevant WEB-02/WEB-03 specifications, and latest SEO Phase 02 reports/checkpoints before acting.
2. Follow mandatory SPEC gates in their documented order. If any mandatory gate is FAIL or BLOCKED, stop immediately and report it.
3. Confirm the actual repository path, branch, HEAD, `origin/main`, worktree status, and whether the checkout is the intended clean worktree.
4. Expected baseline is production commit `56d3bde6e0fe0833dc134c3f62a62084e8907eec`. If the checkout differs, do not silently switch, reset, stash, or cherry-pick. Report the mismatch and stop.
5. If the worktree is dirty or contains unrecognized user work, do not modify or clean it. Stop before any write.
6. Use source code and Sanity schema definitions as evidence. Do not infer implementation from old reports alone.
7. Treat Sanity as the content source of truth. Sanity queries, if needed, must be read-only and must not expose secrets or private user data.
8. Preserve the frozen Database V1 contract. Do not change schemas, IDs, slugs, references, documents, or dataset content.
9. Do not modify any source, configuration, schema, content, tests, lockfiles, or generated files during this phase.
10. No Sanity create/patch/publish/delete; no GSC mutations; no Vercel, DNS, redirect, or environment changes.
11. No commit, push, branch creation, deployment, or rollback.
12. Do not select article topics, prioritize keyword volume, or create a publishing calendar. Those belong to the separate **Quản lý chủ đề** workflow.
13. Do not work on article body images or image generation.
14. Do not add new dependencies or run destructive commands.

## 3. Scope — WEB-03A inventory

Inspect and document the actual implementation for:

### A. Global navigation and hubs
- Navbar and footer destinations.
- Homepage links to major hubs and resource surfaces.
- Hub pages and their links to supporting resources.
- Category pages and their role in discovery.
- Start Here and Learn navigation.

### B. Article relationships
- Article body contextual links (Portable Text link annotations and rendering).
- Related Posts data model and rendering.
- Any explicit article-to-hub, article-to-entity, article-to-problem, article-to-tool, or article-to-learning-path references.
- Related content selection logic: explicit references, tags, category, GROQ-derived, or other logic.
- Duplicate or overlapping relationship modules.
- Link behavior for missing, draft, unpublished, or invalid references.

### C. Entity relationships
Inspect each applicable type and route:
- Species / fish
- Plants
- Corals
- Invertebrates
- Equipment
- Inspiration / styles

Record links to care guides, related articles, other entities, problems, tools, and learning resources where present.

### D. Problems and diagnosis
- Problem hub → problem detail.
- Problem detail → related articles, entities, parameters, tools, other problems.
- Diagnosis wizard → problem detail or other resources.
- Whether the user has a meaningful next action.

### E. Tools
Inventory tool routes and determine:
- Which explanatory article or guide links to each tool.
- Which tools link back to explanatory content.
- Problem-to-tool relationships.
- Whether tool pages have contextual explanation or are isolated.

Do not assume every tool needs every relationship.

### F. Learning Paths and Inspiration
- Learning Path → article/tool/entity/problem resources.
- Resource → Learning Path reverse links, where useful.
- Inspiration/style → plants, hardscape, equipment, livestock, setup guides.
- Identify empty or non-rendering relationship modules.

### G. Breadcrumbs and URL behavior
- Breadcrumb generation and hierarchy for every relevant route family.
- Whether breadcrumb destinations reflect the WEB-02 IA.
- Canonical/indexability considerations for destinations.
- Check for links to search-result URLs, temporary filters, query parameters, pagination variants, non-canonical URLs, or invalid slugs in SEO-facing modules.
- Do not change canonical or routing behavior.

### H. Crawlability, accessibility, mobile
- Are internal links ordinary crawlable anchors/Next links with valid hrefs?
- Are cards semantic links rather than clickable divs?
- Are anchor labels descriptive?
- Are new tabs used unnecessarily?
- Are link modules usable on mobile without overwhelming the page?
- Check keyboard/focus behavior only from source; do not perform visual redesign.

## 4. Required deliverables

Create exactly one report:

`report/AQUAMIND_INTERNAL_LINK_CURRENT_STATE.md`

The report must contain:

1. **Execution metadata**
   - Date/time and environment.
   - Repo path, branch, HEAD, origin/main.
   - Worktree state.
   - Production baseline confirmation.

2. **Executive summary**
   - What is already implemented.
   - What is partially implemented.
   - What is missing or cannot be verified.
   - Explicit distinction between source-confirmed facts and historical report claims.

3. **Route and relationship inventory**
   - Route families and source files.
   - Link sources and destinations.
   - Data source / relationship method.
   - Render conditions.
   - Relevant Sanity schema fields and GROQ projections.

4. **Link graph matrix**
   Use this table and fill every row with evidence:

   | From | To | Current | Evidence (file/schema/query) | Method | Gap / note |
   |---|---|---|---|---|---|
   | Homepage | Hub | | | | |
   | Hub | Supporting content | | | | |
   | Article | Hub | | | | |
   | Article | Article | | | | |
   | Article | Entity | | | | |
   | Article | Problem | | | | |
   | Article | Tool | | | | |
   | Article | Learning Path | | | | |
   | Entity | Article | | | | |
   | Entity | Entity | | | | |
   | Entity | Problem | | | | |
   | Problem | Article | | | | |
   | Problem | Entity / Parameter | | | | |
   | Problem | Tool | | | | |
   | Tool | Article / Guide | | | | |
   | Learning Path | Resource | | | | |
   | Resource | Learning Path | | | | |
   | Inspiration | Entity / Setup Guide | | | | |
   | Breadcrumb | Parent hub | | | | |

5. **Existing components and data model**
   - Existing reusable relationship components.
   - Existing schema reference fields.
   - Derived vs explicit vs editorial body links.
   - Any duplicate functionality.
   - Do not recommend new fields until existing fields have been checked.

6. **Risk and gap register**
   - Broken/missing destinations.
   - Orphan or potentially isolated indexable pages (only if provable from available source/data).
   - Duplicate link blocks.
   - Weak/incorrect hierarchy.
   - Non-canonical or utility URLs exposed as SEO destinations.
   - Empty modules or links to unavailable resources.
   - Mark each as CONFIRMED / POSSIBLE / NOT VERIFIED.

7. **WEB-03B–03I recommendations**
   - Ordered by dependency and risk.
   - Minimal changes first.
   - Identify what can be solved with existing fields/components.
   - Identify any proposed schema changes separately as proposals only.
   - Do not implement any of them in this phase.

8. **QA and no-change statement**
   - Commands/checks executed.
   - No source/Sanity/config changes.
   - No commit/push/deploy.
   - Any limitations or unavailable credentials/data.

## 5. Evidence requirements

- Cite exact repository paths and line ranges in the report.
- For Sanity schema evidence, include schema file and field names.
- For GROQ, identify query file and projected fields.
- For route-level rendering, identify the route and component.
- Do not write vague statements such as “internal linking is good”.
- Do not label a page orphan unless incoming links were actually measured across the relevant route/content scope.
- If live Sanity data access is unavailable, state that clearly; do not fabricate document counts or link graph totals.
- Separate “not found in inspected scope” from “does not exist anywhere”.

## 6. Stop conditions

Stop immediately and report BLOCKED if:
- Expected baseline commit does not match.
- Worktree is dirty or includes unrecognized user work.
- Required SPEC gate fails.
- Repository instructions are missing or contradictory.
- Read-only access cannot be guaranteed.
- Sanity access would require a write-capable action or risky credential handling.

Do not try to repair a stop condition.

## 7. Final response format

When complete, return:
- Status: PASS / FAIL / BLOCKED.
- Baseline commit and worktree status.
- Report path.
- 5–10 most important findings.
- Whether WEB-03B can begin safely.
- Explicit confirmation that no source, Sanity, Git, or Production changes occurred.

**Do not proceed to WEB-03B or any implementation automatically. Wait for review and approval.**
