# AQUAMIND — DATABASE COVERAGE & DISCOVERY
## PHASE 1: ONE-PASS COMPREHENSIVE AUDIT, GAP ANALYSIS & IMPLEMENTATION-READY DISCOVERY

**Execution mode:** One consolidated OpenCode run  
**Phase type:** Read-only audit and discovery; implementation planning only  
**Priority:** High  
**Project:** AquaMind Blog (`aquamind.life`)  
**Required outcome:** A complete, evidence-backed baseline and implementation-ready decision package. Do not split this into repeated audit/discovery passes.

---

# 0. MISSION

Perform one comprehensive, end-to-end audit of AquaMind's aquarium database/content-discovery experience. Inspect the actual repository, current Sanity data through existing read-only project access, rendered routes, query/selectors, taxonomy, filters, search, navigation, sitemap, and the supplied content-planning/workflow documents.

The objective is to answer, with evidence:

1. What aquarium knowledge/data does AquaMind currently contain?
2. What is missing, thin, duplicated, inconsistent, incorrectly classified, difficult to discover, or not connected to the rest of the site?
3. Can a reader reliably discover information by aquarium environment, organism type, species, coral group, tank style/system, difficulty, care needs, and problem?
4. Does the current database architecture and UX support freshwater, planted, shrimp, marine, reef, fish-only, predator, native/local species, and related aquarium systems without forcing unrelated concepts into the wrong taxonomy?
5. What is the smallest coherent set of improvements that materially improves coverage and discovery?
6. What should be implemented first, what can wait, and what should explicitly not be changed?

This is not a request to start coding improvements. Phase 1 must remain read-only. However, do not stop at a shallow inventory or generic recommendations. Produce a sufficiently detailed implementation-ready plan so Phase 2 does not need to repeat repository exploration, data inventory, taxonomy discovery, or UX auditing.

**Do not ask the user questions during this run.** Where information is unavailable, document the gap, its impact, and the exact evidence needed later. Make clearly labeled recommendations based on evidence, not assumptions.

---

# 1. NON-NEGOTIABLE PROJECT SAFETY RULES

## 1.1 Mandatory SPEC / repository preflight

Before any investigation:

1. Locate and read all applicable project instructions:
   - `AGENTS.md`
   - `CLAUDE.md`
   - project-specific contributor instructions
   - relevant `docs/`, `report/`, and architecture notes
2. Read the latest:
   - `report/AQUA_BLOG_CURRENT_STATE.md`
   - relevant phase checkpoints
   - latest database/content architecture reports, if present
   - latest internal-linking reports where they affect discovery
3. Confirm repository root, branch, HEAD, `origin/main`, worktree state, and any existing worktrees.
4. Identify the active implementation worktree, if one exists. Do not assume the root checkout is the active worktree.
5. Record pre-existing dirty/untracked files and their ownership. Never overwrite, clean, reset, stash, checkout over, or otherwise disturb user work.
6. Inspect package scripts and test conventions before choosing commands.
7. Verify that the supplied content planning workbook and content production workflow are available. Identify their exact paths and inspect them.

**STOP immediately** if the required SPEC/preflight is blocked, repository identity is unclear, the active worktree cannot be safely identified, or the required read-only access to source data is unavailable. Report `BLOCKED` with exact reason. Do not improvise around a failed gate.

## 1.2 Read-only boundary

This phase is strictly read-only.

PROHIBITED:
- Editing application code, tests, configs, schemas, GROQ queries, route files, metadata, styles, or assets.
- Writing, patching, deleting, merging, publishing, or unpublishing Sanity documents.
- Changing slugs, references, categories, tags, taxonomy, or any content field.
- Running migrations, imports, seed scripts, bulk mutations, or scripts that can write to Sanity.
- Changing environment variables, secrets, credentials, or project settings.
- Installing/updating dependencies.
- Committing, amending, rebasing, cherry-picking, pushing, deploying, or triggering production builds/deployments.
- Starting implementation of any recommendation.

Read-only API/query operations are allowed only when the repository's established access method and credentials are already available. Never expose secrets or tokens in logs/reports.

Do not claim a live Sanity audit if only local fixtures, cached data, or code definitions were inspected. Label each evidence source precisely.

## 1.3 No scope creep

