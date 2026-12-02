# AQUAMIND — SEO SEARCH INTENT & INDEXING AUDIT
## PHASE 01 — READ-ONLY INVESTIGATION

**Phase ID:** SEO_SEARCH_INTENT_INDEXING_AUDIT_PHASE_01  
**Status:** READY FOR EXECUTION  
**Mode:** READ-ONLY / NO CODE OR CONTENT CHANGES  
**Reference date:** 2026-11-15  
**Website:** https://www.aquamind.life/

---

## 0. Mục tiêu

Thực hiện audit có bằng chứng cho hai vấn đề được phát hiện trong dữ liệu Google Search Console (GSC):

1. Một số truy vấn tìm kiếm có vẻ không liên quan đến nội dung aquarium, tập trung đáng chú ý ở trang `Different Types of Aquarium Filters: Pros and Cons`.
2. Số lượng URL chưa được lập chỉ mục cao, đặc biệt nhóm `Discovered – currently not indexed`.

Đây là **phase điều tra**, không phải phase sửa lỗi. OpenCode chỉ được đọc source code, cấu hình, dữ liệu CMS có sẵn trong repository và tài liệu hiện hành; không được chỉnh sửa website, nội dung Sanity, schema, SEO metadata, sitemap, robots, redirect hay cấu hình triển khai.

Mục tiêu cuối cùng là tạo một báo cáo chẩn đoán để quyết định chính xác việc nào cần sửa, việc nào bình thường và việc nào cần thêm dữ liệu từ GSC/Sanity.

## 1. Nguyên tắc bắt buộc

### 1.1 Strict sequential execution

Thực hiện lần lượt:

`SPEC-00 PASS → SPEC-01 PASS → SPEC-02 PASS → ... → SPEC-14 PASS`

- Không bỏ qua SPEC.
- Không bắt đầu SPEC tiếp theo nếu SPEC hiện tại chưa PASS.
- Nếu một SPEC FAIL hoặc không đủ bằng chứng: dừng ngay, ghi rõ blocker, bằng chứng và câu hỏi cần người dùng quyết định.
- `PARTIAL` không được xem là PASS để đi tiếp, trừ khi SPEC ghi rõ trường hợp đó được phép.
- Không tự suy diễn nguyên nhân từ một dấu hiệu đơn lẻ.

### 1.2 Read-only guardrails

**TUYỆT ĐỐI KHÔNG:**
- Sửa, tạo, xóa hoặc format lại source code.
- Sửa title, description, heading, body, slug, canonical hoặc nội dung bài viết.
- Tạo/sửa/xóa document trong Sanity.
- Thay đổi schema, GROQ, sitemap, robots.txt, redirects, middleware, headers hoặc route.
- Chạy lệnh deploy, publish, migrate, import, export ghi đè hoặc revalidate có side effect.
- Gửi URL inspection/indexing request lên Google.
- Xóa URL khỏi Google hoặc yêu cầu removal.
- Cài/gỡ/nâng cấp package.
- Commit, push hoặc tạo branch.
- Thay đổi dữ liệu production.

Có thể chạy các lệnh đọc như `git status`, `git diff`, `git log`, `rg`, `grep`, đọc file, test/lint/typecheck/build nếu các lệnh đó không ghi đè hoặc thay đổi tracked files. Trước và sau mỗi lệnh kiểm chứng, xác nhận `git status` không có thay đổi do audit tạo ra.

Nếu cần truy cập Sanity/GSC production mà không có quyền hoặc credential phù hợp, ghi `NOT AVAILABLE`; không tìm cách vượt quyền và không đoán dữ liệu.

### 1.3 Evidence standard

Mọi kết luận phải có:
- File path và line number hoặc URL/route cụ thể.
- Lệnh đọc hoặc phương pháp kiểm tra.
- Kết quả quan sát.
- Phân loại: `CONFIRMED`, `LIKELY`, `NOT CONFIRMED`, `NOT AVAILABLE`.
- Mức độ ảnh hưởng: `P0`, `P1`, `P2`, `INFO`.

Không dùng từ “Google penalty”, “hack”, “spam injection”, “toxic backlinks” hoặc khẳng định nguyên nhân tương tự nếu chưa có bằng chứng trực tiếp.

