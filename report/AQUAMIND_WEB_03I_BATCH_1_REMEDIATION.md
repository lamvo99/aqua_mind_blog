# AQUAMIND WEB-03I — BATCH 1 REMEDIATION

**Phase:** WEB-03I Batch 1
**Date:** 2026-11-18
**Baseline:** `56d3bde6e0fe0833dc134c3f62a62084e8907eec`
**Status:** **PASS — code fix complete; approved 3-row Sanity patch applied and verified**
**Mode:** controlled remediation. Breadcrumb code fix plus the approved 3-row Sanity href patch. No publish, commit, push or deployment.

---

## 1. Preflight

| Item | Value |
|---|---|
| Worktree | `tmp/core-impl-worktree` |
| HEAD | `56d3bde` (= `origin/main`) |
| Worktree entries before | 37 |
| Worktree entries after | **39** (one modified Breadcrumb + one new test) |
| Root checkout | pre-existing dirty state — untouched |
| Checkpoint before work | WEB-03A–03I all PASS/PASS WITH FINDINGS |
| Sanity target | `eb448f6d-5721-47bc-ad91-ae72eb0f2785` |
| Sanity perspective | published, `useCdn:false` |
| Sanity write | **3 approved href replacements only** |

All WEB-03C/D/E/F/G carry-over changes were preserved. No changes outside the authorized two findings.

---

## 2. QA-I-05 — breadcrumb accessible name (implemented)

### Change

`app/components/Breadcrumb.tsx` — one line, adding `aria-label="Home"` to the existing home icon link:

```diff
-      <Link href="/" className="hover:text-aqua-600 dark:hover:text-aqua-400 transition-colors">
+      <Link href="/" aria-label="Home" className="hover:text-aqua-600 dark:hover:text-aqua-400 transition-colors">
         <Home className="w-4 h-4" />
       </Link>
```

No visual change, layout change, destination change, breadcrumb label change or structured-data change.

### Test

New `tests/breadcrumb-component.test.tsx` (1 test) asserts:

- the navigation landmark is named `Breadcrumb`;
- the home link has accessible name **Home** and href `/`;
- the next breadcrumb link still has its expected href;
- the terminal crumb still renders its label.

Focused result: **1/1 pass**.

### Accessibility verification

Axe was rerun on 8 representative routes (article, species, water-change tool, inspiration, hub, setup collection, diagnostic, diagnose):

| Check | Result |
|---|---|
| Breadcrumb home accessible name | **Home** on all checked routes |
| Axe `link-name` violations | **0** on all checked routes |
| Empty links without name | **0** |
| Duplicate IDs | **0** |
| Invalid `aria-labelledby` references | **0** |
| Keyboard focus visibility | PASS — breadcrumb home focus outline visible; relationship links retain visible focus |
| Mobile 390 px | PASS — `scrollWidth = 390`, no horizontal overflow |

Other pre-existing axe findings (global search button name, color contrast, heading order, redundant image alt, cookie-policy inline link) remain outside Batch 1 scope.

---

## 3. QA-I-01 — nitrate hrefs (applied and verified)

### Document identity

| Field | Value |
|---|---|
| `_id` | `eb448f6d-5721-47bc-ad91-ae72eb0f2785` |
| `_type` | `post` |
| Title | Why Is My Aquarium Nitrate Always High? Causes and Solutions |
| Slug | `why-is-my-aquarium-nitrate-always-high` |
| Published at | `2026-10-28T06:00:00.000Z` |
| `_rev` before apply | **`iFLxaooKU28Qx1ZcCIKLOe`** (matched approved preflight) |
| `_rev` after apply | **`l1ZTnnTQaeW4iYMqld6zxP`** |

### Exact rows verified

| Block key | markDef key | Current href | Target post | Target page |
|---|---|---|---|---|
| `e8a716e87c53` | `ba0ec710e0df` | `www.aquamind.life/posts/mini-cycle-after-cleaning-aquarium-filter` | published, `2026-10-24` | HTTP 200 |
| `ae1362f30201` | `8418662dc151` | `www.aquamind.life/posts/cloudy-aquarium-water` | published, `2026-10-26` | HTTP 200 |
| `12d70026ccbb` | `3b3b20d22d50` | `www.aquamind.life/posts/new-tank-syndrome` | published, `2026-10-21` | HTTP 200 |

Preflight checks passed:

- Each block key occurs exactly once in the document.
- Each markDef key occurs exactly once and is used by a span in that block.
- Current hrefs match the QA report exactly.
- Each proposed destination is a published post and returns HTTP **200**.
- The document contains exactly these **3** malformed link markDefs; no other malformed internal link is in scope.
- No duplicate markDef key ambiguity was found.
- At preflight, the document `_rev` was unchanged after the read-only recheck.

