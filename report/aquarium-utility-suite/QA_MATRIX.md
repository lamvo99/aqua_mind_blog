# Aquarium Utility Suite â€” QA Matrix

**Date:** 2026-11-29
**Branch:** `feat/aquarium-utility-suite-2026-11-29`
**Commit:** `8a33201`
**Local test origin:** `http://localhost:3001`

---

## 1. Automated tests (new)

| Suite | File | Tests | Result |
|---|---|---:|---|
| Compatibility engine | `tests/tools-compatibility.test.ts` | 24 | pass |
| Water interpreter | `tests/tools-water.test.ts` | 28 | pass |
| Aquarium SOS | `tests/tools-sos.test.ts` | 26 | pass |
| Budget planner | `tests/tools-budget.test.ts` | 28 | pass |
| UI/validation | `tests/tools-ui.test.tsx` | 5 | pass |
| **Total new** | | **111** | **pass** |

Coverage highlights:

- Compatibility: hard conflicts, water-type mismatch, brackish caution, temperature/pH/GH overlap and missing data, tank volume, footprint, curated incompatibility, predator/prey, predation size warning, temperament, schooling, reef, multi-species conflict, coverage score, verdict labels.
- Water: C/F, L/gal, NO3/NO3-N, NO2/NO2-N, NH3 fraction and saltwater guard, temperature/pH/GH status, species ranges without averaging, ammonia/nitrite detection, nitrate basis, cycling context, salinity SG/ppt, reef alkalinity, invalid readings, no readings.
- SOS: urgent oxygen, ammonia, nitrite, contamination, temperature, electrical, white spots, flashing, fin damage, dropsy, new tank, water change, filter/heater failure, bacterial bloom, green water, plant decline, salinity, generic oxygen, hiding, no match, ranking, problem link, sources/safe actions, missing readings.
- Budget: price provenance, sale exclusion, limited samples, setup recommendations, low/median/high consistency, owned items, kit double-count prevention, missing essentials, overrides, quantities, category totals, monthly/annual reconciliation, electricity formula, heater uncertainty, notes, USD formatting, marine note.
- UI: status text label, water empty-form validation, compatibility empty-form validation, budget default calculation, SOS immediate urgent guidance.

---

## 2. Regression gates

| Gate | Result |
|---|---|
| `tsc --noEmit` | exit 0 |
| `npm run lint` | exit 0 |
| `next build` | exit 0 |
| `npm run seo:check` | 44/44 pass |
| Full suite | 789 passed / 5 failed (794) |
| `git diff --check` | pass |
| New baseline failures | none |

Known baseline failures: `compare` 1, `compatibility` 1, `phase9-ux` 2, `spec10n-integration` 1, plus `tests/search.test.ts` import error.

---

## 3. Browser scenarios at localhost:3001

| # | Route | Scenario | Observed |
|---|---|---|---|
| 1 | `/tools/compatibility-checker` | Select Black Neon Tetra + Harlequin Rasbora, 100 L, check | Caution result; pair factors; 100% data coverage for both |
| 2 | `/tools/aquarium-water-test-interpreter` | 25 C, pH 7.2, ammonia 0.5, nitrite 0, nitrate 10, GH 8, DO 7 | Urgent review; ammonia potential concern; NH3 estimate 0.0045 mg/L; nitrate within general band |
| 3 | `/tools/aquarium-setup-cost-calculator` | Default 20 L freshwater community, US/USD | Low $299 / Median $578 / High $1,277; monthly $7â€“$32; electricity 0.72 kWh/day, $45/yr |
| 4 | `/problems/diagnose` | Select â€œMultiple fish gaspingâ€ | Immediate safe-first guidance; emergency low-oxygen result with actions/do-not-do/sources |
| 5 | `/tools` | Hub links | New tools listed and linked |
| 6 | `/sitemap.xml` | Sitemap | 591 URLs; both new routes present |

Browser smoke was run against both the dev server and a production-mode `next start` build on port 3001.

---

## 4. Responsive / overflow checks

Chrome CDP device metrics at 320, 360, 390, 768, 1024 and 1440 px for all four routes:

- `document.documentElement.scrollWidth <= innerWidth + 1` on every page/width.
- No horizontal overflow (0 overflow rows).
- Screenshots captured at 390Ã—844 in `evidence/screens/`.

---

## 5. Accessibility checks (manual/heuristic)

- Status is text + icon, not colour alone (`StatusBadge`).
- Form controls have labels; result panels use `aria-live="polite"`.
- SOS progress has `role="progressbar"` with values.
- Emergency guidance is shown immediately and is not hidden behind optional inputs.
- Keyboard controls are native buttons/inputs/selects; no custom slider.
- Reduced-motion CSS already exists in the shared design system.
- Focus visibility follows existing AquaMind styles.

---

## 6. Limitations / not tested

- No Playwright dependency; browser smoke was executed through the authenticated browser/CDP rather than a committed E2E suite.
- Preview Lighthouse/UI measurement is blocked by Vercel SSO.
- No real screen-reader pass; heuristic labels/structure only.
- No analytics provider to assert event delivery; no raw data is sent by design.
- Price observations are a dated US snapshot; no live retailer verification.

---

## 7. Evidence files

- `evidence/build.log`
- `evidence/full-tests.log`
- `evidence/new-tool-tests.json`
- `evidence/localhost-3001-smoke.txt`
- `evidence/mobile-overflow.json.log`
- `evidence/screens/*-390.png`
- `evidence/preview-deployment.json`

---

## 8. Production post-deploy smoke (2026-11-29)

| Check | Result |
|---|---|
| Production deployment | `8140717742`, state success, SHA `8a33201` |
| `/`, `/tools`, four utility routes, sitemap, robots | 200 |
| Canonicals | correct on all four routes |
| Sitemap | 594 URLs, both new routes present |
| SOS urgent / non-urgent | emergency safe-first / possible ich + canonical link |
| Compatibility default / hard conflict | No known conflict / Not recommended |
| Water freshwater / saltwater | NH3 estimate present / no NH3 estimate |
| Budget default / 10-gallon kit | $299/$578/$1,277 / $284/$470/$962, no double count |
| Console errors | 0 on four routes |
| Mobile 320/390/768/1440 | no horizontal overflow |

Evidence: `evidence/production-smoke.txt`, `evidence/production-deployment-status.json`, `evidence/production-mobile-overflow.json.log`, `evidence/console-errors.txt`.


