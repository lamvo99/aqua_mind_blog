# Sanity Schema Audit — AquaMind Content Production Pipeline (Phase 0)

**Audit date:** 2026-12-07  
**Project / dataset:** `zeohjejw` / `production`  
**Read method:** `@sanity/client` with `perspective: "raw"` for inventory; production checks use the public CDN client.  
**Token:** read/write token exists in `.env.local`; no token value is reproduced here.  
**Important:** no write, draft creation, or publish mutation was executed during this audit.

---

## 1. Dataset and environment

| Item | Value |
|---|---|
| Project ID | `zeohjejw` |
| Dataset | `production` |
| Dataset ACL | `public` (public read; writes need a token) |
| Other datasets | none |
| Studio base path | `/studio` |
| App API version | `2026-05-25` default (`NEXT_PUBLIC_SANITY_API_VERSION`) |
| Public client | `lib/sanity.ts`, API `2023-05-03`, CDN on |
| Server client | `lib/sanity-server.ts`, API `2024-01-01`, CDN off, token |
| Studio config | `sanity/env.ts`, API `2026-05-25` default |

**Finding:** the app has three API-version sources. The pipeline must use one server-side configuration and record it in every artifact.

---

## 2. Document inventory (raw perspective)

| Type | Count | Notes |
|---|---:|---|
| all documents | 1,299 | includes drafts |
| `drafts.**` | 7 | 1 post, 4 invertebrates, 1 species, 1 plant |
| `post` | 49 | 1 native draft; 3 non-draft with `status: "draft"` |
| `author` | 1 | Xing Zhuang |
| `category` | 40 | 16 have published posts; many are taxonomy leaves |
| `collection` | 4 | learning paths |
| `tool` | 9 | Sanity tool documents, not the 16 static tool routes |
| `species` | 217 | |
| `plant` | 62 | |
| `coral` | 44 | |
| `invertebrate` | 57 | |
| `equipment` | 46 | |
| `problem` | 42 | |
| `inspiration` | 10 | |
| `comment` | 1 | |
| `subscriber` | 1 | |

### Draft inventory

| Draft ID | Type | Slug | `publishedAt` | `status` |
|---|---|---|---|---|
| `drafts.19a02b1e-19ee-4e4f-9412-0bba5ac0074a` | post | `live-rock-saltwater-aquarium` | 2026-11-30 | `draft` |
| `drafts.I9bI8W8ZWcEwyIzM9CuXNI` | species | `gnathonemus-petersii` | 2026-09-16 | null |
| `drafts.I9bI8W8ZWcEwyIzM9DJhXM` | invertebrate | `tylomelania-spp` | 2026-09-16 | null |
| `drafts.J1Tx0fWCuGNPno99A6UVmA` | invertebrate | `atya-gabonensis` | 2026-09-16 | null |
| `drafts.J1Tx0fWCuGNPno99A6UVyz` | invertebrate | `caridina-babaulti` | 2026-09-16 | null |
| `drafts.PZ8Kai1VvEL468NS2LLeDy` | invertebrate | `sea-cucumber` | null | null |
| `drafts.plant-ambulia` | plant | `ambulia` | 2026-07-31 | null |

**Finding S-03:** a native post draft can carry a `publishedAt`. Publication safety cannot rely on `status`; it must rely on the native `drafts.` ID and the absence of a published counterpart.

### Non-draft posts with `status: "draft"`

| `_id` | Slug | `publishedAt` |
|---|---|---|
| `ed1afb26-c583-4683-abb4-9b38a3064968` | `brown-diatoms-in-a-new-aquarium` | 2026-09-21 |
| `f8d9a1bd-648b-4356-8fbd-b1aed1c95496` | `gh-kh-aquarium-water-hardness` | 2026-11-08 |

These are non-draft documents with public `publishedAt` values. The public site's post queries do not filter `status`, so they are treated as published by the website. The pipeline must not repeat this pattern.

---

## 3. Post schema — exact fields

Source: `sanity/schemaTypes/post.ts`.

