# SEO REMEDIATION PHASE 02 — Confirmed Technical SEO Fixes

**Project:** AquaMind Blog  
**Baseline:** `bff3584fecd7c6ddd118adacefff618ba2fbc3e8`  
**Phase type:** Controlled implementation  
**Status:** Ready for execution after user approval  
**Source audits:**
- `SEO_SEARCH_INTENT_INDEXING_AUDIT_PHASE_01`
- `SEO_FINAL_VERIFICATION_LEARN.md`
- Current checkpoint and `AQUA_BLOG_CURRENT_STATE.md`

---

## 1. Objective

Remediate the confirmed technical SEO defects from Phase 01, using the local verification results as additional evidence.

This phase prioritizes:
1. Correct HTTP 404 behavior for unknown post slugs.
2. Include the four public Learn path URLs in the sitemap.
3. Correct sitemap `lastmod` generation.
4. Establish a defensible pagination indexing policy and implement it.
5. Ensure post SEO metadata is used in rendered metadata.
6. Remove duplicate brand suffixes from affected page titles.
7. Add preventive slug validation where safe, without silently changing existing Sanity content.

This is a code remediation phase, not a content-production phase.

## 2. Confirmed baseline and decisions

### 2.1 Draft-only posts

Eight posts remain Draft in Sanity. The user has explicitly confirmed they have not pressed Publish.

**Required treatment:**
- Keep all eight posts as Draft.
- Do not publish them.
- Do not clear or modify `publishedAt`.
- Do not mutate any Sanity document.
- Ensure Draft-only content is not exposed through public post queries or the public sitemap.
- Unknown and non-public post slugs must return a genuine HTTP 404, not HTTP 200 with an “Article not found” page.

The `publishedAt` value in an unpublished Sanity draft is not, by itself, evidence that the post is public.

### 2.2 Learn documents and routes

The dataset contains **4 `collection` documents and 0 `learn` documents**. The Learn section consists of one hub and four path pages.

All five routes were verified as HTTP 200, self-canonical, and indexable. The four path pages are linked from the hub but missing from the sitemap because the sitemap query filters `_type == "learn"` instead of `_type == "collection"`.

**Required treatment:**
- Correct the sitemap query to include the four public collection path URLs.
- Keep `/learn` in the sitemap.
- Do not create or mutate Sanity documents.
- Do not rewrite Learn content in this phase.
- Do not change `app/loading.tsx` based on the previous thin-SSR finding. Final verification established that Learn content is present in the server response inside a hidden streamed segment; JavaScript moves it into `<main>` and does not add substantive article content.
- R-T8 is deferred as verify-first. Google URL Inspection is outside this implementation phase.

### 2.3 Malformed published slug

A published post has the malformed slug:

`Slug neocaridina-shrimp-reproduction-cycle`

The local sitemap contains a URL with a literal space and the encoded route returns the “Article not found” page with HTTP 200.

**Required treatment:**
- Inspect the Sanity slug schema and existing route/query handling.
- Add safe validation for future slug values if this can be done without changing existing documents or blocking valid existing data.
- Do not silently edit the existing published Sanity slug.
- Do not create a redirect or change the public URL without explicit user approval.
- If a code-only fix cannot safely resolve the existing malformed record, document it as `BLOCKED — requires editorial/data approval` and continue only if later SPECs do not depend on it.

### 2.4 `/studio` security

The production audit found `/studio` accessible with HTTP 200 and `index,follow`. Local checks cannot establish Vercel edge behavior.

**Out of scope for this phase:**
- Do not implement or enable Studio authentication.
- Do not change proxy/middleware behavior for `/studio`.
- Do not deploy a Studio security change.
- Record the requirement to verify `STUDIO_USERNAME` and `STUDIO_PASSWORD` in Vercel Production and handle Studio protection in a separately approved security phase.

### 2.5 Thin hub pages

The Learn final verification corrected the earlier interpretation: Learn detail content is server-rendered in the response. Do not rewrite Learn pages or modify the global loading boundary in this phase.

`/wiki` remains a separate client-only directory case. Defer hub SSR/content work to a later phase after the core technical fixes.

---

## 3. Mandatory execution protocol

Execute SPECs strictly in numerical order:

`SPEC-00 → SPEC-01 → SPEC-02 → ...`

