# AquaMind Feature & Growth Audit — 2026-12-08

**Scope:** features, UX, positioning, SERP visibility, competitor gaps, user demand, and a prioritized implementation plan.  
**Out of scope for this plan:** writing new articles (the owner will handle content later).  
**Method:** live Chrome/browser audit of AquaMind, Google Search, Google Trends, Google autocomplete, the AquaMind YouTube channel, and competitor sites; HTTP/search fallback where sites blocked the browser.  
**No code was changed for this audit.**

---

## 1. Executive summary

AquaMind already has more **integrated functionality** than most aquarium content sites:

- 16 tools (setup planner, aquarium calculator, volume, water change, CO₂, dosing, reef dosing, pump/flow, salt mixing, lighting, stocking review, compatibility checker, filter finder, algae identifier, water test interpreter, setup cost).
- 419-entry database (217 fish, 62 plants, 44 corals, 57 invertebrates, 46 equipment, 42 problems).
- Problem SOS symptom triage, 4 learning paths, 9 collections, 5 hubs, 9 style guides, 10 inspiration entries.
- Search, wiki, compare, PWA/offline, newsletter, comments, author page, dark mode.

The problem is **not a lack of features**. It is that:

1. The homepage and navigation sell “articles/blog”, not the integrated workflow.
2. Tool pages are thin, generic, and not ranking for the queries they should own.
3. There is no persistent “tank context”, so users re-enter tank data in every tool.
4. There is no cycle/water log, multi-species stocking planner, plant finder, heater calculator, snail identifier, or maintenance schedule.
5. The 150-video YouTube channel is almost completely absent from the website.
6. There is no community/UGC, no request-a-topic loop, and no methodology/trust page.
7. AquaMind is absent from the top 10 for nearly every core database/tool query; dedicated calculators, Reddit, AI Overviews and video dominate.

**Positioning recommendation:** stop presenting AquaMind as another aquarium blog. Present it as the **integrated aquarium decision system**:

> “Diagnose the problem. Plan the tank. Stock it safely. Keep it stable.”

That is a reason to visit that Fishkeeping World, Tankarium, Practical Fishkeeping and Seriously Fish do not offer in one place.

---

## 2. What AquaMind has today (verified live)

### 2.1 Tools

| Tool | Route | What it does |
|---|---|---|
| Setup Planner | `/setup-planner` | 3-question tank plan by tank type |
| Aquarium Calculator | `/tools/aquarium-calculator` | All-in-one volume, substrate, stocking, water, CO₂, light; share URL |
| Aquarium Volume | `/tools/aquarium-volume` | Tank volume |
| Water Change | `/tools/water-change` | Change volume and parameter impact |
| CO₂ Estimator | `/tools/co2` | Dissolved CO₂ from KH/pH |
| Dosing | `/tools/dosing` | Fertilizer/medication dosing |
| Reef Dosing | `/tools/reef-dosing` | Ca/Alk/Mg by brand |
| Pump & Filter Flow | `/tools/pump-flow` | Flow/turnover |
| Salt Mixing | `/tools/salt-mixing` | Marine salt batch |
| Lighting | `/tools/lighting` | LED watts/lumens |
| Stocking Review | `/tools/stocking` | Adult size, footprint, group, filtration screening |
| Compatibility Checker | `/tools/compatibility-checker` | 2–8 species care/conflict comparison |
| Filter Finder | `/tools/filter-finder` | Filter type, flow, media, maintenance |
| Algae Identifier | `/tools/algae-identifier` | Visual algae triage |
| Water Test Interpreter | `/tools/aquarium-water-test-interpreter` | Readings by system/stage/species |
| Setup Cost Planner | `/tools/aquarium-setup-cost-calculator` | Setup/running cost |

### 2.2 Data and discovery

- Fish 217, plants 62, corals 44, invertebrates 57, equipment 46, problems 42.
- Database filters, ranges, URL state, compare up to 4.
- Wiki 419 cross-type entries.
- Species detail: care parameters, overview, adult size, behavior, tank requirements, water, feeding, compatibility, common problems, verdict, predator/prey, suitable plants/equipment, related problems/articles.
- Search page with type filters; global search modal; popular searches/quick links.
- 4 learning paths; 9 collections; 5 knowledge hubs; 9 style guides; 10 inspiration entries.

### 2.3 Retention/trust surfaces