---

## 2. Nguồn dữ liệu đầu vào

Hai file do người dùng cung cấp:

1. `aquamind.life-Performance-on-Search-2026-11-15.xlsx`
   - Sheets: `Sơ đồ`, `Cụm từ tìm kiếm`, `Trang`, `Quốc gia`, `Thiết bị`, `Hình thức xuất hiện trong kết q`, `Bộ lọc`.
   - GSC filter: Web search, khoảng thời gian 3 tháng.
   - Export có 1.000 dòng truy vấn dữ liệu (ngoài header) và 200 dòng trang dữ liệu (ngoài header); đây không phải toàn bộ dữ liệu GSC.

2. `aquamind.life-Coverage-2026-11-15.xlsx`
   - Sheets: `Sơ đồ`, `Vấn đề nghiêm trọng`, `Vấn đề không nghiêm trọng`, `Siêu dữ liệu`.

### 2.1 Baseline đã xác minh từ hai workbook

#### Performance

| Metric | Export value |
|---|---:|
| Total clicks | 31 |
| Total impressions | 9,352 (GSC chart may display rounded 9.35K) |
| Average CTR | 0.3% |
| Average position | 18.5 |

Lưu ý: GSC có thể hiển thị số tổng đã làm tròn; không ép tổng từng dòng trong export phải khớp hoàn toàn chart.

Trang:
`https://www.aquamind.life/posts/different-types-of-aquarium-filters-pros-and-cons`

| Metric | Value |
|---|---:|
| Clicks | 1 |
| Impressions | 4,757 |
| CTR | 0.02% |
| Average position | 7.61 |

Trong export Queries:
- Có 398 truy vấn chứa token `vs` (không phân biệt hoa thường, theo cách lọc trong workbook).
- Các truy vấn đó có tổng 4,480 impressions và 0 clicks.
- Một số truy vấn ví dụ:
  - `aquarium filter vs kayak`
  - `aquarium filter vs portable ac`
  - `aquarium filter vs changing table`
  - `aquarium filter vs guitar pedal`
  - `standing desk vs aquarium filter`
  - `bookshelf vs aquarium filter`
  - `aquarium filter vs pet carrier`
- Một số giá trị Position ở Excel bị định dạng thành ngày tháng. Phải đọc raw cell value / number format hoặc đối chiếu CSV gốc nếu có; không được tự sửa dữ liệu nguồn hay dùng giá trị ngày như position.

Các số trên chỉ mô tả export đã cung cấp. Không khẳng định tất cả 398 truy vấn đều thuộc riêng trang Aquarium Filters nếu chưa xác minh bằng dimension/page-query filter trong GSC.

#### Indexing / Coverage

Workbook liệt kê:

| GSC reason | Pages |
|---|---:|
| Discovered – currently not indexed | 375 |
| Page with redirect | 138 |
| Crawled – currently not indexed | 18 |
| Excluded by `noindex` | 5 |
| Soft 404 | 2 |
| Duplicate, Google chose different canonical | 0 |

Tổng các nhóm trên: 538 URL chưa index tại snapshot báo cáo. Đây là snapshot GSC, không phải số liệu realtime.

Không được mặc định:
- mọi redirect đều là lỗi;
- mọi noindex đều là lỗi;
- mọi discovered URL đều cần index;
- mọi crawled-not-indexed URL đều là thin content;
- tất cả URL trong các nhóm đều là canonical URL cần index.

### 2.2 Current repository context

Trước khi audit, đọc:
- `CLAUDE.md`, `AGENTS.md` hoặc file hướng dẫn root hiện có (nếu có).
- `AQUA_BLOG_CURRENT_STATE.md` và các current-state/checkpoint docs mới nhất.
- SEO / technical architecture docs.
- Route definitions và Sanity query/SEO code liên quan.

Không dùng trạng thái cũ nếu repository hiện tại có tài liệu mới hơn. Nếu có khác biệt, báo cáo cả hai và chỉ ra nguồn nào mới hơn.

---

## 3. SPEC-00 — Baseline & Read-only safety

