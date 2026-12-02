# AquaMind — GSC P1 Consolidated Cleanup

**Task ID:** GSC-P1-CONSOLIDATED-2026-11-24  
**Date:** 2026-11-24  
**Worktree:** `F:\AquaMind\aqua_mind_blog\tmp\core-impl-worktree`  
**Production:** `https://www.aquamind.life` (previous deployment; new code is not live)  
**Status:** **PASS** for local implementation, tests, and read-only production checks. Deployment was not authorized and was not performed.

---

## 1. Executive summary

The 2026-11-23 URL-level triage identified seven P1 URLs. This pass resolved them as follows:

1. **Five parameterized `/posts` URLs** are now `noindex, follow` with canonical `https://www.aquamind.life/posts`. The clean `/posts` page remains `index, follow` and self-canonical. Filters and search behavior were not removed.
2. **`/plants/java-moss`** now permanently redirects to the verified exact record `/plants/taxiphyllum-barbieri` (Sanity record: “Java Moss”, slug `taxiphyllum-barbieri`).
3. **`/corals/acan-lords`** now permanently redirects to the verified exact record `/corals/acan-lord` (Sanity record: “Acan Lord”, slug `acan-lord`).
4. The suspicious **588 inbound count** for query URLs was confirmed to be a pathname-only count. Exact query-string inbound links are **0**; clean `/posts` pathname inbound is **588**. The original value is not an exact-query link count.
5. The sitemap remains **589 URLs**, with **0 query URLs** and no changes to sitemap generation.

No Sanity record, schema, article content, or database contract was changed. No Git publication action was performed.

---

## 2. Findings and decisions

### 2.1 Parameterized `/posts` URLs

Current route: `app/posts/page.tsx` + `PostsPageClient`.

Before this pass:

- Clean `/posts`: `index, follow`, canonical `/posts`.
- `?search=...`, `?category=...`, `?group=...`: returned HTTP 200 with `index, follow` and canonical `/posts`.
- This made query variants indexable even though canonical pointed to the clean route.

Decision:

- Keep clean `/posts` indexable.
- Any non-empty `category`, `group`, or `search` query value is `noindex, follow` with canonical `/posts`.
- Do not redirect filters; preserve the client-side filter/search UX.
- Do not add query URLs to the sitemap.

Implementation: `app/posts/page.tsx` `generateMetadata` now detects non-empty category/group/search values, including decoded and percent-encoded values as delivered by Next.js `searchParams`.

### 2.2 `/plants/java-moss`

Read-only Sanity evidence:

- Record `J1Tx0fWCuGNPno99A7KvLg`
- Name: **Java Moss**
- Current slug: `taxiphyllum-barbieri`
- Aliases include `Taxiphyllum barbieri`

The legacy path `/plants/java-moss` is an exact common-name match for the current Java Moss record. A permanent redirect to `/plants/taxiphyllum-barbieri` is evidence-backed and does not require recreating content.

### 2.3 `/corals/acan-lords`

Read-only Sanity evidence:

- Record `1z8rQFHeojDMTUo2hXSXLR`
- Name: **Acan Lord**
- Current slug: `acan-lord`
- Alias: `Micromussa lordhowensis`

The plural `acan-lords` is a verified singular/plural alias of the same record. A permanent redirect to `/corals/acan-lord` is evidence-backed.

### 2.4 Inbound count validation

Previous triage reported `inboundCount: 588` for query URLs. Revalidation across all 589 current sitemap pages using server-rendered HTML:

| Metric | Count |
|---|---:|
| Clean `/posts` pathname inbound source pages | **588** |
| Exact query-string inbound links for each of the four query URLs | **0** |
| Normalized-path inbound for each query URL (ignoring query string) | **588** |

The previous value was a pathname-only count, not an exact-query inbound count. It does not prove that query URLs are internally linked.

---

## 3. Code changes

| File | Change |
|---|---|
| `app/posts/page.tsx` | Added `search` to metadata params; non-empty category/group/search now yields `noindex, follow` and canonical `/posts` while clean `/posts` stays indexable |
| `next.config.js` | Added permanent redirects: `/plants/java-moss` -> `/plants/taxiphyllum-barbieri`; `/corals/acan-lords` -> `/corals/acan-lord` |
| `tests/seo-routes.test.ts` | Added query metadata/robots tests, decoded/encoded category and search coverage, filtered render test |
| `tests/gsc-p1-redirects.test.ts` | Added redirect target, permanence, loop/chain, and existing-redirect regression tests |

No sitemap file was changed. No content or Sanity change was made.

---

## 4. Local verification

Local production build served at `http://localhost:3106`. Canonicals remain on `https://www.aquamind.life`.

