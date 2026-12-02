# AQUAMIND — GSC DISCOVERED NOT INDEXED: WAVE 1 MERGE & CANONICAL DECISION

**Task ID:** AQUA-GSC-DNI-W1-MERGE-DECISIONS-2026-11-24  
**Priority:** High  
**Mode:** Read-only investigation and decision planning  
**Status target:** Decision-ready proposal; no implementation  
**Scope:** All 11 `MERGE_CANDIDATE` rows from the 2026-11-24 Discovered-not-indexed audit

---

## 1. Objective

Produce a defensible, evidence-backed merge and canonical decision for every one of the 11 merge candidates identified in:

`F:\AquaMind\aqua_mind_blog\report\gsc-2026-11-24-discovered-not-indexed-audit\`

The task is to determine, for each candidate group:

1. Whether the pages truly satisfy the same or substantially overlapping reader intent.
2. Whether they are duplicates, near-duplicates, alternate names/forms, distinct entities, or pages that merely share a template.
3. Which page should remain the primary indexable URL, if consolidation is justified.
4. Whether the recommended outcome is:
   - `MERGE_AND_REDIRECT`
   - `KEEP_BOTH_DISTINCT`
   - `KEEP_BOTH_WITH_CLEAR_DIFFERENTIATION`
   - `CANONICAL_REVIEW`
   - `NOINDEX_REVIEW`
   - `NEEDS_SPECIALIST_REVIEW`
   - `INSUFFICIENT_EVIDENCE`
5. What content, factual, entity, internal-link, and URL consequences would follow from the proposed decision.

This is a **decision and planning task only**. Do not implement any recommendation.

The goal is not to reduce URL count indiscriminately. Preserve distinct useful search intents and entity records. A shared template, similar section structure, same genus, or related aquarium use case is not by itself evidence of duplication.

---

## 2. Mandatory project paths and persistent path policy

Project root:

`F:\AquaMind\aqua_mind_blog\`

Canonical task/instruction files:

`F:\AquaMind\aqua_mind_blog\phase\`

Canonical reports, CSV/JSON, audit outputs, evidence, and checkpoints:

`F:\AquaMind\aqua_mind_blog\report\`

Active source worktree:

`F:\AquaMind\aqua_mind_blog\tmp\core-impl-worktree\`

**Persistent path policy — mandatory for this and all future AquaMind tasks:**

- Save this task/instruction `.md` only in the root `phase\` directory.
- Save all reports, CSV/JSON, evidence, decision matrices, and checkpoints only in the root `report\` directory.
- Do not create duplicate `phase` or `report` directories inside `tmp\core-impl-worktree`.
- Do not silently fall back to worktree paths.
- Do not move/copy source code between root and worktree to satisfy artifact path rules.
- Verify exact files exist at their canonical root paths and report absolute paths.
- If root `phase\` or `report\` is unavailable, stop and report the blocker; do not save elsewhere.
- This policy is independent of Git status. Do not stage, commit, push, merge, or deploy any audit artifacts.

Create report directory:

`F:\AquaMind\aqua_mind_blog\report\gsc-2026-11-24-merge-canonical-decisions\`

---

## 3. Source material — inspect actual files, not summaries

### 3.1 Primary audit output

Read all relevant rows and evidence from:

`F:\AquaMind\aqua_mind_blog\report\gsc-2026-11-24-discovered-not-indexed-audit\`

Required:
- `DISCOVERED_NOT_INDEXED_AUDIT.md`
- `url-level-action-plan.csv`
- `duplication-and-cannibalization.csv`
- `priority-backlog.csv`
- `cluster-summary.csv`
- `internal-link-opportunities.csv`
- `CHECKPOINT.md`
- Relevant evidence files under `evidence\`, especially:
  - `duplication-pairs.json`
  - `template-similarity.json`
  - `content-metrics.csv`
  - `page-snapshots.json`
  - `page-snapshots\`
  - `production-revalidation.csv`
  - `internal-link-graph.csv`
  - `post-mentions.json`
  - `content-plan-map.md`
  - `validation-report.json`

Expected baseline from the supplied audit summary:
- 374 discovered URLs audited.
- 11 `MERGE_CANDIDATE` URLs/records (confirm whether this means 11 candidate source URLs or 11 candidate groups; do not assume).
- 33 rows in `duplication-and-cannibalization.csv` (inspect grouping and row semantics).
- 0 P0; 38 P1; 197 P2; 139 P3.
- No production changes were made by the audit.

If any file is missing, incomplete, stale, or inconsistent, record it as a limitation and continue only where evidence supports the decision. Do not recreate missing evidence from memory.

### 3.2 Current project and production state

Inspect:
- `F:\AquaMind\aqua_mind_blog\report\AQUA_BLOG_CURRENT_STATE.md`
- Latest P1 release evidence:
  `F:\AquaMind\aqua_mind_blog\report\gsc-2026-11-24-p1-release\`
- Current repository/worktree state and source code as read-only.
- Current production pages and sitemap where needed to validate current URLs and canonical behavior.

Known deployed baseline (must verify against current state before relying on it):
- P1 release commit: `c4a54a28927f1e9bcb2c4e009d6a4584570725a6`
- Production alias: `https://www.aquamind.life`
- Sitemap at P1 release verification: 589 URLs.
- P1 query URL and legacy redirect cleanup is closed; do not reopen it unless this task discovers a concrete regression.

