# AQUAMIND — Aquarium Utility Suite
## Research-backed Product, UX, Data, Engineering & QA Specification
**OpenCode implementation task · Version 1.0 · Research snapshot: 2026-11-29**

**Scope:** Aquarium SOS · Fish Compatibility Checker · Aquarium Water Test Interpreter · Aquarium Cost & Setup Budget Planner  
**Project:** AquaMind Blog (`aquamind.life`)  
**Stack context:** Existing Next.js + Sanity blog and database; use the current repository implementation as source of truth.

---

# 0. EXECUTIVE SUMMARY

Build four useful aquarium tools as one connected product suite, not four unrelated mini-apps.

1. **Aquarium SOS** — extend the existing `/problems/diagnose` experience into a symptom-first troubleshooting flow. Do not create a second diagnosis engine or duplicate `/problems`.
2. **Fish Compatibility Checker** — query the existing published Sanity species database and compare actual care data using a transparent rules engine. Do not depend only on the existing `compatibleSpecies` field; it is sparsely populated.
3. **Aquarium Water Test Interpreter** — help users interpret readings in the context of freshwater, marine/reef, brackish systems, cycling stage and selected species. Do not present one universal “ideal range” for all aquariums.
4. **Aquarium Cost & Setup Budget Planner** — estimate setup and recurring costs with explicit region, price snapshot, item scope, low/median/high bands and user-editable prices. Do not label a single US retailer sale price as a global market average.

The suite should:
- Share AquaMind design system, page shell, navigation, validation, analytics and result patterns.
- Reuse current Sanity content, problems, species, equipment, articles and tools.
- Provide real utility early on the page; explanatory SEO content follows the interactive tool.
- Work responsively, be keyboard accessible, preserve URL state only where useful, and avoid indexable parameter-result pages.
- Be tested locally at **`http://localhost:3001`** as explicitly required.
- Be production-buildable after implementation and regression QA, but **do not merge or deploy production** in this task unless separately authorized.

## Critical product decisions
- No Tank Builder or Tank Passport implementation in this task; those belong to separate projects and may be integrated later.
- No new duplicate Problem/Diagnosis system.
- No automatic AI diagnosis, medication recommendation or unsupported safety claims.
- No automatic retail scraping or price API dependency in V1.
- No new Sanity schema or data migration until OpenCode audits the actual repository schema and proves a change is necessary.
- Use existing Sanity records and fields where possible; add a local, typed, versioned rules/pricing dataset only for data that is not currently represented.

---

# 1. RESEARCH FINDINGS & EXISTING AQUAMIND CONTEXT

## 1.1 Existing AquaMind content architecture (from supplied project specifications/audits)

AquaMind already has:
- Next.js + Sanity content system.
- Database families: species, plants, corals, invertebrates, equipment.
- Problems hub and canonical problem pages.
- Tools hub and existing utilities.
- Articles, collections/learning paths, hubs/styles and relationship infrastructure.
- Existing `/problems/diagnose` route.
- Tool SEO architecture that expects an indexable canonical tool landing page, interactive utility near the top, explanation/formula/assumptions, related problems/entities/articles/tools.
- Analytics taxonomy for tools and diagnosis.

Prior read-only database audit recorded:
- **218 published species records**.
- Species fields include `sizeCm`, `tankSizeMinL`, `tempMinC`, `tempMaxC`, `phMin`, `phMax`, `ghMin`, `ghMax`, `diet`, `temperament`, `waterZone`, `schooling`, `difficulty`, `waterType`, `aquariumStyle`, `region`, `isPredator`, `reefCompatibility`.
- Species relationship fields include `compatibleSpecies`, `incompatibleSpecies`, `predatorPrey`, `reefInteractionDetail`, `relatedProblems`, `relatedPosts`.
- `compatibleSpecies` was populated on only **2/218** records and `incompatibleSpecies` on only **2/218** in the audited snapshot; `communitySuitability` was 0/218. Treat these relationships as curated evidence when present, not a complete compatibility database.
- Problem schema already contains `symptoms`, `causes`, `whatToCheck`, `whatNotToDo`, `howToDistinguish`, `immediateAction`, `treatment`, `recovery`, `prevention`, `monitoring`, `escalation`, `tags`, `affectedTypes`, `severity`, `timeSensitivity`, `whenToSeekHelp`, `claimConfidence`, `evidenceSources`.
- In the audited snapshot, core symptoms/causes/checks existed for 43/43 problems, but the structured triage/action fields above were largely or entirely empty. Do not assume this is still current: re-audit live published data read-only before implementation.

**These are project audit snapshots, not guaranteed live counts.** OpenCode must verify actual code and published data before changing anything.

## 1.2 Research-backed product principles

### Compatibility is multidimensional
Credible aquarium profiles compare social needs, community suitability, adult size, tank footprint, temperature, pH, hardness and behavior. A “compatible” result means no known conflict in the supplied data, not a guarantee. Seriously Fish exposes tank footprint, temperature, pH, hardness, social needs and community suitability; FishBase is useful for biological identity, distribution and ecological information, but does not replace aquarium husbandry data. Use the exact species profile and cite its evidence.

### Water quality is contextual and potentially urgent
Merck Veterinary Manual identifies low dissolved oxygen and high ammonia among the water-quality parameters most likely to directly kill fish. Ammonia toxicity depends on pH and temperature; total ammonia tests may measure TAN, and the toxic un-ionized fraction changes with conditions. New tank syndrome commonly involves ammonia and/or nitrite and requires water analysis and biofilter evaluation. A test interpreter must therefore consider system type, species, test method, units, temperature and pH; it must not turn a generic range into a diagnosis.

### Setup prices vary widely because the item list varies
Retailer/market examples reviewed on 2026-11-29 show:
- PetSmart Top Fin 10-gallon starter kit listed at about **US$89.99 regular**, with a **US$44.99 promotional** price observed; it includes tank, hood/light, heater, filter and basic accessories.
- API Freshwater Master Test Kit observed at **US$38.99 at PetSmart** and **US$39.99 at Petco**.
- PetSmart Tetra 6-in-1 test strips observed around **US$9.99 promotional / US$12.99 regular**.
- Published 20-gallon setup estimates vary materially: around **US$214–275** for one essentials checklist; around **US$230 tight-budget / US$350–580 complete** in another guide; Petco’s 29-gallon example totals around **US$641** because it includes stand, livestock, recurring cartridges, décor and other supplies.
These are **not directly comparable totals**. The planner must make included/excluded items explicit, distinguish sale from regular prices, and not claim a universal aquarium cost.

## 1.3 Source links to retain in code/report

Primary/technical:
- Sanity GROQ introduction: https://www.sanity.io/docs/content-lake/groq-introduction
- Sanity GROQ syntax: https://www.sanity.io/docs/specifications/groq-syntax
- Sanity reference type: https://sanity-docs.sanity.build/docs/studio/reference-type
- Sanity connected content: https://sanity-docs.sanity.build/docs/studio/connected-content
- FishBase: https://www.fishbase.se/
- FishBase goldfish species summary example: https://www.fishbase.se/summary/SpeciesSummary.php?AT=carp&ID=271
- Seriously Fish species database: https://www.seriouslyfish.com/species
- Merck Veterinary Manual — management of aquarium fish: https://www.merckvetmanual.com/exotic-and-laboratory-animals/aquarium-fish/management-of-aquarium-fish
- Merck Veterinary Manual — environmental diseases: https://www.merckvetmanual.com/exotic-and-laboratory-animals/aquatic-systems/environmental-diseases-of-aquatic-animals-in-aquatic-systems
- UF/IFAS ammonia in aquatic systems: https://ask.ifas.ufl.edu/publication/fa031
- Emerson et al. ammonia equilibrium (1975), DOI: https://doi.org/10.1139/f75-274
- API Freshwater Master Test Kit instructions: https://www.arcatapet.com/API/fwmaster.pdf
- Nitrate/nitrite unit conversion reference: https://www.ncbi.nlm.nih.gov/books/NBK326541/