- Do not reopen or redo completed WEB-03 Internal Linking work unless a specific discovery dependency needs verification.
- Do not change the approved collection sitemap or `/styles` index work.
- Do not silently reinterpret prior decisions or schema.
- Do not assume every idea in the content planning workbook is intended to become a database entity.
- Do not assume a missing record is an error until the intended scope and source are verified.
- Do not equate content volume with quality or useful coverage.
- Do not invent records, statistics, taxonomic relationships, species care facts, or first-hand experience.
- Separate aquarium knowledge coverage from blog article coverage and from structured database entity coverage.

---

# 2. REQUIRED INPUTS AND SOURCE PRECEDENCE

Inspect and reconcile these sources:

## 2.1 Repository and production state
- Latest `report/AQUA_BLOG_CURRENT_STATE.md`
- Relevant phase checkpoint(s)
- Existing database, entity, taxonomy, discovery, search, and filter audits
- Current source code and route structure
- Existing tests and production-build behavior

## 2.2 Supplied content planning workbook
Inspect the complete workbook, not just the first few rows:
- `aquarium_content_plan.xlsx`
- Enumerate every worksheet.
- Extract all topic rows, group/series names, topic names, content type/status fields, formulas where relevant, and totals.
- Detect duplicate or near-duplicate topics across sheets.
- Identify overlapping subject areas, missing group definitions, inconsistent labels, stale topics, and topics that are out of scope for the structured aquarium database.
- Preserve original sheet and row references for every finding.
- Do not modify the workbook.

## 2.3 Supplied editorial workflow
Inspect:
- `AQUAMIND_CONTENT_PRODUCTION_WORKFLOW(1).md`
- Use its principles to distinguish blog editorial content from structured database entities.
- Preserve its people-first, evidence-based, no-fabricated-experience, no-magic-word-count, editorial-led approach.
- Do not treat the content plan as a direct instruction to publish every listed topic.

## 2.4 Source-of-truth rules
For each claim, state which source supports it:
- Production-rendered route
- Live Sanity published dataset
- Sanity schema
- GROQ/query/selector code
- Local fixture/test data
- Content planning workbook
- Editorial workflow
- Historical report

If sources conflict, do not silently reconcile them. Record the conflict, identify the authoritative source for that particular question, and recommend a decision.

---

# 3. AUDIT SCOPE — COVER THE WHOLE DISCOVERY SYSTEM

## 3.1 Structured database inventory

Build a complete inventory of every database/entity family currently supported by the site.

For each family capture, where applicable:

- Entity family and route pattern
- Sanity document type/schema
- Published document count
- Draft/unpublished count only if safely and legitimately observable
- Count of valid, indexable, rendered detail pages
- Count of records with required fields complete
- Count of records missing key fields
- Count of records with malformed/duplicate slugs
- Count of broken/unresolved references
- Count of records with zero inbound contextual links
- Count of records with weak discovery paths
- Existing category/group/taxonomy structure
- Existing search/filter/sort capabilities
- Whether data is rendered as a listing, detail page, card, filter option, or hidden/unreferenced record
- Relevant source files, schema, GROQ queries, selectors, components, and routes

Include, if present:
- Fish / freshwater species
- Marine fish and marine invertebrates
- Corals: Soft, LPS, SPS, NPS and other actual schema groups
- Shrimp / freshwater and marine shrimp
- Snails, crabs, crayfish, starfish, urchins, anemones and other invertebrates
- Aquatic plants, mosses, algae and macroalgae
- Equipment
- Aquarium styles / aquascaping styles
- Problems / diseases / pests
- Tools / calculators
- Setup collections / learning paths / guides
- Inspiration entries
- Any other entity family actually present

Do not presume these families exist. Discover them from the repository and data.

## 3.2 Species and organism coverage

Assess whether organism records and taxonomy allow meaningful discovery by:

- Freshwater vs marine vs brackish vs terrestrial/semi-aquatic, where supported
- Fish, shrimp, coral, plant, snail, crab, other invertebrate, amphibian/reptile, etc.
- Family, genus, species, common name, scientific name, aliases/synonyms, where supported
- Geographic origin / native range, where supported
- Tank compatibility and ecosystem role, where supported
- Adult size, temperament, diet, activity, social needs, reef safety, care level, water parameters, and other existing care attributes
- Beginner/intermediate/advanced difficulty, if supported
- Tank type/system suitability, if supported