- PWA manifest + service worker caching tools/offline shell.
- Newsletter double opt-in; comments; local likes/bookmarks.
- Author page `/authors/xing-zhuang`; Organization/Person/Article/FAQ/Taxon/Product/WebApplication schema.
- Dark mode; social profiles; About page.

### 2.4 What is missing in the current UI

- **Database is not in the top navigation.** Only footer/Discover.
- Homepage hero says “Aquascaping guides for a healthier aquarium”; tools/database are below featured articles/categories.
- Tools are a flat 16-card grid with no grouping/search.
- No unit toggle (L/gal, cm/in, °C/°F). US is the largest GSC country.
- No shared tank context across tools.
- Tool pages have description/disclaimer, but almost no explanatory content, examples, FAQ, or tool-specific schema.
- No video hub despite 150 YouTube videos.
- No “request this species/topic” when search returns nothing.
- No methodology/editorial policy/sources page.
- No cycle/water log, multi-species stocking planner, plant finder, heater calculator, snail identifier, maintenance schedule, compare permalinks, or test-strip decoder.

---

## 3. Competitor feature audit

| Site | What they have that AquaMind does not | What AquaMind has that they do not | Threat |
|---|---|---|---|
| **Seriously Fish** | 1,821 species; classification/order/group/distribution; glossary; contribute; profile completeness; “Ask the people who keep these fish”; unit toggle; account/admin | Integrated tools, problem SOS, calculators, finder, videos, PWA | High authority/data breadth |
| **Practical Fishkeeping** | Magazine/news, reviews, reader tanks, competitions, newsletter/login, 7,535 URLs | Free tools/database, no ads, diagnostic workflow | High brand/editorial |
| **Tankarium** | 396 posts, “best X” buyer guides, product reviews, species guides, 413 URLs | Tools, database, diagnostics, no affiliate bias | High commercial intent |
| **Aquarium Co-Op** | Store, forum, YouTube, membership, live fish, strong founder brand | Integrated care database/tools, no commerce | High community/video |
| **Buce Plant** | Plant store, plant collections, guides, BuceLetter | Free tools/database, diagnostics | High plant/commercial |
| **Fishkeeping World** | “Best X” roundups, comparison tables, product picks, affiliate links | Diagnostic tools, database, no affiliate bias | High affiliate/SEO |
| **AqAdvisor** | Stocking calculator with bioload/filtration/warnings; species DB | Modern UI, broader care/tools, problem solver, plants/corals | High tool intent |
| **FishLore** | Forum, profiles, disease charts, calculators | Integrated database/tools, modern UX | High community |
| **Flowgrow** | Large plant database | Fauna/problem/tool integration | High plant data |
| **YouTube/Reddit** | Community, video, real experience | Structured data/tools, no noise | High engagement |

### What this means

- AquaMind cannot win by matching article volume or species count in the short term.
- It *can* win by being the **best integrated workflow**: diagnose → plan → stock → calculate → maintain, with real video evidence and no ads.
- The biggest feature gaps are **retention utilities** (tank context, cycle/water log, stocking planner, maintenance schedule) and **discovery assets** (tool landing pages, video hub, comparison permalinks, request loop).

---

## 4. Live SERP audit

Google searches run with `hl=en&gl=us`. Positions vary by personalization/locale; this is directional.

| Query | Who ranks / SERP features | AquaMind in top 10? |
|---|---|---|
| `aquarium fish database` | selectyourfish, FishBase, Maidenhead, Aqua-Fish.Net, FishLore; AI Overview; forums/shopping/videos | No |
| `aquarium plant database` | Flowgrow, Reddit, Dennerle, Tropica, IWGS; AI Overview | No |
| `aquarium stocking calculator` | dedicated calculators (aquariumstockingcalculator.com, AqAdvisor, aquariumstocking.com, app-aquatic), Reddit | No |
| `aquarium compatibility checker` | Reddit, RateMyFishTank, AqAdvisor, FishTankMath, ThinkFish | No |
| `aquarium algae identifier` | Green Aqua, Reddit algae guide, Buce Plant, algae guides; AI Overview | No |
| `aquarium problem solver` | generic troubleshooting articles, AI Overview, book results | No |
| `how to cycle aquarium` | AI Overview citing YouTube/Aquarium Co-Op, articles | No |
| `aquarium water parameters explained` | AI Overview citing YouTube/Buce Plant, articles | No |
| `aquarium filter calculator` | dedicated filter-flow calculators (FishTankMath, AquaStream, etc.) | No |
| `aquarium water change calculator` | dedicated water-change calculators | No |
| `aquarium light calculator` | dedicated PAR/lumen calculators | No |
| `aquarium co2 calculator` | dedicated CO₂ calculators | No |
| `aquarium cost calculator` | dedicated cost/volume calculators | No |
| `best aquarium filter 2026` | review/affiliate sites | No |
| `aquarium community forum` | Aquarium Advice, Aquarium Co-Op Forum, FishLore, Reef Central, Planted Tank | No |
| `aquarium cycling tracker` | cycling tracker apps/templates, forum threads | No |
| `aquarium fish identifier` | photo-ID apps (Picture Fish, Lens AI, etc.) | No |
| `aquarium plant identifier` | plant ID apps, Flowgrow, Reddit | No |
| `aquarium disease diagnosis` | disease diagnosis tools/charts, articles | No |
| `aquarium tank journal app` | Aquarium Log, Aquarimate, tracker apps, Reddit | No |
| `aquascaping inspiration` | gallery/inspiration sites, Reddit, guides | No |
| `aquarium setup planner` | Scape It, Build My Tank, AquariumLesson, TankBud; AI Overview | No |

