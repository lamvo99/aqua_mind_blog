# Feature Implementation Report — 2026-12-09

**Scope:** implement the approved P0/P1 feature plan from `FEATURE_GROWTH_PLAN_2026-12-08.md`, excluding the Water Log / Cycle Tracker (already built in another project, explicitly out of scope).  
**No automatic article publishing was added.**

---

## 1. Implemented

### Positioning and discovery

- Homepage rewritten around the workflow: **Diagnose → Plan → Stock → Calculate**.
  - New H1: “Diagnose, plan, and stock your aquarium — in one place.”
  - Primary CTAs: Diagnose a problem / Plan my tank / Browse the database.
  - “Start with what you see” cards: SOS, Algae Identifier, Filter Finder, Water Test Interpreter.
  - Live database counts and curated video count.
  - “Watch the actual builds” video strip.
  - Printable beginner checklist link.
- Top navigation now includes **Videos**; database dropdown, tools, problems, finder and search remain.
- Tools index grouped into Diagnose & identify / Plan & stock / Water & chemistry / Light, flow & budget, with quick paths and Tank Context.

### Tank Context and units

- New local-only `TankContextProvider` / `useTankContext`:
  - tank volume, tank type, unit preference;
  - no account, no server, no cloud sync;
  - persisted in browser localStorage.
- `TankContextBar` on tool layouts, tools index, Setup Planner and Finder.
- `VolumeField` respects L/gal preference while keeping calculations in litres.
- Tank context prefill in Water Change, Pump Flow, Lighting, Dosing, Salt Mixing, Reef Dosing, Filter Finder, Stocking Review, Compatibility Checker, Setup Cost, Setup Planner and Finder.
- Dual units in database detail pages: cm/in, L/gal, °C/°F; equipment flow L/h + gph and tank sizes L + gal.

### Tool landing pages / SEO

- `CalculatorLayout` now supports:
  - Tank Context;
  - long-form sections;
  - FAQ accordions;
  - `WebApplication`, `FAQPage`, `HowTo`, `BreadcrumbList` JSON-LD;
  - last-updated date.
- Added a versioned `lib/tool-content.ts` with explanations and FAQs for 16 tools (existing + new).
- Exact-intent titles/H1s:
  - Aquarium Stocking Calculator
  - Aquarium Fish Compatibility Checker
  - Aquarium Water Change Calculator
  - Aquarium CO2 Calculator
  - Aquarium Filter Flow Rate Calculator
  - Aquarium Fertilizer Dosing Calculator
  - Saltwater Mixing Calculator
  - Reef Dosing Calculator: Calcium, Alkalinity & Magnesium
  - Aquarium Water Test Results Interpreter
- Dynamic tool OG route: `/tools/og?title=...`; used by new tools and Filter/Algae.

### New tools

| Tool | Route | What it does |
|---|---|---|
| Multi-species Stocking Planner | `/tools/stocking-planner` | Add species, counts, tank/flow; screens minimum tank, footprint, group size, temperature/pH overlap, adult-length density and known bioload data. Shareable/local. |
| Plant Finder | `/tools/plant-finder` | Light/CO₂/experience/placement → ranked plant database results with reasons. |
| Heater Size Calculator | `/tools/heater-calculator` | Volume, room/target temperature, covered/open → wattage range + caveats. |
| Snail Identifier | `/tools/snail-identifier` | Shell-shape triage for bladder/pond, ramshorn, trumpet, apple, nerite and assassin snails. |
| Maintenance Schedule Generator | `/tools/maintenance-schedule` | Tank/stocking/filter → daily/weekly/biweekly/monthly routine + `.ics` download + print. |
| Test Strip Decoder | `/tools/test-strip-decoder` | Generic test-strip bands for ammonia/nitrite/nitrate/pH/GH/KH + next steps. |

Each has description, disclaimer, HowTo steps, FAQ, related links and schema.

### Video hub

- New `/videos` with 12 curated AquaMind YouTube builds, category filters, thumbnails, links to related tools/articles, and `VideoObject` schema.
- Homepage video strip.
- `i.ytimg.com` added to Next image remote patterns.