Market/price examples (US snapshot only; verify availability/price before seeding):
- PetSmart Top Fin 10-gallon starter kit: https://www.petsmart.com/fish/starter-kits/top-fin-essentials-aquarium-starter-kit-40713.html
- PetSmart API Freshwater Master Test Kit: https://www.petsmart.com/fish/food-and-care/water-quality-testers/api-freshwater-aquarium-master-test-kit-for-ph-ammonia-nitrite-and-nitrate-2031130.html
- Petco API Freshwater Master Test Kit: https://www.petco.com/product/api-freshwater-master-test-kit-114146
- PetSmart water test strips/category: https://www.petsmart.com/fish/food-and-care/water-quality-testers/
- Petco water test kits/category: https://www.petco.com/category/fish/fish-water-care/fish-tank-testing-kits
- Petco aquarium setup cost reference: https://www.petco.com/pet-education/fish/habitat-guides/aquarium-costs-what-it-takes-to-run-a-healthy-successful-fr
- Tank & Tech 20-gallon cost breakdown: https://tankandtech.com/guides/how-much-does-an-aquarium-cost
- FishTankAtlas setup checklist: https://fishtankatlas.com/tank-setup/
- Aquarium for Beginners 20-gallon cost example: https://www.aquariumforbeginners.com/blog/20-gallon-fish-tank-setup-cost
- Aquarium electricity calculation reference: https://calculator.academy/aquarium-energy-cost-calculator/
- Heater/energy assumptions and limits: https://aquariumhq.app/tools/electricity-cost-calculator

**Research limitation:** prices are dynamic and regional. This document provides a research snapshot and a pricing-data methodology, not a promise that a retailer price remains current.

---

# 2. PRODUCT ARCHITECTURE & ROUTES

## 2.1 Canonical routes

Use current routes if already implemented; do not duplicate:
- Aquarium SOS: extend `/problems/diagnose`.
- Fish Compatibility Checker: recommended `/tools/fish-compatibility-checker`.
- Water Test Interpreter: recommended `/tools/aquarium-water-test-interpreter`.
- Budget Planner: recommended `/tools/aquarium-setup-cost-calculator`.

If the repository already has equivalent routes/tool documents, retain the existing canonical URL and add the new feature there. Audit redirects/canonical metadata before creating routes.

## 2.2 Tool landing page structure
For each new canonical tool page:
1. Breadcrumb.
2. H1 + one-sentence promise.
3. Interactive utility immediately visible or within first viewport.
4. Result and explanation.
5. How it works / method.
6. Assumptions, data coverage and limitations.
7. Worked example.
8. Safety/context notes.
9. Related problems.
10. Related species/equipment/entities.
11. Related AquaMind articles and other tools.
12. FAQ only where it answers real user questions.

Informational page content must be server-rendered and useful before client hydration. The calculator is an enhancement, not the whole SEO page.

## 2.3 SEO policy
- Index only the clean canonical tool route.
- Query parameters may restore user state but must not create indexable result pages.
- Canonical to clean route; stateful/filtered variants follow current AquaMind tool/listing policy (usually `noindex,follow` when state parameters materially alter page).
- Never generate one indexable page per species pair, symptom answer path, parameter input or budget.
- Shareable results should use a short state payload or a privacy-safe encoded state; do not include personally identifying details or raw free text. If result state is encoded in URL, set `noindex` and canonical to the tool page.
- Avoid thin programmatic pages. Any future species-pair landing pages require unique, curated content and a separate SEO review.

---

# 3. SHARED UX / UI SYSTEM

## 3.1 Visual principles
Follow existing AquaMind design tokens/components. Do not introduce a separate visual brand.
- Calm, clean, aquarium-inspired; no heavy gradients or noisy decorative backgrounds.
- Use existing aqua accent and neutral surfaces.
- Use semantic status styles consistently: informational, caution, urgent, success, unknown.
- Do not rely on color alone; include text labels and icons with accessible names.
- Avoid oversized hero sections; users came to solve a task.
- Use compact cards, clear section hierarchy and readable data tables.
- Keep animation subtle and respect `prefers-reduced-motion`.

## 3.2 Responsive behavior
Mobile first:
- Single-column forms and results.
- Sticky bottom action only if it does not cover content, keyboard or consent banner.
- Stepper for SOS; compact accordion for details.
- Species selection must support search, keyboard navigation and selected chips; do not require horizontal scrolling.
- Comparison table becomes stacked comparison cards on narrow screens.
- Budget item list uses category accordions and a persistent total summary that does not obscure inputs.
- Avoid horizontal overflow at 320, 360, 390, 768, 1024 and desktop widths.

## 3.3 Shared components (adapt names to repository conventions)
Create/reuse:
- `ToolPageShell`
- `ToolIntro`
- `ToolStepper`
- `ToolInputField` / existing form primitives
- `ToolResultPanel`
- `StatusBadge` with text + icon
- `DataCoverageNotice`
- `AssumptionsDisclosure`
- `SourceCitationList`
- `RelatedResources`
- `CopyResultButton`
- `ResetToolButton`
- `Save/ShareState` only if current product supports it; do not introduce account/backend.

## 3.4 Common interaction rules
- Validate inline; never clear valid input because another field failed.
- Explain required fields and units.
- Provide sensible examples, but do not silently use examples as user inputs.
- Result changes should be announced via `aria-live="polite"`; urgent warnings use a deliberate accessible announcement without repeatedly alarming.
- Preserve inputs on Back/previous step.
- Reset requires no confirmation unless it would delete saved data (no saved data in V1).
- Loading, empty, error, partial-data and success states must be designed.
- On query failure, show a friendly fallback and related static content; do not crash the page.
- Use no raw HTML injection for content.
- All buttons must perform the advertised action.

## 3.5 Shared analytics
Use existing analytics integration and event conventions; inspect `AQUAMIND_WEB_07_ANALYTICS_GROWTH_SYSTEM.md` and code first. Suggested existing event names:
- `tool_view`
- `tool_calculate`
- `tool_result`
- `tool_error`
- `tool_reset`
- `tool_copy_result`
- `tool_external_link_click`
- `diagnosis_start`
- `diagnosis_question_answer`
- `diagnosis_complete`
- `diagnosis_result_click`
- `diagnosis_restart`

Do not send exact water readings, raw free-text symptoms, tank address/location, personal notes, or custom budget item names to analytics. Use tool id, event step, selected taxonomy categories, count buckets, success/error code and coarse result category only. Respect consent/analytics policy already in the repo.

---

# 4. AQUARIUM SOS — SYMPTOM-FIRST TROUBLESHOOTING

## 4.1 Product goal
A user observes something wrong but does not know the cause. The tool should guide them to:
- identify observable symptoms;
- recognize urgent situations;
- collect the most useful water/equipment evidence;
- see plausible causes with reasons and uncertainty;
- take safe immediate steps;
- continue to a canonical Problem page, water interpreter or related tool.