### Tasks
1. Xác nhận đúng repository và branch.
2. Đọc hướng dẫn dự án.
3. Ghi `git status --short`, branch, HEAD commit.
4. Xác định các tài liệu Current State/checkpoint mới nhất.
5. Ghi lại working tree trước audit.
6. Không chỉnh sửa file.

### PASS criteria
- Xác định đúng repo, branch, commit.
- Đọc được hướng dẫn liên quan.
- Có baseline working tree.
- Không có thay đổi do audit tạo ra.

### FAIL criteria
- Không xác định được repository hoặc working tree.
- Có thay đổi ngoài ý muốn.
- Hướng dẫn dự án yêu cầu hành động xung đột với read-only guardrails.

**Output:** baseline section trong báo cáo cuối.

---

## 4. SPEC-01 — Verify GSC export & data integrity

### Tasks
1. Xác nhận hai workbook đúng file và ngày export.
2. Kiểm tra sheet names, row counts, column names, date range/filter metadata.
3. Kiểm tra định dạng số của Position, CTR, clicks và impressions.
4. Xác định chính xác các dòng Position bị Excel parse thành datetime.
5. Tính lại:
   - số query rows;
   - số page rows;
   - query chứa token `vs`;
   - tổng clicks/impressions của nhóm `vs`;
   - top query/page theo impressions.
6. Không suy rộng dữ liệu từ top 1,000 queries / top 200 pages thành toàn bộ website.
7. Nếu file gốc có lỗi định dạng không thể phục hồi, đánh dấu field là unreliable.

### PASS criteria
- Báo cáo rõ phạm vi, giới hạn và lỗi định dạng của export.
- Không có dữ liệu bị âm thầm chỉnh sửa.
- Có thể tái lập các phép tính.

---

## 5. SPEC-02 — Query anomaly investigation

### Tasks
1. Phân tích nhóm query chứa `vs`, tách:
   - aquarium-related comparisons;
   - clearly unrelated comparisons;
   - ambiguous queries.
2. Phân tích nhóm query có chứa `aquarium filter`.
3. Tìm các truy vấn về aquarium filter có intent thực sự liên quan:
   - filter types;
   - aquarium filter comparison;
   - canister / sponge / hang-on-back / internal filters;
   - filter sizing / flow rate / media;
   - freshwater / saltwater context.
4. Tìm query có dấu hiệu brand, product hoặc entity không thuộc nội dung trang.
5. Xác định query anomaly có thực sự gắn với trang Aquarium Filters hay không. Workbook Performance export hiện tại không cung cấp bảng query-page kết hợp; nếu không có GSC access thì ghi rõ cần export bổ sung.
6. Không giả định token `vs` là spam. Các truy vấn so sánh có thể hợp lệ tùy ngữ cảnh.
7. Kiểm tra xem bất thường có xuất hiện ở nhiều page khác hay chỉ một page.

### PASS criteria
- Có taxonomy cho query groups và ví dụ cụ thể.
- Phân biệt được dữ kiện trực tiếp với giả thuyết.
- Có danh sách dữ liệu bổ sung cần lấy nếu không thể xác định page-query mapping.

---

## 6. SPEC-03 — Aquarium Filters page source audit

Target route:
`/posts/different-types-of-aquarium-filters-pros-and-cons`

### Tasks
Đọc source implementation và nội dung thực tế có sẵn trong repo/Sanity dataset nếu được cung cấp:
1. Title, slug, H1, excerpt, Meta Title, Meta Description.
2. H2/H3 structure và nội dung bài.
3. Canonical, robots, Open Graph, Twitter metadata.
4. JSON-LD / structured data.
5. Internal links trỏ vào và đi ra từ bài.
6. Related Posts.
7. Anchor text trên site trỏ đến bài.
8. Breadcrumb và category/tag.
9. Search component / GROQ query có thể khiến trang xuất hiện cho query ngoài intent hay không.
10. Có nội dung template, placeholder, hidden text, repeated blocks, accidental text hoặc unrelated terminology không.
11. Kiểm tra SSR/rendered HTML nếu có thể chạy local an toàn.

### PASS criteria
- Có snapshot đầy đủ metadata và outline.
- Có bằng chứng cho mọi phát hiện.
- Không chỉnh sửa content hoặc Sanity.

