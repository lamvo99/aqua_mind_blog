# Content-Plan Workbook → Site Cluster Map

**Workbook:** `F:\AquaMind\aqua_mind_blog\aquarium_content_plan.xlsx`  
**Workbook type:** Vietnamese thematic content plan (14 sheets), not a URL/slug registry.  
**Rule applied:** no planned topic is assumed published. A URL is treated as published only because it exists in the live sitemap and returns the observed page.

## 1. Workbook sheets

| Sheet | Rows (approx.) | Theme |
|---|---:|---|
| 📊 Mục Lục | 24 | Master index of 14 groups |
| 🦐 Tôm Cảnh | 73 | Neocaridina, Caridina, Sulawesi, disease, breeding, shrimp tanks |
| 🐠 Cá Nước Ngọt | 87 | Betta, Discus, Goldfish, Tetra, Cichlid, Corydoras, Pleco |
| 🌊 Cá & Sinh Vật Biển | 49 | Marine fish and invertebrates |
| 🪸 San Hô & Reef | 48 | LPS/SPS/soft corals, reef setup |
| 🌿 Thủy Sinh | 58 | Aquatic plants, aquascaping |
| 🎨 Phong Cách Nghệ Thuật | 40 | Iwagumi, nature, Dutch, biotope styles |
| 🔧 DIY Tự Làm | 43 | DIY filters, lighting, CO2, stands |
| 💊 Bệnh & Điều Trị | 37 | Parasites, bacterial/fungal disease, treatment |
| ⚙️ Kỹ Thuật & Thiết Bị | 40 | Filtration, nitrogen cycle, equipment |
| 🌱 Terrarium & Paludarium | 27 | Terrarium/paludarium builds |
| 🛒 Mua Bán & Cộng Đồng | 25 | Buying, community, livestock sourcing |
| 🎓 Hướng Dẫn Người Mới | 30 | Beginner path, budgeting, first tank |
| ⭐ Review Thiết Bị | 26 | Equipment reviews |
| 🔬 Khoa Học & Nghiên Cứu | 22 | Ecology, research |
| 📱 Social Media Content | 30 | Short-form social scripts |

## 2. Mapping to the site's published families

The workbook uses thematic groups; the site uses English database families, hubs, article categories, styles and inspiration. The mapping below is **structural**, not a one-to-one slug map.

| Workbook theme | Site family / cluster | Published URLs in this audit | Notes |
|---|---|---:|---|
| 🐠 Cá Nước Ngọt + 🌊 Marine fish | `species/detail` | 181 | Site also has 27 species pages outside the discovered set |
| 🌿 Thủy Sinh | `plants/detail` | 52 | Includes mosses, stems, rosettes, floaters |
| 🦐 Tôm Cảnh + marine invertebrates | `invertebrates/detail` | 42 | Shrimp, snails, crabs, stars, anemones |
| 🪸 San Hô & Reef | `corals/detail` | 32 | LPS/SPS/soft |
| 💊 Bệnh & Điều Trị | `problems/detail` | 25 | 44 problem pages exist in the sitemap; 19 are outside the GSC discovered set |
| ⚙️ Kỹ Thuật & Thiết Bị + ⭐ Review Thiết Bị | `equipment/detail` | 22 | Reference cards, not reviews |
| 🎓 Hướng Dẫn Người Mới | `hubs` + `category/beginner-guides` + beginner posts | 2 hubs + 1 archive | Hubs are the intended pillar layer |
| 🎨 Phong Cách Nghệ Thuật | `styles/detail` + `inspiration/detail` | 2 + 4 | Style guides vs visual concepts |
| 🔬 Khoa Học & Nghiên Cứu | `category/science-and-research` + posts | 1 archive + posts | Posts carry most of the depth |
| 📱 Social Media | Not a site family | 0 | Out of scope for this indexing audit |
| 🌱 Terrarium & Paludarium | Not published as a site family | 0 | **Opportunity**, not a defect in the 374 |
| 🛒 Mua Bán & Cộng Đồng | No dedicated family | 0 | **Opportunity**, not a defect in the 374 |
| 🔧 DIY Tự Làm | No dedicated family; some posts | 0 | Opportunity/editorial gap |

## 3. Published families not explicitly keyed in the workbook

The workbook is article-topic-led. The site also has:

- database entity records (species, plants, corals, invertebrates, equipment);
- knowledge hubs (`/hubs`, `/hubs/aquarium-equipment`);
- blog category archives (`/category/*`);
- long-form posts (`/posts/*`);
- style and inspiration records.

These are **site architecture extensions**, not planned article topics. They should be evaluated as indexable page types in their own right, which is why this audit treats category archives and inspiration records separately from articles.

## 4. Planned vs published

- **Published and in scope:** the 374 discovered URLs, all in the live sitemap.
- **Published but outside the discovered set:** 27 species pages, 19 problem pages, equipment/problem pages not in the GSC export, 35 other posts, and indexable hubs/tools. These are referenced only where they are duplicate targets or link sources.
- **Planned but not confirmed published:** the workbook topics without a matching live URL. The workbook has no slug column, so a topic-to-URL match would be speculative. They are therefore **not** counted as missing pages and not added to the backlog as defects. They are noted as content opportunities at the theme level only.
- **Not published and not in the workbook:** no claim is made.

## 5. Cluster observations from the map

1. The workbook is much broader than the current database. Terrarium/paludarium, buying/community and DIY have no dedicated published family. That is a content-strategy gap, not a reason to index the 374.
2. The site's database + hubs architecture is the strongest asset. The weakest layer is the category archives, which duplicate `/posts` and the hubs.
3. The problem cluster is the most editorially sensitive: the workbook treats disease/treatment as a major theme, while all 25 discovered problem pages are explicitly incomplete.
4. The workbook's shrimp and plant themes are well represented, but the shrimp pages have a same-species morph proliferation and the plant pages have cultivar overlap. Both need a page-standard decision, not more pages.
5. The workbook's equipment/review theme is represented by thin reference cards, not buying guides. This is the largest intent-to-content mismatch in the discovered set.

## 6. Limits

- The workbook has no URL, slug, status or publication-date columns.
- It does not distinguish published from planned.
- It is in Vietnamese; the site is in English. Topic equivalence is semantic, not literal.
- No Sanity content inventory was read for this audit; publication status comes from the live sitemap and rendered pages.