- Do not skip, combine, reorder, or run later SPECs after a failure.
- A SPEC is PASS only when its acceptance criteria and required tests pass.
- On the first `FAIL` or `BLOCKED`, stop immediately.
- Do not continue implementation after a failed gate.
- Record evidence, command output, affected files, and reason for the stop.
- Do not claim a fix is complete based only on a successful build.

After every completed phase or stop:
- Create/update the phase checkpoint.
- Update `report/AQUA_BLOG_CURRENT_STATE.md`.
- Record remaining risks and deferred items.

## 4. Hard constraints

### Allowed
- Inspect and modify application source code necessary for the approved technical fixes.
- Add/update automated tests.
- Run lint, typecheck, tests, and production build.
- Use a clean audit/implementation worktree based on the specified baseline.
- Create reports and checkpoint documentation.

### Prohibited
- No Sanity data mutations or publishing.
- No changes to the frozen Database V1 schema or data.
- No content production or article rewriting.
- No image generation or image asset changes.
- No deployment to production.
- No commit or push unless separately requested.
- No Studio authentication changes.
- No change to the existing malformed published slug or redirect without explicit approval.
- No broad noindex policy, mass redirects, mass indexing requests, or unrelated SEO refactors.

Before editing, inspect the actual repository state. Do not overwrite unrelated user changes. If the working tree contains unrelated changes, use an isolated worktree or stop and report.

---

# 5. Sequential SPECs

## SPEC-00 — Baseline and repository safety

**Goal:** Establish a clean, reproducible implementation baseline.

Tasks:
1. Confirm repository and branch.
2. Confirm HEAD equals baseline commit `bff3584fecd7c6ddd118adacefff618ba2fbc3e8`, or document the exact approved successor commit if the user has advanced the branch.
3. Inspect `git status`; preserve all pre-existing changes.
4. Confirm Next.js, Sanity, TypeScript, and package manager versions from repository files.
5. Locate the relevant routes, sitemap, metadata functions, Sanity schemas, and existing tests.
6. Record existing test/build status before modifications.

Acceptance:
- Baseline and working tree state are documented.
- No user changes are overwritten.
- No source/data changes made in this SPEC.

If baseline cannot be established safely: **BLOCKED and stop**.

## SPEC-01 — Correct unknown post route status

**Finding:** Unknown post slugs return HTTP 200 with “Article not found”, `index,follow`, and homepage canonical.

Tasks:
1. Trace the post detail route and its data-fetching path.
2. Ensure a missing, unpublished, or non-public post invokes the framework's genuine not-found handling (for Next.js, the appropriate `notFound()` behavior).
3. Ensure metadata generation does not emit a homepage canonical for a missing post.
4. Ensure public queries do not accidentally retrieve Draft-only Sanity documents.
5. Keep normal published post routes unchanged.
6. Add regression tests for:
   - A valid published post.
   - A Draft-only slug.
   - A completely unknown slug.
   - A malformed/invalid route segment where applicable.
7. Verify HTTP status using the built production server, not only mocked component tests.

Acceptance:
- Unknown post slug returns HTTP 404.
- Draft-only post slug returns HTTP 404.
- Missing pages do not advertise `index,follow` or a homepage canonical as if they were valid articles.
- Existing published post returns HTTP 200 with its correct canonical and metadata.
- Tests cover the route-level status behavior.

Do not modify Sanity documents.

## SPEC-02 — Correct Learn sitemap document type

**Finding:** Four public Learn path pages are absent from sitemap because the query filters `_type == "learn"` while the actual documents are `_type == "collection"`.

Tasks:
1. Inspect the existing Learn route query and sitemap query side by side.
2. Change only the incorrect sitemap document-type filter and any strictly necessary field mapping.
3. Preserve the existing public visibility/published filtering rules.
4. Confirm all four collection documents are eligible for inclusion.
5. Add a regression test that asserts the actual query type/filter is `collection`; do not rely on a mock that returns data regardless of the query.
6. Keep the `/learn` hub URL in sitemap.
7. Do not create or mutate Sanity content.

Acceptance:
- Sitemap contains `/learn` plus all four public Learn path URLs.
- No Draft/private collection is included.
- All five URLs return HTTP 200 and have self-canonical URLs.
- Test fails if the query regresses to `_type == "learn"`.

## SPEC-03 — Correct sitemap `lastmod`

**Finding:** 106 sitemap URLs use the sitemap generation timestamp because the code reads a nonexistent `updatedAt` field.