### 3.3 Content/editorial standard

Read the actual workflow file:

`AQUAMIND_CONTENT_PRODUCTION_WORKFLOW(1).md`

Apply these principles:
- AI-assisted production, human/editorial-led value.
- People-first usefulness and distinct reader intent.
- Content gaps and information gain, not word-count targets.
- Fact/freshness review and trustworthy sourcing.
- Do not fabricate first-hand experience, test results, expert claims, or scientific certainty.
- Avoid filler, generic AI copy, keyword stuffing, and cookie-cutter pages.
- Internal links must serve a genuine reader journey.
- A short useful page may be better than a long redundant page.

### 3.4 Content plan

Inspect the actual workbook:

`F:\AquaMind\aqua_mind_blog\aquarium_content_plan.xlsx`

Use it to understand planned topic relationships only. Do not treat a planned topic as a published page. Confirm existing pages from current repository/production evidence or read-only Sanity data.

---

## 4. Candidate groups to investigate

The audit summary identifies these collision patterns. Use the actual CSV/JSON to enumerate the exact 11 candidate records and pair/group membership. The examples below are investigation anchors, not permission to assume the final grouping or decision.

### A. Problem pages
1. `/problems/ich-white-spot-disease` versus `/problems/white-spot-disease`
   - Audit says duplicate/canonical conflict and both have incomplete problem-page sections.
   - Determine whether they represent the same disease/entity and same intent, or whether any meaningful freshwater/marine distinction exists.
   - Do not prescribe treatment, medication, or dosage in this task.

### B. Coral pages
2. `/corals/stylophora-pistillata-catspaw` versus `/corals/stylophora-pistillata`
   - Reported content lengths: 235 versus 398 words.
3. `/corals/caulastrea-furcata` versus `Candy Cane Coral` page
   - The richer comparison page was reported outside the GSC export.
4. `/corals/favia-favus` versus `Honeycomb Brain Coral` page
   - The richer comparison page was reported outside the GSC export.
5. `/corals/pocillopora` versus `Cauliflower Coral` page
   - The richer comparison page was reported outside the GSC export.

For every coral pair:
- Verify scientific name, accepted/common names, taxonomic/entity identity, and whether the pages are truly the same species or cover a broader genus.
- Confirm exact current production URL of both pages.
- Compare useful content, not just word count.
- Confirm whether the more complete page is published, indexable, self-canonical, and stable.
- Do not merge distinct species or genus-level pages merely because common names overlap.
- Flag reef compatibility and care claims requiring specialist verification; do not silently resolve them.