It is not a veterinarian, definitive disease diagnosis, or medication recommender.

## 4.2 Integrate with existing diagnosis
Stage 0 must inspect:
- `/problems/diagnose` page and current component tree;
- existing problem taxonomy and question model;
- existing diagnosis result logic;
- existing problem schema/query;
- any existing `diagnosis` or tool document schema.

Extend/refactor current system. Keep backward-compatible route, links and event names where possible. No parallel `/aquarium-sos` engine unless existing route architecture proves necessary; if a branded SOS entry point is added, it must route into the existing diagnosis flow.

## 4.3 Recommended flow
**Step 0 — Emergency screen**
Short prompt: “What are you seeing in your aquarium?”
Show high-priority symptoms with visible “Start with urgent signs” option:
- multiple fish gasping/rapid breathing;
- multiple fish suddenly distressed or dying;
- suspected chlorine/chemical/cleaner contamination;
- severe temperature/equipment failure;
- electrical hazard/water near live equipment.

If an urgent option is selected, show a concise safe-first response before nonessential questions.

**Step 1 — Select symptoms**
Multi-select grouped by:
- Fish behavior: gasping, lethargic, hiding, not eating, flashing/rubbing, erratic swimming, clamped fins.
- Fish appearance: spots, lesions, discoloration, swelling, fin damage.
- Water: cloudy, green, odor, surface film, sudden pH/temp change.
- Plants/algae: melting, yellowing, algae bloom.
- Equipment: filter stopped, heater stuck, low flow, leak.

Do not diagnose from a photo in V1. Do not ask for an image upload unless the current project has an established safe image pipeline.

**Step 2 — Context**
Optional but high value:
- system: freshwater / saltwater / reef / brackish;
- tank age: <2 weeks / 2–6 weeks / >6 weeks / unknown;
- recent change: new fish, water change, medication, filter cleaning, power outage, new decor, none/unknown;
- fish affected: one / several / all;
- onset: sudden / gradual / unknown;
- selected species from Sanity (optional).

**Step 3 — Water readings**
Optional; offer “I don’t have a test kit”.
Inputs: temperature, ammonia/TAN, nitrite, nitrate, pH; add salinity for marine/brackish. Link to Water Test Interpreter.
Do not block urgent advice on test entry.

**Step 4 — Follow-up questions**
Only ask questions that distinguish candidate causes. Maximum target 4–6 steps; dynamic branches should avoid irrelevant questions. Use existing problem `howToDistinguish`, `whatToCheck`, symptoms and causes when available.

**Step 5 — Results**
Show:
- “Most relevant possibilities” (not “you have disease X”).
- Confidence label: `strong evidence`, `possible`, `not enough information`; never show false precision like 87%.
- For each possibility: why it matched, evidence supporting it, what evidence is missing, what to check next.
- Immediate safe actions, clearly separated from general treatment.
- What not to do.
- Links: canonical problem, Water Test Interpreter, relevant tools, species/equipment, article.
- Restart/edit answers.

## 4.4 SOS rules engine
Use deterministic, explainable rules, not an LLM response as source of truth.

Suggested data type:

```ts
type SosRule = {
  id: string;
  symptomIds: string[];
  systemTypes?: AquariumSystem[];
  contextPredicates?: ContextPredicate[];
  parameterPredicates?: ParameterPredicate[];
  problemSlug?: string; // canonical Sanity problem route
  title: string;
  evidenceIds: string[];
  confidence: "strong" | "possible" | "limited";
  whyMatched: string[];
  nextChecks: string[];
  safeImmediateActions: string[];
  doNotDo: string[];
  urgency: "emergency" | "urgent" | "soon" | "routine";
  sourceRefs: SourceRef[];
  reviewedAt: string;
};
```

Implementation notes:
- Keep rules in typed, version-controlled content/config initially; do not add a schema until the current problem data model is audited.
- Where a matching published Sanity problem exists, fetch and link it; do not duplicate its full body.
- Rules must be reviewed by a human/editor and have source references.
- If several rules match, sort by urgency first, then evidence coverage; do not pretend scores are medical probability.
- If required data is missing, return “not enough information” and ask a discriminating question.
- A single symptom must not produce a definitive disease label.
- “Fish gasping” should consider low oxygen, ammonia/nitrite, temperature, water contamination and species behavior. Labyrinth fish (e.g. bettas/gouramis) may surface-breathe naturally, but abnormal rapid breathing or multiple fish gasping remains concerning.
- Do not infer urgency from an empty Sanity `severity` field. If not editorially classified, use a safe fallback “check water/equipment promptly” and show data-not-yet-classified notice.

## 4.5 Safe-first response library
All safety instructions must be reviewed and sourced. Suggested structure:
- Check that filter/return and aeration are operating.
- Increase surface agitation/aeration when low oxygen is plausible and equipment can be safely handled.
- Test ammonia and nitrite promptly; test temperature and pH.
- If contamination is suspected, stop adding products/food and identify the contaminant; use a vetted emergency protocol.
- For water changes, use dechlorinated, temperature-matched water and the existing water-change tool; never apply a universal percentage to every case.
- Do not add medication, salt, pH adjusters or “detox” products blindly.
- Do not clean/replace all biofilter media at once.
- Keep electrical safety explicit: unplug before handling submerged electrical equipment; do not touch wet/live plugs.

Escalate to an aquatic veterinarian or qualified fish-health professional when there are multiple deaths, severe distress, persistent symptoms, lesions/neurological signs, suspected toxin, or symptoms continue after water quality is corrected.

## 4.6 SOS UI details
Desktop:
- Left/main: step question or result.
- Right rail: progress, selected symptoms, “urgent signs” reminder; collapse on smaller widths.
Mobile:
- One question per screen, progress `Step 2 of 5`.
- Sticky Continue button only after validation and above mobile keyboard.
- Emergency result appears immediately and is not hidden behind wizard.

States:
- initial;
- symptom selected;
- context skipped;
- water readings absent;
- loading Sanity problem links;
- partial rule match;
- no relevant rule;
- urgent result;
- query error;
- restart.

## 4.7 SOS acceptance
- Uses existing `/problems/diagnose` route and current problem content.
- No duplicate diagnosis system.
- At least 20 curated test scenarios spanning urgent/nonurgent, freshwater/marine, missing readings, recent water change, new tank, one fish vs multiple fish.
- Every result has `whyMatched`, next checks, safe actions, do-not-do, and source/related link.
- No unsupported disease certainty or medication/dosing instructions.
- Keyboard and screen-reader flow passes; Back/edit does not lose state.
- SOS never depends on Sanity response to display emergency fallback.
- Analytics excludes raw answers/readings.

---

# 5. FISH COMPATIBILITY CHECKER

## 5.1 Product goal
Allow users to select fish species and their tank context, then explain whether the combination appears compatible based on documented care needs and known conflicts.

V1 supports:
- pairwise comparison;
- multi-species tank check;
- tank volume and footprint context;
- group-size/social needs where data exists;
- compatibility explanation and uncertainty.

It must not be a simplistic “fish length per gallon” calculator.

## 5.2 Sanity integration — answer to project question
**Yes, connect to the existing Sanity species database.** Use current published `species` documents as the source for names, slugs, images, scientific names and care parameters. GROQ can project fields and dereference references; internal Sanity references are the normal way to connect documents.

