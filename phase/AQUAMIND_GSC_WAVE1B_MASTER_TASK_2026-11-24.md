# AQUAMIND — GSC WAVE 1B MASTER TASK
## Specialist Evidence Resolution, Final URL Decisions & Content Migration Readiness

**Task ID:** AQUA-GSC-W1B-MASTER-2026-11-24  
**Priority:** High  
**Execution model:** ONE consolidated master task; do not split into separate tasks or ask the user to run multiple prompts  
**Mode:** Read-only research, decision resolution and implementation-readiness planning  
**Target status:** One integrated, approval-ready implementation blueprint  
**Production changes:** Not authorized

---

# 0. Master-task instruction — read first

This is the single master task for the complete Wave 1B work. Execute it as one coordinated investigation with one final integrated report and its supporting evidence/matrices.

**Do not create a chain of small tasks, separate prompts, independent mini-projects, or ask the user to approve each analysis stage.** Work through the sections below in sequence within this one task. You may organize your internal work into workstreams, but the deliverable must be one coherent decision package.

Do not start implementation. The objective is to remove as much uncertainty as possible, settle decisions supported by evidence, identify decisions that genuinely require a qualified human specialist, and produce a complete plan that can later be authorized as one implementation task.

Do not silently treat an internet source, taxonomy database, AI output, or editorial judgment as a qualified specialist review. If a question requires an aquatic veterinarian, reef specialist, fish-care specialist, malacologist, or other qualified reviewer and no such review is actually available, mark it `HUMAN_SPECIALIST_APPROVAL_REQUIRED`. Do not fabricate approval.

---

# 1. Project paths and persistent path policy

Project root:

`F:\AquaMind\aqua_mind_blog\`

Canonical task/instruction files:

`F:\AquaMind\aqua_mind_blog\phase\`

Canonical reports, CSV/JSON, audit outputs, evidence, and checkpoints:

`F:\AquaMind\aqua_mind_blog\report\`

Active source worktree (inspect current state; do not assume it is unchanged):

`F:\AquaMind\aqua_mind_blog\tmp\core-impl-worktree\`

**Mandatory persistent path policy:**

- This master task `.md` belongs in the root `phase\` directory.
- All reports, CSV/JSON, evidence, review matrices, and checkpoints belong in the root `report\` directory.
- Do not create duplicate `phase` or `report` directories inside `tmp\core-impl-worktree`.
- Do not silently fall back to worktree paths.
- Do not move/copy source code between root and worktree to satisfy artifact path rules.
- Verify exact output files exist at canonical root paths and report their absolute paths.
- If root `phase\` or `report\` is unavailable, stop and report the blocker. Do not save elsewhere.
- This path policy is independent of Git status. Do not stage, commit, push, merge, or deploy any artifacts.

Create the report directory:

`F:\AquaMind\aqua_mind_blog\report\gsc-2026-11-24-wave-1b-master\`

Save this master task at:

`F:\AquaMind\aqua_mind_blog\phase\AQUAMIND_GSC_WAVE1B_MASTER_TASK_2026-11-24.md`

---

# 2. Objective

Complete one integrated Wave 1B investigation for all 11 merge groups / 22 candidate URLs from the prior GSC Discovered-not-indexed audit.

The prior decision report proposed `MERGE_AND_REDIRECT` for all 11 groups. Wave 1B must now:

1. Reopen and validate the prior decision evidence and all 11 group decisions.
2. Resolve every question in the 12-row specialist review queue as far as reliable evidence permits.
3. Finalize or explicitly hold the primary URL choice for every group.
4. Resolve factual conflicts before any content is proposed for migration.
5. Define exact content migration requirements for every group.
6. Define metadata, taxonomy, aliases, entity references and internal-link changes that would be needed.
7. Define the future redirect, canonical, sitemap and verification sequence.
8. Produce one complete, dependency-aware implementation blueprint and approval checklist.

This is not a content rewrite task and not a production implementation task. Do not write or publish replacement article content. The task may provide section-level migration instructions and sample factual wording only where evidence is reliable and clearly attributed.

---

# 3. Source materials — mandatory inspection

Inspect actual source files. Do not rely only on this prompt, a summary, or remembered values.

## 3.1 Prior Wave 1 merge decision package

Read:

`F:\AquaMind\aqua_mind_blog\report\gsc-2026-11-24-merge-canonical-decisions\`

Required:
- `MERGE_CANONICAL_DECISION_REPORT.md`
- `merge-canonical-decision-matrix.csv`
- `candidate-page-comparison.csv`
- `redirect-and-canonical-proposal.csv`
- `specialist-review-queue.csv`
- `CHECKPOINT.md`
- Relevant evidence under `evidence\`, including:
  - `method-and-sources.md`
  - `sanity-documents.json`
  - `sanity-problems-full.json`
  - `taxonomy-verification.json`
  - `production-candidates.json`
  - `production-check.csv`
  - `candidate-analysis.json`
  - `content-comparison.json`
  - `link-impact.json`
  - `page-snapshots.json`
  - all 22 page snapshots
  - `validation-report.json`

If evidence is absent, do not invent it. Record the gap and retrieve the source through an existing read-only method if available.

## 3.2 Earlier GSC audit and project state

Read relevant records from:

`F:\AquaMind\aqua_mind_blog\report\gsc-2026-11-24-discovered-not-indexed-audit\`

At minimum:
- `DISCOVERED_NOT_INDEXED_AUDIT.md`
- `url-level-action-plan.csv`
- `duplication-and-cannibalization.csv`
- `priority-backlog.csv`
- `internal-link-opportunities.csv`
- `CHECKPOINT.md`
- evidence needed to verify candidate origin, inbound graph and page snapshots.

Read:
- `F:\AquaMind\aqua_mind_blog\report\AQUA_BLOG_CURRENT_STATE.md`
- Latest P1 release evidence:
  `F:\AquaMind\aqua_mind_blog\report\gsc-2026-11-24-p1-release\`

Read the actual editorial workflow file:
- `AQUAMIND_CONTENT_PRODUCTION_WORKFLOW(1).md`

Read the actual workbook:
- `aquarium_content_plan.xlsx`

Use the workbook only to understand planned content relationships. It is not proof that a page is published or that a topic has search demand.

## 3.3 Current code, Sanity and production state

Inspect the current source and configuration read-only, the live production pages and sitemap, and read-only Sanity records for the 22 candidates and their related records.

Do not assume historical states remain current. The prior report's production check timestamp was `2026-11-24T11:01:22.070Z`; run fresh checks before preparing an implementation blueprint.

If configured read-only Sanity access or external sources are unavailable, report that limitation. Do not create credentials, change permissions, or write data.

---

# 4. Prior baseline — reconcile, do not blindly accept

The prior Wave 1 decision package reports:

- 11 `MERGE_CANDIDATE` rows.
- 11 candidate source URLs.
- 11 candidate groups.
- 22 unique candidate URLs, all compared individually.
- 11 proposed `MERGE_AND_REDIRECT` outcomes.
- Confidence: 7 HIGH, 4 MEDIUM.
- 11 proposed 301 redirects and 11 primary self-canonical keeps.
- 12 specialist-review rows.
- At the prior production check, all 22 URLs were HTTP 200, self-canonical, `index, follow`, in the 589-URL sitemap, with no redirect chain.
- No search demand data was available.
- No production or Sanity changes were made.

Reconcile each of these facts against the actual source files and fresh read-only checks. If something has changed, distinguish historical evidence from current state.

## 4.1 Prior group decisions — investigation anchors

Do not assume these are final. Re-evaluate them against current source evidence.

| Group | Previously proposed primary | Previously proposed secondary |
|---|---|---|
| W1-01 Ich | `/problems/white-spot-disease` | `/problems/ich-white-spot-disease` |
| W1-02 Stylophora | `/corals/stylophora-pistillata` | `/corals/stylophora-pistillata-catspaw` |
| W1-03 Caulastrea | `/corals/candy-cane-coral` | `/corals/caulastrea-furcata` |
| W1-04 Favia | `/corals/honeycomb-brain-coral` | `/corals/favia-favus` |
| W1-05 Pocillopora | `/corals/cauliflower-coral` | `/corals/pocillopora` |
| W1-06 Molly | `/species/poecilia-sphenops-molly` | `/species/poecilia-sphenops` |
| W1-07 Hatchetfish | `/species/gasteropelecus-sternicla` | `/species/gasteropelecus-sternicla-hatchetfish` |
| W1-08 Angelfish | `/species/pterophyllum-scalare` | `/species/pterophyllum-scalare-marble` |
| W1-09 Aquasoil | `/equipment/aquarium-soil-substrate` | `/equipment/aquasoil-substrate` |
| W1-10 Cherry Shrimp | `/invertebrates/neocaridina-davidi` | `/invertebrates/neocaridina-davidi-cherry` |
| W1-11 Nerite | `/invertebrates/neritina-natalensis` | `/invertebrates/vittina-natalensis` |

## 4.2 Critical review concern already identified

W1-11 is not yet safely finalized:
- Prior proposal chose `/invertebrates/neritina-natalensis` as primary due to broader “Nerite Snail” intent and 21 exact inbound links versus 16.
- The prior evidence reports `Neritina natalensis` as an unaccepted synonym and `Vittina natalensis` as the accepted name.
- The prior specialist queue explicitly says the accepted-name-vs-synonym slug choice blocks final URL/content choice.

Re-evaluate this trade-off. Do not simply repeat the prior proposal. Consider:
- accepted taxonomic name,
- established common-name query intent,
- inbound link value,
- URL stability and existing references,
- redirect semantics,
- whether the broad Nerite page is actually restricted to one species or is a genus/common-name guide,
- whether a broader entity should have a different taxonomy/page type.

Make one final recommendation only if evidence supports it. Otherwise mark `HUMAN_DECISION_REQUIRED` and provide a bounded set of options with pros/cons.

---

# 5. Workstream A — evidence integrity and current-state revalidation

For all 22 candidate URLs:

1. Confirm exact current URL, title, Sanity `_id`, entity type and slug.
2. Confirm the record still exists and whether it has changed since the previous audit.
3. Re-fetch production pages with redirects observed, and record:
   - HTTP status,
   - redirect chain,
   - final URL,
   - canonical,
   - robots meta,
   - X-Robots-Tag,
   - sitemap inclusion,
   - title/H1,
   - current content headings and relevant factual values.
4. Rebuild exact inbound-link counts and source lists from current production HTML where practical.
5. Record related entity references and references from other content records.
6. Verify the current sitemap total and whether any candidate has already been altered.
7. Compare current evidence with prior evidence and identify changes.

Do not interpret a sitemap presence or HTTP 200 as proof that a page deserves indexing. These are technical observations only.

---

# 6. Workstream B — resolve all 12 specialist-review items

Use the exact 12 rows in `specialist-review-queue.csv`. Do not omit, combine away, or silently close any item.

For each item:
- Restate the precise question.
- Gather reliable, directly relevant evidence.
- Prefer primary taxonomic registries, peer-reviewed literature, university/extension resources, veterinary sources, authoritative husbandry references, and reputable specialist institutions.
- Record the source title, organization/author, URL, publication/update date where available, access date, and the exact claim supported.
- Distinguish scientific/taxonomic identity from husbandry recommendations.
- Record source disagreement rather than selecting a convenient value.
- Do not claim an expert personally reviewed the question unless that actually occurred.

Use these statuses:
- `RESOLVED_WITH_AUTHORITATIVE_EVIDENCE`
- `PARTIALLY_RESOLVED`
- `HUMAN_SPECIALIST_APPROVAL_REQUIRED`
- `EDITORIAL_DECISION_REQUIRED`
- `INSUFFICIENT_EVIDENCE`

## 6.1 W1-01 — Ich / White Spot

Resolve:
- Whether the page is strictly freshwater *Ichthyophthirius multifiliis*, marine *Cryptocaryon irritans*, or a carefully separated differential guide.
- Why prior Sanity `waterType="both"` conflicts with the freshwater parasite name.
- Which existing sections are safe to retain.
- Whether any treatment/medication/escalation statement is supported by reliable veterinary evidence.

Rules:
- Do not invent medication, concentration, dose, duration, temperature treatment, or escalation.
- Do not conflate freshwater Ich and marine Cryptocaryon.
- If veterinary confirmation is unavailable, explicitly block treatment-content publication while still defining safe non-treatment migration steps.

## 6.2 W1-02 to W1-05 — Coral taxonomy and reef compatibility

For each:
- Stylophora pistillata / Cat's Paw.
- Caulastraea furcata / Candy Cane or Trumpet Coral.
- Dipsastraea favus / Favia or Honeycomb Brain Coral.
- Pocillopora damicornis / Cauliflower Coral.

Verify:
- Accepted scientific name and synonym/misspelling history.
- Whether common names are reliable synonyms or potentially ambiguous trade labels.
- Care-value agreement/disagreement.
- Whether prior `reefCompatibility=true` has a defined semantic meaning.
- Whether a claim such as “reef safe” can be made, and under what caveats.

Rules:
- Do not translate an undefined boolean into an unqualified reef-safe statement.
- If no defensible meaning for the flag exists, recommend retaining a neutral/unknown state or removing the claim in a future approved change; do not edit it now.
- Clearly distinguish taxonomy correction from content/care validation.

## 6.3 W1-06 — Molly / *Poecilia sphenops*

Resolve the reported conflicts:
- adult size 10 vs 12 cm,
- minimum tank 60 vs 81 L,
- minimum temperature 22 vs 21 °C,
- GH absent vs 15–30.

Determine whether values are species-wide, sex-dependent, regional/source-dependent, or form-specific. Do not assume “short-finned” denotes a separate species. Provide a recommended range only if authoritative sources support it; otherwise mark the exact field unresolved.

## 6.4 W1-07 — Hatchetfish / *Gasteropelecus sternicla*

Resolve:
- minimum tank 60 vs 80 L,
- minimum temperature 23 vs 24 °C,
- GH absent vs 4–12.

Also verify:
- adult size,
- group size/schooling guidance,
- surface-dwelling/jumping behavior,
- lid requirement,
- whether either page includes equipment/relations that should be retained.

Do not infer tank volume from generic stocking rules without labeling it as an editorial recommendation rather than a verified species-specific minimum.

## 6.5 W1-08 — Angelfish / Marble morph

Resolve:
- Beginner vs Intermediate,
- Peaceful vs Semi-aggressive,
- minimum tank 100 vs 120 L,
- maximum temperature 28 vs 30 °C,
- maximum GH 10 vs 12.

Decide the morph-page policy for this case:
- merge all morph information into the species page,
- preserve a short scoped morph page with genuinely distinct intent,
- or another evidence-supported approach.

Do not retain a second full care guide if it merely duplicates the species page. Do not erase useful morph-specific identification or husbandry caveats.

## 6.6 W1-09 — Aquasoil

Determine whether “Aquasoil” is:
- a generic label for active aquarium soil substrate,
- a product class,
- or a brand/product-specific concept in the current record.

Check whether the current page names a brand/model. Define the page's intended role and whether it overlaps the general aquarium soil substrate guide. Identify content gaps without creating product claims.

## 6.7 W1-10 — Cherry Shrimp / *Neocaridina davidi*

Verify:
- same-species vs trade/color-form distinction,
- accepted species name and alias handling,
- whether the secondary page adds any valid care value,
- whether the 32 inbound links should point directly to the primary after a future merge,
- whether the primary page should preserve “Cherry Shrimp” and “Red Cherry Shrimp” terminology.

Do not create a standalone color-morph page unless it has a genuinely distinct reader purpose and unique information.

## 6.8 W1-11 — Nerite / *Vittina natalensis*

Resolve:
- accepted name vs synonym,
- whether the existing generic “Nerite Snail” page is truly one species or a broader group guide,
- URL choice and why,
- temperature minimum 20 vs 22 °C,
- GH absent vs 6–20,
- shell-pattern and brackish reproduction details,
- whether IUCN conservation status claim is current and correctly attributed.

The decision must explicitly weigh:
- taxonomy correctness,
- common-name intent,
- 21 vs 16 exact inbound links (revalidate current counts),
- URL stability,
- whether the page should be species-level or broader common-name/category-level.

If the page is broader than one species, do not force it into a single-species entity merely to merge two URLs. Recommend the correct page architecture instead.

---

# 7. Workstream C — final URL and entity decisions

For each of the 11 groups, select exactly one final state:

- `APPROVE_MERGE_AND_301`
- `APPROVE_KEEP_BOTH_DISTINCT`
- `APPROVE_MERGE_AFTER_CONTENT_REVIEW`
- `HOLD_FOR_SPECIALIST`
- `HOLD_FOR_EDITORIAL_DECISION`
- `HOLD_INSUFFICIENT_EVIDENCE`

For each group provide:
- final primary URL, or `UNDECIDED`;
- secondary URL and proposed action, or `NO_REDIRECT`;
- accepted entity identity;
- page role;
- rationale;
- exact evidence;
- confidence `HIGH`, `MEDIUM`, or `LOW`;
- outstanding blockers;
- decision owner needed.

Do not force all 11 groups into merge merely because the previous audit recommended merge. A changed decision is acceptable if new evidence supports it.

For W1-11, do not choose a synonym URL solely because it has five more inbound links. Quantify the SEO/link equity trade-off and taxonomic clarity trade-off.

---

# 8. Workstream D — content migration blueprint

For every group, produce a page-to-page content migration map.

Classify every material section or content element as:
- `KEEP_PRIMARY`
- `MIGRATE_SECONDARY_TO_PRIMARY`
- `MERGE_AND_REWRITE`
- `REMOVE_DUPLICATE`
- `HOLD_FOR_FACT_CHECK`
- `DO_NOT_PUBLISH_UNVERIFIED`
- `KEEP_AS_ALIAS_OR_METADATA`
- `NOT_APPLICABLE`

Include:
- source URL and source section,
- target URL and target section,
- action,
- reason,
- factual evidence needed,
- whether the item blocks migration,
- preservation notes.

At minimum, preserve the unique content identified in the prior report:
- W1-01: freshwater/marine distinction, what-not-to-do, symptom/cause detail, recommended section and related water-change post.
- W1-02: Cat's Paw alias, rounded-tip appearance and color forms.
- W1-03: Trumpet Coral alias, trumpet-polyp appearance, night-feeding tentacles and color forms.
- W1-04: Favia Brain alias, honeycomb pattern, night-feeding tentacles and color forms.
- W1-05: Pocillopora alias and the cautiously worded hardiness/beginner-SPS note, only if supported.
- W1-06: Molly head term and all useful short-finned page sections, after resolving conflicting values.
- W1-07: surface-dwelling behavior, jumping and tight-lid requirement.
- W1-08: Marble color pattern and predator/prey content, after resolving conflicts.
- W1-09: Aquasoil alias, high-tech context, pros/cons, tank range and examples, after verifying product/category framing.
- W1-10: Cherry Shrimp alias/trade-name continuity, source history and useful related posts.
- W1-11: generic Nerite scope/patterns/brackish reproduction, accepted-name metadata, GH/calcium/escape/shell-pattern details, after resolving page scope and care conflicts.

Do not simply concatenate two articles. The future merged page should be coherent, deduplicated, accurate, and aligned to one clearly defined page role.

Do not draft full replacement articles in this task. Produce a precise section-level blueprint.

---

# 9. Workstream E — Sanity metadata, taxonomy, aliases and relations

For each affected Sanity record, list future proposed field-level changes without executing them.

Potential fields to inspect where present:
- `_id`, `_type`, `name`, `title`, `slug.current`,
- `scientificName`,
- aliases / common names / local names,
- parent species / morph / trade form fields,
- water type,
- reef compatibility and reef-safety meaning,
- care parameters,
- difficulty / temperament,
- related problems, posts, equipment, plants, livestock,
- evidence/source fields,
- editorial review state.

Explicitly identify the proposed taxonomy corrections from the prior package:
- `Caulastrea furcata` → `Caulastraea furcata`
- `Favia favus` → `Dipsastraea favus`
- `Neritina natalensis` → `Vittina natalensis`

Re-verify each correction before recommending it. Preserve prior names as aliases only if appropriate and supported.

For each field change include:
- current value,
- proposed value,
- evidence/source,
- whether it is factual, taxonomy, editorial, SEO or relationship metadata,
- required approval,
- dependency on specialist review.

Do not write to Sanity.

---

# 10. Workstream F — internal-link, redirect, canonical and sitemap plan

Rebuild exact current inbound links for all candidate URLs. The prior report recorded:
- Ich: 61 primary / 1 secondary.
- Cherry Shrimp: 22 primary / 32 secondary.
- Nerite: 21 primary / 16 secondary.
- Aquasoil: 89 primary / 1 secondary.
- Other groups had low counts (1–2 per URL).

These are historical observations; verify current values.

For every proposed future redirect:
- list exact source URL and destination,
- list internal source pages to update directly,
- preserve meaningful anchor text,
- identify references/relations outside article-body links,
- avoid redirect chains,
- require a final destination that returns 200 and self-canonical,
- remove redirect sources from sitemap only after the redirect is live,
- keep primary URLs self-canonical,
- verify no internal links point to the old URL where direct updates are practical.

Do not create a redirect from a page to a destination that has not completed content migration and factual approval.

Do not recommend broad internal-link insertion as an SEO quota. Links must be contextual and useful.

---

# 11. Workstream G — dependency-aware future implementation plan

Create one consolidated implementation blueprint, not separate task prompts.

It must show:
1. Decisions that can be approved now.
2. Decisions blocked by a qualified human specialist.
3. Decisions blocked by editorial policy.
4. Content migration prerequisites.
5. Sanity metadata prerequisites.
6. Internal-link update prerequisites.
7. Redirect/canonical prerequisites.
8. Sitemap and production verification prerequisites.
9. Monitoring and GSC re-audit plan.

Use a dependency graph or a clear ordered table. Ensure no redirect can occur before:
- primary URL approved,
- content migration completed,
- factual blockers resolved,
- references and internal links reviewed,
- destination page verified.

Classify each group:
- `READY_FOR_APPROVAL`
- `READY_AFTER_EDITORIAL_REVIEW`
- `BLOCKED_BY_SPECIALIST`
- `BLOCKED_BY_URL_DECISION`
- `BLOCKED_BY_EVIDENCE`

Do not fabricate a schedule or promise specialist availability.

---

# 12. Required deliverables

All deliverables must be saved under:

`F:\AquaMind\aqua_mind_blog\report\gsc-2026-11-24-wave-1b-master\`

## 12.1 Main report

`WAVE_1B_MASTER_READINESS_REPORT.md`

Must contain:
- executive summary,
- prior-vs-current evidence reconciliation,
- 11 group decisions,
- all 12 review items and their dispositions,
- factual/taxonomy evidence and citations/URLs,
- current technical state,
- content migration map summary,
- Sanity field-change proposal summary,
- internal-link and redirect impact,
- blockers and human approval needs,
- consolidated implementation sequence,
- acceptance criteria,
- explicit no-change statement.

## 12.2 Decision matrix

`wave-1b-final-decision-matrix.csv`

One row per group (11 rows), minimum:
`group_id, entity, current_primary_candidate, current_secondary_candidate, final_recommendation, final_primary_url, secondary_action, entity_scope, taxonomy_status, intent_status, factual_status, content_migration_status, metadata_status, link_impact, technical_status, blockers, decision_owner, confidence, evidence_refs`

## 12.3 Specialist resolution matrix

`specialist-resolution-matrix.csv`

Exactly account for all 12 prior queue rows; if one source row is split into multiple claims, retain a parent queue ID and show child claim IDs. Minimum:
`queue_item_id, group_id, question, evidence_found, sources, evidence_quality, resolution_status, recommended_answer, unresolved_conflict, human_reviewer_required, blocks_content_migration, blocks_redirect, approval_owner`

## 12.4 Content migration map

`content-migration-map.csv`

One or more rows per content section/element. Minimum:
`group_id, source_url, source_section_or_element, target_url, target_section_or_element, action, reason, factual_dependency, blocks_migration, evidence_refs`

## 12.5 Sanity field-change proposal

`sanity-field-change-proposal.csv`

One row per proposed field change. Minimum:
`group_id, document_id, document_type, field_path, current_value, proposed_value, change_category, evidence_refs, specialist_dependency, approval_required, implementation_notes`

## 12.6 Redirect and internal-link plan

`redirect-internal-link-plan.csv`

Minimum:
`group_id, source_url, proposed_destination, proposed_action, current_inbound_count, internal_sources_to_update, relationship_updates, content_migration_gate, factual_approval_gate, sitemap_action, canonical_action, verification_steps, risk, confidence`

## 12.7 Consolidated implementation blueprint

`WAVE_1B_IMPLEMENTATION_BLUEPRINT.md`

This is not a second task prompt. It is the technical/editorial plan that can later be used to authorize one implementation task. Include dependency order, per-group changes, rollback considerations, acceptance checks and explicit gates.

## 12.8 Evidence and checkpoint

- `CHECKPOINT.md`
- `evidence\source-inventory.md`
- `evidence\current-production-verification.csv`
- `evidence\current-production-verification.json`
- `evidence\current-sanity-records.json` (read-only)
- `evidence\specialist-source-register.csv`
- `evidence\claim-evidence-map.csv`
- `evidence\current-internal-link-impact.json`
- `evidence\validation-report.json`

Store relevant source snapshots and excerpts in `evidence\` as needed. Do not copy unrelated large files.

---

# 13. Acceptance criteria

The master task is `PASS` only if:

1. All 11 groups and all 22 candidate URLs are accounted for.
2. All 12 original specialist-review rows have explicit statuses and dispositions.
3. No review item is silently marked resolved without evidence.
4. Every factual recommendation has a traceable source.
5. Source conflicts are preserved and explained.
6. W1-11 has an explicit, evidence-based URL decision or is transparently held for human decision.
7. Each group has a final recommendation, primary URL or explicit `UNDECIDED`, and confidence.
8. Every group has a section-level content migration map.
9. Every proposed Sanity field change is explicit and evidence-backed.
10. Every proposed redirect has a verified destination and content/approval gates.
11. Current production state is freshly checked and distinguished from historical checks.
12. Search demand is not claimed without GSC query/impression/click evidence.
13. The future implementation blueprint is consolidated and dependency-aware.
14. All deliverables exist at the canonical root report path.
15. Git/worktree state is unchanged by this task.
16. No source, Sanity, schema, content, metadata, slug, category, publication, redirect, canonical, sitemap, robots, internal-link, Git or deployment change occurs.

If qualified specialist input is unavailable, a `PARTIAL` result may be the correct and honest outcome. Do not force `PASS` by treating AI research as a specialist sign-off.

---

# 14. Strict authorization and safety boundaries

## Authorized
- Read-only repository inspection.
- Read-only Sanity queries if already configured.
- Read-only production HTTP/page/sitemap checks.
- External research for scientific taxonomy, aquatic health and husbandry claims.
- Generate reports, CSV/JSON, source registers, evidence snapshots and checkpoints in the canonical root `report\` directory.

## Not authorized
- Any Sanity write, mutation, import, delete, publish or unpublish.
- Any article body, metadata, reference, slug, alias, category, taxonomy, schema or publication change.
- Any source code or configuration change.
- Any redirect, canonical, noindex, sitemap, robots or internal-link implementation.
- Any staging, commit, push, merge, branch creation or deployment.
- Any reset, clean, stash, force push, history rewrite or destructive checkout.
- Any modification of the existing uncommitted work in root checkout or active worktree.

Preserve all pre-existing uncommitted changes. Inspect root checkout and active worktree separately before and after. Do not assume branch names or clean state.

Historical state from the previous Wave 1 task:
- Root checkout was at `48148acf499714b04dcdb6af9fcee5649dd2b462`, branch `main`, with 634 status entries after its report artifacts were added.
- Active worktree was at `c4a54a28927f1e9bcb2c4e009d6a4584570725a6`, branch `gsc-p1-release-2026-11-24`, with 68 pre-existing uncommitted entries unchanged.
- `origin/main` was at `c4a54a28927f1e9bcb2c4e009d6a4584570725a6`.

These are historical references only. Inspect actual current state; preserve everything.

---

# 15. Final response to the user

Return one consolidated completion summary:
1. `PASS`, `PARTIAL`, or `BLOCKED`.
2. 11 groups / 22 URLs reconciliation.
3. 12 review items: resolved, partially resolved, human specialist required, editorial decision required, insufficient evidence.
4. Final URL decision status for each group.
5. Highest-risk factual and taxonomy blockers.
6. Whether the single consolidated implementation blueprint is ready for approval.
7. Absolute paths to every deliverable.
8. Git/worktree before/after status.
9. Explicit confirmation that no production, Sanity, source, Git or deployment changes were made.

Do not create or start another task. Stop after delivering this one Wave 1B master package and wait for human approval.