### C. Fish pages
6. Molly: `/species/poecilia-sphenops` versus the other Molly page identified in the evidence.
   - Audit reported conflicting adult-size and minimum-volume claims (12 cm / 81 L versus 10 cm / 60 L).
   - Determine whether the records are the same species/entity or distinct commercial strains/forms.
   - Do not choose one biological value by guesswork. Record source conflict and require authoritative fact review.
7. `/species/gasteropelecus-sternicla-hatchetfish` versus the `Silver Hatchetfish` page.
   - Audit described one as a thinner version (417 versus 923 words).
   - Verify species identity and search intent; do not use word count alone to choose the primary page.
8. Marble Angelfish / Angelfish collision identified in the audit evidence.
   - Resolve exact URL(s), taxonomy, entity scope, and whether Marble Angelfish is a color/morph page or a distinct entity page.
   - Do not assume a morph-page policy; present options and implications.

### D. Substrate / equipment
9. `/equipment/aquasoil-substrate` versus the `Aquarium Soil Substrate` page.
   - Audit described Aquasoil as an 85-word thin duplicate.
   - Determine whether “aquasoil” is a distinct product/category concept or merely a synonym/alternate label for aquarium soil substrate.
   - Distinguish category/guide intent from product-specific intent.

### E. Invertebrate pages
10–11. Two invertebrate candidate groups identified in `duplication-and-cannibalization.csv` / `duplication-pairs.json`.
   - Audit summary mentions Cherry Shrimp trade form and Nerite synonym among the next-tier decisions, and morph-page standard for Caridina/Neocaridina as an unresolved policy.
   - Identify the exact two groups from source evidence; do not guess which records constitute the 11 candidates.
   - Determine whether they are same species, trade form, color morph, synonym, or genuinely distinct species.
   - Record taxonomy uncertainty and require specialist review where necessary.

**Important:** The candidate list in the audit may represent 11 candidate URLs, not 11 pairs/groups. Reconcile the exact count and membership from the source data. Do not force the illustrative examples above into an assumed count.

---

## 5. Required analysis for every candidate pair/group

Create a row-level comparison and a group-level decision.

### 5.1 Entity identity and taxonomy
Record:
- Exact current URL and page title for each page.
- Entity ID / Sanity document ID where available from read-only data.
- Scientific name and accepted taxonomic identity, where applicable.
- Common names, synonyms, trade names, morph/variant labels.
- Entity level: species, genus, family, disease, equipment type, substrate category, product, or editorial guide.
- Whether the apparent overlap is a true entity duplicate or a related-but-distinct topic.
- Evidence source and date.
- Unresolved taxonomy or domain-expert questions.

Do not invent accepted taxonomic names. Use `UNVERIFIED` when source evidence is insufficient.

### 5.2 Search intent and page role
For each URL:
- Primary reader problem / search intent.
- Likely query family (label as inferred unless supported by query data).
- Intended page role: entity profile, species care guide, disease guide, equipment explainer, substrate guide, morph/variant profile, etc.
- Whether two pages answer the same task or different tasks.
- Whether one page can satisfy both intents without losing useful distinctions.

No GSC query/impression/click data is available in this audit. Do not claim search-demand validation or keyword cannibalization from search performance. Label demand as `NOT AVAILABLE`.

### 5.3 Content comparison
Compare:
- Main subject and scope.
- Distinctive sections and factual details.
- Care parameters / habitat / compatibility / cautions, where relevant.
- Practical reader value and decision support.
- Original information and unique sections.
- Factual conflicts.
- Content that would be lost if merged.
- Content that should be retained or rewritten in a consolidated page.
- Whether the page has real independent value.

Word count may be reported as context only. It must not determine the decision by itself.