### FAIL / BLOCKED
Nếu nội dung thật chỉ nằm trong Sanity production và không có read access:
- ghi `NOT AVAILABLE`;
- liệt kê chính xác dữ liệu cần người dùng cung cấp;
- không tự viết lại hoặc giả định body.

---

## 7. SPEC-04 — Sitewide SEO metadata & rendering audit

### Tasks
Audit read-only:
1. `generateMetadata` / metadata helpers.
2. Title template, description fallback, canonical URL construction.
3. Robots directives và `noindex` rules.
4. JSON-LD generation.
5. Sitemap generation và route inclusion/exclusion.
6. Search/filter/pagination URL handling.
7. Query params, duplicate URLs, trailing slash, case normalization.
8. Entity/database routes và article routes.
9. Client-side vs server-side rendering của nội dung quan trọng.
10. Error/not-found route behavior.
11. Kiểm tra xem có route hoặc metadata pattern nào làm nhiều URL gần giống nhau hay không.

### PASS criteria
- Có inventory các rule liên quan.
- Ghi rõ lỗi xác nhận được và risk chưa xác nhận.
- Không sửa bất kỳ rule nào.

---

## 8. SPEC-05 — Indexability & canonical audit

### Tasks
1. Lập danh sách route types có thể crawl:
   - articles;
   - database hubs;
   - species/plants/corals/equipment/invertebrates;
   - problems;
   - tools/finder/diagnostic;
   - search, filters, pagination;
   - static pages.
2. Với từng route type, kiểm tra:
   - status code;
   - canonical;
   - robots meta / X-Robots-Tag nếu local/prod headers có thể đọc;
   - sitemap inclusion;
   - internal discoverability;
   - content availability.
3. Kiểm tra route có slug rỗng/undefined, duplicate slug, redirect chain hoặc canonical mismatch nếu source cho phép.
4. Không crawl production với tần suất cao. Ưu tiên source/local build và số lượng URL giới hạn.
5. Không gọi URL Inspection API nếu chưa được người dùng cho phép.

### PASS criteria
- Có ma trận route type × indexability signals.
- Các URL không có đủ bằng chứng được đánh dấu `NOT AVAILABLE`.

---

## 9. SPEC-06 — Coverage: Discovered, Crawled, Redirect, Noindex, Soft 404

### Tasks
Dùng GSC workbook làm inventory đầu vào; không tự gán URL cụ thể nếu workbook không có danh sách URL.

#### A. Discovered – currently not indexed (375)
- Xác định các route types có khả năng tạo URL được phát hiện.
- Kiểm tra sitemap và internal links.
- Kiểm tra URL parameter/filter proliferation.
- Kiểm tra route có nội dung trùng hoặc gần trùng theo source.
- Không kết luận nguyên nhân Google chưa crawl nếu không có URL-level evidence.

#### B. Crawled – currently not indexed (18)
- Nếu có URL list, kiểm tra từng URL.
- So sánh rendered content, canonical, robots, status và uniqueness.
- Nếu không có URL list, nêu rõ chưa thể chẩn đoán URL-level.

#### C. Page with redirect (138)
- Xác định redirect có chủ đích hay không.
- Kiểm tra redirect target, chain, loop, internal links còn trỏ vào source URL.
- Không coi redirect hợp lệ là lỗi cần sửa.

#### D. Excluded by noindex (5)
- Xác định intended noindex routes.
- Đối chiếu sitemap/internal links.
- Chỉ đánh dấu lỗi khi URL cần index nhưng bị noindex.

#### E. Soft 404 (2)
- Nếu có URL list, xác minh status, rendered page và nội dung.
- Phân biệt trang thực sự không tồn tại với trang nội dung mỏng/empty.
- Không tự thay status code hoặc route.

### PASS criteria
- Có bảng phân loại: expected / investigate / confirmed issue / insufficient evidence.
- Không yêu cầu index tất cả URL.

---

## 10. SPEC-07 — Sitemap, robots & crawl discovery

