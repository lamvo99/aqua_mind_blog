# CLUSTER MAP & CANNIBALIZATION — AquaMind (2026-12-17)

Basis: 55 public post URLs (including 2 `status: draft` docs exposed by `publishedAt`), 4 hubs live: `/hubs/water-parameters`, `/hubs/planted-tank`, `/hubs/aquarium-problems`, `/hubs/aquarium-equipment`. Primary-query guesses are inferred from slugs/titles because GSC query data is absent (reduced mode).

## Clusters

| Cluster | Public posts | Hub? | Notes |
|---|---:|---|---|
| Water parameters / cycling | 15 | YES `/hubs/water-parameters` | Strongest internal cluster; includes nitrate, phosphate, TDS, pH, GH/KH, cycling, cloudy water, new-tank syndrome, mini-cycle. |
| Saltwater / reef | 9 | **NO dedicated hub** | 100L setup, FOWLR vs reef, saltwater cycling, live rock, refractometer vs hydrometer, protein skimmer, magnesium, soft corals, zoanthids, hammer coral (9 public; 2 more pending? counts overlap with algae-free list). Needs a `/hubs/saltwater-reef` hub or landing umbrella. |
| Aquascaping / Nature Aquarium | 9 | Partly `/hubs/planted-tank` | Amano philosophy, depth, Iwagumi, Seiryu stone, nano Iwagumi, driftwood, low-tech x2, CO₂ need. |
| Shrimp | 6 | **NO dedicated hub** | Setup, biofilm, minerals, molt failure, reproduction cycle, cycling a shrimp tank. |
| Algae / pests | 5 | Partial `/hubs/aquarium-problems` | Algae hub, BBA, green spot, brown diatoms (draft-status public), pest/problem database cross-links. |
| Beginner setup | 9 | `/hubs/aquarium-equipment` partial | First fish, budgeting, nano 20–30L, easiest fish, food, 30-day journal, 40cm setup, checklist, filters. |
| General / maintenance | 2 | `/hubs/water-parameters` partial | Water-change frequency, water changes without stressing fish. |

## Cannibalization / overlap list (proposals only — Tier 3 needs human approval)

| Priority | Pages | Overlap | Proposed action |
|---|---|---|---|
| P1 | `the-nitrogen-cycle-explained-simply` (2026-07-30) vs `the-nitrogen-cycle-the-foundation-of-every-aquarium` (2026-07-30) | Same topic and intent (beginner nitrogen cycle), same publish date; both 2,000+ words. | **MERGE** into `the-nitrogen-cycle-explained-simply` (keep as beginner entry), 301 the other URL, or re-differentiate one into troubleshooting/advanced cycling. Needs owner approval. |
| P1 | `low-tech-aquarium-without-co2` (4,233w) vs `low-tech-aquarium` (4,219w) | Near-duplicate title + intent ("low-tech planted tank without CO2"), both long. | **MERGE** into one canonical article, 301 the other, cross-link from planted hub. Needs owner approval. |
| P2 | `aquarium-ph-fluctuations-day-and-night`, `aquarium-ph-understanding-adjusting-safely`, `aquarium-ph-buffering`, `ph-gh-kh-tds-and-ammonia-explained-simply` | Four pH-intent pages; currently different sub-intents (swing, adjustment, buffering, beginner explainer) but risk of query overlap. | Keep distinct if titles/H1s clearly separate intent; add hub spoke links and a "start here" box to `ph-gh-kh-tds-and-ammonia-explained-simply`; re-evaluate after GSC query data. |
| P2 | `tds-meter-aquarium-total-dissolved-solids` vs `why-does-aquarium-tds-keep-increasing` | TDS measurement vs troubleshooting rising TDS; related but different intent. | Keep; cross-link both ways, no rewrite during update freeze. |
| P2 | `how-often-should-you-change-aquarium-water` vs `how-to-change-aquarium-water-without-stressing-fish` | Frequency vs procedure; distinct intent. | Keep; add reciprocal links. |
| P3 | `why-is-my-aquarium-nitrate-always-high` vs `ammonia-nitrite-nitrate-aquarium` | Nitrate troubleshooting vs parameter explainer; distinct intent. | Keep; nitrate article links to parameter explainer and hub. |
| P3 | `aquarium-algae-types-causes-identification` vs individual algae posts (BBA, green spot, brown diatoms) | Hub vs spokes; distinct intent. | Keep hub→spoke links; ensure each spoke links back to algae hub. |

## Hub ↔ spoke status

- `/hubs/water-parameters` links to problems (after this run fixed to final `/problems/high-nitrite` and `/problems/high-nitrate` URLs) and appears to cover main water posts; cross-check spoke → hub links in post bodies (most posts lack explicit hub links; add in a future Tier-1 link pass, not mass edit during freeze).
- `/hubs/planted-tank` exists for aquascaping/plants; saltwater and shrimp clusters have **no dedicated hub** — opportunity (Phase 4) rather than immediate publish.
- 0 of 55 posts render a References block today; all scoring is capped at Accuracy & sources = 6/20 until verified references are added.