### 5.4 Technical and URL checks
For each page, verify current production:
- HTTP status and redirect chain.
- Final URL.
- Canonical.
- Robots meta / X-Robots-Tag.
- Sitemap inclusion.
- Internal inbound links and outbound links.
- Structured data or references if relevant.
- Whether existing internal links point to either candidate.
- Whether either page is already a redirect source/destination.

Do not change any technical setting.

### 5.5 Internal-link and relationship impact
For each possible consolidation:
- List all internal source pages linking to each candidate.
- Identify links that would need a future target update.
- Identify related entity references / relationship records.
- Assess whether redirecting a page would preserve the reader journey.
- Do not recommend reciprocal links or link additions solely to manipulate inbound counts.
- Do not propose links to a page that is itself a merge/noindex candidate until its decision is settled.

### 5.6 Decision and confidence
Choose exactly one group-level recommendation:
- `MERGE_AND_REDIRECT`
- `KEEP_BOTH_DISTINCT`
- `KEEP_BOTH_WITH_CLEAR_DIFFERENTIATION`
- `CANONICAL_REVIEW`
- `NOINDEX_REVIEW`
- `NEEDS_SPECIALIST_REVIEW`
- `INSUFFICIENT_EVIDENCE`

Confidence:
- `HIGH`: identity, intent, content, and technical evidence all support the decision.
- `MEDIUM`: likely decision, but one material question remains.
- `LOW`: evidence insufficient; no implementation recommendation.

For each decision, explain:
- Why this is the safest useful outcome.
- Which page is proposed as primary, if any.
- What would be retained from the other page.
- What must be verified before any future implementation.
- What evidence could change the decision.

Do not turn an editorial suggestion into a technical redirect decision without verifying identity and URL equivalence.

---

## 6. Deliverables

All outputs must be saved under:

