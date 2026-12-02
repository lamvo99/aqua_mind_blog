# AquaMind — OpenCode One-Pass Complete Audit Remediation & Release Task

**Date:** 2026-11-30  
**Priority:** P0 / release-blocking  
**Execution mode:** One continuous master task. Do not split into waves, phases, separate follow-up tasks, or stop after a subset is green. Internal sequencing is allowed only to manage dependencies; execute the entire scope before handoff.  
**Goal:** Resolve every actionable finding in the current audit package, including code, UI/UX, SEO, data quality, duplicate records, taxonomy, existing tools, new vertical capabilities where safely supportable, accessibility, performance, documentation consistency, and release verification.

## 1. Source of truth and current baseline

Read and reconcile the following current reports before changing anything:

- `AUDIT_FINDING_LEDGER(1).md`
- `BASELINE(2).md`
- `DATA_QUALITY_REPORT(1).md`
- `FEATURES_AND_TOOL_AUDIT(1).md`
- `PERFORMANCE_SECURITY_ACCESSIBILITY(1).md`
- `QA_MATRIX(1).md`
- `RELEASE_REPORT(1).md`
- `SCHEMA_MIGRATION_REPORT(1).md`
- `SEO_CRAWL_REPORT(1).md`
- `UI_UX_QA(1).md`

Also inspect the repository's referenced evidence, scripts, previous audit task, current branch/worktree state, Sanity schemas, current production dataset, redirects, and all existing tests. The reports are a handoff snapshot; verify current reality before applying a change. Do not blindly trust stale status text.

Reported release candidate baseline:

- Worktree: `tmp/master-audit-2026-11-29`
- Branch: `feat/master-audit-remediation-2026-11-29`
- Base: `8a33201` (`origin/main`)
- Candidate head: `89a0ac4` (`fix(ui): stack newsletter form on narrow screens`)
- Preview deployment: `8148071356`
- Preview: `https://aqua-mind-blog-dci7mh9sm-xing-zhuang-s-projects.vercel.app`
- Production was reported to remain on `8a33201` / deployment `8140717742`.

Confirm the actual repository and deployment state. Do not overwrite or destroy unrelated worktrees, user changes, branches, untracked files, or evidence. Never use destructive `git reset --hard`, `git clean`, force-push, or checkout-over-existing-work as a shortcut. Create/continue a dedicated isolated worktree and branch if needed.

## 2. Hard scope constraints

1. **Do not split this task into separate waves/releases/tasks.** Complete all in-scope work in one continuous execution and provide one consolidated handoff.
2. **Aquascaping Planner and My Tank are explicitly excluded.** Do not implement, scaffold, add routes, schemas, data models, tests, analytics, roadmap commitments, navigation entries, or product expansion for either.
3. Do not invent aquarium science, biological thresholds, safety claims, legal requirements, product compositions, PAR/host-pair data, growth rates, mouth-gape ratios, or calculation coefficients. Use verifiable authoritative sources and record source/date/uncertainty for domain rules.
4. Do not silently make irreversible live-data changes. Before any Sanity production write: verify credentials/target dataset, export a complete fresh dataset archive outside Git, generate a machine-readable before/after and rollback manifest, validate transaction size/references, and ensure the operation is recoverable. This task authorizes remediation of the audited production records, but does **not** authorize guessing editorial/scientific content. Where evidence cannot resolve a decision, preserve the record and report the exact unresolved decision; continue the rest of the task.
5. Never print, expose, commit, or include in reports any secrets, API tokens, Sanity tokens, or Vercel protection-bypass values. Use the existing ignored `.env.local`/environment setup and verify secret files remain ignored.
6. No production deployment unless all release gates in §11 pass. If a genuine external credential/provider/device dependency prevents a gate, finish every other item, leave production unchanged, and report the exact blocker and command/evidence needed. Do not claim complete release when a gate is blocked.

## 3. Complete audit finding closure

Use `AUDIT_FINDING_LEDGER(1).md` as the finding inventory. Re-verify and close every actionable item across:

