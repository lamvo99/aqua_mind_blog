# AQUAMIND MASTER TASK — FULL AUDIT REMEDIATION, UI/UX, FEATURE IMPROVEMENT & PRODUCT EXPANSION

**Source audit:** “Báo cáo Audit aquamind.life” (Claude, 29 Nov 2026, 27 pages)  
**Target:** AquaMind Blog / aquamind.life  
**Execution owner:** OpenCode (repo-aware implementation agent)  
**Mode:** Audit → implement → test → fix → verify → release candidate → production only after all release gates pass  
**Status:** Task specification; not a claim that code has been changed.

---

## 0. Mission and completion definition

Take the full audit as a backlog and resolve every verified issue, improve every existing feature that is demonstrably weak, and implement the new functionality that is feasible within the existing stack and data. Do not stop after writing a plan or fixing only the SEO P0s.

Deliver a production-quality AquaMind experience with:

1. Consistent technical SEO, canonical host, metadata, server-rendered indexable content, sitemap and redirects.
2. Clean, accurate, editorially governed Sanity data with duplicate prevention and automated quality gates.
3. A coherent accessible UI/UX across header, navigation, cards, filters, listings, detail pages, tools and forms.
4. Better existing database, search, finder, compatibility, stocking, setup planner, water tools, diagnosis, article, save, newsletter, comments and inspiration flows.
5. A staged product expansion using existing data first; new vertical-specific tools and programmatic landing pages only when data quality supports them, excluding the two explicitly out-of-scope features listed below.
6. Reliable performance, privacy, security, analytics and operational monitoring.
7. Full automated + manual QA and a documented release. Deploy production only if every mandatory gate is green and no unresolved P0/P1 remains.

### Non-negotiable execution rules

- First inspect the current repository, branch, commit, dirty state, active worktrees, existing task reports, recent releases and production state. The audit is dated 2026-11-29 and may contain findings already fixed by newer work. Re-verify every finding before changing code.
- Keep an **Audit Finding Ledger** with `finding_id`, report page/section, observed current state, status (`open / fixed / already fixed / not reproducible / blocked / deferred`), implementation commit/file, test/evidence and rationale.
- Do not overwrite, reset, stash, checkout over, delete, rebase destructively, or otherwise disturb unrelated worktrees/branches. Do not force-push. Preserve all user changes.
- Reuse the existing Next.js + Sanity architecture and current tool implementations. Do not create duplicate routes/tools where a current canonical route already exists. In particular, preserve the recently implemented Aquarium Utility Suite and integrate it rather than replacing it.
- Do not publish fabricated biological data, compatibility claims, medical/veterinary diagnoses, product prices, legal status, sources, editorial review, or user experience claims. Unknown data must remain unknown.
- No new paid vendor, external database, authentication provider, Postgres/Supabase, search SaaS, AI API, email service, or analytics provider without documenting cost/security/consent and obtaining approval if credentials or billing are required. Implement a vendor-neutral interface or a no-cost/local fallback where possible.
- Do not expose secrets in client bundles, logs, reports, screenshots, or commits. Rotate leaked credentials if found; do not reproduce them.
- Do not remove tests, weaken assertions, silence lint/type errors, add broad `any`, or mark failing checks as baseline without comparing against a verified baseline.
- Production deployment is authorized **only after all release gates in §15 pass**. If a blocker requires external approval/credentials or creates material irreversible data risk, stop that operation, keep production unchanged, and report the exact blocker. Never perform destructive Sanity merges without dry-run, backup/export, reference migration and explicit safe validation.

## 1. Source audit interpretation and scope

The audit inspected 18 representative server-rendered pages and reported a content database snapshot of approximately 473 records, including 218 fish, 43 problems, 62 plants, 56 invertebrates, 48 corals, 46 equipment records, 42 posts, 15 tools and 10 inspiration tanks. These counts are **historical audit values**, not hard-coded truth. Recalculate from published Sanity data and current query filters.

Audit limitations: it did not execute client JavaScript; did not fully inspect robots/sitemap/JSON-LD; did not include GSC, CrUX or Lighthouse evidence. Therefore reproduce findings with current code, production HTML, live routes, GSC and real performance tools before assigning final severity.

### Scope includes

- All technical SEO, rendering, metadata, redirects, sitemap, structured data, indexing, CWV/performance, security, accessibility, privacy, data-quality and UX findings in the report.
- Improvement of current features and current routes.
- New features listed in the report, prioritized by dependency/data readiness and implemented in staged releases.
- Data schema, migration scripts, Studio validation, CI/webhook checks and operational reports required to keep fixes from recurring.

### Scope boundaries

- Do not generate thin programmatic SEO pages just to increase URL count.
- **Explicitly out of scope for this task: My Tank and Aquascaping Planner.** Do not implement, extend, design, scaffold, or add routes/UI/schema/tests/analytics/roadmap tasks for either feature. Remove their feature-specific work items from this task and ensure no acceptance criteria require them. Existing unrelated features and other audit findings remain in scope.
- Do not add public user journals, comments at scale, AI image recognition, or paid search infrastructure unless the repository already has the necessary backend/provider and privacy/security requirements are met. For these, deliver architecture, safe MVP or explicit blocked proposal, not fake functionality.
- Tank Builder / AquaMind Tank Passport are separate projects; do not duplicate or implement them here. Link/integration points may be documented only.
- Existing Aquarium SOS, Compatibility Checker, Water Test Interpreter and Setup Cost Planner are part of the current tool suite: audit and improve them under their existing canonical routes; no duplicate tools.

## 2. Phase 0 — Baseline, audit ledger and release safety

1. Inspect git branch/commit/status, all worktrees, package manager, Next.js/React versions, current Sanity schema, route tree, build/deploy config, current production URL and last production commit.
2. Read current docs/task reports relevant to SEO, CWV, Sanity, database coverage, internal links, content workflow and Aquarium Utility Suite. Resolve overlaps; newest verified implementation takes precedence.
3. Run baseline: unit/integration tests, typecheck, lint, production build, existing SEO checks, route smoke tests, dependency/security audit and current Lighthouse/PSI (when available). Capture output before modifying.
4. Build a page inventory: home, articles/posts, all database collections, entity detail, wiki, hubs/collections/learning paths, finder, compatibility, all tools, problems/diagnose, setup planner, inspiration, search, forms, legal/privacy pages, sitemap/robots.
5. Build audit ledger covering all numbered findings in §3–§10 and all proposed features in §11–§13. Add report page numbers where applicable.
6. Verify whether current production already has fixes from previous work (canonical/redirects, image CDN, font CLS, utility suite, CWV). Never regress them.

