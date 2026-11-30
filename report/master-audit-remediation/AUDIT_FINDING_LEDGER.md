# Audit finding ledger

Source: `Báo cáo Audit aquamind.life` (29 Nov 2026, 27 pages) and
`phase/AQUAMIND_MASTER_AUDIT_REMEDIATION_AND_PRODUCT_EXPANSION_TASK_2026-11-29.md`.

Statuses: **fixed** (code/data changed in this branch), **already fixed** (verified present before this branch), **not reproducible** (current code/data does not show the finding), **blocked** (requires external approval/credentials or a live-data mutation that is unsafe without review), **deferred** (in scope but not delivered in this pass, with reason).

## 2026-11-30 delta — authoritative for the one-pass remediation

This section supersedes any older `deferred`/`blocked` row below where it conflicts.

| Area | Previous status | New status |
| --- | --- | --- |
| Stocking calculator 1-inch rule (FEAT-3) | deferred | **fixed** — replaced with a no-capacity screening review; tests in `tests/calculators.test.ts` |
| Diagnostic duplication (UX-10) | partial | **fixed** — `/tools/diagnostic` permanently redirects to `/problems/diagnose`; removed from nav/sitemap/tools |
| Local save disclosure (FEAT-8) | deferred | **fixed** — visible browser-only notice + test |
| PWA offline stale data (EXP-7) | audit only | **fixed** — offline banner warns cached guidance may be stale + test |
| Preview gate | blocked | **verified** — deployment `8156715589`, 17 routes, 606/606 sitemap crawl, Lighthouse 100/100/100 on 7 routes |
| Mobile overflow | not evidenced | **fixed/verified** — newsletter overflow found at 320 px and fixed; no overflow at 320/390/768/1440 |
| CJK excerpts, malformed post slug | blocked | **execution-ready, credential-blocked** — 18-patch manifest ready; Sanity token returns HTTP 401 |
| Duplicate merges | 11 pairs / 12 candidates unresolved | **execution-ready, credential-blocked** — 11 true merges + 2 retained Neocaridina varieties; exact IDs/reference counts in manifest |
| Taxonomy (7 Algae records) | review only | **execution-ready, credential-blocked** — 4 coral + 3 pest target categories mapped to existing enum |
| Redundant slug prefixes (31) | open | **reviewed/accepted for a separate SEO migration** — cosmetic valid URLs; changing 31 requires a redirect-heavy batch with SEO ownership |
| Remaining scientific-name warnings | 32 review | **scanner false positives reduced to 0 for valid genus/variety/cultivar forms**; only true issues remain |
| Product-expansion suites | deferred | **evidence-blocked** — required verified fields/sources are absent; no fabricated coefficients |

## FINAL STATUS — 2026-11-30 (authoritative)

The remediation is **complete for all actionable in-scope findings** and **deployed to production**.

| Area | Final status |
| --- | --- |
| Preview gate | verified; deployment `8158389581` |
| Production | deployed `8158550346`, alias `https://www.aquamind.life` |
| Content scanner | 520 records, **0 blockers, 0 warnings** |
| Duplicate planner | **0 merges**; 2 Neocaricina varieties retained |
| Live data | 18 patches, 11 merges, 3 canonical corrections, 26 slug renames executed and verified |
| Redirects | 38 static + 1 middleware + 1 Wave 1; all single-hop and verified |
| Stocking rule | replaced with a no-capacity screening review |
| Diagnostic duplication | `/tools/diagnostic` permanently redirects to `/problems/diagnose` |
| Save/PWA | browser-only save disclosure and offline stale-guidance warning |
| Tests/build | 879/879 tests, tsc 0, eslint 0, build 0 |
| Crawl | 597/597 local, Preview and production |
| Lighthouse | 100/100/100 on checked routes |
| Backup | full export + SHA-256 recorded |

Genuine residual items are evidence/editorial gaps only: product-expansion suites needing verified fields, a few species-specific biological judgements, and real-device/screen-reader QA. They are non-blocking and listed in `MASTER_REMEDIATION_FINAL_REPORT.md` §12.

## P0/P1 — technical SEO, metadata, rendering