- Technical SEO, canonical/metadata/rendering, crawlability, sitemap/robots, pagination, image metadata, and redirect handling.
- All 22 UI/UX findings plus any additional defects discovered during hands-on testing.
- Data quality, duplicates, content encoding, scientific names, prose, taxonomy, slug normalization, enum normalization, and content validation.
- Existing features/tools, compatibility logic, stocking calculation, water interpretation, recommendation logic, diagnostic routes, newsletter, comment handling, local-save disclosure, and related-entity filtering.
- Performance, security, privacy, accessibility, mobile/responsive behavior, and release automation.
- All report contradictions, stale checklists, and inaccurate “blocked/deferred/not verified” statements that are now disproven.

For every ledger item, update its status to `fixed`, `verified already fixed`, `not reproducible with evidence`, or `blocked by a clearly identified external dependency / evidence gap`. Do not leave an item marked deferred merely because it was not attempted. If it cannot be safely completed, explain what was attempted, what evidence is missing, and why it cannot be resolved without fabrication.

## 4. Live Sanity data remediation — execute fully and safely

### 4.1 Fresh inventory and backup

- Confirm dataset/project identity from environment without printing secrets.
- Freeze or coordinate editorial writes for affected records/collections during mutation.
- Export the complete production dataset to a timestamped archive outside the repository/Git.
- Verify archive exists, size is plausible, and can be listed/read; record checksum and location in a private/local report (do not publish sensitive archive path if it exposes credentials).
- Re-run `scripts/audit/content-quality.mjs`, `scripts/audit/inspect-data.mjs`, and `scripts/audit/duplicate-plan.mjs` against the live snapshot. Preserve evidence before changes.

### 4.2 Confirmed blockers

- Fix English excerpt encoding/content for `limnobium-laevigatum` (Frogbit) and `salvinia-cucullata` (Salvinia), replacing the accidental CJK text with accurate, natural English. Verify the full excerpt, not only the corrupted word.
- Repair the malformed post slug currently reported as `Slug neocaridina-shrimp-reproduction-cycle`. Choose a valid canonical slug based on the article identity and existing URL conventions.
- Add a permanent 301 from the exact old URL to the new canonical URL. Check existing redirect rules for collisions/loops.
- Re-run scanner and crawl old/new paths; verify the old URL redirects once and the new URL returns 200 with correct canonical, metadata, sitemap inclusion and internal links.

### 4.3 Duplicate merge plan and execution

- Recompute the complete duplicate plan from current production data; do not rely on the report's row count alone. The report says 11 duplicate pairs, while the planner produced 12 merge candidates because one Neocaridina group contains multiple records. Resolve this discrepancy from actual IDs and evidence.
- For every confirmed true duplicate, choose a canonical keep record based on content completeness, stable references, URL history, editorial value, and existing links—not only display-name preference.
- Before deleting any duplicate, replace all references to the drop ID with the keep ID in a validated transaction; preserve relevant common names/aliases on the canonical record; check references in all schemas/collections and GROQ queries.
- Delete only records confirmed to be duplicates. Add permanent 301 redirects from dropped slugs to canonical slugs; ensure no chains/loops.
- **Keep `neocaridina-blue-diamond` and `neocaridina-golden-back-yellow` as distinct color/trade varieties. Do not merge them.** Also verify that Red Cherry Shrimp/Cherry Shrimp naming does not collapse distinct trade forms.
- Produce an exact ID-level merge manifest with keep/drop IDs, references rewritten, aliases retained, redirects, and rollback instructions.

### 4.4 Taxonomy/category corrections

- Correct the 7 records reported as wrongly categorized `Algae` (4 coral-health conditions and 3 pests), including the report's Aiptasia, Brown Jelly, Bleaching, RTN/STN, Hydra and Planaria examples.
- Inspect `lib/problem-taxonomy.ts`, schemas, category enum constraints and current UI filters before writing.
- Assign scientifically appropriate categories only when the record identity and taxonomy are supported by existing verified sources or authoritative references. Preserve distinctions between disease/condition, coral stress, pest, algae, and other problem types.
- Update schema/type/display/filter mappings and migration tests if the category model itself is inadequate. Avoid breaking legacy values; provide migration/normalization compatibility.

### 4.5 Remaining data-quality review findings

Resolve the audit's review warnings in the same task:

- Scientific-name spelling/capitalization and genus/species syntax (32 reported cases).
- Redundant slug prefixes (31 reported cases), malformed CO₂ slug (`co-cylinder`), and other invalid slugs.
- Prose issues: `lips.Active`, “a orange body”, “The 3 Critical Water Parameter”, and all remaining detected article/spacing/encoding issues.
- Vietnamese trade names in English editorial fields: move to the correct `localNames`/`commonNames` fields only when appropriate; retain useful reader-facing context without polluting English prose.
- Biological contradictions (e.g. Betta temperament, Blue Devil cycling, Oscar/Koi beginner labels): research and verify each claim; revise inaccurate copy and related difficulty/compatibility fields only with evidence. Do not apply blanket changes to species.
- Normalize water type, difficulty, aquarium style, placement and problem taxonomy stored enum values where safe; preserve backward compatibility and aliases. Update duplicate-prevention validation and publish/content-quality checks.
- Review all remaining scanner warnings; resolve every definite defect and document any genuinely editorial/uncertain item with a record-specific reason.

### 4.6 Sanity mutation safeguards

- Use deterministic, idempotent scripts/transactions with dry-run support and explicit target IDs.
- Avoid partial writes. Validate all referenced IDs exist before commit and verify post-write reference integrity.
- Do not delete documents until references and redirect manifest are validated.
- Save before/after JSON snapshots and rollback scripts/manifests outside Git.
- After write, re-fetch affected documents and verify fields/IDs exactly; run scanner, duplicate planner, sitemap, route crawl and redirects again.

## 5. Existing feature and tool remediation

Audit and complete all findings in `FEATURES_AND_TOOL_AUDIT(1).md` and ledger FEAT items:

- Compatibility checker: verify water system, temperature, pH, GH, volume, footprint, temperament, schooling, curated conflicts, predator/prey behavior and URL state. Add missing mouth-gape, fin-nipping, habitat-zone, and shrimp-safety logic only if required data exists and can be verified. Clearly distinguish unknown data from safe compatibility.
- Stocking calculator: replace the legacy 1-inch-per-gallon rule with a defensible model using supported species/bioload, adult size, activity, filtration/oxygenation and tank footprint data. If a scientifically reliable model cannot be calibrated from available data, redesign the tool to avoid false precision, label assumptions/limitations, and provide conservative guidance rather than retaining a misleading universal rule. Test edge cases and explain the model to users.
- Water interpreter: verify freshwater, reef, shrimp and pond profiles; use validated system-specific ranges and warn when a parameter is not appropriate for the selected system. Do not reuse freshwater thresholds for marine/reef or shrimp contexts.
- Recommendation logic: remove broad unrelated recommendations; filter related entities/tools by water system, organism and context. Audit relevance and test ranking/empty states.
- Diagnostic routes: consolidate user-facing diagnosis entry points where appropriate; retain legacy routes/backlinks with permanent redirects or compatible aliases. No broken links.
- Newsletter: ensure one visible form per page, functional pending/confirm/double-opt-in flow, correct success/error/loading states, keyboard focus, accessible labels and mobile layout. Implement segments only if the provider supports them and credentials/configuration exist; otherwise disclose the actual limitation and do not fake subscription success. Configure a real lead magnet only if a valid asset is present.
- Comments: maintain server-side validation, sanitization, honeypot/moderation and rate limiting. Test abuse cases. Add schema validation/Turnstile only if the provider can be configured safely; do not leave a fake or broken CAPTCHA.
- Local save: explicitly disclose that saved state is local-only and device/browser-specific; make clear it is not an account/cloud sync.
- Related entity blocks: constrain by organism/system and ensure no misleading cross-system recommendations.
- Resolve remaining UX-10/UX-13/UX-14/UX-15/FEAT-10 partials from the ledger with evidence.

## 6. Product expansion findings — complete what can be supported

Review and implement the actionable tool-suite proposals in the features report, within the no-fabrication constraint:

- Reef: complete/verify dosing, ICP import, placement, reef-safe guidance, SG↔ppt conversion and dip timer where requirements and source data are available. Validate formulas and units.
- Shrimp: remineralizer, hybrid compatibility checker, grades, copper safety and population simulation only with verified shrimp group/hybrid group/GH/KH/TDS/copper and product composition data. Do not infer product dosage from generic labels.
- Predator/monster: growth and mouth-gape tools only with sourced growth/mouth-gape data; legal/CITES guidance must have jurisdiction and dated authoritative sources, and must clearly disclaim that users verify local law.
- Koi/pond: implement pond/koi tools only where verified species/variety/disease data and validated formula inputs exist.
- Review PWA/offline behavior and stale-data warnings; improve offline state/last-updated disclosure if needed.
- Analytics/consent: do not introduce a vendor or change consent semantics without configured provider and a privacy-reviewed implementation. If no provider exists, ensure current privacy behavior is correct and document integration limitation.