**Exit:** baseline report, full ledger, current architecture map, safe implementation sequence, no untracked user work lost.

## 3. P0 — Technical SEO, metadata, rendering and crawlability

### 3.1 Canonical host and redirect normalization (audit pp. 1, 7, 16)

- Establish one `SITE_URL` / metadata base constant using the current verified production canonical host. The audit suggested `https://www.aquamind.life`; verify the currently intended canonical host and existing production redirect before locking it.
- All canonical, `og:url`, Twitter metadata, sitemap, JSON-LD, feed and generated share URLs must derive from the same source.
- Redirect http, noncanonical host, duplicate trailing slash and legacy route variants to canonical URL in one hop where possible; preserve path/query semantics safely.
- Canonical convention: no trailing slash unless the current site routing convention requires otherwise; enforce consistently.
- Remove old build/cache artifacts that cause stale logo/footer/canonical. Verify CDN/ISR invalidation and deployment cache behavior.
- Automated crawl: every sitemap URL should return expected 200 (or intentional redirect), self-canonical to canonical host, no chain/loop, and no duplicate canonical.

### 3.2 Metadata system (audit pp. 7, 16–17)

- Root metadata: meaningful default title/description, `metadataBase`, Open Graph defaults, Twitter card defaults; no duplicated brand (`%s | AquaMind` exactly once).
- Every indexable route has unique, human-readable title and description; use `generateMetadata` for dynamic pages.
- Fix `/posts`/articles listing metadata and ensure metadata is in `<head>` from server rendering, not body/client only.
- Twitter title/description/image must derive from the same metadata object as Open Graph; prevent fallback to generic “AquaMind” and double HTML escaping (`&amp;`).
- Add OG image fallback for homepage, tools hub, listings and all dynamic entity routes. Generate route-specific OG images where practical; images must have correct dimensions/aspect ratio, readable title and no broken/upsized low-resolution image.
- Remove identical sitewide `meta keywords`; do not add keyword meta back.
- Fix title patterns for species/corals/wiki so brand appears once.
- Metadata templates from audit are starting points, not mandatory literal copy. Write useful descriptions based only on available fields.

### 3.3 Server rendering and crawlable content (audit pp. 2, 7, 18, 20)

- Remove visible `Loading...`, `Loading finder…`, `Loading species data…` from server HTML and avoid layout shift. Use SSR/SSG/ISR for meaningful content; client components only for interaction.
- `/wiki`, `/finder`, Compatibility Checker and any other audited client-only landing/results page must render page title, intro, default useful content and appropriate result shell on server. Query-driven results should render server-side when URL state is present.
- `/posts` must have crawlable pagination URLs (`?page=n` or existing canonical pagination route) with real anchors. Keep “Load more” only as progressive enhancement; keyboard/JS-off fallback must work.
- Use ISR/revalidation/cache tags consistently; verify Sanity publish updates content and metadata within documented freshness window.
- Keep query filtering server-side where feasible; sanitize/validate search params and use parameterized GROQ values.

### 3.4 Sitemap, robots, structured data and index control

- Verify `robots.txt`, sitemap index and child sitemaps in production; ensure no staging/preview, draft, unpublished, low-quality or redirect URLs are listed.
- `lastModified` comes from real `_updatedAt` / published content, not build time.
- Split sitemap by collection if useful; avoid hard-coded collection counts.
- Add/validate appropriate JSON-LD: Organization/WebSite, BlogPosting/Person (only if author page/data exists), BreadcrumbList, ItemList for actual lists, Taxon for taxonomy entities, WebApplication for tools, ImageObject only with truthful creator/license, Product/Offer only for real current product/offer data.
- Breadcrumb visible UI and JSON-LD must match.
- Use Rich Results Test and schema validator; do not promise rich results.
- `noindex` low-completeness or thin pages according to explicit quality thresholds; canonical/noindex rules for filtered URLs and pagination must be consistent. Do not blanket noindex useful paginated content.
- IndexNow/webhook is optional and only if safely configured; verify signed Sanity webhook, URL allowlist, rate limit and correct canonical host.

## 4. P0/P1 — Sanity data quality, duplicate records and content integrity

### 4.1 Publish/editorial controls (audit pp. 1, 4, 22)

- Add/verify editorial status lifecycle `draft | review | approved` (adapt to existing schema; do not duplicate fields).
- Public queries, sitemap, search index and recommendations must include only published/approved records under current editorial policy.
- Remove user-facing internal draft phrases, including “Difficulty qualification — Draft context — not approved…” and “stored record”, “database lists”, “Treat these as…” templates.
- Hide unapproved editorial fields from public templates. Never show internal QA notes, record IDs or raw enum names to readers.
- Add reviewedBy/reviewedAt/sources only when actual reviewer/source exists. Do not fabricate authorship or reviewed status.
- Add/verify completeness score and schema validation; score must be computed or audited, not manually asserted.

### 4.2 Duplicate audit and safe merge (audit pp. 8, 24–25)

Investigate these 11 pairs, verify taxonomic identity and current state before merging:

- Fish: Hatchetfish / Silver Hatchetfish — Gasteropelecus sternicla
- Fish: Molly / Short-finned Molly — Poecilia sphenops
- Corals: Candy Cane Coral / Trumpet Coral — Caulastrea furcata
- Corals: Cat’s Paw Coral / Stylophora Coral — Stylophora pistillata
- Corals: Cauliflower Coral / Pocillopora — Pocillopora damicornis
- Corals: Favia Brain Coral / Honeycomb Brain Coral — Favia favus
- Plants: Red Rotala / Rotala rotundifolia — Rotala rotundifolia
- Invertebrates: Cherry Shrimp / Red Cherry Shrimp — Neocaridina davidi
- Invertebrates: Nerite Snail / Zebra Nerite Snail — Neritina/Vittina natalensis
- Invertebrates: Sulawesi Cardinal Shrimp / Caridina omnipos (Sulawesi Cardinal Shrimp) — Caridina dennerli
- Problems: Ich (White Spot Disease) / White Spot Disease (Ich) — Ichthyophthirius multifiliis

