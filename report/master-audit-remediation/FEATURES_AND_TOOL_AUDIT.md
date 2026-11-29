# Features and tool audit

## Current tool surface

| Tool | Canonical route | State after this pass |
| --- | --- | --- |
| Aquarium SOS | `/problems/diagnose` | Canonical diagnosis flow; safety-first rules already in `lib/tools/sos` |
| Fish Compatibility Checker | `/tools/compatibility-checker` | Server-fetched species, URL state, metric/imperial units, hard/soft conflicts, coverage note |
| Water Test Interpreter | `/tools/aquarium-water-test-interpreter` | Server-fetched species ranges, system/stage selection, nitrate/NH₃ guards |
| Setup Cost Planner | `/tools/aquarium-setup-cost-calculator` | Dated US/USD catalog, sale-price exclusion, kit double-count guard |
| Stocking Finder | `/finder` | Renamed, server-rendered criteria and ranking explanation |
| Setup Planner | `/setup-planner` | Existing five profiles; new profiles deferred |
| Volume / water change / CO₂ / dosing / reef dosing / pump flow / salt mixing / lighting / stocking / calculator / diagnostic | `/tools/*` | Preserved; no duplicate routes added |
| Legacy diagnostic | `/tools/diagnostic` | Retained for backlinks; SOS is the preferred entry point |

## Compatibility engine

Verified strengths:

- Water-system mismatch is a hard conflict.
- Curated incompatible and predator/prey records outrank soft positives.
- Temperature, pH, GH, minimum volume, footprint, temperament, schooling and group count are screened.
- Missing data is reported as unknown, not as a pass.
- Verdicts distinguish suitable / conditional / not recommended / insufficient data.
- Results explain factors and data coverage.

Gaps still open:

- Mouth-gape ratio, fin-nipping vs long fins, shrimp/snail safety and coral safety are only partly modelled.
- The engine reads a full species projection; a compact cached index would reduce payload as the database grows.
- Tank-level zone crowding is a heuristic, not a calibrated model.

## Stocking calculator

The legacy `1 inch/gallon` rule remains on `/tools/stocking`. Replacing it needs:

1. Verified adult size and diet/activity factors.
2. A documented capacity formula.
3. Calibration against 20–30 real tanks.
4. Tests for long-bodied fish, territorial species and filtration limits.

It was not replaced in this pass because inventing coefficients would violate the no-fabrication rule.

## Water interpreter

Reef, shrimp and pond contexts are present or partly present in the utility thresholds. Remaining work is to verify each parameter’s source and display the profile explicitly, not to add a second interpreter.

## Recommendation logic

- Article → tool links are already mapped by tags/topic (`lib/article-relationships.ts`) and tested.
- Utility tools explain assumptions and missing data.
- Legacy relationship blocks still show broad matches (for example equipment by collection rather than by system need). A shared deterministic recommendation module is the next structural improvement.

## New vertical suites

The audit proposes reef, shrimp, predator and pond suites. They remain deferred because the required verified fields are not all present:

- Reef: PAR, Alk/Ca/Mg, NO₃/PO₄, growth, sweeper distance, toxicity, frag method, host pairs.
- Shrimp: shrimp/hybrid group, GH/KH/TDS, copper sensitivity, freshwater breeding, grade.
- Predator: growth rate, adult size basis, mouth gape, jumper/venomous, CITES/legal rules with dated sources.
- Pond: koi varieties, pond disease/legal status, liner/turnover/UV data.

Implementing these with guessed coefficients or unsourced legal claims would breach the task’s data-integrity rules.

## Recommendation

Release the current remediation as a technical/UX release. Treat the data clean-up as the next approved change window, then build the shrimp and reef suites on top of the cleaned fields.