### SERP pattern

1. **Tool queries are won by dedicated calculators**, not blog posts.
2. **AI Overviews** appear for most informational queries and cite YouTube, Buce Plant, Aquarium Co-Op, LiveAquaria, etc.
3. **Reddit/forums** dominate compatibility, algae, community and “what should I do” queries.
4. **Video results** appear for cycling, water parameters, algae, setup.
5. **Shopping/product results** appear for equipment/filter queries.
6. **AquaMind’s current tool URLs/titles are too generic** (`/tools/stocking` “Stocking Review”, `/tools/water-change` “Water Change Calculator”, etc.) for these SERPs.

### Brand search

- `aquamind`: dominated by pool automation, AquaMind OS pet-store software, influencer agency, underwater VR, etc.
- `aquamind aquarium`: an aquarium AI tracker app, a Bangkok aquarium shop, aquarium-store software, pet feeders; AquaMind appears lower/not at all.
- `aquamind.life`: AquaMind pages appear, and Google’s AI Overview correctly describes aquamind.life as an aquarium resource hub.
- **Implication:** generic “aquamind” is not winnable short-term. Win `aquamind.life`, “AquaMind aquarium database”, and topic/tool queries. Strengthen entity signals and consistent naming.

---

## 5. Demand and trend audit

### 5.1 Google Trends (US, 12 months, relative interest)

| Term | Relative average |
|---|---:|
| `betta fish` | 70 |
| `aquarium fish` | 62 |
| `aquarium plants` | 62 |
| `aquarium algae` | 18 |
| `shrimp tank` | 15 |
| `reef tank` | 15 |
| `aquascaping` | 5 |
| `aquarium cycling` | 3 |
| `aquarium stocking calculator` | too low to plot alone |

**Seasonality:** aquarium interest peaks March–April and rises again in December. Current December is moderate; spring is the acquisition window.

### 5.2 Rising related queries

- best aquarium fish for beginners
- aquascaping kit, dragon stone, seiryu stone
- java fern, aquarium co-op, modern aquarium
- chili rasboras, honey gourami, white cloud mountain minnows
- sponge filter, scarlet badis, least killifish
- mini reef tank, driftwood, paludarium

### 5.3 Autocomplete demand (selected)

- `aquarium plant ...`: holder, fertilizer, light, weights, substrate, food, seeds, glue, basket.
- `aquarium algae ...`: control, eaters, scraper, types, remover, bloom, scrubber, killer, eater fish, cleaner.
- `aquarium filter ...`: pump, system, floss, sponge, media, foam, cartridge, baffle, socks, pad.
- `aquarium water ...`: test kit, conditioner, pump, cloudy, changer, change pump, filter.
- `aquarium cycle ...`: chart, stages, starter, crash, explained, process, stuck on nitrites, time, graph, how long.
- `aquarium test ...`: kit, strips, strip chart, results, chart, machine.
- `aquarium heater ...`: 5/10/40/75 gallon, controller, watts per gallon.
- `aquarium snail ...`: trap, eggs, food, types, killer, lifespan, identification, infestation.
- `aquarium fish disease ...`: chart, diagnosis, pictures, white spots, treatments.
- `aquarium fish dying ...`: no reason, one by one, after water change, no symptoms, suddenly, overnight.
- `aquarium aquascape ...`: ideas, tools, styles, kit, rocks, supplies, inspiration.

