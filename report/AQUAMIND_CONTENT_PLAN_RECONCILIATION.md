# AQUAMIND — CONTENT PLAN RECONCILIATION

**Phase:** Database Coverage Phase 1
**Date:** 2026-11-20
**Status:** PARTIAL — workbook reconciled; supplied content-production workflow file was not present.
**Source:** `aquarium_content_plan.xlsx` (read-only; no workbook edits)

---

## 1. Workbook inventory

| Item | Value |
|---|---|
| Worksheets | **29** |
| Topic rows (row 3 onward, column C non-empty) | **1,004** |
| Index sheet declared groups | **6** |
| Index sheet declared topics | **343** |
| Unindexed worksheets | **23** |
| Unindexed topic rows | **661** |
| Topic type `Series` | 115 |
| Topic type `Bài đơn` | 889 |
| Exact duplicate normalized topics | **0** |
| Near-duplicate groups within the same sheet/group at token Jaccard ≥0.85 | **0** |

**Key finding:** the index sheet describes only six groups / 343 topics, while the workbook actually contains 29 sheets / 1,004 topics. The index is materially incomplete and must not be used as the workbook’s coverage denominator.

The content-production workflow file named in the prompt (`AQUAMIND_CONTENT_PRODUCTION_WORKFLOW(1).md`) was not present anywhere in the repository. Its stated principles (people-first, evidence-based, no fabricated experience, editorial-led) could not be independently inspected; this is a documented evidence limitation.

---

## 2. Classification method

Each topic was auto-classified against current published content:

1. Normalize Vietnamese/English text (remove diacritics, punctuation, case).
2. Match against 37 published article titles.
3. Match against 430 published entity names, scientific names, aliases and local names.
4. Match against 43 problem titles.
5. Apply sheet-scope rules for article-only/out-of-scope groups.
6. Mark entity-oriented sheet topics with no match as `structured-record-gap` at **LOW** confidence; these are **not** automatically approved database records.
7. Near-duplicate scan within the same sheet/group.

Classification is a reconciliation aid, not proof that a topic should become an entity. Every LOW-confidence row requires editorial review.

---

## 3. Aggregate classification

| Classification | Rows | Share |
|---|---:|---:|
| Existing structured record | 202 | 20.1% |
| Existing published article | 0 | 0.0% |
| Existing problem record | 3 | 0.3% |
| Structured record gap (candidate, low confidence) | 272 | 27.1% |
| Editorial/problem gap | 106 | 10.6% |
| Editorial/equipment gap | 25 | 2.5% |
| Missing editorial opportunity | 85 | 8.5% |
| Duplicate / near duplicate | 0 | 0.0% |
| Out-of-scope / article-only | 311 | 31.0% |

The zero “existing published article” count is a matching-method result: the workbook is written in Vietnamese and mostly uses topic phrasing, while the 37 published articles have English titles. It does **not** mean the plan has no overlap with the blog; a bilingual manual mapping is required before using the workbook as an article backlog.

---

## 4. Sheet-level summary

| Worksheet | Topics | Existing entity | Existing article | Entity-oriented gap | Problem/equipment gap | Out-of-scope/article-only |
|---|---:|---:|---:|---:|---:|---:|
| ⚙️ Kỹ Thuật & Thiết Bị | 38 | 13 | 0 | 0 | 25 | 0 |
| ⭐ Review Thiết Bị | 24 | 3 | 0 | 0 | 0 | 21 |
| 🌊 Cá & Sinh Vật Biển | 47 | 16 | 0 | 31 | 0 | 0 |
| 🌏 Cá Bản Địa Việt Nam | 17 | 1 | 0 | 16 | 0 | 0 |
| 🌡️ Quản Lý Hồ Nâng Cao | 23 | 3 | 0 | 0 | 0 | 0 |
| 🌱 Terrarium & Paludarium | 25 | 0 | 0 | 0 | 0 | 25 |
| 🌿 Thủy Sinh | 56 | 25 | 0 | 31 | 0 | 0 |
| 🎓 Hướng Dẫn Người Mới | 28 | 1 | 0 | 0 | 0 | 0 |
| 🎣 Câu Cá & Hồ Ngoài Trời | 26 | 13 | 0 | 0 | 0 | 13 |
| 🎨 Phong Cách Nghệ Thuật | 38 | 0 | 0 | 0 | 0 | 0 |
| 🎵 Trải Nghiệm & Lifestyle | 22 | 0 | 0 | 0 | 0 | 22 |
| 🐞 Pest & Problem Solving | 27 | 1 | 0 | 0 | 25 | 0 |
| 🐠 Cá Nước Ngọt | 85 | 38 | 0 | 47 | 0 | 0 |
| 🐢 Bò Sát & Lưỡng Cư Bán Thủy | 24 | 0 | 0 | 0 | 0 | 24 |
| 💊 Bệnh & Điều Trị | 35 | 0 | 0 | 0 | 33 | 0 |
| 💡 Mẹo & Tricks | 26 | 1 | 0 | 0 | 0 | 25 |
| 📖 Hướng Dẫn Loài Cụ Thể | 77 | 37 | 0 | 40 | 0 | 0 |
| 📚 Lịch Sử & Văn Hóa | 15 | 2 | 0 | 0 | 0 | 13 |
| 📱 Social Media Content | 28 | 2 | 0 | 0 | 0 | 26 |
| 📸 Nhiếp Ảnh & Video | 17 | 0 | 0 | 0 | 0 | 17 |
| 🔄 Chăm Sóc Định Kỳ | 50 | 2 | 0 | 0 | 48 | 0 |
| 🔧 DIY Tự Làm | 41 | 4 | 0 | 0 | 0 | 37 |
| 🔬 Khoa Học & Nghiên Cứu | 20 | 0 | 0 | 0 | 0 | 20 |
| 🗺️ Thủy Sinh Thế Giới | 16 | 0 | 0 | 0 | 0 | 16 |
| 🛒 Mua Bán & Cộng Đồng | 23 | 0 | 0 | 0 | 0 | 23 |
| 🦐 Tôm Cảnh | 71 | 19 | 0 | 52 | 0 | 0 |
| 🧩 Sinh Vật Đặc Biệt | 29 | 5 | 0 | 24 | 0 | 0 |
| 🧪 Hóa Chất & Sản Phẩm | 30 | 1 | 0 | 0 | 0 | 29 |
| 🪸 San Hô & Reef | 46 | 15 | 0 | 31 | 0 | 0 |

---

## 5. Highest-value observations

### 5.1 Structured coverage opportunities

- **Vietnamese native fish:** 16/17 topics in `🌏 Cá Bản Địa Việt Nam` have no mapped entity; the live data has only 5 species whose `origin` mentions Vietnam and **no species `region = Vietnam`**.
- **Wild/rare Betta and shrimp:** many `📖 Hướng Dẫn Loài Cụ Thể` and `🐠 Cá Nước Ngọt` topics name species not present in the current records (e.g., Betta mahachaiensis, B. albimarginata, B. channoides, B. persephone, Sakura/Fire Red/Blue Velvet trade morphs).
- **Coral groups:** 31 topics in `🪸 San Hô & Reef` have no direct entity match; the database has 48 coral records but no `relatedPosts` at all.
- **Marine setup:** 31 topics in `🌊 Cá & Sinh Vật Biển` are entity-oriented gaps; there is no marine/reef knowledge hub and no FOWLR setup collection.
- **Plant groups:** 31 topics in `🌿 Thủy Sinh` are candidate records; the database has 62 plant records and strong low-tech coverage.

### 5.2 Article-only / out-of-scope

311 topics are on sheets whose subject matter is article/marketing/community content rather than structured database entities: social media, photography/video, marketplace, reptiles/amphibians, outdoor fishing/pond, history/culture, lifestyle, DIY, product reviews, terrarium/paludarium, and chemistry/products. These should remain editorial or be explicitly excluded from the database backlog.

### 5.3 Duplicate/overlap

No exact or same-group near duplicates were detected. The workbook does contain overlapping series themes (e.g., betta care across `🐠 Cá Nước Ngọt` and `📖 Hướng Dẫn Loài Cụ Thể`; shrimp care across `🦐 Tôm Cảnh`, `📖 Hướng Dẫn Loài Cụ Thể`, and `🔄 Chăm Sóc Định Kỳ`), but they are different editorial angles rather than duplicates. Manual editorial review should decide whether to merge series.

---

## 6. Topics that should remain articles rather than database entities

- Disease/treatment deep-dives that are not a single problem record (e.g., medication protocols, quarantine essays).
- Setup walkthroughs and “how to” topics (articles/collections, not entities).
- Product reviews, DIY builds, photography, social media, marketplace, history, lifestyle.
- Comparative “vs” topics and opinion pieces.
- Tank-style theory and aquascaping design essays.

A database entity is justified only when the topic describes a distinct organism, equipment item, problem, or setup collection with stable fields and a detail route.

---

## 7. Recommended content-plan cleanup (no workbook edits made)

1. Fix the index sheet to enumerate all 29 worksheets and their true topic counts, not 6 groups / 343.
2. Mark article-only sheets explicitly as editorial, not database backlog.
3. Add a bilingual mapping column for Vietnamese common names to English entity names/scientific names.
4. Split species-care topics from comparative/opinion topics.
5. Mark `fowlr`-related and native-Vietnam rows as decisions, not automatic records.
6. Add a status column for `existing entity`, `candidate entity`, `article only`, `out of scope`, `needs review`.

---

## 8. Full topic-level appendix

<details>
<summary>All 1,004 workbook topics with sheet/row, classification and match evidence</summary>