For every new or improved tool: define data contract, source provenance, units, range validation, missing-data behavior, accessible input/output, responsive layout, URL state where appropriate, privacy implications, and unit/integration/browser tests. No fake data or placeholder features presented as production-ready.

## 7. Technical SEO, content architecture and rendering

Re-verify and close all SEO ledger items, including:

- Canonical www host and consistent `og:url`/Twitter metadata across home, posts, database collections, detail pages, tools and filtered/paginated URLs.
- Metadata rendered in `<head>` for supported crawlers; no title/description streamed after closing head.
- Correct unique titles/descriptions, OG/Twitter image fallback, no duplicate brand, no duplicate sitewide keywords.
- Server-rendered meaningful content/H1 for wiki, finder, compatibility checker, water interpreter and posts; no empty client-only shell or misleading “Loading…” fallback.
- Crawlable pagination links plus progressive enhancement; canonical/noindex policy for filtered/sorted states.
- Sitemap and robots contain only canonical published indexable URLs; exclude redirects, drafts and non-www URLs; verify sitemap count and uniqueness.
- All redirects are permanent where appropriate, single-hop, no loops/chains, and target canonical 200 pages.
- Add contextual internal links only if safe and editorially meaningful; do not inject unreviewed links into every article.
- Do not mass-generate thin programmatic landing pages. If building any new indexable pages, require unique useful content and verified data.
- Assess whether sitemap splitting/image sitemap is actually needed; do not add unnecessary complexity if current sitemap is valid.

## 8. UI/UX, responsive and accessibility remediation

Re-run all 22 UX ledger items on actual pages and fix any regressions. Include:

- Clear, reader-facing copy; no internal draft/stored-record wording or unapproved difficulty context.
- Correct entity icons, humanized enums, ranked difficulty filters, nonblank titles, author/byline correctness, useful database navigation and relevant search/discovery hierarchy.
- One newsletter form per page, consistent H1 hierarchy, meaningful breadcrumbs, accessible share controls, correct logo/headings, no raw enum leakage.
- Responsive layout at widths 320, 360, 390, 768, 1024, 1280 and 1440; no horizontal overflow, clipped controls, tiny text or unusable form fields.
- Keyboard-only navigation through header/menu, search, filters, forms, modal dialogs, pagination and tools; visible focus, logical tab order, Escape/close behavior, focus restoration.
- Screen-reader spot checks on core routes and dynamic tool/form states; fix accessible names, roles, labels, error announcements and status messages.
- 200% zoom, reduced motion, light/dark mode contrast, amber badges/chips/tabs, and touch target dimensions at narrow widths.
- Test actual mobile device if available; otherwise document emulation vs real-device limits and do not claim real-device verification.
- Capture before/after screenshots for core desktop/mobile routes and review them for visual defects, not merely save screenshots.

## 9. Performance, security and privacy

- Verify Lighthouse and real-world performance where available; collect PSI/CrUX if the site has eligible field data. Do not fabricate field metrics when unavailable.
- Check image dimensions/formats/lazy loading, font loading/CLS, JS hydration and route-level payloads. Avoid regressions on home/posts/wiki/finder/compatibility and all new tools.
- Review security headers, comment endpoint validation/rate limiting, redirects, URL/query parsing, API error handling, dependency advisories, exposed secrets, environment variable handling and ignored local files.
- Do not enable a strict CSP that breaks required scripts; implement/test a practical policy only if feasible and validated.
- Respect privacy and local-first semantics; no analytics/cookie-consent changes without explicit product/privacy rationale and provider configuration.
- Run secret scan against current diff and Git history where applicable; if a secret is found, do not print it. Document rotation/revocation requirements.

## 10. Reports, evidence and audit consistency

Update the existing report files in the repository; do not create parallel stale copies unless needed for immutable historical evidence:

- `AUDIT_FINDING_LEDGER.md`
- `DATA_QUALITY_REPORT.md`
- `FEATURES_AND_TOOL_AUDIT.md`
- `PERFORMANCE_SECURITY_ACCESSIBILITY.md`
- `QA_MATRIX.md`
- `RELEASE_REPORT.md`
- `SCHEMA_MIGRATION_REPORT.md`
- `SEO_CRAWL_REPORT.md`
- `UI_UX_QA.md`