For each pair: inspect data quality and references, select canonical record, migrate all references, move alternate common names into localized `commonNames[]`, create permanent 301 redirect, verify canonical detail page and internal links, export/backup before mutation. Use dry-run script and transaction. Do not merge records if they represent distinct varieties/subspecies or the audit assumption is wrong.

- Add uniqueness validation for scientificName + variety/taxon where appropriate; account for accepted synonyms and non-species documents.
- Create redirect document/schema or reuse existing redirect infrastructure. Prevent redirect loops, chains and unsafe external destinations.

### 4.3 Data quality scanner and scientific review (audit pp. 9, 22–24)

Create reusable script/CI and optionally Sanity publish webhook to detect:
- CJK characters inside English editorial fields (known examples Frogbit/Salvinia `吸收`).
- Vietnamese unaccented/local names embedded in English descriptions (Arapaima, Asian/Silver Arowana examples); move to localized `commonNames` rather than deleting valid names.
- Mojibake patterns `Ã`, `â€`, `â‚`; malformed UTF-8/Windows-1252; malformed subscript/superscript such as CO₂.
- Spelling/grammar patterns and suspicious punctuation (`lips.Active`, `on a orange body`, `A encrusting`, `A aromatic`, “The 3 Critical Water Parameter”). Report suggestions; do not auto-rewrite prose blindly.
- Scientific name syntax/capitalization and suspicious taxon strings: `Pavona cactusis` vs `Pavona cactus`; “Duckweed” called “floating fern”; Stylophora misclassified as Acropora-family; questionable Bucktooth Parrot / Cichlasoma festivum mapping; capitalization of Alternanthera reineckii and Rotala macrandra. Validate with reputable taxonomic sources/API; keep human review for conflicts.
- Biological contradictions: Betta peaceful vs male aggression; Blue Devil Damselfish recommended for cycling despite fishless cycling content; Oscar/Koi/Tinfoil Barb/Sailfin Pleco tagged Beginner despite adult size. Correct only with evidence and appropriate nuance.
- Invalid/malformed slug, wrong prefix (`plant-`, `coral-`, `equip-`, `problem-`), scientific/common name mixed slug, duplicate slug, missing title/image/alt, missing required fields, incorrect sort/case handling.
- Problems miscategorized as Algae: Aiptasia, Brown Jelly, Coral Bleaching, RTN, STN, Hydra, Planaria; pH Crash/Drift ordering must be case-insensitive and semantically ranked.

Scanner output should distinguish hard publish blockers from editorial review warnings. Provide JSON/CSV/Markdown report and actionable Sanity document references. Integrate into CI without leaking credentials.

### 4.4 Count accuracy and enum normalization

- All displayed collection counts (including wiki text “140+ fish”) must come from same published query/filter source as listing or from a clearly defined count API. Never hard-code counts.
- Normalize water types to canonical values (e.g. `freshwater`, `brackish`, `marine`); maintain user-facing labels separately.
- Difficulty: canonical value + rank (`beginner=1`, `intermediate=2`, `advanced=3`, `expert=4`), sorted by rank not alphabetically.
- Aquarium style: one shared enum; remove whitespace/slash duplicates and separate water type from style; map legacy values with migration.
- Coral placement: normalized multi-select (`sand`, `low`, `mid`, `high`) with legacy mapping.
- Lighting: retain display tiers but add numeric PAR min/max where verified; do not imply generic light label equals PAR.
- Problem category taxonomy: `fish-health`, `coral-health`, `invertebrate-health`, `algae`, `pests`, `water-quality`, `plants`, `equipment` (or a reviewed equivalent). Migrate legacy values safely.
- Build migration scripts with dry-run, counts, rollback/export, idempotency and validation.

## 5. P1 — UI/UX full-site remediation (audit pp. 4–6, 20–21)

Implement a shared design/component fix where possible rather than patching hundreds of pages independently.

### 5.1 Entity cards and data presentation

- Replace every “1 min read” placeholder with real reading-time calculation from full Portable Text/body or stored verified field. Use a consistent algorithm; never calculate from excerpt only if full body exists.
- Remove duplicated author name (`Xing Zhuang Xing Zhuang`); avatar decorative image uses empty alt; author name accessible once.
- Remove alphabet/placeholder prefix letters from linked card titles (“A Aquarium Soil Substrate”, “F Fin Rot”, “R Refractometer”); prefix must be `aria-hidden` and outside accessible link text.
- Require a valid display name at publish. Fallback to `commonName`/primary localized name; never render blank cards (Babaulti Shrimp, Rabbit Snail examples).
- Equipment fallback icon must match entity type (equipment, plant, coral, shrimp, fish); avoid fish icon for all entities.
- Enum display labels must map raw values to human-readable labels. Never display `brackish`, `lps`, `sps`, `SOFT`, raw problem tags or raw field names as UI copy.
- Coral/plant water-type badge should use verified data or collection-safe defaults only where biologically valid; avoid misleading blanket defaults.
- Compatibility explanatory copy must not expose `isPredator`; rewrite as clear human language.
- Database missing-data copy should be reader-facing (“Not yet verified” / “Data unavailable”) rather than internal (“Fields that have not been researched…”).

### 5.2 Header, navigation, loading and home

- Remove header `Loading...` from server HTML and prevent hydration layout shift; reserve stable dimensions.
- Database nav: accessible button with `aria-expanded`, keyboard support, plus actual “All database” link to `/database` (or current canonical route).
- Consolidate duplicate search experiences into one global search entry point; do not remove diagnosis intent. Rename Finder to “Aquarium Stocking Finder” to avoid “perfect match” ambiguity.
- Homepage: fix concatenated H1/tagline (“AquaMind BlogDiscover…”); separate title and slogan; remove inaccurate “every day” if publishing cadence does not support it.
- Consolidate three newsletter forms into one clear, functional form/CTA; no duplicate competing capture forms.
- Cookie/consent UI: hide Advertising category until advertising actually exists; consent categories must match scripts loaded.
- Logo/footer should be consistent across all routes; investigate old logo (`logo.png`) vs current (`logo-3d.png`) and cached build before changing assets.