For each dimension, classify:
- Supported and populated
- Supported but sparsely populated
- Partially supported
- Not supported
- Cannot verify

Identify false assumptions and unsafe simplifications. For example:
- Do not treat all corals as interchangeable.
- Do not combine freshwater and marine parameters into one undifferentiated filter.
- Do not treat “reef safe” as a universal binary if the data model cannot express caveats.
- Do not infer care requirements from an organism's name alone.

## 3.3 Aquarium system and setup coverage

Check whether current data and discovery UX can distinguish, where relevant:

- Freshwater community
- Planted aquarium / aquascape
- Low-tech / high-tech planted
- Shrimp aquarium
- Cichlid / species-specific tanks
- Predator aquarium
- Fish-only marine / FOWLR
- Reef aquarium
- Soft coral / LPS / SPS focused reef
- Nano marine
- Brackish
- Paludarium / riparium / terrarium
- Outdoor pond / koi, if in current product scope

For each system:
- Existing records and routes
- Available setup guides/collections
- Related species/equipment/problems/tools
- Discovery path from homepage/hubs to detail pages
- Missing or confusing distinctions
- Whether it belongs in the current product scope, an adjacent content category, or should be deferred

Do not add these categories to the schema; only audit and recommend.

## 3.4 Taxonomy and classification audit

Map the current taxonomy from schema through actual published data and UI.

Check:
- Category vs tags vs type vs environment vs style vs difficulty vs system
- Single-select vs multi-select semantics
- Parent/child relationships and unused parent fields
- Duplicate concepts under different labels
- Synonyms and inconsistent spelling/capitalization
- Orphan taxonomy values
- Taxonomy values that have no matching records
- Records assigned to contradictory or overly broad classifications
- Filters whose options do not match actual published records
- Filters that are technically present but ineffective
- Data that is stored but never exposed in UI
- UI labels that do not match schema semantics

Produce a taxonomy map and a list of concrete classification conflicts. Never silently redefine terms.

## 3.5 Discovery UX audit

Trace real user journeys through the live/production-equivalent site.

Audit:
- Homepage entry points
- Main navigation
- Database/entity hubs
- Category hubs
- Search
- Filters and filter combinations
- Sorting
- Pagination / load more
- Breadcrumbs
- Related entities and contextual links
- Collections / setup guides
- Inspiration and style routes
- Empty states
- No-results states
- Mobile discovery (at minimum 390px viewport)
- Keyboard navigation and accessible names/labels
- Indexability/canonical/noindex behavior for filter/query URLs
- Sitemap inclusion for intended indexable hubs and detail pages

Test journeys, not only individual components. At minimum test:
1. Beginner wants to find an easy freshwater fish.
2. User wants a suitable organism for a shrimp tank.
3. User wants to browse LPS vs SPS corals.
4. User wants to find fish for a reef tank and understand compatibility caveats.
5. User wants a predator aquarium / large predatory fish.
6. User wants native Vietnamese freshwater species.
7. User wants plants suitable for low-tech/no-CO₂ planted tank.
8. User has a problem and needs the relevant organism/equipment/guide/tool.
9. User wants to discover a complete setup for nano marine or beginner reef.
10. User enters via search engine directly to an entity detail page and needs onward discovery.

For every journey record:
- Starting route
- Click/filter/search sequence
- Whether a relevant result exists
- Whether the user can narrow results meaningfully
- Missing/incorrect/ambiguous options
- Dead ends or excessive clicks
- Mobile and accessibility observations
- Evidence: route, rendered text, source files, query/data evidence

Do not invent user testing. Label these as expert walkthroughs unless actual user analytics/session evidence exists.

## 3.6 Search and filtering technical audit

Inspect the actual implementation:
- Search provider/index/data source
- Fields searched
- Tokenization, aliases, scientific names, typo handling if any
- Ranking and relevance behavior
- Filters, query params, combinations, defaults
- Server/client filtering and pagination behavior
- Empty and error handling
- Whether search results include all intended entity families
- Whether unpublished or noindex content can leak into results
- Duplicate or stale search entries
- Performance risks / N+1 queries / excessive payloads
- Test coverage and missing regression tests

Run safe read-only functional checks. Do not change search configuration or indexes.

## 3.7 SEO and crawl/discoverability