`F:\AquaMind\aqua_mind_blog\report\gsc-2026-11-24-merge-canonical-decisions\`

Required:

### 6.1 `MERGE_CANONICAL_DECISION_REPORT.md`
Include:
- Executive summary and exact number of candidate URLs vs groups.
- Sources inspected and as-of date/time.
- Methodology.
- Decision summary by outcome and confidence.
- One section per candidate group.
- Entity/taxonomy findings.
- Search-intent analysis and explicit lack of demand data.
- Content comparison and factual conflicts.
- Production technical validation.
- Internal-link and relationship impact.
- Proposed primary URL where justified.
- Content preservation requirements.
- Risks, unresolved questions, and specialist review queue.
- Explicit statement that this is a proposal only and no production changes were made.

### 6.2 `merge-canonical-decision-matrix.csv`
One row per candidate group, minimum columns:

`group_id, candidate_urls, candidate_titles, entity_type, entity_identity_assessment, scientific_name_or_equivalent, synonym_or_morph_status, intent_a, intent_b, intent_overlap, content_comparison, unique_value_a, unique_value_b, factual_conflicts, production_statuses, canonical_statuses, sitemap_statuses, inbound_links_a, inbound_links_b, related_references, recommended_outcome, proposed_primary_url, proposed_secondary_url_action, content_to_preserve, required_preimplementation_checks, confidence, evidence_refs`

### 6.3 `candidate-page-comparison.csv`
One row per candidate URL, minimum columns:

`group_id, url, title, entity_id, entity_name, scientific_name, page_role, primary_intent, content_words, unique_sections, factual_risks, technical_status, canonical, sitemap_inclusion, inbound_exact_count, inbound_sources, related_entity_references, independent_index_value, proposed_role, evidence_refs`

### 6.4 `redirect-and-canonical-proposal.csv`
One row per proposed URL action. Include only where a decision is sufficiently supported. Minimum columns:

`source_url, proposed_action, destination_url, rationale, equivalence_evidence, content_migration_requirements, internal_link_updates_required, sitemap_effect, canonical_effect, risk, confidence, approval_required`

Allowed `proposed_action` values:
- `301_REDIRECT_PROPOSAL`
- `SELF_CANONICAL_KEEP`
- `CANONICAL_REVIEW_ONLY`
- `NOINDEX_REVIEW_ONLY`
- `NO_ACTION_PENDING_REVIEW`

This is a proposal matrix only. Do not configure redirects or canonicals.

### 6.5 `specialist-review-queue.csv`
List every unresolved factual/taxonomic question that cannot be safely decided from available evidence. Include:
`group_id, entity_or_claim, question, why_it_matters, evidence_seen, required_reviewer_type, blocks_implementation, suggested_resolution_source`

### 6.6 `CHECKPOINT.md`
Record:
- Task status.
- Sources read.
- Candidate URL/group counts.
- Decisions and unresolved issues.
- Exact output paths.
- Git/worktree before/after state.
- Confirmation of read-only scope and no changes.

### 6.7 `evidence\`
Store relevant snapshots, source extracts, production HTTP/canonical checks, internal-link extracts, and validation metadata. Avoid copying huge unrelated datasets. Every decision in the report must point to evidence that can be reopened.

---

## 7. Acceptance criteria

Task is `PASS` only if:

1. All 11 source audit `MERGE_CANDIDATE` records are reconciled and accounted for; if 11 means candidate URLs rather than groups, state both counts.
2. Every candidate URL is compared individually.
3. Every candidate group receives exactly one explicit recommendation and confidence level.
4. All proposed redirects have verified entity/intent equivalence and a confirmed live destination.
5. No species, coral, invertebrate, disease, or product identity is inferred solely from common-name similarity.
6. No biological or treatment conflict is silently resolved without reliable evidence.
7. Search demand is not claimed without GSC query/performance data.
8. Internal-link impact is based on actual source-to-target relationships, not guessed links.
9. All output files exist at the canonical root report path.
10. Git/worktree state is recorded and unchanged by this task.
11. No source/config, Sanity, schema, article, metadata, reference, slug, category, publication, redirect, canonical, sitemap, or robots changes occur.
12. No staging, commit, push, merge, deploy, reset, clean, stash, or destructive checkout occurs.

If any candidate cannot be resolved, use `NEEDS_SPECIALIST_REVIEW` or `INSUFFICIENT_EVIDENCE`; do not force a merge.

---

## 8. Strict safety and authorization boundaries

**Authorized:**
- Read-only repository inspection.
- Read-only Sanity queries if existing credentials/tools permit and access is already configured.
- Read-only production HTTP/page/sitemap checks.
- Generate reports, CSV/JSON, snapshots, and checkpoint files in the canonical root `report\` directory.

**Not authorized:**
- Any Sanity write, mutation, import, delete, or publish/unpublish.
- Any content/body/metadata/reference/slug/category/schema changes.
- Any source code or configuration changes.
- Any redirect, canonical, noindex, sitemap, robots, or internal-link implementation.
- Any Git staging, commit, push, merge, branch creation, or deployment.
- Any automatic merge of records or deletion of candidate pages.
- Any changes to the existing 68 uncommitted worktree entries or root checkout changes.

Preserve all pre-existing uncommitted work. Inspect root checkout and active worktree separately before and after. Do not assume branch names or clean state.

Known historical state from the P1 release:
- Active worktree was at `c4a54a28927f1e9bcb2c4e009d6a4584570725a6`, branch `gsc-p1-release-2026-11-24`, with 68 pre-existing uncommitted entries.
- Root checkout was at `48148ac...` and dirty.
- These are historical references only. Inspect the actual current state and do not overwrite or clean anything.

---

## 9. Final response format

When finished, report:
1. `PASS`, `PARTIAL`, or `BLOCKED`.
2. Number of candidate URLs and groups reviewed.
3. Outcome counts.
4. Highest-risk unresolved decisions.
5. Whether any redirect proposal is sufficiently supported (proposal only).
6. Absolute paths to all deliverables.
7. Explicit confirmation that no production, Sanity, source, Git, or deployment changes were made.

Do not begin implementation after completing this task. Stop and return the decision report for human approval.