### Tasks
1. Đọc `robots.txt` implementation và production behavior nếu kiểm tra được.
2. Đọc sitemap index và child sitemap generation.
3. Xác định sitemap chỉ chứa canonical, indexable, intended URLs hay không.
4. Kiểm tra `lastmod` logic, duplicate URLs, stale URLs, redirected URLs.
5. Đối chiếu route inventory với sitemap logic.
6. Xem internal link paths đến các database entities và bài viết.
7. Không submit sitemap, không ping Google, không deploy.

### PASS criteria
- Có kết luận về cấu trúc sitemap/robots.
- Phân biệt source-code behavior và production observation.

---

## 11. SPEC-08 — Internal linking & orphan discovery

### Tasks
1. Kiểm tra các đường dẫn từ homepage/hub/category đến article/database/tools.
2. Kiểm tra article Aquarium Filters và nhóm bài ưu tiên có internal links phù hợp.
3. Xác định route types có nguy cơ orphan hoặc chỉ được tạo từ query/filter.
4. Kiểm tra anchor text có mô tả đúng đích đến hay không.
5. Đánh giá khả năng người dùng và crawler đi đến các URL quan trọng.
6. Không thêm hoặc thay đổi internal links.

### PASS criteria
- Có sơ đồ/ma trận đường dẫn discovery.
- Phân biệt orphan xác nhận với orphan nghi ngờ do thiếu crawl data.

---

## 12. SPEC-09 — Performance opportunity audit

### Tasks
Từ GSC export:
1. Xác định page có impressions cao và CTR thấp.
2. Xác định page ở vị trí 8–20 có tiềm năng cải thiện.
3. Tách branded và non-branded queries nếu có thể.
4. Tách country/device nếu đủ dữ liệu.
5. Không so sánh CTR giữa các trang mà bỏ qua position, query intent, country/device.
6. Chỉ lập danh sách cơ hội; chưa sửa title/description/content.

Tối thiểu xem xét:
- Aquarium Filters page.
- Water Change page.
- BBA page.
- pH/GH/KH/TDS/Ammonia page.
- Lighting tool.
- Các trang có tín hiệu CTR tốt để xem xét mở rộng cluster.

### PASS criteria
- Có priority matrix dựa trên impressions, position, CTR và intent.
- Mọi đề xuất có lý do và giới hạn dữ liệu.

---

## 13. SPEC-10 — Technical regression checks (read-only)

### Tasks
Chạy các kiểm tra hiện có nếu an toàn và không làm thay đổi tracked files:
- TypeScript check.
- ESLint.
- Relevant tests cho SEO metadata, sitemap, routes.
- Build chỉ khi không tạo hoặc ghi đè tracked/generated files ngoài phạm vi đã biết.

Trước và sau mỗi lệnh:
- `git status --short`
- kiểm tra generated files và cleanup chỉ các file do chính lệnh audit tạo ra nếu được xác định chắc chắn; nếu không chắc, dừng và báo.

Không sửa lỗi phát hiện trong phase này.

### PASS criteria
- Kết quả command đầy đủ.
- Không có thay đổi trong working tree do audit.

---

## 14. SPEC-11 — Root-cause matrix & confidence

Tạo bảng tổng hợp bắt buộc:

| Finding | Evidence | Confidence | Impact | Root cause status | Next evidence/action |
|---|---|---|---|---|---|
| Aquarium Filters query mismatch | | | | Confirmed/Likely/Unknown | |
| Query `vs` anomaly | | | | Confirmed/Likely/Unknown | |
| Discovered not indexed | | | | Confirmed/Likely/Unknown | |
| Crawled not indexed | | | | Confirmed/Likely/Unknown | |
| Redirect group | | | | Expected/Issue/Unknown | |
| Noindex group | | | | Expected/Issue/Unknown | |
| Soft 404 | | | | Confirmed/Unknown | |
| Sitemap/discovery issue | | | | Confirmed/Likely/Unknown | |
| Internal linking/orphan risk | | | | Confirmed/Likely/Unknown | |

Không ép buộc phải tìm ra một root cause. `Unknown / insufficient evidence` là kết quả hợp lệ.

---

## 15. SPEC-12 — Remediation plan (proposal only)

Đưa ra remediation plan nhưng **không thực hiện**.