### 5.3 Listings, filters and comparison

- Fish listing must not render 218 cards in one DOM. Implement server pagination (24–48 per page) or justified virtualization, with crawlable URLs and accessible pagination.
- Filters/sort must be reflected in URL; browser back/forward restores state; shareable URL; show result count per filter where feasible.
- Keep canonical rules for query filters; preserve indexable curated landing pages only.
- Difficulty filters sorted by difficulty rank.
- Deduplicate Aquarium Style and Placement filters after enum migration.
- Compatibility Checker: Metric/Imperial toggle across the tool suite, persist locally only if consent/privacy policy permits; default locale-aware, unit labels explicit.
- Implement persistent compare tray only if current comparison feature supports it; preserve selection across pages and accessible remove/compare controls. Do not add state that fails after navigation.

### 5.4 Detail pages, article UX and related content

- Breadcrumb Home › Database › collection › entity; use real Home link, not slash glyph as link.
- Share buttons have explicit accessible names (“Share on Facebook”, etc.); share errors/fallback copy link handled.
- Add alt text from meaningful data; decorative emoji/icons hidden from screen readers; avoid announcing 💧🌊🐠 as unexplained words.
- Article “Next steps” and related tools must be tag/context mapped (Nitrogen Cycle → Water Test Interpreter / Water Change; CO₂ article → CO₂ Estimator), not arbitrary global suggestions.
- Related entities/problems/tools must be semantically relevant and filtered by water system and organism group.
- Correct link labels, heading hierarchy, spacing, mobile controls and empty/error states consistently.

## 6. P1 — Detail-page content architecture and internal recommendation logic

### 6.1 Entity detail templates (audit pp. 10–12)

Remove the eight generic/template paragraphs from fish/plant/coral/invertebrate detail pages. Replace with data-driven blocks only when fields are verified:
- Quick facts (adult size, tank minimum/footprint, temperature, pH, GH/KH/TDS/salinity as relevant, care level, water type).
- Parameter range visualizations with units and clear “reported range / recommended range” provenance; never draw a range if source fields are missing.
- Tankmates / avoid-together lists with reasons and confidence; unknown data remains unknown.
- Sex differences, adult size basis, lifespan, breeding/reproduction, diet/behavior, habitat/region where available.
- Sources, actual reviewer and last-reviewed date only when real.
- Gallery for sex/juvenile/color morph only when images are licensed/attributed and labels are accurate; alt generated from known image metadata.
- Legal/conservation status only with country/region-specific verified sources and update date.
- Completeness threshold: low-quality pages remain accessible to users but are `noindex` only under a documented quality policy; do not hide all useful sparse pages.

### 6.2 Recommendation engine rules (audit pp. 9–12)

Replace loose “Suitable/Compatible” joins with shared deterministic rule modules, explainable reasons and confidence. Use current database fields; add missing schema only with migration and editorial plan.

- Plants for fish: same water type; verified temperature/pH overlap; at least 70% overlap where both ranges exist; exclude plants likely eaten by `plantEater`; high-CO₂ plants only for high-tech style; show missing-data caveat.
- Invertebrates: same water type; prey size/behavior check; exclude terrestrial/paludarium species unless setup supports land section; shrimp/snail safety must be evidence-based.
- Equipment: recommend by system and animal needs. Heater only when temperature target/room conditions require; sponge filter for low-flow species; CO₂ only when plants/setup require; reef recommendations may include skimmer/powerhead/reef light/refractometer based on actual reef type. Never recommend incompatible internal filter/air pump as generic reef equipment.
- Problems: filter by water system and affected organism. Coral pages should prioritize coral-specific issues (Brown Jelly, RTN, STN, bleaching etc.) when verified; shrimp pages should include molting problems when relevant. Do not link generic ammonia/old-tank problems as the only coral issues.
- Article tool recommendations: map article tags/topic to relevant canonical tools.
- Every recommendation includes why, conditions and data coverage; avoid claims stronger than source data.
- Add tests for known bad cases from audit (Betta + unsuitable CO₂ cylinder/air pump/plant/terrestrial crab/shrimp; Zoanthids + unsuitable internal filter/air pump; irrelevant coral problems).

## 7. P1 — Existing tool and feature improvements

### 7.1 Global search consolidation (audit pp. 5, 12)

- Audit current `/search`, `/wiki`, menu search, Database search and Finder; distinguish search intent from diagnostic/finder flows.
- Provide one global search modal/command palette (Ctrl/Cmd+K optional) with keyboard and mobile access; search common/scientific/localized names, synonyms, equipment brand/model and articles/problems.
- Use current Sanity search or a local/server-side indexed solution first. Meilisearch/Typesense/Algolia only if current stack, deployment and budget support it; no paid vendor assumption.
- Support typo tolerance and synonyms only if tested; capture no-result queries in privacy-preserving aggregate form to find missing database coverage.
- Preserve canonical `/search` route and redirect duplicate routes only after intent and existing links are mapped.

### 7.2 Aquarium Stocking Finder

- Clarify name/description; SSR initial questions, default state and query-driven results.
- Add water type, temperature/room temperature, heater availability, tank dimensions/footprint and budget where meaningful.
- Results must use same compatibility/recommendation engine as species pages; show reasons, exclusions and missing data.
- Store answers in URL (shareable) without personal/sensitive data; accessible step flow and reset/back.

### 7.3 Compatibility Checker

- Preserve current canonical route (recent utility suite route `/tools/compatibility-checker` unless repo routing says otherwise); no duplicate compatibility checker.
- Query URL should encode species slugs and tank volume/dimensions; server-render results when parameters are present.
- Add adult size/prey mouth ratio, fin nipping vs long fins, water-level crowding, shrimp/snail safety, reef safety, plant eating, schooling/group minimum, tank footprint, water parameters and temperament.
- Verdicts: Suitable / Conditional / Not recommended / Insufficient data (keep distinctions; hard conflict cannot be overridden by soft positive data).
- Explain every factor, coverage for each species and what missing information could change verdict.
- Unit switch Metric/Imperial; test 2–8 species and pairwise + tank-level conflict logic.

