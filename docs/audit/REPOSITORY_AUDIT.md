# Repository Audit — AquaMind Content Production Pipeline (Phase 0)

**Audit date:** 2026-12-07  
**Repository:** `F:\AquaMind\aqua_mind_blog`  
**Branch / commit:** `main` / `9f2a407`  
**Production:** `https://www.aquamind.life` (Vercel)  
**Scope:** repository, runtime, routing, auth, database, Sanity clients, Portable Text, tests, CI, and integration boundaries. No pipeline implementation was performed before this audit.

---

## 1. Executive summary

The public AquaMind site is a mature Next.js App Router application with a strong test baseline and a working Sanity CMS integration. It is **not** a suitable host for the pipeline without a small private application layer:

- There is **no authentication system** for a private dashboard.
- The intended Studio Basic Auth file (`proxy.ts`) is **not active** in this Next.js version. Production `/studio` returned HTTP 200 without an `Authorization` challenge.
- There is **no PostgreSQL**, no database dependency, and no `DATABASE_URL`.
- There is **no n8n**, OpenAI, Anthropic, image-provider, or XLSX dependency/configuration.
- The Sanity project has **only one dataset (`production`)**, with public read ACL. There is no staging dataset for an end-to-end Draft test.
- Existing public content queries rely on Sanity’s published perspective and `defined(publishedAt)`, not the `status` field. Draft safety must therefore use native `drafts.<id>` IDs and leave `publishedAt` unset.

The safe integration path is additive:

1. Keep every existing public route and Sanity document untouched.
2. Add `/admin` pages and `/api/admin/*` server routes behind explicit authentication.
3. Run all pipeline mutations on the Node.js runtime.
4. Create only native Sanity drafts (`drafts.<uuid>`); never call a publish mutation.
5. Use provider adapters and an inline/manual dispatcher so the workflow remains usable when n8n or AI providers are unavailable.

---

## 2. Runtime and dependency baseline

| Item | Observed |
|---|---|
| Node.js | `v22.17.0` |
| npm | `10.9.2` |
| Next.js | `15.5.22` (App Router) |
| React | `19.2.7` |
| TypeScript | `5.9.3`, `strict: true`, `noEmit: true` |
| Styling | Tailwind CSS `3.4`, PostCSS, `app/globals.css` |
| CMS | Sanity v3 (`sanity ^3.80.0`, `@sanity/client ^7.22.1`, `next-sanity ^9.12.3`) |
| Tests | Vitest `4.1.10`, Testing Library, `happy-dom` |
| Deployment | Vercel, no `vercel.json` |
| CI | `.github/workflows/seo-regression.yml` only (SEO check + lint; scheduled production smoke) |
| Lockfile | `package-lock.json` (npm) |

### Direct dependencies present

`@sanity/client`, `@sanity/code-input`, `@sanity/image-url`, `@sanity/vision`, `lucide-react`, `next`, `next-sanity`, `react`, `react-dom`, `sanity`, `styled-components`.

### Direct dependencies absent (required by the spec)

`pg` / `postgres`, `exceljs` / `read-excel-file` / `xlsx`, `openai`, `@anthropic-ai/sdk`, any queue/outbox library, any auth library, any object-storage SDK.

### Transitive packages observed

- `zod@3.25.76` is present transitively. It is **not** a direct dependency; it should be added explicitly before use.
- `sharp` is present transitively (Next image optimization). It may be used for image metadata, but not assumed as a public contract.

---

## 3. Repository structure and routing

### App Router routes (public)

`/`, `/about`, `/authors/[slug]`, `/category/[slug]`, `/collections`, `/collections/[slug]`, `/contact`, `/cookie-policy`, `/corals`, `/corals/[slug]`, `/database`, `/equipment`, `/equipment/[slug]`, `/finder`, `/hubs`, `/hubs/[slug]`, `/inspiration`, `/inspiration/[slug]`, `/invertebrates`, `/invertebrates/[slug]`, `/learn`, `/learn/[slug]`, `/plants`, `/plants/[slug]`, `/posts`, `/posts/[slug]`, `/privacy-policy`, `/problems`, `/problems/[slug]`, `/problems/diagnose`, `/search`, `/setup-planner`, `/species`, `/species/[slug]`, `/start-here`, `/styles`, `/styles/[slug]`, `/terms-of-service`, `/tools` and 16 tool routes, `/wiki`, `/studio/[[...tool]]`.

### API routes (existing)