Audit database hubs and detail routes in the context of the existing SEO architecture:
- HTTP status
- Canonical
- Robots directives
- Sitemap presence
- H1/title/description
- Internal inbound links
- Pagination/filter URL handling
- Empty category/hub behavior
- Duplicate or thin indexable pages
- Detail pages reachable only via search or sitemap
- Any mismatch between published records and sitemap/route generation

Respect the latest WEB-03I accepted state:
- Collections sitemap work and `/styles` index creation are already completed in the active working tree per latest reports.
- Do not redo those changes.
- Verify current state from source and reports, and flag any drift.
- `/styles` sitemap inclusion is a separate policy decision; do not change it.
- Do not reopen prior intentional duplicate-link decisions unless new evidence shows a regression.

---

# 4. COVERAGE MATRIX AND GAP CLASSIFICATION

Create a single master coverage matrix across entity families and key discovery dimensions.

At minimum include columns:
- Entity family
- Environment
- Subtype/group
- Published record count
- Valid detail-route count
- Required-field completeness
- Taxonomy completeness
- Search discoverability
- Filter discoverability
- Hub/listing discoverability
- Related-content connectivity
- SEO/indexability
- Coverage status
- Evidence source
- Confidence
- Key gap / recommendation

Use explicit status labels:
- `GOOD`
- `PARTIAL`
- `THIN`
- `MISSING`
- `INCONSISTENT`
- `NOT_APPLICABLE`
- `UNVERIFIED`

Do not create a misleading aggregate score without explaining its denominator and weighting. Prefer transparent counts and evidence.

Classify each gap:
- `P0` Critical data integrity / safety / broken discovery
- `P1` High impact coverage or discoverability issue
- `P2` Medium impact UX / taxonomy / data quality
- `P3` Low impact polish / future enhancement
- `EDITORIAL` Content-plan or editorial coverage opportunity
- `OUT_OF_SCOPE` Not part of the current database product
- `NEEDS_DECISION` Requires product/editorial policy approval

For each gap include:
- Exact affected family/records/routes/fields
- Evidence and source path/report line or Sanity IDs (IDs only; no secrets)
- Reader impact
- SEO impact, if applicable
- Recommended resolution
- Dependencies
- Risk of fixing
- Whether it requires schema change, Sanity content mutation, code/UI change, or editorial work
- Proposed verification/acceptance criteria

---

# 5. CONTENT PLAN RECONCILIATION

Reconcile the complete workbook with actual AquaMind content.

For every topic in every worksheet, classify:
- Existing published article
- Existing draft / unpublished article, if verifiable
- Existing structured database record
- Covered indirectly by an existing article/entity
- Duplicate / near duplicate
- Missing editorial opportunity
- Not suitable for database entity
- Out of scope / stale / requires review

Important:
- The workbook is a topic planning source, not a source of factual aquarium knowledge.
- A planned article is not proof that the database should contain a record.
- An existing article is not proof that structured entity coverage is complete.
- One topic may map to multiple content types, but document why.
- Detect cross-sheet duplicates and overlapping series.
- Preserve worksheet name and row number for traceability.

Deliver:
1. Workbook inventory and row counts by sheet.
2. Duplicate/overlap register.
3. Topic-to-existing-content/entity mapping.
4. Priority editorial gaps relevant to database discovery.
5. Topics that should remain articles rather than database entities.
6. Content-plan cleanup recommendations, without editing the workbook.

---

# 6. ARCHITECTURE AND IMPLEMENTATION READINESS

Do enough technical discovery that a later implementation phase can begin without repeating the audit.

For every recommended improvement identify:
- Existing schema fields and types
- Candidate schema changes, if truly needed
- Existing GROQ/query/selectors to reuse
- Components/routes to reuse or modify
- Data migration/backfill implications
- Whether data can be improved without schema change
- Sanity write volume and affected document types, if estimable
- Compatibility with current production data
- SEO/canonical/sitemap implications
- Accessibility/mobile implications
- Dependencies and sequencing
- Regression test locations and required cases

Do not propose schema changes just because a field is missing from some documents. First determine whether:
- An existing field can represent it.
- The missing data is editorially incomplete.
- The UI can improve without data mutation.
- The concept is not actually needed.