### 7.4 Fish Stocking Calculator

- Remove “1 inch per gallon” rule. Implement explainable bioload model based on verified adult size, diet factor, activity, quantity, filtration/turnover, planted status and footprint; model coefficients must be calibrated on 20–30 real documented tank examples and stored/configurable rather than magic constants.
- Include warnings: tank length < 4× adult fish size for active swimmers (only as conservative heuristic with explicit caveat), group below minimum, multiple territorial species in same zone, adult growth and filtration limitations.
- Output must say screening estimate, not guarantee; do not green-light overstock based only on volume.

### 7.5 Setup Planner / Budget / tool suite

- Extend existing Setup Planner and recently implemented Setup Cost Planner; avoid duplicate route or divergent catalog.
- Add setup profiles when supported by data: predator/monster fish, pond/Koi, shrimp Caridina, brackish, coldwater/goldfish, biotope/blackwater, FOWLR. Each profile needs distinct needs, not merely a label.
- Results: shopping list linked to actual equipment model records when available, quantities, user-owned items, price provenance, downloadable/exportable PDF only if the existing stack can generate it reliably; email capture is optional and consent-based.
- Audit every current tool: calculations, units, formula explanation, edge cases, accessibility, URL state, copy/share, error handling and contextual related tools.
- Integrate Aquarium SOS, Fish Compatibility, Water Test Interpreter and Cost Planner under current routes. Re-test safety disclaimers and privacy. Do not duplicate calculations or data models.

### 7.6 Water Test Interpreter / diagnosis

- Extend water profiles for reef (Alk/dKH, Ca, Mg, NO3, PO4), shrimp (TDS, GH, KH) and Koi/pond (KH and salinity where appropriate) only with vetted thresholds and explicit context.
- Keep parameter ranges species-specific; never average multiple species ranges into a misleading “ideal”.
- Diagnosis logic must be system-filtered, explainable and safe-first; urgent oxygen/ammonia issues take precedence; medication warnings for shrimp/corals/copper are explicit.
- Store symptom/problem weights in data only if there is a reviewed editorial workflow; never silently turn probabilistic matches into diagnosis.
- History/trend charts and reminders require a user-data backend/account; if unavailable, provide local-only export/import or architecture proposal and do not claim cloud sync.

### 7.7 Article, Save, newsletter, comments and Inspiration

- Article pages: fix TOC, breadcrumbs, share labels, related tools and reading time; verify Save state persistence and clearly disclose local vs account storage.
- Newsletter: one form; segment preferences (aquascaping, reef, shrimp, predator, Koi) only if supported; double opt-in, server validation, spam protection, unsubscribe/privacy policy and real lead magnet asset. Do not send until provider/consent is configured.
- Comments: server-side Zod validation, rate limit, honeypot/Turnstile where available, HTML sanitization, moderation queue before publish, abuse handling and privacy-safe IP hashing/retention. If no backend/moderation exists, disable form or keep submissions pending; never display unmoderated content.
- Inspiration: user-submitted aquarium form with moderation, tank type/species/equipment tags, image rights/creator attribution and image optimization. Do not publish without consent/license.

## 8. P2 — New data-driven landing pages and programmatic SEO

Build only after P0/P1 foundations and quality thresholds pass. Every generated page must provide unique useful data, a clear intent and internal links; otherwise `noindex` or do not create it.

Potential page families from audit:
- `/species/[slug]/tankmates`: index only when ≥8 verified compatible tankmates and meaningful explanation; otherwise show noindex useful page or do not expose URL.
- `/tank-size/[n]-gallon` and `/tank-size/[n]-litre`: curated standard sizes with volume, dimensions assumptions, equipment sizing, weight, heater/filter estimates, stocking cautions; canonical units and conversion.
- `/best/[group]-for-[condition]`: only with ≥8 qualifying entities, transparent criteria, current data and no unsupported “best” claim.
- Reef: reef-safe fish for nano reef, low-light corals, clownfish/anemone host pairs; require verified reef safety/PAR/host-pair data.
- Shrimp: species compatibility, shrimp-safe fertilizers/products, beginner shrimp, water parameter profiles; require shrimp group/hybrid/copper/GH/KH/TDS fields.
- Predator: adult tank size, tankmates for Oscar/Arowana, growth/tank upgrade timeline and legal status by jurisdiction; legal pages require dated authoritative source.
- Koi/pond: pond size for number of koi, pond plant/region pages, pond equipment sizing; require Koi varieties and verified pond data.
- Aquascape: carpet plants without CO₂, plants by style, species lists by layout; require plant light/CO₂/height/propagation fields.
- Biotope: regional fish + plants + substrate/hardscape with native-range evidence.

For each family: define query intent, data threshold, unique content blocks, title/description, canonical, schema, sitemap rule, internal links, noindex rule, freshness and QA tests. No mass indexation before GSC crawl/quality review.

## 9. P2 — New vertical tools/features from audit

Implement in priority order based on data readiness and reuse; each tool needs a short PRD, validated formulas, safety review, tests, analytics events and canonical tool page.

### 9.1 Reef suite (priority after current tool remediation)
- Reef dosing calculator based on measured consumption for Alk/Ca/Mg; product dose only from verified product concentration and label; no invented ml/day.
- ICP CSV importer (Triton/ATI formats only after mapping verified) with robust file validation, unit normalization and outlier handling; do not upload user data to third parties without consent.
- Coral placement planner by PAR zones and light model only when real PAR data is available.
- Reef-safe checker by fish/invertebrate/coral group; clownfish–anemone host pairing with frequency/source and uncertainty.
- SG ↔ ppt ↔ conductivity converter with temperature correction only where scientifically supported and clear method.
- Dip/quarantine checklist/timer with safety notes; no medication dosage without product-specific validated label.
- Add data: PAR ranges, Alk/Ca/Mg, NO3/PO4, growth, sweeper tentacle length, toxicity/palytoxin warning, frag method, color morph, hostPair.

