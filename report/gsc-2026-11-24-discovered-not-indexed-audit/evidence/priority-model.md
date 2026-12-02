# Priority and Confidence Model

**Purpose:** make the 374 priority assignments reproducible and explain why they differ by page type. No opaque AI score is used.

## 1. Criteria

| Code | Criterion | What it measures |
|---|---|---|
| E | Editorial/search-intent value | Is there a distinct reader problem or query the page can own? |
| G | Content-quality gap | Is the page thin, incomplete, contradictory, or explicitly unreviewed for its intent? |
| L | Internal-link weakness | How many exact inbound links does it have, and are they only hub/navigation links? |
| C | Cluster importance | Is this a pillar/hub, a high-value cluster (beginner, disease, equipment), or peripheral? |
| D | Duplication/cannibalization | Is there a substantiated same-entity/same-intent page? |

Conceptually: `score = 2E + 2G + L + C + 2D` (max 14). The score is used as a **cross-check**, not as the final label. Family-specific rules below override it where a page type has a different role (e.g. a category archive is navigational even when its text is long).

## 2. Priority thresholds and overrides

| Priority | Rule |
|---|---|
| **P0** | Only for a material technical/data-integrity issue: wrong status, broken canonical, accidental noindex, redirect loop, missing sitemap membership, or a high-value page at immediate risk. **None of the 374 met this bar.** |
| **P1** | One of: (a) substantiated duplicate/same-entity page with a supported target; (b) explicit incompleteness on a high-intent page (problem pages with 5/11 sections and unverified treatment; equipment under 120 words with missing specs; coral/plant/invertebrate profiles below the family thin threshold); (c) high-value page whose current state would mislead readers. |
| **P2** | One of: (a) index-worthy page with only one exact inbound link and no content defect; (b) moderate thinness or missing practical detail; (c) category/hub/inspiration improvement; (d) morph/cultivar strategy decision; (e) cross-type overlap needing differentiation. |
| **P3** | Index-worthy, adequate content, at least two inbound links, no demonstrated defect; keep and monitor. Includes the two long-form posts, the styles, the equipment hub and the strong species/plant/coral/invertebrate majority. |

## 3. Family rules used in `url-level-action-plan.csv`

| Family | Action rule | Priority rule |
|---|---|---|
| species/detail | Keep; merge same-scientific-name duplicates; improve six goldfish breeds; reposition Fancy Goldfish as hub | P1 for duplicates; P2 for one-inbound or goldfish-variety work; P3 for adequate 2+ inbound |
| plants/detail | Keep; improve <200 words at P1, 200–259 at P2; merge/differentiate cultivars | P1/P2 by thinness; P3 otherwise |
| corals/detail | Keep; improve <250 words at P1, 250–299 at P2; merge same-species pairs | P1 for duplicates and thin; P2 for one-inbound or moderate; P3 otherwise |
| invertebrates/detail | Keep; merge exact duplicates; improve <220 words at P1, 220–259 at P2; keep morphs with a standard | P1 for duplicates/thin; P2 for one-inbound or morph strategy; P3 otherwise |
| problems/detail | Keep indexable but do not promote until complete and verified | P1 for 13 infectious/parasitic/acute pages; P2 for 12 environmental/chronic pages |
| equipment/detail | Keep; complete specs and buying guidance | P1 for <120 words or merge; P2 for the rest; P3 for the two richer pages |
| category/detail | Decide indexability; add curation; noindex/merge one-article or duplicate archives | P2 for all; no P1 because archives are navigational |
| inspiration/detail | Keep; add build specifications | P2 (low search value, severe content gap) |
| styles/detail | Keep; add an example build | P3 |
| hubs | Keep; enrich and link the database | P2 for the index, P3 for the equipment hub |
| posts/detail | Keep; monitor recrawl; differentiate overlapping guides | P3 (strong content, new URLs) |

## 4. Why word count is not the priority

- Word count is family-specific. A 300-word equipment card and a 300-word coral profile are not equivalent.
- The thresholds above only trigger a **review**; they do not prove low quality.
- The highest-confidence P1s come from explicit evidence: same scientific name, "same species" statements, 5/11 coverage, "treatment not yet verified", or missing core fields. Word count is supporting evidence, never the sole basis.

## 5. Confidence rules

| Confidence | Used when |
|---|---|
| **HIGH** | The fact is directly observed or explicit: fresh HTTP/canonical/robots/sitemap state; same scientific name; "not a separate species" statement; "treatment not yet verified"; missing spec fields; identical H1/disease synonym. |
| **MEDIUM** | The recommendation depends on editorial judgment: one-inbound priority, thinness thresholds, disease-association links, category indexability, cultivar strategy, target choice for a merge. |
| **LOW** | Insufficient evidence or uncertain intent. No row uses LOW because every URL had a fresh crawl and a page type; uncertainty is expressed through `index_worthiness` and P2/P3 rather than a LOW label. |

## 6. Why there are 126 P2 species pages

The 128 species with exactly one inbound link are not 128 emergencies. They are a **single systemic program**: add a "Similar species" module with 2–3 contextual links. The per-URL plan therefore labels them P2 (worthwhile, cluster-dependent), not P1. The 27 verified same-genus opportunities in `internal-link-opportunities.csv` are the first wave; the rest need editorial pairing rather than indiscriminate links.

## 7. Why duplicate consolidation outranks new content

A duplicate pair splits internal links, canonical signals and reader attention. Consolidating one pair removes two competing URLs and makes every existing link count. That is why 11 merge candidates are P1 even when one of the pages is long. New content on top of a duplicate would amplify the cannibalization.

## 8. Reproducibility

- The full rule set is in `tmp/gsc-dni-audit/build-plan.py` (working file, not a deliverable).
- The per-row outputs are in `url-level-action-plan.csv`.
- The cluster rollups are in `cluster-summary.csv`.
- The evidence for every non-trivial row is in `evidence/`.
- Re-running the method after remediation should produce the same families and rules; only the evidence values should change.