| Route | Purpose | Notes |
|---|---|---|
| `GET/POST /api/comments` | Public comments | Writes a Sanity `comment`; in-memory rate limit; honeypot; text sanitization |
| `GET /api/categories` | Category list | Public read |
| `POST /api/newsletter` | Subscribe | Writes `subscriber`; no auth (public form) |
| `GET /api/newsletter/confirm` | Double opt-in | Token-based |
| `POST /api/revalidate` | Sanity webhook | Requires `SANITY_REVALIDATE_SECRET` |
| `GET /api/search` | Search | Public read |

No `/api/admin/*` or `/admin/*` exists.

### Route conventions to reuse

- App Router server components for pages; client components only for interactive pieces.
- API handlers use `NextRequest`/`NextResponse`.
- Validation is hand-written; no central schema validator.
- Errors are JSON `{ error: string }` with status codes.
- Rate limiting exists in `lib/rate-limit.ts` (in-process, best-effort on serverless).
- `lib/slug.ts` is the canonical slug rule and is shared with Sanity schemas.
- `lib/sanity.ts` is the public CDN client; `lib/sanity-server.ts` is the server token client.

---

## 4. Authentication and security

### Finding A1 — Studio Basic Auth is inactive (critical)

`proxy.ts` implements HTTP Basic Auth for `/studio/:path*`, but Next.js 15.5 uses `middleware.ts`. The build manifest confirms the only active middleware matcher is `/posts/:path*`:

```json
"matchers": [{ "originalSource": "/posts/:path*" }]
```

Production check:

```
GET https://www.aquamind.life/studio
-> 200, no WWW-Authenticate
```

`proxy.ts` is therefore dead code under the current runtime. `STUDIO_USERNAME` and `STUDIO_PASSWORD` exist in `.env.local` but are not enforced. Sanity itself still requires a Sanity account to edit, so this is not an anonymous write path, but the Studio UI and schema are publicly reachable.

### Finding A2 — No dashboard authentication

There is no session, password, RBAC, CSRF, or admin guard in the application. The pipeline must add authentication; it cannot reuse an existing user system.

### Recommended smallest secure approach

- Add Basic Auth for `/admin/:path*` and `/api/admin/:path*` in the **active** `middleware.ts`, using new `ACPP_ADMIN_USERNAME` / `ACPP_ADMIN_PASSWORD` (names only; values server-side).
- Enforce server-side authorization on every admin mutation, not just page rendering.
- Reject mutations whose `Origin` / `Sec-Fetch-Site` is not same-origin.
- Reuse `lib/rate-limit.ts` for login/admin write throttling; document its serverless best-effort limit.
- Separately, fix `/studio` protection with the existing `STUDIO_USERNAME` / `STUDIO_PASSWORD` only after owner confirmation (to avoid locking the owner out).
- Add `robots: { index: false, follow: false }` and `Disallow: /admin` to prevent indexing.

### Existing security controls

- `next.config.js` sets `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`, and HSTS.
- No Content-Security-Policy.
- Public comments route has a honeypot, text sanitization, and in-memory rate limiting.
- `lib/rate-limit.ts` explicitly documents that it is not durable on multi-instance serverless.

---

## 5. Database and durable state

- No PostgreSQL client, ORM, migration tool, or connection string.
- No `DATABASE_URL`, `POSTGRES_URL`, `NEON_*`, or `SUPABASE_*` environment names.
- Docker Desktop is installed on this machine, but the daemon is not running (`docker version` cannot connect to the Linux engine). There is no local database available for this audit.
- Existing persistence is Sanity only. Comments, subscribers, posts, and taxonomy all live in Sanity.
- No outbox, queue, job table, or durable workflow state exists.

**Implication:** PostgreSQL must be provisioned before Phase 3 integration/E2E can be considered complete. Phase 1 code can be written behind a repository interface and tested with fakes/`pg-mem`, but production state must not be simulated with in-memory maps.

---

## 6. Sanity integration

### Clients and configuration

| Client | File | API version | CDN | Token |
|---|---|---|---:|---|
| Public read | `lib/sanity.ts` | `2023-05-03` | yes | no |
| Server write/read | `lib/sanity-server.ts` | `2024-01-01` | no | `SANITY_API_TOKEN` |
| Studio | `sanity/env.ts` | `2026-05-25` (env default) | n/a | Sanity user session |

**Finding S1:** three different API versions are in use. The pipeline should introduce one server-side configuration (prefer `NEXT_PUBLIC_SANITY_API_VERSION` or a dedicated `ACPP_SANITY_API_VERSION`) and not silently pick a fourth.

### Project and dataset

