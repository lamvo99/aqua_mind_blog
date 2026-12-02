# Phase 0 — Aquarium Utility Suite Audit

**Date:** 2026-11-29
**Project:** AquaMind Blog (`aquamind.life`)
**Production base:** `e4234d1cb8713ad503a7a29439df1ff439196ab4` (`origin/main`)
**Implementation worktree:** `tmp/utility-suite-2026-11-29`
**Branch:** `feat/aquarium-utility-suite-2026-11-29`

---

## 1. Repository and worktree state

- `origin/main` was `e4234d1` when the worktree was created.
- Root checkout was already dirty (958 entries) and was not touched.
- Existing worktrees (active/core, SEO, CWV, Sanity image, release, wave1) were not modified.
- New isolated worktree created from `origin/main`; no reset/clean/stash.

---

## 2. Existing routes and tools

Existing tool routes found under `app/tools/`:

`aquarium-calculator`, `aquarium-volume`, `co2`, `compatibility-checker`, `diagnostic`, `dosing`, `lighting`, `pump-flow`, `reef-dosing`, `salt-mixing`, `stocking`, `water-change`.

Existing diagnosis route: `app/problems/diagnose/page.tsx`.

**Decision:**

- Retain `/tools/compatibility-checker` as the canonical compatibility page (do not create a duplicate `/tools/fish-compatibility-checker`).
- Extend `/problems/diagnose` in place (no duplicate `/aquarium-sos` engine or route).
- Add new canonical routes:
  - `/tools/aquarium-water-test-interpreter`
  - `/tools/aquarium-setup-cost-calculator`

---

## 3. Existing diagnosis system

- `app/problems/diagnose/page.tsx` fetched problems with `_id, title, slug, category, excerpt, pt::text(symptoms)` and rendered `DiagnosisWizard`.
- `lib/diagnosis.ts` implemented a keyword/symptom matcher over problem symptoms text.
- No structured SOS rule model, urgency classification, context predicates, safe-first actions, water-reading inputs or uncertainty labels existed.
- The existing route and problem links were preserved; the page now renders the new `AquariumSos` flow using the same canonical problem records.

**Decision:** deterministic, reviewed rule set in `lib/tools/sos/rules.ts`; no Sanity schema change. Problem pages remain the canonical guides.

---

## 4. Existing compatibility system

- `/tools/compatibility-checker` used `CompatibilityChecker` and `lib/calculators/compatibility.ts`.
- The old engine compared temperature, pH, GH, temperament, `compatibleSpecies` and a 1-inch-per-gallon capacity check.
- The audit in the supplied spec reported `compatibleSpecies` populated on only 2/218 records and `incompatibleSpecies` on 2/218; a compatibility engine must not depend on those alone.
- Species schema already contains `sizeCm`, `tankSizeMinL`, `minTankLengthCm`, `minTankWidthCm`, temperature, pH, GH, temperament, waterType, waterZone, schooling, diet, isPredator, reefCompatibility, compatible/incompatible/predatorPrey/related fields.

**Decision:** new pure engine in `lib/tools/compatibility/engine.ts` using care fields + curated overrides + unknown states; route preserved; no schema migration.

---

## 5. Sanity usage

- Existing public client: `lib/sanity.ts` (`@sanity/client`, `useCdn: true`) — no write token in the browser.
- Published queries exclude drafts with `!(_id in path("drafts.**"))` in the new queries.
- New compatibility/water queries fetch only selector/care fields, not `knowledgeBody`.
- No Sanity content or schema was changed.

---

## 6. Problems and analytics

- Problem records expose symptoms/causes/check/action fields, but the supplied audit said structured triage fields were largely empty. SOS rules therefore carry reviewed safe actions and source references locally and only link to a canonical problem when the title matches.
- Existing analytics provider is a safe no-op until `window.__AQUAMIND_ANALYTICS__` is attached; no raw readings, free text or budget edits are sent.
- No analytics provider or consent behaviour was changed.

---

## 7. Testing baseline

- Full suite baseline: **5 known failures + `tests/search.test.ts` import error** (same as previous releases).
- No Playwright dependency exists in the project; browser validation used the authenticated browser/CDP at the required `http://localhost:3001`.
- Vitest + Testing Library are already available; no new dependency was added.

---

## 8. Scope decisions

- No Tank Builder / Tank Passport.
- No new diagnostic engine outside `/problems/diagnose`.
- No automatic AI diagnosis, medication advice or unsupported safety claims.
- No schema migration or fabricated species fields.
- Budget prices are a dated US/USD planning snapshot with source/date/price type; no live scraping.
- No production merge/deploy in this task.
