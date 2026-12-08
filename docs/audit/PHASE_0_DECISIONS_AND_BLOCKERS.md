# Phase 0 — Decisions, Blockers, and Safe Next Step

**Status:** Phase 0 audit complete. No pipeline implementation code has been written.  
**Baseline:** lint, TypeScript, 909 tests, SEO 44/44, and production build all pass.

---

## 1. What can proceed without new credentials

These can be built and tested locally with mocks/fakes:

- `/admin` shell with Basic Auth in the active `middleware.ts`.
- PostgreSQL schema/migrations and typed repositories (code only).
- Workbook import parser and topic library.
- Run/approval state machine and audit service.
- Provider adapter interfaces, versioned prompts, runtime schema validation.
- Sanity mapping and Portable Text conversion (unit tests).
- Manual image upload/no-image paths.
- Inline stage dispatcher (no n8n).

## 2. What cannot be validated until the owner acts

| Area | Missing | Why it blocks |
|---|---|---|
| Durable DB | PostgreSQL + `DATABASE_URL` | Phase 3 integration, restart/recovery tests, Phase 8 E2E |
| Sanity staging | `staging` dataset + scoped token | Phase 7/8 Draft test must not touch `production` |
| AI | `OPENAI_API_KEY`, `ANTHROPIC_API_KEY` | Phase 5 live calls; adapters can still be fixture-tested |
| n8n | `N8N_WEBHOOK_URL`, `N8N_WEBHOOK_SECRET` | Phase 4 live orchestration; inline fallback works without it |
| Image provider | provider key | Phase 6 AI image path; manual upload/no-image still works |
| Studio auth | owner confirmation to enable Basic Auth | Avoid locking the owner out of `/studio` |

## 3. Recommended decisions

### D1 — Authentication

**Recommendation:** Basic Auth in `middleware.ts` for `/admin/:path*` and `/api/admin/:path*`, using:

- `ACPP_ADMIN_USERNAME`
- `ACPP_ADMIN_PASSWORD`

Add server-side same-origin checks for mutations. Do not rely on hidden buttons.

**Studio:** separately protect `/studio/:path*` with the existing `STUDIO_USERNAME` / `STUDIO_PASSWORD`, after the owner confirms. The current `proxy.ts` is dead under Next 15.5.

### D2 — PostgreSQL

**Recommendation:** a managed PostgreSQL instance (Neon, Supabase, or Vercel Postgres) with:

- `DATABASE_URL` (server-only)
- `DATABASE_SSL` if required by the provider

Use `pg` + SQL migrations. Local Docker is installed but its daemon is not running; a managed database is the safer path for staging/production.

### D3 — Sanity staging

**Recommendation:** create a `staging` dataset and a scoped token:

- `SANITY_STAGING_PROJECT_ID` (or reuse project ID)
- `SANITY_STAGING_DATASET=staging`
- `SANITY_STAGING_TOKEN`

The E2E test must create a draft in `staging`, read it back, and never publish. Do not run the E2E Draft test against `production`.

### D4 — n8n

**Recommendation:** provide `N8N_WEBHOOK_URL` and `N8N_WEBHOOK_SECRET` when the instance exists. Until then:

- Implement the signed webhook contract and replay protection.
- Ship an inline dispatcher so Phases 1–3/5/6 work manually.
- Do not make n8n the source of truth.

### D5 — AI providers

**Recommendation:** provide keys when available:

- `OPENAI_API_KEY`, optional `OPENAI_MODEL`
- `ANTHROPIC_API_KEY`, optional `ANTHROPIC_MODEL`

Until then:

- Implement adapters behind interfaces.
- Validate every response with Zod.
- Use golden fixtures and `PROVIDER_NOT_CONFIGURED` blockers.
- Keep a manual artifact-entry path.

### D6 — XLSX parser

**Recommendation:** add **`exceljs`** (MIT) as a direct dependency. It reads multiple worksheets, merged cells, and raw cell values without the licensing/security concerns of older SheetJS distributions.

### D7 — Runtime validation

**Recommendation:** add **`zod`** as a direct dependency (currently transitive at `3.25.76`) and validate every provider output and Sanity payload before storage/mutation.

### D8 — Sanity body image fields

**Recommendation:** add additive `alt` and `caption` fields to body image blocks (and optionally `mainImage.alt`) so approved alt text is editable in Studio and preserved by the pipeline. This is additive; it does not change existing content.

## 4. Environment variable names to add (names only)

```text
DATABASE_URL
ACPP_ADMIN_USERNAME
ACPP_ADMIN_PASSWORD
ACPP_INTERNAL_SECRET
ACPP_BASE_URL
OPENAI_API_KEY
OPENAI_MODEL
ANTHROPIC_API_KEY
ANTHROPIC_MODEL
N8N_WEBHOOK_URL
N8N_WEBHOOK_SECRET
IMAGE_PROVIDER_API_KEY
IMAGE_PROVIDER_MODEL
SANITY_STAGING_DATASET
SANITY_STAGING_TOKEN
ACPP_MAX_UPLOAD_BYTES
```

Never commit values. Never use `NEXT_PUBLIC_` for any of these.

## 5. Exact next step

Phase 1 will implement:

1. Active `middleware.ts` Basic Auth for `/admin` and `/api/admin` plus the admin chrome header.
2. `app/admin` shell and a configuration-status page.
3. PostgreSQL migrations for `topic_imports`, `topics`, `production_runs`, `artifacts`, `approvals`, `assets`, `audit_events`, `provider_usage`, `outbox_events`.
4. Typed repository interfaces with an in-memory test adapter and a `pg` adapter.
5. Audit event service with correlation IDs and redaction.
6. Feature/config checks for DB, Sanity staging, AI, n8n, and image providers.
7. Tests for auth boundaries, config checks, migrations, and repository contracts.

Phase 1 can start immediately with mocks. Phase 3 integration and Phase 7/8 E2E require D2/D3.

**No public route, public Sanity document, or publish operation will be changed by Phase 1.**