**Product implication:** users want **decision tools and trackers**, not just definitions. The highest-demand gaps are algae control, cycle tracking, water-test interpretation/tracking, heater sizing, snail ID, plant selection, stocking/compatibility, and disease triage.

---

## 6. AquaMind’s real differentiators

These are true today and should be the marketing spine:

1. **One workflow, not scattered pages:** diagnose → plan → stock → calculate → maintain.
2. **Free and unbiased:** no affiliate product picks, no ads-first writing.
3. **Real first-hand builds:** 150 YouTube videos, 270 subscribers, recent reef/planted/betta/tidal builds.
4. **Local-first/private:** most tools run without an account.
5. **Offline/PWA:** tools can work offline.
6. **Care data + tools together:** species parameters feed compatibility, stocking, finder, filter, light and water tools.
7. **Diagnostic philosophy:** “what to check first / what not to do”, not generic “everything you need to know”.

**Positioning statement:**

> AquaMind is the free aquarium workspace that helps you diagnose the problem, plan the tank, stock it safely, and keep it stable — with real builds, not affiliate listicles.

---

## 7. Prioritized feature plan

### P0 — Fix the front door and make tools discoverable (1–2 weeks)

| # | Feature | Why | Concrete work | Success metric |
|---|---|---|---|---|
| P0.1 | Homepage repositioning | Current hero sells a blog; features are buried | New H1/subhead; primary CTAs Diagnose / Plan / Database; “Start with your problem” cards; popular tools; video strip; articles lower; trust counts | Home → tool/database CTR; bounce |
| P0.2 | Navigation restructure | Database missing from top nav; tools flat | Add Database dropdown, Tools grouped dropdown, Diagnose, Learn, Videos, Finder; visible search | Nav clicks to database/tools |
| P0.3 | Tool landing-page template | Tool pages are thin and not ranking | Add “What it does / How to use / Assumptions / Examples / FAQ / Related guides”; `WebApplication`, `FAQPage`, `HowTo`, `BreadcrumbList`; dynamic OG | Tool impressions/clicks; CTR |
| P0.4 | Exact-intent tool titles/H1s | Current titles don’t match SERP queries | Stocking → “Aquarium Stocking Calculator”; Compatibility → “Aquarium Fish Compatibility Checker”; Water Change → “Aquarium Water Change Calculator”; CO₂ → “Aquarium CO₂ Calculator”; Pump → “Aquarium Filter Flow Rate Calculator”; Test → “Aquarium Water Test Results Interpreter” | Ranking for exact tool queries |
| P0.5 | Unit switcher | US is largest GSC country; competitors have it | L/gal, cm/in, °C/°F; persist; dual units in care parameters | US/UK engagement |
| P0.6 | Shared tank context | Users re-enter tank size in every tool | Local-only tank volume/type; prefill tools; “Tank: 100 L community · Edit” bar; URL params | Tool completion rate |
| P0.7 | Video hub | 150 videos unused; video SERP/AI Overview demand | `/videos` with categories/filters; `youtube-nocookie` embeds; title/description/links; `VideoObject`; homepage strip | Video plays; time on site |
| P0.8 | Request-a-topic loop | Search dead-ends; no demand capture | “Can’t find it? Request a species/topic” on search no-results/404; store requests; show in admin later | Requests/week; content roadmap |
| P0.9 | Methodology/trust page | No visible editorial standards/sources | `/methodology`: data compilation, review, corrections, AI policy, sources, last reviewed; link from database/articles | Trust; E-E-A-T |
| P0.10 | PWA/tool polish | New tools not cached; manifest typo | Cache new tools; shortcuts (SOS, Filter, Algae, Water Log); fix manifest name; install prompt | Installs/offline use |
| P0.11 | Tool OG images | Tool shares lack tailored cards | `opengraph-image` for top tools | Social CTR |

### P1 — Own the workflow and retention (3–6 weeks)