- Project: `zeohjejw`
- Dataset: `production`
- ACL: `public` (public read; writes require token)
- Datasets available: **only `production`**. There is no staging/test dataset.
- `sanity.cli.ts` hardcodes the project ID/dataset while the app reads env vars.

**Finding S2:** acceptance requires a non-production Sanity dataset or an approved safe test configuration. Neither exists today.

### Existing content inventory (raw perspective)

| Type | Count |
|---|---:|
| Total documents | 1,299 |
| Draft documents (`drafts.**`) | 7 |
| `post` | 49 (1 native draft + 48 non-draft; 3 non-draft have `status: "draft"`) |
| `author` | 1 |
| `category` | 40 |
| `collection` | 4 |
| `tool` | 9 |
| `species` | 217 |
| `plant` | 62 |
| `coral` | 44 |
| `invertebrate` | 57 |
| `equipment` | 46 |
| `problem` | 42 |
| `inspiration` | 10 |
| `comment` | 1 |
| `subscriber` | 1 |

### Draft/status inconsistency (important)

- Native draft convention is `drafts.<id>`; one post uses `drafts.19a02b1e-...`.
- That draft has `status: "draft"` **and** `publishedAt: "2026-11-30T..."`.
- Two non-draft posts also have `status: "draft"` with `publishedAt` set (`brown-diatoms-in-a-new-aquarium`, `gh-kh-aquarium-water-hardness`).
- Public post queries filter `defined(publishedAt)`, not `status`.
- The public read client uses the CDN/published perspective, so `drafts.*` are not public. A non-draft document with `publishedAt` set can be public even if `status` says draft.

**Pipeline rule:** create `drafts.<uuid>`, leave `publishedAt` unset, set `status: "draft"`, and never treat `status` alone as publication control. This must be enforced in the mapping and read-back verification.

### Exact schema fields to map

See `docs/audit/SANITY_SCHEMA_AUDIT.md` for the full field table. Key constraints:

- `post.mainImage` is an image with hotspot but **no alt/caption subfields**.
- Body image blocks accept `alt` and `caption` in existing data (22 of 119), but the schema does not declare them.
- `post.seo` has `metaTitle`, `metaDescription`, `ogImage`; no focus/secondary keyword fields.
- `post.body` supports `block`, `image`, `code`, `table`; no callout, embed, footnote, or nested-list schema.
- Categories are references; tags are plain strings; related posts are references.
- `publishedAt` has a Studio `initialValue` of “now”, but API-created drafts can omit it.

---

## 7. Portable Text renderer

`app/components/PortableText.tsx` supports:

- Block styles: `normal`, `h1`, `h2`, `h3`, `h4`, `blockquote`.
- Lists: bullet and number, one level (renderer groups by `listItem` but does not nest by `level`).
- Marks: `strong`, `em`, `code`, `strike-through`, `underline`, `link`.
- Blocks: image (asset, alt, caption), code (filename/code), table (caption, columns, rows, cells).
- Unknown block types are silently skipped.

**Conversion rule:** the normalized rich-text model may only emit the constructs above. Anything else must be flagged in an artifact review, not silently dropped. Nested lists are not supported by the renderer and must be flattened or blocked.

---

## 8. Existing data flow (public site)

1. `lib/posts.ts` uses `client` (CDN, published) and queries `*[_type == "post" && defined(publishedAt)]`.
2. `getPostBySlug`, `getAllPosts`, and related queries select only public fields.
3. `app/posts/[slug]/page.tsx` renders Portable Text, metadata, author, and related content.
4. `lib/sanity-server.ts` is used only by comments/newsletter/revalidate-style server paths.
5. Sanity webhook `POST /api/revalidate` revalidates public paths after content changes.

**Pipeline must not alter these public queries or the public site’s rendering.** The admin layer will use its own server-only Sanity client and mapping layer.

---

## 9. CI, testing, and build

Baseline (see `BASELINE_TEST_REPORT.md`):

- `npm run lint`: pass
- `npx tsc --noEmit`: pass
- `npm run seo:check`: 44/44 pass
- Full Vitest: 909/909 pass, 76 files
- `npm run build`: pass
- No pre-existing failures

**Gap:** there are no tests for auth, DB repositories, workbook parsing, approval state, provider adapters, or Sanity draft mapping. New tests must be added per phase.

---

## 10. Safe integration design for the pipeline

### Keep untouched

- All public routes, layouts, metadata, sitemap, feed, and Sanity public queries.
- Existing Sanity documents (no migration in MVP).
- Existing public APIs and their behavior.
- Existing website dependencies/versions unless a new dependency is required and tested.

### Add

