# Sanity image CDN fix — Vercel Image Optimization 402

**Date:** 2026-11-27
**Branch:** `fix/sanity-image-cdn-2026-11-27`
**Commits:** `0b5ede6` (initial CDN routing) + `ace3fbb` (honest srcSet + explicit alt)
**HEAD:** `ace3fbba13d77b2c03f406f861ae469b7192eebb`
**Worktree:** `F:\AquaMind\aqua_mind_blog\tmp\sanity-image-worktree`
**Base:** `origin/main` `2af845c`
**Status:** implemented, pushed, Preview deployed and **verified (0 × 402)**; production not deployed

---

## 1. Problem

Vercel Image Optimization quota is exceeded (dashboard 7.8K / 5K). When a Sanity image is requested through `/_next/image` and the variant is not already cached, Vercel returns **402 Payment Required**.

Reproduced on production with a fresh transformation of the TDS hero source:

| Request | Status |
|---|---|
| `/_next/image?url=<sanity TDS hero>&w=1200&q=72` (fresh variant) | **402** |
| `/_next/image?url=<sanity TDS hero>&w=1200&q=75` (already cached) | 200 |
| `/_next/image?url=%2Flogo-3d.png&w=96&q=75` (local logo) | 200 |

Evidence: `evidence/production-before-variants.txt`, `evidence/production-before-fresh-transforms.txt`.

---

## 2. Audit

- **22 `<Image>` tags total** in `app/`.
- **20 are Sanity-backed** across **16 files** (heroes, post cards, author avatars, database cards, wiki cards, inspiration cards, relationship thumbnails, compare thumbnails, portable-text figures).
- **2 are local `/public` images** (navbar + footer logo) — left on the default Next.js loader.
- No hardcoded `/_next/image` strings in source, no Sanity CSS background images.
- OG/metadata image URLs already point at Sanity and were never proxied.

---

## 3. Implementation

### 3.1 `lib/image-loader.ts` — Sanity URL rewriting and width caps

- `isSanityImageUrl(src)` accepts only `https://cdn.sanity.io/...`.
- `getSanitySourceWidth(src)` returns the `rect` crop width or the intrinsic width encoded in the asset filename.
- `sanityImageLoader` keeps `rect`/`crop`/`fp`/`fm`, drops `h`/`fit` (layout aspect stays CSS-controlled), sets `w`/`q`/`auto=format`, and never requests more than the source/crop width.
- `getSanityWidths` + `buildSanitySrcSet` generate the candidate ladder (see 3.2).

### 3.2 `app/components/SanityImage.tsx` — exact `srcSet` (review point 1)

**Why this replaced `next/image`:** `next/image` always regenerates `srcSet` from the global `deviceSizes` and explicitly deletes any caller-provided `srcSet` (`delete rest.srcSet` in `get-img-props.js`). With a loader that caps at the source width, Next would still advertise `1920w`/`3840w` while the loader returned a 1536px file. That is the mismatch raised in review.

`SanityImage` now renders a native `<img>` with a hand-built `srcSet`:

- **Fluid images** (`fill` or `sizes`): ladder `320, 480, 640, 750, 828, 1080, 1200, 1600, 1920, 2048, 2560, 3840`, filtered to `<= source/crop width`, plus the exact source width as the largest descriptor.
- **Fixed images** (no `sizes`): `1x/2x/3x` widths (`width`, `2×width`, `3×width`), filtered to `<= source width`; `sizes` defaults to `${width}px`.
- Every `Nw` descriptor is produced by the same width passed to Sanity, so **descriptor = returned image width**.
- `fill` keeps the same absolute inset styles as `next/image`; `className`, `width`/`height`, `loading`, `fetchPriority`, `decoding` are preserved.
- `priority` uses React 19 `preload()` from `react-dom`, preserving a `<link rel="preload" as="image" imagesrcset=... imagesizes=...>` for the hero.
- Local `/public` logos still use `<Image>` and Vercel optimization.

### 3.3 Explicit `alt` (review point 2)

`alt` is a required prop on `SanityImage` and is rendered explicitly (`alt={alt}`). The previous `<Image {...props}>` spread is gone, so the lint warning about a missing `alt` is resolved. The source-level guard test now also fails if any Sanity image tag lacks `alt=`.

### 3.4 Not changed

- `next.config.js` — no global loader, no `unoptimized: true`, `remotePatterns` retained.
- No UI/layout/metadata/content/Sanity/dependency changes.

---

## 4. Before / after request URLs

### TDS hero — `ph-gh-kh-tds-and-ammonia-explained-simply`

**Before (production proxy):**