Implementation requirements:
1. Read the actual `sanity/schemaTypes/species.ts`, client setup, published perspective, `lib/database.ts`, current species query and existing compatibility query before coding.
2. Query published species only. Exclude draft IDs/documents.
3. Do not copy the 218 species into a new local static database.
4. Do not use only `compatibleSpecies` / `incompatibleSpecies`; audit says these fields are sparse.
5. Use existing relationship fields as high-value editorial overrides:
   - `incompatibleSpecies`
   - `compatibleSpecies`
   - `predatorPrey`
   - `reefInteractionDetail`
6. Use care fields to calculate rule-based screening.
7. Add no schema fields in V1 unless an actual blocker is documented. If new structured compatibility data is required, propose the schema and migration separately; do not silently migrate Sanity.
8. Query only the needed fields and reuse existing Sanity client/cache conventions. Do not expose any write token to the browser.

## 5.3 GROQ projection (adapt to actual schema/query style)
Illustrative, not copy blindly:

```groq
*[_type == "species" && defined(slug.current) && !(_id in path("drafts.**"))]
| order(name asc) {
  _id,
  name,
  scientificName,
  "slug": slug.current,
  mainImage,
  waterType,
  sizeCm,
  tankSizeMinL,
  tempMinC,
  tempMaxC,
  phMin,
  phMax,
  ghMin,
  ghMax,
  temperament,
  diet,
  waterZone,
  schooling,
  aquariumStyle,
  isPredator,
  compatibleSpecies[]->{_id, name, "slug": slug.current},
  incompatibleSpecies[]->{_id, name, "slug": slug.current},
  predatorPrey,
  reefCompatibility,
  reefInteractionDetail
}
```

Use the project’s published perspective/draft exclusion convention. Verify GROQ syntax and generated TypeScript types against actual schema. Avoid fetching full `knowledgeBody` for every selector result.

## 5.4 UX flow
**Screen A — Select species**
- Search by common name, scientific name, alias/local name if current database search supports it.
- Select 2–8 species for V1; show selected chips/cards with remove action.
- Each result row: image (if available), common name, scientific name, water type, adult size, small caution indicator if data is missing.
- Search should be debounced and accessible; if dataset can be cached and filtered client-side, do not issue one request per keystroke.
- Empty state: “No species found”; suggest common/scientific spelling or browse species database.
- Provide “Add another species” and “Clear all”.

**Screen B — Tank context**
Required:
- aquarium system type (freshwater / saltwater / brackish; reef context separately where relevant);
- tank volume (L or US gal);
- tank length × width footprint (required for species with footprint requirement, optional otherwise).
Optional:
- temperature, pH, GH;
- existing stock vs planned;
- group count per selected species.
Do not infer actual tank dimensions from volume alone.

**Screen C — Result**
Summary verdict:
- `Not recommended` (known hard conflict).
- `Caution` (one or more material risks).
- `No known conflict in available data` (not a guarantee).
- `Insufficient data` (missing critical values).
Avoid a single misleading percentage. If a numeric score is retained, expose weights and missing-data behavior and never let a high score override a hard conflict.

Display:
- shared temperature window;
- pH/GH overlap;
- tank size/footprint warning;
- adult size and predation risk;
- temperament/territory/fin-nipping risk;
- schooling/social needs;
- water-type mismatch;
- curated compatible/incompatible references;
- data coverage per species;
- what to verify before purchase;
- links to species profiles, canonical problems and articles.
For multi-species results, show pairwise conflicts matrix and a tank-level summary.

## 5.5 Rule engine
Use pure functions with deterministic outputs.

```ts
type CompatibilityVerdict =
  | "not-recommended"
  | "caution"
  | "no-known-conflict"
  | "insufficient-data";

type CompatibilityFactor = {
  id: string;
  status: "pass" | "caution" | "conflict" | "unknown";
  severity: "hard" | "major" | "moderate" | "minor";
  explanation: string;
  sourceSpeciesIds: string[];
  evidenceIds: string[];
};

type PairCompatibilityResult = {
  speciesAId: string;
  speciesBId: string;
  verdict: CompatibilityVerdict;
  factors: CompatibilityFactor[];
  sharedTemperatureC?: [number, number];
  sharedPH?: [number, number];
  sharedGH?: [number, number];
  dataCoverage: "complete" | "partial" | "low";
};
```

### Rules (priority order)
1. **Explicit curated incompatibility** (`incompatibleSpecies`, predator-prey, documented reef conflict) → hard conflict.
2. **Water-type mismatch** (freshwater vs marine) → hard conflict unless the species’ actual care data explicitly permits the selected transitional/brackish conditions. Do not treat “brackish” as universal bridge.
3. **No temperature overlap** → hard conflict.
4. **No pH overlap** → major/hard conflict; make threshold configurable and reviewed. Do not suggest rapid pH manipulation to force overlap.
5. **GH overlap**: conflict/caution only when both records provide meaningful range and species needs justify it; missing GH = unknown, not pass.
6. **Tank minimum**: tank must meet the maximum relevant species minimum; distinguish volume from footprint. If a record lacks minimum tank size, do not assume safe.
7. **Adult size/predation**: use explicit `predatorPrey` or curated override first. `isPredator` is a warning signal, not a complete predation classifier. Never use a universal size ratio as sole proof.
8. **Temperament**: aggressive/territorial or known fin-nipping pair → caution/conflict based on reviewed rules; peaceful + peaceful does not guarantee.
9. **Schooling/social needs**: if `schooling` or a verified minimum group exists, warn when user count is below minimum. If field is boolean only, do not invent exact group count; show “group size needs verification”.
10. **Water zone/behavior**: shared zone may be a moderate competition warning only with supporting data.
11. **Reef compatibility**: only apply to marine/reef setup; use current reef compatibility semantics and `reefInteractionDetail`; missing value = unknown.
12. Missing data never becomes an implicit “pass”.

For 3+ species:
- Evaluate every pair.
- Compute tank-level maximum minimum volume/footprint.
- Check group counts individually.
- Summarize highest-severity finding.
- Do not add pairwise numeric scores as if independent probabilities.

## 5.6 Data completeness and result confidence
- For every selected species show field coverage: temperature, pH, GH, adult size, tank minimum, temperament, water type, social needs.
- If critical values missing for a pair, result cannot be “no known conflict” without a visible partial-data caveat.
- Add “Suggest a species/data correction” link to existing contact/editorial route if present; do not add a new backend in V1.
- Source provenance should be retained in content/evidence config. Never bulk scrape Seriously Fish/FishBase into Sanity without checking their data terms and attribution requirements.

## 5.7 Compatibility acceptance
- Uses published Sanity species, not duplicate species data.
- Selector supports common/scientific names and current aliases.
- Test cases: neon tetra + harlequin rasbora; neon tetra + goldfish; freshwater + marine; overlapping and non-overlapping temperatures; missing GH; known predator-prey; too-small tank footprint; under-sized school; reef-only caveat; three-species conflict.
- Hard conflicts cannot be overridden by a high score.
- All unknown/missing values are visibly marked.
- At least 20 unit tests and 10 UI/e2e scenarios.
- No fabricated compatibility field data or schema migration.

---

# 6. AQUARIUM WATER TEST INTERPRETER

## 6.1 Product goal
Turn water-test readings into a contextual explanation:
- What was measured?
- Is it within the selected species/system guidance?
- What should be checked next?
- Is there a possible urgent water-quality issue?
- Which AquaMind tool/article/problem helps next?