- `app/admin/**` — private dashboard pages with a nested admin layout.
- `app/api/admin/**` — authenticated server endpoints (Node.js runtime).
- `lib/acpp/**` — domain services (topics, runs, approvals, artifacts, providers, Sanity mapping, audit).
- `db/migrations/**` — PostgreSQL migrations.
- `lib/acpp/config.ts` — server-only config with feature flags and safe defaults.
- Tests under `tests/acpp/**`.

### Chrome isolation

The root layout currently renders the public Navbar and Footer on every route. To keep the admin dashboard private and focused without moving public routes into a new root layout:

- `middleware.ts` sets `x-acpp-admin: 1` for `/admin` requests after successful auth.
- Root layout reads that header and skips public Navbar/Footer for admin requests.
- `app/admin/layout.tsx` renders the admin shell.
- This is additive and reversible; it does not restructure public routes.

### Runtime boundaries

- Middleware (edge): Basic Auth, admin header, rate-limit key derivation, no DB.
- Admin API routes: `export const runtime = "nodejs"`; PostgreSQL, provider SDKs, Sanity write token.
- Sanity writes: only through the pipeline’s mapping service, only native drafts, only after G0–G5 approvals.

### Failure isolation

- Provider adapters are optional; missing keys produce `BLOCKED` with a human-readable reason, not a crash.
- A manual artifact-entry path remains available for Claude drafts and editorial work.
- n8n is optional initially; an inline dispatcher can run stages locally/on-demand. The n8n adapter is added in Phase 4.
- If the DB is unavailable, the dashboard shows a configuration error and public site remains unaffected.

---

## 11. Critical findings and risk register

| ID | Severity | Finding | Impact | Required action |
|---|---|---|---|---|
| A1 | Critical | `proxy.ts` Basic Auth is inactive; `/studio` is public | CMS UI exposure; false sense of security | Move auth to `middleware.ts`; confirm owner credentials |
| A2 | Critical | No dashboard auth | Admin APIs would be public if added naively | Add Basic Auth + server-side mutation guards |
| D1 | Critical | No PostgreSQL / `DATABASE_URL` | No durable workflow state | Provision managed Postgres or start local Docker |
| S1 | High | Three Sanity API versions | Inconsistent query behavior | Centralize server Sanity config |
| S2 | High | Only `production` dataset; no staging | E2E Draft test cannot be safely isolated | Create staging dataset or approve safe test config |
| S3 | High | `status` not used by public queries; existing draft-status posts are public | Wrong assumption could leak drafts | Use `drafts.*` + unset `publishedAt`; read-back verification |
| S4 | Medium | Body image `alt`/`caption` not in schema | Studio cannot edit required alt text | Add additive image fields |
| P1 | High | No n8n, OpenAI, Anthropic, image provider | Phases 4–6 blocked | Add env names + adapters; use manual fallback |
| X1 | Medium | No XLSX parser | Phase 2 blocked | Add `exceljs` (MIT) and test against reference workbook |
| T1 | Medium | No runtime schema validator as a direct dependency | Unsafe AI output | Add `zod` explicitly; validate all provider outputs |
| C1 | Medium | In-memory rate limiter only | Weak protection on serverless | Reuse for MVP; document limitation; add edge/provider limits later |

---

## 12. Decisions requested from the owner before Phase 1/3/7

1. **Authentication:** approve Basic Auth via `middleware.ts` for `/admin` and `/api/admin` using `ACPP_ADMIN_USERNAME` / `ACPP_ADMIN_PASSWORD`. Confirm whether `/studio` should also be protected with the existing `STUDIO_USERNAME` / `STUDIO_PASSWORD`.
2. **PostgreSQL:** provide a managed `DATABASE_URL` (Neon/Supabase/Vercel Postgres) or approve starting Docker Desktop for a local Postgres container. Recommend managed Postgres for staging/production.
3. **Sanity test dataset:** create a `staging` dataset (or approve an explicit safe test configuration) and provide a scoped `SANITY_STAGING_TOKEN`. Do not run the end-to-end Draft test against `production`.
4. **n8n:** provide `N8N_WEBHOOK_URL` and `N8N_WEBHOOK_SECRET` when available. Phase 4 will ship the signed contract and an inline fallback until then.
5. **AI providers:** provide `OPENAI_API_KEY` and `ANTHROPIC_API_KEY` when available. Until then, adapters are implemented and tested with fixtures; stages remain blocked/manual.
6. **Image provider:** confirm the provider or keep manual upload + no-image only for MVP.

No secret values should be committed or pasted into the repository. Names and setup steps only.
