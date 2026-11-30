# Features and tool audit

## Current tool surface

| Tool | Canonical route | State after this pass |
| --- | --- | --- |
| Aquarium SOS | `/problems/diagnose` | Canonical diagnosis flow; legacy `/tools/diagnostic` now permanently redirects here |
| Fish Compatibility Checker | `/tools/compatibility-checker` | Server-fetched species, URL state, metric/imperial units, hard/soft conflicts, coverage note |
| Water Test Interpreter | `/tools/aquarium-water-test-interpreter` | Server-fetched species ranges, system/stage selection, nitrate/NH₃ guards |
| Setup Cost Planner | `/tools/aquarium-setup-cost-calculator` | Dated US/USD catalog, sale-price exclusion, kit double-count guard |
| Stocking Finder | `/finder` | Server-rendered criteria and ranking explanation; stocking shortlist, not “perfect match” |
| Aquarium Stocking Review | `/tools/stocking` | **Replaced the 1-inch-per-gallon capacity rule** with a transparent screening checklist |
| Setup Planner | `/setup-planner` | Existing profiles; stocking card now links to the screening review |
| Volume / water change / CO₂ / dosing / reef dosing / pump flow / salt mixing / lighting / calculator | `/tools/*` | Preserved; no duplicate routes added |
| Legacy diagnostic | `/tools/diagnostic` | **Permanent 301** to `/problems/diagnose`; removed from nav, sitemap and tool cards |

## Stocking Review redesign

The old calculator returned a precise “capacity in cm/inches”, utilisation percentage and an “overstocked / at capacity / lightly stocked” verdict based on 0.5–1.5 inches per US gallon. That rule is not defensible across body shape, activity, territory, footprint and filtration.

The replacement:

- Returns **no fish-count capacity** and no utilisation verdict.
- Reports total adult length and litres per fish as information only.
- Screens:
  - adult size ≥ 15 cm → review;
  - tank length below ~4× adult body length → review, explicitly labelled a conservative heuristic;
  - schooling group below 6 → review;
  - filter turnover below 4×/h → review;
  - missing footprint/group data → **unknown**, never a pass.
- Always states that it is a screening aid, not a fish-count guarantee, and that filtration/planting/maintenance change real carrying capacity.
- Uses accessible native inputs, explicit units and a server-rendered H1.

It does **not** claim a calibrated bioload model because the repository has no 20–30-tank calibration dataset. Inventing coefficients would violate the task’s no-fabrication rule.

## Compatibility engine

Verified strengths:

- Water-system mismatch is a hard conflict.
- Curated incompatible and predator/prey records outrank soft positives.
- Temperature, pH, GH, minimum volume, footprint, temperament, schooling and group count are screened.
- Missing data is reported as unknown, not as a pass.
- Verdicts distinguish suitable / conditional / not recommended / insufficient data.
- Results explain factors and data coverage.
- Metric/Imperial units convert volume, length and temperature.

Gaps still open (data-dependent, not fabricated):

- Mouth-gape ratio, fin-nipping vs long fins, shrimp/snail safety and coral safety are only partly modelled.
- The engine reads a full species projection; a compact cached index is the next payload optimisation.
- Zone crowding remains a heuristic.

## Water interpreter

Reef, shrimp and pond contexts are present or partly present in the utility thresholds. The local/Preview Lighthouse and console checks pass. Remaining work is source-by-source validation of each profile, not a second interpreter.

## Recommendation

All supportable code/tool remediations are deployed. The live data cleanup and redirects are also deployed and verified. Remaining expansion work is blocked only by missing verified domain data, not by code or release readiness.
