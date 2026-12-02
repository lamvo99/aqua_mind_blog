# Aquarium Utility Suite â€” Implementation Report

**Date:** 2026-11-29
**Branch:** `feat/aquarium-utility-suite-2026-11-29`
**Commit:** `8a33201d0f6ef9899a4e0af7a061a652b56851bb`
**Base:** `origin/main` `e4234d1`
**Preview:** deployment `8140551736`, state success â€” `https://aqua-mind-blog-nsh2iras3-xing-zhuang-s-projects.vercel.app`
**Production:** deployment `8140717742`, state success — `https://aqua-mind-blog-o3inmhf2p-xing-zhuang-s-projects.vercel.app` (alias `https://www.aquamind.life`)
**Status:** **DEPLOYED TO PRODUCTION (user-authorized after Preview SSO blocker); Preview itself remains unverified**

---

## 1. Delivered routes

| Route | Tool | Notes |
|---|---|---|
| `/problems/diagnose` | Aquarium SOS | Extends the existing diagnosis route; no duplicate engine/route |
| `/tools/compatibility-checker` | Fish Compatibility Checker | Existing canonical route retained; new engine/UI |
| `/tools/aquarium-water-test-interpreter` | Water Test Interpreter | New canonical route |
| `/tools/aquarium-setup-cost-calculator` | Setup Cost & Budget Planner | New canonical route |

All four routes are linked from the tools hub. The two new routes were added to `app/sitemap.ts` (sitemap now 591 URLs locally, including both).

---

## 2. Aquarium SOS (`/problems/diagnose`)

**Flow:** urgent-sign screen â†’ grouped symptom multi-select â†’ context â†’ optional water readings â†’ ranked possibilities. Selecting an urgent sign immediately shows safe-first guidance; users can still open the full result.

**Engine:** `lib/tools/sos/engine.ts` + `lib/tools/sos/rules.ts`

- Deterministic, reviewed rules (20+), with symptom/context predicates and optional water-reading predicates.
- Urgency classes: emergency / urgent / soon / routine. Emergency/urgent matches sort first.
- Every match shows: why it matched, matched symptoms, next checks, safe immediate actions, do-not-do, confidence (`strong` / `possible` / `limited`) and source references.
- Links to a canonical problem only when the editorial problem title contains a rule keyword; a keyword in symptoms text is not enough (prevents misleading links such as â€œheater stuckâ€ for gasping).
- Emergency guidance never depends on Sanity: rules and safe actions are local; problem links are optional.
- No medication selection/dosing; no definitive disease diagnosis.

**UI:** `app/components/problems/AquariumSos.tsx`; safe-first panel, step progress, back/edit/restart, `aria-live` results, text+icon urgency badges.

---

## 3. Fish Compatibility Checker (`/tools/compatibility-checker`)

**Engine:** `lib/tools/compatibility/engine.ts`

- Pure `checkPair` / `checkTank` / `speciesCoverage` functions.
- Rule priority: curated incompatibility â†’ water-type mismatch â†’ temperature â†’ pH â†’ GH â†’ tank volume â†’ footprint â†’ predation â†’ temperament â†’ schooling â†’ reef â†’ curated compatible notes.
- Missing data becomes `unknown`, never `pass`; hard conflicts cannot be overridden by many passing checks.
- Tank-level checks use the largest minimum volume and footprint; schooling counts are checked per species.
- Data coverage is reported per species (temperature, pH, GH, size, tank minimum, temperament, water type, social needs).
- Verdicts: `not-recommended`, `caution`, `no-known-conflict`, `insufficient-data`; no misleading percentage.

**Data:** published Sanity `species` only, minimal projection, drafts excluded. Uses `compatibleSpecies`, `incompatibleSpecies`, `predatorPrey`, `reefCompatibility` as curated overrides plus care fields.

**UI:** search/select 2â€“8 species, counts, system, volume L/US gal, optional footprint/temperature/pH/GH, pair matrix, factor explanations, coverage and links to species profiles.

---

## 4. Water Test Interpreter (`/tools/aquarium-water-test-interpreter`)

**Engine:** `lib/tools/water/` (`conversions`, `profiles`, `ammonia`, `interpreter`)

- Systems: freshwater community, freshwater planted, brackish, saltwater fish-only, reef, unknown; stages cycling/established/disrupted/unknown.
- Units: Â°C/Â°F, L/US gal, mg/L/ppm, nitrate as NO3 vs NO3-N (Ã—4.43), nitrite as NO2 vs NO2-N (Ã—3.29), salinity SG vs ppt/PSU.
- Unknown units/basis â†’ `unknown`; no silent conversion.
- Species ranges are compared individually (within all/some/none); ranges are never averaged.
- Freshwater NH3 estimate uses the Emerson et al. (1975) approximation only when freshwater + TAN + pH + temperature are present. Saltwater/brackish never call the freshwater formula.
- Statuses: within profile / outside profile / potential concern / unknown, each with reason and next checks.
- Top summary urgency and priority next steps; explicit â€œreadings alone cannot diagnose diseaseâ€.

**UI:** progressive fields by system (reef parameters only for reef; salinity for marine/brackish), optional species context (up to 3), result cards with sources/next checks.

---

## 5. Setup Cost & Budget Planner (`/tools/aquarium-setup-cost-calculator`)

**Engine/catalog:** `lib/tools/budget/` (`types`, `price-catalog`, `calculator`)