| Field | Type | Required / behavior | Pipeline mapping |
|---|---|---|---|
| `title` | string | Sanity validation requires it | `ArticlePackage.title` (approved metadata only) |
| `slug` | slug | Required; project slug rule | Generate, check collision, validate with `lib/slug.ts` |
| `excerpt` | text | Optional in schema | `ArticlePackage.excerpt` |
| `quickAnswer` | array of `block` | Optional | Optional editorial quick answer; approved Body content |
| `faqs` | array of object `{question, answer}` | Optional | Optional; no `_key` in schema, but API writes should include keys |
| `publishedAt` | datetime | Optional; Studio `initialValue` = now | **Leave unset** for pipeline drafts |
| `updatedAt` | datetime | Optional | Set only when editing an approved/updated draft |
| `status` | string | Optional; `draft` / `published` | Set `draft`; do **not** treat as publish control |
| `author` | reference → `author` | Optional | Use existing author `_id`; never invent |
| `categories` | array of reference → `category` | Optional | Use existing category `_id`s; no new taxonomy |
| `mainImage` | image, hotspot | Optional | Approved image asset only; no alt field in schema |
| `body` | array of `block` / `image` / `code` / `table` | Optional | Converted Portable Text; see §6 |
| `tags` | array of string | Optional | Reuse existing tag conventions; no tag spam |
| `isFeatured` | boolean | Default false | Explicit owner decision; default false |
| `relatedPosts` | array of reference → `post` | Optional | Actual published `_id`s only |
| `seo` | object | Optional | See §4 |
| `seo.metaTitle` | string | Optional | Approved SEO title |
| `seo.metaDescription` | text | Optional | Approved SEO description |
| `seo.ogImage` | image | Optional | Approved asset; reuse Main Image unless separate |

### Missing fields relevant to the pipeline

| Need | Schema status | Safe handling |
|---|---|---|
| Main image alt text | **Not declared** | Derive from approved title or add an additive `alt` field before relying on it |
| Body image alt/caption | **Not declared in schema** but present in existing data (22 images) | Add additive fields to the image block; otherwise Studio cannot edit them |
| Focus keyword / secondary keywords | **Not declared** | Store in workflow DB/metadata; do not write unknown fields to Sanity |
| OG image alt | **Not declared** | Derive from Main Image/title |
| Draft revision/version | Native Sanity `_rev` only | Read `_rev` before update; store expected revision |
| Publication control | `status` + `publishedAt` are independent | Use native `drafts.*` and leave `publishedAt` unset |

**Recommendation:** add only additive image fields (`alt`, `caption`) to the post image block and `mainImage` after owner approval. Do not add keyword fields unless the website consumes them.

---

## 4. Author, category, and table schemas

### Author (`sanity/schemaTypes/author.ts`)

`name` (required), `slug` (required), `image`, `role`, `bio` (block array), `socialLinks` (`website`, `facebook`, `instagram`, `youtube`, `twitter`).

Existing author: `Xing Zhuang`, slug `xing-zhuang`, `_id` `423346a3-a608-4433-8cbf-85d2a8fabb9d`.

### Category (`sanity/schemaTypes/category.ts`)

`title` (required), `slug` (required), `description`, `icon`, `color`, `parentCategory` (self-reference).

40 categories exist. The pipeline must query and select existing categories; it must not create categories automatically.

### Table (`sanity/schemaTypes/table.ts`)

`caption` string, `hasHeader` boolean (default true), `columns` array of `{label}`, `rows` array of `{cells: [{value}]}`.

Renderer (`app/components/ResponsiveTable.tsx`) expects `columns[].label`, `rows[].cells[].value`, and pads missing cells. Conversion must ensure `cells.length === columns.length` where possible.

---

## 5. Portable Text support

`app/components/PortableText.tsx` supports:

| Construct | Support | Notes |
|---|---|---|
| `normal` paragraph | yes | |
| `h1`–`h4` | yes | Public article page already renders its own H1; body H1 should be avoided |
| `blockquote` | yes | |
| bullet / number list | yes | one level; `level` is not used for nesting |
| `strong`, `em`, `code`, `strike-through`, `underline` | yes | |
| link marks | yes | `markDefs` with `href` |
| image block | yes | uses `asset`, `alt`, `caption` |
| code block | yes | `code`, `filename` |
| table | yes | `ResponsiveTable` |
| unknown block type | silently skipped | **Must be blocked in conversion/review** |
| nested lists | no renderer support | Flatten or block |
| callouts, embeds, video, footnotes | no | Block/flag |

### Existing body shape (all posts)

| Metric | Count |
|---|---:|
| block blocks | 7,324 |
| `normal` | 6,147 |
| `h2` | 558 |
| `h3` | 577 |
| `h4` | 4 |
| `h1` | 1 (legacy outlier) |
| `blockquote` | 37 |
| bullet list items | 1,937 |
| number list items | 245 |
| image blocks | 119 |
| tables | 77 |
| code blocks | 0 |
| body images with `alt` | 22 |
| body images with `caption` | 22 |
| link marks | 141 |

**Conversion contract:** normalized rich text → actual block objects with `_type`, `_key`, `style`, `children`, `markDefs`, `listItem`, `level`. Every block/cell/image needs stable keys. Unsupported constructs produce a validation error, not a silent drop.

---

## 6. Draft and mutation safety

### Native draft convention

Use `_id: "drafts.<uuid>"`. Do not set `publishedAt`. Set `status: "draft"`.