```text
https://www.aquamind.life/_next/image?url=https%3A%2F%2Fcdn.sanity.io%2Fimages%2Fzeohjejw%2Fproduction%2F6eaa50c2...-1536x1024.png%3Frect%3D...&w=3840&q=75
```

Fresh variants return **402**.

**After (Preview, commit `ace3fbb`):**

```text
https://cdn.sanity.io/images/zeohjejw/production/6eaa50c2bb67d47c124356847cd4f46c19eeee73-1536x1024.png?rect=0%2C128%2C1536%2C768&w=1536&q=75&auto=format
```

| Check | Result |
|---|---|
| Status | `200` |
| Browser format | `image/avif`, 48,109 B at `w=828` |
| No Accept header | `image/png`, 920,738 B |
| Largest descriptor | `1536w` (source width) |
| `/_next/image` involved | **No** |

Other TDS heroes: `tds-meter...` → `w=1254` (WebP 101,810 B); `why-does-aquarium-tds...` → `w=3840` (WebP 423,034 B).

### Listings

`/species` first card:

```text
https://cdn.sanity.io/images/zeohjejw/production/d4fb59a484f78d4b3b308badd30cc26f7f5a5178-678x452.jpg?rect=38%2C0%2C603%2C452&w=603&q=75&auto=format
```

`200 image/webp`, 28,088 B (JPEG fallback 38,172 B).

Route counts (local production build): `/species` 217 direct Sanity images, `/posts` 18, `/equipment` 17, `/inspiration` 10 — **0** Sanity requests through `/_next/image`. Only local logos remain on `/_next/image` (200/304).

---

## 5. Descriptor verification (review point 1)

Each candidate URL was loaded and its `naturalWidth` compared to the descriptor. Local build and Preview agree.

### TDS hero (source/rect 1536)

| Descriptor | URL `w` | Measured width | Match |
|---:|---:|---:|---|
| 320w | 320 | 320 | yes |
| 480w | 480 | 480 | yes |
| 640w | 640 | 640 | yes |
| 750w | 750 | 750 | yes |
| 828w | 828 | 828 | yes |
| 1080w | 1080 | 1080 | yes |
| 1200w | 1200 | 1200 | yes |
| 1536w | 1536 | 1536 | yes |

`descriptor_mismatches = 0`; fallback `src` is `w=1536`.

### Small / fixed images

| Image | Descriptors | Measured | Match |
|---|---|---|---|
| Author avatar (28px) | 28w, 56w, 84w | 28, 56, 84 | yes |
| `/posts` card (470px source) | 320w, 470w | 320, 470 | yes |
| `/species` card (603px rect) | 320w, 480w, 603w | 320, 480, 603 | yes |

Before this change, an avatar requested `w=20` could be advertised with descriptors up to 3840w while the loader returned a capped file. Now fixed widths use 1x/2x/3x and stop at the source.

Evidence: `evidence/srcset-verification.txt` (local), `evidence/preview-verification.json` (Preview).

---

## 6. Tests and checks (review point 3)

### Focused

| Check | Result |
|---|---|
| `tests/sanity-image-loader.test.ts` | **16/16 pass** (URL rewrite, no `/_next/image`, quality default, param preservation, source/rect caps, descriptor ↔ width equality, 1x/2x/3x, small sources, guard that every Sanity tag uses `SanityImage` and has `alt`) |
| `npx tsc --noEmit` | exit 0 |
| `npm run lint` | exit 0 (no new warning; scoped `no-img-element` disable documented in the wrapper) |
| `npx next build` | exit 0 |

### Full suite — same command on base and branch

Command (stable on Windows; the default fork pool hit startup timeouts):

```text
npx vitest run --pool=threads --maxWorkers=1 --no-file-parallelism
```

| Tree | Commit | Files | Tests |
|---|---|---|---|
| Base `origin/main` | `2af845c` | 5 failed / 52 passed (57) | **650 passed / 5 failed (655)** |
| Branch | `ace3fbb` | 5 failed / 53 passed (58) | **666 passed / 5 failed (671)** |

The same 5 failures exist on base and branch: `compare` 1, `compatibility` 1, `phase9-ux` 2, `spec10n-integration` 1, plus `tests/search.test.ts` failing at import with 0 tests. The delta is exactly the 16 new tests. No unrelated baseline test was modified.

Evidence: `evidence/baseline-full-tests.log`, `evidence/branch-full-tests.log`, `evidence/focused-sanity-image-tests.log`, `evidence/tsc.log`, `evidence/lint.log`, `evidence/build.log`.

---

## 7. Tradeoffs and risks