### Exact proposed Sanity patch (not executed)

```json
{
  "patch": {
    "id": "eb448f6d-5721-47bc-ad91-ae72eb0f2785",
    "set": {
      "body[_key==\"e8a716e87c53\"].markDefs[_key==\"ba0ec710e0df\"].href": "https://www.aquamind.life/posts/mini-cycle-after-cleaning-aquarium-filter",
      "body[_key==\"ae1362f30201\"].markDefs[_key==\"8418662dc151\"].href": "https://www.aquamind.life/posts/cloudy-aquarium-water",
      "body[_key==\"12d70026ccbb\"].markDefs[_key==\"3b3b20d22d50\"].href": "https://www.aquamind.life/posts/new-tank-syndrome"
    }
  }
}
```

**Applied with optimistic revision guard.** The write used `ifRevisionId("iFLxaooKU28Qx1ZcCIKLOe")`, so it could not overwrite a concurrent edit. The transaction returned successfully; no publish, unpublish or other field change was made.

### Post-write verification

| Check | Result |
|---|---|
| All three hrefs re-fetched | PASS — exact proposed `https://` values |
| Visible body text | PASS — unchanged from preflight |
| Block keys and order | PASS — unchanged |
| markDef keys and order | PASS — unchanged |
| `publishedAt` / publication state | PASS — unchanged; no draft created |
| Other document fields | PASS — full document comparison found no unapproved change |
| Destination URLs | PASS — all three return HTTP 200 |
| Document identity | PASS — same `_id`, title and slug |

The successful write changed only `_rev`, `_updatedAt` and the three approved `markDef.href` values.

---

## 4. Tests and checks

| Command | Result |
|---|---|
| `npx vitest run tests/breadcrumb-component.test.tsx` | **1/1 pass**, exit 0 |
| `npx tsc --noEmit --incremental false` | exit 0 |
| `npm run lint` | exit 0 |
| `npm run build` | success |
| `npx vitest run --maxWorkers=2` | **565 tests / 560 pass**, 46 files; 5 known failures + `search.test.ts` suite error |
| Delta vs WEB-03I baseline | **+1 test / +1 pass / +1 file**; same five known failures and same search suite error |
| `git diff --check` | exit 0 (pre-existing LF/CRLF warning only) |

Known failures remain unchanged:

- `tests/compare.test.ts > compare config > covers all four database types`
- `tests/compatibility.test.ts > checkCompatibility > known compatible pair with no other issues → ok severity`
- `tests/phase9-ux.test.ts > database hub > each category has a count`
- `tests/phase9-ux.test.ts > navigation consistency > all databaseNav hrefs`
- `tests/spec10n-integration.test.ts > compatibility-checker query`
- `tests/search.test.ts` suite error (`Cannot find package '@/lib/search'`)

They were not fixed in this batch.

---

## 5. Changed files

| File | Change |
|---|---|
| `app/components/Breadcrumb.tsx` | +`aria-label="Home"` on the home link only |
| `tests/breadcrumb-component.test.tsx` | new focused test |
| `report/AQUAMIND_WEB_03I_BATCH_1_REMEDIATION.md` | this report |
| `report/AQUAMIND_WEB_03_CHECKPOINT.md` | Batch 1 status/evidence |
| `report/AQUA_BLOG_CURRENT_STATE.md` | Batch 1 outcome |

No schema, Portable Text renderer, URL, redirect, canonical, sitemap, metadata, Sanity content or publication change. No commit, push, merge, deploy or production mutation.

---

## 6. Worktree / baseline after Batch 1

| Item | Value |
|---|---|
| HEAD | `56d3bde` (= `origin/main`) |
| Worktree entries | **39** (37 carry-over + 1 modified Breadcrumb + 1 new test) |
| Sanity document | 3 approved hrefs applied; new `_rev` `l1ZTnnTQaeW4iYMqld6zxP`; no publication change |
| Sanity write | only the 3 approved `href` replacements |
| Commit / push / deploy | none |
| Root checkout | untouched |

---

## 7. Batch disposition

The exact three-row Sanity patch was approved by the user and applied successfully. Batch 1 is complete:

- Breadcrumb home link accessible name: **fixed and verified**.
- Nitrate article links: **fixed and verified**; all three destinations return 200.
- No further remediation (sitemap, `/styles`, duplicates, contrast, heading order, editorial links, malformed slug, test debt) was started.

A separate approval is required for any Batch 2 work.