Mỗi đề xuất phải có:
- ID.
- Priority P0/P1/P2.
- Vấn đề và bằng chứng.
- URL/route affected.
- Hành động dự kiến.
- Rủi ro và side effects.
- Cách kiểm thử.
- Rollback plan.
- Cần người dùng phê duyệt hay không.

Tách thành:
1. Content/editorial changes.
2. Technical SEO changes.
3. Sanity data/content changes.
4. GSC follow-up/export required.
5. Monitoring/measurement.

Không đưa ra đề xuất disavow backlinks, mass noindex, mass redirect, mass delete hoặc mass index request nếu không có bằng chứng trực tiếp.

---

## 16. SPEC-13 — Final verification & no-change proof

### Tasks
1. Xác nhận working tree cuối cùng giống baseline.
2. Xác nhận không có file source/content/config bị thay đổi.
3. Xác nhận không có Sanity write, deployment hoặc GSC action.
4. Tổng hợp SPEC PASS/FAIL/BLOCKED.
5. Liệt kê mọi giới hạn dữ liệu và việc cần user access.

### PASS criteria
- Có bằng chứng no-change.
- Tất cả kết luận có confidence và evidence.
- Không có remediation nào đã được thực thi.

---

## 17. SPEC-14 — Checkpoint & Current State

Chỉ sau khi SPEC-00 đến SPEC-13 PASS:
1. Tạo:
   - `report/SEO_SEARCH_INTENT_INDEXING_AUDIT_PHASE_01_CHECKPOINT.md`
   - `report/SEO_SEARCH_INTENT_INDEXING_AUDIT_PHASE_01_REPORT.md`
2. Cập nhật `AQUA_BLOG_CURRENT_STATE.md` bằng một mục mới, chỉ ghi:
   - Audit completed, read-only.
   - Ngày audit.
   - SPEC status.
   - Findings quan trọng.
   - Blockers / data gaps.
   - Link/path tới report.
   - Remediation chưa được thực hiện.
3. Không thay đổi trạng thái freeze của Database V1.
4. Không tạo content phase hoặc thay đổi content production workflow.
5. Không commit/push.

### Final status
Chỉ được ghi `PASS — READ-ONLY AUDIT COMPLETE` nếu toàn bộ SPEC đạt PASS và không có side effect.

Nếu bất kỳ SPEC nào BLOCKED:
- Dừng tại SPEC đó.
- Ghi `BLOCKED`.
- Không giả định audit hoàn tất.

---

## 18. Expected deliverables

### A. Audit report
`report/SEO_SEARCH_INTENT_INDEXING_AUDIT_PHASE_01_REPORT.md`

Bắt buộc có:
1. Executive summary.
2. Scope/methodology.
3. GSC data quality and limitations.
4. Query anomaly findings.
5. Aquarium Filters page audit.
6. Sitewide metadata/indexability audit.
7. Coverage classification.
8. Sitemap/robots/discovery.
9. Internal links/orphan risks.
10. Performance opportunities.
11. Root-cause matrix with confidence.
12. Remediation proposal only.
13. Data/access gaps.
14. No-change proof.

### B. Checkpoint
`report/SEO_SEARCH_INTENT_INDEXING_AUDIT_PHASE_01_CHECKPOINT.md`

Bắt buộc có:
- SPEC-by-SPEC PASS/FAIL/BLOCKED.
- Commands executed.
- Files inspected.
- Evidence paths/line numbers.
- Test/build results, if run.
- Baseline and final git status.
- Explicit statement: no code/content/Sanity/production changes.

### C. Current State
Update `AQUA_BLOG_CURRENT_STATE.md` with a concise audit entry.

---

## 19. Handoff to user

Khi hoàn tất, chỉ báo cáo:
1. Audit PASS hay BLOCKED.
2. 3–5 phát hiện quan trọng nhất, kèm evidence.
3. Có xác định được nguyên nhân query anomaly không.
4. 375 Discovered URL có thể phân loại đến mức nào.
5. Top remediation đề xuất.
6. Những gì cần user cung cấp hoặc phê duyệt tiếp theo.

**Không tự triển khai remediation trong phase này. Chờ người dùng xem báo cáo và phê duyệt phase sửa lỗi riêng.**
