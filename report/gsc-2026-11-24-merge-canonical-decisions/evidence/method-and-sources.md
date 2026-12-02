# Method and Sources — Wave 1 Merge / Canonical Decisions

**Task:** AQUA-GSC-DNI-W1-MERGE-DECISIONS-2026-11-24  
**Date:** 2026-11-24  
**Mode:** Read-only; no implementation

## 1. Candidate enumeration

Read `report/gsc-2026-11-24-discovered-not-indexed-audit/url-level-action-plan.csv` and selected every row with `audit_status = MERGE_CANDIDATE`.

Result:

- **11** `MERGE_CANDIDATE` source URLs
- **11** groups
- **22** unique candidate URLs (11 sources + 11 counterparts)

The audit’s 33-row duplication register contains broader cluster rows; only the 11 `MERGE_CANDIDATE` rows are in scope here. The source/target orientation in the audit is preserved as **A** (discovered source) and **B** (counterpart), but the primary/secondary decision is made independently from evidence.

## 2. Sanity read-only query

A read-only GROQ query was sent to the configured Sanity dataset. The token was read from `.env.local`, used in memory, and **not stored** in any artifact.

Queried fields included:

- `_id`, `_type`, `_rev`, `_updatedAt`
- `name` / `title`, `scientificName`, `slug`
- `aliases`, `localNames`, `parentSpecies`
- `waterType`, `category`, `group`, `coralType`, `growthForm`, `difficulty`
- size/tank/temperature/pH/GH/KH, light/flow/placement/aggression, PAR
- brand/model/power/flow/tank range, pros/cons
- `lastReviewedAt`, `reviewStatus`, `reviewedBy`, `difficultyContext`
- `relatedProblems`, `relatedPosts`, `suitableEquipment`, `compatibleEquipment`, `compatibleSpecies`, `coralNeighbors`, `evidenceSources`

Outputs:

- `sanity-documents.json` — 22 candidate documents + 20 same-scientific-name peers
- `sanity-problems-full.json` — full triage fields for the two Ich records

## 3. Taxonomy verification

Read-only API calls:

- WoRMS `AphiaRecordsByName` for Stylophora pistillata, Caulastrea furcata, Favia favus, Pocillopora damicornis, Neritina natalensis, Vittina natalensis.
- GBIF `species/match` for Poecilia sphenops, Pterophyllum scalare, Gasteropelecus sternicla, Neocaridina davidi, Neritina natalensis, Vittina natalensis.

Output: `taxonomy-verification.json`.

Key results:

- `Stylophora pistillata` — accepted (WoRMS AphiaID 206982).
- `Caulastrea furcata` — incorrect subsequent spelling; accepted `Caulastraea furcata` (WoRMS AphiaID 289577).
- `Favia favus` — superseded combination; accepted `Dipsastraea favus` (WoRMS AphiaID 718748).
- `Pocillopora damicornis` — accepted (WoRMS AphiaID 206953).
- `Neritina natalensis` — unaccepted (WoRMS AphiaID 818788); accepted `Vittina natalensis` (GBIF usageKey 10152671).
- `Poecilia sphenops`, `Pterophyllum scalare`, `Gasteropelecus sternicla`, `Neocaridina davidi` — accepted (GBIF).

## 4. Production revalidation

Fetched the current `sitemap.xml` and all 22 candidate URLs with `redirect: manual`.

Recorded:

- HTTP status, redirect chain, final URL
- canonical, meta robots, `X-Robots-Tag`
- sitemap membership
- title, H1, description, headings, content text
- JSON-LD types
- internal anchors

Output: `production-candidates.json`, `production-check.csv`.

Result:

- Sitemap **589** URLs; **0** query URLs.
- All 22: **HTTP 200**, final = requested, **self-canonical**, **`index, follow`**, **no `X-Robots-Tag`**, **in sitemap**, **no redirect chain**.

## 5. Inbound-link graph

Crawled the 589 sitemap pages and extracted every internal `<a href>`. Normalized exact URL vs pathname and recorded every source page and anchor text. Global navigation paths were identified by page frequency; the raw exact-source lists are retained, not just counts.

Output: `link-impact.json` and the `inbound_exact_count` / `inbound_sources` columns.

Limitation: server-rendered HTML only; client-only links may be missed. This matches the prior audit.

## 6. Content comparison

For each pair:

- Compared headings, word counts, unique headings and unique lines.
- Extracted care parameters from Sanity.
- Listed factual conflicts.
- Listed Sanity relations (problems/posts/equipment/compatible species/coral neighbours).

Output: `content-comparison.json`, `candidate-analysis.json`, `page-snapshots.json` and `page-snapshots/`.

Word count was used as context only; it did not determine the decision.

## 7. Decision rules

One outcome per group:

- `MERGE_AND_REDIRECT` when entity identity, reader intent and URL equivalence are supported, and the secondary is a duplicate/synonym/trade form/morph/thinner version.
- `KEEP_BOTH_DISTINCT` when the pages are genuinely distinct entities or intents.
- `KEEP_BOTH_WITH_CLEAR_DIFFERENTIATION` when both have legitimate but overlapping intents that can be scoped apart.
- `CANONICAL_REVIEW` / `NOINDEX_REVIEW` when the URL decision is unresolved.
- `NEEDS_SPECIALIST_REVIEW` / `INSUFFICIENT_EVIDENCE` when evidence is insufficient.

Result: 11 `MERGE_AND_REDIRECT`; 7 HIGH, 4 MEDIUM. Factual conflicts are recorded in `specialist-review-queue.csv`; they were not resolved by guesswork.

## 8. Evidence map

| File | Use |
|---|---|
| `sanity-documents.json` | Entity IDs, taxonomy, aliases, care fields, relations, review state |
| `sanity-problems-full.json` | Full Ich triage fields |
| `taxonomy-verification.json` | WoRMS/GBIF responses |
| `production-candidates.json` | 22 live URL checks + sitemap snapshot |
| `production-check.csv` | 22-row technical summary |
| `candidate-analysis.json` | Per-URL Sanity + production + inbound merge |
| `content-comparison.json` | Headings, unique sections/lines, conflicts |
| `link-impact.json` | Inbound sources, anchors, relations |
| `page-snapshots.json` / `page-snapshots/` | 22 page metadata/text snapshots |
| `validation-report.json` | 11 groups / 22 URLs / 22 proposal rows / no fatal issues |

No secrets, credentials or tokens are stored. No Sanity writes, source edits, content edits, redirects, canonicals, sitemap edits, commits, pushes, merges or deployments were made.