### 9.2 Shrimp suite
- RO remineralizer calculator by verified product composition and target GH/KH/TDS; user-entered label values supported.
- Hybrid compatibility checker by verified `shrimpGroup` / `hybridGroup`; no universal cross-breeding claims without taxonomy evidence.
- Grade guide (e.g. Sakura/Fire Red/Painted; Crystal Red C–SSS) as educational visual guide, not guaranteed market grading.
- Shrimp-safe product checker with copper content/source and unknown-safe status; do not label product safe if composition unknown.
- Population growth simulator clearly labeled estimate and parameterized by user inputs.
- Add shrimp group, hybrid group, GH/KH/TDS, copper sensitivity, freshwater breeding, land requirement, grade fields.

### 9.3 Predator / monster fish suite
- Growth and upgrade timeline; adult footprint/tank planner; mouth gape/prey size screening; feed transition planner and thiaminase caution only for species with source.
- Monthly feed/electricity cost estimate with user-adjustable inputs.
- Legal status lookup by country/state with source and last-checked date; no legal advice and no unsupported global status.
- Add growth rate, max adult size/basis, mouth gape ratio, jumper, venomous, CITES appendix and legal rule records.

### 9.4 Koi / outdoor pond suite
- Irregular pond volume, liner area, turnover pump/filter sizing, UV sizing, salt percentage calculator, temperature-based feeding schedule, seasonal maintenance, stocking screen.
- Koi varieties, goldfish pond profiles, pond plants, pond-specific diseases (KHV/SVC) with jurisdiction/source and safety guard.

### 9.5 Aquascaping Planner — explicitly excluded

By explicit user instruction, **do not implement an Aquascaping Planner or any planner sub-feature**. Excluded: 2D layout/canvas, substrate or hardscape calculations, plant placement/layout planning, carpet coverage calculator, aquascaping fertilizer/CO₂ planner, algae-risk planner, and planner-specific plant schema/routes/UI/tests/analytics. Do not create a placeholder, PRD, architecture proposal, or deferred backlog for this feature in this task.

Unrelated audit remediation for existing plant records, plant detail pages, plant search/filtering, and editorial/SEO content remains in scope. Plant data fields may be corrected or added only when required by those existing in-scope functions—not to enable the excluded Planner.

### 9.6 Other audience-specific features
- Goldfish/coldwater varieties; “no heater” filter only when species/room conditions support it.
- Betta setup checker (volume, heater, flow, fin type); avoid universal one-size minimum without evidence.
- African cichlid lake/group (Malawi/Tanganyika/Victoria, mbuna/peacock), sex ratio/stocking and Rift Lake mineral mix calculator only with vetted chemistry.
- Brackish salinity converter and acclimation schedule for species/age only with sources; puffer snail feeding guidance.
- Biotope Builder by geographic region using native-range data, not simply matching a region text field.

## 10. P2/P3 — Remaining user data and community capabilities (excluding My Tank)

**My Tank is explicitly out of scope.** Do not build tank profiles, personal tank dashboards, cloud tank history, tank-specific maintenance reminders, My Tank account flows, or My Tank data models/routes/tests/analytics in this task. Do not deliver a My Tank architecture proposal as a substitute.

Audit any existing Save/account/community functionality only where it is already part of the site or required by another in-scope feature. Preserve safe local-only Save behavior if present and clearly disclose storage.
- PWA manifest/installability/offline tools may be implemented without accounts if the current stack supports it; offline caching must not cache private data or stale safety warnings.
- Public UGC, comments and submissions remain subject to moderation, spam/abuse process, image rights, privacy and deletion requirements described elsewhere in this task. Do not add a new account-dependent community platform without approval.

## 11. Shared data model proposals — audit pp. 22–25

Inspect current schemas and extend rather than duplicate. Proposed fields are requirements only where useful and validated:

### Common entity fields
- `editorialStatus`, `reviewedBy`, `reviewedAt`, `sources[]`, localized `commonNames[]` (`lang`, `name`, `isPrimary`), `completenessScore`, `externalIds` (GBIF/FishBase/WoRMS as appropriate), `variety`.

### Fish
- adult size min/max + basis (SL/TL), adult size confidence/source, minimum tank length/footprint, KH/TDS/salinity ranges, bioload factor, activity, mouth gape ratio, growth rate, lifespan, min group size, fin nipper, long-finned, plant eater, invert safe, reef safe (`yes/caution/no`), jumper, venomous, breeding type, conservation/CITES, price tier only if sourced.

### Corals
- PAR, Alk/Ca/Mg, NO3/PO4 ranges, growth rate, sweeper distance, toxic flag, frag method, color morphs, feeding.

### Plants
- temperature/pH/GH/PAR ranges, max height, emersed/dry-start ability, propagation, invasive restrictions.

### Invertebrates
- shrimp/hybrid group, GH/KH/TDS, copper sensitivity, freshwater breeding, land requirement, grade.

### Problems
- normalized category, systems affected, urgency, treatment safety (invert/coral/copper), symptoms/causes/checks/what-not-to-do/monitoring/escalation and evidence confidence.

### New documents (only if feature is approved and used)
- `compatibilityPair` (a,b, verdict, reasons, conditions, curated, sources)
- `hostPair` (anemone, clownfish, frequency, sources)
- `legalRule` (taxon, country/region, status, source, updatedAt)
- `product` (brand/model/category/specs/prices/region-specific affiliate links/images)
- `fertilizerProduct`, `saltMix`, `reefSupplement` with verified composition/copper
- `symptom`, `problemSymptom` (symptom, problem, weight, system, source/review)
- `koiVariety`, `bettaVariety`
- `redirect` (from,to,statusCode)
- `toolPreset` (tool, inputs, slug)

Schema migrations must be staged, backward compatible during deployment, idempotent, backed up and tested against real documents. Never add all proposed fields blindly if no current feature consumes them.

## 12. Performance, CWV and infrastructure (audit pp. 20–21)