| URL | Local status | Final URL | Chain | Canonical | Robots | In sitemap |
|---|---|---:|---|---|---|---|
| `/posts` | 200 | `/posts` | 200 | `/posts` | `index, follow` | yes |
| `/posts?search=%7Bsearch_term_string%7D` | 200 | same | 200 | `/posts` | `noindex, follow` | no |
| `/posts?category=c%C3%A1%20c%E1%BA%A3nh` | 200 | same | 200 | `/posts` | `noindex, follow` | no |
| `/posts?category=thi%E1%BA%BFt%20b%E1%BB%8B` | 200 | same | 200 | `/posts` | `noindex, follow` | no |
| `/posts?category=c%C3%A2y%20thu%E1%BB%B7%20sinh` | 200 | same | 200 | `/posts` | `noindex, follow` | no |
| `/posts?search=tetra` | 200 | same | 200 | `/posts` | `noindex, follow` | no |
| `/posts?category=cá cảnh` (decoded) | 200 | same | 200 | `/posts` | `noindex, follow` | no |
| `/plants/java-moss` | 200 | `/plants/taxiphyllum-barbieri` | `308 -> 200` | `/plants/taxiphyllum-barbieri` | `index, follow` | no (redirect source) |
| `/plants/taxiphyllum-barbieri` | 200 | same | 200 | self | `index, follow` | yes |
| `/corals/acan-lords` | 200 | `/corals/acan-lord` | `308 -> 200` | `/corals/acan-lord` | `index, follow` | no (redirect source) |
| `/corals/acan-lord` | 200 | same | 200 | self | `index, follow` | yes |
| `/posts/__missing__` | 404 | same | 404 | `/` | `noindex` | no |
| `/species/__missing__` | 404 | same | 404 | `/` | `noindex` | no |

Machine-readable evidence: `verification.json`, `url-verification.csv`, `local-verification.json`.

---

## 5. Live production check (read-only, pre-deploy)

Production still reflects commit `01e867929dbdc15c1a0a1271b6bf9cba608bf883`; the P1 code is **not live**:

| URL | Live status | Live robots | Live canonical |
|---|---|---:|---|
| `/posts` | 200 | `index, follow` | `/posts` |
| `/posts?category=c%C3%A1%20c%E1%BA%A3nh` | 200 | `index, follow` | `/posts` |
| `/plants/java-moss` | 404 | `noindex` | `/` |
| `/corals/acan-lords` | 404 | `noindex` | `/` |

These are expected pre-deploy values. No deployment was performed.

---

## 6. Tests and checks

| Check | Result |
|---|---|
| `npx tsc --noEmit --incremental false` | exit 0 |
| `npm run lint` | exit 0 |
| `npm run build` | exit 0 |
| Focused tests (`seo-routes`, `gsc-p1-redirects`, `sitemap`, `gsc-indexing`) | **37 passed** |
| Full suite | **622 tests / 617 pass**, 56 files |
| Phase 2/3 baseline | 613 / 608 |
| Delta | **+9 tests, +9 passing** |

Known baseline failures remain unchanged:

- `tests/compare.test.ts`
- `tests/compatibility.test.ts`
- `tests/phase9-ux.test.ts` (2 assertions)
- `tests/spec10n-integration.test.ts`
- `tests/search.test.ts` suite-level error

No new failure was introduced.

---

## 7. Sitemap and redirect chain notes

- Current local sitemap: **589 URLs**, 0 query URLs, 0 duplicate URLs.
- The sitemap is unchanged; redirect source URLs are not sitemap entries.
- `/plants/java-moss` and `/corals/acan-lords` each produce one path-level 308 on the production host, then a 200 final response.
- Apex host to `www` is handled by the Vercel platform before the path redirect. The apex form can therefore show two hops (`apex -> www -> final path`) while the `www` form shows one. This is existing platform behavior, not a redirect loop.
- No redirect loops or self-redirects.

---

## 8. Limitations / remaining decisions

- The new code is not deployed. Live production remains at the prior deployment.
- Apex-to-`www` host normalization is platform-level; local tests verify path-level redirects and local final content.
- Inbound counts are server-HTML-only; client-rendered links and links outside the 589-page sitemap are not counted.
- No editorial decision is needed for the seven P1 URLs. `/plants/java-moss` and `/corals/acan-lords` have exact current records.
- No P2 internal-link campaign, editorial rewrite, or sitemap/canonical refactor was performed.

---

## 9. Safety confirmation

- No Sanity writes, mutations, imports, or content changes.
- No schema/database changes.
- No article copy or image changes.
- No sitemap change.
- No commit, push, merge, or deploy.
- Root checkout not modified.
- All pre-existing uncommitted Phase 3 and Problem Editorial Triage files were preserved.