### Read-back verification

After create/update:

1. `client.getDocument(draftId)` (server token, no CDN).
2. Verify `_id`, `_type`, slug, `status`, `publishedAt === undefined`, body block count/types, references, image asset refs.
3. Store the returned `_rev` in the run for conflict detection.

### Manual edit conflict

Before updating an existing draft:

- Read current `_rev`.
- Compare with the `_rev` stored after the last pipeline write.
- If different, stop with `SANITY_REVISION_CONFLICT`; do not overwrite.

### Forbidden operations

- `publish`, `unpublish`, `delete` of published documents.
- Writing to non-draft IDs.
- Writing `publishedAt` during the pipeline.
- Creating categories, tags, authors, or related posts.
- Uploading an image whose rights are not approved.

---

## 7. Read contracts required by the pipeline

All queries must be parameterized, bounded, and select only needed fields.

### Published post candidates for internal links

```groq
*[_type == "post" && defined(publishedAt) && !(_id in path("drafts.**"))]
  | order(publishedAt desc) [0...$limit] {
    _id, title, "slug": slug.current, excerpt, publishedAt
  }
```

### Categories

```groq
*[_type == "category"] | order(title asc) {
  _id, title, "slug": slug.current, description
}
```

### Authors

```groq
*[_type == "author" && defined(slug.current)] {
  _id, name, "slug": slug.current, role
}
```

### Slug collision

```groq
count(*[_type == "post" && slug.current == $slug && !(_id in path("drafts.**"))])
```

### Existing article by slug/id

```groq
*[_type == "post" && (slug.current == $slug || _id == $id)][0] {
  _id, _rev, title, "slug": slug.current, status, publishedAt, body, seo
}
```

### Approved image asset verification

Use the asset document API (`client.getDocument(assetId)`) or the returned upload response; do not trust a URL alone.

---

## 8. Mapping matrix — internal `ArticlePackage` → Sanity `post`

| Internal field | Sanity field | Rule |
|---|---|---|
| `title` | `title` | Required; approved metadata |
| `slug` | `slug.current` | Validate `^[a-z0-9]+(?:-[a-z0-9]+)*$`, max 96, no collision |
| `excerpt` | `excerpt` | Required by pipeline policy; schema optional |
| `body` | `body` | Converted blocks/tables/images only |
| `categories[]` | `categories[]` | Existing `_id` refs only |
| `tags[]` | `tags[]` | Existing convention; no invented taxonomy |
| `relatedPosts[]` | `relatedPosts[]` | Actual published `_id` refs only |
| `mainImage.assetId` | `mainImage.asset._ref` | Approved asset only |
| `mainImage.alt` | Not declared | Derive from title or add field |
| `seo.metaTitle` | `seo.metaTitle` | Approved |
| `seo.metaDescription` | `seo.metaDescription` | Approved |
| `seo.focusKeyword` | Not declared | Keep in workflow metadata only |
| `seo.secondaryKeywords` | Not declared | Keep in workflow metadata only |
| `ogImage.assetId` | `seo.ogImage.asset._ref` | Approved; default Main Image |
| `publishedAt` | `publishedAt` | **Omit** |
| `status` | `status` | `"draft"` |
| `isFeatured` | `isFeatured` | Explicit owner decision; default false |

### Draft document shape

```json
{
  "_id": "drafts.<uuid>",
  "_type": "post",
  "title": "...",
  "slug": { "_type": "slug", "current": "..." },
  "excerpt": "...",
  "status": "draft",
  "author": { "_type": "reference", "_ref": "<existing author id>" },
  "categories": [{ "_type": "reference", "_ref": "<existing category id>" }],
  "body": [/* validated Portable Text */],
  "tags": ["..."],
  "isFeatured": false,
  "relatedPosts": [{ "_type": "reference", "_ref": "<published post id>" }],
  "seo": {
    "metaTitle": "...",
    "metaDescription": "..."
  }
}
```

No `publishedAt`. No publish action.

---

## 9. Sanity-specific findings and required decisions

| ID | Finding | Required decision/action |
|---|---|---|
| S-01 | Three API versions | Centralize on one server-side version |
| S-02 | Only `production` dataset | Create `staging` or approve safe test config |
| S-03 | `status` does not control public visibility | Enforce native drafts + no `publishedAt` |
| S-04 | Body image `alt`/`caption` not in schema | Add additive fields or derive/block |
| S-05 | No keyword fields | Keep keywords in workflow DB only |
| S-06 | Existing draft post has `publishedAt` | Do not copy existing draft patterns |
| S-07 | `proxy.ts` Studio auth inactive | Fix in active middleware after owner confirmation |
| S-08 | `mainImage` has no alt | Derive from title until schema is extended |