This is an interpretation aid, not a fish-health diagnosis or treatment prescription.

## 6.2 UX flow
**Step 1 — Aquarium type**
- Freshwater community
- Freshwater planted
- Brackish
- Saltwater fish-only
- Reef
- Other/unknown

**Step 2 — Species/context**
- Optional species selector from Sanity.
- Tank stage: cycling / established / recently disrupted / unknown.
- Date/time of test (default now, editable).
- Test kit/method: liquid kit / strip / digital meter / lab / unknown.
- Input units/basis per parameter.

**Step 3 — Readings**
Core:
- temperature;
- pH;
- ammonia reading and basis;
- nitrite;
- nitrate.
Context-specific:
- GH/KH for freshwater when relevant;
- salinity / specific gravity for marine/brackish;
- alkalinity (dKH), calcium, magnesium, phosphate for reef;
- dissolved oxygen only if user has a reliable measurement.
Do not show every field to every user; progressive disclosure by system.

**Step 4 — Results**
Each parameter card:
- entered value + unit;
- reference range/source and context;
- status: `within selected profile`, `outside profile`, `potential concern`, `unknown`;
- why it matters;
- trend/measurement caveat;
- recommended next check;
- link to relevant article/tool/problem.
Top summary:
- urgent concern if supported;
- highest-priority next step;
- “These readings alone cannot diagnose disease.”

## 6.3 Interpretation rules
- Use selected species’ ranges where reliable. If multiple species are selected, show whether the value lies within all, some or none of their ranges; do not average species’ target ranges.
- If no species selected, use cautious general flags and label them as general context, not an “ideal aquarium” range.
- Stability and species adaptation matter. Do not recommend chasing pH with rapid additives.
- Ammonia and nitrite: detectable values in an established stocked tank should prompt investigation; use the cycling-stage context so expected cycling readings are not described as proof of a healthy stocked tank.
- Nitrate: do not define one universal “safe” target for every fish/coral; use species/system guidance and trend.
- Salinity: only interpret with unit and calibration context; specific gravity depends on temperature/reference convention. Avoid false precision.
- Test strips/liquid kits have resolution limits; if the reading is at a color boundary, show range/uncertainty and suggest repeat test.
- If the value is impossible/out of supported input range, ask the user to verify units/test instructions; never silently clamp it.

## 6.4 Units and conversions
Support:
- °C / °F
- mg/L / ppm (for dilute aquarium water, display equivalence as a practical convention but preserve unit metadata)
- nitrate as NO₃⁻ vs NO₃-N
- nitrite as NO₂⁻ vs NO₂-N
- salinity: ppt, PSU, specific gravity (conversion only with documented temperature assumptions; otherwise show entered unit)
- volume L / US gal

Known chemical conversion:
- `NO3 (mg/L) = NO3-N (mg/L) × 4.43`
- `NO2 (mg/L) = NO2-N (mg/L) × 3.29`
The source unit must be explicit. Do not convert if the test kit basis is unknown.

## 6.5 Ammonia calculation — strict safety boundary
Freshwater TAN/un-ionized ammonia estimation may be offered only when:
- the user selected freshwater (not marine/brackish);
- the ammonia kit basis is known and supported;
- TAN value, pH and temperature are present;
- units are normalized correctly;
- the calculation is implemented and tested against a trusted reference table.

For freshwater approximation based on Emerson et al. (1975):
```ts
const tempK = tempC + 273.15;
const pKa = 0.09018 + 2729.92 / tempK;
const nh3Fraction = 1 / (1 + 10 ** (pKa - pH));
const unIonized = TAN_mgL * nh3Fraction;
```
Do not use this freshwater approximation as a saltwater calculation. Salinity/ionic strength changes the equilibrium; marine calculation needs a separately verified method and salinity-corrected constants. If not implemented and independently validated, show TAN + a warning that pH/temp affect toxicity, but do not calculate NH3.

Unit basis matters: TAN as nitrogen and ammonia expressed as NH3 are not interchangeable. Document conversion and validate with fixtures from the cited source. Never imply a universal toxicity cutoff for every species and exposure duration.

## 6.6 Data model
```ts
type WaterReading = {
  parameter: WaterParameter;
  value: number;
  unit: string;
  basis?: "as-ion" | "as-nitrogen" | "TAN" | "NH3" | "unknown";
  measuredAt?: string;
  method?: "liquid" | "strip" | "digital" | "lab" | "unknown";
  detectionLimit?: number;
};

type WaterInterpretation = {
  parameter: WaterParameter;
  normalizedValue?: number;
  normalizedUnit?: string;
  status: "within-profile" | "outside-profile" | "potential-concern" | "unknown";
  explanation: string;
  nextChecks: string[];
  sourceRefs: SourceRef[];
  confidence: "high" | "moderate" | "limited";
};
```

Keep calculation functions pure:
- unit conversion;
- parameter range comparison;
- profile selection;
- ammonia freshwater calculation;
- result priority;
- display rounding (never round before comparison).

## 6.7 Water test acceptance
- Unit tests for °C/°F, L/US gal, NO3/NO3-N, NO2/NO2-N and edge cases.
- Verify ammonia outputs against reference table at several pH/temp/TAN values; include higher pH/temp cases.
- Saltwater ammonia formula cannot accidentally call freshwater method.
- Empty/unknown units yield `unknown`, not false pass.
- Cycling vs established tank changes contextual copy, not chemical truth.
- All result statuses include reason and next step.
- No medication, dosing or abrupt parameter-change advice.
- At least 15 unit tests and 10 UI/e2e scenarios.

---

# 7. AQUARIUM COST & SETUP BUDGET PLANNER

## 7.1 Product goal
Answer:
- “How much will this aquarium cost to set up?”
- “What items am I missing?”
- “What will it cost per month/year?”
- “What changes if I choose budget vs mid-range vs premium?”
- “What is the cost for my local market?”

The planner should show an itemized estimate, not a magic total.

## 7.2 V1 geography and market-price policy
AquaMind is English-first and global. However, prices are not globally transferable.

**V1 price dataset: United States, USD, clearly labeled.**
- Users outside the US can switch to “My local prices” and edit prices/currency.
- Currency conversion, if offered, is only a conversion of the same US estimate; it is not a local-market estimate.
- Do not present USD prices as local Vietnam/UK/EU prices.
- No live retailer scraping in V1.
- No affiliate links unless the project has an approved affiliate relationship and disclosure.

## 7.3 Price methodology — mandatory
For each price item:
- define exact comparable product/category/spec (capacity, watts, dimensions, included accessories);
- gather at least 3 regular-price observations from independent retailers when feasible;
- exclude tax, shipping, membership-only discounts, temporary coupon and used price from the base median;
- keep sale price as separate optional field;
- calculate median from comparable observations, not average of unrelated item types;
- retain min/median/max, retailer, URL, observed price, currency, date, region, whether sale, item spec and source notes;
- if fewer than 3 reliable observations, label `limited sample` and use a range rather than calling it market average;
- refresh quarterly, or sooner if a category is highly volatile;
- mark price stale after 180 days; show last updated date and allow user override.
- Do not scrape retailer pages automatically or depend on brittle HTML price extraction.