| # | Feature | Why | Concrete work | Success metric |
|---|---|---|---|---|
| P1.1 | **Cycle Tracker / Water Log** | High-intent “cycle chart/stuck nitrites/water test log”; recurring use | Local-first log: date, ammonia, nitrite, nitrate, pH, temp, notes; chart; cycle stage; safe-to-add guidance; export/print; reminders; integrate Water Test Interpreter | Return visits; logs/week |
| P1.2 | **Multi-species Stocking Planner** | AqAdvisor dominates “stocking calculator”; current tool is a screen not a plan | Add species from DB, quantities, bioload %, filtration, footprint, compatibility warnings, share URL, save local | Tool sessions; shares |
| P1.3 | **Plant Finder** | “aquarium plants” high volume; plant DB underused | Light/CO₂/tank/placement/experience → ranked plants; compare; care links | Plant page entrances |
| P1.4 | **Heater Sizing Calculator** | “heater watts per gallon” demand; no tool | Volume, room temp, target, covered → watts + notes | Tool impressions |
| P1.5 | **Snail Identifier** | “snail identification/infestation” demand; cheap to build | Decision tree for bladder/ramshorn/trumpet/pond/assassin/nerite; pest vs beneficial; control | Tool usage |
| P1.6 | **Compare permalinks** | Compare exists but hidden/not shareable | `/compare?type=species&a=...&b=...`; share buttons on detail; curated top comparisons | Compare sessions; links |
| P1.7 | **Maintenance Schedule + .ics** | Users want reminders; no competitor content site offers it | Tank/stocking/filter → weekly/monthly tasks; download `.ics`; print | Downloads; return visits |
| P1.8 | **Test-strip decoder** | “test strip chart/results explained” demand | Brand/type/color → values; interpret; link to Water Log | Tool usage |
| P1.9 | **Lead magnet/email course** | Newsletter has ~1 subscriber; no owned audience | Real beginner checklist PDF + 7-day email course; newsletter CTA | Signups |
| P1.10 | **Privacy-friendly analytics** | No GA4/provider; can’t measure features | Vercel Analytics/Plausible + tool events; consent | Measurable funnel |

### P2 — Defensible moat (6–12 weeks)

| # | Feature | Why | Dependency |
|---|---|---|---|
| P2.1 | AI photo ID (fish/plant/algae) | Apps own “identifier” queries; strong differentiator | Vision API key/cost; rights |
| P2.2 | Ask AquaMind (RAG Q&A) | Users want answers, not pages; AI Overview threat | Content index/LLM key; citations |
| P2.3 | Community/UGC (reader tanks, tank of month, Q&A) | Reddit/forums dominate engagement | Moderation/storage |
| P2.4 | Full tank profiles/cloud sync/accounts | Retention; “My Tank” | Auth/DB; scope decision |
| P2.5 | Data breadth expansion | 217 fish/62 plants vs 1,821/knowledge bases | Curation/research |
| P2.6 | Embeddable calculators + open data | Backlinks/link magnet | Embed UX/attribution |
| P2.7 | Criteria-based buying guides (no affiliate bias) | Commercial intent without fake reviews | Product data/editorial |

---

## 8. SEO plan: how to rank for related topics

### 8.1 Fix the query-to-page mismatch

For every priority tool, create a **dedicated landing page** that matches the search query in URL (where sensible), title, H1, intro, examples, FAQ and schema.

Examples:

```text
/aquarium-stocking-calculator  -> or /tools/stocking-calculator (301 from /tools/stocking)
/aquarium-compatibility-checker -> /tools/compatibility-checker
/aquarium-water-change-calculator -> /tools/water-change-calculator
/aquarium-co2-calculator -> /tools/co2-calculator
/aquarium-filter-flow-calculator -> /tools/filter-flow-calculator
/aquarium-water-test-interpreter -> /tools/aquarium-water-test-interpreter
```

Do not create duplicate indexable pages. Use one canonical URL and 301 aliases.

### 8.2 Tool-page content template (300–600 words)

1. What the tool answers (1 paragraph).
2. How to use it (3–5 steps).
3. What the result means / assumptions.
4. Worked example (e.g., 100 L community tank).
5. Common mistakes.
6. FAQ (4–6 questions from People Also Ask/autocomplete).
7. Related guides/tools/database entries.
8. Last updated/reviewed by.

This is what dedicated calculator pages have and AquaMind’s current tool pages lack.

### 8.3 Schema

- `WebApplication` / `SoftwareApplication` for tools.
- `FAQPage` for tool FAQs.
- `HowTo` for step-based tools.
- `BreadcrumbList`.
- `VideoObject` for videos.
- `ItemList` for tool/database listings.
- `Taxon`/`Article` for database pages (already).
- `Organization.sameAs` (already).

### 8.4 Internal linking