### Request-a-topic loop

- `ContentRequestForm` on search no-results and 404.
- `POST /api/content-requests` with validation, honeypot, in-memory rate limiting and a Sanity `contentRequest` document (draft-like operational request, not public content).
- New `contentRequest` Sanity schema with status workflow.

### Trust / retention

- New `/methodology` editorial standards page: data compilation, review meaning, corrections, AI policy, health/safety limits.
- New `/checklist` printable beginner aquarium checklist, with print action and newsletter CTA.
- About page links to methodology.
- Footer links to Videos, Checklist and Methodology.
- Cookie policy updated to describe Vercel Analytics (cookieless), not Google Analytics.
- PWA manifest updated; service worker caches new tools.
- Vercel Analytics component + provider attached to the existing provider-neutral analytics interface.

### Compare permalinks

- Database compare modal now has “Copy link”.
- New `/compare?type=...&a=...&b=...` page (noindex) renders a shareable comparison from actual database entries.
- Compare added to the database dropdown.

---

## 2. Files changed (main areas)

- `app/page.tsx`, `app/layout.tsx`, `app/tools/page.tsx`, `app/sitemap.ts`, `app/manifest.ts`, `app/sw.js/route.ts`
- `lib/tank-context.tsx`, `lib/units-format.ts`, `lib/tool-content.ts`, `lib/tool-data.ts`, `lib/videos.ts`
- `app/components/tools/TankContextBar.tsx`, `VolumeField.tsx`, `StockingPlanner.tsx`, `PlantFinder.tsx`, `HeaterCalculator.tsx`, `SnailIdentifier.tsx`, `MaintenanceSchedule.tsx`, `TestStripDecoder.tsx`
- New routes: `app/videos`, `app/methodology`, `app/checklist`, `app/compare`, six new tool routes, `app/tools/og`
- `app/api/content-requests/route.ts`, `app/components/ContentRequestForm.tsx`
- `app/components/AnalyticsProvider.tsx`, `app/components/PrintButton.tsx`
- `sanity/schemaTypes/contentRequest.ts`, `sanity/schemaTypes/index.ts`
- Tests: `tests/growth-features.test.ts`, `tests/growth-tools-ui.test.tsx`, `tests/content-requests.test.ts`, plus updates to sitemap/navigation/homepage regression tests.

---

## 3. Verification

| Check | Result |
|---|---|
| `npx tsc --noEmit` | pass |
| `npx eslint` | pass |
| `npm run build` | pass |
| Full Vitest | **930/930 pass**, 79 files |
| Local production smoke | pass, **609 sitemap URLs** |
| New routes sampled | all 200 |
| New tool pages | one H1, FAQPage/HowTo/WebApplication schema |
| `/videos` | VideoObject schema present |
| `/compare` | 200 with actual database entries |
| Production smoke (`https://www.aquamind.life`) | pass, **609 sitemap URLs** |
| Production new routes | `/videos`, `/methodology`, `/checklist`, six new tools, `/compare` all 200 with `%s \| AquaMind` titles |
| Production Lighthouse | 1.00 accessibility / best-practices / SEO on `/`, `/videos`, `/tools/stocking-planner`, `/tools/maintenance-schedule` |
| Production analytics | `_vercel/insights/script.js` loaded, `window.vam = "production"`, event bridge attached |
| Content-request API | `POST /api/content-requests` with empty body returns 400 |

Commit: `25bfd31` on `main`, deployed to `https://www.aquamind.life`.

---

## 4. Known limitations / follow-ups

- Water Log / Cycle Tracker is intentionally not implemented here.
- Tank Context is local-only; clearing browser data loses it. No account/cloud sync.
- Test-strip decoder uses generic bands, not brand-specific colour charts.
- Stocking Planner is a screening checklist, not a safe-fish-count calculator; only 13 species currently have a published bioload class.
- Video hub uses 12 curated videos; the channel has more and can be expanded.
- Vercel Analytics only reports on Vercel; local runs no-op.
- The 150-video channel and the new tools should be added to the next content/SEO iteration (backlinks, embeds, transcripts).