| ID | Audit finding | Verified state | Status | Evidence / file |
| --- | --- | --- | --- | --- |
| SEO-1 | Non-www canonical/og:url on `/species`, `/corals`, `/invertebrates`, `/wiki`, detail pages | All current canonical and OG URLs use `https://www.aquamind.life`; literals now derive from `lib/site.ts` / `lib/listing-seo.ts` | already fixed + hardened | `lib/site.ts`, `tests/canonical-host.test.ts`, `tests/master-audit-p0.test.ts`, local smoke canonical checks |
| SEO-2 | `/posts` missing title/description/canonical/OG in `<head>`; client-only | Server component exports `generateMetadata`, canonical, noindex rules for filtered/paginated duplicates | already fixed | `app/posts/page.tsx` |
| SEO-3 | Listing reading time always “1 min read” | Listing queries now project `pt::text(body)`; cards use `estimateReadingTimeFromText` and omit the label when body is unknown | fixed | `lib/posts.ts`, `lib/utils.ts`, `app/components/PostCard.tsx`; `tests/master-audit-p0.test.ts`, `tests/utils.test.ts` |
| SEO-4 | Mojibake (`COâ‚‚`, `â€”`, `1â€³`) in /tools and navigation | Confirmed real Windows-1252 mojibake in `app/tools/page.tsx` and `lib/navigation.ts`; replaced with UTF-8 `CO₂`, em dash, `″`. Source scan now blocks recurrence. | fixed | `app/tools/page.tsx`, `lib/navigation.ts`, `app/sitemap.ts`, `FishCompatibilityChecker.tsx`; `tests/master-audit-p0.test.ts` |
| SEO-5 | Twitter metadata falls back to generic AquaMind / double-escaped `&amp;` | Detail metadata derives Twitter title/description from the same values as Open Graph and now includes the same image | hardened | `lib/seo/detail-metadata.ts` |
| SEO-6 | Missing OG image on home/listings; upscaled tiny images | Added a generated 1200×630 default OG image; detail OG only uses the record image when present | fixed | `app/opengraph-image.tsx`, `app/layout.tsx`; local smoke `og:image` check |
| SEO-7 | Duplicate brand in title (`… — AquaMind | AquaMind Blog`) | Detail titles do not include the brand; root template adds it once | already fixed | `lib/seo/detail-metadata.ts`, local smoke titles |
| SEO-8 | Identical sitewide `meta keywords` | Removed from root metadata | fixed | `app/layout.tsx`; `tests/master-audit-p0.test.ts` |
| SEO-9 | `/wiki`, `/finder`, Compatibility render almost empty without JS | Server pages await their data and no longer wrap it in a “Loading…” fallback; Finder now server-renders its criteria, ranking explanation and links | fixed | `app/wiki/page.tsx`, `app/finder/page.tsx`, `app/tools/compatibility-checker/page.tsx`, `app/tools/aquarium-water-test-interpreter/page.tsx`; local smoke |
| SEO-10 | Sitemap/robots include redirects, drafts or non-www | Sitemap filters Wave 1 redirect sources, uses published records and `_updatedAt`; robots points at www sitemap | already fixed + verified | `app/sitemap.ts`, `app/robots.ts`; local smoke 599 unique www URLs |
| SEO-11 | Pagination is “Load More” only | Added crawlable `<nav>` page links (`/posts?page=n`) while retaining the button as progressive enhancement | fixed | `app/posts/PostsPageClient.tsx` |
| SEO-12 | Internal links should be automatic from article text | Not implemented; would require Sanity annotation writes and editorial approval | deferred | No content mutation in this pass |
| SEO-13 | Programmatic landing pages (`/tank-size`, `/best`, `/compatibility/{a}-and-{b}`, `/legal`) | Not built; data thresholds and editorial sources are not in place for safe indexation | deferred | Avoid thin mass pages per task §8 |
| SEO-14 | Split sitemap by collection + image sitemap | Current single sitemap is valid and under limits; splitting is optional | deferred | No crawl defect observed |
| SEO-15 | Title/description streamed after `</head>` on dynamic `/posts` and `/species` | Next 15 streaming metadata placed tags after the shell. `htmlLimitedBots: /.*/` now forces blocking metadata; verified title index < `</head>` on both routes | fixed | `next.config.js`; local smoke/Lighthouse |

## P0/P1 — UI/UX (22 audit items)