Correct known contradictions from the current handoff:

- QA matrix must not say Preview is blocked if deployment `8148071356` is verified accessible and route checks passed.
- SEO crawl report must not say Preview was unverified/SSO-blocked if current Preview crawl evidence is successful.
- UI/UX checklist must not leave Preview access/mobile overflow pending when evidence confirms those checks passed.
- Reconcile 599 vs 607 sitemap counts by stating exact environment/build/data snapshot and explaining the difference; verify current output.
- Reconcile “11 duplicate pairs” vs “12 merge candidates” by reporting unique groups/pairs and exact IDs from the refreshed planner.
- Replace all old “blocked/deferred” statuses when completed; preserve genuine unresolved external blockers with evidence.

Create/update one final `MASTER_REMEDIATION_FINAL_REPORT.md` in the existing report directory. Include: scope, findings closed/open, code commits, data mutation summary (IDs/fields but no secrets), backup checksum/location, redirects, schema changes, tool model/source references, tests, route results, accessibility/performance evidence, screenshots, deployment state, rollback instructions and any exact residual blocker.

## 11. End-to-end verification and release gate

Run the full verification after all code and data changes, not just targeted tests:

1. Full test suite (use stable worker count if environment worker startup is constrained; record exact command and result).
2. TypeScript typecheck.
3. ESLint.
4. Production build.
5. Content-quality scanner: zero hard blockers; review warnings either resolved or individually justified.
6. Duplicate planner: zero unreviewed true duplicates; retained varieties explicitly verified.
7. Schema migration validation and backwards-compatibility tests.
8. Local smoke across all routes, status codes, metadata, canonical, headers, redirects, 404, robots and sitemap.
9. Preview deployment access without SSO, route smoke, browser QA and console/network errors.
10. Crawl all canonical sitemap URLs or a defensible complete crawl; verify internal broken links, redirect chains, noindex/canonical consistency and sitemap membership.
11. Browser UI/UX QA on core routes and all tools at specified widths; keyboard, screen-reader, zoom, reduced motion and dark mode checks.
12. Lighthouse on home, posts, wiki, Finder, compatibility, water interpreter and key new tools. Target 90+ all categories; aim for 100 where practical, but do not manipulate content to game scores.
13. Check Preview and production environment/config parity without exposing secrets.
14. Run post-migration data integrity checks and verify redirects/canonical/sitemap after live Sanity changes.
15. If all gates pass and the existing release policy permits, deploy production using the established safe Vercel workflow, then verify production smoke, critical routes, redirects, canonical host, sitemap, headers and no console errors. If any mandatory gate is genuinely blocked, do not deploy; finish all other work and report exact blocker.

Do not stop after a green test suite. Fix failures, rerun affected tests, then rerun the full suite and all release gates until green or a real external blocker is documented.

## 12. Completion criteria

This task is complete only when:

- Every actionable audit finding is closed or evidence-backed as genuinely not reproducible / externally blocked.
- All confirmed live data blockers, duplicate merges, taxonomy corrections and safe editorial fixes are executed and verified with backup/rollback evidence; no unapproved scientific guess is made.
- All existing tools are accurate, safe, accessible and tested; all supported product-expansion findings are implemented without fabricated data.
- No Aquascaping Planner or My Tank scope is introduced.
- Reports are internally consistent and accurately describe current Preview/production state.
- Full automated and manual QA is completed; production is deployed and verified if every release gate passes, otherwise production remains unchanged with exact blocker.
- One consolidated final report and commit/branch/deployment summary are delivered. Do not hand back a list of future phases or ask the user to run the remaining work themselves.

## 13. OpenCode execution instruction

Proceed autonomously through the entire task in this single run. Make sound engineering decisions, inspect and verify before modifying, preserve user work, back up live data, execute safe approved remediation, and keep working through failures. Do not ask for approval between ordinary implementation steps or divide the task into staged releases. Ask/stop only if a genuinely irreversible decision cannot be determined from evidence, a required credential/provider is unavailable, or a mandatory safety/release gate cannot be met. In such a case, finish everything else and report the exact unresolved item with evidence and the smallest decision needed.