## 7.4 Initial researched US reference snapshot (seed only; validate before publishing)
Examples observed in research:
- 10-gallon all-in-one starter kit: regular around $90; sale examples around $45. Kit contents vary and must be shown.
- 20-gallon setup: one essentials list estimates $214–275; another estimates ~$230 tight budget and $350–580 more complete. Different inclusions explain the gap.
- 29-gallon complete freshwater example from Petco: about $641 including tank, stand, fish, food, filter, lighting, test kit, décor, maintenance tools and recurring filter cartridges.
- API Freshwater Master Test Kit: $38.99 (PetSmart) / $39.99 (Petco) observed.
- Tetra 6-in-1 strips: $9.99 promo / $12.99 regular observed at PetSmart.
These values should be stored with their source and checked date. Do not present a sample total as “the average price” unless the underlying line-item sample has been verified and comparable.

## 7.5 Setup profiles
V1 should support:
- Freshwater community
- Freshwater planted low-tech
- Freshwater planted high-tech / CO₂
- Saltwater fish-only (FOWLR) estimate
- Reef estimate (show extra equipment and clearly mark estimate uncertainty)

If reliable marine/reef prices are not available, implement the calculator architecture but label marine profile `limited price coverage`; do not invent a full “market average” reef budget.

## 7.6 Item categories
Mandatory/strongly recommended:
- tank;
- lid/cover;
- stand/support (user can mark already owned; require load-safe warning);
- filtration + media;
- heater/temperature control where appropriate;
- thermometer;
- lighting;
- water conditioner;
- test kit (system-appropriate);
- substrate;
- cycling supplies;
- maintenance siphon/bucket/net;
- electrical safety/power strip/drip loops;
- food;
- plants/hardscape;
- livestock (optional and not added until user selects);
- salt/refractometer/RODI/return pump/skimmer/wavemakers for marine/reef as applicable;
- replacement media/reagents;
- electricity;
- water/salt/fertilizer/consumables.
Avoid implying medication must be purchased in advance. Optional emergency supplies should be labeled optional and context-dependent.

## 7.7 UX flow
**Screen 1 — Setup**
- system profile;
- tank dimensions or volume;
- unit (L / US gal);
- existing vs new setup;
- budget tier: budget / balanced / premium / custom.
- Show “estimate region: US (USD)” or user’s local custom mode.

**Screen 2 — Equipment checklist**
Grouped accordion:
- Tank & support
- Filtration
- Heating & lighting
- Water care & testing
- Substrate & hardscape
- Livestock/plants
- Maintenance
- Running costs
Each row:
- item;
- recommended spec (not brand endorsement);
- quantity;
- price band;
- user price override;
- owned checkbox;
- optional/required label;
- source/date tooltip.
Do not count owned items in purchase total, but show their replacement value separately if useful.

**Screen 3 — Results**
- upfront total: low / median / high;
- amount remaining vs budget;
- monthly and annual running estimate;
- itemized category totals;
- missing essentials checklist;
- cost sensitivity (what drives total);
- caveats and last price update;
- copy/share result (state-safe; no personal information).

## 7.8 Pricing data structure
```ts
type PriceObservation = {
  retailer: string;
  url: string;
  price: number;
  currency: "USD";
  region: "US";
  observedAt: string; // ISO date
  isSale: boolean;
  specKey: string;
};

type PriceCatalogItem = {
  id: string;
  category: string;
  label: string;
  specDescription: string;
  requiredForProfiles: string[];
  optionalForProfiles?: string[];
  unit: "each" | "kg" | "lb" | "L" | "gal" | "pack";
  observations: PriceObservation[];
  medianRegularPrice?: number;
  lowRegularPrice?: number;
  highRegularPrice?: number;
  salePrice?: number;
  priceConfidence: "verified" | "limited" | "estimate";
  sourceNotes: string;
  lastReviewedAt: string;
};
```

Data rules:
- Price catalog should be a versioned typed file or current CMS-managed mechanism, based on repository conventions.
- Do not put prices into existing equipment Sanity documents unless their current schema explicitly supports this and the source/region/date can be represented correctly.
- Existing equipment documents can supply product/equipment specifications and related content; the price snapshot can be separate.
- If future CMS management is needed, propose a `priceSnapshot`/`priceCatalog` schema with source provenance and review workflow, but do not add it without a documented need.
- User override takes precedence for that user’s calculation only; never write it to Sanity or analytics.

## 7.9 Cost calculation logic
### Startup
`startupTotal = sum(quantity × selectedPrice)` for items not marked owned.

Show low, median and high totals. Do not sum low prices for a product that lacks a low observation; fall back to median and mark limited.

### Monthly/annual recurring
Separate:
- consumables (food, conditioner, fertilizer, filter media/reagents);
- electricity;
- optional water/salt;
- replacement parts.

`annualRecurring = annualElectricity + annualConsumables + annualReplacementEstimate`
`monthlyRecurring = annualRecurring / 12`

Clearly distinguish “estimate” from “actual bills”.

### Electricity
For constant equipment:
`kWh/day = watts × hoursPerDay × dutyCycle / 100 / 1000`

`monthlyCost = kWh/day × (365/12) × pricePerKWh`

For heater:
- heater nameplate watts are maximum draw, not continuous consumption;
- require either measured average watts/kWh or a user-selected/entered duty cycle;
- show low/typical/high scenarios and assumptions;
- do not silently assume heater runs 100% or a universal duty cycle;
- room temperature, water temperature, lid, tank insulation, season and climate affect usage.
For filter/pump, default runtime 24h only when appropriate and editable. Light runtime is editable. Reef return pumps/wavemakers/chillers must be separate rows.

## 7.10 Budget planner acceptance
- Price source/date/region displayed.
- Sale price not mixed into regular median.
- Item list explains what is included in kits and avoids double-counting kit components.
- Owned items excluded from purchase subtotal.
- User can edit prices and quantities.
- Low/median/high totals remain internally consistent.
- Monthly/yearly cost uses 365/12 convention and exact formula.
- Heater usage uncertainty is visible.
- Tax/shipping are excluded unless user adds them.
- US prices never labeled local-market prices outside US.
- At least 25 unit tests, 15 UI/e2e scenarios, and 3 worked setup fixtures (10-gallon freshwater, 20-gallon planted low-tech, 55-gallon marine/reef with limited-data disclosure).

---

# 8. SHARED DATA & CODE ARCHITECTURE

## 8.1 Repository audit first
Before coding, inspect:
- current routes and existing tool inventory;
- `/problems/diagnose` implementation;
- existing tool page shell and metadata;
- Sanity schemas, clients, GROQ queries and published perspective;
- species detail query and compatibility logic/tests;
- problem queries and field coverage;
- existing analytics;
- current validation/form libraries;
- current test setup (unit/component/e2e);
- scripts and package manager.
Read the project specs if present:
- `AQUAMIND_WEB_05_TOOLS_SEO_ARCHITECTURE.md`
- `AQUAMIND_WEB_06_PROBLEMS_DIAGNOSIS_ARCHITECTURE.md`
- `AQUAMIND_WEB_07_ANALYTICS_GROWTH_SYSTEM.md`
- database taxonomy/schema review and current-state report.
Do not assume file paths or package versions; verify.

