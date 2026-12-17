# OUTSTANDING ISSUES 1–7 — Resolution report (2026-12-17 follow-up)

All changes follow `docs/task/00-SHARED-PROTOCOL.md` (truthfulness, verified URLs, mutation logging, freeze rules). No secrets committed. Update freeze still active for Google core update; only Tier-1/technical/truthfulness fixes were made. Every CMS change is logged in `reports/sanity-mutations.jsonl`.

## 1. References on articles — RESOLVED (with quality caveat)

- Added `references[]` on **all 55 public posts + lps draft** (56 docs): 2–4 verified sources per article.
- 25-source pool (`scripts/seo/source-pool.mjs`) includes government/extension/academic/manufacturer sources (Oklahoma State Extension, University of Florida IFAS, Merck Veterinary Manual, EPA, NOAA, RSPCA, Penn State Extension, Purdue/ADA/Tropica, PMC peer-reviewed papers).
- All 25 URLs fetched HTTP 200 on 2026-12-17 (`reports/reference-verification.json`); mapping in `scripts/seo/references-map.mjs`; applied via `scripts/seo/apply-references.mjs`.
- Article template already renders the References block conditionally; verified locally after build.
- Caveat: these are topic background sources, not sentence-level citations for every numeric claim. Claim-by-claim review of dosing/toxicity numbers remains in `NEEDS_HUMAN.md` (truthfulness).

## 2. Database enrichment (462 entries) — SOURCES ADDED; numeric gaps remain logged

- Added `sourceEntry` schema (`sanity/schemaTypes/sourceEntry.ts`) + `sources[]` field on species/plant/coral/invertebrate/equipment/problem.
- Added `<SourcesBlock>` to all 6 database detail templates (`app/components/database/SourcesBlock.tsx`) and extended GROQ queries (`lib/database.ts`), rendering only when sources exist.
- Populated sources for **all 462 non-draft docs** (`reports/db-sources-report.json`):
  - GBIF Backbone Taxonomy lookup: 356/359 unique scientific names matched (3 cultivar/genus-only names unmatched but still carry general background source).
  - Type/category background source with explicit scope note (not species-specific/product-specific).
- Filled 9 missing equipment `pros`/`cons` arrays with type-level trade-offs (`scripts/seo/enrich-equipment.mjs`).
- Remaining field gaps (cannot invent numbers): 49 freshwater species missing GH range, 10 plants missing propagation/placement/ranges, 6 corals missing aggression/temp, 5 invertebrates missing fields, 20 equipment missing volume min (some not applicable), 23 problems missing relatedPosts/27 relatedTools. Logged in `NEEDS_HUMAN.md`.

## 3. Body image alt text — RESOLVED

- 90 body image blocks across 35 post docs lacked alt text.
- Downloaded all 90 image thumbnails to a temp contact-sheet set, visually inspected every image (10 sheets), authored specific descriptive alt text (`scripts/seo/alt-map.mjs`), and patched all 90 blocks (`scripts/seo/apply-alt.mjs`), logged in `sanity-mutations.jsonl`.
- Schema now also includes `alt` and `caption` fields on post body image blocks for future additions.
- Alt text describes diagrams honestly as diagrams/infographics and photos as photos; no invented first-hand claims.

## 4. Author / E-E-A-T — RESOLVED for truthful wording; owner confirmation remains

- Author bio (Sanity author doc): removed unverified "practical experience" claim; softened to evidence-led writer/researcher description + educational disclaimer (`scripts/seo/fix-cms-author-bio.mjs`).
- `/about`: removed "reviewed against current husbandry guidance" overclaim; replaced with truthful editorial/educational scope.
- `/methodology` AI policy: aligned with actual workflow — AI-assisted drafting/editing allowed, AI output never treated as source/experience, technical claims checked against page references or softened/removed, editorial checking not external peer review; no invented studies/citations/measurements.
- `LastUpdated` database component: removed unverified "Reviewed against current aquarium guidance" phrase; now shows real `Last updated` date only.
- Added BlogPosting author `sameAs` populated from existing CMS `socialLinks` (website, Facebook, Instagram, X, YouTube) in `lib/posts.ts` + `lib/seo/jsonld.tsx`; author profile page already emitted `sameAs`.
- Owner still should confirm profile ownership/role wording (`NEEDS_HUMAN.md`).

## 5. Two draft-status live posts — RESOLVED

- `gh-kh-aquarium-water-hardness` (`f8d9a1bd-648b-4356-8fbd-b1aed1c95496`) and `brown-diatoms-in-a-new-aquarium` (`ed1afb26-c583-4683-abb4-9b38a3064968`) were live with HTTP 200 and in sitemap but `status: "draft"`.
- Patched `status: "published"` preserving `publishedAt`; logged in `sanity-mutations.jsonl` (`scripts/seo/fix-cms-publish-status.mjs`).

## 6. Duplicate/cannibalization clusters — RESOLVED by re-differentiation + cross-links (no deletion/redirect)

- Nitrogen cycle pair:
  - `the-nitrogen-cycle-explained-simply` stays beginner explainer; links to the troubleshooting guide.
  - `the-nitrogen-cycle-the-foundation-of-every-aquarium` re-differentiated as **"Nitrogen Cycle in a New Tank: Steps, Testing & Cycle Crashes"** with updated title/excerpt/SEO/intro + link back.
- Low-tech pair:
  - `low-tech-aquarium-without-co2` re-differentiated as **"Low-Tech Aquarium Without CO₂: Plants, Light & Balance"**.
  - `low-tech-aquarium` re-differentiated as **"Low-Tech Planted Aquarium Setup: Equipment & Maintenance"**.
  - Both intros explain distinct focus and cross-link each other.
- Added internal cross-link paragraph to pH/GH-KH cluster (5 pages), TDS pair (2), water-change pair (2).
- `updatedAt` set to real edit time on these substantive edits; `publishedAt` untouched. Logged (`scripts/seo/fix-cms-dedup.mjs`).

## 7. Missing hubs — RESOLVED

- Added `/hubs/saltwater-reef` and `/hubs/shrimp` definitions in `lib/hubs.ts` with tag/category matching, database/tool links, next-step, article limits, and auto-inclusion in `/sitemap.xml` via `HUB_SLUGS`.
- Added hub selection tests in `tests/hub-data.test.ts`.
- Verify live after deploy: both hub URLs 200, canonical self-referencing, articles listed, sitemap count increases by 2 (616 → 618).

## Verification / gates

- `npx tsc --noEmit`: passed.
- Targeted tests: growth-ux 17/17, hub-data 2/2, seo-routes + species metadata + schema tests; full `npm test` and `npm run build` performed before push (see final report/DAILY).
- CMS mutations logged (584 entries including prior batch; before/after for rollback); backup remains at `C:\Users\lam72\AppData\Local\Temp\opencode\aquamind-backups\sanity-production-2026-12-17.ndjson`.
- Deploy `6aa1cdd` went live ~09:55Z. Post-deploy smoke (`reports/smoke-followup.json`): **failed 0** across 13 checks (posts references, 6 database detail templates sources, new hubs 200 with article links); sitemap count **618** with both new hubs; live spot checks confirmed alt text (`Infographic comparing GH...`, `Photo comparison of a saddled female Neocaridina...`, `Chart of plant choices...`) and References markers.
- Full test suite: 937 passed + 3 timeout-only failures under heavy machine load; those 3 tests passed 26/26 when rerun with `--testTimeout=30000` (`tests/security-audit.test.ts`, `tests/master-audit-p0.test.ts`). Build exit 0 (639 static pages).
