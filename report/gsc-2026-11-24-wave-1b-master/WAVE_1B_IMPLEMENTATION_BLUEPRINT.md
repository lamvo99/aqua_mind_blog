# WAVE 1B IMPLEMENTATION BLUEPRINT
## Dependency-aware plan for a future, separately authorized implementation task

**Task ID:** AQUA-GSC-W1B-MASTER-2026-11-24  
**Status:** Planning only — **not authorized for execution**  
**Source of decisions:** `wave-1b-final-decision-matrix.csv`, `specialist-resolution-matrix.csv`, `content-migration-map.csv`, `sanity-field-change-proposal.csv`, `redirect-internal-link-plan.csv`

---

## 1. Purpose

This is the technical/editorial plan that can later be used to authorize **one** implementation task. It is not a second task prompt and it does not authorize any change now.

The plan preserves the core rule: **no redirect until the primary URL is approved, content migration is complete, factual blockers are resolved, references and internal links are reviewed, and the destination is verified 200/self-canonical.**

---

## 2. Readiness summary

| Group | Final state | Readiness | Redirect gate |
|---|---|---|---|
| W1-02 Stylophora | `APPROVE_MERGE_AND_301` | `READY_AFTER_EDITORIAL_REVIEW` | After reef-flag neutral + content migration |
| W1-03 Caulastrea | `APPROVE_MERGE_AND_301` | `READY_AFTER_EDITORIAL_REVIEW` | After taxonomy edit + reef-flag neutral + content migration |
| W1-04 Favia | `APPROVE_MERGE_AND_301` | `READY_AFTER_EDITORIAL_REVIEW` | After taxonomy/waterType edit + reef-flag neutral + content migration |
| W1-05 Pocillopora | `APPROVE_MERGE_AND_301` | `READY_AFTER_EDITORIAL_REVIEW` | After reef-flag neutral + content migration |
| W1-09 Aquasoil | `APPROVE_MERGE_AND_301` | `READY_FOR_APPROVAL` | After content expansion/metadata |
| W1-10 Cherry Shrimp | `APPROVE_MERGE_AND_301` | `READY_FOR_APPROVAL` | After content migration + 32 link updates |
| W1-01 Ich | `APPROVE_MERGE_AFTER_CONTENT_REVIEW` | `BLOCKED_BY_SPECIALIST` | After vet review of treatment content + non-treatment migration |
| W1-06 Molly | `APPROVE_MERGE_AFTER_CONTENT_REVIEW` | `BLOCKED_BY_SPECIALIST` | After fish-care review of size/care values |
| W1-07 Hatchetfish | `APPROVE_MERGE_AFTER_CONTENT_REVIEW` | `BLOCKED_BY_SPECIALIST` | After fish-care review of tank/size/temp/GH |
| W1-08 Angelfish | `APPROVE_MERGE_AFTER_CONTENT_REVIEW` | `BLOCKED_BY_SPECIALIST` | After fish-care review + editorial morph policy |
| W1-11 Nerite | `APPROVE_MERGE_AFTER_CONTENT_REVIEW` | `BLOCKED_BY_SPECIALIST` | After snail-care review of temp/GH + editorial title/URL |

---

## 3. Dependency graph

```text
Stage 0  Human approval of the 11 decisions and the 6/5 readiness split
   |
   +--> Stage 1  Metadata/taxonomy edits that do not need specialist care review
   |             W1-03 scientificName, W1-04 scientificName/waterType,
   |             W1-11 accepted-name/title/aliases, W1-01 waterType/aliases,
   |             coral reefSafetyMeaning neutral, reviewStatus = IN_REVIEW
   |
   +--> Stage 2  Specialist / editorial gates
   |             SR-02 aquatic vet (W1-01 treatment)
   |             SR-04 fish care (W1-06)
   |             SR-05 fish care (W1-07)
   |             SR-06 fish care (W1-08)
   |             SR-10 snail care (W1-11 temp/GH)
   |             SR-03 reef-flag editorial (W1-02..05)
   |             SR-07 morph policy (W1-08)
   |             SR-09 trade-form policy (W1-10)
   |
   +--> Stage 3  Content migration per group
   |             content-migration-map.csv; no concatenation; holds resolved or documented
   |
   +--> Stage 4  Sanity field changes
   |             sanity-field-change-proposal.csv; evidence + approval per row
   |
   +--> Stage 5  Internal-link updates
   |             redirect-internal-link-plan.csv; existing sources updated to primary
   |
   +--> Stage 6  Redirects / canonicals
   |             Only groups whose gates are clear; 301 secondary -> primary
   |
   +--> Stage 7  Sitemap + production verification
   |             Remove secondary after redirect live; verify primary 200/self-canonical/indexable
   |
   +--> Stage 8  Monitoring / GSC re-audit (4-6 weeks)
```

**Parallelizable:** Stage 1 metadata edits can run in parallel with Stage 2 specialist/editorial review. Stage 3 content migration for a group can start once its Stage 2 gate is clear. Stage 6 is strictly after Stages 3–5 for that group.

---

## 4. Per-group implementation plan

### W1-02 Stylophora → primary `/corals/stylophora-pistillata`