For any schema proposal, show:
- Problem it solves
- Why existing schema is insufficient
- Exact field name/type/semantics proposal
- Required vs optional
- Single vs multi-value
- Controlled vocabulary vs free text
- Migration/backfill plan
- Validation rules
- Query/UI impact
- Risks and alternatives

Schema proposals are recommendations only. No schema edits in Phase 1.

---

# 7. PRIORITIZED ROADMAP — NO REPEATED DISCOVERY

Produce one consolidated roadmap with implementation-ready work packages. Group them into a small number of coherent batches rather than dozens of micro-phases.

Suggested structure (adapt based on evidence; do not force it):
- **Batch A — Critical integrity and discoverability fixes**
- **Batch B — Taxonomy and filter/search improvements**
- **Batch C — Structured coverage and data enrichment**
- **Batch D — Hub, navigation, and cross-entity discovery**
- **Batch E — Editorial coverage and long-term opportunities**

For each work package include:
- Objective
- Exact scope
- In-scope / out-of-scope
- Files/components/routes/schema/doc types likely affected
- Records or record groups affected
- Dependencies
- Risk
- Whether Sanity mutation approval is required
- Whether schema approval is required
- Test plan
- Acceptance criteria
- Rollback/containment plan
- Estimated effort: S / M / L / XL with rationale
- Priority and expected reader benefit

Also include:
- Recommended first implementation batch and why
- Items that should not be implemented
- Decisions needed from the user, grouped into a short decision register
- Exact approval boundaries for each proposed mutation/change

Do not ask the user to approve each individual discovery finding. Consolidate decisions into a concise decision register.

---

# 8. REQUIRED VALIDATION

Use only safe read-only checks. Record exact commands and outcomes.

At minimum:
- Repository/worktree status before and after
- TypeScript check, if safe and non-mutating
- Lint, if safe and non-mutating
- Focused tests for relevant existing database/search/filter routes
- Production build only if the command does not write tracked files or trigger deployment; inspect script first
- Crawl/route checks against local production build or current safe preview, not production mutations
- Sample representative records from every entity family
- Confirm no draft/private records leak into public pages/search/sitemap
- Mobile viewport check at 390px for representative listing/filter/detail pages
- Accessibility checks for representative discovery flows
- Compare findings against current-state reports and explain deltas

If a validation command writes generated artifacts, inspect and preserve them; do not clean them. Do not let validation mutate Sanity or production.

Do not report `PASS` if a required validation could not be run. Use `PARTIAL` or `BLOCKED` and explain.

---

# 9. REQUIRED DELIVERABLES

Create/update reports only; do not modify application code, tests, schema, config, or Sanity data.

Create these reports in `report/` (use established naming conventions if the project already has a canonical name):

1. `report/AQUAMIND_DATABASE_COVERAGE_PHASE_1.md`
   - Executive summary
   - Scope and methodology
   - Sources and evidence limitations
   - Full entity inventory
   - Master coverage matrix
   - Taxonomy audit
   - Search/filter audit
   - Discovery UX journey results
   - SEO/crawl findings
   - Content workbook reconciliation
   - Data quality and integrity findings
   - Prioritized gap register
   - Risks and unknowns
   - Conclusions

2. `report/AQUAMIND_DATABASE_DISCOVERY_UX_AUDIT.md`
   - Current discovery architecture
   - Entry points and route map
   - Search/filter behavior
   - User journeys
   - Mobile/accessibility findings
   - Dead ends and friction
   - Evidence-backed UX recommendations
   - Proposed target-state discovery model (conceptual only)

3. `report/AQUAMIND_DATABASE_TAXONOMY_AND_SCHEMA_REVIEW.md`
   - Current taxonomy map
   - Actual schema field inventory
   - Taxonomy conflicts and unused fields
   - Coverage by environment and organism/system
   - Schema sufficiency assessment
   - Schema proposals only if justified
   - Migration/backfill considerations

4. `report/AQUAMIND_CONTENT_PLAN_RECONCILIATION.md`
   - Complete workbook inventory
   - Sheet/row mapping
   - Duplicate/overlap register
   - Published/draft/entity coverage mapping
   - Editorial gaps and out-of-scope items
   - No workbook changes

5. `report/AQUAMIND_DATABASE_PHASE_1_IMPLEMENTATION_ROADMAP.md`
   - Consolidated batches
   - Exact technical scope
   - Dependencies and risks
   - Test/acceptance criteria
   - Effort estimates
   - Decision register and approval boundaries
   - Recommended next phase prompt outline