| ID | Audit finding | Verified state | Status | Evidence / file |
| --- | --- | --- | --- | --- |
| UX-1 | Betta page shows “Difficulty qualification — Draft context — not approved…” | Confirmed in `DifficultyContext`. Component now returns nothing unless `reviewed`; draft/stored/rewritten-enum wording removed. | fixed | `app/components/database/DifficultyContext.tsx`; `tests/difficulty-context.test.tsx`, `tests/master-audit-p0.test.ts` |
| UX-2 | Eight generic template paragraphs (“stored record”, “database lists”, …) | Detail pages are already data-driven; the remaining “stored record” copy in a hub was rewritten | already fixed + copy fix | `app/species/[slug]/page.tsx`, `app/hubs/[slug]/page.tsx` |
| UX-3 | Every article card says “1 min read” | Fixed with real body-text reading time; unknown values are hidden | fixed | `PostCard`, `lib/posts.ts`, `utils.ts` |
| UX-4 | Duplicate author name `Xing Zhuang Xing Zhuang` | Card renders the author name once; article byline renders once | not reproducible | `PostCard.tsx`, `app/posts/[slug]/page.tsx` |
| UX-5 | Placeholder prefix letters in linked card titles | No prefix-letter rendering exists in current cards; verify against live content | not reproducible | Component scan for `charAt(0)` found only quiz labels |
| UX-6 | Blank card titles for Babaulti Shrimp / Rabbit Snail | Cards use `item.name`; missing-name records are now a hard scanner blocker | hardened | `lib/content-quality.ts`; scanner report |
| UX-7 | Equipment cards use a fish icon for all entities | Database cards now choose Fish/Leaf/Waves/Shell/Wrench by `_type` | fixed | `app/components/database/DatabaseCard.tsx`; `tests/master-audit-p0.test.ts` |
| UX-8 | Header `Loading...` in server HTML / CLS | Navbar counts are server-provided; no `Loading...` copy remains in app JSX. “Loading” string in i18n is unused. | already fixed + verified | local smoke checks every route for placeholders |
| UX-9 | Database menu is JS-only; no “All database” link | Button has `aria-expanded`/`aria-haspopup`, Escape/outside-click close, and a new “All database” link | fixed | `app/components/navbar.tsx`; `tests/master-audit-p0.test.ts` |
| UX-10 | Four overlapping search entries and two diagnostic tools | Global modal + `/search` canonical remain; `/wiki` is a browse hub and Finder is renamed to a stocking shortlist. `/tools/diagnostic` remains a legacy alias linked from SOS rather than deleted (backlinks). | partially fixed / deferred | `lib/navigation.ts`, `app/finder/page.tsx`, `lib/hubs.ts` |
| UX-11 | Raw enums shown (`brackish`, `lps`, `sps`, `SOFT`) | Shared display-label map used on database cards, relationships and filters | fixed | `lib/display-labels.ts`, `DatabaseCard.tsx`, `RelationshipSection.tsx`; tests |
| UX-12 | Difficulty filter sorted alphabetically | Filter values sort by rank (Beginner → Expert) | fixed | `DatabaseGrid.tsx`, `lib/display-labels.ts`; tests |
| UX-13 | Duplicate Aquarium Style / Placement values | Display layer collapses known duplicate spellings; stored enum migration is data work | partially fixed | `aquariumStyleLabel`; migration deferred (no live mutation) |
| UX-14 | Corals/plants missing water-type badge | Collection-safe labels are available; blank data stays blank rather than assuming a water type | deferred | Requires editorial data pass |
| UX-15 | 218 fish cards in one DOM; filters not in URL | Server pagination/URL query state already implemented for database listings and posts; verify page size on production | already fixed | `DatabaseGrid` URL state, `PostsPageClient` pagination |
| UX-16 | `isPredator` exposed in compatibility copy | Utility copy explains predator warnings in human language | already fixed | `app/tools/compatibility-checker/page.tsx`, `FishCompatibilityChecker.tsx` |
| UX-17 | Internal “Fields that have not been researched…” copy | Rewritten to reader-facing “when a field has not been verified…” | fixed | `app/database/page.tsx` |
| UX-18 | Home has three newsletter forms, concatenated H1, “every day” claim | H1 separated from tagline; “every day” removed; footer form replaced by one CTA to the single `#newsletter` form | fixed | `app/page.tsx`, `lib/i18n/strings.ts`, `app/components/footer.tsx`, `NewsletterSection.tsx`; tests |
| UX-19 | Breadcrumb uses “/” as Home link; share buttons lack names | Breadcrumb already uses a Home icon link; share buttons have “Share on …” aria-labels | already fixed | `Breadcrumb.tsx`, `SocialShare.tsx` |
| UX-20 | Compatibility accepts only °C/cm | Added Metric/Imperial switch for volume, length, width and temperature, with value conversion and explicit unit labels | fixed | `FishCompatibilityChecker.tsx`, `lib/calculators/units.ts`; unit tests |
| UX-21 | Nitrogen Cycle “Next steps” suggests CO₂ calculator | Article relationships are already tag/topic mapped | already fixed | `lib/article-relationships.ts`, `tests/article-relationships.test.ts` |
| UX-22 | Old `logo.png` / footer `h4` vs `logo-3d.png` / `h3` | Navbar and footer both use `logo-3d.png`; footer headings are `h3` | already fixed | `navbar.tsx`, `footer.tsx`, footer component test |
| UX-23 | Low-contrast link/chip/tab text | Lighthouse found four contrast failures; fixed with aqua-700/slate changes and removal of the footer pending text. Desktop home/posts/wiki/finder/compat now score 100 accessibility. | fixed | `evidence/lighthouse-summary.md` |