Tasks:
1. Inspect the actual Sanity document fields and query projections.
2. Use `_updatedAt` when available.
3. Use `publishedAt` only as a documented fallback where appropriate.
4. If no trustworthy modification/publication timestamp exists, omit `lastmod`; do not substitute the current generation time.
5. Preserve valid ISO date serialization.
6. Add tests for:
   - `_updatedAt` present.
   - `_updatedAt` absent with valid `publishedAt`.
   - Both timestamps absent.
   - Invalid/malformed timestamp handling, if relevant.

Acceptance:
- No URL receives the current sitemap generation timestamp merely because a timestamp field is missing.
- Every emitted `lastmod` is traceable to a real document timestamp.
- Unknown timestamps are omitted.
- Sitemap remains valid XML.

## SPEC-04 — Pagination indexing policy

**Finding:** `/posts?page=2` and `/posts?page=99` return HTTP 200 with self-canonical URLs. `page=99` returns the same full-sized listing response rather than a meaningful out-of-range result.

Tasks:
1. Trace pagination implementation, page parsing, total count, and canonical generation.
2. Document the actual pagination UX and whether pages contain distinct useful post sets.
3. Choose and justify one consistent SEO policy:
   - Keep valid paginated pages indexable with self-canonical where each page has distinct useful content; or
   - Apply a carefully justified alternative policy if the actual page behavior warrants it.
4. Do not blanket-canonical every page to page 1 without proving that pages are duplicates.
5. Validate query parameters:
   - Missing page and `page=1`.
   - Valid page 2.
   - Last valid page.
   - One page beyond the last page.
   - Zero, negative, decimal, non-numeric, repeated, and excessively large values.
6. Ensure invalid/out-of-range pages do not silently render the first page as a successful page-99 response.
7. Add tests for status, canonical, robots, and page contents.

Acceptance:
- Valid pages behave consistently with the documented policy.
- Invalid page values are handled deterministically.
- Out-of-range pagination does not return a misleading HTTP 200 copy of the first page.
- Canonical and robots metadata match the selected policy.
- No broad noindex or canonical policy is introduced without evidence.

## SPEC-05 — Honor authored post SEO metadata

**Finding:** Post metadata ignores `post.seo`; meta description and `og:description` use `excerpt` even when Sanity has `seo.metaDescription`.

Tasks:
1. Inspect the Sanity post schema and actual SEO field names.
2. Update metadata generation to prefer authored SEO title/description when present.
3. Retain safe fallbacks to the post title and excerpt when SEO fields are absent or empty.
4. Ensure Open Graph and Twitter metadata use consistent final values.
5. Preserve the canonical URL and existing robots policy for valid published posts.
6. Add tests for populated and absent SEO fields.

Acceptance:
- `seo.metaTitle` is used when populated; otherwise the existing title fallback is used.
- `seo.metaDescription` is used when populated; otherwise excerpt fallback is used.
- Open Graph/Twitter metadata reflect the same effective title and description.
- No metadata regression for existing published posts.

## SPEC-06 — Remove duplicate brand suffixes

**Finding:** `/wiki`, `/finder`, `/learn`, `/tools`, `/category/*`, and `/setup-planner` produce titles with duplicated brand text such as `… — AquaMind | AquaMind Blog`.

Tasks:
1. Trace root metadata template and page-level title declarations.
2. Identify which page titles already include a brand suffix.
3. Normalize page-level titles so the root template contributes the brand exactly once.
4. Preserve meaningful page-specific title text.
5. Do not change unrelated description, canonical, robots, or page content metadata.
6. Add tests for representative affected routes and ensure the final title includes the brand once.

Acceptance:
- Affected titles contain one AquaMind brand suffix, not duplicated.
- Page-specific title meaning is preserved.
- Unaffected page titles remain correct.

## SPEC-07 — Prevent future malformed slugs safely

**Finding:** A published slug contains a leading literal label/space and produces a malformed sitemap URL.

Tasks:
1. Inspect the Sanity slug schema and any slug normalization/validation helpers.
2. Determine whether validation can prevent malformed new slugs without mutating existing records.
3. Add validation for future values where safe (e.g., reject leading/trailing whitespace and invalid whitespace).
4. Add schema/helper tests.
5. Report the existing malformed published document and explain why it remains unchanged.

Acceptance:
- New malformed slug values are rejected or safely normalized at authoring time, according to the existing schema conventions.
- Existing Sanity documents remain untouched.
- No silent slug migration or redirect is created.

