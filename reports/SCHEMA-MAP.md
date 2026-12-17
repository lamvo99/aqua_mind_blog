# SCHEMA-MAP — AquaMind Sanity project

Project: `zeohjejw` · Dataset: `production` · API version: `2024-01-01` (env fallback) · Studio basePath `/studio`.
Schema source: `sanity/schemaTypes/index.ts` and `sanity/schemaTypes/*.ts`.

## Document types (schema files)

| Type | Schema file | Public route | Count (published docs, backup 2026-12-17) | Notes |
|---|---|---|---:|---|
| `post` | `sanity/schemaTypes/post.ts` | `/posts/[slug]` | 56 non-draft docs (55 public URLs incl. 2 status=draft with publishedAt) + 19 draft docs | Fields: title, slug, excerpt, quickAnswer (blocks), faqs[{question,answer}], publishedAt, updatedAt, status, author ref, categories refs, mainImage, body (block/image/code/table), tags, isFeatured, relatedPosts, seo{metaTitle, metaDescription, ogImage}. No references field yet. |
| `species` | `sanity/schemaTypes/species.ts` | `/species/[slug]` | 216 | Fish care database. Fields incl. name, slug, scientificName, aliases, sizeCm, tankSizeMinL, minTankLengthCm/WidthCm, tempMinC/MaxC, phMin/Max, ghMin/Max, diet, temperament, difficulty, difficultyContext, bioload, group, region, waterType, knowledgeBody{overview, adultSizeGrowth, tankRequirements, feeding, behavior, compatibility, swimmingSpaceFootprint, practicalVerdict}, relatedProblems, relatedPosts, compatible*/predatorPrey/reef interactions, mainImage, seo. No sources/careEvidence populated. |
| `plant` | `sanity/schemaTypes/plant.ts` | `/plants/[slug]` | 61 | name, scientificName, aliases, group, growth, growthForm, light, co2, placement, propagation, phMin/Max, tempMinC/MaxC, difficulty, region, aquariumStyle, redPlant, waterType, knowledgeBody, relatedProblems, suitableEquipment, mainImage, seo. No sources populated. |
| `coral` | `sanity/schemaTypes/coral.ts` | `/corals/[slug]` | 44 | name, scientificName, coralType, group, difficulty, light, flow, placement, aggression, photosynthetic, reefCompatibility, tempMinC/MaxC, waterType, knowledgeBody, relatedProblems, suitableEquipment, mainImage, seo. No sources populated. |
| `invertebrate` | `sanity/schemaTypes/invertebrate.ts` | `/invertebrates/[slug]` | 53 | name, scientificName, group, sizeCm, diet, temperament, difficulty, waterType, temp/ph ranges, region, knowledgeBody, relatedProblems, relatedPosts, compatibility fields, mainImage, seo. No sources populated. |
| `equipment` | `sanity/schemaTypes/equipment.ts` | `/equipment/[slug]` | 46 | name, slug, category, excerpt, tankSizeMinL/MaxL, powerW, flowRateLh, pros, cons, aquariumStyle, group, compatibleEquipment, relatedProblems/Posts, mainImage. No sources populated. |
| `problem` | `sanity/schemaTypes/problem.ts` | `/problems/[slug]` | 42 | title/name, slug, category, waterType, excerpt, symptoms, causes, whatToCheck, whatNotToDo, aliases, relatedPosts, relatedTools. No sources field. |
| `category` | `sanity/schemaTypes/category.ts` | `/category/[slug]` | 40 | title, slug, description. |
| `inspiration` | `sanity/schemaTypes/inspiration.ts` | `/inspiration/[slug]` (redirects to `/scapes`? see next.config redirect `/inspiration`→`/scapes`) | 10 | Scape examples. |
| `tool` | `sanity/schemaTypes/tool.ts` | `/tools/*` (static tool routes) | 9 | Tool metadata/FAQ content. |
| `collection` | `sanity/schemaTypes/collection.ts` | `/collections/[slug]`, `/learn/[slug]`? | 4 | Learning collections. |
| `author` | `sanity/schemaTypes/author.ts` | `/authors/[slug]` | 1 | Single author Xing Zhuang. Fields: name, slug, image, role, bio (blocks), socialLinks{website, facebook, instagram, youtube, twitter}. |
| `siteSettings` | (in sanity/schemaTypes) | global | 1 | Singleton. |
| `subscriber`, `comment`, `contentRequest` | schemaTypes | API endpoints | 1 subscriber, 1 comment | Internal/engagement. |

## Shared object types

- `blockContent.ts` — portable text blocks, tables, code, images.
- `imageWithAlt.ts` — image + alt text object.
- `seo.ts` — metaTitle, metaDescription, ogImage.
- `careEvidence.ts` — `evidenceSource`, `careBasisEntry`, `careConfidenceEntry`, `careDisagreement` (defined in schema, not populated in current published records).
- `knowledgeStructures.ts` — species/coral/plant/invertebrate/equipment `knowledgeBody` structured sections, compatibility/predator-prey/reef interaction entries.
- `table.ts` — native Portable Text table block.

## Data layer / routes

- `lib/posts.ts` — GROQ queries for posts/categories/authors; public post queries filter `defined(publishedAt)` only (**do not filter `status == "published"`**).
- `lib/database.ts`, `lib/relationship-data.ts`, `lib/hubs.ts`, `lib/seo/jsonld.tsx`, `lib/seo/post-metadata.ts`.
- Sitemap source: `app/sitemap.ts` (616 URLs in live baseline).
- Revalidation endpoint: `POST /api/revalidate` (`app/api/revalidate/route.ts`), secret via `SANITY_REVALIDATE_SECRET`; revalidates path/tags plus `/sitemap.xml`, `/feed.xml`.
- Dynamic route behaviour: all 13 `[slug]` routes now use `dynamicParams = true` + `notFound()` in metadata and page (commit `1a8d6e6`, `8ac2c76`); root `app/loading.tsx` removed to avoid soft-200 404s.

## Mutations

All CMS mutations must be logged to `reports/sanity-mutations.jsonl` with before/after and document id. Read access token: `SANITY_API_TOKEN` from `.env.local` (never commit/print).