| Sheet | Row | Group / Series | Topic | Classification | Matched evidence | Confidence |
|---|---:|---|---|---|---|---|
| 🦐 Tôm Cảnh | 3 | Tôm Neocaridina | Tôm Cherry - Giới thiệu và phân loại màu sắc | existing-structured-record | invertebrate: Red Cherry Shrimp (neocaridina-davidi) | HIGH |
| 🦐 Tôm Cảnh | 4 | Tôm Neocaridina | Cách nuôi tôm Cherry cho người mới bắt đầu | existing-structured-record | invertebrate: Red Cherry Shrimp (neocaridina-davidi) | HIGH |
| 🦐 Tôm Cảnh | 5 | Tôm Neocaridina | Tôm Sakura vs tôm Fire Red: Khác nhau thế nào? | structured-record-gap | invertebrate: Red Cherry Shrimp (neocaridina-davidi) | LOW |
| 🦐 Tôm Cảnh | 6 | Tôm Neocaridina | Tôm Blue Velvet - Hướng dẫn chăm sóc toàn diện | structured-record-gap | invertebrate: Red Cherry Shrimp (neocaridina-davidi) | LOW |
| 🦐 Tôm Cảnh | 7 | Tôm Neocaridina | Tôm Yellow Neocaridina - Nuôi và nhân giống | existing-structured-record | invertebrate: Cherry Shrimp (Red Trade Form) (neocaridina-davidi-cherry) | HIGH |
| 🦐 Tôm Cảnh | 8 | Tôm Neocaridina | Tôm Rili - Các dòng màu và cách phân biệt | structured-record-gap | invertebrate: Cherry Shrimp (Red Trade Form) (neocaridina-davidi-cherry) | LOW |
| 🦐 Tôm Cảnh | 9 | Tôm Neocaridina | Tôm Black Rose - Kỹ thuật nuôi và giữ màu | structured-record-gap | invertebrate: Cherry Shrimp (Red Trade Form) (neocaridina-davidi-cherry) | LOW |
| 🦐 Tôm Cảnh | 10 | Tôm Neocaridina | Tôm Green Jade - Đặc điểm và chăm sóc | structured-record-gap | invertebrate: Cherry Shrimp (Red Trade Form) (neocaridina-davidi-cherry) | LOW |
| 🦐 Tôm Cảnh | 11 | Tôm Neocaridina | Tôm Orange Neocaridina - Giống hiếm cần biết | existing-structured-record | invertebrate: Cherry Shrimp (Red Trade Form) (neocaridina-davidi-cherry) | HIGH |
| 🦐 Tôm Cảnh | 12 | Tôm Neocaridina | Cách phối màu tôm Neocaridina trong cùng hồ | existing-structured-record | invertebrate: Cherry Shrimp (Red Trade Form) (neocaridina-davidi-cherry) | HIGH |
| 🦐 Tôm Cảnh | 13 | Tôm Neocaridina | Phân loại grade tôm Cherry: SS, S, A, B | existing-structured-record | invertebrate: Red Cherry Shrimp (neocaridina-davidi) | HIGH |
| 🦐 Tôm Cảnh | 14 | Tôm Neocaridina | Lai tạo tôm Neocaridina: Nên hay không? | existing-structured-record | invertebrate: Cherry Shrimp (Red Trade Form) (neocaridina-davidi-cherry) | HIGH |
| 🦐 Tôm Cảnh | 15 | Tôm Caridina | Tôm Crystal Red Shrimp (CRS) - Giới thiệu tổng quan | existing-structured-record | invertebrate: Crystal Red Shrimp (caridina-cantonensis) | HIGH |
| 🦐 Tôm Cảnh | 16 | Tôm Caridina | Phân biệt grade tôm CRS: SSS, SS, S, A, B, C | existing-structured-record | invertebrate: Crystal Red Shrimp (caridina-cantonensis) | HIGH |
| 🦐 Tôm Cảnh | 17 | Tôm Caridina | Tôm Crystal Black Shrimp (CBS) - Đặc điểm nổi bật | structured-record-gap | invertebrate: Crystal Red Shrimp (caridina-cantonensis) | LOW |
| 🦐 Tôm Cảnh | 18 | Tôm Caridina | Tôm Taiwan Bee - Các dòng màu đặc biệt | existing-structured-record | invertebrate: Taiwan Bee Shrimp (caridina-cantonensis-taiwan-bee) | HIGH |
| 🦐 Tôm Cảnh | 19 | Tôm Caridina | Tôm King Kong - Hướng dẫn nuôi từ A-Z | existing-structured-record | invertebrate: King Kong Shrimp (caridina-cantonensis-king-kong) | HIGH |
| 🦐 Tôm Cảnh | 20 | Tôm Caridina | Tôm Panda - Kỹ thuật nuôi và sinh sản | structured-record-gap | invertebrate: King Kong Shrimp (caridina-cantonensis-king-kong) | LOW |
| 🦐 Tôm Cảnh | 21 | Tôm Caridina | Tôm Blue Bolt - Bí quyết giữ màu xanh đẹp | existing-structured-record | invertebrate: Blue Bolt Shrimp (caridina-cantonensis-blue-bolt) | HIGH |
| 🦐 Tôm Cảnh | 22 | Tôm Caridina | Tôm Shadow Panda - Giống quý hiếm | structured-record-gap | invertebrate: Blue Bolt Shrimp (caridina-cantonensis-blue-bolt) | LOW |
| 🦐 Tôm Cảnh | 23 | Tôm Caridina | Tôm Red Wine - Nuôi và nhân giống | structured-record-gap | invertebrate: Blue Bolt Shrimp (caridina-cantonensis-blue-bolt) | LOW |
| 🦐 Tôm Cảnh | 24 | Tôm Caridina | Tôm Tibee và Taitibee - Hiểu về con lai | structured-record-gap | invertebrate: Blue Bolt Shrimp (caridina-cantonensis-blue-bolt) | LOW |
| 🦐 Tôm Cảnh | 25 | Tôm Caridina | Tôm Caridina cantonensis - Phân loại khoa học | existing-structured-record | invertebrate: Taiwan Bee Shrimp (caridina-cantonensis-taiwan-bee) | HIGH |
| 🦐 Tôm Cảnh | 26 | Tôm Caridina | Nước RO cho tôm Caridina - Tại sao cần thiết? | structured-record-gap | invertebrate: Taiwan Bee Shrimp (caridina-cantonensis-taiwan-bee) | LOW |
| 🦐 Tôm Cảnh | 27 | Tôm Caridina | Remineralizer cho tôm Bee: So sánh các loại | structured-record-gap | invertebrate: Taiwan Bee Shrimp (caridina-cantonensis-taiwan-bee) | LOW |
| 🦐 Tôm Cảnh | 28 | Tôm Sulawesi | Tôm Sulawesi - Loài tôm kỳ lạ từ hồ cổ đại | structured-record-gap | invertebrate: Taiwan Bee Shrimp (caridina-cantonensis-taiwan-bee) | LOW |
| 🦐 Tôm Cảnh | 29 | Tôm Sulawesi | Cardinal Shrimp (Caridina dennerli) - Hướng dẫn nuôi | existing-structured-record | invertebrate: Sulawesi Cardinal Shrimp (caridina-dennerli) | HIGH |
| 🦐 Tôm Cảnh | 30 | Tôm Sulawesi | Tôm Harlequin Sulawesi - Đặc điểm và chăm sóc | structured-record-gap | invertebrate: Sulawesi Cardinal Shrimp (caridina-dennerli) | LOW |
| 🦐 Tôm Cảnh | 31 | Tôm Sulawesi | Thiết lập hồ Sulawesi đúng chuẩn | structured-record-gap | invertebrate: Sulawesi Cardinal Shrimp (caridina-dennerli) | LOW |
| 🦐 Tôm Cảnh | 32 | Tôm Sulawesi | Thông số nước hồ Sulawesi: pH, GH, KH, TDS | structured-record-gap | invertebrate: Sulawesi Cardinal Shrimp (caridina-dennerli) | LOW |
| 🦐 Tôm Cảnh | 33 | Tôm Atyidae khác | Tôm Amano - Người dọn vệ sinh hồ thủy sinh | structured-record-gap | invertebrate: Sulawesi Cardinal Shrimp (caridina-dennerli) | LOW |
| 🦐 Tôm Cảnh | 34 | Tôm Atyidae khác | Tôm Ghost (tôm thủy tinh) - Dễ nuôi, dễ nhân giống | structured-record-gap | invertebrate: Sulawesi Cardinal Shrimp (caridina-dennerli) | LOW |
| 🦐 Tôm Cảnh | 35 | Tôm Atyidae khác | Tôm Bamboo (tôm tre) - Nuôi và cho ăn đúng cách | structured-record-gap | invertebrate: Sulawesi Cardinal Shrimp (caridina-dennerli) | LOW |
| 🦐 Tôm Cảnh | 36 | Tôm Atyidae khác | Tôm Vampire (tôm ma cà rồng) - Loài khổng lồ | existing-structured-record | species: Asian Arowana (scleropages-formosus) | HIGH |
| 🦐 Tôm Cảnh | 37 | Tôm Atyidae khác | Tôm Babaulti - Đa dạng màu sắc ít người biết | structured-record-gap | species: Asian Arowana (scleropages-formosus) | LOW |
| 🦐 Tôm Cảnh | 38 | Tôm Atyidae khác | Tôm Blue Tiger - Kỹ thuật nuôi và sinh sản | existing-structured-record | invertebrate: Blue Tiger Shrimp (caridina-blue-tiger) | HIGH |
| 🦐 Tôm Cảnh | 39 | Tôm Atyidae khác | Tôm Snowball - Trứng trắng như tuyết | existing-structured-record | invertebrate: Snowball Shrimp (caridina-snowball) | HIGH |
| 🦐 Tôm Cảnh | 40 | Dinh dưỡng & Thức ăn tôm | Thức ăn tốt nhất cho tôm cảnh - Bảng so sánh đầy đủ | structured-record-gap | invertebrate: Snowball Shrimp (caridina-snowball) | LOW |
| 🦐 Tôm Cảnh | 41 | Dinh dưỡng & Thức ăn tôm | Lá Indian Almond (lá bàng) - Công dụng trong hồ tôm | structured-record-gap | invertebrate: Snowball Shrimp (caridina-snowball) | LOW |
| 🦐 Tôm Cảnh | 42 | Dinh dưỡng & Thức ăn tôm | Rêu và tảo - Thức ăn tự nhiên cho tôm | structured-record-gap | invertebrate: Snowball Shrimp (caridina-snowball) | LOW |
| 🦐 Tôm Cảnh | 43 | Dinh dưỡng & Thức ăn tôm | Biofilm là gì và tại sao tôm cần nó? | structured-record-gap | invertebrate: Snowball Shrimp (caridina-snowball) | LOW |
| 🦐 Tôm Cảnh | 44 | Dinh dưỡng & Thức ăn tôm | Cách làm thức ăn tự chế cho tôm tại nhà | structured-record-gap | invertebrate: Snowball Shrimp (caridina-snowball) | LOW |
| 🦐 Tôm Cảnh | 45 | Dinh dưỡng & Thức ăn tôm | Tần suất cho tôm ăn - Lịch ăn hợp lý | structured-record-gap | invertebrate: Snowball Shrimp (caridina-snowball) | LOW |
| 🦐 Tôm Cảnh | 46 | Dinh dưỡng & Thức ăn tôm | Thức ăn Shrimp King, Borneowild, SL-Aqua - Nên dùng loại nào? | structured-record-gap | invertebrate: Snowball Shrimp (caridina-snowball) | LOW |
| 🦐 Tôm Cảnh | 47 | Dinh dưỡng & Thức ăn tôm | Rau củ quả nào an toàn cho tôm? | structured-record-gap | invertebrate: Snowball Shrimp (caridina-snowball) | LOW |
| 🦐 Tôm Cảnh | 48 | Dinh dưỡng & Thức ăn tôm | Khoáng chất cần thiết cho tôm cảnh | structured-record-gap | invertebrate: Snowball Shrimp (caridina-snowball) | LOW |
| 🦐 Tôm Cảnh | 49 | Sức khỏe & Bệnh tôm | Tôm chết hàng loạt - Nguyên nhân và cách xử lý | structured-record-gap | invertebrate: Snowball Shrimp (caridina-snowball) | LOW |
| 🦐 Tôm Cảnh | 50 | Sức khỏe & Bệnh tôm | Bệnh đốm trắng trên tôm - Nhận biết và điều trị | structured-record-gap | invertebrate: Snowball Shrimp (caridina-snowball) | LOW |
| 🦐 Tôm Cảnh | 51 | Sức khỏe & Bệnh tôm | Tôm bị lột xác không thành công - Nguyên nhân | structured-record-gap | invertebrate: Snowball Shrimp (caridina-snowball) | LOW |
| 🦐 Tôm Cảnh | 52 | Sức khỏe & Bệnh tôm | Ký sinh trùng Vorticella trên tôm - Cách diệt | structured-record-gap | invertebrate: Snowball Shrimp (caridina-snowball) | LOW |
| 🦐 Tôm Cảnh | 53 | Sức khỏe & Bệnh tôm | Scutariella japonica - Sán mũi ở tôm | structured-record-gap | invertebrate: Snowball Shrimp (caridina-snowball) | LOW |
| 🦐 Tôm Cảnh | 54 | Sức khỏe & Bệnh tôm | Ellobiopsidae (green fungus) - Nấm xanh ký sinh | structured-record-gap | invertebrate: Snowball Shrimp (caridina-snowball) | LOW |
| 🦐 Tôm Cảnh | 55 | Sức khỏe & Bệnh tôm | Tôm bị đuôi cong - Dấu hiệu cần chú ý | structured-record-gap | invertebrate: Snowball Shrimp (caridina-snowball) | LOW |
| 🦐 Tôm Cảnh | 56 | Sức khỏe & Bệnh tôm | Cách cách ly và quarantine tôm mới mua | structured-record-gap | invertebrate: Snowball Shrimp (caridina-snowball) | LOW |
| 🦐 Tôm Cảnh | 57 | Sức khỏe & Bệnh tôm | Tôm stress - Nhận biết và giảm stress | structured-record-gap | invertebrate: Snowball Shrimp (caridina-snowball) | LOW |
| 🦐 Tôm Cảnh | 58 | Nhân giống & Sinh sản tôm | Chu kỳ sinh sản tôm Neocaridina - Từng giai đoạn | existing-structured-record | invertebrate: Cherry Shrimp (Red Trade Form) (neocaridina-davidi-cherry) | HIGH |
| 🦐 Tôm Cảnh | 59 | Nhân giống & Sinh sản tôm | Nhận biết tôm đực và tôm cái | structured-record-gap | invertebrate: Cherry Shrimp (Red Trade Form) (neocaridina-davidi-cherry) | LOW |
| 🦐 Tôm Cảnh | 60 | Nhân giống & Sinh sản tôm | Tôm ôm trứng - Những điều cần biết | structured-record-gap | invertebrate: Cherry Shrimp (Red Trade Form) (neocaridina-davidi-cherry) | LOW |
| 🦐 Tôm Cảnh | 61 | Nhân giống & Sinh sản tôm | Tôm con mới nở - Chăm sóc giai đoạn đầu | structured-record-gap | invertebrate: Cherry Shrimp (Red Trade Form) (neocaridina-davidi-cherry) | LOW |
| 🦐 Tôm Cảnh | 62 | Nhân giống & Sinh sản tôm | Kỹ thuật tách tôm con ra hồ riêng | structured-record-gap | invertebrate: Cherry Shrimp (Red Trade Form) (neocaridina-davidi-cherry) | LOW |
| 🦐 Tôm Cảnh | 63 | Nhân giống & Sinh sản tôm | Mật độ tôm trong hồ - Bao nhiêu là đủ? | structured-record-gap | invertebrate: Cherry Shrimp (Red Trade Form) (neocaridina-davidi-cherry) | LOW |
| 🦐 Tôm Cảnh | 64 | Nhân giống & Sinh sản tôm | Cách chọn tôm giống chất lượng khi mua | structured-record-gap | invertebrate: Cherry Shrimp (Red Trade Form) (neocaridina-davidi-cherry) | LOW |
| 🦐 Tôm Cảnh | 65 | Thiết lập hồ tôm | Hồ tôm Neocaridina - Thiết lập từ đầu | existing-structured-record | invertebrate: Cherry Shrimp (Red Trade Form) (neocaridina-davidi-cherry) | HIGH |
| 🦐 Tôm Cảnh | 66 | Thiết lập hồ tôm | Hồ tôm Bee Caridina - Yêu cầu đặc biệt | structured-record-gap | invertebrate: Cherry Shrimp (Red Trade Form) (neocaridina-davidi-cherry) | LOW |
| 🦐 Tôm Cảnh | 67 | Thiết lập hồ tôm | Substrate cho hồ tôm: So sánh ADA Amazonia, Fluval, Controsoil | structured-record-gap | invertebrate: Cherry Shrimp (Red Trade Form) (neocaridina-davidi-cherry) | LOW |
| 🦐 Tôm Cảnh | 68 | Thiết lập hồ tôm | Lọc hồ tôm - Loại nào phù hợp? | structured-record-gap | invertebrate: Cherry Shrimp (Red Trade Form) (neocaridina-davidi-cherry) | LOW |
| 🦐 Tôm Cảnh | 69 | Thiết lập hồ tôm | Nhiệt độ lý tưởng cho từng loài tôm | structured-record-gap | invertebrate: Cherry Shrimp (Red Trade Form) (neocaridina-davidi-cherry) | LOW |
| 🦐 Tôm Cảnh | 70 | Thiết lập hồ tôm | Cây thủy sinh phù hợp với hồ tôm | structured-record-gap | invertebrate: Cherry Shrimp (Red Trade Form) (neocaridina-davidi-cherry) | LOW |
| 🦐 Tôm Cảnh | 71 | Thiết lập hồ tôm | Moss trong hồ tôm - Vai trò quan trọng | structured-record-gap | invertebrate: Cherry Shrimp (Red Trade Form) (neocaridina-davidi-cherry) | LOW |
| 🦐 Tôm Cảnh | 72 | Thiết lập hồ tôm | Lũa và đá trong hồ tôm - Chọn loại nào? | structured-record-gap | invertebrate: Cherry Shrimp (Red Trade Form) (neocaridina-davidi-cherry) | LOW |
| 🦐 Tôm Cảnh | 73 | Thiết lập hồ tôm | Cycle hồ tôm trước khi thả - Bước quan trọng | structured-record-gap | invertebrate: Cherry Shrimp (Red Trade Form) (neocaridina-davidi-cherry) | LOW |
| 🐠 Cá Nước Ngọt | 3 | Cá Betta | Cá Betta - Giới thiệu toàn diện cho người mới | structured-record-gap | invertebrate: Cherry Shrimp (Red Trade Form) (neocaridina-davidi-cherry) | LOW |
| 🐠 Cá Nước Ngọt | 4 | Cá Betta | Phân loại Betta theo đuôi: HM, CT, DT, VT, Plakat | structured-record-gap | invertebrate: Cherry Shrimp (Red Trade Form) (neocaridina-davidi-cherry) | LOW |
| 🐠 Cá Nước Ngọt | 5 | Cá Betta | Cá Betta Wild - Các loài hoang dã cần biết | structured-record-gap | invertebrate: Cherry Shrimp (Red Trade Form) (neocaridina-davidi-cherry) | LOW |
| 🐠 Cá Nước Ngọt | 6 | Cá Betta | Betta imbellis - Cá betta ôn hòa nhất | existing-structured-record | species: Betta Imbellis (betta-imbellis) | HIGH |
| 🐠 Cá Nước Ngọt | 7 | Cá Betta | Betta macrostoma - Loài quý hiếm đắt tiền | existing-structured-record | species: Betta Macrostoma (betta-macrostoma) | HIGH |
| 🐠 Cá Nước Ngọt | 8 | Cá Betta | Nuôi Betta đực đơn - Hồ nano phù hợp | structured-record-gap | species: Betta Macrostoma (betta-macrostoma) | LOW |
| 🐠 Cá Nước Ngọt | 9 | Cá Betta | Cá Betta cái - Có thể nuôi chung không? | structured-record-gap | species: Betta Macrostoma (betta-macrostoma) | LOW |
| 🐠 Cá Nước Ngọt | 10 | Cá Betta | Sinh sản cá Betta - Hướng dẫn từng bước | structured-record-gap | species: Betta Macrostoma (betta-macrostoma) | LOW |
| 🐠 Cá Nước Ngọt | 11 | Cá Betta | Bệnh thường gặp ở cá Betta và cách chữa | structured-record-gap | species: Betta Macrostoma (betta-macrostoma) | LOW |
| 🐠 Cá Nước Ngọt | 12 | Cá Betta | Betta đóng bong bóng tổ - Ý nghĩa gì? | structured-record-gap | species: Betta Macrostoma (betta-macrostoma) | LOW |
| 🐠 Cá Nước Ngọt | 13 | Cá Betta | Cho Betta ăn gì? Thực đơn hợp lý theo tuổi | structured-record-gap | species: Betta Macrostoma (betta-macrostoma) | LOW |
| 🐠 Cá Nước Ngọt | 14 | Cá Betta | Betta Half Moon - Kỹ thuật nuôi và chọn giống | structured-record-gap | species: Betta Macrostoma (betta-macrostoma) | LOW |
| 🐠 Cá Nước Ngọt | 15 | Cá Betta | Cá Betta màu Koi - Các dạng pattern đẹp | existing-structured-record | species: Koi (koi) | HIGH |
| 🐠 Cá Nước Ngọt | 16 | Cá Betta | Fancy Betta vs Wild Betta: Ưu nhược điểm | structured-record-gap | species: Koi (koi) | LOW |
| 🐠 Cá Nước Ngọt | 17 | Cá Betta | Hồ cộng đồng Betta cái (Sorority Tank) | structured-record-gap | species: Koi (koi) | LOW |
| 🐠 Cá Nước Ngọt | 18 | Cá Đĩa (Discus) | Cá Đĩa - Vua của hồ thủy sinh | structured-record-gap | species: Koi (koi) | LOW |
| 🐠 Cá Nước Ngọt | 19 | Cá Đĩa (Discus) | Các dòng Discus phổ biến: Cobalt, Turquoise, Pigeon Blood | existing-structured-record | species: Discus (symphysodon-aequifasciatus) | HIGH |
| 🐠 Cá Nước Ngọt | 20 | Cá Đĩa (Discus) | Nước mềm cho cá Đĩa - Tại sao quan trọng? | structured-record-gap | species: Discus (symphysodon-aequifasciatus) | LOW |
| 🐠 Cá Nước Ngọt | 21 | Cá Đĩa (Discus) | Chế độ ăn cá Đĩa - Thịt bò, trùn huyết, tôm | structured-record-gap | species: Discus (symphysodon-aequifasciatus) | LOW |
| 🐠 Cá Nước Ngọt | 22 | Cá Đĩa (Discus) | Bệnh Hexamita (lỗ đầu) ở cá Đĩa | structured-record-gap | species: Discus (symphysodon-aequifasciatus) | LOW |
| 🐠 Cá Nước Ngọt | 23 | Cá Đĩa (Discus) | Sinh sản cá Đĩa tại nhà - Có khó không? | structured-record-gap | species: Discus (symphysodon-aequifasciatus) | LOW |
| 🐠 Cá Nước Ngọt | 24 | Cá Đĩa (Discus) | Nhiệt độ nuôi cá Đĩa - Tại sao cần cao? | structured-record-gap | species: Discus (symphysodon-aequifasciatus) | LOW |
| 🐠 Cá Nước Ngọt | 25 | Cá Đĩa (Discus) | Hồ cá Đĩa đẹp - Ý tưởng trang trí | structured-record-gap | species: Discus (symphysodon-aequifasciatus) | LOW |
| 🐠 Cá Nước Ngọt | 26 | Cá Đĩa (Discus) | Discus German vs Asian: Khác biệt và chất lượng | existing-structured-record | species: Discus (symphysodon-aequifasciatus) | HIGH |
| 🐠 Cá Nước Ngọt | 27 | Cá Vàng (Goldfish) | Cá Vàng - Phân loại và các dòng phổ biến | structured-record-gap | species: Discus (symphysodon-aequifasciatus) | LOW |
| 🐠 Cá Nước Ngọt | 28 | Cá Vàng (Goldfish) | Oranda - Loài cá vàng đầu bướu nổi tiếng | structured-record-gap | species: Discus (symphysodon-aequifasciatus) | LOW |
| 🐠 Cá Nước Ngọt | 29 | Cá Vàng (Goldfish) | Ranchu - Cá vàng Nhật Bản không vây lưng | structured-record-gap | species: Discus (symphysodon-aequifasciatus) | LOW |
| 🐠 Cá Nước Ngọt | 30 | Cá Vàng (Goldfish) | Ryukin - Cá vàng thân tròn đẹp mắt | structured-record-gap | species: Discus (symphysodon-aequifasciatus) | LOW |
| 🐠 Cá Nước Ngọt | 31 | Cá Vàng (Goldfish) | Telescope (cá mắt lồi) - Chăm sóc đặc biệt | structured-record-gap | species: Discus (symphysodon-aequifasciatus) | LOW |
| 🐠 Cá Nước Ngọt | 32 | Cá Vàng (Goldfish) | Hồ ngoài trời cho cá vàng - Thiết lập Pond | structured-record-gap | species: Discus (symphysodon-aequifasciatus) | LOW |
| 🐠 Cá Nước Ngọt | 33 | Cá Vàng (Goldfish) | Cá vàng bị nổi ngược - Bệnh bong bóng khí | structured-record-gap | species: Discus (symphysodon-aequifasciatus) | LOW |
| 🐠 Cá Nước Ngọt | 34 | Cá Vàng (Goldfish) | Chế độ ăn cho cá vàng theo mùa | structured-record-gap | species: Discus (symphysodon-aequifasciatus) | LOW |
| 🐠 Cá Nước Ngọt | 35 | Cá Vàng (Goldfish) | Thay nước hồ cá vàng đúng cách | structured-record-gap | species: Discus (symphysodon-aequifasciatus) | LOW |
| 🐠 Cá Nước Ngọt | 36 | Cá Tetra & Characin | Các loài cá Tetra phổ biến nhất cho hồ cộng đồng | structured-record-gap | species: Discus (symphysodon-aequifasciatus) | LOW |
| 🐠 Cá Nước Ngọt | 37 | Cá Tetra & Characin | Neon Tetra vs Cardinal Tetra - Chọn loại nào? | existing-structured-record | species: Cardinal Tetra (paracheirodon-axelrodi) | HIGH |
| 🐠 Cá Nước Ngọt | 38 | Cá Tetra & Characin | Cá Rummy Nose Tetra - Dấu hiệu đo chất lượng nước | structured-record-gap | species: Cardinal Tetra (paracheirodon-axelrodi) | LOW |
| 🐠 Cá Nước Ngọt | 39 | Cá Tetra & Characin | Black Skirt Tetra - Dễ nuôi cho người mới | existing-structured-record | species: Black Skirt Tetra (gymnocorymbus-ternetzi) | HIGH |
| 🐠 Cá Nước Ngọt | 40 | Cá Tetra & Characin | Emperor Tetra - Cá sang trọng ít ai biết | existing-structured-record | species: Emperor Tetra (nematobrycon-palmeri) | HIGH |
| 🐠 Cá Nước Ngọt | 41 | Cá Tetra & Characin | Congo Tetra - Cá Tetra châu Phi màu sắc | existing-structured-record | species: Congo Tetra (phenacogrammus-interruptus) | HIGH |
| 🐠 Cá Nước Ngọt | 42 | Cá Tetra & Characin | Hatchetfish - Cá bay trong hồ thủy sinh | existing-structured-record | species: Hatchetfish (gasteropelecus-sternicla-hatchetfish) | HIGH |
| 🐠 Cá Nước Ngọt | 43 | Cá Tetra & Characin | Cá Piranha - Nuôi hợp pháp không? | structured-record-gap | species: Hatchetfish (gasteropelecus-sternicla-hatchetfish) | LOW |
| 🐠 Cá Nước Ngọt | 44 | Cá Tetra & Characin | Silver Dollar - Cá ăn cây thủy sinh | structured-record-gap | species: Hatchetfish (gasteropelecus-sternicla-hatchetfish) | LOW |
| 🐠 Cá Nước Ngọt | 45 | Cá Cichlid | Cichlid châu Phi - Hồ Lake Malawi | structured-record-gap | species: Hatchetfish (gasteropelecus-sternicla-hatchetfish) | LOW |
| 🐠 Cá Nước Ngọt | 46 | Cá Cichlid | Cichlid Nam Mỹ - Angelfish, Ram, Apistogramma | existing-structured-record | species: Angelfish (pterophyllum-scalare) | HIGH |
| 🐠 Cá Nước Ngọt | 47 | Cá Cichlid | Angelfish - Vẻ đẹp cổ điển trong hồ thủy sinh | existing-structured-record | species: Angelfish (pterophyllum-scalare) | HIGH |
| 🐠 Cá Nước Ngọt | 48 | Cá Cichlid | German Blue Ram - Chăm sóc và sinh sản | existing-structured-record | species: German Blue Ram (mikrogeophagus-ramirezi) | HIGH |
| 🐠 Cá Nước Ngọt | 49 | Cá Cichlid | Apistogramma - Cá lùn đa dạng loài | structured-record-gap | species: German Blue Ram (mikrogeophagus-ramirezi) | LOW |
| 🐠 Cá Nước Ngọt | 50 | Cá Cichlid | Oscar Fish - Cá thông minh nhưng hung hãn | existing-structured-record | species: Oscar (oscar) | HIGH |
| 🐠 Cá Nước Ngọt | 51 | Cá Cichlid | Convict Cichlid - Sinh sản dễ nhất trong họ Cichlid | existing-structured-record | species: Convict Cichlid (amatitlania-nigrofasciata) | HIGH |
| 🐠 Cá Nước Ngọt | 52 | Cá Cichlid | Frontosa Cichlid - Cá hồ Tanganyika hùng vĩ | existing-structured-record | species: Frontosa Cichlid (cyphotilapia-frontosa) | HIGH |
| 🐠 Cá Nước Ngọt | 53 | Cá Cichlid | Jack Dempsey - Cá chiến binh hung dữ | existing-structured-record | species: Jack Dempsey (rocio-octofasciata) | HIGH |
| 🐠 Cá Nước Ngọt | 54 | Cá Cichlid | Flowerhorn - Cá La Hán và phong thủy | structured-record-gap | species: Jack Dempsey (rocio-octofasciata) | LOW |
| 🐠 Cá Nước Ngọt | 55 | Cá Killifish & Livebearer | Guppy - Hướng dẫn đầy đủ cho người mới | existing-structured-record | species: Guppy (poecilia-reticulata) | HIGH |
| 🐠 Cá Nước Ngọt | 56 | Cá Killifish & Livebearer | Guppy fancy - Các dòng đuôi đẹp: Halfmoon, Delta, Ribbon | existing-structured-record | invertebrate: Blue Bolt Shrimp (caridina-cantonensis-blue-bolt) | HIGH |
| 🐠 Cá Nước Ngọt | 57 | Cá Killifish & Livebearer | Endler Guppy - Loài hoang dã đang bị đe dọa | existing-structured-record | species: Guppy (poecilia-reticulata) | HIGH |
| 🐠 Cá Nước Ngọt | 58 | Cá Killifish & Livebearer | Molly - Nuôi và sinh sản dễ dàng | existing-structured-record | species: Molly (poecilia-sphenops-molly) | HIGH |
| 🐠 Cá Nước Ngọt | 59 | Cá Killifish & Livebearer | Platy - Cá màu sắc đa dạng cho hồ cộng đồng | structured-record-gap | species: Molly (poecilia-sphenops-molly) | LOW |
| 🐠 Cá Nước Ngọt | 60 | Cá Killifish & Livebearer | Swordtail - Cá kiếm đuôi ấn tượng | existing-structured-record | species: Swordtail (xiphophorus-hellerii) | HIGH |
| 🐠 Cá Nước Ngọt | 61 | Cá Killifish & Livebearer | Killifish - Tổng quan loài cá sống vùng nước cạn | structured-record-gap | species: Swordtail (xiphophorus-hellerii) | LOW |
| 🐠 Cá Nước Ngọt | 62 | Cá Killifish & Livebearer | Nothobranchius - Cá sống theo mùa mưa | structured-record-gap | species: Swordtail (xiphophorus-hellerii) | LOW |
| 🐠 Cá Nước Ngọt | 63 | Cá Killifish & Livebearer | Fundulopanchax gardneri - Killifish dễ nuôi nhất | structured-record-gap | species: Swordtail (xiphophorus-hellerii) | LOW |
| 🐠 Cá Nước Ngọt | 64 | Cá Killifish & Livebearer | Sinh sản Livebearer - Tách bể đẻ đúng cách | structured-record-gap | species: Swordtail (xiphophorus-hellerii) | LOW |
| 🐠 Cá Nước Ngọt | 65 | Cá Labyrinth | Gourami - Các loài và cách phân biệt | structured-record-gap | species: Swordtail (xiphophorus-hellerii) | LOW |
| 🐠 Cá Nước Ngọt | 66 | Cá Labyrinth | Pearl Gourami - Loài sang trọng cho hồ trung bình | existing-structured-record | species: Pearl Gourami (trichopodus-leerii) | HIGH |
| 🐠 Cá Nước Ngọt | 67 | Cá Labyrinth | Dwarf Gourami - Nuôi trong hồ nano | existing-structured-record | species: Dwarf Gourami (trichogaster-lalius) | HIGH |
| 🐠 Cá Nước Ngọt | 68 | Cá Labyrinth | Chocolate Gourami - Loài khó tính nhất | existing-structured-record | species: Chocolate Gourami (sphaerichthys-osphromenoides) | HIGH |
| 🐠 Cá Nước Ngọt | 69 | Cá Labyrinth | Paradise Fish - Cá thiên đường châu Á | existing-structured-record | species: Paradise Fish (macropodus-opercularis) | HIGH |
| 🐠 Cá Nước Ngọt | 70 | Cá Labyrinth | Giant Gourami - Cá lớn cần hồ lớn | structured-record-gap | species: Paradise Fish (macropodus-opercularis) | LOW |
| 🐠 Cá Nước Ngọt | 71 | Cá Corydoras & Loach | Corydoras - Bộ sưu tập loài cá dọn đáy đáng yêu | structured-record-gap | species: Paradise Fish (macropodus-opercularis) | LOW |
| 🐠 Cá Nước Ngọt | 72 | Cá Corydoras & Loach | Corydoras sterbai - Loài được yêu thích nhất | existing-structured-record | species: Sterbai Corydoras (corydoras-sterbai) | HIGH |
| 🐠 Cá Nước Ngọt | 73 | Cá Corydoras & Loach | Pygmy Corydoras - Cá corys nhỏ nhất | existing-structured-record | species: Pygmy Corydoras (corydoras-pygmaeus) | HIGH |
| 🐠 Cá Nước Ngọt | 74 | Cá Corydoras & Loach | Kuhli Loach - Cá lươn nhỏ thân thiện | existing-structured-record | species: Kuhli Loach (pangio-kuhlii) | HIGH |
| 🐠 Cá Nước Ngọt | 75 | Cá Corydoras & Loach | Clown Loach - Cá hề đặc sắc nhưng cần hồ lớn | existing-structured-record | species: Clown Loach (chromobotia-macracanthus) | HIGH |
| 🐠 Cá Nước Ngọt | 76 | Cá Corydoras & Loach | Hillstream Loach - Cá dán kính đặc biệt | existing-structured-record | species: Hillstream Loach (sewellia-lineolata) | HIGH |
| 🐠 Cá Nước Ngọt | 77 | Cá Corydoras & Loach | Yoyo Loach - Sát thủ ốc sên tự nhiên | existing-structured-record | species: Yoyo Loach (botia-almorhae) | HIGH |
| 🐠 Cá Nước Ngọt | 78 | Cá Pleco & Catfish | Pleco - Từ loài thường đến loài hiếm quý | structured-record-gap | species: Yoyo Loach (botia-almorhae) | LOW |
| 🐠 Cá Nước Ngọt | 79 | Cá Pleco & Catfish | Bristlenose Pleco - Pleco nhỏ phù hợp hồ thủy sinh | existing-structured-record | species: Bristlenose Pleco (ancistrus-cf-cirrhosus) | HIGH |
| 🐠 Cá Nước Ngọt | 80 | Cá Pleco & Catfish | Royal Pleco (L190) - Cá dọn bể hoàng gia | existing-structured-record | species: Royal Pleco (panaque-nigrolineatus) | HIGH |
| 🐠 Cá Nước Ngọt | 81 | Cá Pleco & Catfish | Zebra Pleco (L046) - Loài hiếm và đắt nhất | existing-structured-record | species: Zebra Pleco (hypancistrus-zebra) | HIGH |
| 🐠 Cá Nước Ngọt | 82 | Cá Pleco & Catfish | Otocinclus - Cá dọn tảo nhỏ nhất | structured-record-gap | species: Zebra Pleco (hypancistrus-zebra) | LOW |
| 🐠 Cá Nước Ngọt | 83 | Cá Pleco & Catfish | Synodontis - Catfish ngược đầu từ châu Phi | existing-structured-record | species: Synodontis Catfish (synodontis-multipunctatus) | HIGH |
| 🐠 Cá Nước Ngọt | 84 | Cá Rainbowfish | Rainbowfish - Cầu vồng nước ngọt úc châu | structured-record-gap | species: Synodontis Catfish (synodontis-multipunctatus) | LOW |
| 🐠 Cá Nước Ngọt | 85 | Cá Rainbowfish | Boesemani Rainbowfish - Màu sắc rực rỡ nhất | existing-structured-record | species: Boesemani Rainbowfish (melanotaenia-boesemani) | HIGH |
| 🐠 Cá Nước Ngọt | 86 | Cá Rainbowfish | Threadfin Rainbowfish - Cá nhỏ vây dài thơ mộng | existing-structured-record | species: Threadfin Rainbowfish (iriatherina-werneri) | HIGH |
| 🐠 Cá Nước Ngọt | 87 | Cá Rainbowfish | Neon Rainbowfish - Praecox rực sáng | structured-record-gap | species: Threadfin Rainbowfish (iriatherina-werneri) | LOW |
| 🌊 Cá & Sinh Vật Biển | 3 | Cá Biển Phổ Biến | Cá Hề (Clownfish) - Người bạn của hải quỳ | structured-record-gap | species: Threadfin Rainbowfish (iriatherina-werneri) | LOW |
| 🌊 Cá & Sinh Vật Biển | 4 | Cá Biển Phổ Biến | Ocellaris vs Percula Clownfish - Phân biệt thế nào? | existing-structured-record | species: Percula Clownfish (amphiprion-percula) | HIGH |
| 🌊 Cá & Sinh Vật Biển | 5 | Cá Biển Phổ Biến | Cá Hề Gold Snowflake - Dòng designer đắt tiền | structured-record-gap | species: Percula Clownfish (amphiprion-percula) | LOW |
| 🌊 Cá & Sinh Vật Biển | 6 | Cá Biển Phổ Biến | Cá Damsels - Cứng cáp nhưng hung hãn | structured-record-gap | species: Percula Clownfish (amphiprion-percula) | LOW |
| 🌊 Cá & Sinh Vật Biển | 7 | Cá Biển Phổ Biến | Cá Tang (Blue Tang, Yellow Tang) - Dori trong thực tế | existing-structured-record | species: Blue Tang (paracanthurus-hepatus) | HIGH |
| 🌊 Cá & Sinh Vật Biển | 8 | Cá Biển Phổ Biến | Cá Chromis - Cá trường thọ phù hợp hồ reef | structured-record-gap | species: Blue Tang (paracanthurus-hepatus) | LOW |
| 🌊 Cá & Sinh Vật Biển | 9 | Cá Biển Phổ Biến | Cá Wrasse - Đa dạng loài và công dụng dọn dẹp | structured-record-gap | species: Blue Tang (paracanthurus-hepatus) | LOW |
| 🌊 Cá & Sinh Vật Biển | 10 | Cá Biển Phổ Biến | Six Line Wrasse - Sát thủ flatworm tự nhiên | existing-structured-record | species: Six Line Wrasse (pseudocheilinus-hexataenia) | HIGH |
| 🌊 Cá & Sinh Vật Biển | 11 | Cá Biển Phổ Biến | Cleaner Wrasse - Cá vệ sinh trong hồ biển | existing-structured-record | species: Cleaner Wrasse (cleaner-wrasse) | HIGH |
| 🌊 Cá & Sinh Vật Biển | 12 | Cá Biển Phổ Biến | Mandarin Fish - Loài cá đẹp nhất thế giới | existing-structured-record | species: Mandarin Fish (synchiropus-splendidus) | HIGH |
| 🌊 Cá & Sinh Vật Biển | 13 | Cá Biển Phổ Biến | Cá Basslet - Royal Gramma đẹp giá tốt | existing-structured-record | species: Royal Gramma (gramma-loreto) | HIGH |
| 🌊 Cá & Sinh Vật Biển | 14 | Cá Biển Phổ Biến | Cá Dottyback - Màu sắc đẹp nhưng cần chú ý | structured-record-gap | species: Royal Gramma (gramma-loreto) | LOW |
| 🌊 Cá & Sinh Vật Biển | 15 | Cá Biển Nâng Cao | Cá Bướm (Butterflyfish) - Đẹp nhưng khó nuôi | structured-record-gap | species: Royal Gramma (gramma-loreto) | LOW |
| 🌊 Cá & Sinh Vật Biển | 16 | Cá Biển Nâng Cao | Cá Thiên Thần (Angelfish biển) - Hoàng gia đại dương | existing-structured-record | species: Angelfish (pterophyllum-scalare) | HIGH |
| 🌊 Cá & Sinh Vật Biển | 17 | Cá Biển Nâng Cao | Flame Angelfish - Rực lửa trong hồ biển | existing-structured-record | species: Flame Angelfish (centropyge-loricula) | HIGH |
| 🌊 Cá & Sinh Vật Biển | 18 | Cá Biển Nâng Cao | French Angelfish - Cá thiên thần lớn | existing-structured-record | species: Angelfish (pterophyllum-scalare) | HIGH |
| 🌊 Cá & Sinh Vật Biển | 19 | Cá Biển Nâng Cao | Pygmy Angelfish - Cá thiên thần lùn cho reef | existing-structured-record | species: Angelfish (pterophyllum-scalare) | HIGH |
| 🌊 Cá & Sinh Vật Biển | 20 | Cá Biển Nâng Cao | Cá Lionfish - Vây độc nhưng thu hút | existing-structured-record | species: Lionfish (pterois-volitans) | HIGH |
| 🌊 Cá & Sinh Vật Biển | 21 | Cá Biển Nâng Cao | Cá Sư Tử (Foxface) - Cá ăn rong tảo hiệu quả | structured-record-gap | species: Lionfish (pterois-volitans) | LOW |
| 🌊 Cá & Sinh Vật Biển | 22 | Cá Biển Nâng Cao | Cá Mao Tiên - Kỳ dị và huyền bí | structured-record-gap | species: Lionfish (pterois-volitans) | LOW |
| 🌊 Cá & Sinh Vật Biển | 23 | Cá Biển Nâng Cao | Cá Goby - Đa dạng loài nhỏ độc đáo | structured-record-gap | species: Lionfish (pterois-volitans) | LOW |
| 🌊 Cá & Sinh Vật Biển | 24 | Cá Biển Nâng Cao | Watchman Goby - Cá canh gác với tôm Pistol | structured-record-gap | species: Lionfish (pterois-volitans) | LOW |
| 🌊 Cá & Sinh Vật Biển | 25 | Cá Biển Nâng Cao | Clown Goby - Bé nhỏ, dễ thương | structured-record-gap | species: Lionfish (pterois-volitans) | LOW |
| 🌊 Cá & Sinh Vật Biển | 26 | Động Vật Không Xương Sống Biển | Hải Quỳ (Anemone) - Nhà của cá Hề | structured-record-gap | species: Lionfish (pterois-volitans) | LOW |
| 🌊 Cá & Sinh Vật Biển | 27 | Động Vật Không Xương Sống Biển | Bubble Tip Anemone - Phù hợp nhất cho hồ reef | existing-structured-record | invertebrate: Blue Bolt Shrimp (caridina-cantonensis-blue-bolt) | HIGH |
| 🌊 Cá & Sinh Vật Biển | 28 | Động Vật Không Xương Sống Biển | Tôm Peppermint - Diệt Aiptasia tự nhiên | structured-record-gap | invertebrate: Blue Bolt Shrimp (caridina-cantonensis-blue-bolt) | LOW |
| 🌊 Cá & Sinh Vật Biển | 29 | Động Vật Không Xương Sống Biển | Tôm Cleaner (Scarlet Skunk) - Vệ sinh cho cá | structured-record-gap | invertebrate: Blue Bolt Shrimp (caridina-cantonensis-blue-bolt) | LOW |
| 🌊 Cá & Sinh Vật Biển | 30 | Động Vật Không Xương Sống Biển | Tôm Fire Shrimp - Đỏ rực trong hồ biển | existing-structured-record | invertebrate: Fire Shrimp (lysmata-debelius) | HIGH |
| 🌊 Cá & Sinh Vật Biển | 31 | Động Vật Không Xương Sống Biển | Cua Đỏ (Red Scarlet Hermit) - Dọn thức ăn thừa | structured-record-gap | invertebrate: Fire Shrimp (lysmata-debelius) | LOW |
| 🌊 Cá & Sinh Vật Biển | 32 | Động Vật Không Xương Sống Biển | Cua Ngựa (Emerald Crab) - Diệt Bubble Algae | existing-structured-record | invertebrate: Blue Bolt Shrimp (caridina-cantonensis-blue-bolt) | HIGH |
| 🌊 Cá & Sinh Vật Biển | 33 | Động Vật Không Xương Sống Biển | Ốc Turbo - Dọn tảo hiệu quả | structured-record-gap | invertebrate: Blue Bolt Shrimp (caridina-cantonensis-blue-bolt) | LOW |
| 🌊 Cá & Sinh Vật Biển | 34 | Động Vật Không Xương Sống Biển | Ốc Nassarius - Dọn đáy cát tuyệt vời | structured-record-gap | invertebrate: Blue Bolt Shrimp (caridina-cantonensis-blue-bolt) | LOW |
| 🌊 Cá & Sinh Vật Biển | 35 | Động Vật Không Xương Sống Biển | Sao Biển - Loài nên tránh trong hồ reef | structured-record-gap | invertebrate: Blue Bolt Shrimp (caridina-cantonensis-blue-bolt) | LOW |
| 🌊 Cá & Sinh Vật Biển | 36 | Động Vật Không Xương Sống Biển | Nhím biển (Urchin) - Dọn tảo nhưng nguy hiểm | structured-record-gap | invertebrate: Blue Bolt Shrimp (caridina-cantonensis-blue-bolt) | LOW |
| 🌊 Cá & Sinh Vật Biển | 37 | Động Vật Không Xương Sống Biển | Bạch Tuộc - Nuôi được không? | structured-record-gap | invertebrate: Blue Bolt Shrimp (caridina-cantonensis-blue-bolt) | LOW |
| 🌊 Cá & Sinh Vật Biển | 38 | Thiết Lập Hồ Biển | FOWLR vs Reef Tank - Nên bắt đầu từ đâu? | structured-record-gap | invertebrate: Blue Bolt Shrimp (caridina-cantonensis-blue-bolt) | LOW |
| 🌊 Cá & Sinh Vật Biển | 39 | Thiết Lập Hồ Biển | Live Rock - Trụ cột của hồ biển khỏe mạnh | structured-record-gap | invertebrate: Blue Bolt Shrimp (caridina-cantonensis-blue-bolt) | LOW |
| 🌊 Cá & Sinh Vật Biển | 40 | Thiết Lập Hồ Biển | Cát biển aragonite - Substrate hồ biển chuẩn | structured-record-gap | invertebrate: Blue Bolt Shrimp (caridina-cantonensis-blue-bolt) | LOW |
| 🌊 Cá & Sinh Vật Biển | 41 | Thiết Lập Hồ Biển | Sump vs Hang-on-Back cho hồ biển | structured-record-gap | invertebrate: Blue Bolt Shrimp (caridina-cantonensis-blue-bolt) | LOW |
| 🌊 Cá & Sinh Vật Biển | 42 | Thiết Lập Hồ Biển | Protein Skimmer - Tại sao cần thiết cho hồ biển | existing-structured-record | equipment: Protein Skimmer (protein-skimmer) | HIGH |
| 🌊 Cá & Sinh Vật Biển | 43 | Thiết Lập Hồ Biển | Thiết lập hồ biển 100L cho người mới - Từng bước | structured-record-gap | equipment: Protein Skimmer (protein-skimmer) | LOW |
| 🌊 Cá & Sinh Vật Biển | 44 | Thiết Lập Hồ Biển | Cycle hồ biển - Khác gì hồ nước ngọt? | structured-record-gap | equipment: Protein Skimmer (protein-skimmer) | LOW |
| 🌊 Cá & Sinh Vật Biển | 45 | Thiết Lập Hồ Biển | Muối biển tổng hợp - So sánh các thương hiệu | structured-record-gap | equipment: Protein Skimmer (protein-skimmer) | LOW |
| 🌊 Cá & Sinh Vật Biển | 46 | Thiết Lập Hồ Biển | Đo Salinity - Refractometer vs Hydrometer | existing-structured-record | equipment: Refractometer (refractometer) | HIGH |
| 🌊 Cá & Sinh Vật Biển | 47 | Thiết Lập Hồ Biển | RODI water - Nước thiết yếu cho hồ biển | structured-record-gap | equipment: Refractometer (refractometer) | LOW |
| 🌊 Cá & Sinh Vật Biển | 48 | Thiết Lập Hồ Biển | ATO (Auto Top-Off) - Tự động bổ sung nước bay hơi | structured-record-gap | equipment: Refractometer (refractometer) | LOW |
| 🌊 Cá & Sinh Vật Biển | 49 | Thiết Lập Hồ Biển | Refugium - Phòng trồng rong hỗ trợ hồ biển | structured-record-gap | equipment: Refractometer (refractometer) | LOW |
| 🪸 San Hô & Reef | 3 | San Hô LPS | LPS Coral - Giới thiệu nhóm san hô bộ xương lớn | structured-record-gap | equipment: Refractometer (refractometer) | LOW |
| 🪸 San Hô & Reef | 4 | San Hô LPS | Hammer Coral - San hô búa đung đưa đẹp mắt | existing-structured-record | coral: Hammer Coral (hammer-coral) | HIGH |
| 🪸 San Hô & Reef | 5 | San Hô LPS | Frogspawn Coral - San hô trứng ếch | existing-structured-record | coral: Frogspawn Coral (euphyllia-divisa) | HIGH |
| 🪸 San Hô & Reef | 6 | San Hô LPS | Torch Coral - San hô đuốc thơ mộng | existing-structured-record | coral: Torch Coral (euphyllia-glabrescens) | HIGH |
| 🪸 San Hô & Reef | 7 | San Hô LPS | Brain Coral - San hô não độc đáo | structured-record-gap | coral: Torch Coral (euphyllia-glabrescens) | LOW |
| 🪸 San Hô & Reef | 8 | San Hô LPS | Duncan Coral - San hô hoa nhiều đầu | existing-structured-record | coral: Duncan Coral (duncan-coral) | HIGH |
| 🪸 San Hô & Reef | 9 | San Hô LPS | Elegance Coral - San hô sang trọng | existing-structured-record | coral: Elegance Coral (elegance-coral) | HIGH |
| 🪸 San Hô & Reef | 10 | San Hô LPS | Blastomussa - San hô bọt biển màu sắc | existing-structured-record | coral: Blastomussa (blastomussa) | HIGH |
| 🪸 San Hô & Reef | 11 | San Hô LPS | Candy Cane Coral - San hô kẹo ngọt | existing-structured-record | coral: Candy Cane Coral (candy-cane-coral) | HIGH |
| 🪸 San Hô & Reef | 12 | San Hô LPS | Lobo Coral - San hô não đơn độc | existing-structured-record | coral: Lobo Coral (lobophyllia-spp) | HIGH |
| 🪸 San Hô & Reef | 13 | San Hô SPS | SPS Coral - Thế giới của những reef thủ đỉnh cao | structured-record-gap | coral: Lobo Coral (lobophyllia-spp) | LOW |
| 🪸 San Hô & Reef | 14 | San Hô SPS | Acropora - Vua của hồ SPS reef | structured-record-gap | coral: Lobo Coral (lobophyllia-spp) | LOW |
| 🪸 San Hô & Reef | 15 | San Hô SPS | Montipora - SPS dễ nuôi nhất cho người mới | structured-record-gap | coral: Lobo Coral (lobophyllia-spp) | LOW |
| 🪸 San Hô & Reef | 16 | San Hô SPS | Pocillopora - San hô bông dễ nhân giống | existing-structured-record | coral: Pocillopora (pocillopora) | HIGH |
| 🪸 San Hô & Reef | 17 | San Hô SPS | Seriatopora - San hô chim tổ dạng que | structured-record-gap | coral: Pocillopora (pocillopora) | LOW |
| 🪸 San Hô & Reef | 18 | San Hô SPS | Stylophora - San hô sừng dày | structured-record-gap | coral: Pocillopora (pocillopora) | LOW |
| 🪸 San Hô & Reef | 19 | San Hô SPS | Pavona - San hô lá sần sùi đặc biệt | structured-record-gap | coral: Pocillopora (pocillopora) | LOW |
| 🪸 San Hô & Reef | 20 | San Hô SPS | Điều kiện ánh sáng cho SPS - PAR, spectrum | structured-record-gap | coral: Pocillopora (pocillopora) | LOW |
| 🪸 San Hô & Reef | 21 | San Hô SPS | Dòng chảy cho SPS - Bao nhiêu là đủ? | structured-record-gap | coral: Pocillopora (pocillopora) | LOW |
| 🪸 San Hô & Reef | 22 | San Hô Soft Coral | Soft Coral - Bắt đầu reef với san hô mềm | structured-record-gap | coral: Pocillopora (pocillopora) | LOW |
| 🪸 San Hô & Reef | 23 | San Hô Soft Coral | Zoanthids (Zoa) - San hô đa màu sắc nhất | existing-structured-record | coral: Zoanthids (zoanthids) | HIGH |
| 🪸 San Hô & Reef | 24 | San Hô Soft Coral | Palythoa - Anh em họ hàng Zoa | existing-structured-record | coral: Palythoa (palythoa-spp) | HIGH |
| 🪸 San Hô & Reef | 25 | San Hô Soft Coral | Mushroom Coral (Discosoma) - Mọc khỏe nhất | structured-record-gap | coral: Palythoa (palythoa-spp) | LOW |
| 🪸 San Hô & Reef | 26 | San Hô Soft Coral | Ricordea - Nấm biển quý giá | structured-record-gap | coral: Palythoa (palythoa-spp) | LOW |
| 🪸 San Hô & Reef | 27 | San Hô Soft Coral | Leather Coral - San hô da đa dạng dạng | structured-record-gap | coral: Palythoa (palythoa-spp) | LOW |
| 🪸 San Hô & Reef | 28 | San Hô Soft Coral | Toadstool Leather - San hô nấm khổng lồ | existing-structured-record | coral: Toadstool Leather (toadstool-leather) | HIGH |
| 🪸 San Hô & Reef | 29 | San Hô Soft Coral | Kenya Tree Coral - Mọc nhanh dễ lan | existing-structured-record | coral: Kenya Tree Coral (capnella-imbricata) | HIGH |
| 🪸 San Hô & Reef | 30 | San Hô Soft Coral | Xenia - San hô đập tay huyền bí | structured-record-gap | coral: Kenya Tree Coral (capnella-imbricata) | LOW |
| 🪸 San Hô & Reef | 31 | San Hô Soft Coral | GSP (Green Star Polyps) - Cỏ san hô phủ nền | existing-structured-record | coral: Green Star Polyps (briareum-asbestinum) | HIGH |
| 🪸 San Hô & Reef | 32 | San Hô Soft Coral | Pipe Organ Coral - San hô đàn organ đỏ | structured-record-gap | coral: Green Star Polyps (briareum-asbestinum) | LOW |
| 🪸 San Hô & Reef | 33 | Dinh Dưỡng & Chăm Sóc San Hô | Nuôi san hô cần những gì? - Checklist đầy đủ | structured-record-gap | coral: Green Star Polyps (briareum-asbestinum) | LOW |
| 🪸 San Hô & Reef | 34 | Dinh Dưỡng & Chăm Sóc San Hô | Dosing 2-part cho san hô - Hướng dẫn chi tiết | structured-record-gap | coral: Green Star Polyps (briareum-asbestinum) | LOW |
| 🪸 San Hô & Reef | 35 | Dinh Dưỡng & Chăm Sóc San Hô | Kalkwasser - Bổ sung calcium cho reef | structured-record-gap | coral: Green Star Polyps (briareum-asbestinum) | LOW |
| 🪸 San Hô & Reef | 36 | Dinh Dưỡng & Chăm Sóc San Hô | Calcium Reactor - Đầu tư lớn cho reef SPS | existing-structured-record | equipment: Calcium Reactor (calcium-reactor) | HIGH |
| 🪸 San Hô & Reef | 37 | Dinh Dưỡng & Chăm Sóc San Hô | Alkalinity (dKH) cho reef - Tại sao quan trọng? | structured-record-gap | equipment: Calcium Reactor (calcium-reactor) | LOW |
| 🪸 San Hô & Reef | 38 | Dinh Dưỡng & Chăm Sóc San Hô | Magnesium trong hồ reef - Vai trò và bổ sung | structured-record-gap | equipment: Calcium Reactor (calcium-reactor) | LOW |
| 🪸 San Hô & Reef | 39 | Dinh Dưỡng & Chăm Sóc San Hô | Cho san hô ăn: Amino, Roti, NOPOX | structured-record-gap | equipment: Calcium Reactor (calcium-reactor) | LOW |
| 🪸 San Hô & Reef | 40 | Dinh Dưỡng & Chăm Sóc San Hô | ICP test - Xét nghiệm nước hồ reef toàn diện | structured-record-gap | equipment: Calcium Reactor (calcium-reactor) | LOW |
| 🪸 San Hô & Reef | 41 | Dinh Dưỡng & Chăm Sóc San Hô | Fragging san hô - Nhân giống và bán | structured-record-gap | equipment: Calcium Reactor (calcium-reactor) | LOW |
| 🪸 San Hô & Reef | 42 | Ánh Sáng Hồ Reef | Đèn LED cho hồ reef - Tổng quan thị trường 2024 | structured-record-gap | equipment: Calcium Reactor (calcium-reactor) | LOW |
| 🪸 San Hô & Reef | 43 | Ánh Sáng Hồ Reef | PAR, PUR, PAS - Thông số ánh sáng cho san hô | structured-record-gap | equipment: Calcium Reactor (calcium-reactor) | LOW |
| 🪸 San Hô & Reef | 44 | Ánh Sáng Hồ Reef | Radion vs AI Hydra - So sánh đèn reef cao cấp | structured-record-gap | equipment: Calcium Reactor (calcium-reactor) | LOW |
| 🪸 San Hô & Reef | 45 | Ánh Sáng Hồ Reef | Kessil - Đèn điểm cho reef tank | structured-record-gap | equipment: Calcium Reactor (calcium-reactor) | LOW |
| 🪸 San Hô & Reef | 46 | Ánh Sáng Hồ Reef | Spectrum ánh sáng cho từng nhóm san hô | structured-record-gap | equipment: Calcium Reactor (calcium-reactor) | LOW |
| 🪸 San Hô & Reef | 47 | Ánh Sáng Hồ Reef | Photoperiod - Lịch bật tắt đèn reef tối ưu | structured-record-gap | equipment: Calcium Reactor (calcium-reactor) | LOW |
| 🪸 San Hô & Reef | 48 | Ánh Sáng Hồ Reef | Blue/violet spectrum - Tại sao reef thích ánh sáng xanh? | structured-record-gap | equipment: Calcium Reactor (calcium-reactor) | LOW |
| 🌿 Thủy Sinh | 3 | Cây Thủy Sinh Tiền Cảnh | Cỏ Ngọc (Hemianthus callitrichoides Cuba) - Thảm cỏ đẹp nhất | existing-structured-record | plant: Dwarf Baby Tears (dwarf-baby-tears) | HIGH |
| 🌿 Thủy Sinh | 4 | Cây Thủy Sinh Tiền Cảnh | Glossostigma elatinoides - Thảm cỏ Nhật Bản | existing-structured-record | plant: Glossostigma (glossostigma-elatinoides) | HIGH |
| 🌿 Thủy Sinh | 5 | Cây Thủy Sinh Tiền Cảnh | Marsilea hirsuta - Cỏ bốn lá dưới nước | existing-structured-record | plant: Marsilea hirsuta (marsilea-hirsuta) | HIGH |
| 🌿 Thủy Sinh | 6 | Cây Thủy Sinh Tiền Cảnh | Eleocharis parvula - Cỏ kim mini | existing-structured-record | plant: Dwarf Hairgrass (dwarf-hairgrass) | HIGH |
| 🌿 Thủy Sinh | 7 | Cây Thủy Sinh Tiền Cảnh | Lilaeopsis brasiliensis - Cỏ ống mini | existing-structured-record | plant: Lilaeopsis (lilaeopsis-brasiliensis) | HIGH |
| 🌿 Thủy Sinh | 8 | Cây Thủy Sinh Tiền Cảnh | Staurogyne repens - Tiền cảnh lá rộng dễ trồng | existing-structured-record | plant: Staurogyne repens (staurogyne-repens) | HIGH |
| 🌿 Thủy Sinh | 9 | Cây Thủy Sinh Tiền Cảnh | Sagittaria subulata - Cỏ tiền cảnh trung bình | existing-structured-record | plant: Sagittaria (sagittaria-platyphylla) | HIGH |
| 🌿 Thủy Sinh | 10 | Cây Thủy Sinh Tiền Cảnh | Monte Carlo - Tiền cảnh thay thế HC Cuba | existing-structured-record | plant: Monte Carlo (monte-carlo) | HIGH |
| 🌿 Thủy Sinh | 11 | Cây Thủy Sinh Trung Cảnh | Rotala - Họ cây trụ đỏ đa màu sắc | structured-record-gap | plant: Monte Carlo (monte-carlo) | LOW |
| 🌿 Thủy Sinh | 12 | Cây Thủy Sinh Trung Cảnh | Rotala rotundifolia - Định nghĩa vẻ đẹp thủy sinh | existing-structured-record | plant: Red Rotala (red-rotala) | HIGH |
| 🌿 Thủy Sinh | 13 | Cây Thủy Sinh Trung Cảnh | Rotala h'ra - Đỏ cam rực rỡ | structured-record-gap | plant: Red Rotala (red-rotala) | LOW |
| 🌿 Thủy Sinh | 14 | Cây Thủy Sinh Trung Cảnh | Ludwigia - Cây đỏ dễ trồng cho người mới | structured-record-gap | plant: Red Rotala (red-rotala) | LOW |
| 🌿 Thủy Sinh | 15 | Cây Thủy Sinh Trung Cảnh | Ludwigia arcuata - Đỏ huyết đặc biệt | existing-structured-record | plant: Ludwigia arcuata (ludwigia-arcuata) | HIGH |
| 🌿 Thủy Sinh | 16 | Cây Thủy Sinh Trung Cảnh | Alternanthera reineckii - Cây đỏ thấp tuyệt đẹp | existing-structured-record | plant: Alternanthera reineckii (alternanthera-reineckii) | HIGH |
| 🌿 Thủy Sinh | 17 | Cây Thủy Sinh Trung Cảnh | Pogostemon stellatus - Cây sao nước | existing-structured-record | plant: Pogostemon stellatus (pogostemon-stellatus) | HIGH |
| 🌿 Thủy Sinh | 18 | Cây Thủy Sinh Trung Cảnh | Hygrophila - Dễ trồng, lớn nhanh | structured-record-gap | plant: Pogostemon stellatus (pogostemon-stellatus) | LOW |
| 🌿 Thủy Sinh | 19 | Cây Thủy Sinh Trung Cảnh | Bacopa - Cây trụ thẳng dễ chăm sóc | structured-record-gap | plant: Pogostemon stellatus (pogostemon-stellatus) | LOW |
| 🌿 Thủy Sinh | 20 | Cây Thủy Sinh Trung Cảnh | Limnophila - Cây lông nhím trong hồ | structured-record-gap | plant: Pogostemon stellatus (pogostemon-stellatus) | LOW |
| 🌿 Thủy Sinh | 21 | Cây Thủy Sinh Trung Cảnh | Cryptocoryne - Họ cây bóng tối đa dạng nhất | structured-record-gap | plant: Pogostemon stellatus (pogostemon-stellatus) | LOW |
| 🌿 Thủy Sinh | 22 | Cây Thủy Sinh Trung Cảnh | Bucephalandra - Báu vật từ Borneo | existing-structured-record | plant: Bucephalandra (bucephalandra) | HIGH |
| 🌿 Thủy Sinh | 23 | Cây Thủy Sinh Trung Cảnh | Anubias - Cây thủy sinh bền nhất | structured-record-gap | plant: Bucephalandra (bucephalandra) | LOW |
| 🌿 Thủy Sinh | 24 | Cây Thủy Sinh Hậu Cảnh | Vallisneria - Cỏ băng tạo hậu cảnh tự nhiên | structured-record-gap | plant: Bucephalandra (bucephalandra) | LOW |
| 🌿 Thủy Sinh | 25 | Cây Thủy Sinh Hậu Cảnh | Egeria densa - Cỏ Brazil lớn nhanh | existing-structured-record | plant: Anacharis (anacharis) | HIGH |
| 🌿 Thủy Sinh | 26 | Cây Thủy Sinh Hậu Cảnh | Cabomba - Cây lông chim tuyệt đẹp | structured-record-gap | plant: Anacharis (anacharis) | LOW |
| 🌿 Thủy Sinh | 27 | Cây Thủy Sinh Hậu Cảnh | Myriophyllum - Cây lông nhím mảnh mai | existing-structured-record | plant: Myriophyllum (myriophyllum-aquaticum) | HIGH |
| 🌿 Thủy Sinh | 28 | Cây Thủy Sinh Hậu Cảnh | Ceratophyllum - Cây không cần trồng xuống đất | existing-structured-record | plant: Hornwort (hornwort) | HIGH |
| 🌿 Thủy Sinh | 29 | Cây Thủy Sinh Hậu Cảnh | Amazon Sword - Cây Echinodorus huyền thoại | existing-structured-record | plant: Amazon Sword (amazon-sword) | HIGH |
| 🌿 Thủy Sinh | 30 | Cây Thủy Sinh Hậu Cảnh | Sagittaria platyphylla - Cỏ bản to hậu cảnh | existing-structured-record | plant: Sagittaria (sagittaria-platyphylla) | HIGH |
| 🌿 Thủy Sinh | 31 | Rêu Thủy Sinh | Java Moss - Rêu cơ bản mọi người chơi thủy sinh cần có | existing-structured-record | plant: Java Moss (taxiphyllum-barbieri) | HIGH |
| 🌿 Thủy Sinh | 32 | Rêu Thủy Sinh | Christmas Moss - Rêu thông Noel đẹp nhất | existing-structured-record | plant: Christmas Moss (vesicularia-montagnei) | HIGH |
| 🌿 Thủy Sinh | 33 | Rêu Thủy Sinh | Taiwan Moss - Rêu tam giác châu Á | existing-structured-record | plant: Taiwan Moss (taxiphyllum-alternans) | HIGH |
| 🌿 Thủy Sinh | 34 | Rêu Thủy Sinh | Peacock Moss - Rêu con công xòe | existing-structured-record | plant: Peacock Moss (peacock-moss) | HIGH |
| 🌿 Thủy Sinh | 35 | Rêu Thủy Sinh | Weeping Moss - Rêu rủ lạ mắt | existing-structured-record | plant: Weeping Moss (vesicularia-ferriei) | HIGH |
| 🌿 Thủy Sinh | 36 | Rêu Thủy Sinh | Flame Moss - Rêu lửa vươn thẳng đứng | existing-structured-record | plant: Flame Moss (flame-moss) | HIGH |
| 🌿 Thủy Sinh | 37 | Rêu Thủy Sinh | Mini Pellia (Monoselenium) - Rêu thảm mini | structured-record-gap | plant: Flame Moss (flame-moss) | LOW |
| 🌿 Thủy Sinh | 38 | Rêu Thủy Sinh | Riccia fluitans - Rêu bọt nổi đặc biệt | structured-record-gap | plant: Flame Moss (flame-moss) | LOW |
| 🌿 Thủy Sinh | 39 | Rêu Thủy Sinh | Gắn rêu vào lũa và đá - Kỹ thuật cơ bản | structured-record-gap | plant: Flame Moss (flame-moss) | LOW |
| 🌿 Thủy Sinh | 40 | Phân Bón & CO2 Thủy Sinh | CO2 cho hồ thủy sinh - Tại sao cần thiết? | structured-record-gap | plant: Flame Moss (flame-moss) | LOW |
| 🌿 Thủy Sinh | 41 | Phân Bón & CO2 Thủy Sinh | Bình CO2 vs DIY CO2 - So sánh chi phí và hiệu quả | structured-record-gap | plant: Flame Moss (flame-moss) | LOW |
| 🌿 Thủy Sinh | 42 | Phân Bón & CO2 Thủy Sinh | Diffuser CO2 - Các loại và cách đặt đúng vị trí | structured-record-gap | plant: Flame Moss (flame-moss) | LOW |
| 🌿 Thủy Sinh | 43 | Phân Bón & CO2 Thủy Sinh | Drop checker - Đo CO2 trong hồ | structured-record-gap | plant: Flame Moss (flame-moss) | LOW |
| 🌿 Thủy Sinh | 44 | Phân Bón & CO2 Thủy Sinh | Phân nền cho thủy sinh: ADA Amazonia, UP Aqua, Tropica | structured-record-gap | plant: Flame Moss (flame-moss) | LOW |
| 🌿 Thủy Sinh | 45 | Phân Bón & CO2 Thủy Sinh | Phân nước cho thủy sinh - Macros và Micros | structured-record-gap | plant: Flame Moss (flame-moss) | LOW |
| 🌿 Thủy Sinh | 46 | Phân Bón & CO2 Thủy Sinh | EI Dosing - Phương pháp bón phân chính xác | structured-record-gap | plant: Flame Moss (flame-moss) | LOW |
| 🌿 Thủy Sinh | 47 | Phân Bón & CO2 Thủy Sinh | Thủy sinh không CO2 - Low Tech Tank | structured-record-gap | plant: Flame Moss (flame-moss) | LOW |
| 🌿 Thủy Sinh | 48 | Phân Bón & CO2 Thủy Sinh | Thiếu sắt ở cây thủy sinh - Nhận biết và bổ sung | structured-record-gap | plant: Flame Moss (flame-moss) | LOW |
| 🌿 Thủy Sinh | 49 | Phân Bón & CO2 Thủy Sinh | Thiếu kali - Lỗ thủng trên lá cây thủy sinh | structured-record-gap | plant: Flame Moss (flame-moss) | LOW |
| 🌿 Thủy Sinh | 50 | Tảo & Phòng Trị Tảo | Tảo trong hồ thủy sinh - Phân loại và nguyên nhân | structured-record-gap | plant: Flame Moss (flame-moss) | LOW |
| 🌿 Thủy Sinh | 51 | Tảo & Phòng Trị Tảo | Tảo BBA (Black Beard Algae) - Nguyên nhân và cách diệt | existing-structured-record | invertebrate: Blue Bolt Shrimp (caridina-cantonensis-blue-bolt) | HIGH |
| 🌿 Thủy Sinh | 52 | Tảo & Phòng Trị Tảo | Tảo nâu (Diatom) - Bình thường trong hồ mới | structured-record-gap | invertebrate: Blue Bolt Shrimp (caridina-cantonensis-blue-bolt) | LOW |
| 🌿 Thủy Sinh | 53 | Tảo & Phòng Trị Tảo | Green Spot Algae - Chấm xanh trên kính | structured-record-gap | invertebrate: Blue Bolt Shrimp (caridina-cantonensis-blue-bolt) | LOW |
| 🌿 Thủy Sinh | 54 | Tảo & Phòng Trị Tảo | Green Dust Algae - Bụi xanh mờ trên kính | structured-record-gap | invertebrate: Blue Bolt Shrimp (caridina-cantonensis-blue-bolt) | LOW |
| 🌿 Thủy Sinh | 55 | Tảo & Phòng Trị Tảo | Cyanobacteria - Vi khuẩn lam không phải tảo | structured-record-gap | invertebrate: Blue Bolt Shrimp (caridina-cantonensis-blue-bolt) | LOW |
| 🌿 Thủy Sinh | 56 | Tảo & Phòng Trị Tảo | Green Water - Nước xanh lá - Giải quyết thế nào? | structured-record-gap | invertebrate: Blue Bolt Shrimp (caridina-cantonensis-blue-bolt) | LOW |
| 🌿 Thủy Sinh | 57 | Tảo & Phòng Trị Tảo | Tảo sợi xanh - Nguyên nhân và diệt bỏ | structured-record-gap | invertebrate: Blue Bolt Shrimp (caridina-cantonensis-blue-bolt) | LOW |
| 🌿 Thủy Sinh | 58 | Tảo & Phòng Trị Tảo | Sinh vật diệt tảo tự nhiên - Otocinclus, Amano, Nerite | structured-record-gap | invertebrate: Blue Bolt Shrimp (caridina-cantonensis-blue-bolt) | LOW |
| 🎨 Phong Cách Nghệ Thuật | 3 | Phong Cách Iwagumi | Iwagumi - Phong cách đá Nhật Bản tối giản | missing-editorial | invertebrate: Blue Bolt Shrimp (caridina-cantonensis-blue-bolt) | MEDIUM |
| 🎨 Phong Cách Nghệ Thuật | 4 | Phong Cách Iwagumi | Chọn đá Seiryu cho Iwagumi - Tiêu chí thẩm mỹ | missing-editorial | invertebrate: Blue Bolt Shrimp (caridina-cantonensis-blue-bolt) | MEDIUM |
| 🎨 Phong Cách Nghệ Thuật | 5 | Phong Cách Iwagumi | Quy tắc số lẻ trong Iwagumi | missing-editorial | invertebrate: Blue Bolt Shrimp (caridina-cantonensis-blue-bolt) | MEDIUM |
| 🎨 Phong Cách Nghệ Thuật | 6 | Phong Cách Iwagumi | Ohya stone vs Seiryu stone cho Iwagumi | missing-editorial | invertebrate: Blue Bolt Shrimp (caridina-cantonensis-blue-bolt) | MEDIUM |
| 🎨 Phong Cách Nghệ Thuật | 7 | Phong Cách Iwagumi | Iwagumi dùng cây gì? - Danh sách phù hợp nhất | missing-editorial | invertebrate: Blue Bolt Shrimp (caridina-cantonensis-blue-bolt) | MEDIUM |
| 🎨 Phong Cách Nghệ Thuật | 8 | Phong Cách Iwagumi | Bố cục tam giác trong Iwagumi | missing-editorial | invertebrate: Blue Bolt Shrimp (caridina-cantonensis-blue-bolt) | MEDIUM |
| 🎨 Phong Cách Nghệ Thuật | 9 | Phong Cách Iwagumi | Hồ Iwagumi nano - Thiết kế trong không gian nhỏ | missing-editorial | invertebrate: Blue Bolt Shrimp (caridina-cantonensis-blue-bolt) | MEDIUM |
| 🎨 Phong Cách Nghệ Thuật | 10 | Phong Cách Iwagumi | Quá trình xây dựng hồ Iwagumi từ 0 | missing-editorial | invertebrate: Blue Bolt Shrimp (caridina-cantonensis-blue-bolt) | MEDIUM |
| 🎨 Phong Cách Nghệ Thuật | 11 | Phong Cách Nature Aquarium | Nature Aquarium - Triết học Takashi Amano | missing-editorial | invertebrate: Blue Bolt Shrimp (caridina-cantonensis-blue-bolt) | MEDIUM |
| 🎨 Phong Cách Nghệ Thuật | 12 | Phong Cách Nature Aquarium | Wabi-Kusa - Vẻ đẹp từ vùng bán ngập nước | missing-editorial | invertebrate: Blue Bolt Shrimp (caridina-cantonensis-blue-bolt) | MEDIUM |
| 🎨 Phong Cách Nghệ Thuật | 13 | Phong Cách Nature Aquarium | Bố cục dốc nghiêng trong Nature Aquarium | missing-editorial | invertebrate: Blue Bolt Shrimp (caridina-cantonensis-blue-bolt) | MEDIUM |
| 🎨 Phong Cách Nghệ Thuật | 14 | Phong Cách Nature Aquarium | Nghệ thuật dùng lũa trong Nature Aquarium | missing-editorial | invertebrate: Blue Bolt Shrimp (caridina-cantonensis-blue-bolt) | MEDIUM |
| 🎨 Phong Cách Nghệ Thuật | 15 | Phong Cách Nature Aquarium | ADA - Câu chuyện thương hiệu từ Nhật Bản | missing-editorial | invertebrate: Blue Bolt Shrimp (caridina-cantonensis-blue-bolt) | MEDIUM |
| 🎨 Phong Cách Nghệ Thuật | 16 | Phong Cách Nature Aquarium | IAPLC - Cuộc thi hồ thủy sinh lớn nhất thế giới | missing-editorial | invertebrate: Blue Bolt Shrimp (caridina-cantonensis-blue-bolt) | MEDIUM |
| 🎨 Phong Cách Nghệ Thuật | 17 | Phong Cách Dutch Style | Dutch Aquarium - Vườn dưới nước theo kiểu Hà Lan | missing-editorial | invertebrate: Blue Bolt Shrimp (caridina-cantonensis-blue-bolt) | MEDIUM |
| 🎨 Phong Cách Nghệ Thuật | 18 | Phong Cách Dutch Style | Luật đường phố trong Dutch Style | missing-editorial | invertebrate: Blue Bolt Shrimp (caridina-cantonensis-blue-bolt) | MEDIUM |
| 🎨 Phong Cách Nghệ Thuật | 19 | Phong Cách Dutch Style | Contrast màu sắc trong Dutch Aquarium | missing-editorial | invertebrate: Blue Bolt Shrimp (caridina-cantonensis-blue-bolt) | MEDIUM |
| 🎨 Phong Cách Nghệ Thuật | 20 | Phong Cách Dutch Style | Cây phù hợp cho Dutch Style | missing-editorial | invertebrate: Blue Bolt Shrimp (caridina-cantonensis-blue-bolt) | MEDIUM |
| 🎨 Phong Cách Nghệ Thuật | 21 | Phong Cách Dutch Style | Bố cục Dutch Style - Nhóm cây theo luật | missing-editorial | invertebrate: Blue Bolt Shrimp (caridina-cantonensis-blue-bolt) | MEDIUM |
| 🎨 Phong Cách Nghệ Thuật | 22 | Phong Cách Biotope | Biotope Aquarium - Tái tạo thiên nhiên trong hồ | missing-editorial | invertebrate: Blue Bolt Shrimp (caridina-cantonensis-blue-bolt) | MEDIUM |
| 🎨 Phong Cách Nghệ Thuật | 23 | Phong Cách Biotope | Amazon Biotope - Hồ rừng mưa nhiệt đới | missing-editorial | invertebrate: Blue Bolt Shrimp (caridina-cantonensis-blue-bolt) | MEDIUM |
| 🎨 Phong Cách Nghệ Thuật | 24 | Phong Cách Biotope | African Rift Lake Biotope - Hồ đá châu Phi | missing-editorial | invertebrate: Blue Bolt Shrimp (caridina-cantonensis-blue-bolt) | MEDIUM |
| 🎨 Phong Cách Nghệ Thuật | 25 | Phong Cách Biotope | Southeast Asia Biotope - Biotope Đông Nam Á | missing-editorial | invertebrate: Blue Bolt Shrimp (caridina-cantonensis-blue-bolt) | MEDIUM |
| 🎨 Phong Cách Nghệ Thuật | 26 | Phong Cách Biotope | Blackwater Biotope - Nước đen huyền bí | missing-editorial | invertebrate: Blue Bolt Shrimp (caridina-cantonensis-blue-bolt) | MEDIUM |
| 🎨 Phong Cách Nghệ Thuật | 27 | Phong Cách Biotope | Paludarium - Nửa cạn nửa nước | missing-editorial | invertebrate: Blue Bolt Shrimp (caridina-cantonensis-blue-bolt) | MEDIUM |
| 🎨 Phong Cách Nghệ Thuật | 28 | Phong Cách Biotope | Riparium - Bờ sông trong nhà | missing-editorial | invertebrate: Blue Bolt Shrimp (caridina-cantonensis-blue-bolt) | MEDIUM |
| 🎨 Phong Cách Nghệ Thuật | 29 | Phong Cách Jungle Style | Jungle Style - Hồ hoang dã không quy tắc | missing-editorial | invertebrate: Blue Bolt Shrimp (caridina-cantonensis-blue-bolt) | MEDIUM |
| 🎨 Phong Cách Nghệ Thuật | 30 | Phong Cách Jungle Style | Cây emersed trong Jungle Style | missing-editorial | invertebrate: Blue Bolt Shrimp (caridina-cantonensis-blue-bolt) | MEDIUM |
| 🎨 Phong Cách Nghệ Thuật | 31 | Phong Cách Jungle Style | Dùng cây mọc ngoài nước để trang trí hồ | missing-editorial | invertebrate: Blue Bolt Shrimp (caridina-cantonensis-blue-bolt) | MEDIUM |
| 🎨 Phong Cách Nghệ Thuật | 32 | Phong Cách Jungle Style | Epiphyte trong hồ thủy sinh - Lan, dương xỉ | missing-editorial | invertebrate: Blue Bolt Shrimp (caridina-cantonensis-blue-bolt) | MEDIUM |
| 🎨 Phong Cách Nghệ Thuật | 33 | Bố Cục & Thiết Kế Hồ | Nguyên tắc tỷ lệ vàng trong thiết kế hồ | missing-editorial | invertebrate: Blue Bolt Shrimp (caridina-cantonensis-blue-bolt) | MEDIUM |
| 🎨 Phong Cách Nghệ Thuật | 34 | Bố Cục & Thiết Kế Hồ | Quy tắc 1/3 trong bố cục hồ thủy sinh | missing-editorial | invertebrate: Blue Bolt Shrimp (caridina-cantonensis-blue-bolt) | MEDIUM |
| 🎨 Phong Cách Nghệ Thuật | 35 | Bố Cục & Thiết Kế Hồ | Điểm nhấn focal point trong hồ cảnh | missing-editorial | invertebrate: Blue Bolt Shrimp (caridina-cantonensis-blue-bolt) | MEDIUM |
| 🎨 Phong Cách Nghệ Thuật | 36 | Bố Cục & Thiết Kế Hồ | Tạo chiều sâu trong hồ thủy sinh 2D | missing-editorial | invertebrate: Blue Bolt Shrimp (caridina-cantonensis-blue-bolt) | MEDIUM |
| 🎨 Phong Cách Nghệ Thuật | 37 | Bố Cục & Thiết Kế Hồ | Phối màu cây trong hồ thủy sinh | missing-editorial | invertebrate: Blue Bolt Shrimp (caridina-cantonensis-blue-bolt) | MEDIUM |
| 🎨 Phong Cách Nghệ Thuật | 38 | Bố Cục & Thiết Kế Hồ | Texture và form trong nghệ thuật aquascape | missing-editorial | invertebrate: Blue Bolt Shrimp (caridina-cantonensis-blue-bolt) | MEDIUM |
| 🎨 Phong Cách Nghệ Thuật | 39 | Bố Cục & Thiết Kế Hồ | Hồ thi đấu - Những điều cần biết trước khi tham gia | missing-editorial | invertebrate: Blue Bolt Shrimp (caridina-cantonensis-blue-bolt) | MEDIUM |
| 🎨 Phong Cách Nghệ Thuật | 40 | Bố Cục & Thiết Kế Hồ | Chụp ảnh hồ thủy sinh đẹp - Kỹ thuật cơ bản | missing-editorial | invertebrate: Blue Bolt Shrimp (caridina-cantonensis-blue-bolt) | MEDIUM |
| 🔧 DIY Tự Làm | 3 | DIY Lọc Nước | Tự làm hệ thống lọc thùng (canister filter) chi phí thấp | existing-structured-record | equipment: Canister Filter (canister-filter) | HIGH |
| 🔧 DIY Tự Làm | 4 | DIY Lọc Nước | DIY lọc hộp (box filter) bằng hộp nhựa | out-of-scope/article-only | equipment: Canister Filter (canister-filter) | HIGH |
| 🔧 DIY Tự Làm | 5 | DIY Lọc Nước | DIY sponge filter - Đơn giản nhất cho hồ nhỏ | existing-structured-record | equipment: Sponge Filter (sponge-filter) | HIGH |
| 🔧 DIY Tự Làm | 6 | DIY Lọc Nước | Tự làm wet/dry filter cho hồ lớn | out-of-scope/article-only | equipment: Sponge Filter (sponge-filter) | HIGH |
| 🔧 DIY Tự Làm | 7 | DIY Lọc Nước | DIY trickle filter - Lọc nhỏ giọt tự chế | out-of-scope/article-only | equipment: Sponge Filter (sponge-filter) | HIGH |
| 🔧 DIY Tự Làm | 8 | DIY Lọc Nước | Tự làm refugium từ hộp nhựa | out-of-scope/article-only | equipment: Sponge Filter (sponge-filter) | HIGH |
| 🔧 DIY Tự Làm | 9 | DIY Lọc Nước | Vật liệu lọc tự chế - Xốp, đá bọt, bio ball | out-of-scope/article-only | equipment: Sponge Filter (sponge-filter) | HIGH |
| 🔧 DIY Tự Làm | 10 | DIY Lọc Nước | DIY protein skimmer đơn giản cho hồ biển | existing-structured-record | equipment: Protein Skimmer (protein-skimmer) | HIGH |
| 🔧 DIY Tự Làm | 11 | DIY Hệ Thống CO2 | DIY bình CO2 bằng chai nhựa - Đơn giản nhất | out-of-scope/article-only | equipment: Protein Skimmer (protein-skimmer) | HIGH |
| 🔧 DIY Tự Làm | 12 | DIY Hệ Thống CO2 | DIY bình CO2 bằng bình soda stream cải tiến | out-of-scope/article-only | equipment: Protein Skimmer (protein-skimmer) | HIGH |
| 🔧 DIY Tự Làm | 13 | DIY Hệ Thống CO2 | Tự làm diffuser CO2 từ ống xi lanh | out-of-scope/article-only | equipment: Protein Skimmer (protein-skimmer) | HIGH |
| 🔧 DIY Tự Làm | 14 | DIY Hệ Thống CO2 | DIY CO2 reactor inline - Hòa CO2 hiệu quả | out-of-scope/article-only | equipment: Protein Skimmer (protein-skimmer) | HIGH |
| 🔧 DIY Tự Làm | 15 | DIY Hệ Thống CO2 | So sánh DIY CO2 với bình CO2 thật | out-of-scope/article-only | equipment: Protein Skimmer (protein-skimmer) | HIGH |
| 🔧 DIY Tự Làm | 16 | DIY Đèn Chiếu Sáng | Tự làm đèn LED cho hồ thủy sinh | out-of-scope/article-only | equipment: Protein Skimmer (protein-skimmer) | HIGH |
| 🔧 DIY Tự Làm | 17 | DIY Đèn Chiếu Sáng | DIY đèn LED từ strip light - Chi phí tối thiểu | out-of-scope/article-only | equipment: Protein Skimmer (protein-skimmer) | HIGH |
| 🔧 DIY Tự Làm | 18 | DIY Đèn Chiếu Sáng | Tự chế đèn T5 combo cho hồ reef | out-of-scope/article-only | equipment: Protein Skimmer (protein-skimmer) | HIGH |
| 🔧 DIY Tự Làm | 19 | DIY Đèn Chiếu Sáng | DIY light hood bằng gỗ cho hồ thủy sinh | out-of-scope/article-only | equipment: Protein Skimmer (protein-skimmer) | HIGH |
| 🔧 DIY Tự Làm | 20 | DIY Đèn Chiếu Sáng | Dimmer tự chế cho đèn LED | out-of-scope/article-only | equipment: Protein Skimmer (protein-skimmer) | HIGH |
| 🔧 DIY Tự Làm | 21 | DIY Hồ Cá & Phụ Kiện | Tự làm hồ cá bằng kính - Hướng dẫn chi tiết | out-of-scope/article-only | equipment: Protein Skimmer (protein-skimmer) | HIGH |
| 🔧 DIY Tự Làm | 22 | DIY Hồ Cá & Phụ Kiện | DIY hồ acrylic - Ưu nhược điểm | out-of-scope/article-only | equipment: Protein Skimmer (protein-skimmer) | HIGH |
| 🔧 DIY Tự Làm | 23 | DIY Hồ Cá & Phụ Kiện | Tự làm stand (kệ hồ) bằng gỗ | out-of-scope/article-only | equipment: Protein Skimmer (protein-skimmer) | HIGH |
| 🔧 DIY Tự Làm | 24 | DIY Hồ Cá & Phụ Kiện | DIY canopy hồ biển bằng gỗ | out-of-scope/article-only | equipment: Protein Skimmer (protein-skimmer) | HIGH |
| 🔧 DIY Tự Làm | 25 | DIY Hồ Cá & Phụ Kiện | Tự làm sump cho hồ biển từ hồ cũ | out-of-scope/article-only | equipment: Protein Skimmer (protein-skimmer) | HIGH |
| 🔧 DIY Tự Làm | 26 | DIY Hồ Cá & Phụ Kiện | DIY auto water change system | out-of-scope/article-only | equipment: Protein Skimmer (protein-skimmer) | HIGH |
| 🔧 DIY Tự Làm | 27 | DIY Hồ Cá & Phụ Kiện | Tự làm ATO đơn giản với cảm biến nước | out-of-scope/article-only | equipment: Protein Skimmer (protein-skimmer) | HIGH |
| 🔧 DIY Tự Làm | 28 | DIY Hồ Cá & Phụ Kiện | DIY feeding ring cho cá - Giữ thức ăn không trôi | out-of-scope/article-only | equipment: Protein Skimmer (protein-skimmer) | HIGH |
| 🔧 DIY Tự Làm | 29 | DIY Hồ Cá & Phụ Kiện | Tự làm cave/hang bằng xi măng cho cá | out-of-scope/article-only | equipment: Protein Skimmer (protein-skimmer) | HIGH |
| 🔧 DIY Tự Làm | 30 | DIY Hồ Cá & Phụ Kiện | DIY mesh lid - Nắp lưới chống cá nhảy | out-of-scope/article-only | equipment: Protein Skimmer (protein-skimmer) | HIGH |
| 🔧 DIY Tự Làm | 31 | DIY Trang Trí | Tự làm lũa nhân tạo bằng xi măng siêu nhẹ | out-of-scope/article-only | equipment: Protein Skimmer (protein-skimmer) | HIGH |
| 🔧 DIY Tự Làm | 32 | DIY Trang Trí | DIY background 3D cho hồ cá | out-of-scope/article-only | equipment: Protein Skimmer (protein-skimmer) | HIGH |
| 🔧 DIY Tự Làm | 33 | DIY Trang Trí | Làm đá giả bằng foam và xi măng | out-of-scope/article-only | equipment: Protein Skimmer (protein-skimmer) | HIGH |
| 🔧 DIY Tự Làm | 34 | DIY Trang Trí | Tự làm hang đá cho Cichlid châu Phi | out-of-scope/article-only | equipment: Protein Skimmer (protein-skimmer) | HIGH |
| 🔧 DIY Tự Làm | 35 | DIY Trang Trí | DIY substrate divider - Phân vùng đáy hồ | out-of-scope/article-only | equipment: Protein Skimmer (protein-skimmer) | HIGH |
| 🔧 DIY Tự Làm | 36 | DIY Trang Trí | Tạo địa hình đồi núi cho hồ thủy sinh | out-of-scope/article-only | equipment: Protein Skimmer (protein-skimmer) | HIGH |
| 🔧 DIY Tự Làm | 37 | DIY Trang Trí | DIY driftwood từ cành cây tự nhiên - Xử lý an toàn | out-of-scope/article-only | equipment: Protein Skimmer (protein-skimmer) | HIGH |
| 🔧 DIY Tự Làm | 38 | DIY Tự Động Hóa | Arduino điều khiển đèn hồ cá tự động | out-of-scope/article-only | equipment: Protein Skimmer (protein-skimmer) | HIGH |
| 🔧 DIY Tự Làm | 39 | DIY Tự Động Hóa | Raspberry Pi quản lý hồ cá thông minh | out-of-scope/article-only | equipment: Protein Skimmer (protein-skimmer) | HIGH |
| 🔧 DIY Tự Làm | 40 | DIY Tự Động Hóa | Cảm biến nhiệt độ tự động cảnh báo | out-of-scope/article-only | equipment: Protein Skimmer (protein-skimmer) | HIGH |
| 🔧 DIY Tự Làm | 41 | DIY Tự Động Hóa | Hệ thống cho ăn tự động DIY | out-of-scope/article-only | equipment: Protein Skimmer (protein-skimmer) | HIGH |
| 🔧 DIY Tự Làm | 42 | DIY Tự Động Hóa | Tự làm dosing pump từ máy bơm mini | existing-structured-record | equipment: Dosing Pump (dosing-pump) | HIGH |
| 🔧 DIY Tự Làm | 43 | DIY Tự Động Hóa | Smart aquarium - Kết nối điện thoại | out-of-scope/article-only | equipment: Dosing Pump (dosing-pump) | HIGH |
| 💊 Bệnh & Điều Trị | 3 | Bệnh Ký Sinh Trùng | Ich (đốm trắng) - Bệnh phổ biến nhất của cá cảnh | editorial-or-problem-gap | equipment: Dosing Pump (dosing-pump) | LOW |
| 💊 Bệnh & Điều Trị | 4 | Bệnh Ký Sinh Trùng | Velvet (Oodinium) - Bệnh nguy hiểm hơn Ich | editorial-or-problem-gap | equipment: Dosing Pump (dosing-pump) | LOW |
| 💊 Bệnh & Điều Trị | 5 | Bệnh Ký Sinh Trùng | Flukes - Sán da và sán mang ở cá | editorial-or-problem-gap | equipment: Dosing Pump (dosing-pump) | LOW |
| 💊 Bệnh & Điều Trị | 6 | Bệnh Ký Sinh Trùng | Anchor Worm - Giun neo ký sinh ngoài | editorial-or-problem-gap | equipment: Dosing Pump (dosing-pump) | LOW |
| 💊 Bệnh & Điều Trị | 7 | Bệnh Ký Sinh Trùng | Lice (Argulus) - Rận cá nguy hiểm | editorial-or-problem-gap | equipment: Dosing Pump (dosing-pump) | LOW |
| 💊 Bệnh & Điều Trị | 8 | Bệnh Ký Sinh Trùng | Epistylis - Ký sinh trùng nhầm với Ich | editorial-or-problem-gap | equipment: Dosing Pump (dosing-pump) | LOW |
| 💊 Bệnh & Điều Trị | 9 | Bệnh Ký Sinh Trùng | Chilodonella - Ký sinh trùng tế bào | editorial-or-problem-gap | equipment: Dosing Pump (dosing-pump) | LOW |
| 💊 Bệnh & Điều Trị | 10 | Bệnh Ký Sinh Trùng | Trichodina - Ký sinh vòng quay | editorial-or-problem-gap | equipment: Dosing Pump (dosing-pump) | LOW |
| 💊 Bệnh & Điều Trị | 11 | Bệnh Nhiễm Khuẩn | Columnaris - Bệnh thối vây thối đuôi | editorial-or-problem-gap | equipment: Dosing Pump (dosing-pump) | LOW |
| 💊 Bệnh & Điều Trị | 12 | Bệnh Nhiễm Khuẩn | Aeromonas - Vi khuẩn gây loét và xuất huyết | editorial-or-problem-gap | equipment: Dosing Pump (dosing-pump) | LOW |
| 💊 Bệnh & Điều Trị | 13 | Bệnh Nhiễm Khuẩn | Dropsy (phù thủng) - Nhận biết và điều trị | existing-problem-record | problem: Dropsy (dropsy) | MEDIUM |
| 💊 Bệnh & Điều Trị | 14 | Bệnh Nhiễm Khuẩn | Pop Eye - Lồi mắt do vi khuẩn | editorial-or-problem-gap | problem: Dropsy (dropsy) | LOW |
| 💊 Bệnh & Điều Trị | 15 | Bệnh Nhiễm Khuẩn | Hole in the Head - Lỗ đầu ở Cichlid | editorial-or-problem-gap | problem: Dropsy (dropsy) | LOW |
| 💊 Bệnh & Điều Trị | 16 | Bệnh Nhiễm Khuẩn | Fin Rot - Thối vây từng bước | existing-problem-record | problem: Fin Rot (fin-rot) | MEDIUM |
| 💊 Bệnh & Điều Trị | 17 | Bệnh Nhiễm Khuẩn | Mouth Rot - Thối miệng nghiêm trọng | editorial-or-problem-gap | problem: Fin Rot (fin-rot) | LOW |
| 💊 Bệnh & Điều Trị | 18 | Bệnh Nhiễm Khuẩn | Tuberculosis (Mycobacterium) - Bệnh không thể chữa | editorial-or-problem-gap | problem: Fin Rot (fin-rot) | LOW |
| 💊 Bệnh & Điều Trị | 19 | Bệnh Nấm & Virus | Nấm trắng Saprolegnia trên cá - Điều trị | editorial-or-problem-gap | problem: Fin Rot (fin-rot) | LOW |
| 💊 Bệnh & Điều Trị | 20 | Bệnh Nấm & Virus | Lymphocystis - Virus gây u cục trên cá | editorial-or-problem-gap | problem: Fin Rot (fin-rot) | LOW |
| 💊 Bệnh & Điều Trị | 21 | Bệnh Nấm & Virus | Cotton Mouth Disease - Nấm miệng | editorial-or-problem-gap | problem: Fin Rot (fin-rot) | LOW |
| 💊 Bệnh & Điều Trị | 22 | Chẩn Đoán & Phòng Bệnh | Quarantine tank - Tại sao bắt buộc phải có? | editorial-or-problem-gap | problem: Fin Rot (fin-rot) | LOW |
| 💊 Bệnh & Điều Trị | 23 | Chẩn Đoán & Phòng Bệnh | Dấu hiệu cá bệnh - Nhận biết sớm | editorial-or-problem-gap | problem: Fin Rot (fin-rot) | LOW |
| 💊 Bệnh & Điều Trị | 24 | Chẩn Đoán & Phòng Bệnh | Thuốc cá cảnh - Danh sách và công dụng | editorial-or-problem-gap | problem: Fin Rot (fin-rot) | LOW |
| 💊 Bệnh & Điều Trị | 25 | Chẩn Đoán & Phòng Bệnh | Salt treatment - Muối chữa bệnh cá | editorial-or-problem-gap | problem: Fin Rot (fin-rot) | LOW |
| 💊 Bệnh & Điều Trị | 26 | Chẩn Đoán & Phòng Bệnh | Methylene Blue - Công dụng và cách dùng | editorial-or-problem-gap | problem: Fin Rot (fin-rot) | LOW |
| 💊 Bệnh & Điều Trị | 27 | Chẩn Đoán & Phòng Bệnh | Formalin - Khi nào cần dùng? | editorial-or-problem-gap | problem: Fin Rot (fin-rot) | LOW |
| 💊 Bệnh & Điều Trị | 28 | Chẩn Đoán & Phòng Bệnh | Copper treatment cho hồ biển | editorial-or-problem-gap | problem: Fin Rot (fin-rot) | LOW |
| 💊 Bệnh & Điều Trị | 29 | Chẩn Đoán & Phòng Bệnh | Praziquantel - Diệt sán và giun | editorial-or-problem-gap | problem: Fin Rot (fin-rot) | LOW |
| 💊 Bệnh & Điều Trị | 30 | Chẩn Đoán & Phòng Bệnh | Metronidazole - Điều trị Hexamita và bệnh nội | editorial-or-problem-gap | problem: Fin Rot (fin-rot) | LOW |
| 💊 Bệnh & Điều Trị | 31 | Chẩn Đoán & Phòng Bệnh | Các sai lầm khi dùng thuốc cá | editorial-or-problem-gap | problem: Fin Rot (fin-rot) | LOW |
| 💊 Bệnh & Điều Trị | 32 | Chẩn Đoán & Phòng Bệnh | Stress ở cá - Tại sao nguy hiểm? | editorial-or-problem-gap | problem: Fin Rot (fin-rot) | LOW |
| 💊 Bệnh & Điều Trị | 33 | Hồi Phục & Chăm Sóc Đặc Biệt | Hospital tank - Cách thiết lập bể điều trị | editorial-or-problem-gap | problem: Fin Rot (fin-rot) | LOW |
| 💊 Bệnh & Điều Trị | 34 | Hồi Phục & Chăm Sóc Đặc Biệt | Cách bắt cá bệnh ra khỏi hồ an toàn | editorial-or-problem-gap | problem: Fin Rot (fin-rot) | LOW |
| 💊 Bệnh & Điều Trị | 35 | Hồi Phục & Chăm Sóc Đặc Biệt | Dinh dưỡng khi cá đang hồi phục | editorial-or-problem-gap | problem: Fin Rot (fin-rot) | LOW |
| 💊 Bệnh & Điều Trị | 36 | Hồi Phục & Chăm Sóc Đặc Biệt | Tăng nhiệt độ để diệt ký sinh - Phương pháp Heat Treatment | editorial-or-problem-gap | problem: Fin Rot (fin-rot) | LOW |
| 💊 Bệnh & Điều Trị | 37 | Hồi Phục & Chăm Sóc Đặc Biệt | Hyposalinity cho hồ biển - Kỹ thuật hạ muối | editorial-or-problem-gap | problem: Fin Rot (fin-rot) | LOW |
| ⚙️ Kỹ Thuật & Thiết Bị | 3 | Lọc Nước | Chu trình Nitrogen - Nền tảng mọi hồ cá | editorial-or-equipment-gap | problem: Fin Rot (fin-rot) | LOW |
| ⚙️ Kỹ Thuật & Thiết Bị | 4 | Lọc Nước | Các loại lọc hồ cá - So sánh ưu nhược điểm | editorial-or-equipment-gap | problem: Fin Rot (fin-rot) | LOW |
| ⚙️ Kỹ Thuật & Thiết Bị | 5 | Lọc Nước | Canister filter - Hướng dẫn chọn và dùng | existing-structured-record | equipment: Canister Filter (canister-filter) | HIGH |
| ⚙️ Kỹ Thuật & Thiết Bị | 6 | Lọc Nước | HOB filter (Hang On Back) - Nhỏ gọn tiện dụng | editorial-or-equipment-gap | equipment: Canister Filter (canister-filter) | LOW |
| ⚙️ Kỹ Thuật & Thiết Bị | 7 | Lọc Nước | Sponge filter - Lọc bọt biển cho hồ nano | existing-structured-record | equipment: Sponge Filter (sponge-filter) | HIGH |
| ⚙️ Kỹ Thuật & Thiết Bị | 8 | Lọc Nước | Internal filter - Lọc trong hồ nhỏ | existing-structured-record | equipment: Internal Filter (internal-filter) | HIGH |
| ⚙️ Kỹ Thuật & Thiết Bị | 9 | Lọc Nước | Canister filter nên vệ sinh bao lâu một lần? | existing-structured-record | equipment: Canister Filter (canister-filter) | HIGH |
| ⚙️ Kỹ Thuật & Thiết Bị | 10 | Lọc Nước | Media lọc - So sánh ceramic, bio ball, lavarock | editorial-or-equipment-gap | equipment: Canister Filter (canister-filter) | LOW |
| ⚙️ Kỹ Thuật & Thiết Bị | 11 | Lọc Nước | Activated carbon trong lọc - Khi nào cần? | existing-structured-record | equipment: Activated Carbon (activated-carbon) | HIGH |
| ⚙️ Kỹ Thuật & Thiết Bị | 12 | Lọc Nước | Filter floss - Dùng đúng cách | existing-structured-record | equipment: Filter Floss (filter-floss) | HIGH |
| ⚙️ Kỹ Thuật & Thiết Bị | 13 | Ánh Sáng | Các loại đèn hồ cá - LED, T5, T8, Metal Halide | editorial-or-equipment-gap | equipment: Filter Floss (filter-floss) | LOW |
| ⚙️ Kỹ Thuật & Thiết Bị | 14 | Ánh Sáng | PAR meter - Đo ánh sáng cho hồ thủy sinh | existing-structured-record | equipment: PAR Meter (par-meter) | HIGH |
| ⚙️ Kỹ Thuật & Thiết Bị | 15 | Ánh Sáng | Lịch chiếu sáng hồ thủy sinh tối ưu | editorial-or-equipment-gap | equipment: PAR Meter (par-meter) | LOW |
| ⚙️ Kỹ Thuật & Thiết Bị | 16 | Ánh Sáng | Đèn LED giá rẻ so với cao cấp - Có đáng đầu tư? | editorial-or-equipment-gap | equipment: PAR Meter (par-meter) | LOW |
| ⚙️ Kỹ Thuật & Thiết Bị | 17 | Ánh Sáng | Planted tank lighting - Lumens vs PAR | editorial-or-equipment-gap | equipment: PAR Meter (par-meter) | LOW |
| ⚙️ Kỹ Thuật & Thiết Bị | 18 | Nhiệt Độ & Sưởi | Heater hồ cá - Chọn watt phù hợp | editorial-or-equipment-gap | equipment: PAR Meter (par-meter) | LOW |
| ⚙️ Kỹ Thuật & Thiết Bị | 19 | Nhiệt Độ & Sưởi | Chiller cho hồ biển và tôm Caridina | editorial-or-equipment-gap | equipment: PAR Meter (par-meter) | LOW |
| ⚙️ Kỹ Thuật & Thiết Bị | 20 | Nhiệt Độ & Sưởi | Quạt làm mát hồ - Giải pháp rẻ thay chiller | editorial-or-equipment-gap | equipment: PAR Meter (par-meter) | LOW |
| ⚙️ Kỹ Thuật & Thiết Bị | 21 | Nhiệt Độ & Sưởi | Nhiệt kế hồ cá - Loại nào chính xác nhất? | editorial-or-equipment-gap | equipment: PAR Meter (par-meter) | LOW |
| ⚙️ Kỹ Thuật & Thiết Bị | 22 | Nhiệt Độ & Sưởi | Shock nhiệt - Nguy hiểm thường bị bỏ qua | editorial-or-equipment-gap | equipment: PAR Meter (par-meter) | LOW |
| ⚙️ Kỹ Thuật & Thiết Bị | 23 | Kiểm Tra Nước | Test kit vs máy đo điện tử - Nên dùng loại nào? | editorial-or-equipment-gap | equipment: PAR Meter (par-meter) | LOW |
| ⚙️ Kỹ Thuật & Thiết Bị | 24 | Kiểm Tra Nước | API Master Test Kit - Hướng dẫn sử dụng | existing-structured-record | equipment: Master Test Kit (master-test-kit) | HIGH |
| ⚙️ Kỹ Thuật & Thiết Bị | 25 | Kiểm Tra Nước | pH trong hồ cá - Hiểu và điều chỉnh | editorial-or-equipment-gap | equipment: Master Test Kit (master-test-kit) | LOW |
| ⚙️ Kỹ Thuật & Thiết Bị | 26 | Kiểm Tra Nước | Ammonia, Nitrite, Nitrate - 3 thông số sống còn | editorial-or-equipment-gap | equipment: Master Test Kit (master-test-kit) | LOW |
| ⚙️ Kỹ Thuật & Thiết Bị | 27 | Kiểm Tra Nước | GH và KH - Độ cứng nước là gì? | editorial-or-equipment-gap | equipment: Master Test Kit (master-test-kit) | LOW |
| ⚙️ Kỹ Thuật & Thiết Bị | 28 | Kiểm Tra Nước | TDS meter - Đo tổng chất hòa tan | existing-structured-record | equipment: TDS Meter (tds-meter) | HIGH |
| ⚙️ Kỹ Thuật & Thiết Bị | 29 | Kiểm Tra Nước | Máy đo pH/EC/TDS kỹ thuật số | editorial-or-equipment-gap | equipment: TDS Meter (tds-meter) | LOW |
| ⚙️ Kỹ Thuật & Thiết Bị | 30 | Kiểm Tra Nước | Lịch test nước hợp lý theo từng loại hồ | editorial-or-equipment-gap | equipment: TDS Meter (tds-meter) | LOW |
| ⚙️ Kỹ Thuật & Thiết Bị | 31 | Bơm & Lưu Thông | Powerhead trong hồ cá - Chức năng và lựa chọn | editorial-or-equipment-gap | equipment: TDS Meter (tds-meter) | LOW |
| ⚙️ Kỹ Thuật & Thiết Bị | 32 | Bơm & Lưu Thông | Wave maker cho hồ reef - Giả lập sóng đại dương | existing-structured-record | equipment: Wave Maker (wave-maker) | HIGH |
| ⚙️ Kỹ Thuật & Thiết Bị | 33 | Bơm & Lưu Thông | Tính toán flow rate cho hồ | editorial-or-equipment-gap | equipment: Wave Maker (wave-maker) | LOW |
| ⚙️ Kỹ Thuật & Thiết Bị | 34 | Bơm & Lưu Thông | Return pump cho sump - Chọn loại nào? | existing-structured-record | equipment: Return Pump (return-pump) | HIGH |
| ⚙️ Kỹ Thuật & Thiết Bị | 35 | Thay Nước & Bảo Dưỡng | Lịch thay nước hợp lý cho từng loại hồ | editorial-or-equipment-gap | equipment: Return Pump (return-pump) | LOW |
| ⚙️ Kỹ Thuật & Thiết Bị | 36 | Thay Nước & Bảo Dưỡng | Cách thay nước đúng cách - Không làm stress cá | editorial-or-equipment-gap | equipment: Return Pump (return-pump) | LOW |
| ⚙️ Kỹ Thuật & Thiết Bị | 37 | Thay Nước & Bảo Dưỡng | Xifon đáy hồ - Kỹ thuật hút cặn sạch | editorial-or-equipment-gap | equipment: Return Pump (return-pump) | LOW |
| ⚙️ Kỹ Thuật & Thiết Bị | 38 | Thay Nước & Bảo Dưỡng | Dechlorinator - Tại sao cần thiết? | existing-structured-record | equipment: Dechlorinator (dechlorinator) | HIGH |
| ⚙️ Kỹ Thuật & Thiết Bị | 39 | Thay Nước & Bảo Dưỡng | Vệ sinh kính hồ - Dụng cụ và kỹ thuật | editorial-or-equipment-gap | equipment: Dechlorinator (dechlorinator) | LOW |
| ⚙️ Kỹ Thuật & Thiết Bị | 40 | Thay Nước & Bảo Dưỡng | Bảo dưỡng canister filter - Từng bước chi tiết | existing-structured-record | equipment: Canister Filter (canister-filter) | HIGH |
| 🌱 Terrarium & Paludarium | 3 | Vivarium cơ bản | Terrarium - Thế giới nhỏ trong hộp kính | out-of-scope/article-only | equipment: Canister Filter (canister-filter) | HIGH |
| 🌱 Terrarium & Paludarium | 4 | Vivarium cơ bản | Paludarium - Nơi giao thoa đất và nước | out-of-scope/article-only | equipment: Canister Filter (canister-filter) | HIGH |
| 🌱 Terrarium & Paludarium | 5 | Vivarium cơ bản | Riparium - Bờ sông thu nhỏ trong phòng | out-of-scope/article-only | equipment: Canister Filter (canister-filter) | HIGH |
| 🌱 Terrarium & Paludarium | 6 | Vivarium cơ bản | Phân biệt Terrarium, Paludarium, Vivarium, Aquarium | out-of-scope/article-only | equipment: Canister Filter (canister-filter) | HIGH |
| 🌱 Terrarium & Paludarium | 7 | Vivarium cơ bản | Terrarium khép kín (Closed Terrarium) - Tự duy trì | out-of-scope/article-only | equipment: Canister Filter (canister-filter) | HIGH |
| 🌱 Terrarium & Paludarium | 8 | Vivarium cơ bản | Wardian Case - Terrarium khép kín cổ điển | out-of-scope/article-only | equipment: Canister Filter (canister-filter) | HIGH |
| 🌱 Terrarium & Paludarium | 9 | Thiết Lập Terrarium | Substrate cho terrarium - ABG mix là gì? | out-of-scope/article-only | equipment: Canister Filter (canister-filter) | HIGH |
| 🌱 Terrarium & Paludarium | 10 | Thiết Lập Terrarium | Drainage layer trong terrarium - Tại sao cần? | out-of-scope/article-only | equipment: Canister Filter (canister-filter) | HIGH |
| 🌱 Terrarium & Paludarium | 11 | Thiết Lập Terrarium | Cách trồng rêu trong terrarium | out-of-scope/article-only | equipment: Canister Filter (canister-filter) | HIGH |
| 🌱 Terrarium & Paludarium | 12 | Thiết Lập Terrarium | Cây phù hợp với terrarium đóng kín | out-of-scope/article-only | equipment: Canister Filter (canister-filter) | HIGH |
| 🌱 Terrarium & Paludarium | 13 | Thiết Lập Terrarium | Phong lan miniature trong terrarium | out-of-scope/article-only | equipment: Canister Filter (canister-filter) | HIGH |
| 🌱 Terrarium & Paludarium | 14 | Thiết Lập Terrarium | Ficus trong terrarium - Dễ bonsai hóa | out-of-scope/article-only | equipment: Canister Filter (canister-filter) | HIGH |
| 🌱 Terrarium & Paludarium | 15 | Thiết Lập Terrarium | Ficuses pumila - Cây leo phủ kín terrarium | out-of-scope/article-only | equipment: Canister Filter (canister-filter) | HIGH |
| 🌱 Terrarium & Paludarium | 16 | Thiết Lập Terrarium | Ánh sáng cho terrarium - LED nào phù hợp? | out-of-scope/article-only | equipment: Canister Filter (canister-filter) | HIGH |
| 🌱 Terrarium & Paludarium | 17 | Sinh Vật Trong Terrarium | Ếch cây (Dart Frog) - Sinh vật terrarium nổi bật nhất | out-of-scope/article-only | equipment: Canister Filter (canister-filter) | HIGH |
| 🌱 Terrarium & Paludarium | 18 | Sinh Vật Trong Terrarium | Salamander - Kỳ giông trong terrarium ẩm ướt | out-of-scope/article-only | equipment: Canister Filter (canister-filter) | HIGH |
| 🌱 Terrarium & Paludarium | 19 | Sinh Vật Trong Terrarium | Tắc kè hoa Crested Gecko - Terrarium chuẩn | out-of-scope/article-only | equipment: Canister Filter (canister-filter) | HIGH |
| 🌱 Terrarium & Paludarium | 20 | Sinh Vật Trong Terrarium | Isopods (côn trùng dọn dẹp) trong vivarium | out-of-scope/article-only | equipment: Canister Filter (canister-filter) | HIGH |
| 🌱 Terrarium & Paludarium | 21 | Sinh Vật Trong Terrarium | Springtails - Đồng đội dọn nấm mốc tuyệt vời | out-of-scope/article-only | equipment: Canister Filter (canister-filter) | HIGH |
| 🌱 Terrarium & Paludarium | 22 | Sinh Vật Trong Terrarium | Cua cạn trong paludarium | out-of-scope/article-only | equipment: Canister Filter (canister-filter) | HIGH |
| 🌱 Terrarium & Paludarium | 23 | Paludarium Nâng Cao | Thiết kế thác nước mini trong paludarium | out-of-scope/article-only | equipment: Canister Filter (canister-filter) | HIGH |
| 🌱 Terrarium & Paludarium | 24 | Paludarium Nâng Cao | Hệ thống phun sương (misting) tự động | out-of-scope/article-only | equipment: Canister Filter (canister-filter) | HIGH |
| 🌱 Terrarium & Paludarium | 25 | Paludarium Nâng Cao | Cá trong paludarium - Loài nào phù hợp? | out-of-scope/article-only | equipment: Canister Filter (canister-filter) | HIGH |
| 🌱 Terrarium & Paludarium | 26 | Paludarium Nâng Cao | Cây bán ngập trong paludarium | out-of-scope/article-only | equipment: Canister Filter (canister-filter) | HIGH |
| 🌱 Terrarium & Paludarium | 27 | Paludarium Nâng Cao | LED cho paludarium - Cân bằng giữa cạn và nước | out-of-scope/article-only | equipment: Canister Filter (canister-filter) | HIGH |
| 🛒 Mua Bán & Cộng Đồng | 3 | Hướng Dẫn Mua | Mua cá cảnh online - Rủi ro và cách giảm thiểu | out-of-scope/article-only | equipment: Canister Filter (canister-filter) | HIGH |
| 🛒 Mua Bán & Cộng Đồng | 4 | Hướng Dẫn Mua | Checklist mua cá mới - Kiểm tra trước khi bỏ tiền | out-of-scope/article-only | equipment: Canister Filter (canister-filter) | HIGH |
| 🛒 Mua Bán & Cộng Đồng | 5 | Hướng Dẫn Mua | Nhận biết cá khỏe vs cá bệnh tại cửa hàng | out-of-scope/article-only | equipment: Canister Filter (canister-filter) | HIGH |
| 🛒 Mua Bán & Cộng Đồng | 6 | Hướng Dẫn Mua | Mua tôm cảnh - Điều cần biết về nguồn gốc | out-of-scope/article-only | equipment: Canister Filter (canister-filter) | HIGH |
| 🛒 Mua Bán & Cộng Đồng | 7 | Hướng Dẫn Mua | Mua cây thủy sinh - TC Plant vs in-vitro là gì? | out-of-scope/article-only | equipment: Canister Filter (canister-filter) | HIGH |
| 🛒 Mua Bán & Cộng Đồng | 8 | Hướng Dẫn Mua | Mua san hô - Tươi sống vs đông khô | out-of-scope/article-only | equipment: Canister Filter (canister-filter) | HIGH |
| 🛒 Mua Bán & Cộng Đồng | 9 | Hướng Dẫn Mua | Mua thiết bị hồ cá second-hand - Có nên không? | out-of-scope/article-only | equipment: Canister Filter (canister-filter) | HIGH |
| 🛒 Mua Bán & Cộng Đồng | 10 | Hướng Dẫn Mua | Giá cả thị trường cá cảnh Việt Nam 2024 | out-of-scope/article-only | equipment: Canister Filter (canister-filter) | HIGH |
| 🛒 Mua Bán & Cộng Đồng | 11 | Nhập Khẩu & Xuất Khẩu | Cá cảnh nhập khẩu - Quy trình và thủ tục | out-of-scope/article-only | equipment: Canister Filter (canister-filter) | HIGH |
| 🛒 Mua Bán & Cộng Đồng | 12 | Nhập Khẩu & Xuất Khẩu | Vận chuyển cá cảnh nội địa - Đóng gói đúng cách | out-of-scope/article-only | equipment: Canister Filter (canister-filter) | HIGH |
| 🛒 Mua Bán & Cộng Đồng | 13 | Nhập Khẩu & Xuất Khẩu | Cá cảnh Made in Vietnam - Những loài xuất khẩu | out-of-scope/article-only | equipment: Canister Filter (canister-filter) | HIGH |
| 🛒 Mua Bán & Cộng Đồng | 14 | Nhập Khẩu & Xuất Khẩu | CITES và cá cảnh - Loài nào bị hạn chế? | out-of-scope/article-only | equipment: Canister Filter (canister-filter) | HIGH |
| 🛒 Mua Bán & Cộng Đồng | 15 | Cộng Đồng & Sự Kiện | Triển lãm cá cảnh tại Việt Nam - Lịch và địa điểm | out-of-scope/article-only | equipment: Canister Filter (canister-filter) | HIGH |
| 🛒 Mua Bán & Cộng Đồng | 16 | Cộng Đồng & Sự Kiện | Hội nhóm cá cảnh online - Tham gia và học hỏi | out-of-scope/article-only | equipment: Canister Filter (canister-filter) | HIGH |
| 🛒 Mua Bán & Cộng Đồng | 17 | Cộng Đồng & Sự Kiện | Cuộc thi hồ thủy sinh - Cách tham gia | out-of-scope/article-only | equipment: Canister Filter (canister-filter) | HIGH |
| 🛒 Mua Bán & Cộng Đồng | 18 | Cộng Đồng & Sự Kiện | Swap meet cá cảnh - Sự kiện đổi chác thú vị | out-of-scope/article-only | equipment: Canister Filter (canister-filter) | HIGH |
| 🛒 Mua Bán & Cộng Đồng | 19 | Cộng Đồng & Sự Kiện | Câu lạc bộ cá cảnh địa phương - Lợi ích | out-of-scope/article-only | equipment: Canister Filter (canister-filter) | HIGH |
| 🛒 Mua Bán & Cộng Đồng | 20 | Kinh Doanh Cá Cảnh | Mở shop cá cảnh - Chi phí và kế hoạch | out-of-scope/article-only | equipment: Canister Filter (canister-filter) | HIGH |
| 🛒 Mua Bán & Cộng Đồng | 21 | Kinh Doanh Cá Cảnh | Nhân giống cá cảnh để bán - Loài nào hiệu quả? | out-of-scope/article-only | equipment: Canister Filter (canister-filter) | HIGH |
| 🛒 Mua Bán & Cộng Đồng | 22 | Kinh Doanh Cá Cảnh | Nhân giống tôm cảnh thương mại - Hướng dẫn | out-of-scope/article-only | equipment: Canister Filter (canister-filter) | HIGH |
| 🛒 Mua Bán & Cộng Đồng | 23 | Kinh Doanh Cá Cảnh | Bán cá online - Kênh nào hiệu quả nhất? | out-of-scope/article-only | equipment: Canister Filter (canister-filter) | HIGH |
| 🛒 Mua Bán & Cộng Đồng | 24 | Kinh Doanh Cá Cảnh | Định giá cá cảnh - Cách tính hợp lý | out-of-scope/article-only | equipment: Canister Filter (canister-filter) | HIGH |
| 🛒 Mua Bán & Cộng Đồng | 25 | Kinh Doanh Cá Cảnh | Kinh doanh cây thủy sinh - Mô hình farm nhỏ | out-of-scope/article-only | equipment: Canister Filter (canister-filter) | HIGH |
| 🎓 Hướng Dẫn Người Mới | 3 | Bắt Đầu Từ Đâu | Chơi cá cảnh - Bắt đầu từ đâu? Hướng dẫn toàn diện | missing-editorial | equipment: Canister Filter (canister-filter) | MEDIUM |
| 🎓 Hướng Dẫn Người Mới | 4 | Bắt Đầu Từ Đâu | Ngân sách cho hồ cá đầu tiên - Bao nhiêu là đủ? | missing-editorial | equipment: Canister Filter (canister-filter) | MEDIUM |
| 🎓 Hướng Dẫn Người Mới | 5 | Bắt Đầu Từ Đâu | Hồ nano 20-30L - Lựa chọn hoàn hảo cho người mới | missing-editorial | equipment: Canister Filter (canister-filter) | MEDIUM |
| 🎓 Hướng Dẫn Người Mới | 6 | Bắt Đầu Từ Đâu | 5 sai lầm thường gặp nhất của người mới chơi cá | missing-editorial | equipment: Canister Filter (canister-filter) | MEDIUM |
| 🎓 Hướng Dẫn Người Mới | 7 | Bắt Đầu Từ Đâu | Checklist thiết bị cần có cho hồ cá đầu tiên | missing-editorial | equipment: Canister Filter (canister-filter) | MEDIUM |
| 🎓 Hướng Dẫn Người Mới | 8 | Bắt Đầu Từ Đâu | Cycle hồ cá - Bước không thể bỏ qua | missing-editorial | equipment: Canister Filter (canister-filter) | MEDIUM |
| 🎓 Hướng Dẫn Người Mới | 9 | Bắt Đầu Từ Đâu | Cá dễ nuôi nhất cho người mới bắt đầu | missing-editorial | equipment: Canister Filter (canister-filter) | MEDIUM |
| 🎓 Hướng Dẫn Người Mới | 10 | Bắt Đầu Từ Đâu | Hồ cộng đồng (community tank) - Kết hợp cá như thế nào? | missing-editorial | equipment: Canister Filter (canister-filter) | MEDIUM |
| 🎓 Hướng Dẫn Người Mới | 11 | Kiến Thức Cơ Bản | pH, GH, KH, TDS, Ammonia - Giải thích đơn giản | missing-editorial | equipment: Canister Filter (canister-filter) | MEDIUM |
| 🎓 Hướng Dẫn Người Mới | 12 | Kiến Thức Cơ Bản | Chu trình Nitrogen - Phiên bản dễ hiểu nhất | missing-editorial | equipment: Canister Filter (canister-filter) | MEDIUM |
| 🎓 Hướng Dẫn Người Mới | 13 | Kiến Thức Cơ Bản | Tại sao cá chết sau khi mua về? - Nguyên nhân phổ biến | missing-editorial | equipment: Canister Filter (canister-filter) | MEDIUM |
| 🎓 Hướng Dẫn Người Mới | 14 | Kiến Thức Cơ Bản | Acclimate cá mới - Kỹ thuật thả cá đúng cách | missing-editorial | equipment: Canister Filter (canister-filter) | MEDIUM |
| 🎓 Hướng Dẫn Người Mới | 15 | Kiến Thức Cơ Bản | Overstocking - Thả quá nhiều cá vào hồ nhỏ | missing-editorial | equipment: Canister Filter (canister-filter) | MEDIUM |
| 🎓 Hướng Dẫn Người Mới | 16 | Kiến Thức Cơ Bản | Cho cá ăn bao nhiêu là đủ? | missing-editorial | equipment: Canister Filter (canister-filter) | MEDIUM |
| 🎓 Hướng Dẫn Người Mới | 17 | Kiến Thức Cơ Bản | Thức ăn cá cảnh - Các loại và cách dùng | missing-editorial | equipment: Canister Filter (canister-filter) | MEDIUM |
| 🎓 Hướng Dẫn Người Mới | 18 | Kiến Thức Cơ Bản | Tại sao không thay 100% nước hồ? | missing-editorial | equipment: Canister Filter (canister-filter) | MEDIUM |
| 🎓 Hướng Dẫn Người Mới | 19 | Series Bắt Đầu | 30 ngày đầu với hồ cá - Nhật ký người mới | missing-editorial | equipment: Canister Filter (canister-filter) | MEDIUM |
| 🎓 Hướng Dẫn Người Mới | 20 | Series Bắt Đầu | Hồ 40cm cho người mới - Từng bước thiết lập | missing-editorial | equipment: Canister Filter (canister-filter) | MEDIUM |
| 🎓 Hướng Dẫn Người Mới | 21 | Series Bắt Đầu | Hồ Betta nano 10L - Hoàn chỉnh trong 500k | missing-editorial | equipment: Canister Filter (canister-filter) | MEDIUM |
| 🎓 Hướng Dẫn Người Mới | 22 | Series Bắt Đầu | Hồ cộng đồng 60cm - Kế hoạch chi tiết | missing-editorial | equipment: Canister Filter (canister-filter) | MEDIUM |
| 🎓 Hướng Dẫn Người Mới | 23 | Series Bắt Đầu | Hồ tôm Cherry đầu tiên - Guide dành cho newbie | existing-structured-record | invertebrate: Red Cherry Shrimp (neocaridina-davidi) | HIGH |
| 🎓 Hướng Dẫn Người Mới | 24 | FAQ & Giải Đáp | Cá bơi nghiêng - Nguyên nhân và xử lý | missing-editorial | invertebrate: Red Cherry Shrimp (neocaridina-davidi) | MEDIUM |
| 🎓 Hướng Dẫn Người Mới | 25 | FAQ & Giải Đáp | Nước hồ đục - Tại sao và cần làm gì? | missing-editorial | invertebrate: Red Cherry Shrimp (neocaridina-davidi) | MEDIUM |
| 🎓 Hướng Dẫn Người Mới | 26 | FAQ & Giải Đáp | Hồ có mùi - Dấu hiệu cảnh báo cần chú ý | missing-editorial | invertebrate: Red Cherry Shrimp (neocaridina-davidi) | MEDIUM |
| 🎓 Hướng Dẫn Người Mới | 27 | FAQ & Giải Đáp | Cá không chịu ăn - Nguyên nhân phổ biến | missing-editorial | invertebrate: Red Cherry Shrimp (neocaridina-davidi) | MEDIUM |
| 🎓 Hướng Dẫn Người Mới | 28 | FAQ & Giải Đáp | Tảo mọc quá nhiều - Kiểm soát thế nào? | missing-editorial | invertebrate: Red Cherry Shrimp (neocaridina-davidi) | MEDIUM |
| 🎓 Hướng Dẫn Người Mới | 29 | FAQ & Giải Đáp | Cá bị bắt nạt trong hồ cộng đồng | missing-editorial | invertebrate: Red Cherry Shrimp (neocaridina-davidi) | MEDIUM |
| 🎓 Hướng Dẫn Người Mới | 30 | FAQ & Giải Đáp | Khi nào cần thêm thiết bị lọc? | missing-editorial | invertebrate: Red Cherry Shrimp (neocaridina-davidi) | MEDIUM |
| ⭐ Review Thiết Bị | 3 | Review Đèn | Review đèn Chihiros WRGB2 - Có xứng đáng không? | out-of-scope/article-only | invertebrate: Red Cherry Shrimp (neocaridina-davidi) | HIGH |
| ⭐ Review Thiết Bị | 4 | Review Đèn | Review đèn Twinstar - Thương hiệu Hàn Quốc nổi tiếng | out-of-scope/article-only | invertebrate: Red Cherry Shrimp (neocaridina-davidi) | HIGH |
| ⭐ Review Thiết Bị | 5 | Review Đèn | Review Fluval Plant 3.0 - Đèn trồng cây tốt nhất tầm giá | out-of-scope/article-only | invertebrate: Red Cherry Shrimp (neocaridina-davidi) | HIGH |
| ⭐ Review Thiết Bị | 6 | Review Đèn | Review Hygger full spectrum - Đèn giá rẻ chất lượng | out-of-scope/article-only | invertebrate: Red Cherry Shrimp (neocaridina-davidi) | HIGH |
| ⭐ Review Thiết Bị | 7 | Review Đèn | Review đèn AI Hydra 32 HD cho hồ reef | out-of-scope/article-only | invertebrate: Red Cherry Shrimp (neocaridina-davidi) | HIGH |
| ⭐ Review Thiết Bị | 8 | Review Đèn | Review Radion XR15 G6 - Đèn reef cao cấp nhất | out-of-scope/article-only | invertebrate: Red Cherry Shrimp (neocaridina-davidi) | HIGH |
| ⭐ Review Thiết Bị | 9 | Review Đèn | Top 5 đèn thủy sinh dưới 1 triệu đồng | out-of-scope/article-only | invertebrate: Red Cherry Shrimp (neocaridina-davidi) | HIGH |
| ⭐ Review Thiết Bị | 10 | Review Lọc | Review Eheim 2215 - Canister filter huyền thoại | existing-structured-record | equipment: Canister Filter (canister-filter) | HIGH |
| ⭐ Review Thiết Bị | 11 | Review Lọc | Review Fluval 307 - Canister filter Canada | existing-structured-record | equipment: Canister Filter (canister-filter) | HIGH |
| ⭐ Review Thiết Bị | 12 | Review Lọc | Review Oase Biomaster - Premium canister Đức | out-of-scope/article-only | equipment: Canister Filter (canister-filter) | HIGH |
| ⭐ Review Thiết Bị | 13 | Review Lọc | Review Sunsun 304B - Canister filter giá rẻ Trung Quốc | existing-structured-record | equipment: Canister Filter (canister-filter) | HIGH |
| ⭐ Review Thiết Bị | 14 | Review Lọc | Review lọc Aquael ASAP - HOB nhỏ gọn | out-of-scope/article-only | equipment: Canister Filter (canister-filter) | HIGH |
| ⭐ Review Thiết Bị | 15 | Review Lọc | Review lọc đĩa (disc filter) cho hồ tôm | out-of-scope/article-only | equipment: Canister Filter (canister-filter) | HIGH |
| ⭐ Review Thiết Bị | 16 | Review Substrate & Media | Review ADA Amazonia - Phân nền cao cấp nhất | out-of-scope/article-only | equipment: Canister Filter (canister-filter) | HIGH |
| ⭐ Review Thiết Bị | 17 | Review Substrate & Media | Review UP Aqua Shrimp Sand - Cho hồ tôm | out-of-scope/article-only | equipment: Canister Filter (canister-filter) | HIGH |
| ⭐ Review Thiết Bị | 18 | Review Substrate & Media | Review Controsoil - Phân nền Hàn Quốc | out-of-scope/article-only | equipment: Canister Filter (canister-filter) | HIGH |
| ⭐ Review Thiết Bị | 19 | Review Substrate & Media | Review Seachem Fluorite - Phân nền không soil | out-of-scope/article-only | equipment: Canister Filter (canister-filter) | HIGH |
| ⭐ Review Thiết Bị | 20 | Review Substrate & Media | Review Tropica Aquarium Soil - Chất lượng Đan Mạch | out-of-scope/article-only | equipment: Canister Filter (canister-filter) | HIGH |
| ⭐ Review Thiết Bị | 21 | Review Thương Hiệu | ADA (Aqua Design Amano) - Triết học và sản phẩm | out-of-scope/article-only | equipment: Canister Filter (canister-filter) | HIGH |
| ⭐ Review Thiết Bị | 22 | Review Thương Hiệu | Seachem - Hãng hóa chất thủy sinh uy tín nhất | out-of-scope/article-only | equipment: Canister Filter (canister-filter) | HIGH |
| ⭐ Review Thiết Bị | 23 | Review Thương Hiệu | JBL - Thương hiệu Đức cho cá cảnh | out-of-scope/article-only | equipment: Canister Filter (canister-filter) | HIGH |
| ⭐ Review Thiết Bị | 24 | Review Thương Hiệu | Tropica - Nhà sản xuất cây thủy sinh Đan Mạch | out-of-scope/article-only | equipment: Canister Filter (canister-filter) | HIGH |
| ⭐ Review Thiết Bị | 25 | Review Thương Hiệu | Red Sea - Chuyên gia hồ biển từ Israel | out-of-scope/article-only | equipment: Canister Filter (canister-filter) | HIGH |
| ⭐ Review Thiết Bị | 26 | Review Thương Hiệu | SL-Aqua - Thương hiệu tôm cảnh Đài Loan | out-of-scope/article-only | equipment: Canister Filter (canister-filter) | HIGH |
| 🔬 Khoa Học & Nghiên Cứu | 3 | Sinh Thái Học | Hệ sinh thái hồ cá - Mô hình thu nhỏ tự nhiên | out-of-scope/article-only | equipment: Canister Filter (canister-filter) | HIGH |
| 🔬 Khoa Học & Nghiên Cứu | 4 | Sinh Thái Học | Chuỗi thức ăn trong hồ cảnh | out-of-scope/article-only | equipment: Canister Filter (canister-filter) | HIGH |
| 🔬 Khoa Học & Nghiên Cứu | 5 | Sinh Thái Học | Microbiome trong hồ cá - Vi sinh vật vô hình | out-of-scope/article-only | equipment: Canister Filter (canister-filter) | HIGH |
| 🔬 Khoa Học & Nghiên Cứu | 6 | Sinh Thái Học | Oxy hòa tan - Tầm quan trọng thường bị bỏ qua | out-of-scope/article-only | equipment: Canister Filter (canister-filter) | HIGH |
| 🔬 Khoa Học & Nghiên Cứu | 7 | Sinh Thái Học | Quang hợp dưới nước - Cây thủy sinh hoạt động thế nào | out-of-scope/article-only | equipment: Canister Filter (canister-filter) | HIGH |
| 🔬 Khoa Học & Nghiên Cứu | 8 | Sinh Thái Học | Chu trình carbon trong hồ thủy sinh | out-of-scope/article-only | equipment: Canister Filter (canister-filter) | HIGH |
| 🔬 Khoa Học & Nghiên Cứu | 9 | Phân Loại Học | Danh pháp khoa học trong cá cảnh - Đọc tên Latin | out-of-scope/article-only | equipment: Canister Filter (canister-filter) | HIGH |
| 🔬 Khoa Học & Nghiên Cứu | 10 | Phân Loại Học | Phân loại học cá xương - Teleostei | out-of-scope/article-only | equipment: Canister Filter (canister-filter) | HIGH |
| 🔬 Khoa Học & Nghiên Cứu | 11 | Phân Loại Học | Tiến hóa của các loài cá trong hồ cảnh | out-of-scope/article-only | equipment: Canister Filter (canister-filter) | HIGH |
| 🔬 Khoa Học & Nghiên Cứu | 12 | Phân Loại Học | Loài đặc hữu - Cá chỉ có ở một nơi duy nhất | out-of-scope/article-only | equipment: Canister Filter (canister-filter) | HIGH |
| 🔬 Khoa Học & Nghiên Cứu | 13 | Bảo Tồn | Cá cảnh và bảo tồn thiên nhiên - Tác động 2 chiều | out-of-scope/article-only | equipment: Canister Filter (canister-filter) | HIGH |
| 🔬 Khoa Học & Nghiên Cứu | 14 | Bảo Tồn | Loài cá nguy cấp trong danh sách IUCN | out-of-scope/article-only | equipment: Canister Filter (canister-filter) | HIGH |
| 🔬 Khoa Học & Nghiên Cứu | 15 | Bảo Tồn | Chương trình tái thả cá về tự nhiên | out-of-scope/article-only | equipment: Canister Filter (canister-filter) | HIGH |
| 🔬 Khoa Học & Nghiên Cứu | 16 | Bảo Tồn | Cá xâm lấn - Khi cá cảnh trở thành mối họa | out-of-scope/article-only | equipment: Canister Filter (canister-filter) | HIGH |
| 🔬 Khoa Học & Nghiên Cứu | 17 | Bảo Tồn | Tôm cảnh và đa dạng sinh học | out-of-scope/article-only | equipment: Canister Filter (canister-filter) | HIGH |
| 🔬 Khoa Học & Nghiên Cứu | 18 | Hóa Học Nước | Hiểu về pH buffer trong nước thủy sinh | out-of-scope/article-only | equipment: Canister Filter (canister-filter) | HIGH |
| 🔬 Khoa Học & Nghiên Cứu | 19 | Hóa Học Nước | Ảnh hưởng của CO2 lên pH | out-of-scope/article-only | equipment: Canister Filter (canister-filter) | HIGH |
| 🔬 Khoa Học & Nghiên Cứu | 20 | Hóa Học Nước | Phosphate trong hồ cá - Kiểm soát thế nào? | out-of-scope/article-only | equipment: Canister Filter (canister-filter) | HIGH |
| 🔬 Khoa Học & Nghiên Cứu | 21 | Hóa Học Nước | Silicates - Nguồn gốc tảo nâu | out-of-scope/article-only | equipment: Canister Filter (canister-filter) | HIGH |
| 🔬 Khoa Học & Nghiên Cứu | 22 | Hóa Học Nước | Heavy metals trong nước máy - Nguy hiểm với cá tôm | out-of-scope/article-only | equipment: Canister Filter (canister-filter) | HIGH |
| 📱 Social Media Content | 3 | Series TikTok / Reels | 60s: Cách cycle hồ nhanh trong 1 phút | out-of-scope/article-only | equipment: Canister Filter (canister-filter) | HIGH |
| 📱 Social Media Content | 4 | Series TikTok / Reels | 60s: Test nước hồ cá - Mỗi thông số 1 clip | out-of-scope/article-only | equipment: Canister Filter (canister-filter) | HIGH |
| 📱 Social Media Content | 5 | Series TikTok / Reels | Timelapse trồng hồ thủy sinh | out-of-scope/article-only | equipment: Canister Filter (canister-filter) | HIGH |
| 📱 Social Media Content | 6 | Series TikTok / Reels | Before/After rescaping hồ cá | out-of-scope/article-only | equipment: Canister Filter (canister-filter) | HIGH |
| 📱 Social Media Content | 7 | Series TikTok / Reels | Unboxing cá cảnh quý hiếm | out-of-scope/article-only | equipment: Canister Filter (canister-filter) | HIGH |
| 📱 Social Media Content | 8 | Series TikTok / Reels | Day in the life - Chăm sóc hồ biển mỗi ngày | out-of-scope/article-only | equipment: Canister Filter (canister-filter) | HIGH |
| 📱 Social Media Content | 9 | Series TikTok / Reels | Thách thức: Thiết lập hồ trong 1 giờ | out-of-scope/article-only | equipment: Canister Filter (canister-filter) | HIGH |
| 📱 Social Media Content | 10 | Series TikTok / Reels | 5 điều bạn chưa biết về [loài cá/tôm] | out-of-scope/article-only | equipment: Canister Filter (canister-filter) | HIGH |
| 📱 Social Media Content | 11 | Series TikTok / Reels | Xu hướng aquascape 2024 | out-of-scope/article-only | equipment: Canister Filter (canister-filter) | HIGH |
| 📱 Social Media Content | 12 | Series TikTok / Reels | Cá đắt nhất thế giới - Top 10 | out-of-scope/article-only | equipment: Canister Filter (canister-filter) | HIGH |
| 📱 Social Media Content | 13 | Nội Dung Twitter/X | Thread: Hành trình từ người mới đến pro | out-of-scope/article-only | equipment: Canister Filter (canister-filter) | HIGH |
| 📱 Social Media Content | 14 | Nội Dung Twitter/X | Thread: 20 mẹo tiết kiệm chi phí nuôi cá | out-of-scope/article-only | equipment: Canister Filter (canister-filter) | HIGH |
| 📱 Social Media Content | 15 | Nội Dung Twitter/X | Poll: Bạn thích loài cá/tôm nào nhất? | out-of-scope/article-only | equipment: Canister Filter (canister-filter) | HIGH |
| 📱 Social Media Content | 16 | Nội Dung Twitter/X | Hot take: Những quan niệm sai lầm về cá cảnh | out-of-scope/article-only | equipment: Canister Filter (canister-filter) | HIGH |
| 📱 Social Media Content | 17 | Nội Dung Twitter/X | Weekly photo - Hồ cá tuần này của tôi | out-of-scope/article-only | equipment: Canister Filter (canister-filter) | HIGH |
| 📱 Social Media Content | 18 | Nội Dung Twitter/X | Câu hỏi cộng đồng - Bạn gặp vấn đề gì? | out-of-scope/article-only | equipment: Canister Filter (canister-filter) | HIGH |
| 📱 Social Media Content | 19 | Nội Dung Facebook | Album ảnh: Hành trình lập hồ từ đầu đến cuối | out-of-scope/article-only | equipment: Canister Filter (canister-filter) | HIGH |
| 📱 Social Media Content | 20 | Nội Dung Facebook | Video hướng dẫn dài: Cycle hồ cá bước đầu | out-of-scope/article-only | equipment: Canister Filter (canister-filter) | HIGH |
| 📱 Social Media Content | 21 | Nội Dung Facebook | Live stream: Q&A về cá cảnh | out-of-scope/article-only | equipment: Canister Filter (canister-filter) | HIGH |
| 📱 Social Media Content | 22 | Nội Dung Facebook | Bài viết dài: Tổng hợp kiến thức tôm Cherry | existing-structured-record | invertebrate: Red Cherry Shrimp (neocaridina-davidi) | HIGH |
| 📱 Social Media Content | 23 | Nội Dung Facebook | Review cửa hàng cá cảnh [tên địa phương] | out-of-scope/article-only | invertebrate: Red Cherry Shrimp (neocaridina-davidi) | HIGH |
| 📱 Social Media Content | 24 | Nội Dung Blog / Website | Pillar content: Hướng dẫn hoàn chỉnh nuôi tôm Cherry | existing-structured-record | invertebrate: Red Cherry Shrimp (neocaridina-davidi) | HIGH |
| 📱 Social Media Content | 25 | Nội Dung Blog / Website | Pillar content: Thiết lập hồ biển cho người mới | out-of-scope/article-only | invertebrate: Red Cherry Shrimp (neocaridina-davidi) | HIGH |
| 📱 Social Media Content | 26 | Nội Dung Blog / Website | Glossary: Từ điển thuật ngữ thủy sinh | out-of-scope/article-only | invertebrate: Red Cherry Shrimp (neocaridina-davidi) | HIGH |
| 📱 Social Media Content | 27 | Nội Dung Blog / Website | Resource page: Các trang web học thủy sinh uy tín | out-of-scope/article-only | invertebrate: Red Cherry Shrimp (neocaridina-davidi) | HIGH |
| 📱 Social Media Content | 28 | Nội Dung Blog / Website | Case study: Xây dựng hồ aquascape đạt giải | out-of-scope/article-only | invertebrate: Red Cherry Shrimp (neocaridina-davidi) | HIGH |
| 📱 Social Media Content | 29 | Nội Dung Blog / Website | Infographic: Chu trình nitrogen dễ hiểu | out-of-scope/article-only | invertebrate: Red Cherry Shrimp (neocaridina-davidi) | HIGH |
| 📱 Social Media Content | 30 | Nội Dung Blog / Website | Comparison post: Top 5 loài cá phù hợp hồ cộng đồng | out-of-scope/article-only | invertebrate: Red Cherry Shrimp (neocaridina-davidi) | HIGH |
| 🐢 Bò Sát & Lưỡng Cư Bán Thủy | 3 | Rùa Cảnh | Rùa tai đỏ (Red-eared Slider) - Phổ biến nhất | out-of-scope/article-only | invertebrate: Red Cherry Shrimp (neocaridina-davidi) | HIGH |
| 🐢 Bò Sát & Lưỡng Cư Bán Thủy | 4 | Rùa Cảnh | Rùa hộp (Box Turtle) - Thiết lập bán thủy | out-of-scope/article-only | invertebrate: Red Cherry Shrimp (neocaridina-davidi) | HIGH |
| 🐢 Bò Sát & Lưỡng Cư Bán Thủy | 5 | Rùa Cảnh | Rùa musk - Rùa nhỏ mùi đặc biệt | out-of-scope/article-only | invertebrate: Red Cherry Shrimp (neocaridina-davidi) | HIGH |
| 🐢 Bò Sát & Lưỡng Cư Bán Thủy | 6 | Rùa Cảnh | Rùa painted - Màu sắc rực rỡ | out-of-scope/article-only | invertebrate: Red Cherry Shrimp (neocaridina-davidi) | HIGH |
| 🐢 Bò Sát & Lưỡng Cư Bán Thủy | 7 | Rùa Cảnh | Rùa Map - Kỳ thú từ Bắc Mỹ | out-of-scope/article-only | invertebrate: Red Cherry Shrimp (neocaridina-davidi) | HIGH |
| 🐢 Bò Sát & Lưỡng Cư Bán Thủy | 8 | Rùa Cảnh | Thiết lập hồ rùa - Turtle tank chuẩn | out-of-scope/article-only | invertebrate: Red Cherry Shrimp (neocaridina-davidi) | HIGH |
| 🐢 Bò Sát & Lưỡng Cư Bán Thủy | 9 | Rùa Cảnh | Lọc cho hồ rùa - Cần công suất mạnh | out-of-scope/article-only | invertebrate: Red Cherry Shrimp (neocaridina-davidi) | HIGH |
| 🐢 Bò Sát & Lưỡng Cư Bán Thủy | 10 | Rùa Cảnh | Chế độ ăn cho rùa cảnh - Đa dạng dinh dưỡng | out-of-scope/article-only | invertebrate: Red Cherry Shrimp (neocaridina-davidi) | HIGH |
| 🐢 Bò Sát & Lưỡng Cư Bán Thủy | 11 | Rùa Cảnh | Basking area cho rùa - Ánh sáng UVB cần thiết | out-of-scope/article-only | invertebrate: Red Cherry Shrimp (neocaridina-davidi) | HIGH |
| 🐢 Bò Sát & Lưỡng Cư Bán Thủy | 12 | Rùa Cảnh | Bệnh shell rot ở rùa - Nhận biết và điều trị | out-of-scope/article-only | invertebrate: Red Cherry Shrimp (neocaridina-davidi) | HIGH |
| 🐢 Bò Sát & Lưỡng Cư Bán Thủy | 13 | Rùa Cảnh | Rùa ngủ đông (Brumation) - Có cần thiết không? | out-of-scope/article-only | invertebrate: Red Cherry Shrimp (neocaridina-davidi) | HIGH |
| 🐢 Bò Sát & Lưỡng Cư Bán Thủy | 14 | Rùa Cảnh | Phân biệt rùa đực và rùa cái | out-of-scope/article-only | invertebrate: Red Cherry Shrimp (neocaridina-davidi) | HIGH |
| 🐢 Bò Sát & Lưỡng Cư Bán Thủy | 15 | Ếch & Lưỡng Cư | African Dwarf Frog - Ếch lùn cho hồ cá cộng đồng | out-of-scope/article-only | invertebrate: Red Cherry Shrimp (neocaridina-davidi) | HIGH |
| 🐢 Bò Sát & Lưỡng Cư Bán Thủy | 16 | Ếch & Lưỡng Cư | Fire Belly Toad - Cóc bụng lửa đỏ đẹp | out-of-scope/article-only | invertebrate: Red Cherry Shrimp (neocaridina-davidi) | HIGH |
| 🐢 Bò Sát & Lưỡng Cư Bán Thủy | 17 | Ếch & Lưỡng Cư | Axolotl (kỳ nhông Mexico) - Sinh vật kỳ lạ giữ mãi dạng ấu trùng | out-of-scope/article-only | invertebrate: Red Cherry Shrimp (neocaridina-davidi) | HIGH |
| 🐢 Bò Sát & Lưỡng Cư Bán Thủy | 18 | Ếch & Lưỡng Cư | Axolotl màu sắc - Leucistic, Melanoid, Wild type | out-of-scope/article-only | invertebrate: Red Cherry Shrimp (neocaridina-davidi) | HIGH |
| 🐢 Bò Sát & Lưỡng Cư Bán Thủy | 19 | Ếch & Lưỡng Cư | Thiết lập hồ Axolotl đúng chuẩn | out-of-scope/article-only | invertebrate: Red Cherry Shrimp (neocaridina-davidi) | HIGH |
| 🐢 Bò Sát & Lưỡng Cư Bán Thủy | 20 | Ếch & Lưỡng Cư | Nhiệt độ lạnh cho Axolotl - Tại sao quan trọng? | out-of-scope/article-only | invertebrate: Red Cherry Shrimp (neocaridina-davidi) | HIGH |
| 🐢 Bò Sát & Lưỡng Cư Bán Thủy | 21 | Ếch & Lưỡng Cư | Bệnh fungus ở Axolotl - Điều trị bằng muối | out-of-scope/article-only | invertebrate: Red Cherry Shrimp (neocaridina-davidi) | HIGH |
| 🐢 Bò Sát & Lưỡng Cư Bán Thủy | 22 | Ếch & Lưỡng Cư | Pacman Frog - Ếch mập lười biếng đáng yêu | out-of-scope/article-only | invertebrate: Red Cherry Shrimp (neocaridina-davidi) | HIGH |
| 🐢 Bò Sát & Lưỡng Cư Bán Thủy | 23 | Kỳ Giông & Sa Giông | Fire Salamander - Kỳ giông lửa ngoạn mục | out-of-scope/article-only | invertebrate: Red Cherry Shrimp (neocaridina-davidi) | HIGH |
| 🐢 Bò Sát & Lưỡng Cư Bán Thủy | 24 | Kỳ Giông & Sa Giông | Tiger Salamander - Kỳ giông hổ Bắc Mỹ | out-of-scope/article-only | invertebrate: Red Cherry Shrimp (neocaridina-davidi) | HIGH |
| 🐢 Bò Sát & Lưỡng Cư Bán Thủy | 25 | Kỳ Giông & Sa Giông | Cynops pyrrhogaster - Sa giông Nhật đỏ | out-of-scope/article-only | invertebrate: Red Cherry Shrimp (neocaridina-davidi) | HIGH |
| 🐢 Bò Sát & Lưỡng Cư Bán Thủy | 26 | Kỳ Giông & Sa Giông | Thiết lập hồ bán thủy cho kỳ giông | out-of-scope/article-only | invertebrate: Red Cherry Shrimp (neocaridina-davidi) | HIGH |
| 🎣 Câu Cá & Hồ Ngoài Trời | 3 | Ao Koi | Cá Koi - Biểu tượng phong thủy Nhật Bản | existing-structured-record | species: Koi (koi) | HIGH |
| 🎣 Câu Cá & Hồ Ngoài Trời | 4 | Ao Koi | Phân loại Koi theo màu sắc: Kohaku, Sanke, Showa | existing-structured-record | species: Koi (koi) | HIGH |
| 🎣 Câu Cá & Hồ Ngoài Trời | 5 | Ao Koi | Ao Koi ngoài trời - Thiết kế và xây dựng | existing-structured-record | species: Koi (koi) | HIGH |
| 🎣 Câu Cá & Hồ Ngoài Trời | 6 | Ao Koi | Lọc ao Koi - Kỹ thuật xử lý nước hiệu quả | existing-structured-record | species: Koi (koi) | HIGH |
| 🎣 Câu Cá & Hồ Ngoài Trời | 7 | Ao Koi | Chọn cá Koi chất lượng - Tiêu chí đánh giá | existing-structured-record | species: Koi (koi) | HIGH |
| 🎣 Câu Cá & Hồ Ngoài Trời | 8 | Ao Koi | Koi bị bệnh mùa lạnh - Xử lý thế nào? | existing-structured-record | species: Koi (koi) | HIGH |
| 🎣 Câu Cá & Hồ Ngoài Trời | 9 | Ao Koi | Cho Koi ăn - Theo mùa và nhiệt độ | existing-structured-record | species: Koi (koi) | HIGH |
| 🎣 Câu Cá & Hồ Ngoài Trời | 10 | Ao Koi | Predator control - Bảo vệ Koi khỏi mèo và cò | existing-structured-record | species: Koi (koi) | HIGH |
| 🎣 Câu Cá & Hồ Ngoài Trời | 11 | Ao Koi | Giá cả cá Koi champion - Những con triệu đô | existing-structured-record | species: Koi (koi) | HIGH |
| 🎣 Câu Cá & Hồ Ngoài Trời | 12 | Ao Koi | Cuộc thi cá Koi - ZNA, BKKS, AJKS | existing-structured-record | species: Koi (koi) | HIGH |
| 🎣 Câu Cá & Hồ Ngoài Trời | 13 | Ao Koi | Koi pond pump - Chọn máy bơm phù hợp | existing-structured-record | species: Koi (koi) | HIGH |
| 🎣 Câu Cá & Hồ Ngoài Trời | 14 | Ao Koi | Waterfall cho ao Koi - Thẩm mỹ và oxygenation | existing-structured-record | species: Koi (koi) | HIGH |
| 🎣 Câu Cá & Hồ Ngoài Trời | 15 | Pond Ngoài Trời | Cá vàng ngoài trời - Pond dễ dàng hơn hồ biển | out-of-scope/article-only | species: Koi (koi) | HIGH |
| 🎣 Câu Cá & Hồ Ngoài Trời | 16 | Pond Ngoài Trời | Cá Orfe (cá vàng sông) cho pond | out-of-scope/article-only | species: Koi (koi) | HIGH |
| 🎣 Câu Cá & Hồ Ngoài Trời | 17 | Pond Ngoài Trời | Tench - Cá đáy pond hữu ích | out-of-scope/article-only | species: Koi (koi) | HIGH |
| 🎣 Câu Cá & Hồ Ngoài Trời | 18 | Pond Ngoài Trời | Cây thủy sinh pond - Lotus, Lily, Papyrus | out-of-scope/article-only | species: Koi (koi) | HIGH |
| 🎣 Câu Cá & Hồ Ngoài Trời | 19 | Pond Ngoài Trời | Ao sinh thái - Không lọc, tự cân bằng | out-of-scope/article-only | species: Koi (koi) | HIGH |
| 🎣 Câu Cá & Hồ Ngoài Trời | 20 | Pond Ngoài Trời | Dọn pond mùa xuân - Công việc hàng năm | out-of-scope/article-only | species: Koi (koi) | HIGH |
| 🎣 Câu Cá & Hồ Ngoài Trời | 21 | Pond Ngoài Trời | Đông cứng ao cá - Xử lý mùa lạnh | out-of-scope/article-only | species: Koi (koi) | HIGH |
| 🎣 Câu Cá & Hồ Ngoài Trời | 22 | Pond Ngoài Trời | Ếch và ốc sên trong pond ngoài trời | out-of-scope/article-only | species: Koi (koi) | HIGH |
| 🎣 Câu Cá & Hồ Ngoài Trời | 23 | Hồ Đặc Biệt | Hồ nước chảy (Stream tank) - Giả lập suối | out-of-scope/article-only | species: Koi (koi) | HIGH |
| 🎣 Câu Cá & Hồ Ngoài Trời | 24 | Hồ Đặc Biệt | Hồ sông (River tank) - Cho cá Hillstream Loach | existing-structured-record | species: Hillstream Loach (sewellia-lineolata) | HIGH |
| 🎣 Câu Cá & Hồ Ngoài Trời | 25 | Hồ Đặc Biệt | Hồ lạnh (Coldwater tank) - Không cần sưởi | out-of-scope/article-only | species: Hillstream Loach (sewellia-lineolata) | HIGH |
| 🎣 Câu Cá & Hồ Ngoài Trời | 26 | Hồ Đặc Biệt | Hồ nước đen (Blackwater tank) - Tannin và axit | out-of-scope/article-only | species: Hillstream Loach (sewellia-lineolata) | HIGH |
| 🎣 Câu Cá & Hồ Ngoài Trời | 27 | Hồ Đặc Biệt | Hồ Amazon - Tái tạo rừng nhiệt đới Amazon | out-of-scope/article-only | species: Hillstream Loach (sewellia-lineolata) | HIGH |
| 🎣 Câu Cá & Hồ Ngoài Trời | 28 | Hồ Đặc Biệt | Hồ Congo - Đặc điểm nước sông Congo | out-of-scope/article-only | species: Hillstream Loach (sewellia-lineolata) | HIGH |
| 🧪 Hóa Chất & Sản Phẩm | 3 | Hóa Chất Thiết Yếu | Seachem Prime - Dechlorinator tốt nhất thị trường? | existing-structured-record | equipment: Dechlorinator (dechlorinator) | HIGH |
| 🧪 Hóa Chất & Sản Phẩm | 4 | Hóa Chất Thiết Yếu | Seachem Stability - Đẩy nhanh cycle hồ | out-of-scope/article-only | equipment: Dechlorinator (dechlorinator) | HIGH |
| 🧪 Hóa Chất & Sản Phẩm | 5 | Hóa Chất Thiết Yếu | Seachem Flourish Excel - Nguồn carbon thay CO2 | out-of-scope/article-only | equipment: Dechlorinator (dechlorinator) | HIGH |
| 🧪 Hóa Chất & Sản Phẩm | 6 | Hóa Chất Thiết Yếu | Seachem Equilibrium - Tái khoáng nước RO | out-of-scope/article-only | equipment: Dechlorinator (dechlorinator) | HIGH |
| 🧪 Hóa Chất & Sản Phẩm | 7 | Hóa Chất Thiết Yếu | API Quick Start - Vi khuẩn đóng chai hiệu quả không? | out-of-scope/article-only | equipment: Dechlorinator (dechlorinator) | HIGH |
| 🧪 Hóa Chất & Sản Phẩm | 8 | Hóa Chất Thiết Yếu | Bacillus vi khuẩn - Sản phẩm probiotic cho hồ | out-of-scope/article-only | equipment: Dechlorinator (dechlorinator) | HIGH |
| 🧪 Hóa Chất & Sản Phẩm | 9 | Hóa Chất Thiết Yếu | Melafix và Pimafix - Có thực sự hiệu quả? | out-of-scope/article-only | equipment: Dechlorinator (dechlorinator) | HIGH |
| 🧪 Hóa Chất & Sản Phẩm | 10 | Hóa Chất Thiết Yếu | NovAqua và AmQuel - Bộ đôi xử lý nước | out-of-scope/article-only | equipment: Dechlorinator (dechlorinator) | HIGH |
| 🧪 Hóa Chất & Sản Phẩm | 11 | Hóa Chất Thiết Yếu | Tetra Safe Start - Cycle hồ 24 giờ có thật? | out-of-scope/article-only | equipment: Dechlorinator (dechlorinator) | HIGH |
| 🧪 Hóa Chất & Sản Phẩm | 12 | Hóa Chất Reef | Red Sea Foundation - Bộ 3 cho hồ reef | out-of-scope/article-only | equipment: Dechlorinator (dechlorinator) | HIGH |
| 🧪 Hóa Chất & Sản Phẩm | 13 | Hóa Chất Reef | Brightwell Aquatics - Dòng sản phẩm reef | out-of-scope/article-only | equipment: Dechlorinator (dechlorinator) | HIGH |
| 🧪 Hóa Chất & Sản Phẩm | 14 | Hóa Chất Reef | Two Little Fishies - Sản phẩm reef cao cấp | out-of-scope/article-only | equipment: Dechlorinator (dechlorinator) | HIGH |
| 🧪 Hóa Chất & Sản Phẩm | 15 | Hóa Chất Reef | NOPOX Carbon dosing - Hạ Nitrate và Phosphate | out-of-scope/article-only | equipment: Dechlorinator (dechlorinator) | HIGH |
| 🧪 Hóa Chất & Sản Phẩm | 16 | Hóa Chất Reef | Vodka/Vinegar dosing - Carbon source tự chế | out-of-scope/article-only | equipment: Dechlorinator (dechlorinator) | HIGH |
| 🧪 Hóa Chất & Sản Phẩm | 17 | Hóa Chất Reef | BRS Pharma Grade Kalk - Calcium supplement | out-of-scope/article-only | equipment: Dechlorinator (dechlorinator) | HIGH |
| 🧪 Hóa Chất & Sản Phẩm | 18 | Hóa Chất Reef | Lugol's iodine cho san hô - Liều lượng an toàn | out-of-scope/article-only | equipment: Dechlorinator (dechlorinator) | HIGH |
| 🧪 Hóa Chất & Sản Phẩm | 19 | Phân Bón Thủy Sinh | EasyLife Profito - Phân tổng hợp phổ biến | out-of-scope/article-only | equipment: Dechlorinator (dechlorinator) | HIGH |
| 🧪 Hóa Chất & Sản Phẩm | 20 | Phân Bón Thủy Sinh | Tropica Specialised - Cho cây đòi hỏi cao | out-of-scope/article-only | equipment: Dechlorinator (dechlorinator) | HIGH |
| 🧪 Hóa Chất & Sản Phẩm | 21 | Phân Bón Thủy Sinh | Seachem Flourish series - Toàn bộ dòng sản phẩm | out-of-scope/article-only | equipment: Dechlorinator (dechlorinator) | HIGH |
| 🧪 Hóa Chất & Sản Phẩm | 22 | Phân Bón Thủy Sinh | ADA Green Brighty - Bộ phân nước cao cấp | out-of-scope/article-only | equipment: Dechlorinator (dechlorinator) | HIGH |
| 🧪 Hóa Chất & Sản Phẩm | 23 | Phân Bón Thủy Sinh | DIY fertilizer - Tự pha phân cực rẻ | out-of-scope/article-only | equipment: Dechlorinator (dechlorinator) | HIGH |
| 🧪 Hóa Chất & Sản Phẩm | 24 | Phân Bón Thủy Sinh | Estimative Index (EI) - Công thức tự pha | out-of-scope/article-only | equipment: Dechlorinator (dechlorinator) | HIGH |
| 🧪 Hóa Chất & Sản Phẩm | 25 | Phân Bón Thủy Sinh | PPS-Pro - Phương pháp pha phân khác | out-of-scope/article-only | equipment: Dechlorinator (dechlorinator) | HIGH |
| 🧪 Hóa Chất & Sản Phẩm | 26 | Sản Phẩm Phòng Trị Bệnh | Paraguard - Xử lý ký sinh trùng không đồng | out-of-scope/article-only | equipment: Dechlorinator (dechlorinator) | HIGH |
| 🧪 Hóa Chất & Sản Phẩm | 27 | Sản Phẩm Phòng Trị Bệnh | Ich-X - Diệt Ich mà không hại lọc sinh học | out-of-scope/article-only | equipment: Dechlorinator (dechlorinator) | HIGH |
| 🧪 Hóa Chất & Sản Phẩm | 28 | Sản Phẩm Phòng Trị Bệnh | General Cure - Praziquantel + Metronidazole | out-of-scope/article-only | equipment: Dechlorinator (dechlorinator) | HIGH |
| 🧪 Hóa Chất & Sản Phẩm | 29 | Sản Phẩm Phòng Trị Bệnh | Kanaplex - Kháng sinh aminoglycoside | out-of-scope/article-only | equipment: Dechlorinator (dechlorinator) | HIGH |
| 🧪 Hóa Chất & Sản Phẩm | 30 | Sản Phẩm Phòng Trị Bệnh | Fritz Mardel Coppersafe - Copper treatment | out-of-scope/article-only | equipment: Dechlorinator (dechlorinator) | HIGH |
| 🧪 Hóa Chất & Sản Phẩm | 31 | Sản Phẩm Phòng Trị Bệnh | API Erythromycin - Kháng sinh cho cá | out-of-scope/article-only | equipment: Dechlorinator (dechlorinator) | HIGH |
| 🧪 Hóa Chất & Sản Phẩm | 32 | Sản Phẩm Phòng Trị Bệnh | Dùng muối hồ cá đúng cách - Liều và thời gian | out-of-scope/article-only | equipment: Dechlorinator (dechlorinator) | HIGH |
| 📸 Nhiếp Ảnh & Video | 3 | Chụp Ảnh Hồ Cá | Thiết bị chụp ảnh hồ thủy sinh - Máy ảnh, ống kính | out-of-scope/article-only | equipment: Dechlorinator (dechlorinator) | HIGH |
| 📸 Nhiếp Ảnh & Video | 4 | Chụp Ảnh Hồ Cá | Macro photography cho cá tôm nhỏ | out-of-scope/article-only | equipment: Dechlorinator (dechlorinator) | HIGH |
| 📸 Nhiếp Ảnh & Video | 5 | Chụp Ảnh Hồ Cá | Ánh sáng khi chụp ảnh hồ cá | out-of-scope/article-only | equipment: Dechlorinator (dechlorinator) | HIGH |
| 📸 Nhiếp Ảnh & Video | 6 | Chụp Ảnh Hồ Cá | Tránh phản chiếu kính khi chụp hồ | out-of-scope/article-only | equipment: Dechlorinator (dechlorinator) | HIGH |
| 📸 Nhiếp Ảnh & Video | 7 | Chụp Ảnh Hồ Cá | Chụp ảnh cá đang bơi - Shutter speed và ISO | out-of-scope/article-only | equipment: Dechlorinator (dechlorinator) | HIGH |
| 📸 Nhiếp Ảnh & Video | 8 | Chụp Ảnh Hồ Cá | Chụp ảnh bằng điện thoại - Mẹo đơn giản | out-of-scope/article-only | equipment: Dechlorinator (dechlorinator) | HIGH |
| 📸 Nhiếp Ảnh & Video | 9 | Chụp Ảnh Hồ Cá | Lightroom chỉnh sửa ảnh hồ thủy sinh | out-of-scope/article-only | equipment: Dechlorinator (dechlorinator) | HIGH |
| 📸 Nhiếp Ảnh & Video | 10 | Chụp Ảnh Hồ Cá | Photoshop xử lý ảnh san hô | out-of-scope/article-only | equipment: Dechlorinator (dechlorinator) | HIGH |
| 📸 Nhiếp Ảnh & Video | 11 | Chụp Ảnh Hồ Cá | Underwater photography trong hồ cá lớn | out-of-scope/article-only | equipment: Dechlorinator (dechlorinator) | HIGH |
| 📸 Nhiếp Ảnh & Video | 12 | Quay Video Hồ Cá | Quay video hồ thủy sinh bằng điện thoại - Mẹo hay | out-of-scope/article-only | equipment: Dechlorinator (dechlorinator) | HIGH |
| 📸 Nhiếp Ảnh & Video | 13 | Quay Video Hồ Cá | Timelapse hồ thủy sinh - Kỹ thuật căn bản | out-of-scope/article-only | equipment: Dechlorinator (dechlorinator) | HIGH |
| 📸 Nhiếp Ảnh & Video | 14 | Quay Video Hồ Cá | Slow motion quay cá bơi - Thiết bị cần | out-of-scope/article-only | equipment: Dechlorinator (dechlorinator) | HIGH |
| 📸 Nhiếp Ảnh & Video | 15 | Quay Video Hồ Cá | Chỉnh màu video hồ cá trong DaVinci Resolve | out-of-scope/article-only | equipment: Dechlorinator (dechlorinator) | HIGH |
| 📸 Nhiếp Ảnh & Video | 16 | Quay Video Hồ Cá | CapCut chỉnh sửa video aquascape cho TikTok | out-of-scope/article-only | equipment: Dechlorinator (dechlorinator) | HIGH |
| 📸 Nhiếp Ảnh & Video | 17 | Quay Video Hồ Cá | Nhạc nền cho video hồ cá - Bản quyền free | out-of-scope/article-only | equipment: Dechlorinator (dechlorinator) | HIGH |
| 📸 Nhiếp Ảnh & Video | 18 | Quay Video Hồ Cá | Thumbnail đẹp cho video aquarium YouTube | out-of-scope/article-only | equipment: Dechlorinator (dechlorinator) | HIGH |
| 📸 Nhiếp Ảnh & Video | 19 | Quay Video Hồ Cá | B-roll footage cho video hồ cá | out-of-scope/article-only | equipment: Dechlorinator (dechlorinator) | HIGH |
| 🌏 Cá Bản Địa Việt Nam | 3 | Cá Nước Ngọt Việt Nam | Cá sặc bướm (Trichopodus trichopterus) - Bản địa Đông Nam Á | existing-structured-record | species: Three-Spot Gourami (trichopodus-trichopterus) | HIGH |
| 🌏 Cá Bản Địa Việt Nam | 4 | Cá Nước Ngọt Việt Nam | Cá rô đồng - Từ ao làng vào hồ cảnh | structured-record-gap | species: Three-Spot Gourami (trichopodus-trichopterus) | LOW |
| 🌏 Cá Bản Địa Việt Nam | 5 | Cá Nước Ngọt Việt Nam | Cá lóc - Nuôi cảnh không? | structured-record-gap | species: Three-Spot Gourami (trichopodus-trichopterus) | LOW |
| 🌏 Cá Bản Địa Việt Nam | 6 | Cá Nước Ngọt Việt Nam | Cá chép - Từ cá ăn đến cá cảnh | structured-record-gap | species: Three-Spot Gourami (trichopodus-trichopterus) | LOW |
| 🌏 Cá Bản Địa Việt Nam | 7 | Cá Nước Ngọt Việt Nam | Cá trê - Catfish Việt Nam trong hồ | structured-record-gap | species: Three-Spot Gourami (trichopodus-trichopterus) | LOW |
| 🌏 Cá Bản Địa Việt Nam | 8 | Cá Nước Ngọt Việt Nam | Cá bống cát - Goby nước ngọt Việt | structured-record-gap | species: Three-Spot Gourami (trichopodus-trichopterus) | LOW |
| 🌏 Cá Bản Địa Việt Nam | 9 | Cá Nước Ngọt Việt Nam | Cá chạch - Loach sông Cửu Long | structured-record-gap | species: Three-Spot Gourami (trichopodus-trichopterus) | LOW |
| 🌏 Cá Bản Địa Việt Nam | 10 | Cá Nước Ngọt Việt Nam | Cá neon xanh - Có loài bản địa không? | structured-record-gap | species: Three-Spot Gourami (trichopodus-trichopterus) | LOW |
| 🌏 Cá Bản Địa Việt Nam | 11 | Cá Nước Ngọt Việt Nam | Cá betta bản địa Đông Nam Á - Wild species | structured-record-gap | species: Three-Spot Gourami (trichopodus-trichopterus) | LOW |
| 🌏 Cá Bản Địa Việt Nam | 12 | Cá Nước Ngọt Việt Nam | Bảo tồn cá nước ngọt Việt Nam | structured-record-gap | species: Three-Spot Gourami (trichopodus-trichopterus) | LOW |
| 🌏 Cá Bản Địa Việt Nam | 13 | Cá Nước Ngọt Việt Nam | Aquarium Vietnam - Nghề cá cảnh nước nhà | structured-record-gap | species: Three-Spot Gourami (trichopodus-trichopterus) | LOW |
| 🌏 Cá Bản Địa Việt Nam | 14 | Sinh Vật Biển Việt Nam | Rạn san hô Việt Nam - Cần Cờ, Cù Lao Chàm | structured-record-gap | species: Three-Spot Gourami (trichopodus-trichopterus) | LOW |
| 🌏 Cá Bản Địa Việt Nam | 15 | Sinh Vật Biển Việt Nam | Cá biển đặc sản Việt trong hồ reef | structured-record-gap | species: Three-Spot Gourami (trichopodus-trichopterus) | LOW |
| 🌏 Cá Bản Địa Việt Nam | 16 | Sinh Vật Biển Việt Nam | Tôm hùm bông - Nuôi làm cảnh được không? | structured-record-gap | species: Three-Spot Gourami (trichopodus-trichopterus) | LOW |
| 🌏 Cá Bản Địa Việt Nam | 17 | Sinh Vật Biển Việt Nam | Sứa Jellyfish - Nuôi cảnh hợp pháp | structured-record-gap | species: Three-Spot Gourami (trichopodus-trichopterus) | LOW |
| 🌏 Cá Bản Địa Việt Nam | 18 | Sinh Vật Biển Việt Nam | Bạch tuộc vân xanh - Đẹp nhưng cực độc | structured-record-gap | species: Three-Spot Gourami (trichopodus-trichopterus) | LOW |
| 🌏 Cá Bản Địa Việt Nam | 19 | Sinh Vật Biển Việt Nam | Cá mặt trời (Sunfish) - Kỳ quan đại dương | structured-record-gap | species: Three-Spot Gourami (trichopodus-trichopterus) | LOW |
| 🌡️ Quản Lý Hồ Nâng Cao | 3 | Tối Ưu Hóa Hồ | Redox potential trong hồ cá - Đo và ý nghĩa | missing-editorial | species: Three-Spot Gourami (trichopodus-trichopterus) | MEDIUM |
| 🌡️ Quản Lý Hồ Nâng Cao | 4 | Tối Ưu Hóa Hồ | ORP (Ozone Reduction Potential) cho reef | missing-editorial | species: Three-Spot Gourami (trichopodus-trichopterus) | MEDIUM |
| 🌡️ Quản Lý Hồ Nâng Cao | 5 | Tối Ưu Hóa Hồ | Carbon dosing cho reef - Lựa chọn và liều lượng | missing-editorial | species: Three-Spot Gourami (trichopodus-trichopterus) | MEDIUM |
| 🌡️ Quản Lý Hồ Nâng Cao | 6 | Tối Ưu Hóa Hồ | Zeovit system - Hệ thống cực kỳ low nutrient | missing-editorial | species: Three-Spot Gourami (trichopodus-trichopterus) | MEDIUM |
| 🌡️ Quản Lý Hồ Nâng Cao | 7 | Tối Ưu Hóa Hồ | Algae scrubber - Lọc tảo thay thế skimmer | existing-structured-record | invertebrate: Blue Bolt Shrimp (caridina-cantonensis-blue-bolt) | HIGH |
| 🌡️ Quản Lý Hồ Nâng Cao | 8 | Tối Ưu Hóa Hồ | GFO reactor - Lọc phosphate cho reef | missing-editorial | invertebrate: Blue Bolt Shrimp (caridina-cantonensis-blue-bolt) | MEDIUM |
| 🌡️ Quản Lý Hồ Nâng Cao | 9 | Tối Ưu Hóa Hồ | Biopellet reactor - Carbon source dạng pellet | missing-editorial | invertebrate: Blue Bolt Shrimp (caridina-cantonensis-blue-bolt) | MEDIUM |
| 🌡️ Quản Lý Hồ Nâng Cao | 10 | Tối Ưu Hóa Hồ | UV sterilizer - Diệt khuẩn và ký sinh trong nước | existing-structured-record | equipment: UV Sterilizer (uv-sterilizer) | HIGH |
| 🌡️ Quản Lý Hồ Nâng Cao | 11 | Tối Ưu Hóa Hồ | Ozone for reef - Tiệt trùng nâng cao | missing-editorial | equipment: UV Sterilizer (uv-sterilizer) | MEDIUM |
| 🌡️ Quản Lý Hồ Nâng Cao | 12 | Monitoring & Automation | Neptune Apex - Controller hồ cá thông minh nhất | missing-editorial | equipment: UV Sterilizer (uv-sterilizer) | MEDIUM |
| 🌡️ Quản Lý Hồ Nâng Cao | 13 | Monitoring & Automation | GHL ProfiLux - Hệ thống automation châu Âu | missing-editorial | equipment: UV Sterilizer (uv-sterilizer) | MEDIUM |
| 🌡️ Quản Lý Hồ Nâng Cao | 14 | Monitoring & Automation | Reef Pi - Controller DIY giá rẻ từ Raspberry Pi | missing-editorial | equipment: UV Sterilizer (uv-sterilizer) | MEDIUM |
| 🌡️ Quản Lý Hồ Nâng Cao | 15 | Monitoring & Automation | Hệ thống cảnh báo hồ cá qua Telegram/Zalo | missing-editorial | equipment: UV Sterilizer (uv-sterilizer) | MEDIUM |
| 🌡️ Quản Lý Hồ Nâng Cao | 16 | Monitoring & Automation | Dosing pump tự động - Hệ thống bổ sung chất | existing-structured-record | equipment: Dosing Pump (dosing-pump) | HIGH |
| 🌡️ Quản Lý Hồ Nâng Cao | 17 | Monitoring & Automation | Auto water change - Tự động thay nước | missing-editorial | equipment: Dosing Pump (dosing-pump) | MEDIUM |
| 🌡️ Quản Lý Hồ Nâng Cao | 18 | Monitoring & Automation | Dosing 2-part tự động cho reef | missing-editorial | equipment: Dosing Pump (dosing-pump) | MEDIUM |
| 🌡️ Quản Lý Hồ Nâng Cao | 19 | Monitoring & Automation | Monitor pH online 24/7 | missing-editorial | equipment: Dosing Pump (dosing-pump) | MEDIUM |
| 🌡️ Quản Lý Hồ Nâng Cao | 20 | Rescaping & Cải Tổ | Rescape hồ thủy sinh - Khi nào nên làm lại? | missing-editorial | equipment: Dosing Pump (dosing-pump) | MEDIUM |
| 🌡️ Quản Lý Hồ Nâng Cao | 21 | Rescaping & Cải Tổ | Chuyển cá sang hồ mới - Ít stress nhất | missing-editorial | equipment: Dosing Pump (dosing-pump) | MEDIUM |
| 🌡️ Quản Lý Hồ Nâng Cao | 22 | Rescaping & Cải Tổ | Thêm đá/lũa vào hồ đã có cá - An toàn thế nào? | missing-editorial | equipment: Dosing Pump (dosing-pump) | MEDIUM |
| 🌡️ Quản Lý Hồ Nâng Cao | 23 | Rescaping & Cải Tổ | Trim cây thủy sinh - Kỹ thuật cắt đúng cách | missing-editorial | equipment: Dosing Pump (dosing-pump) | MEDIUM |
| 🌡️ Quản Lý Hồ Nâng Cao | 24 | Rescaping & Cải Tổ | Replant - Trồng lại cây sau khi trim | missing-editorial | equipment: Dosing Pump (dosing-pump) | MEDIUM |
| 🌡️ Quản Lý Hồ Nâng Cao | 25 | Rescaping & Cải Tổ | Hồ mature - Hồ đã lâu năm cần chăm sóc gì? | missing-editorial | equipment: Dosing Pump (dosing-pump) | MEDIUM |
| 🧩 Sinh Vật Đặc Biệt | 3 | Ốc Cảnh | Ốc Nerite - Dọn tảo tốt nhất và không sinh sản trong nước ngọt | structured-record-gap | equipment: Dosing Pump (dosing-pump) | LOW |
| 🧩 Sinh Vật Đặc Biệt | 4 | Ốc Cảnh | Ốc Mystery Snail - Ốc táo khổng lồ đầy màu sắc | existing-structured-record | invertebrate: Mystery Snail (pomacea-bridgesii) | HIGH |
| 🧩 Sinh Vật Đặc Biệt | 5 | Ốc Cảnh | Ốc Rabbit Snail - Ốc thỏ hình trụ dài Sulawesi | existing-structured-record | invertebrate: Rabbit Snail (tylomelania-spp) | HIGH |
| 🧩 Sinh Vật Đặc Biệt | 6 | Ốc Cảnh | Ốc Assassin - Diệt ốc hại bằng ốc có lợi | structured-record-gap | invertebrate: Rabbit Snail (tylomelania-spp) | LOW |
| 🧩 Sinh Vật Đặc Biệt | 7 | Ốc Cảnh | Ốc Ramshorn - Ốc sừng cừu trang trí | structured-record-gap | invertebrate: Rabbit Snail (tylomelania-spp) | LOW |
| 🧩 Sinh Vật Đặc Biệt | 8 | Ốc Cảnh | Ốc Malaysian Trumpet - Đào đất hữu ích | structured-record-gap | invertebrate: Rabbit Snail (tylomelania-spp) | LOW |
| 🧩 Sinh Vật Đặc Biệt | 9 | Ốc Cảnh | Ốc Bladder - Pest snail kiểm soát thế nào? | structured-record-gap | invertebrate: Rabbit Snail (tylomelania-spp) | LOW |
| 🧩 Sinh Vật Đặc Biệt | 10 | Ốc Cảnh | Ốc Turban biển - Dọn tảo reef tuyệt vời | structured-record-gap | invertebrate: Rabbit Snail (tylomelania-spp) | LOW |
| 🧩 Sinh Vật Đặc Biệt | 11 | Ốc Cảnh | Ốc Cone - Cực độc cần tránh trong reef | structured-record-gap | invertebrate: Rabbit Snail (tylomelania-spp) | LOW |
| 🧩 Sinh Vật Đặc Biệt | 12 | Cua Cảnh | Cua Rainbow (Soapdish Crab) - Cua màu sắc cạn | structured-record-gap | invertebrate: Rabbit Snail (tylomelania-spp) | LOW |
| 🧩 Sinh Vật Đặc Biệt | 13 | Cua Cảnh | Cua Fiddler - Cua đàn violin đặc biệt | structured-record-gap | invertebrate: Rabbit Snail (tylomelania-spp) | LOW |
| 🧩 Sinh Vật Đặc Biệt | 14 | Cua Cảnh | Cua Thai Micro - Cua nước ngọt nhỏ bé | structured-record-gap | invertebrate: Rabbit Snail (tylomelania-spp) | LOW |
| 🧩 Sinh Vật Đặc Biệt | 15 | Cua Cảnh | Cua Vampire - Geosesarma kỳ bí đôi mắt đỏ | structured-record-gap | invertebrate: Rabbit Snail (tylomelania-spp) | LOW |
| 🧩 Sinh Vật Đặc Biệt | 16 | Cua Cảnh | Cua Panther - Cua biển reef ăn tảo | structured-record-gap | invertebrate: Rabbit Snail (tylomelania-spp) | LOW |
| 🧩 Sinh Vật Đặc Biệt | 17 | Cua Cảnh | Cua Blue Crayfish - Tôm hùm nước ngọt xanh | existing-structured-record | invertebrate: Blue Crayfish (procambarus-clarkii-blue) | HIGH |
| 🧩 Sinh Vật Đặc Biệt | 18 | Sinh Vật Hiếm Gặp | Cá Dragonet (Mandarin Fish) - Nuôi khó vì ăn pod | existing-structured-record | species: Mandarin Fish (synchiropus-splendidus) | HIGH |
| 🧩 Sinh Vật Đặc Biệt | 19 | Sinh Vật Hiếm Gặp | Cá Weedy Sea Dragon - Rồng biển đặc hữu Úc | structured-record-gap | species: Mandarin Fish (synchiropus-splendidus) | LOW |
| 🧩 Sinh Vật Đặc Biệt | 20 | Sinh Vật Hiếm Gặp | Cá Leafy Sea Dragon - Rồng lá huyền thoại | structured-record-gap | species: Mandarin Fish (synchiropus-splendidus) | LOW |
| 🧩 Sinh Vật Đặc Biệt | 21 | Sinh Vật Hiếm Gặp | Cá Puffer (cá nóc) - Thú vị nhưng phức tạp | structured-record-gap | species: Mandarin Fish (synchiropus-splendidus) | LOW |
| 🧩 Sinh Vật Đặc Biệt | 22 | Sinh Vật Hiếm Gặp | Cá Pea Puffer - Cá nóc nước ngọt siêu nhỏ | existing-structured-record | species: Pea Puffer (carinotetraodon-travancoricus) | HIGH |
| 🧩 Sinh Vật Đặc Biệt | 23 | Sinh Vật Hiếm Gặp | Cá Seahorse - Nuôi ngựa biển có khó? | structured-record-gap | species: Pea Puffer (carinotetraodon-travancoricus) | LOW |
| 🧩 Sinh Vật Đặc Biệt | 24 | Sinh Vật Hiếm Gặp | Cá Pipefish - Họ hàng ngựa biển dài | structured-record-gap | species: Pea Puffer (carinotetraodon-travancoricus) | LOW |
| 🧩 Sinh Vật Đặc Biệt | 25 | Sinh Vật Hiếm Gặp | Jellyfish tank - Hồ sứa đặc biệt | structured-record-gap | species: Pea Puffer (carinotetraodon-travancoricus) | LOW |
| 🧩 Sinh Vật Đặc Biệt | 26 | Sinh Vật Hiếm Gặp | Mực lùn (Pygmy Squid) - Nuôi đặc biệt | structured-record-gap | species: Pea Puffer (carinotetraodon-travancoricus) | LOW |
| 🧩 Sinh Vật Đặc Biệt | 27 | Isopods & Mille pedes | Isopods cảnh - Armadillidium đa màu sắc | structured-record-gap | species: Pea Puffer (carinotetraodon-travancoricus) | LOW |
| 🧩 Sinh Vật Đặc Biệt | 28 | Isopods & Mille pedes | Porcellio scaber - Isopod dễ nuôi nhất | structured-record-gap | species: Pea Puffer (carinotetraodon-travancoricus) | LOW |
| 🧩 Sinh Vật Đặc Biệt | 29 | Isopods & Mille pedes | Cubaris - Isopod cao cấp từ Thái Lan | structured-record-gap | species: Pea Puffer (carinotetraodon-travancoricus) | LOW |
| 🧩 Sinh Vật Đặc Biệt | 30 | Isopods & Mille pedes | Isopod trong vivarium - Vai trò dọn dẹp | structured-record-gap | species: Pea Puffer (carinotetraodon-travancoricus) | LOW |
| 🧩 Sinh Vật Đặc Biệt | 31 | Isopods & Mille pedes | Springtails - Vi sinh vật dọn nấm mốc | structured-record-gap | species: Pea Puffer (carinotetraodon-travancoricus) | LOW |
| 🗺️ Thủy Sinh Thế Giới | 3 | Xu Hướng Thế Giới | IAPLC 2024 - Các hồ đoạt giải năm nay | out-of-scope/article-only | species: Pea Puffer (carinotetraodon-travancoricus) | HIGH |
| 🗺️ Thủy Sinh Thế Giới | 4 | Xu Hướng Thế Giới | AGA Aquascaping Contest - Cuộc thi Mỹ | out-of-scope/article-only | species: Pea Puffer (carinotetraodon-travancoricus) | HIGH |
| 🗺️ Thủy Sinh Thế Giới | 5 | Xu Hướng Thế Giới | Xu hướng aquascape mới nhất - 2024-2025 | out-of-scope/article-only | species: Pea Puffer (carinotetraodon-travancoricus) | HIGH |
| 🗺️ Thủy Sinh Thế Giới | 6 | Xu Hướng Thế Giới | Amano's legacy - Di sản của Takashi Amano | out-of-scope/article-only | species: Pea Puffer (carinotetraodon-travancoricus) | HIGH |
| 🗺️ Thủy Sinh Thế Giới | 7 | Xu Hướng Thế Giới | Oliver Knott - Nhà aquascape người Đức | out-of-scope/article-only | species: Pea Puffer (carinotetraodon-travancoricus) | HIGH |
| 🗺️ Thủy Sinh Thế Giới | 8 | Xu Hướng Thế Giới | Capa aquascape - Châu Á thống trị cuộc thi? | out-of-scope/article-only | species: Pea Puffer (carinotetraodon-travancoricus) | HIGH |
| 🗺️ Thủy Sinh Thế Giới | 9 | Aquascape Châu Á | Phong cách Nhật Bản vs Trung Quốc trong aquascape | out-of-scope/article-only | species: Pea Puffer (carinotetraodon-travancoricus) | HIGH |
| 🗺️ Thủy Sinh Thế Giới | 10 | Aquascape Châu Á | Aquascape Việt Nam - Tiềm năng và thách thức | out-of-scope/article-only | species: Pea Puffer (carinotetraodon-travancoricus) | HIGH |
| 🗺️ Thủy Sinh Thế Giới | 11 | Aquascape Châu Á | Aquascape Indonesia - Cộng đồng lớn Đông Nam Á | out-of-scope/article-only | species: Pea Puffer (carinotetraodon-travancoricus) | HIGH |
| 🗺️ Thủy Sinh Thế Giới | 12 | Aquascape Châu Á | Aquascape Singapore - Hub của cá cảnh châu Á | out-of-scope/article-only | species: Pea Puffer (carinotetraodon-travancoricus) | HIGH |
| 🗺️ Thủy Sinh Thế Giới | 13 | Aquascape Châu Á | Thi đấu aquascape - Kinh nghiệm người Việt | out-of-scope/article-only | species: Pea Puffer (carinotetraodon-travancoricus) | HIGH |
| 🗺️ Thủy Sinh Thế Giới | 14 | Aquascape Nổi Tiếng Thế Giới | "The Nature Aquarium" huyền thoại của Amano | out-of-scope/article-only | species: Pea Puffer (carinotetraodon-travancoricus) | HIGH |
| 🗺️ Thủy Sinh Thế Giới | 15 | Aquascape Nổi Tiếng Thế Giới | Các hồ IAPLC 1st place qua các năm | out-of-scope/article-only | species: Pea Puffer (carinotetraodon-travancoricus) | HIGH |
| 🗺️ Thủy Sinh Thế Giới | 16 | Aquascape Nổi Tiếng Thế Giới | Hồ thủy sinh đắt nhất thế giới | out-of-scope/article-only | species: Pea Puffer (carinotetraodon-travancoricus) | HIGH |
| 🗺️ Thủy Sinh Thế Giới | 17 | Aquascape Nổi Tiếng Thế Giới | Bảo tàng thủy sinh nổi tiếng trên thế giới | out-of-scope/article-only | species: Pea Puffer (carinotetraodon-travancoricus) | HIGH |
| 🗺️ Thủy Sinh Thế Giới | 18 | Aquascape Nổi Tiếng Thế Giới | Georgia Aquarium - Hồ cá lớn nhất thế giới | out-of-scope/article-only | species: Pea Puffer (carinotetraodon-travancoricus) | HIGH |
| 💡 Mẹo & Tricks | 3 | Mẹo Tiết Kiệm Chi Phí | Thiết lập hồ thủy sinh dưới 500k - Thực sự làm được không? | out-of-scope/article-only | species: Pea Puffer (carinotetraodon-travancoricus) | HIGH |
| 💡 Mẹo & Tricks | 4 | Mẹo Tiết Kiệm Chi Phí | Cây thủy sinh propagation miễn phí từ cây có sẵn | out-of-scope/article-only | species: Pea Puffer (carinotetraodon-travancoricus) | HIGH |
| 💡 Mẹo & Tricks | 5 | Mẹo Tiết Kiệm Chi Phí | Thay thế ADA bằng sản phẩm rẻ hơn - Có hiệu quả? | out-of-scope/article-only | species: Pea Puffer (carinotetraodon-travancoricus) | HIGH |
| 💡 Mẹo & Tricks | 6 | Mẹo Tiết Kiệm Chi Phí | Lũa rừng tự thu thập - An toàn và xử lý | out-of-scope/article-only | species: Pea Puffer (carinotetraodon-travancoricus) | HIGH |
| 💡 Mẹo & Tricks | 7 | Mẹo Tiết Kiệm Chi Phí | Đá tự nhiên thay thế đá nhập khẩu | out-of-scope/article-only | species: Pea Puffer (carinotetraodon-travancoricus) | HIGH |
| 💡 Mẹo & Tricks | 8 | Mẹo Tiết Kiệm Chi Phí | Tự pha phân nước thủy sinh - Tiết kiệm 90% | out-of-scope/article-only | species: Pea Puffer (carinotetraodon-travancoricus) | HIGH |
| 💡 Mẹo & Tricks | 9 | Mẹo Tiết Kiệm Chi Phí | Free substrate từ đất sét ao - Walstad method | out-of-scope/article-only | species: Pea Puffer (carinotetraodon-travancoricus) | HIGH |
| 💡 Mẹo & Tricks | 10 | Mẹo Tiết Kiệm Chi Phí | Đèn giá rẻ thay Chihiros - Có thể không? | out-of-scope/article-only | species: Pea Puffer (carinotetraodon-travancoricus) | HIGH |
| 💡 Mẹo & Tricks | 11 | Mẹo Kỹ Thuật | Seeding vi khuẩn nhanh từ filter cũ | out-of-scope/article-only | species: Pea Puffer (carinotetraodon-travancoricus) | HIGH |
| 💡 Mẹo & Tricks | 12 | Mẹo Kỹ Thuật | Dùng lá khô và vỏ sò để buffering nước | out-of-scope/article-only | species: Pea Puffer (carinotetraodon-travancoricus) | HIGH |
| 💡 Mẹo & Tricks | 13 | Mẹo Kỹ Thuật | Mẹo trồng HC Cuba không bị nổi lên | out-of-scope/article-only | species: Pea Puffer (carinotetraodon-travancoricus) | HIGH |
| 💡 Mẹo & Tricks | 14 | Mẹo Kỹ Thuật | Gắn rêu vào lũa bằng chỉ cotton - Mẹo đơn giản | out-of-scope/article-only | species: Pea Puffer (carinotetraodon-travancoricus) | HIGH |
| 💡 Mẹo & Tricks | 15 | Mẹo Kỹ Thuật | Tách tôm con bằng bẫy không gây stress | out-of-scope/article-only | species: Pea Puffer (carinotetraodon-travancoricus) | HIGH |
| 💡 Mẹo & Tricks | 16 | Mẹo Kỹ Thuật | Bẫy ốc hại trong hồ - Mồi và kỹ thuật | out-of-scope/article-only | species: Pea Puffer (carinotetraodon-travancoricus) | HIGH |
| 💡 Mẹo & Tricks | 17 | Mẹo Kỹ Thuật | Dùng hydrogen peroxide diệt tảo điểm | out-of-scope/article-only | species: Pea Puffer (carinotetraodon-travancoricus) | HIGH |
| 💡 Mẹo & Tricks | 18 | Mẹo Kỹ Thuật | Dry start method cho cây tiền cảnh | out-of-scope/article-only | species: Pea Puffer (carinotetraodon-travancoricus) | HIGH |
| 💡 Mẹo & Tricks | 19 | Mẹo Kỹ Thuật | Emersed growth - Trồng cây thủy sinh trên cạn để phát triển nhanh hơn | out-of-scope/article-only | species: Pea Puffer (carinotetraodon-travancoricus) | HIGH |
| 💡 Mẹo & Tricks | 20 | Mẹo Kỹ Thuật | Tách bể cho cá sinh sản không cần bể riêng | out-of-scope/article-only | species: Pea Puffer (carinotetraodon-travancoricus) | HIGH |
| 💡 Mẹo & Tricks | 21 | Mẹo Xử Lý Tình Huống Khẩn | Cúp điện đột xuất - Bảo vệ hồ cá thế nào? | out-of-scope/article-only | species: Pea Puffer (carinotetraodon-travancoricus) | HIGH |
| 💡 Mẹo & Tricks | 22 | Mẹo Xử Lý Tình Huống Khẩn | Cá nhảy ra ngoài - Làm gì ngay lập tức? | out-of-scope/article-only | species: Pea Puffer (carinotetraodon-travancoricus) | HIGH |
| 💡 Mẹo & Tricks | 23 | Mẹo Xử Lý Tình Huống Khẩn | Hồ bị vỡ kính - Phương án xử lý khẩn cấp | out-of-scope/article-only | species: Pea Puffer (carinotetraodon-travancoricus) | HIGH |
| 💡 Mẹo & Tricks | 24 | Mẹo Xử Lý Tình Huống Khẩn | Nước hồ đột ngột chuyển màu đỏ/đen | out-of-scope/article-only | species: Pea Puffer (carinotetraodon-travancoricus) | HIGH |
| 💡 Mẹo & Tricks | 25 | Mẹo Xử Lý Tình Huống Khẩn | Canister filter ngừng hoạt động - Kiểm tra gì đầu tiên? | existing-structured-record | equipment: Canister Filter (canister-filter) | HIGH |
| 💡 Mẹo & Tricks | 26 | Mẹo Xử Lý Tình Huống Khẩn | Ammonia spike đột ngột - Giải quyết trong 24 giờ | out-of-scope/article-only | equipment: Canister Filter (canister-filter) | HIGH |
| 💡 Mẹo & Tricks | 27 | Mẹo Xử Lý Tình Huống Khẩn | Di chuyển nhà - Vận chuyển hồ cá an toàn | out-of-scope/article-only | equipment: Canister Filter (canister-filter) | HIGH |
| 💡 Mẹo & Tricks | 28 | Mẹo Xử Lý Tình Huống Khẩn | Mất điện kéo dài - Bảo vệ san hô và tôm Caridina | out-of-scope/article-only | equipment: Canister Filter (canister-filter) | HIGH |
| 🎵 Trải Nghiệm & Lifestyle | 3 | Aquarium & Cuộc Sống | Liệu pháp thủy sinh - Lợi ích sức khỏe tâm thần | out-of-scope/article-only | equipment: Canister Filter (canister-filter) | HIGH |
| 🎵 Trải Nghiệm & Lifestyle | 4 | Aquarium & Cuộc Sống | Thiền định và hồ cá - Kết nối bình an | out-of-scope/article-only | equipment: Canister Filter (canister-filter) | HIGH |
| 🎵 Trải Nghiệm & Lifestyle | 5 | Aquarium & Cuộc Sống | Hồ cá nơi làm việc - Tăng năng suất? | out-of-scope/article-only | equipment: Canister Filter (canister-filter) | HIGH |
| 🎵 Trải Nghiệm & Lifestyle | 6 | Aquarium & Cuộc Sống | Hồ cá cho trẻ em - Dạy trách nhiệm và khoa học | out-of-scope/article-only | equipment: Canister Filter (canister-filter) | HIGH |
| 🎵 Trải Nghiệm & Lifestyle | 7 | Aquarium & Cuộc Sống | Aquarium trị liệu - Dùng trong bệnh viện | out-of-scope/article-only | equipment: Canister Filter (canister-filter) | HIGH |
| 🎵 Trải Nghiệm & Lifestyle | 8 | Aquarium & Cuộc Sống | Cân bằng giữa đam mê và ngân sách | out-of-scope/article-only | equipment: Canister Filter (canister-filter) | HIGH |
| 🎵 Trải Nghiệm & Lifestyle | 9 | Aquarium & Cuộc Sống | Chia sẻ đam mê cá cảnh với gia đình | out-of-scope/article-only | equipment: Canister Filter (canister-filter) | HIGH |
| 🎵 Trải Nghiệm & Lifestyle | 10 | Aquarium & Cuộc Sống | Câu chuyện người chơi - Từ newbie đến aquascaper pro | out-of-scope/article-only | equipment: Canister Filter (canister-filter) | HIGH |
| 🎵 Trải Nghiệm & Lifestyle | 11 | Hồ Cá Theo Không Gian Sống | Hồ cá cho căn hộ nhỏ - Giải pháp compact | out-of-scope/article-only | equipment: Canister Filter (canister-filter) | HIGH |
| 🎵 Trải Nghiệm & Lifestyle | 12 | Hồ Cá Theo Không Gian Sống | Hồ cá tích hợp nội thất - Built-in aquarium | out-of-scope/article-only | equipment: Canister Filter (canister-filter) | HIGH |
| 🎵 Trải Nghiệm & Lifestyle | 13 | Hồ Cá Theo Không Gian Sống | Wall aquarium - Hồ cá treo tường | out-of-scope/article-only | equipment: Canister Filter (canister-filter) | HIGH |
| 🎵 Trải Nghiệm & Lifestyle | 14 | Hồ Cá Theo Không Gian Sống | Coffee table aquarium - Bàn trà hồ cá | out-of-scope/article-only | equipment: Canister Filter (canister-filter) | HIGH |
| 🎵 Trải Nghiệm & Lifestyle | 15 | Hồ Cá Theo Không Gian Sống | Hồ cá phòng ngủ - Có làm phiền giấc ngủ không? | out-of-scope/article-only | equipment: Canister Filter (canister-filter) | HIGH |
| 🎵 Trải Nghiệm & Lifestyle | 16 | Hồ Cá Theo Không Gian Sống | Hồ cá phòng khách - Focal point của không gian | out-of-scope/article-only | equipment: Canister Filter (canister-filter) | HIGH |
| 🎵 Trải Nghiệm & Lifestyle | 17 | Hồ Cá Theo Không Gian Sống | Hồ cá văn phòng - Quy định và thực tế | out-of-scope/article-only | equipment: Canister Filter (canister-filter) | HIGH |
| 🎵 Trải Nghiệm & Lifestyle | 18 | Hồ Cá Theo Không Gian Sống | Hồ cá tường lớn - Thiết kế nhà hàng khách sạn | out-of-scope/article-only | equipment: Canister Filter (canister-filter) | HIGH |
| 🎵 Trải Nghiệm & Lifestyle | 19 | Mùa Vụ & Thời Tiết | Chăm sóc hồ cá mùa hè - Nắng nóng tại Việt Nam | out-of-scope/article-only | equipment: Canister Filter (canister-filter) | HIGH |
| 🎵 Trải Nghiệm & Lifestyle | 20 | Mùa Vụ & Thời Tiết | Mùa mưa - Thay đổi trong quản lý hồ | out-of-scope/article-only | equipment: Canister Filter (canister-filter) | HIGH |
| 🎵 Trải Nghiệm & Lifestyle | 21 | Mùa Vụ & Thời Tiết | Giữ hồ cá ổn định khi nhiệt độ thay đổi | out-of-scope/article-only | equipment: Canister Filter (canister-filter) | HIGH |
| 🎵 Trải Nghiệm & Lifestyle | 22 | Mùa Vụ & Thời Tiết | Tôm Caridina ở Việt Nam - Thách thức nhiệt đới | out-of-scope/article-only | equipment: Canister Filter (canister-filter) | HIGH |
| 🎵 Trải Nghiệm & Lifestyle | 23 | Mùa Vụ & Thời Tiết | Chiller vs quạt - Giải nhiệt hồ tôm tại miền Nam | out-of-scope/article-only | equipment: Canister Filter (canister-filter) | HIGH |
| 🎵 Trải Nghiệm & Lifestyle | 24 | Mùa Vụ & Thời Tiết | Mùa sinh sản cá - Khi nào cá muốn đẻ? | out-of-scope/article-only | equipment: Canister Filter (canister-filter) | HIGH |
| 🐞 Pest & Problem Solving | 3 | Sinh Vật Phá Hoại | Planaria - Sán dẹp trắng trong hồ tôm | editorial-or-problem-gap | equipment: Canister Filter (canister-filter) | LOW |
| 🐞 Pest & Problem Solving | 4 | Sinh Vật Phá Hoại | Hydra - Polyp nguy hiểm với tôm con | editorial-or-problem-gap | equipment: Canister Filter (canister-filter) | LOW |
| 🐞 Pest & Problem Solving | 5 | Sinh Vật Phá Hoại | Dragonfly larvae - Ấu trùng chuồn chuồn ăn tôm | editorial-or-problem-gap | equipment: Canister Filter (canister-filter) | LOW |
| 🐞 Pest & Problem Solving | 6 | Sinh Vật Phá Hoại | Copepods - Giáp xác nhỏ bạn hay thù? | editorial-or-problem-gap | equipment: Canister Filter (canister-filter) | LOW |
| 🐞 Pest & Problem Solving | 7 | Sinh Vật Phá Hoại | Seed shrimp (Ostracods) - Vô hại hay có hại? | editorial-or-problem-gap | equipment: Canister Filter (canister-filter) | LOW |
| 🐞 Pest & Problem Solving | 8 | Sinh Vật Phá Hoại | Camallanus worms - Ký sinh đuôi đỏ nguy hiểm | editorial-or-problem-gap | equipment: Canister Filter (canister-filter) | LOW |
| 🐞 Pest & Problem Solving | 9 | Sinh Vật Phá Hoại | Flatworms đỏ AEFW trong hồ reef | editorial-or-problem-gap | equipment: Canister Filter (canister-filter) | LOW |
| 🐞 Pest & Problem Solving | 10 | Sinh Vật Phá Hoại | Aiptasia - Hải quỳ dại phá hoại reef | editorial-or-problem-gap | equipment: Canister Filter (canister-filter) | LOW |
| 🐞 Pest & Problem Solving | 11 | Sinh Vật Phá Hoại | Bubble Algae (Valonia) - Kiểm soát trong reef | existing-structured-record | invertebrate: Blue Bolt Shrimp (caridina-cantonensis-blue-bolt) | HIGH |
| 🐞 Pest & Problem Solving | 12 | Sinh Vật Phá Hoại | Turf algae - Tảo cỏ khó diệt nhất | editorial-or-problem-gap | invertebrate: Blue Bolt Shrimp (caridina-cantonensis-blue-bolt) | LOW |
| 🐞 Pest & Problem Solving | 13 | Sinh Vật Phá Hoại | Dinoflagellates - Tảo giáp nguy hiểm trong reef | existing-problem-record | problem: Dinoflagellates (dinoflagellates) | MEDIUM |
| 🐞 Pest & Problem Solving | 14 | Xử Lý Sự Cố Nước | New Tank Syndrome - Hiểu và vượt qua | editorial-or-problem-gap | problem: Dinoflagellates (dinoflagellates) | LOW |
| 🐞 Pest & Problem Solving | 15 | Xử Lý Sự Cố Nước | Mini cycle sau khi vệ sinh lọc | editorial-or-problem-gap | problem: Dinoflagellates (dinoflagellates) | LOW |
| 🐞 Pest & Problem Solving | 16 | Xử Lý Sự Cố Nước | Nitrate cao mãi không xuống - Nguyên nhân sâu xa | editorial-or-problem-gap | problem: Dinoflagellates (dinoflagellates) | LOW |
| 🐞 Pest & Problem Solving | 17 | Xử Lý Sự Cố Nước | pH dao động ngày đêm - Bình thường hay không? | editorial-or-problem-gap | problem: Dinoflagellates (dinoflagellates) | LOW |
| 🐞 Pest & Problem Solving | 18 | Xử Lý Sự Cố Nước | Nước cứng quá - Xử lý GH cao cho tôm Bee | editorial-or-problem-gap | problem: Dinoflagellates (dinoflagellates) | LOW |
| 🐞 Pest & Problem Solving | 19 | Xử Lý Sự Cố Nước | Nước mềm quá - KH thấp nguy hiểm thế nào? | editorial-or-problem-gap | problem: Dinoflagellates (dinoflagellates) | LOW |
| 🐞 Pest & Problem Solving | 20 | Xử Lý Sự Cố Nước | TDS tăng không rõ nguyên nhân | editorial-or-problem-gap | problem: Dinoflagellates (dinoflagellates) | LOW |
| 🐞 Pest & Problem Solving | 21 | Xử Lý Sự Cố Nước | Phosphate cao trong reef - Nguồn gốc và xử lý | editorial-or-problem-gap | problem: Dinoflagellates (dinoflagellates) | LOW |
| 🐞 Pest & Problem Solving | 22 | Xử Lý Sự Cố Nước | Chloramine - Độc hơn Chlorine và cách xử lý | editorial-or-problem-gap | problem: Dinoflagellates (dinoflagellates) | LOW |
| 🐞 Pest & Problem Solving | 23 | Hành Vi Bất Thường | Cá đứng đầu lên thở - Nguyên nhân khẩn cấp | editorial-or-problem-gap | problem: Dinoflagellates (dinoflagellates) | LOW |
| 🐞 Pest & Problem Solving | 24 | Hành Vi Bất Thường | Cá bơi vòng tròn liên tục - Dấu hiệu gì? | editorial-or-problem-gap | problem: Dinoflagellates (dinoflagellates) | LOW |
| 🐞 Pest & Problem Solving | 25 | Hành Vi Bất Thường | Cá ẩn nấp không ra - Bình thường hay bệnh? | editorial-or-problem-gap | problem: Dinoflagellates (dinoflagellates) | LOW |
| 🐞 Pest & Problem Solving | 26 | Hành Vi Bất Thường | Tôm nằm một chỗ không động - Cần làm gì? | editorial-or-problem-gap | problem: Dinoflagellates (dinoflagellates) | LOW |
| 🐞 Pest & Problem Solving | 27 | Hành Vi Bất Thường | San hô co lại không mở - Nguyên nhân và xử lý | editorial-or-problem-gap | problem: Dinoflagellates (dinoflagellates) | LOW |
| 🐞 Pest & Problem Solving | 28 | Hành Vi Bất Thường | Cá bị bắt nạt nghiêm trọng - Giải pháp tức thời | editorial-or-problem-gap | problem: Dinoflagellates (dinoflagellates) | LOW |
| 🐞 Pest & Problem Solving | 29 | Hành Vi Bất Thường | Tôm shed liên tục - Lột xác quá nhiều | editorial-or-problem-gap | problem: Dinoflagellates (dinoflagellates) | LOW |
| 📚 Lịch Sử & Văn Hóa | 3 | Lịch Sử Nghề Cá Cảnh | Lịch sử phong trào cá cảnh thế giới - Từ Victorian đến nay | out-of-scope/article-only | problem: Dinoflagellates (dinoflagellates) | HIGH |
| 📚 Lịch Sử & Văn Hóa | 4 | Lịch Sử Nghề Cá Cảnh | Cá vàng - 1000 năm lịch sử nuôi cảnh | out-of-scope/article-only | problem: Dinoflagellates (dinoflagellates) | HIGH |
| 📚 Lịch Sử & Văn Hóa | 5 | Lịch Sử Nghề Cá Cảnh | Aquarium công cộng đầu tiên trên thế giới | out-of-scope/article-only | problem: Dinoflagellates (dinoflagellates) | HIGH |
| 📚 Lịch Sử & Văn Hóa | 6 | Lịch Sử Nghề Cá Cảnh | Takashi Amano - Người thay đổi aquascape thế giới | out-of-scope/article-only | problem: Dinoflagellates (dinoflagellates) | HIGH |
| 📚 Lịch Sử & Văn Hóa | 7 | Lịch Sử Nghề Cá Cảnh | ADA và cách mạng Nature Aquarium (1980s-2000s) | out-of-scope/article-only | problem: Dinoflagellates (dinoflagellates) | HIGH |
| 📚 Lịch Sử & Văn Hóa | 8 | Lịch Sử Nghề Cá Cảnh | Lịch sử nhập khẩu cá cảnh vào Việt Nam | out-of-scope/article-only | problem: Dinoflagellates (dinoflagellates) | HIGH |
| 📚 Lịch Sử & Văn Hóa | 9 | Lịch Sử Nghề Cá Cảnh | Aquarium hobby - Từ thú vui quý tộc đến đại chúng | existing-structured-record | invertebrate: Blue Bolt Shrimp (caridina-cantonensis-blue-bolt) | HIGH |
| 📚 Lịch Sử & Văn Hóa | 10 | Văn Hóa Cá Cảnh | Cá vàng trong văn hóa Á Đông - Phong thủy và may mắn | out-of-scope/article-only | invertebrate: Blue Bolt Shrimp (caridina-cantonensis-blue-bolt) | HIGH |
| 📚 Lịch Sử & Văn Hóa | 11 | Văn Hóa Cá Cảnh | Cá Betta và văn hóa Thái Lan | out-of-scope/article-only | invertebrate: Blue Bolt Shrimp (caridina-cantonensis-blue-bolt) | HIGH |
| 📚 Lịch Sử & Văn Hóa | 12 | Văn Hóa Cá Cảnh | Koi trong văn hóa Nhật Bản - Biểu tượng thần thánh | existing-structured-record | species: Koi (koi) | HIGH |
| 📚 Lịch Sử & Văn Hóa | 13 | Văn Hóa Cá Cảnh | Goldfish trong hội họa Trung Quốc | out-of-scope/article-only | species: Koi (koi) | HIGH |
| 📚 Lịch Sử & Văn Hóa | 14 | Văn Hóa Cá Cảnh | Cá cảnh trong phim ảnh và văn học | out-of-scope/article-only | species: Koi (koi) | HIGH |
| 📚 Lịch Sử & Văn Hóa | 15 | Văn Hóa Cá Cảnh | Finding Nemo - Tác động đến nghề cá cảnh | out-of-scope/article-only | species: Koi (koi) | HIGH |
| 📚 Lịch Sử & Văn Hóa | 16 | Văn Hóa Cá Cảnh | Aquarium trong thiết kế kiến trúc hiện đại | out-of-scope/article-only | species: Koi (koi) | HIGH |
| 📚 Lịch Sử & Văn Hóa | 17 | Văn Hóa Cá Cảnh | Cá La Hán (Flowerhorn) - Sự bùng nổ đầu 2000s | out-of-scope/article-only | species: Koi (koi) | HIGH |
| 🔄 Chăm Sóc Định Kỳ | 3 | Lịch bảo dưỡng hồ nước ngọt | Lịch hàng ngày: Kiểm tra cá, nhiệt độ, đèn bật/tắt đúng giờ | editorial-or-problem-gap | species: Koi (koi) | LOW |
| 🔄 Chăm Sóc Định Kỳ | 4 | Lịch bảo dưỡng hồ nước ngọt | Lịch hàng tuần: Test nước, thay nước, vệ sinh kính | editorial-or-problem-gap | species: Koi (koi) | LOW |
| 🔄 Chăm Sóc Định Kỳ | 5 | Lịch bảo dưỡng hồ nước ngọt | Lịch hàng tháng: Vệ sinh lọc, trim cây, kiểm tra thiết bị | editorial-or-problem-gap | species: Koi (koi) | LOW |
| 🔄 Chăm Sóc Định Kỳ | 6 | Lịch bảo dưỡng hồ nước ngọt | Lịch hàng quý: Kiểm tra nền, đánh giá tổng thể | editorial-or-problem-gap | species: Koi (koi) | LOW |
| 🔄 Chăm Sóc Định Kỳ | 7 | Lịch bảo dưỡng hồ biển | Daily maintenance hồ reef - Checklist buổi sáng và tối | editorial-or-problem-gap | species: Koi (koi) | LOW |
| 🔄 Chăm Sóc Định Kỳ | 8 | Lịch bảo dưỡng hồ biển | Weekly reef maintenance - Thay nước, kiểm tra skimmer | editorial-or-problem-gap | species: Koi (koi) | LOW |
| 🔄 Chăm Sóc Định Kỳ | 9 | Lịch bảo dưỡng hồ biển | Monthly reef checklist - ICP test, kiểm tra coral growth | editorial-or-problem-gap | species: Koi (koi) | LOW |
| 🔄 Chăm Sóc Định Kỳ | 10 | Lịch bảo dưỡng hồ tôm | Lịch chăm sóc hồ tôm Neocaridina hàng ngày | existing-structured-record | invertebrate: Cherry Shrimp (Red Trade Form) (neocaridina-davidi-cherry) | HIGH |
| 🔄 Chăm Sóc Định Kỳ | 11 | Lịch bảo dưỡng hồ tôm | Lịch chăm sóc hồ tôm Caridina Bee - Đòi hỏi hơn | editorial-or-problem-gap | invertebrate: Cherry Shrimp (Red Trade Form) (neocaridina-davidi-cherry) | LOW |
| 🔄 Chăm Sóc Định Kỳ | 12 | Kỹ thuật thay nước nâng cao | Thay nước hồ tôm - Kỹ thuật không gây shock | editorial-or-problem-gap | invertebrate: Cherry Shrimp (Red Trade Form) (neocaridina-davidi-cherry) | LOW |
| 🔄 Chăm Sóc Định Kỳ | 13 | Kỹ thuật thay nước nâng cao | Thay nước hồ reef - Pha muối mới đúng nhiệt độ | editorial-or-problem-gap | invertebrate: Cherry Shrimp (Red Trade Form) (neocaridina-davidi-cherry) | LOW |
| 🔄 Chăm Sóc Định Kỳ | 14 | Kỹ thuật thay nước nâng cao | Thay nước hồ cá lớn >200L - Thiết bị cần thiết | editorial-or-problem-gap | invertebrate: Cherry Shrimp (Red Trade Form) (neocaridina-davidi-cherry) | LOW |
| 🔄 Chăm Sóc Định Kỳ | 15 | Kỹ thuật thay nước nâng cao | Python water changer - Hệ thống thay nước nhanh | editorial-or-problem-gap | invertebrate: Cherry Shrimp (Red Trade Form) (neocaridina-davidi-cherry) | LOW |
| 🔄 Chăm Sóc Định Kỳ | 16 | Kỹ thuật thay nước nâng cao | Dùng máy bơm thay nước - Tiết kiệm công sức | editorial-or-problem-gap | invertebrate: Cherry Shrimp (Red Trade Form) (neocaridina-davidi-cherry) | LOW |
| 🔄 Chăm Sóc Định Kỳ | 17 | Dụng cụ bảo dưỡng hồ | Kéo cắt cây thủy sinh - Chọn loại nào? | editorial-or-problem-gap | invertebrate: Cherry Shrimp (Red Trade Form) (neocaridina-davidi-cherry) | LOW |
| 🔄 Chăm Sóc Định Kỳ | 18 | Dụng cụ bảo dưỡng hồ | Nhíp trồng cây thủy sinh - Các loại và công dụng | editorial-or-problem-gap | invertebrate: Cherry Shrimp (Red Trade Form) (neocaridina-davidi-cherry) | LOW |
| 🔄 Chăm Sóc Định Kỳ | 19 | Dụng cụ bảo dưỡng hồ | Vợt bắt cá - Kích thước và chất liệu phù hợp | editorial-or-problem-gap | invertebrate: Cherry Shrimp (Red Trade Form) (neocaridina-davidi-cherry) | LOW |
| 🔄 Chăm Sóc Định Kỳ | 20 | Dụng cụ bảo dưỡng hồ | Nam châm vệ sinh kính - Loại nào mạnh nhất? | editorial-or-problem-gap | invertebrate: Cherry Shrimp (Red Trade Form) (neocaridina-davidi-cherry) | LOW |
| 🔄 Chăm Sóc Định Kỳ | 21 | Dụng cụ bảo dưỡng hồ | Xifon hút cặn - So sánh các loại trên thị trường | editorial-or-problem-gap | invertebrate: Cherry Shrimp (Red Trade Form) (neocaridina-davidi-cherry) | LOW |
| 🔄 Chăm Sóc Định Kỳ | 22 | Dụng cụ bảo dưỡng hồ | Cọ vệ sinh đầu lọc - Tự làm hay mua? | editorial-or-problem-gap | invertebrate: Cherry Shrimp (Red Trade Form) (neocaridina-davidi-cherry) | LOW |
| 🔄 Chăm Sóc Định Kỳ | 23 | Vệ sinh sâu hồ cá | Deep clean hồ không cần tháo toàn bộ nước | editorial-or-problem-gap | invertebrate: Cherry Shrimp (Red Trade Form) (neocaridina-davidi-cherry) | LOW |
| 🔄 Chăm Sóc Định Kỳ | 24 | Vệ sinh sâu hồ cá | Vệ sinh kính bị tảo cứng (calcium deposit) | editorial-or-problem-gap | invertebrate: Cherry Shrimp (Red Trade Form) (neocaridina-davidi-cherry) | LOW |
| 🔄 Chăm Sóc Định Kỳ | 25 | Vệ sinh sâu hồ cá | Tháo rửa canister filter đúng cách - Không mất vi khuẩn | existing-structured-record | equipment: Canister Filter (canister-filter) | HIGH |
| 🔄 Chăm Sóc Định Kỳ | 26 | Vệ sinh sâu hồ cá | Vệ sinh đầu đèn - Đèn mờ do muối bám | editorial-or-problem-gap | equipment: Canister Filter (canister-filter) | LOW |
| 🔄 Chăm Sóc Định Kỳ | 27 | Vệ sinh sâu hồ cá | Vệ sinh wavemaker cho hồ reef | editorial-or-problem-gap | equipment: Canister Filter (canister-filter) | LOW |
| 🔄 Chăm Sóc Định Kỳ | 28 | Vệ sinh sâu hồ cá | Xử lý kính hồ bị trầy xước | editorial-or-problem-gap | equipment: Canister Filter (canister-filter) | LOW |
| 🔄 Chăm Sóc Định Kỳ | 29 | Chuẩn bị hồ mới | Leak test hồ kính mới trước khi setup | editorial-or-problem-gap | equipment: Canister Filter (canister-filter) | LOW |
| 🔄 Chăm Sóc Định Kỳ | 30 | Chuẩn bị hồ mới | Rửa gravel và substrate trước khi dùng | editorial-or-problem-gap | equipment: Canister Filter (canister-filter) | LOW |
| 🔄 Chăm Sóc Định Kỳ | 31 | Chuẩn bị hồ mới | Soaking lũa mới - Loại bỏ tannin nhanh | editorial-or-problem-gap | equipment: Canister Filter (canister-filter) | LOW |
| 🔄 Chăm Sóc Định Kỳ | 32 | Chuẩn bị hồ mới | Xử lý đá mới - Acid test và vệ sinh | editorial-or-problem-gap | equipment: Canister Filter (canister-filter) | LOW |
| 🔄 Chăm Sóc Định Kỳ | 33 | Chuẩn bị hồ mới | Chọn vị trí đặt hồ - Tránh ánh nắng trực tiếp | editorial-or-problem-gap | equipment: Canister Filter (canister-filter) | LOW |
| 🔄 Chăm Sóc Định Kỳ | 34 | Bảo dưỡng theo mùa | Chuẩn bị hồ cá vượt qua mùa hè nóng | editorial-or-problem-gap | equipment: Canister Filter (canister-filter) | LOW |
| 🔄 Chăm Sóc Định Kỳ | 35 | Bảo dưỡng theo mùa | Bảo dưỡng hồ khi đi du lịch dài ngày | editorial-or-problem-gap | equipment: Canister Filter (canister-filter) | LOW |
| 🔄 Chăm Sóc Định Kỳ | 36 | Bảo dưỡng theo mùa | Hệ thống tự động cho khi chủ nhân vắng mặt | editorial-or-problem-gap | equipment: Canister Filter (canister-filter) | LOW |
| 🔄 Chăm Sóc Định Kỳ | 37 | Bảo dưỡng theo mùa | Sau khi trở về từ kỳ nghỉ - Kiểm tra hồ | editorial-or-problem-gap | equipment: Canister Filter (canister-filter) | LOW |
| 🔄 Chăm Sóc Định Kỳ | 38 | Ghi chép & Theo Dõi | Nhật ký hồ cá - Tại sao nên ghi chép? | editorial-or-problem-gap | equipment: Canister Filter (canister-filter) | LOW |
| 🔄 Chăm Sóc Định Kỳ | 39 | Ghi chép & Theo Dõi | App quản lý hồ cá - Ứng dụng hữu ích | editorial-or-problem-gap | equipment: Canister Filter (canister-filter) | LOW |
| 🔄 Chăm Sóc Định Kỳ | 40 | Ghi chép & Theo Dõi | Theo dõi tăng trưởng tôm - Đo thế nào? | editorial-or-problem-gap | equipment: Canister Filter (canister-filter) | LOW |
| 🔄 Chăm Sóc Định Kỳ | 41 | Ghi chép & Theo Dõi | Log nước hồ - Spreadsheet template | editorial-or-problem-gap | equipment: Canister Filter (canister-filter) | LOW |
| 🔄 Chăm Sóc Định Kỳ | 42 | Ghi chép & Theo Dõi | Chụp ảnh tiến trình hồ theo thời gian | editorial-or-problem-gap | equipment: Canister Filter (canister-filter) | LOW |
| 🔄 Chăm Sóc Định Kỳ | 43 | Nâng Cấp Thiết Bị | Khi nào nên upgrade lọc hồ? | editorial-or-problem-gap | equipment: Canister Filter (canister-filter) | LOW |
| 🔄 Chăm Sóc Định Kỳ | 44 | Nâng Cấp Thiết Bị | Chuyển từ HOB sang Canister - Hướng dẫn | editorial-or-problem-gap | equipment: Canister Filter (canister-filter) | LOW |
| 🔄 Chăm Sóc Định Kỳ | 45 | Nâng Cấp Thiết Bị | Thêm CO2 vào hồ đã có cây - Xử lý transition | editorial-or-problem-gap | equipment: Canister Filter (canister-filter) | LOW |
| 🔄 Chăm Sóc Định Kỳ | 46 | Nâng Cấp Thiết Bị | Thêm chiller vào hồ tôm đã setup - Lắp đúng cách | editorial-or-problem-gap | equipment: Canister Filter (canister-filter) | LOW |
| 🔄 Chăm Sóc Định Kỳ | 47 | Nâng Cấp Thiết Bị | Nâng cấp từ đèn T8 lên LED cho hồ thủy sinh | editorial-or-problem-gap | equipment: Canister Filter (canister-filter) | LOW |
| 🔄 Chăm Sóc Định Kỳ | 48 | Tiến Trình Hồ Aquascape | Tuần 1-4: Giai đoạn mới setup - Những gì xảy ra | editorial-or-problem-gap | equipment: Canister Filter (canister-filter) | LOW |
| 🔄 Chăm Sóc Định Kỳ | 49 | Tiến Trình Hồ Aquascape | Tháng 2-3: Cây bắt đầu bùng nổ - Quản lý tăng trưởng | editorial-or-problem-gap | equipment: Canister Filter (canister-filter) | LOW |
| 🔄 Chăm Sóc Định Kỳ | 50 | Tiến Trình Hồ Aquascape | Tháng 4-6: Hồ mature và ổn định | editorial-or-problem-gap | equipment: Canister Filter (canister-filter) | LOW |
| 🔄 Chăm Sóc Định Kỳ | 51 | Tiến Trình Hồ Aquascape | Sau 1 năm - Quyết định giữ hay rescape | editorial-or-problem-gap | equipment: Canister Filter (canister-filter) | LOW |
| 🔄 Chăm Sóc Định Kỳ | 52 | Tiến Trình Hồ Aquascape | Rescaping hồ cũ - Giữ lại gì và bỏ gì? | editorial-or-problem-gap | equipment: Canister Filter (canister-filter) | LOW |
| 📖 Hướng Dẫn Loài Cụ Thể | 3 | Cá Betta - Hướng dẫn đầy đủ | Betta splendens - Lịch sử, sinh học, nuôi dưỡng | existing-structured-record | species: Siamese Fighting Fish (betta-splendens) | HIGH |
| 📖 Hướng Dẫn Loài Cụ Thể | 4 | Cá Betta - Hướng dẫn đầy đủ | Betta mahachaiensis - Loài betta nước lợ | structured-record-gap | species: Siamese Fighting Fish (betta-splendens) | LOW |
| 📖 Hướng Dẫn Loài Cụ Thể | 5 | Cá Betta - Hướng dẫn đầy đủ | Betta albimarginata - Betta ấp miệng nhỏ bé | structured-record-gap | species: Siamese Fighting Fish (betta-splendens) | LOW |
| 📖 Hướng Dẫn Loài Cụ Thể | 6 | Cá Betta - Hướng dẫn đầy đủ | Betta channoides - Betta ấp miệng đẹp từ Kalimantan | structured-record-gap | species: Siamese Fighting Fish (betta-splendens) | LOW |
| 📖 Hướng Dẫn Loài Cụ Thể | 7 | Cá Betta - Hướng dẫn đầy đủ | Betta pugnax - Betta ấp miệng Penang | structured-record-gap | species: Siamese Fighting Fish (betta-splendens) | LOW |
| 📖 Hướng Dẫn Loài Cụ Thể | 8 | Cá Betta - Hướng dẫn đầy đủ | Betta persephone - Loài bị đe dọa từ Malaysia | structured-record-gap | species: Siamese Fighting Fish (betta-splendens) | LOW |
| 📖 Hướng Dẫn Loài Cụ Thể | 9 | Cá Tetra - Các loài ít được biết | Hyphessobrycon herbertaxelrodi - Black Neon Tetra | existing-structured-record | species: Black Neon Tetra (hyphessobrycon-herbertaxelrodi) | HIGH |
| 📖 Hướng Dẫn Loài Cụ Thể | 10 | Cá Tetra - Các loài ít được biết | Moenkhausia pittieri - Diamond Tetra lấp lánh | structured-record-gap | species: Black Neon Tetra (hyphessobrycon-herbertaxelrodi) | LOW |
| 📖 Hướng Dẫn Loài Cụ Thể | 11 | Cá Tetra - Các loài ít được biết | Paracheirodon simulans - Green Neon Tetra | existing-structured-record | species: Green Neon Tetra (paracheirodon-simulans) | HIGH |
| 📖 Hướng Dẫn Loài Cụ Thể | 12 | Cá Tetra - Các loài ít được biết | Inpaichthys kerri - Royal Blue Tetra | structured-record-gap | species: Green Neon Tetra (paracheirodon-simulans) | LOW |
| 📖 Hướng Dẫn Loài Cụ Thể | 13 | Cá Tetra - Các loài ít được biết | Hemigrammus bleheri - Firehead Tetra | existing-structured-record | species: Firehead Tetra (hemigrammus-bleheri) | HIGH |
| 📖 Hướng Dẫn Loài Cụ Thể | 14 | Cá Tetra - Các loài ít được biết | Petitella georgiae - False Rummy Nose | structured-record-gap | species: Firehead Tetra (hemigrammus-bleheri) | LOW |
| 📖 Hướng Dẫn Loài Cụ Thể | 15 | Cá Cichlid nhỏ | Mikrogeophagus altispinosus - Bolivian Ram | existing-structured-record | species: Bolivian Ram (mikrogeophagus-altispinosus) | HIGH |
| 📖 Hướng Dẫn Loài Cụ Thể | 16 | Cá Cichlid nhỏ | Apistogramma cacatuoides - Cockatoo Dwarf Cichlid | existing-structured-record | species: Cockatoo Dwarf Cichlid (apistogramma-cacatuoides) | HIGH |
| 📖 Hướng Dẫn Loài Cụ Thể | 17 | Cá Cichlid nhỏ | Apistogramma agassizii - Agassiz Dwarf Cichlid | existing-structured-record | species: Agassiz Dwarf Cichlid (apistogramma-agassizii) | HIGH |
| 📖 Hướng Dẫn Loài Cụ Thể | 18 | Cá Cichlid nhỏ | Apistogramma trifasciata - Three Stripe Dwarf Cichlid | existing-structured-record | species: Three Stripe Dwarf Cichlid (apistogramma-trifasciata) | HIGH |
| 📖 Hướng Dẫn Loài Cụ Thể | 19 | Cá Cichlid nhỏ | Nanochromis parilus - Congo Dwarf Cichlid | existing-structured-record | species: Congo Dwarf Cichlid (nanochromis-parilus) | HIGH |
| 📖 Hướng Dẫn Loài Cụ Thể | 20 | Cá Cichlid nhỏ | Pelvicachromis pulcher - Kribensis Cichlid | existing-structured-record | species: Kribensis (pelvicachromis-pulcher) | HIGH |
| 📖 Hướng Dẫn Loài Cụ Thể | 21 | Cá Cichlid nhỏ | Laetacara curviceps - Smiling Cichlid | existing-structured-record | species: Smiling Cichlid (laetacara-curviceps) | HIGH |
| 📖 Hướng Dẫn Loài Cụ Thể | 22 | Cá Pleco hiếm | Hypancistrus zebra (L046) - Zebra Pleco | existing-structured-record | species: Zebra Pleco (hypancistrus-zebra) | HIGH |
| 📖 Hướng Dẫn Loài Cụ Thể | 23 | Cá Pleco hiếm | Hypancistrus inspector (L201) - Network Pleco | structured-record-gap | species: Zebra Pleco (hypancistrus-zebra) | LOW |
| 📖 Hướng Dẫn Loài Cụ Thể | 24 | Cá Pleco hiếm | Panaque nigrolineatus (L027) - Royal Pleco | existing-structured-record | species: Royal Pleco (panaque-nigrolineatus) | HIGH |
| 📖 Hướng Dẫn Loài Cụ Thể | 25 | Cá Pleco hiếm | Leporacanthicus galaxias (L029) - Galaxy Pleco | structured-record-gap | species: Royal Pleco (panaque-nigrolineatus) | LOW |
| 📖 Hướng Dẫn Loài Cụ Thể | 26 | Cá Pleco hiếm | Peckoltia compta (L134) - Leopard Frog Pleco | existing-structured-record | species: Leopard Frog Pleco (peckoltia-compta) | HIGH |
| 📖 Hướng Dẫn Loài Cụ Thể | 27 | Cá Labyrinth hiếm | Betta livida - Betta xanh lá cực hiếm | structured-record-gap | species: Leopard Frog Pleco (peckoltia-compta) | LOW |
| 📖 Hướng Dẫn Loài Cụ Thể | 28 | Cá Labyrinth hiếm | Parosphromenus linkei - Licorice Gourami nhỏ bé | existing-structured-record | species: Licorice Gourami (parosphromenus-linkei) | HIGH |
| 📖 Hướng Dẫn Loài Cụ Thể | 29 | Cá Labyrinth hiếm | Pseudosphromenus dayi - Spiketail Gourami | existing-structured-record | species: Spiketail Gourami (pseudosphromenus-dayi) | HIGH |
| 📖 Hướng Dẫn Loài Cụ Thể | 30 | Cá Labyrinth hiếm | Malpulutta kretseri - Sri Lanka Gourami | existing-structured-record | species: Sri Lanka Gourami (malpulutta-kretseri) | HIGH |
| 📖 Hướng Dẫn Loài Cụ Thể | 31 | Cá Rasbora & Danio | Danio margaritatus - Celestial Pearl Danio (Galaxy Rasbora) | existing-structured-record | species: Celestial Pearl Danio (danio-margaritatus) | HIGH |
| 📖 Hướng Dẫn Loài Cụ Thể | 32 | Cá Rasbora & Danio | Microdevario kubotai - Neon Green Rasbora | existing-structured-record | species: Kubotai Rasbora (microdevario-kubotai) | HIGH |
| 📖 Hướng Dẫn Loài Cụ Thể | 33 | Cá Rasbora & Danio | Boraras maculatus - Pygmy Rasbora | existing-structured-record | species: Pygmy Rasbora (boraras-maculatus) | HIGH |
| 📖 Hướng Dẫn Loài Cụ Thể | 34 | Cá Rasbora & Danio | Trigonostigma heteromorpha - Harlequin Rasbora | existing-structured-record | species: Harlequin Rasbora (trigonostigma-heteromorpha) | HIGH |
| 📖 Hướng Dẫn Loài Cụ Thể | 35 | Cá Rasbora & Danio | Sundadanio axelrodi - Neon Blue Rasbora | existing-structured-record | species: Neon Blue Rasbora (sundadanio-axelrodi) | HIGH |
| 📖 Hướng Dẫn Loài Cụ Thể | 36 | Cá Rasbora & Danio | Brevibora dorsiocellata - Eyespot Rasbora | structured-record-gap | species: Neon Blue Rasbora (sundadanio-axelrodi) | LOW |
| 📖 Hướng Dẫn Loài Cụ Thể | 37 | Cá Nano đặc biệt | Paedocypris progenetica - Cá nhỏ nhất thế giới | structured-record-gap | species: Neon Blue Rasbora (sundadanio-axelrodi) | LOW |
| 📖 Hướng Dẫn Loài Cụ Thể | 38 | Cá Nano đặc biệt | Microdevario nana - Nano Rasbora thu nhỏ nhất | structured-record-gap | species: Neon Blue Rasbora (sundadanio-axelrodi) | LOW |
| 📖 Hướng Dẫn Loài Cụ Thể | 39 | Cá Nano đặc biệt | Dario dario - Scarlet Badis đỏ tuyệt đẹp | existing-structured-record | species: Scarlet Badis (dario-dario) | HIGH |
| 📖 Hướng Dẫn Loài Cụ Thể | 40 | Cá Nano đặc biệt | Neolebias cf. axelrodi - Nano Characin châu Phi | structured-record-gap | species: Scarlet Badis (dario-dario) | LOW |
| 📖 Hướng Dẫn Loài Cụ Thể | 41 | Cá Nano đặc biệt | Oryzias woworae - Daisy's Ricefish neon xanh | structured-record-gap | species: Scarlet Badis (dario-dario) | LOW |
| 📖 Hướng Dẫn Loài Cụ Thể | 42 | Cá Nano đặc biệt | Chili Rasbora (Boraras brigittae) - Đỏ như ớt | existing-structured-record | species: Chili Rasbora (boraras-brigittae) | HIGH |
| 📖 Hướng Dẫn Loài Cụ Thể | 43 | Cá Đặc Biệt Khác | Polypterus - Cá thời tiền sử vây lông | structured-record-gap | species: Chili Rasbora (boraras-brigittae) | LOW |
| 📖 Hướng Dẫn Loài Cụ Thể | 44 | Cá Đặc Biệt Khác | Arowana (Cá rồng) - Phong thủy và giá trị | existing-structured-record | species: Asian Arowana (scleropages-formosus) | HIGH |
| 📖 Hướng Dẫn Loài Cụ Thể | 45 | Cá Đặc Biệt Khác | Stingray nước ngọt - Nuôi được không? | structured-record-gap | species: Asian Arowana (scleropages-formosus) | LOW |
| 📖 Hướng Dẫn Loài Cụ Thể | 46 | Cá Đặc Biệt Khác | Lungfish (cá phổi) - Hóa thạch sống | structured-record-gap | species: Asian Arowana (scleropages-formosus) | LOW |
| 📖 Hướng Dẫn Loài Cụ Thể | 47 | Cá Đặc Biệt Khác | Rope Fish (cá dây thừng) - Cá eel lạ mắt | structured-record-gap | species: Asian Arowana (scleropages-formosus) | LOW |
| 📖 Hướng Dẫn Loài Cụ Thể | 48 | Cá Đặc Biệt Khác | Elephantnose Fish - Cá mũi voi thông minh | existing-structured-record | species: Elephantnose Fish (gnathonemus-petersii) | HIGH |
| 📖 Hướng Dẫn Loài Cụ Thể | 49 | Tôm hiếm & cao cấp | Tôm Crystal Red SSS - Kỹ thuật đạt grade đỉnh | structured-record-gap | species: Elephantnose Fish (gnathonemus-petersii) | LOW |
| 📖 Hướng Dẫn Loài Cụ Thể | 50 | Tôm hiếm & cao cấp | Tôm Pinto Shrimp - Dòng lai giữa Bee và TB | structured-record-gap | species: Elephantnose Fish (gnathonemus-petersii) | LOW |
| 📖 Hướng Dẫn Loài Cụ Thể | 51 | Tôm hiếm & cao cấp | Tôm Mischling - F1 của CRS và CBS | existing-structured-record | invertebrate: Crystal Red Shrimp (caridina-cantonensis) | HIGH |
| 📖 Hướng Dẫn Loài Cụ Thể | 52 | Tôm hiếm & cao cấp | Tôm Fancy Tiger - Lai tạo đặc biệt | structured-record-gap | invertebrate: Crystal Red Shrimp (caridina-cantonensis) | LOW |
| 📖 Hướng Dẫn Loài Cụ Thể | 53 | Tôm hiếm & cao cấp | Tôm Blue Diamond - Neocaridina màu xanh đậm | existing-structured-record | invertebrate: Cherry Shrimp (Red Trade Form) (neocaridina-davidi-cherry) | HIGH |
| 📖 Hướng Dẫn Loài Cụ Thể | 54 | Tôm hiếm & cao cấp | Tôm Rili Blue - Pattern độc đáo | structured-record-gap | invertebrate: Cherry Shrimp (Red Trade Form) (neocaridina-davidi-cherry) | LOW |
| 📖 Hướng Dẫn Loài Cụ Thể | 55 | Tôm hiếm & cao cấp | Tôm Golden Back Yellow - Đốt vàng lưng | structured-record-gap | invertebrate: Cherry Shrimp (Red Trade Form) (neocaridina-davidi-cherry) | LOW |
| 📖 Hướng Dẫn Loài Cụ Thể | 56 | Tôm hiếm & cao cấp | Tôm Wine Red - Đỏ sậm premium | structured-record-gap | invertebrate: Cherry Shrimp (Red Trade Form) (neocaridina-davidi-cherry) | LOW |
| 📖 Hướng Dẫn Loài Cụ Thể | 57 | Cá Goby nước ngọt | Stiphodon elegans - Stiphodon xanh đẹp nhất | structured-record-gap | invertebrate: Cherry Shrimp (Red Trade Form) (neocaridina-davidi-cherry) | LOW |
| 📖 Hướng Dẫn Loài Cụ Thể | 58 | Cá Goby nước ngọt | Rhinogobius wui - Goby Trung Quốc màu sắc | structured-record-gap | invertebrate: Cherry Shrimp (Red Trade Form) (neocaridina-davidi-cherry) | LOW |
| 📖 Hướng Dẫn Loài Cụ Thể | 59 | Cá Goby nước ngọt | Gobioides broussonnetii - Dragon Goby lạ mắt | structured-record-gap | invertebrate: Cherry Shrimp (Red Trade Form) (neocaridina-davidi-cherry) | LOW |
| 📖 Hướng Dẫn Loài Cụ Thể | 60 | Cá Goby nước ngọt | Brachygobius doriae - Bumblebee Goby | existing-structured-record | species: Bumblebee Goby (brachygobius-doriae) | HIGH |
| 📖 Hướng Dẫn Loài Cụ Thể | 61 | Cá Eel & Rắn Nước | Mastacembelus erythrotaenia - Fire Eel | structured-record-gap | species: Bumblebee Goby (brachygobius-doriae) | LOW |
| 📖 Hướng Dẫn Loài Cụ Thể | 62 | Cá Eel & Rắn Nước | Macrognathus siamensis - Peacock Spiny Eel | structured-record-gap | species: Bumblebee Goby (brachygobius-doriae) | LOW |
| 📖 Hướng Dẫn Loài Cụ Thể | 63 | Cá Eel & Rắn Nước | Moringua edwardsi - Freshwater Moray Eel | structured-record-gap | species: Bumblebee Goby (brachygobius-doriae) | LOW |
| 📖 Hướng Dẫn Loài Cụ Thể | 64 | Cá Killfish nâng cao | Aphyosemion australe - Lyretail Killifish vàng cam | existing-structured-record | species: Lyretail Killifish (aphyosemion-australe) | HIGH |
| 📖 Hướng Dẫn Loài Cụ Thể | 65 | Cá Killfish nâng cao | Fundulopanchax sjoestedti - Blue Gularis Killifish | structured-record-gap | species: Lyretail Killifish (aphyosemion-australe) | LOW |
| 📖 Hướng Dẫn Loài Cụ Thể | 66 | Cá Killfish nâng cao | Pseudepiplatys annulatus - Clown Killifish đốm sọc | existing-structured-record | species: Clown Killifish (pseudepiplatys-annulatus) | HIGH |
| 📖 Hướng Dẫn Loài Cụ Thể | 67 | Cá Killfish nâng cao | Nothobranchius rachovii - Mozambique Killifish đẹp nhất | structured-record-gap | species: Clown Killifish (pseudepiplatys-annulatus) | LOW |
| 📖 Hướng Dẫn Loài Cụ Thể | 68 | Cá Hồng (Geophagus) | Geophagus altifrons - Eartheater lớn Nam Mỹ | existing-structured-record | species: Eartheater Cichlid (geophagus-altifrons) | HIGH |
| 📖 Hướng Dẫn Loài Cụ Thể | 69 | Cá Hồng (Geophagus) | Satanoperca jurupari - Eartheater vân da báo | structured-record-gap | species: Eartheater Cichlid (geophagus-altifrons) | LOW |
| 📖 Hướng Dẫn Loài Cụ Thể | 70 | Cá Hồng (Geophagus) | Biotodoma cupido - Cupid Cichlid mang tai | existing-structured-record | species: Cupido Cichlid (biotodoma-cupido) | HIGH |
| 📖 Hướng Dẫn Loài Cụ Thể | 71 | Tôm Nước Ngọt Khác | Tôm Cardinal (Caridina dennerli) - Đỏ trắng Sulawesi | existing-structured-record | invertebrate: Sulawesi Cardinal Shrimp (caridina-dennerli) | HIGH |
| 📖 Hướng Dẫn Loài Cụ Thể | 72 | Tôm Nước Ngọt Khác | Tôm Hinge-beak (Rhynchocinetes uritai) - Biển | structured-record-gap | invertebrate: Sulawesi Cardinal Shrimp (caridina-dennerli) | LOW |
| 📖 Hướng Dẫn Loài Cụ Thể | 73 | Tôm Nước Ngọt Khác | Tôm Opae ula (Hawaiian Red Shrimp) - Đặc biệt | structured-record-gap | invertebrate: Sulawesi Cardinal Shrimp (caridina-dennerli) | LOW |
| 📖 Hướng Dẫn Loài Cụ Thể | 74 | Tôm Nước Ngọt Khác | Tôm Caridina spinata - Hoa cúc Sulawesi | existing-structured-record | invertebrate: Blue Tiger Shrimp (caridina-blue-tiger) | HIGH |
| 📖 Hướng Dẫn Loài Cụ Thể | 75 | Tôm Nước Ngọt Khác | Tôm Clea helena - Assassin snail thật ra là ốc | existing-structured-record | invertebrate: Assassin Snail (anentome-helena) | HIGH |
| 📖 Hướng Dẫn Loài Cụ Thể | 76 | Loài Đặc Biệt Hồ Biển | Cá Dragonet Scooter (Synchiropus ocellatus) | structured-record-gap | invertebrate: Assassin Snail (anentome-helena) | LOW |
| 📖 Hướng Dẫn Loài Cụ Thể | 77 | Loài Đặc Biệt Hồ Biển | Cá Stargazer - Cá nhìn lên trời bất thường | structured-record-gap | invertebrate: Assassin Snail (anentome-helena) | LOW |
| 📖 Hướng Dẫn Loài Cụ Thể | 78 | Loài Đặc Biệt Hồ Biển | Cá Jawfish - Xây hang cát nuôi con | structured-record-gap | invertebrate: Assassin Snail (anentome-helena) | LOW |
| 📖 Hướng Dẫn Loài Cụ Thể | 79 | Loài Đặc Biệt Hồ Biển | Tôm Harlequin (Hymenocera picta) - Ăn sao biển | existing-structured-record | invertebrate: Harlequin Shrimp (hymenocera-picta) | HIGH |

</details>

---

**No workbook changes were made.** The workbook is a planning source, not a factual aquarium source; no topic was published or turned into a database record in this phase.