## 8.2 Suggested architecture (adapt to existing conventions)
```text
app/
  problems/
    diagnose/                 # extend existing SOS experience
  tools/
    fish-compatibility-checker/
    aquarium-water-test-interpreter/
    aquarium-setup-cost-calculator/
components/
  tools/
    shared/
    sos/
    compatibility/
    water-interpreter/
    budget-planner/
lib/
  tools/
    shared/
      units.ts
      validation.ts
      result-priority.ts
    sos/
      rules.ts
      engine.ts
      types.ts
    compatibility/
      types.ts
      engine.ts
      sanity-query.ts
    water-interpreter/
      types.ts
      conversions.ts
      profiles.ts
      interpreter.ts
      ammonia-freshwater.ts
    budget/
      types.ts
      price-catalog.ts
      calculator.ts
      electricity.ts
tests/
  tools/
```
Use the current repository architecture if it differs; do not create redundant directories if equivalent abstractions exist.

## 8.3 TypeScript rules
- Strict types; avoid `any`.
- Core logic pure and independently testable.
- No browser-only APIs in Server Components.
- Keep interactive state in small Client Components.
- Query Sanity server-side with existing client/cache patterns.
- Do not expose `SANITY_API_TOKEN` or write tokens to client bundles.
- Do not add dependencies unless an existing library cannot satisfy the requirement and the justification is documented.
- Validate query params and all user input.
- Avoid `NaN`, Infinity, negative dimensions, zero denominator, overflow and unsupported units.
- Use stable IDs/slugs, not array indices, for species and result cards.

## 8.4 Performance
- Fetch minimal GROQ projections.
- Cache published species list appropriately using existing Next/Sanity cache conventions.
- Do not fetch 218 full rich-text bodies into a selector.
- Debounce search; no request per keystroke if cached data can be filtered locally.
- Do not use a large client-side bundle for static explainer content.
- Preserve Sanity CDN image behavior; do not route Sanity images through Vercel `/_next/image`.
- Lazy-load below-fold noncritical content; avoid lazy-loading an actual LCP element.
- Measure bundle size and avoid hydration-heavy UI.

## 8.5 Error handling
- Sanity unavailable: tool page and core static copy still render; show “species data temporarily unavailable” and retry.
- Missing species values: `unknown` factor, never default pass.
- Invalid reading: inline field error and retain other values.
- Price catalog missing/stale: show estimate/limited coverage and user price edit; do not invent.
- Share/copy failure: toast/error feedback, no false success.
- No match in SOS: safe general checks and route to browse problems, no fabricated result.

---

# 9. SEO & INTERNAL CONNECTIVITY

## 9.1 Internal graph
Every tool should connect contextually:
- SOS → canonical Problem → relevant Water Interpreter / tool / species/equipment / article.
- Compatibility → selected species profiles + relevant stocking/community articles + related problems.
- Water Interpreter → relevant species, cycling/water quality problems, water-change calculator, articles.
- Budget Planner → existing equipment records, beginner setup articles, cycling checklist, electricity calculator if already present.
Only link to routes that exist and are verified.

## 9.2 Structured data
- Use existing Article/Breadcrumb/Organization infrastructure.
- Do not add Product schema for the tool itself.
- Use `SoftwareApplication` only if the page genuinely qualifies and the existing structured data policy supports it; otherwise no schema beyond Breadcrumb/Article where appropriate.
- FAQ structured data only when visible, genuinely useful FAQ content and current Google policy support it.
- No fabricated ratings/reviews.

## 9.3 Indexation and content quality
- Each tool has unique explanatory content and actual functionality.
- No generated indexable result pages for arbitrary values.
- Avoid keyword stuffing and boilerplate pages.
- Tool UI must be functional, not a mockup.
- Show source, assumptions and data coverage to build trust.

---

# 10. ACCESSIBILITY, PRIVACY & SAFETY

## 10.1 Accessibility
- Target WCAG 2.2 AA where practical.
- Semantic headings and labels.
- Full keyboard navigation, visible focus, Escape behavior for dialogs.
- Accessible combobox/listbox for species selection.
- `aria-live` result updates.
- Status is text + icon, not color only.
- Minimum touch targets consistent with existing design.
- Reduced motion.
- Check contrast, mobile zoom, screen reader labels.
- No inaccessible custom slider unless existing accessible component is used.

## 10.2 Privacy
- No account/backend required for V1.
- Store state in component or URL only if user chooses share/restore.
- Never send custom readings, free-text notes, exact budget edits or raw symptom answers to analytics.
- No Sanity write from browser.
- Do not add tracking beyond existing consent policy.

## 10.3 Animal welfare safety
- Safety copy must be evidence-backed and reviewed.
- No definitive disease diagnosis.
- No medication selection/dosing.
- No blind salt/chemical recommendation.
- No rapid pH manipulation.
- Never suggest fish stocking based only on volume or “one inch per gallon”.
- Clearly distinguish freshwater vs marine/reef.
- If a scenario may be urgent, prioritize safe action and professional help over SEO content.

---

# 11. TEST PLAN & AUTONOMOUS FIX LOOP

OpenCode must implement, run, inspect, fix and rerun until all newly introduced issues are resolved. Do not stop at a successful build if the UI or logic is broken.

## 11.1 Required local port
The task explicitly requires testing at:
**`http://localhost:3001`**

Use the existing package manager/script. For Next.js dev server, adapt command as appropriate, e.g.:
```bash
npm run dev -- --port 3001
```
If the project uses another script, inspect `package.json` first.

Rules:
- Check whether port 3001 is already occupied before starting.
- Do not kill an unrelated process. If occupied, identify it and stop/report or use a safe project-owned process; user specifically requested port 3001, so do not silently switch ports.
- Keep server running while browser tests are executed.
- Test the actual rendered UI at localhost:3001, not only unit functions.
- Also run a production build and, if possible, serve the built app on 3001 for production-mode smoke testing after dev testing.

## 11.2 Automated tests
Use current test stack; do not add another framework unnecessarily.

### Unit tests
SOS:
- urgent branch;
- missing readings;
- one fish vs multiple fish;
- new tank;
- recent water change;
- no matching rule;
- rule ranking;
- no unsupported confidence.
Compatibility:
- hard conflicts;
- range overlap;
- unknown fields;
- tank footprint;
- predator-prey;
- school count;
- multi-species conflict.
Water:
- conversions;
- pH/temp range;
- ammonia calculation;
- saltwater guard;
- invalid values;
- cycling context.
Budget:
- price median and sample count;
- sale exclusion;
- owned items;
- kit double-count prevention;
- recurring cost;
- heater duty-cycle;
- monthly/yearly reconciliation;
- custom currency/price.

### Component/UI tests
- validation and error messages;
- reset/edit/back;
- empty/loading/error/partial data;
- accessible labels and result announcement;
- responsive states;
- no accidental navigation/submit.

### E2E/browser tests
At minimum:
1. `/problems/diagnose`: complete urgent scenario and nonurgent scenario.
2. Compatibility: search/select 2 species, input tank context, inspect explanation and unknown-data notice.
3. Compatibility: 3 species with a hard conflict; result must show conflict.
4. Water interpreter: enter freshwater readings and get contextual results.
5. Water interpreter: saltwater path does not use freshwater ammonia formula.
6. Budget: select 20-gallon low-tech setup, mark items owned, edit price, verify totals.
7. Budget: stale/limited price notice.
8. Mobile viewport: all four flows with no horizontal overflow.
9. Keyboard-only critical path for all tools.
10. Direct route load, refresh, browser Back/Forward where state is URL-backed.
11. Sanity failure fallback.
12. No console errors, hydration errors, unhandled promise rejections or broken internal links.