1. **Metadata:** add alias “Cat’s Paw Coral”; add neutral `reefSafetyMeaning`; `reviewStatus=IN_REVIEW`.
2. **Content:** keep primary care sections; migrate Cat’s Paw appearance (rounded tips, fast growth, pink/purple/green); remove duplicate care; preserve alias.
3. **Links:** update `/corals` link from Cat’s Paw to Stylophora.
4. **Redirect:** `/corals/stylophora-pistillata-catspaw` → 301 to primary.
5. **Verify:** primary 200/self-canonical/indexable/in sitemap; secondary 301; no chain.

### W1-03 Caulastrea → primary `/corals/candy-cane-coral`

1. **Taxonomy:** `scientificName` `Caulastrea furcata` → `Caulastraea furcata`; aliases “Caulastrea furcata”, “Trumpet Coral”.
2. **Metadata:** neutral `reefSafetyMeaning`; `reviewStatus=IN_REVIEW`.
3. **Content:** migrate trumpet-polyp/night-feeding/color-morph note; remove duplicate care.
4. **Links:** update beginner-reef collection + `/corals`.
5. **Redirect:** `/corals/caulastrea-furcata` → 301.
6. **Verify:** as above.

### W1-04 Favia → primary `/corals/honeycomb-brain-coral`

1. **Taxonomy:** `scientificName` `Favia favus` → `Dipsastraea favus`; aliases “Favia favus”, “Favia Brain Coral”; `waterType=saltwater`.
2. **Metadata:** neutral `reefSafetyMeaning`; `reviewStatus=IN_REVIEW`.
3. **Content:** migrate honeycomb pattern/night-feeding/color note; remove duplicate care.
4. **Links:** update beginner-reef collection + `/corals`.
5. **Redirect:** `/corals/favia-favus` → 301.
6. **Verify:** as above.

### W1-05 Pocillopora → primary `/corals/cauliflower-coral`

1. **Metadata:** add alias “Pocillopora”; neutral `reefSafetyMeaning`; `reviewStatus=IN_REVIEW`.
2. **Content:** migrate alias/hardiness/beginner-SPS note; remove duplicate care.
3. **Links:** update `/corals`.
4. **Redirect:** `/corals/pocillopora` → 301.
5. **Verify:** as above.

### W1-09 Aquasoil → primary `/equipment/aquarium-soil-substrate`

1. **Metadata:** add aliases “Aquasoil”, “Aqua Soil”; expand excerpt/selection guidance; no brand/model claim.
2. **Content:** keep pros/cons/tank range/brand examples; migrate high-tech framing; remove duplicate generic description; add selection/sizing guidance.
3. **Links:** update `/equipment`.
4. **Redirect:** `/equipment/aquasoil-substrate` → 301.
5. **Verify:** primary 200/self-canonical; no brand-specific claim.

### W1-10 Cherry Shrimp → primary `/invertebrates/neocaridina-davidi`

1. **Metadata:** add “Cherry Shrimp (Red Trade Form)” alias; `reviewStatus=IN_REVIEW`.
2. **Content:** keep Red Cherry care; migrate trade-name continuity/source history/related posts; remove duplicate care.
3. **Links:** update **32** sources from `/invertebrates/neocaridina-davidi-cherry` to `/invertebrates/neocaridina-davidi`.
4. **Redirect:** trade form → 301.
5. **Verify:** primary 200/self-canonical; 32 links updated; no standalone morph page.

### W1-01 Ich → primary `/problems/white-spot-disease` — **specialist gate**

1. **Scope:** freshwater `Ichthyophthirius multifiliis`; marine `Cryptocaryon irritans` as a separate differential note.
2. **Metadata:** `waterType=freshwater`; title “Ich (White Spot Disease)”; richer excerpt; `reviewStatus=IN_REVIEW`.
3. **Content:** migrate richer symptoms/causes/check/do-not-do and marine differential; keep legacy “Recommended” and related post; **do not publish treatment/dose/duration/temperature protocol**.
4. **Specialist:** SR-02 aquatic veterinarian review before any treatment content.
5. **Links:** update `/problems` hub link.
6. **Redirect:** only after non-treatment migration + vet gate for treatment; `/problems/ich-white-spot-disease` → 301.
7. **Verify:** primary 200/self-canonical; no treatment claim without review.

### W1-06 Molly → primary `/species/poecilia-sphenops-molly` — **fish-care gate**

1. **Care review:** resolve size basis (12 cm TL vs 7.5–8 cm SL) and final values; use 81 L/21–28 °C/pH 7.0–8.5/GH 15–30 if approved.
2. **Metadata:** `sizeCm` 10 → 12 with TL basis; `tankSizeMinL` 60 → 81; `tempMinC` 22 → 21; `ghMin` 15; `ghMax` 30; alias “Short-finned Molly”.
3. **Content:** keep Molly head term/overview; migrate short-finned schooling/common-problems/plants/invertebrates/equipment/relations; remove duplicate care.
4. **Links:** update `/species`.
5. **Redirect:** only after fish-care approval.
6. **Verify:** primary 200/self-canonical; no contradictory care values.