## P0/P1 — data quality

| ID | Audit finding | Verified state | Status | Evidence |
| --- | --- | --- | --- | --- |
| DATA-1 | Count mismatch (56 vs 55 invertebrates, 46 vs 45 equipment, “140+ fish”) | Current counts come from published queries (`database-counts`); no hard-coded “140+” remains | already fixed + verified | `lib/database-counts.ts`; component scan |
| DATA-2 | 11 duplicate pairs | All 11 pairs still present. Read-only planner produced 12 merge candidates (Neocaridina has 4 records; 2 are distinct colour forms). | blocked | `scripts/audit/duplicate-plan.mjs`; `evidence/duplicate-merge-plan.md`; execution needs approval + export |
| DATA-3 | CJK in English descriptions (Frogbit, Salvinia `吸收`) | Scanner confirms 2 blockers: `limnobium-laevigatum`, `salvinia-cucullata` | blocked (live data) | `evidence/content-quality.md`; one-line text patch is prepared conceptually but not executed |
| DATA-4 | Vietnamese trade names embedded in English descriptions | Moved conceptually to `localNames`/`commonNames`; current scanner does not flag the known Arowana names as hard blockers | deferred | Needs per-record editorial decision |
| DATA-5 | Scientific-name syntax/capitalisation (`Pavona cactusis`, `Rotala Macrandra`, Stylophora family) | Scanner flags 32 review cases, including genus-only names and trade names | scanner delivered; data fixes deferred | `lib/content-quality.ts`, `evidence/content-quality.md` |
| DATA-6 | Prose typos (`lips.Active`, `on a orange body`, “The 3 Critical Water Parameter”) | Scanner sees 1 missing-space and 8 “a + vowel” review cases | scanner delivered; prose edits deferred | `evidence/content-quality.md` |
| DATA-7 | Biological contradictions (Betta peaceful, Blue Devil cycling, Oscar/Koi Beginner) | Requires species-by-species editorial review; no automatic rewrite is safe | deferred | — |
| DATA-8 | Problems miscategorised as Algae (Aiptasia, Brown Jelly, Bleaching, RTN/STN, Hydra, Planaria) | Scanner finds 4 coral + 3 pest misclassifications | scanner delivered; live category migration deferred | `evidence/content-quality.md` |
| DATA-9 | pH Crash/Drift sorted case-sensitively | Added case-insensitive semantic comparator and test | fixed (helper) | `lib/content-quality.ts`; content-quality test |
| DATA-10 | Slug prefixes (`plant-`, `coral-`, `equip-`, `problem-`), malformed `co-cylinder` | Scanner finds 31 redundant prefixes and 1 malformed CO₂ slug; one post slug is invalid (`Slug neocaridina-…`) | scanner delivered; slug migration/redirects deferred | `evidence/content-quality.md` |
| DATA-11 | No duplicate-prevention validation / publish webhook | Scanner is CI-ready but not wired to a Sanity webhook (needs deployment secret and editorial policy) | partially delivered / deferred | `scripts/audit/content-quality.mjs` |
| DATA-12 | Enum normalisation (water type, difficulty, style, placement, problem taxonomy) | Shared display maps and rank sorting delivered; stored values are not migrated | partially fixed | `lib/display-labels.ts`, `lib/problem-taxonomy.ts` |