6. Update `report/AQUA_BLOG_CURRENT_STATE.md`
   - Add a dated Phase 1 section.
   - Preserve existing historical entries.
   - Clearly state read-only status and no implementation.
   - Summarize key counts, highest-priority gaps, and recommended next step.

7. Create/update the relevant phase checkpoint using the repository's established naming convention, for example:
   - `report/AQUAMIND_DATABASE_COVERAGE_CHECKPOINT.md`
   - Include status, baseline, worktree, deliverables, checks, findings, limitations, and next gate.

If a report already exists, inspect it and update carefully; do not overwrite valuable historical evidence.

Every major finding must have a traceable evidence pointer:
- repository path + symbol/line range where possible
- route URL
- worksheet + row number
- Sanity document `_id` and field path, where appropriate
- existing report + line range

Avoid unsupported statements and vague language such as “database needs more data” without counts and affected categories.

---

# 10. FINAL REPORT FORMAT

At the end of the run, return a concise but complete execution summary:

1. **Status:** `PASS`, `PASS WITH FINDINGS`, `PARTIAL`, or `BLOCKED`
2. **Baseline:** branch, HEAD, origin/main relation, active worktree
3. **Safety:** worktree before/after; confirm no application/Sanity/schema/content mutations
4. **Coverage:** counts of entity families, records, routes, workbook sheets/topics, and audited journeys
5. **Top findings:** ranked P0–P3 with exact evidence
6. **Discovery UX:** what currently works, what fails, and most important friction
7. **Taxonomy/schema:** whether current schema is sufficient and where actual data is incomplete
8. **Content plan:** key overlaps and editorial gaps
9. **Recommended roadmap:** first implementation batch and why
10. **Decisions required:** short consolidated decision register
11. **Validation:** exact commands and pass/fail counts, including known pre-existing failures
12. **Deliverables:** exact report paths
13. **Next gate:** what must be approved before Phase 2

Explicitly compare test failures with the latest known baseline. Do not label pre-existing failures as new regressions. If the failure signature changes, investigate and report.

---

# 11. DEFINITION OF DONE

Phase 1 is complete only when all are true:

- [ ] Mandatory SPEC/preflight passed.
- [ ] Active worktree and baseline are identified safely.
- [ ] All entity families actually present in the repository/data have been inventoried.
- [ ] Published data coverage is quantified, with source limitations stated.
- [ ] Taxonomy is mapped from schema to data to UI.
- [ ] Search/filter implementation and behavior are audited.
- [ ] Ten discovery journeys have been tested and evidenced.
- [ ] SEO/crawl/indexability has been checked without changing policy.
- [ ] Entire content planning workbook has been reconciled sheet-by-sheet and row-by-row.
- [ ] Editorial content and structured database coverage are clearly distinguished.
- [ ] Gaps are prioritized and tied to concrete records/routes/fields.
- [ ] Architecture discovery is sufficient to avoid repeating audit in Phase 2.
- [ ] One consolidated, implementation-ready roadmap is produced.
- [ ] User decisions and approval boundaries are explicit.
- [ ] Required reports and current-state/checkpoint documents are updated.
- [ ] Worktree contains only authorized report/checkpoint changes attributable to this task.
- [ ] No code, tests, schema, Sanity data, content, config, commit, push, or deploy changes occurred.

If one or more items cannot be completed because source access or evidence is unavailable, mark the phase `PARTIAL` or `BLOCKED`, list exactly what remains unverified, and do not pretend the Definition of Done passed.

---

# 12. IMPORTANT EXECUTION INSTRUCTION

Do this as **one comprehensive investigation**, not a sequence of “audit first, then ask to discover, then audit again” tasks.

Do not stop after producing an initial inventory. Continue through:
- data coverage,
- taxonomy,
- search and filters,
- end-to-end discovery journeys,
- content-plan reconciliation,
- SEO/crawl,
- architecture readiness,
- prioritization,
- implementation roadmap,
- reports and checkpoint.

Only stop early if a mandatory safety/preflight gate fails or read-only source access is genuinely unavailable.

**Do not implement the roadmap in this phase.** The deliverable is a complete evidence-backed decision package that allows Phase 2 implementation to start directly after user approval, without repeating discovery.