If fixing the existing published slug requires Sanity data mutation, stop this SPEC as `BLOCKED — requires explicit editorial approval`, record the exact proposed new slug and redirect implications, and do not perform the mutation.

## SPEC-08 — Integrated SEO regression

Run the complete regression suite against a production build.

Required checks:
- Valid published post detail.
- Draft-only post detail.
- Unknown post detail.
- Malformed slug behavior (without changing Sanity data).
- Sitemap XML validity and expected URL set.
- All five Learn URLs and their sitemap membership.
- `lastmod` source correctness.
- Pagination valid/invalid/out-of-range cases.
- Post SEO metadata and OG/Twitter metadata.
- Duplicate-brand title regression.
- Existing `noindex` behavior for `/search` and empty `/category/reviews`.
- Existing Filters post remains indexable and self-canonical.
- Existing canonical and robots behavior on representative unaffected routes.

Acceptance:
- All targeted tests pass.
- No new TypeScript errors.
- No new ESLint errors (record pre-existing warnings separately).
- Production build succeeds.
- Any pre-existing unrelated failures are clearly separated from regressions.
- No test is weakened, deleted, or skipped merely to obtain a pass.

If a test exposes an unrelated pre-existing failure, document it and assess whether it blocks confidence in the modified code. Do not silently change unrelated behavior.

## SPEC-09 — Final checkpoint and handoff

Tasks:
1. Produce `report/SEO_REMEDIATION_PHASE_02_REPORT.md`.
2. Produce/update `report/SEO_REMEDIATION_PHASE_02_CHECKPOINT.md`.
3. Update `report/AQUA_BLOG_CURRENT_STATE.md`.
4. Include:
   - Each finding fixed/not fixed.
   - Changed files and rationale.
   - Test/build commands and results.
   - Before/after HTTP status, canonical, robots, title, description, sitemap URL counts.
   - Remaining blockers and deferred risks.
   - Confirmation that Sanity data and Database V1 were not changed.
   - Confirmation that no deployment, commit, or push occurred.
5. Preserve audit evidence and earlier reports.

Acceptance:
- Reports accurately reflect repository state.
- Checkpoint is reproducible.
- No commit or push.

---

## 6. Deferred items — not part of Phase 02

| Item | Status | Required next step |
|---|---|---|
| `/studio` access/security | Deferred, security-sensitive | Verify Production environment variables and design a separate approved security phase |
| Existing malformed published Neocaridina slug | Deferred pending explicit editorial/data approval | Propose canonical replacement slug and redirect plan |
| `/wiki` client-only/thin directory | Deferred | Separate SSR/content architecture assessment |
| Learn Google rendering/indexing | Verify-first | Run Google Search Console URL Inspection for all four path URLs |
| Learn content expansion | Not currently justified | Do not rewrite unless GSC or user-value evidence supports it |
| Search-intent `vs` query mismatch | Monitoring/research | Obtain GSC query-to-page exports before changing content |
| Broad indexing remediation | Deferred | No mass indexing requests or broad noindex/redirect actions |

## 7. Deployment gate

This phase must not deploy to production.

After implementation:
- Build and local production-server verification are required.
- A Vercel Preview deployment may be proposed, but must not be initiated unless the user explicitly approves it.
- Production deployment requires separate explicit approval after review of the Phase 02 report.

## 8. Definition of Done

Phase 02 is complete only when:
- [ ] SPEC-00 through SPEC-09 have passed in order, or a clearly documented stop has been issued.
- [ ] Unknown and Draft-only post slugs return genuine HTTP 404.
- [ ] Four public Learn path URLs are included in sitemap.
- [ ] Sitemap `lastmod` uses real timestamps or is omitted.
- [ ] Pagination behavior and metadata follow a documented, tested policy.
- [ ] Post SEO metadata is honored with safe fallbacks.
- [ ] Duplicate brand suffixes are removed.
- [ ] Future malformed slugs are guarded where safe, without changing existing Sanity records.
- [ ] Integrated SEO regression passes.
- [ ] Checkpoint and `AQUA_BLOG_CURRENT_STATE.md` are updated.
- [ ] No Sanity mutation, Database V1 change, deployment, commit, or push occurred.

---

**Final operating principle:** Fix confirmed technical defects with the smallest safe changes. Preserve editorial decisions and existing data. Do not turn a focused SEO remediation into a broad redesign or content rewrite.