1. **Sanity CDN replaces the Vercel proxy** — Sanity is also a CDN; removes a hop and the transformation quota.
2. **Native `<img>` instead of `next/image` for Sanity assets.** Needed for an exact `srcSet`. None of the audited usages use `placeholder="blur"`, `onLoad`, `onError`, `objectFit` props or `blurDataURL`; `fill`, `sizes`, `width`/`height`, `priority`, `loading`, `fetchPriority`, `className` are preserved. The file has a scoped `@next/next/no-img-element` disable with the reason.
3. **Preload parity.** `priority` calls React 19 `preload()`, and Preview shows one `<link rel="preload" as="image" imagesrcset=... imagesizes=100vw>` for the TDS hero.
4. **Format negotiation.** `auto=format` depends on `Accept`: browsers get AVIF/WebP, clients without support get the original PNG/JPEG (larger). Forcing `fm=webp` was rejected to keep compatibility.
5. **Small sources get short ladders.** A 470px card only offers `320w/470w`; that is intentional and honest — no fake `1920w` candidates.
6. **Local logos still use `/_next/image`** and currently return 200/304. If quota stays exceeded and their cache is evicted, a follow-up can pre-size those two files or mark only them `unoptimized`.
7. **New Sanity images must use `SanityImage`.** The source-level guard test covers the 16 audited files.
8. **No field CWV claim.** This is request routing/quota work, not a measured CWV improvement.

---

## 8. Preview verification

| Item | Value |
|---|---|
| Deployment id | `8105562813` |
| Environment | `Preview` |
| SHA | `ace3fbba13d77b2c03f406f861ae469b7192eebb` (matches HEAD) |
| State | `success` |
| URL | `https://aqua-mind-blog-93b4kjvu0-xing-zhuang-s-projects.vercel.app` |
| Production environment | `false` |

Loaded in the authenticated browser (`evidence/preview-verification.json`):

| Route | Sanity `<img>` tags | Sanity requests | Status | 402 | Sanity via `/_next/image` |
|---|---:|---:|---|---:|---:|
| TDS post | 6 | 12 | `200` | **0** | **0** |
| `/posts` | 18 | 2 | `200` | **0** | **0** |
| `/species` | 217 | 3 | `200` | **0** | **0** |

- Hero `srcSet`: 8 entries `320w…1536w`, **0 mismatches** (measured natural widths equal descriptors).
- Avatar: `28w/56w/84w`, **0 mismatches**.
- Listing cards: `320w/470w` and `320w/480w/603w`, **0 mismatches**.
- Priority hero preload link present.
- Only local `/logo-3d.png` remains on `/_next/image` (served 200/304).
- No request returned 402.

---

## 9. Rollback

Revert `ace3fbb` and `0b5ede6` (or the merge commit) to restore the previous `next/image` behavior. No data/config/dependency migrations.

---

## 10. Files changed (cumulative, 19)

- `lib/image-loader.ts` (new)
- `app/components/SanityImage.tsx` (new)
- `tests/sanity-image-loader.test.ts` (new)
- `app/components/PostCard.tsx`
- `app/components/PortableText.tsx`
- `app/components/database/DatabaseCard.tsx`
- `app/components/database/DatabaseGrid.tsx`
- `app/components/database/InspirationGrid.tsx`
- `app/components/database/RelationshipSection.tsx`
- `app/components/wiki/WikiHub.tsx`
- `app/posts/[slug]/page.tsx`
- `app/corals/[slug]/page.tsx`
- `app/equipment/[slug]/page.tsx`
- `app/inspiration/[slug]/page.tsx`
- `app/invertebrates/[slug]/page.tsx`
- `app/learn/[slug]/page.tsx`
- `app/plants/[slug]/page.tsx`
- `app/species/[slug]/page.tsx`
- `app/styles/[slug]/page.tsx`

No changes to `next.config.js`, `package.json`, `package-lock.json`, Sanity content, or SEO monitoring files.

---

## 11. Review follow-up

| Review point | Resolution |
|---|---|
| 1. srcSet descriptor vs width cap | Replaced `next/image` with native `<img>` + `getSanityWidths`/`buildSanitySrcSet`; every descriptor was measured against the returned image on local build and Preview — 0 mismatches; no upscaling. |
| 2. New `alt` lint warning | `alt` is a required, explicitly rendered prop; `npm run lint` exits 0. Guard test also requires `alt=` on Sanity image tags. |
| 3. Baseline failures | Re-ran the same full suite on `origin/main` `2af845c`: 650 passed / 5 failed (655), same 5 failures plus the `search.test.ts` import error; branch adds only the 16 new passing tests. Evidence saved. |

### Next steps

1. Final human review of the two commits (`0b5ede6`, `ace3fbb`).
2. Merge after approval; **production deployment not performed**.
3. After a production release, confirm the first cold TDS hero request returns 200 and that Vercel Image Optimization usage stops growing.