- Measure current production and preview using Lighthouse/PSI and field data where available; audit itself did not measure CWV.
- Fix header/loading layout shift; keep reserved dimensions; use `next/font` and avoid late font swaps.
- Listing pages: server pagination/virtualization; avoid 218 full cards in one DOM.
- Compatibility/Finder: serve compact cached index (id, name, slug and only required calculation fields); fetch full record on demand. Use Sanity CDN for public read, `useCdn: true` where appropriate; cache by tag/route and verify invalidation.
- GROQ projections should request only fields needed; avoid broad `*` payloads.
- Images: optimize hero sizes, `sizes`, `priority` only for true LCP; lazy-load below fold; avoid scaling small source images to 1200×630. Preserve existing CDN fixes and image-quality behavior.
- Analyze bundle; split heavy calculators/chart/canvas/visualization components with dynamic import where beneficial; avoid hydration-heavy state on static pages.
- Third-party scripts load only after appropriate consent and preferably `lazyOnload`; do not block LCP.
- Set performance budgets based on measured baseline and enforce route groups in CI where feasible.
- Recheck desktop/mobile, slow network and low-end mobile; do not accept only desktop Lighthouse.

## 13. Security, privacy, accessibility and PWA (audit pp. 20–21)

### Security
- All newsletter/comment/API input validated server-side (Zod or current validation library), sanitized, rate-limited; spam protection and moderation.
- Sanity write token server-only; never `NEXT_PUBLIC_`; check git history and bundle for secrets. No credentials in reports.
- Review security headers: CSP, HSTS, `X-Content-Type-Options: nosniff`, Referrer-Policy, Permissions-Policy; tune CSP to current integrations and test without breaking app.
- Keep Next.js/dependencies on supported patched versions; review advisories and upgrade safely with regression tests.
- Webhook signatures, secret comparison timing-safe if applicable, body size limits, replay/rate controls, path/URL allowlist.
- Consent: analytics/ads blocked until consent where required; no readings, free text, budgets, tank data or sensitive form values sent to analytics.

### Accessibility
- All icon/emoji placeholders hidden from AT when decorative; text labels for water/system icons.
- Share, compare, save, filter, menu and calculator buttons have accessible names and state.
- Database dropdown keyboard-operable; native inputs/fieldset/legend; focus visible; skip link retained.
- Check contrast of difficulty badges/buttons; no color-only status; result changes announced politely.
- Test keyboard-only, screen reader spot checks, zoom 200%, reduced motion, mobile touch targets and WCAG 2.2 AA where practical.

### PWA
- Add/verify manifest, icons, theme color, installability if useful.
- Offline cache only stable educational/tools shell; no private/user data; versioned cache and purge strategy.
- Offline calculators must show stale-data/online-source limitations; emergency guidance must not be hidden behind network or stale cache.
- Do not implement tank-specific push reminders in this task because My Tank is explicitly excluded. Any already-existing generic notification behavior must be audited for consent and security, without expanding it into My Tank.

## 14. Analytics, monitoring, backlinks and growth measurement

- Verify Search Console and Bing Webmaster ownership, sitemap submission and index coverage. Do not claim index improvement without GSC evidence.
- Track Web Vitals using current provider/`useReportWebVitals` or existing analytics; consent-aware and aggregate.
- Track tool events (view, calculate, result, copy/share, error), search no-result aggregate, finder completion, compatibility outcome, newsletter confirmed and internal link clicks. Reuse existing event schema where present; do not double fire.
- Never send user-entered water readings, free text, budgets, species lists linked to identity, email or exact tank profile to analytics.
- Monitor 404/redirects, canonical mismatches, sitemap errors, build failures and Sanity webhook failures.
- Optional growth: embeddable calculator/widget with attribution link; shareable result OG image; open subset of data as CSV with license/source and attribution. Rate-limit and protect private/paid content.
- Report baseline vs after; no guaranteed traffic uplift claims.

## 15. QA matrix and mandatory release gates

### Mandatory test-first and localhost:3001 execution contract (user requirement)

This is a hard completion gate, not an optional QA suggestion. OpenCode must not stop at code changes, a plan, a passing subset, or a successful build.

1. Before implementing each feature/fix/phase, write explicit test cases covering expected behavior, invalid inputs, edge cases, accessibility/keyboard behavior where relevant, regression cases, and data-missing/safety cases. Add them to the repository test suite (unit, integration, component or E2E as appropriate); document test IDs and requirements in `report/master-audit-remediation/QA_MATRIX.md`.
2. After each phase or meaningful implementation batch, run that phase's targeted tests **and the complete existing test suite**. If anything fails, diagnose and fix the implementation or test environment; then rerun the targeted tests and full suite. Do not delete, skip, weaken, quarantine or relabel a failing test to make the suite green.
3. Run the application locally on **`http://localhost:3001`** (bind explicitly to port 3001; do not silently use 3000). Use the repository's actual package manager/scripts. Test the real running application in a browser/E2E environment at this exact origin: routes, interactions, navigation, forms, calculators, filters, pagination, error/empty/loading states, responsive layouts and console/network errors. If port 3001 is occupied, identify the process safely and resolve without killing unrelated user processes; use an approved alternative only after documenting why the exact port cannot be used.
4. At final completion, run the full test suite from a clean/reproducible state, plus typecheck, lint, production build, SEO/data checks and E2E/browser checks against the local server at port 3001. Capture exact commands, exit codes and summarized output. **Every required test must pass (0 failures, 0 skipped newly added or required tests, 0 unresolved baseline failures).** Existing baseline failures must also be fixed or proven to be environment-only and resolved; they are not a reason to stop while the suite is red.
5. If the full suite, localhost:3001 browser QA, or any audit acceptance criterion fails, OpenCode must continue debugging, implementing fixes and rerunning the complete suite until all are green. Stop only when the full audit scope is complete and all mandatory gates pass, or a genuine external dependency/approval prevents safe progress. If blocked, do not claim completion; provide exact blocker and evidence.

### Automated
- Unit tests for shared compatibility/recommendation/calculator engines, unit conversions, threshold edges, missing data and dangerous scenarios.
- Sanity schema validation, data-quality scanner, duplicate report, slug/redirect validation.
- Metadata/canonical tests for every route type; OG/Twitter consistency; structured data validation.
- Sitemap/robots test: approved-only, canonical host, no drafts/redirect URLs, correct lastModified.
- Server HTML tests: no Loading placeholder, key content present without JS.
- Route smoke for all current canonical routes and redirects.
- Typecheck, lint, **full test suite with zero failures**, production build, dependency/security audit.
- Feature test cases authored before/alongside implementation; every phase has targeted tests plus full-suite regression run.
- Application running and browser/E2E-tested at exactly `http://localhost:3001`; capture route/interaction evidence and console/network errors.
- Visual regression or screenshot QA for desktop and mobile if current tooling exists; add Playwright only if compatible and justified, not as a needless dependency.

