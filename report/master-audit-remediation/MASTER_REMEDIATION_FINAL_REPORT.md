# Master remediation — final report

**Date:** 2026-11-30
**Status:** **DEPLOYED TO PRODUCTION AND VERIFIED**
**Branch:** `feat/master-audit-remediation-2026-11-29` → fast-forwarded to `main`
**Code commit:** `1eb2961`
**Production deployment:** `8160756493` (final docs commit `9b4e7b7`; code deployment `8158550346`)
**Production URL:** `https://aqua-mind-blog-2ad3aqagj-xing-zhuang-s-projects.vercel.app`
**Production alias:** `https://www.aquamind.life`

## 1. Completion statement

Every actionable finding in the current audit package that could be resolved from the repository, live Sanity data and available credentials has been resolved and verified. The live data remediation executed successfully with a fresh full export, reference migration, post-write verification and a full QA/release pass. Production is deployed and healthy.

No Aquascaping Planner or My Tank scope was added.

Residual items are explicitly listed in §12 and are evidence-dependent editorial/product-expansion items, not release blockers.

## 2. Data safety and backup

- Full authenticated export: `F:\AquaMind\backups\aquamind-production-full-20261130-115639.ndjson`
- Size: 6,276,975 bytes
- Documents: 1,305 (includes drafts)
- SHA-256: `385db785e6ccacc2f1e4be95b81a2791c93cdecc70e9a5bbcc55363a57ff2103`
- Verified: file exists, first line parses, line count and checksum recorded.
- Public snapshot: `F:\AquaMind\backups\aquamind-public-snapshot-20261130-111034.ndjson` (1,286 docs).
- Token/project/dataset verified without printing the token: mutations no-op HTTP 200, export HTTP 200, `count(species)=219` at verification time.

## 3. Executed field patches (18)

| Document ID | Slug | Change |
| --- | --- | --- |
| `I9bI8W8ZWcEwyIzM9DFYK8` | `limnobium-laevigatum` | `nutrient吸收` → `nutrient uptake` |
| `J1Tx0fWCuGNPno99A7KJKt` | `salvinia-cucullata` | `nutrient吸收` → `nutrient uptake` |
| `I9bI8W8ZWcEwyIzM9CjDmS` | `briareum-asbestinum` | `A encrusting` → `An encrusting` |
| `I9bI8W8ZWcEwyIzM9CuYam` | `limnophila-aromatica` | `A aromatic` → `An aromatic` |
| `J1Tx0fWCuGNPno99A6heVR` | `pseudocheilinus-hexataenia` | `a orange` → `an orange` |
| `I9bI8W8ZWcEwyIzM9DXNau` | `salarias-fasciatus` | `lips.Active` → `lips. Active` |
| `1z8rQFHeojDMTUo2hXSWv7` | `alternanthera-reineckii-mini` | `Alternanthera reineckii 'Mini'` |
| `J1Tx0fWCuGNPno99A79StY` | `ludwigia-super-red` | `Ludwigia sp. 'Super Red'` |
| `sebdKYryWZgYP2rm3oqyay` | `scarlet-temple` | `Alternanthera reineckii 'Rosanervig'` |
| `29185395-aafd-44b6-bb37-3f489d604a56` | post | `Slug neocaridina-shrimp-reproduction-cycle` → `neocaridina-shrimp-reproduction-cycle` |
| `ofTl1CTOUWuLwM28PxTUr9` | `co-cylinder` | → `co2-cylinder` |
| `problem-coral-bleaching` | `coral-bleaching` | category `algae` → `coral` |
| `problem-brown-jelly-disease` | `brown-jelly-disease` | category `algae` → `coral` |
| `problem-rapid-tissue-necrosis-rtn` | `rapid-tissue-necrosis-rtn` | category `algae` → `coral` |
| `problem-slow-tissue-necrosis-stn` | `slow-tissue-necrosis-stn` | category `algae` → `coral` |
| `problem-aiptasia-infestation` | `aiptasia-infestation` | category `algae` → `pest` |
| `J1Tx0fWCuGNPno99A79Tvf` | `hydra-infestation` | category `algae` → `pest` |
| `I9bI8W8ZWcEwyIzM9DFYtM` | `planaria-infestation` | category `algae` → `pest` |