## 11.3 Regression gates
Run:
- focused tests;
- full existing test suite;
- `tsc` / typecheck;
- lint;
- build;
- `git diff --check`;
- existing SEO checks;
- existing route/sitemap checks;
- accessibility scan if project has axe tooling;
- browser smoke on localhost:3001.

Project has documented historical baseline failures (including a `search.test.ts` suite import error and several known failures). Re-run baseline/compare; do not mislabel known baseline failures as new, but do not conceal them. Final report must list exact failing tests and evidence. All new/changed tests must pass.

## 11.4 Autonomous fix loop
Repeat:
1. Run the smallest relevant test.
2. Inspect failure output/trace/console.
3. Identify root cause; do not patch symptoms blindly.
4. Fix.
5. Re-run focused test.
6. Re-run affected module tests.
7. Re-run all four tool flows.
8. Re-run typecheck/lint/build.
9. Re-run localhost browser suite.
Stop only when:
- all newly added tests pass;
- all four tools work end-to-end;
- no new console/runtime/hydration/accessibility failures;
- build/typecheck/lint pass;
- remaining failures are confirmed baseline and documented;
- or a stop condition requires user decision.

---

# 12. IMPLEMENTATION PHASES

## Phase 0 — Read-only audit
- Record git status/branch/worktrees; preserve all changes.
- Verify production main and current project state.
- Read current tool/problem/database architecture and actual source files.
- Inspect Sanity schemas/query/client/published perspective.
- Inspect analytics/consent and existing UI components.
- Inventory existing tools and route collisions.
- Write `report/aquarium-utility-suite/PHASE_0_AUDIT.md`.
- Do not code until architecture overlap is resolved.

## Phase 1 — Shared foundation
- Create shared typed utility primitives, status states, source citations and tool shell only where missing.
- Add route metadata and SEO content skeleton.
- Add common unit/test helpers.
- Validate design with one representative screen before implementing all four.

## Phase 2 — Fish Compatibility Checker
- Connect published Sanity species query.
- Implement typed cache/projection.
- Build selector, tank context, result matrix.
- Implement deterministic rule engine.
- Add coverage/unknown states and source links.
- Test against real Sanity data and curated fixtures.

## Phase 3 — Water Test Interpreter
- Implement parameter types, units/conversions and profile selection.
- Implement contextual reading cards.
- Implement freshwater ammonia calculation only with supported basis and test fixtures; saltwater guard.
- Add related resources and safety notices.

## Phase 4 — Aquarium SOS
- Extend existing diagnosis engine.
- Build symptom/context/reading flow.
- Add curated rule set and safe-first responses.
- Link to existing Problem pages/tools.
- Confirm no duplicate diagnosis route/logic.

## Phase 5 — Budget Planner
- Implement typed price snapshot and price provenance.
- Audit and seed initial US price observations with sources/date.
- Build setup profiles, checklist, owned/custom items, low/median/high results.
- Implement recurring costs and transparent electricity calculation.
- Ensure kit contents are not double-counted.
- Mark marine/reef data limited if not fully researched.

## Phase 6 — Integration & SEO
- Connect tools to existing articles/problems/species/equipment.
- Verify canonical, robots, metadata, sitemap and internal links.
- Add noindex policy for stateful result URLs.
- Add analytics events using existing system and privacy policy.

## Phase 7 — QA and production-build readiness
- Start app on localhost:3001.
- Run all automated and browser tests.
- Run responsive/accessibility/performance checks.
- Autonomous fix loop.
- Run production build.
- Serve built app locally and smoke test on port 3001 if possible.
- Save evidence and final report.

## Phase 8 — Preview candidate
- Create isolated feature branch/worktree from current main.
- Preserve unrelated worktrees and changes.
- Push branch normally and obtain Preview if project credentials allow.
- Verify Preview route behavior and no regressions.
- Do not merge or deploy production in this task.

---

# 13. ACCEPTANCE / DEFINITION OF DONE

The task is complete only when all are true:

### Product
- Four tools implemented and connected to current AquaMind IA.
- SOS extends existing diagnosis.
- Compatibility reads published Sanity species data.
- Water interpreter supports correct units/context and safe interpretation.
- Budget planner itemizes setup and recurring costs with source/date/region.

### Data integrity
- No fabricated Sanity data.
- Missing values show unknown/limited.
- No new schema or migration without explicit documented need.
- Price data has source, region, currency, observation date and price type.
- No false “global average” or stale unlabelled market price.

### UX
- Mobile/desktop usable.
- Responsive at 320px and above.
- Keyboard accessible.
- Results explain why and what next.
- Loading/error/empty/partial states complete.

### Engineering
- Pure logic covered by tests.
- Sanity client/token security preserved.
- No new dependencies unless approved.
- No Sanity images routed through Vercel `/_next/image`.
- No hydration/console/runtime errors in test flows.

### Validation
- Localhost test at `http://localhost:3001` completed with evidence.
- Focused and new tests pass.
- Typecheck/lint/build pass.
- Existing baseline failures documented and no new failures introduced.
- SEO/canonical/sitemap checks pass.
- Preview candidate validated where access permits.

### Delivery
Create:
- `report/aquarium-utility-suite/PHASE_0_AUDIT.md`
- `report/aquarium-utility-suite/IMPLEMENTATION_REPORT.md`
- `report/aquarium-utility-suite/QA_MATRIX.md`
- `report/aquarium-utility-suite/evidence/` with logs, screenshots, test results, local server/port verification and Preview metadata.
Final report must include branch/commit, Preview URL, exact routes, test counts, known baseline failures, price-data freshness/coverage, Sanity data coverage, limitations and recommendation.

**No production merge/deploy without separate approval.**

---

# 14. STOP CONDITIONS
Stop and report before proceeding if:
- current repository/worktree state is unexpected or user changes may be at risk;
- existing route/tool behavior would be replaced destructively;
- a Sanity schema/data migration is required;
- price data cannot be sourced reliably enough to label;
- compatibility requires fabricated care fields;
- emergency advice cannot be supported by sources;
- Vercel/Preview access is blocked and reliable validation is impossible;
- a production deployment or credential is required.

Do not ask the user to paste Sanity/Vercel/GitHub tokens. Use existing authorized environment or provide manual steps.

---

# 15. RESEARCH REFERENCES / CITATION NOTES

Use sources as evidence and preserve attribution in the report/content:
1. Sanity GROQ and references docs — query existing structured species documents and dereference relationships.
2. FishBase — taxonomy, scientific identity, distribution and biological/ecological data; not a complete aquarium compatibility verdict.
3. Seriously Fish — aquarium-specific profiles including footprint, temperature, pH, hardness, social needs and community suitability.
4. Merck Veterinary Manual — aquarium fish management and environmental water-quality issues; use for safety context, not blanket aquarium targets.
5. UF/IFAS — ammonia/TAN interpretation, biofilter and ammonia chemistry.
6. Emerson et al. 1975 — freshwater ammonia equilibrium formula; validate before use.
7. API test kit instructions — parameter/test basis and measurement method.
8. PetSmart/Petco product pages and setup cost references — dated US price observations only.

When finalizing, OpenCode should add the exact source URLs and access dates to the report for each safety rule and each price observation. Avoid long copyrighted excerpts; paraphrase and cite.

---

## OpenCode instruction
Implement this specification as a careful, integrated feature set. First audit; then develop in isolated worktree; run at `localhost:3001`; test all flows; fix every newly introduced bug; build production; validate Preview where possible; produce evidence. Do not claim “production-ready” based only on build success. Do not merge or deploy production in this task.