### Manual/browser QA
- Home, all nav dropdowns, search, database listings and filters, pagination, compare, detail pages, articles, tools, SOS, compatibility, water interpreter, budget planner, finder, setup planner, newsletter/comments/inspiration, 404 and redirect flows.
- Screen sizes 320, 360, 390, 768, 1024, 1440; no horizontal overflow or clipped controls.
- Keyboard and screen reader spot-check; error/loading/empty states; JS disabled or throttled for crawl-critical content.
- Test production-mode local server and Vercel Preview; preview must be accessible by authorized QA method. SSO redirect alone is not successful Preview QA.
- Test price/source freshness, formulas, and safety wording on current utility suite.

### Release gates (all mandatory)
1. No unresolved P0/P1 audit finding without written approved exception.
2. No newly introduced full-suite test failures; all pre-existing failures proven against baseline and tracked, or fixed.
3. Typecheck, lint, build, SEO/data checks pass.
4. No secrets or security vulnerabilities requiring immediate action.
5. No unreviewed destructive Sanity migration; data backup/export and reference integrity confirmed.
6. Canonical/redirect/sitemap/metadata validated on Preview.
7. Browser QA completed on actual Vercel Preview, not local-only.
8. Mobile overflow/accessibility/performance checks meet documented thresholds.
9. Production smoke checklist and rollback commit/deployment identified.
10. No required paid service/credential/approval left implicit.

If all gates pass, deploy production using the established release process, verify canonical live URL, core routes, sitemap, metadata, Sanity content, utility calculations and 404/redirect behavior. If any gate fails, do not deploy; leave production unchanged and report exact evidence.

## 16. Execution sequence and expected deliverables

Use this order, but run independent work in parallel only when it does not conflict with shared schemas/routes:

- **Stage A — Baseline & P0 foundation:** audit ledger, canonical/metadata, crawlable rendering, sitemap/robots/schema, no loading placeholders.
- **Stage B — Data integrity:** duplicate dry-run/merge plan, schema validation, scanner, enum/slug normalization, recommendation correctness.
- **Stage C — UI/UX and current feature quality:** shared components, navigation, listings, pagination, entity pages, article UX, global search, Finder, compatibility, stocking, current tool suite, forms.
- **Stage D — Product/data expansion:** data-backed landing pages; reef/shrimp/predator/pond and other in-scope tools in readiness order. Do not include Aquascaping Planner or My Tank.
- **Stage E — Performance/security/accessibility/analytics:** measured fixes and regression budgets.
- **Stage F — Full regression and release:** complete QA matrix, Preview, release gates, production deploy only if green.

Deliver in repo:
- `report/master-audit-remediation/BASELINE.md`
- `report/master-audit-remediation/AUDIT_FINDING_LEDGER.md` (every finding and status)
- `report/master-audit-remediation/DATA_QUALITY_REPORT.md`
- `report/master-audit-remediation/SCHEMA_MIGRATION_REPORT.md`
- `report/master-audit-remediation/UI_UX_QA.md`
- `report/master-audit-remediation/FEATURES_AND_TOOL_AUDIT.md`
- `report/master-audit-remediation/SEO_CRAWL_REPORT.md`
- `report/master-audit-remediation/PERFORMANCE_SECURITY_ACCESSIBILITY.md`
- `report/master-audit-remediation/QA_MATRIX.md`
- `report/master-audit-remediation/RELEASE_REPORT.md`
- evidence directory: test/build logs, before/after screenshots, redirect/canonical crawl, data migration dry-run and verification, Preview URL/deployment id, production smoke results if deployed.

Final OpenCode response must include:
- exact branch/commit(s), files changed and current production commit/deployment;
- every audit finding marked fixed/already fixed/not reproducible/blocked/deferred with evidence;
- list of new/improved features and route changes;
- Sanity migrations performed, counts before/after, backups and redirect verification;
- test/build/lint/typecheck/security/SEO results, baseline comparison for failures;
- Lighthouse/PSI/CWV metrics before/after with date/device; do not invent field data;
- Preview QA evidence and access method;
- production URL/deployment and smoke test only if actually deployed;
- unresolved items with why, risk, owner/action and whether they block release.

## 17. Definition of Done

This task is not complete because code compiles or a subset of the report is fixed. It is complete only when:

- The audit ledger accounts for every finding and recommendation in the 27-page report, including all 22 UI/UX items, all metadata/rendering issues, all duplicate/data-quality cases, recommendation logic, existing feature improvements and new feature proposals.
- All verified P0/P1 issues are fixed; P2/P3 features are implemented according to data readiness or explicitly blocked with a complete reason and safe fallback.
- No duplicate canonical routes/tools, broken links, thin mass-generated pages or unsafe data claims are introduced.
- Tests, Preview, performance, accessibility, security and production gates are evidenced.
- Production deployment is performed only after gates pass; otherwise production remains untouched and the report clearly says release is blocked.

**Important:** the audit’s estimated ~110 developer-days / ~6 months is an effort estimate, not permission to compress safety/QA or pretend every large feature can be completed in one pass. OpenCode should work autonomously through all feasible stages, checkpoint progress, and continue until the full in-scope audit and feature backlog is done or a genuine external dependency/approval blocks it. Do not stop after Stage A or after a phase with failing tests. Aquascaping Planner and My Tank are explicitly excluded.

**User’s hard stop condition:** OpenCode may declare DONE only after (a) every audit finding is resolved or transparently classified as non-reproducible/externally blocked with evidence, (b) all remaining in-scope features are implemented to acceptance criteria, (c) test cases have been written for each implemented feature and phase, (d) the complete test suite is green with zero failures, (e) local browser/E2E QA passes at `http://localhost:3001`, and (f) typecheck, lint, build, SEO/data/security checks and release gates pass. If any of these fail, continue the fix → targeted tests → full suite → localhost:3001 verification loop. Do not stop merely because a report was written or a stage was marked complete.