- Add “Database” to top nav.
- Link every tool to relevant articles/database; every article to relevant tools.
- Add “Check tank mates” and “Add to stocking plan” CTAs on species pages.
- Add “Compare with similar species” CTA.
- Add “Next step” blocks after tool results.
- Add video links on relevant pages.

### 8.5 Content clusters (after feature work)

- Algae: identifier → types → causes → treatment → prevention.
- Filters: finder → flow → media → maintenance → problems.
- Water chemistry: test interpreter → log → pH/GH/KH/TDS/ammonia → water changes.
- Stocking: planner → compatibility → species → tank size.
- Plants: plant finder → light/CO₂ → substrate/fertilizer → algae.
- Shrimp/Betta/Reef: species hub → parameters → tools.
- Aquascaping: styles → inspiration → hardscape → lighting/CO₂.

### 8.6 Authority/backlinks

- **Embeddable calculators** (“Embed this calculator” snippet) for forums/blogs.
- **Open data**: CSV/JSON of species care parameters, filter flow reference, water parameter ranges with attribution.
- **Data studies**: “We analyzed 217 species’ minimum tank sizes”, “Most common algae queries”, etc. — only with real data.
- **YouTube descriptions** link to tools/articles.
- **Reddit/Facebook group** participation with genuinely helpful tool links (no spam).
- **Digital PR** to aquarium blogs/newsletters.
- **Citations from forums** by being the best answer, not by dropping links.

### 8.7 Brand/entity

- Use **AquaMind** consistently; title template `| AquaMind` (not `| AquaMind Blog`).
- Keep `Organization.sameAs` (Facebook, Instagram, X, YouTube).
- Add founder/author credentials and YouTube channel link.
- Add methodology page and corrections policy.
- Target `aquamind.life` and `AquaMind aquarium database`, not generic `aquamind`.
- Fix the manifest typo `AquaMind �?"` and old metadata.

### 8.8 AI Overview / SERP features

- Put a **quick answer** at the top of tool/article pages.
- Use tables and explicit “if X → check Y” logic.
- Add FAQ blocks and `FAQPage` schema.
- Add video embeds/VideoObject.
- Add unique data/calculations that AI Overview can cite.
- Keep facts conservative and cite sources/methodology.

### 8.9 Measurement

- GSC: impressions/clicks/CTR/position for tool queries; brand vs non-brand; indexed URLs.
- Privacy-friendly analytics: tool starts/completions, shares, `.ics` downloads, video plays, request submissions, newsletter signups.
- 30/60/90-day targets; don’t promise rankings.

---

## 9. Recommended implementation order

### Sprint 1 (P0)
Homepage reposition, nav/database, tool titles/H1s, tool page template + schema, unit toggle, shared tank context, video hub, request loop, methodology page, PWA update, tool OG.

**No database/auth/AI required.**

### Sprint 2 (P1)
Cycle/Water Log, multi-species Stocking Planner, Plant Finder, Heater Calculator, Snail Identifier, compare permalinks, maintenance `.ics`, test-strip decoder, lead magnet, analytics.

**Local-first; no accounts required.**

### Sprint 3 (P2)
AI photo ID, Ask AquaMind, community/UGC, accounts/cloud sync, data breadth, embeds/open data, buying guides.

**Requires API keys, DB/auth, moderation.**

---

## 10. What not to do

- Do not mass-generate articles to chase volume.
- Do not fake reviews, first-hand experience, sources, prices, or product rankings.
- Do not clone affiliate “best X” listicles without testing/rights.
- Do not build a full forum/accounts before retention utilities prove demand.
- Do not add a feature without analytics/measurement.
- Do not create duplicate indexable tool pages; use one canonical URL.
- Do not promise rankings, AI-search visibility, or AdSense approval.

---

## 11. Decisions needed before implementation

1. **Tank context**: approve local-only shared tank context (volume/type) across tools — not full My Tank.
2. **Water Log/Cycle Tracker**: approve a local-first log with no account (recommended top P1 feature).
3. **Video hub**: approve using the existing YouTube channel; confirm channel/video usage rights.
4. **Request-a-topic**: where should requests be stored? PostgreSQL later, or a simple email/Sanity record now?
5. **Analytics**: approve Vercel Analytics or Plausible with consent.
6. **Scope**: start with Sprint 1 (P0) only, or P0 + P1?

**Recommendation:** approve Sprint 1 immediately; it requires no new infrastructure and fixes the biggest discovery/positioning problems. Then approve P1 based on measured tool usage.