### W1-07 Hatchetfish → primary `/species/gasteropelecus-sternicla` — **fish-care gate**

1. **Care review:** resolve tank 80 vs ~108 L, size 4 vs 6.5 cm, temp 20–28/23–29, GH 1–12/4–15.
2. **Metadata:** keep 80 L + note 120×30 cm; `tempMinC` 23; `ghMin` 1; `ghMax` 12; size basis note.
3. **Content:** keep Silver care/relations; migrate surface/leap/tight-lid; remove duplicate care.
4. **Links:** update `/species`.
5. **Redirect:** only after fish-care approval.
6. **Verify:** primary 200/self-canonical; no unresolved care conflict.

### W1-08 Angelfish → primary `/species/pterophyllum-scalare` — **fish-care + editorial gate**

1. **Care review:** resolve 200 L group tank, 24–30 °C, GH 2–15, difficulty/temperament.
2. **Morph policy:** merge Marble into a short scoped section; no second full care guide.
3. **Metadata:** `tankSizeMinL` 120 → 200; `ghMax` 12 → 15; difficulty/temperament editorial notes; aliases.
4. **Content:** keep species care/relations/posts; migrate Marble appearance/predator-prey; remove duplicate care.
5. **Links:** update `/species`.
6. **Redirect:** only after fish-care + editorial approval.
7. **Verify:** primary 200/self-canonical; no duplicate full guide.

### W1-11 Nerite → primary `/invertebrates/vittina-natalensis` — **snail-care + editorial gate**

1. **Taxonomy:** primary accepted-name URL; `name` “Nerite Snail”; `scientificName` Vittina natalensis; aliases “Neritina natalensis”, “Nerite Snail”, “Zebra Nerite”, “Tiger Nerite”.
2. **Content:** keep Vittina care; migrate generic patterns/IUCN/brackish/reproduction/related post + GH/calcium/escape/striped-shell detail; remove duplicate care.
3. **Care review:** hold temp 20 vs 22 °C and GH 6–20 until snail-care review; IUCN 2010 NT with “needs updating”.
4. **Links:** update **21** sources from `/invertebrates/neritina-natalensis` to `/invertebrates/vittina-natalensis`.
5. **Redirect:** only after snail-care approval and title/URL editorial approval.
6. **Verify:** accepted-name primary 200/self-canonical; 21 links updated; generic title/H1 preserves intent.

---

## 5. Gate matrix

| Group | Content gate | Factual gate | Link gate | Redirect gate |
|---|---|---|---|---|
| W1-02 | Ready after appearance migration | Reef flag neutral | Update 1 | After content |
| W1-03 | Ready after appearance migration | Taxonomy edit + reef flag | Update 2 | After content |
| W1-04 | Ready after appearance migration | Taxonomy/waterType + reef flag | Update 2 | After content |
| W1-05 | Ready after alias migration | Reef flag neutral | Update 1 | After content |
| W1-09 | Ready after expansion | Met | Update 1 | After content |
| W1-10 | Ready after migration | Met | Update 32 | After content + links |
| W1-01 | Partial — treatment held | Vet gate | Update 1 | After non-treatment migration + vet |
| W1-06 | Hold — care values | Fish-care gate | Update 1 | After fish care |
| W1-07 | Hold — care values | Fish-care gate | Update 1 | After fish care |
| W1-08 | Hold — care/morph policy | Fish-care + editorial | Update 1 | After both |
| W1-11 | Hold — temp/GH | Snail-care + editorial | Update 21 | After both |

---

## 6. Rollback and safety considerations

- **Sanity:** capture `_id`, `_rev`, `_updatedAt` and current values before any field edit; use a reversible publish workflow. Do not delete documents.
- **Redirects:** keep 301s reversible in configuration; do not delete the secondary document until the redirect has been live and verified.
- **Sitemap:** remove the secondary only after the redirect is live; if the redirect is rolled back, re-add the secondary.
- **Internal links:** update links in batches; keep a mapping of old → new for rollback.
- **Content:** preserve old content in a revision/backup before migration; do not overwrite without a recovery path.
- **Verification:** every changed URL must be fetched after deployment; check 200, final URL, canonical, robots, sitemap, no chain.

---

## 7. Acceptance checks for the future implementation

1. All 11 groups remain one primary and one secondary; no unapproved merge.
2. Every secondary 301 reaches a 200/self-canonical primary; no redirect chain.
3. Primary is in sitemap; secondary is removed only after redirect.
4. Content migration matches the section map; no duplicate care concatenation.
5. Factual holds are resolved or explicitly retained as unverified with reviewer/date.
6. Taxonomy corrections applied; legacy names remain aliases.
7. Reef-safe claims neutral/qualified.
8. W1-11 uses accepted-name URL and updates 21 links; generic title/H1 preserved.
9. Cherry Shrimp updates 32 links; no standalone morph page.
10. No change outside the approved implementation scope.

---

## 8. Explicit boundary

This blueprint is a plan, not an authorization. **Do not begin implementation from this document.** The task remains read-only and PARTIAL until the named human specialist/editorial gates are cleared and a separate implementation task is authorized.