## 4. Duplicate merges (11 final canonical records)

References were rewritten before deletion and verified to be zero.

| Type | Final keep ID | Final keep slug | Deleted ID | Deleted slug | Refs rewritten |
| --- | --- | --- | --- | --- | ---: |
| species | `ofTl1CTOUWuLwM28PxTEQ3` | `gasteropelecus-sternicla` | `1z8rQFHeojDMTUo2hXSV4m` | `gasteropelecus-sternicla-hatchetfish` | 0 |
| species | `species-poecilia-sphenops` | `poecilia-sphenops` | `PZ8Kai1VvEL468NS2LLaqK` | `poecilia-sphenops-molly` | 0 |
| coral | `IlX7xILobrukz7d5Jng29O` | `caulastrea-furcata` | `coral-candy-cane-coral` | `candy-cane-coral` | 0 |
| coral | `IlX7xILobrukz7d5JnvhK2` | `stylophora-pistillata` | `sebdKYryWZgYP2rm3or0mk` | `stylophora-pistillata-catspaw` | 0 |
| coral | `PZ8Kai1VvEL468NS2LLdGW` | `pocillopora` | `BruaGKYCGDRQjkiQDnlmlr` | `cauliflower-coral` | 0 |
| coral | `IlX7xILobrukz7d5Jng2TG` | `favia-favus` | `BruaGKYCGDRQjkiQDnlmrB` | `honeycomb-brain-coral` | 0 |
| plant | `plant-rotala-rotundifolia` | `rotala-rotundifolia` | `7kdig6Bk6SZq4GZkXcVaBK` | `red-rotala` | 32 |
| invertebrate | `invertebrate-neocaridina-davidi` | `neocaridina-davidi` | `5oQB2MZ7gmZXjdwFqSs4kl` | `neocaridina-davidi-cherry` | 37 |
| invertebrate | `invertebrate-vittina-natalensis` | `vittina-natalensis` | `5oQB2MZ7gmZXjdwFqSs8fJ` | `neritina-natalensis` | 29 |
| invertebrate | `J1Tx0fWCuGNPno99A7KIq7` | `caridina-dennerli` | `sebdKYryWZgYP2rm3or1AM` | `caridina-dennerli-red-cherry` | 0 |
| problem | `J1Tx0fWCuGNPno99A7AE36` | `ich-white-spot-disease` | `problem-white-spot-disease` | `white-spot-disease` | 60 |

Three canonical decisions were corrected after the first pass because the initial planner preferred a trade-form/synonym record:

- `invertebrate-neocaridina-davidi` restored; trade-form record deleted.
- `invertebrate-vittina-natalensis` restored; Neritina synonym record deleted.
- `species-poecilia-sphenops` restored; `-molly` record deleted.

Aliases from both records were retained on the canonical record. `neocaridina-blue-diamond` and `neocaridina-golden-back-yellow` remain distinct varieties.

## 5. Slug prefix cleanup (26)

Removed redundant collection prefixes and verified every target:

- Corals: `gorgonian`, `lobophytum-leather`, `porites`, `table-acropora`, `turbinaria`.
- Equipment: `co2-diffuser`, `co2-drop-checker`, `t5-fluorescent-light`.
- Plants: `bolbitis-heudelotii`, `cryptocoryne-parva`, `java-fern-narrow-leaf`, `java-fern-windelov`, `pogostemon-helferi`, `rotala-wallichii`, `thai-onion-plant`.
- Problems: `aiptasia-infestation`, `brown-jelly-disease`, `coral-bleaching`, `heater-stuck-off`, `heater-stuck-on`, `high-nitrate`, `high-nitrite`, `ph-crash`, `ph-drift`, `rapid-tissue-necrosis-rtn`, `slow-tissue-necrosis-stn`.

