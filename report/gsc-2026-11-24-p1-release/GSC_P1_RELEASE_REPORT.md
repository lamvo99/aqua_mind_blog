# GSC P1 — End-to-End Release Report

**Release date:** 2026-11-24  
**Outcome:** **DEPLOYED & VERIFIED**  
**Commit:** `c4a54a28927f1e9bcb2c4e009d6a4584570725a6`  
**Commit subject:** `fix(seo): complete GSC P1 cleanup`

---

## 1. Release summary

The approved four-file GSC P1 cleanup was committed, pushed to `main`, deployed to Vercel Production, and verified live at `https://www.aquamind.life`.

| Item | Value |
|---|---|
| Release branch | `gsc-p1-release-2026-11-24` |
| Base/parent | `01e867929dbdc15c1a0a1271b6bf9cba608bf883` |
| Commit | `c4a54a28927f1e9bcb2c4e009d6a4584570725a6` |
| `origin/main` after push | `c4a54a28927f1e9bcb2c4e009d6a4584570725a6` |
| Production deployment ID | `8023211061` |
| Production environment | Production |
| Production deployment state | `success` |
| Production source SHA | `c4a54a28927f1e9bcb2c4e009d6a4584570725a6` |
| Production alias | `https://www.aquamind.life` — verified updated |

---

## 2. Exact committed files

The commit contains exactly the four approved P1 paths:

| Status | Path | Change |
|---|---|---|
| Modified | `app/posts/page.tsx` | Adds search param handling, query-filter detection, and `noindex, follow` for query/paginated posts |
| Modified | `next.config.js` | Adds permanent redirects for Java Moss and Acan Lords legacy paths |
| Added | `tests/gsc-p1-redirects.test.ts` | Redirect destination/permanence/no-loop tests |
| Modified | `tests/seo-routes.test.ts` | Query metadata, encoded/decoded values, and filtered-render tests |

Commit stat: **4 files, 73 insertions, 2 deletions**.

No report, checkpoint, CSV/JSON artifact, Phase 3, Problem Editorial, package, dependency, or unrelated source change is in the commit.

---

## 3. Local verification

Fresh checks were run against the exact staged/source state before commit:

| Check | Result |
|---|---|
| `npx tsc --noEmit --incremental false` | exit 0 |
| `npm run lint` | exit 0 |
| Focused tests (`seo-routes`, `gsc-p1-redirects`, `sitemap`, `gsc-indexing`) | **37 passed** |
| `npm run build` | exit 0 |
| Full suite | **622 tests / 617 pass**, 56 files |

Known baseline failures remained unchanged:

- `tests/compare.test.ts`
- `tests/compatibility.test.ts`
- `tests/phase9-ux.test.ts` (2 assertions)
- `tests/spec10n-integration.test.ts`
- `tests/search.test.ts` suite-level error

No new regression was introduced.

Cached diff before commit: exactly four paths, `git diff --cached --check` exit 0.

---

## 4. Production verification

Checked after Vercel Production deployment completed.

### 4.1 Clean and query `/posts`

| URL | Status | Final | Chain | Canonical | Robots |
|---|---:|---|---|---|---|
| `/posts` | 200 | `/posts` | 200 | `/posts` | `index, follow` |
| `?search=%7Bsearch_term_string%7D` | 200 | same | 200 | `/posts` | `noindex, follow` |
| `?category=c%C3%A1%20c%E1%BA%A3nh` | 200 | same | 200 | `/posts` | `noindex, follow` |
| `?category=thi%E1%BA%BFt%20b%E1%BB%8B` | 200 | same | 200 | `/posts` | `noindex, follow` |
| `?category=c%C3%A2y%20thu%E1%BB%B7%20sinh` | 200 | same | 200 | `/posts` | `noindex, follow` |
| Apex `https://aquamind.life/posts?search=...` | 200 | `https://www.aquamind.life/posts?search=...` | `308 -> 200` | `/posts` | `noindex, follow` |

None of the query URLs is an exact sitemap member. `/posts` pathname membership remains expected for the clean page.

### 4.2 Legacy redirects

| URL | Status | Final | Chain | Canonical | Robots |
|---|---:|---|---|---|---|
| `/plants/java-moss` | 200 | `/plants/taxiphyllum-barbieri` | `308 -> 200` | self | `index, follow` |
| `/corals/acan-lords` | 200 | `/corals/acan-lord` | `308 -> 200` | self | `index, follow` |
| `/plants/taxiphyllum-barbieri` | 200 | same | 200 | self | `index, follow` |
| `/corals/acan-lord` | 200 | same | 200 | self | `index, follow` |

Redirect sources are not sitemap entries; final destinations are sitemap members.

### 4.3 Regression checks

| URL | Status | Result |
|---|---:|---|
| `/posts/__missing__` | 404 | Correct true 404 |
| `/species/__missing__` | 404 | Correct true 404 |

### 4.4 Sitemap and robots

- Sitemap: **589 URLs**
- Query URLs: **0**
- Java Moss / Acan Lords redirect sources in sitemap: **0**
- `robots.txt`: HTTP 200, allows `/`, disallows `/studio`, sitemap directive correct

---

## 5. Deployment evidence

- Vercel Git integration triggered from the `main` push.
- Production deployment ID: `8023211061`
- Production deployment URL: `https://aqua-mind-blog-5gjz9v2n8-xing-zhuang-s-projects.vercel.app`
  - Direct deployment URL is SSO-protected by Vercel; production alias was verified publicly.
- Production source commit: `c4a54a28927f1e9bcb2c4e009d6a4584570725a6`
- GitHub deployment status: `success` — “Deployment has completed”
- A preview deployment for the same SHA also exists (`8023179380`) but was not used for production verification.
- `https://www.aquamind.life` shows the new P1 behavior, confirming the alias points to the new production deployment.

---

## 6. Git preservation

- Active worktree: `F:\AquaMind\aqua_mind_blog\tmp\core-impl-worktree`
- Branch: `gsc-p1-release-2026-11-24`
- Worktree HEAD: `c4a54a28927f1e9bcb2c4e009d6a4584570725a6`
- `origin/main`: same SHA
- Worktree status after release: **68 entries**, consisting only of pre-existing `package.json`, worktree current-state report, and Phase 3 / Problem Editorial untracked work.
- No Phase 3 or Problem Editorial change was committed.
- Root checkout remains at `48148acf499714b04dcdb6af9fcee5649dd2b462`, dirty and behind; it was not used for integration or deployment.

---

## 7. Remaining notes

- Apex legacy URLs may show a two-hop chain because Vercel normalizes the host to `www` before the path redirect. This is platform-level canonicalization, not a redirect loop.
- No Sanity writes, schema/content changes, dependency changes, or lockfile changes occurred.
- No force-push or history rewrite occurred.

---

## 8. Canonical outputs

- `F:\AquaMind\aqua_mind_blog\report\gsc-2026-11-24-p1-release\GSC_P1_RELEASE_REPORT.md`
- `F:\AquaMind\aqua_mind_blog\report\gsc-2026-11-24-p1-release\production-url-verification.csv`
- `F:\AquaMind\aqua_mind_blog\report\gsc-2026-11-24-p1-release\production-verification.json`
- `F:\AquaMind\aqua_mind_blog\report\gsc-2026-11-24-p1-release\git-release-evidence.md`
- `F:\AquaMind\aqua_mind_blog\report\gsc-2026-11-24-p1-release\deployment-evidence.md`
- `F:\AquaMind\aqua_mind_blog\report\gsc-2026-11-24-p1-release\CHECKPOINT.md`
