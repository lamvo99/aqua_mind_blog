# AquaMind — GSC Query Anomaly Audit

**Date:** 2026-11-16  
**Property:** `sc-domain:aquamind.life`  
**Source:** Windsor.ai → Google Search Console (read-only)  
**Window:** Last 28 days; Search Console data may lag by approximately 2–3 days.

## 1. Executive findings

| Metric | Result |
|---|---:|
| Site clicks | 11 |
| Site impressions | 5,906 |
| Derived site CTR | 0.19% |
| Query rows returned | 521 |
| Queries containing ` vs ` | 397 |
| Impressions from ` vs ` queries | 4,565 |
| Clicks from ` vs ` queries | 0 |
| Share of all site impressions from ` vs ` queries | 77.27% |

The query pattern is highly unusual: many searches pair “aquarium filter” with unrelated consumer products (for example, furniture, appliances, sports equipment and musical instruments).

## 2. Main affected URL

`https://www.aquamind.life/posts/different-types-of-aquarium-filters-pros-and-cons`

| Metric | Result |
|---|---:|
| Page impressions (page dimension) | 4,639 |
| Page impressions from ` vs ` query filter | 4,565 |
| Share of page impressions from ` vs ` queries | 98.41% |
| Clicks from ` vs ` queries | 0 |

The filtered query pull for this URL returned 13 non-`vs` query rows, including:
- `how to choose a aquarium filter` — 9 impressions, average position 6.11
- `fish tank filter types` — 5 impressions, average position 37.60
- `aquarium filtration types` — 3 impressions, average position 37.33
- `fish tank filter system types` — 3 impressions, average position 52.67
- `aquarium filter pros and cons` — 1 impression, average position 6.00

The separate `vs` filter returned 4,565 impressions for this same URL. This strongly suggests the unusual query association is concentrated on this page in the measured period.

## 3. Interpretation and limits

This is a **query association anomaly requiring investigation**. The Search Console data alone does not establish whether the cause is:
- unexpected text or links in the Sanity article;
- rendered HTML, structured data, metadata or internal-link changes;
- an external or search-engine interpretation issue;
- a reporting / connector behavior that needs independent verification.

Do not label this a confirmed hack, penalty, or content injection until source and production evidence support that conclusion.

## 4. Required next actions (read-only)

1. Inspect the affected Production URL: visible content, rendered HTML, title/meta, canonical, JSON-LD, outbound links and scripts.
2. Inspect the matching Sanity document and revision history without writing to Sanity.
3. Review recent Git and Vercel deployment diffs for unexpected content, SEO, schema or injection changes.
4. Export and classify query-page pairs for the affected URL.
5. Check whether the same `vs` pattern appears on other high-impression URLs.
6. Only after root-cause analysis, propose a remediation plan.

## 5. Other pages worth reviewing

| URL | Clicks | Impressions | Avg. position |
|---|---:|---:|---:|
| Black Beard Algae article | 0 | 268 | 20.17 |
| Plants hub | 2 | 100 | 24.64 |
| Essential Minerals for Aquarium Shrimp | 0 | 66 | 12.65 |
| What Is Biofilm and Why Do Shrimp Need It | 0 | 53 | 9.13 |
| Species hub | 0 | 143 | 33.00 |
| Tools hub | 0 | 44 | 21.07 |
| pH/GH/KH/TDS/Ammonia article | 0 | 38 | 14.32 |

These are candidates for later query-level review, not automatic rewrite targets.

## 6. Scope and change control

This audit is read-only. No Sanity mutations, source-code changes, commits, pushes, deployments, or publishing were performed. Any remediation requires a separate review and explicit approval.

## 7. Relationship to content architecture

The existing `AQUAMIND_TOPIC_CLUSTER_MAP_v1.xlsx` is a strategic first-pass map of 1,004 topics from 28 content sheets. Its own README says priorities are strategic, not measured keyword-volume/difficulty scores, and that topics must be validated against published URLs, Search Console and SERP research.

Do not turn its candidate queue into a fixed publishing calendar yet. First resolve the query anomaly and then validate website-level internal-link architecture. Topic scheduling remains in the separate Topic Management workflow.