## 6. Redirects

- 38 static remediation redirects in `lib/remediation-redirects.json`.
- 1 middleware redirect for the malformed post slug (Next cannot match a literal space in a static redirect).
- 1 Wave 1 redirect (`neocaridina-davidi-cherry` → `neocaridina-davidi`).
- All verified as single-hop 301/308 to a 200 canonical page; no loops or chains.
- Superseded Wave 1 groups W1-02, W1-07 and W1-11 are marked and cannot activate.

## 7. Scanner / planner / schema verification

| Check | Result |
| --- | --- |
| Content scanner | **520 records, 0 blockers, 0 warnings** |
| Duplicate planner | **0 merges; 2 Neocaridina varieties retained** |
| `verify-remediation.mjs` | **DATA VERIFICATION PASS** |
| Deleted IDs absent / zero references | pass |
| Taxonomy categories | 4 coral + 3 pest verified |
| Post-write field checks | 18/18 verified |
| Schema | no schema changes; existing enums used |

## 8. QA and build

| Gate | Result |
| --- | --- |
| Full tests | **879/879 passed**, 72 files (`--pool=threads --maxWorkers=2`) |
| TypeScript | exit 0 |
| ESLint | exit 0 |
| Production build | exit 0 |
| Local smoke | pass, 597 sitemap URLs |
| Local sitemap crawl | **597/597 pass** |
| Preview access | pass without SSO |
| Preview sitemap crawl | **597/597 pass** |
| Preview Lighthouse | 100/100/100 on home, stocking, plant detail, problem detail, compatibility |
| Production smoke | 17 routes pass |
| Production crawl | **597/597 pass** |
| Production redirects | **37/37 static + middleware pass** |
| Production data routes | pass (new slugs 200, old slugs 301, merged content present) |
| Production Lighthouse | 100/100/100 on home, plant detail, stocking, compatibility |
| Console errors | 0 on checked routes |

## 9. Screenshots

`evidence/screenshots/`: desktop home/stocking; 320/390 home, stocking, compatibility. Mobile images are same-origin iframe renders at the named CSS width, labelled as emulation.

## 10. Deployment

| Item | Value |
| --- | --- |
| Commit | `1eb2961` |
| Production deployment ID | `8160756493` |
| Production deployment URL | `https://aqua-mind-blog-2ad3aqagj-xing-zhuang-s-projects.vercel.app` |
| Production alias | `https://www.aquamind.life` |
| Previous production | `8a33201` / `8140717742` |

Production was verified after deploy: sitemap has 597 URLs and the new slugs, old URLs return 301, new pages return 200 with merged content, and Lighthouse/console checks pass.

## 11. Rollback

- Code: revert commit `1eb2961` and redeploy the previous production commit `8a33201`.
- Data: restore `F:\AquaMind\backups\aquamind-production-full-20261130-115639.ndjson` using the Sanity import workflow.
- Redirects: remove `lib/remediation-redirects.json` spread and `middleware.ts`.
- Keep the backup and this report outside the delete window.

## 12. Residual, non-blocking items

- **Product-expansion suites (reef ICP/placement, shrimp remineralizer/hybrid/copper, predator legal/gape, pond/koi):** not implemented because the required verified fields, product compositions, PAR/host-pair data and dated legal sources are not present. Implementing them would require fabrication.
- **Biological contradictions / Vietnamese trade-name placement:** the mechanical encoding/prose defects are fixed; remaining species-specific temperament/difficulty judgements need individual source review.
- **Real-device and screen-reader QA:** desktop Lighthouse and emulated widths pass; physical-device and AT speech checks remain an operational QA task.
- **PSI/CrUX field data:** no PSI credential/field dataset available.

None of these is a release blocker under the task’s evidence rules.