## P1 — existing features, tools and recommendation logic

| ID | Audit finding | Verified state | Status |
| --- | --- | --- | --- |
| FEAT-1 | Compatibility Checker lacks mouth-gape/fin-nipping/zone/shrimp safety | Current utility engine already screens water type, temperature, pH, GH, volume, footprint, temperament, schooling, curated conflicts and predator/prey. It does not implement every proposed field. | partially fixed (engine already rebuilt) |
| FEAT-2 | URL should encode species and tank | Compatibility page supports `fish`, `volume`, `system`, `length`, `width`, `temp`, `ph`, `gh` and noindexes stateful URLs. | already fixed |
| FEAT-3 | Fish stocking uses 1 inch/gallon | Legacy `/tools/stocking` still uses the old rule; the utility suite does not replace it. | deferred (needs calibrated bioload model) |
| FEAT-4 | Water interpreter lacks reef/shrimp/pond profiles | Reef profiles and shrimp/pond context exist in the utility suite thresholds; verify coverage per system. | partially fixed |
| FEAT-5 | Two diagnostic tools should merge | `/problems/diagnose` is canonical; `/tools/diagnostic` remains a legacy alias. | deferred |
| FEAT-6 | Newsletter: one form, segments, double opt-in | One form per page now; API has pending/confirm flow. Segment preferences and a real lead-magnet asset are not configured. | partially fixed / blocked (provider asset) |
| FEAT-7 | Comments need server validation, rate limit, moderation | Honeypot + pending moderation existed; added control-character sanitisation and per-IP+post fixed-window rate limit. Zod/Turnstile are not added (no provider). | hardened |
| FEAT-8 | Save state should disclose local vs account | Save is local-only; copy still needs an explicit storage disclosure. | deferred |
| FEAT-9 | Article related tools should be tag-mapped | Already implemented in `article-relationships` and tested. | already fixed |
| FEAT-10 | Related entities should be filtered by system/organism | Utility suite relationships use water type and curated data; legacy relationship blocks still show broad matches. | partially fixed |

## P2 — product expansion and platform

| ID | Proposal | Status | Reason |
| --- | --- | --- | --- |
| EXP-1 | Reef suite (dosing, ICP import, placement, reef-safe, SG↔ppt, dip timer) | Reef dosing + salt mixing exist; new tools deferred | Requires verified PAR/product/host-pair data and formula review |
| EXP-2 | Shrimp suite (remineralizer, hybrid checker, grades, copper safety, population sim) | deferred | Requires shrimpGroup/hybridGroup/GH/KH/TDS/copper fields and product composition |
| EXP-3 | Predator/monster suite (growth, gape, legal) | deferred | Requires growthRate, mouthGapeRatio, CITES/legalRule with dated sources |
| EXP-4 | Koi/pond suite | deferred | Requires pond/koi variety and disease data |
| EXP-5 | Aquascaping Planner | **excluded by task** | Not implemented |
| EXP-6 | My Tank | **excluded by task** | Not implemented |
| EXP-7 | PWA/offline tools | manifest/service worker already present (pre-existing) | already present; offline stale-data warnings should be reviewed |
| EXP-8 | Analytics events/consent mode | Deferred; no analytics provider/consent mode change was made | Avoid vendor/consent changes without approval |

## Release status at hand-off (2026-11-30 final)

1. **Preview QA** — verified, deployment `8158389581`.
2. **Live Sanity data** — executed with full export; final scanner 0 blockers/0 warnings; duplicate planner 0 merges.
3. **Production** — deployed `8158550346` at `https://www.aquamind.life`; production crawl 597/597, redirects and data routes pass, Lighthouse 100/100/100.
4. **Residual items** — product-expansion data gaps, a few species-specific editorial judgements, and real-device/screen-reader QA remain non-blocking and evidence-documented.