- V1 region: **US / USD**, reviewed 2026-11-29.
- Itemized catalog across tank/support, filtration, heating/lighting, water care/testing, substrate/hardscape, livestock/plants, maintenance, marine equipment and running costs.
- Price observations retain retailer, URL, price, currency, region, observed date and sale flag. Sale prices are excluded from the regular median.
- Items with fewer than three comparable observations are labelled `limited`; planning ranges without observations are labelled `estimate`. No global-average claim.
- Starter kit includes tank/lid/filter/heater/thermometer; the calculator skips those items when the kit is selected to prevent double counting.
- Owned items are excluded from the purchase total; quantities and user price overrides are supported.
- Results: low/median/high upfront, category totals, missing essentials, monthly/annual recurring, electricity.
- Electricity: `kWh/day = watts Ã— hours/day Ã— duty / 1000`; annual `Ã— 365 Ã— rate`; monthly `annual/12`. Heater duty cycle is user-controlled and uncertainty is shown as a band; nameplate watts are not treated as continuous draw.
- Marine/reef coverage is explicitly labelled limited.

**UI:** profile/volume/tier, grouped item checklists, owned/quantity/price overrides, persistent result panel, copy result.

---

## 6. Shared foundation

- `app/components/tools/utility/UtilityUi.tsx`: `StatusBadge` (text + icon, five semantic states), `CoverageNotice`, `SourceList`, `CopyResultButton`, `UtilitySection`.
- Existing `CalculatorLayout` reused for new tool pages (breadcrumb, H1/promise, related tools, disclaimer, HowTo JSON-LD).
- No new visual brand or dependency.

---

## 7. SEO and state

- New canonical metadata on both new routes; compatibility metadata becomes `noindex, follow` when state query parameters are present.
- No programmatic/indexable result pages; no one-page-per-pair/reading/budget.
- New routes in `app/sitemap.ts` and `toolsNav`.
- No fabricated ratings/reviews or Product schema.

---

## 8. Tests and checks

| Check | Result |
|---|---|
| New tool tests | **111/111 pass** |
| â€” compatibility | 24 |
| â€” water | 28 |
| â€” SOS | 26 |
| â€” budget | 28 |
| â€” UI/validation | 5 |
| TypeScript | exit 0 |
| Lint | exit 0 |
| Production build | exit 0 |
| Existing SEO checks | 44/44 pass |
| Full suite | **789 passed / 5 failed (794)** â€” same 5 baseline failures + `tests/search.test.ts` import error |
| `git diff --check` | pass |

Existing baseline failures (unchanged): `compare` 1, `compatibility` 1, `phase9-ux` 2, `spec10n-integration` 1, plus `tests/search.test.ts` import error.

---

## 9. Local validation at `http://localhost:3001`

- Dev server and production-mode server both served the four routes with HTTP 200.
- Browser smoke:
  - Compatibility: Black Neon Tetra + Harlequin Rasbora, 100 L â†’ Caution result with pair factors and 100% coverage.
  - Water: 25 Â°C, pH 7.2, ammonia 0.5, nitrite 0, nitrate 10, GH 8 â†’ urgent review; NH3 estimate 0.0045 mg/L; nitrate within general band.
  - Budget: default 20 L freshwater community â†’ low $299 / median $578 / high $1,277; monthly recurring $7â€“$32; electricity 0.72 kWh/day, $45/yr.
  - SOS: gasping selected â†’ immediate emergency low-oxygen guidance with safe actions.
- Mobile overflow checks at 320, 360, 390, 768, 1024 and 1440 px: **no horizontal overflow** on all four routes.
- Sitemap: 591 URLs including both new tool routes.
- Screenshots: `evidence/screens/*-390.png`.

---

## 10. Limitations / follow-ups

- Compatibility curated fields remain sparse; the UI reports missing data rather than inventing it. A future schema/content task could enrich curated relationships.
- Water general bands are cautious screening context, not universal targets; ammonia estimation is freshwater-only and not a toxicity verdict.
- Budget prices are a dated US snapshot; several items are limited/estimate, marine/reef coverage is limited, and tax/shipping/livestock are excluded.
- SOS is a deterministic screening aid, not a veterinarian diagnosis; problem links are intentionally conservative.
- No analytics provider is installed; no raw readings/free text/budget edits are sent anywhere.
- **Preview measurement blocked:** the Preview is behind Vercel SSO (302 to `vercel.com/login`); local production-mode validation was used instead.
- **Production deployed:** deployment `8140717742` for SHA `8a33201`; Preview remains SSO-blocked.

---

## 11. Preview

| Item | Value |
|---|---|
| Deployment | `8140551736` |
| State | success |
| SHA | `8a33201d0f6ef9899a4e0af7a061a652b56851bb` |
| URL | `https://aqua-mind-blog-nsh2iras3-xing-zhuang-s-projects.vercel.app` |
| Production deployment | `8140717742` — `https://aqua-mind-blog-o3inmhf2p-xing-zhuang-s-projects.vercel.app` (alias `https://www.aquamind.life`), SHA `8a33201`, success |
| Access | **302 â†’ Vercel SSO**; Lighthouse/UI measurement requires login or a share link/bypass |

Local production-mode validation at `localhost:3001` covers the same commit/runtime.

---

## 12. Recommendation

**Deployed to production and healthy.** All new tests pass; typecheck/lint/build/SEO checks pass; the four tools are functional at mobile and desktop widths. Post-deploy production smoke passed. Preview validation remains pending Vercel access.


