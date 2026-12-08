# Workbook Import Audit — AquaMind Content Production Pipeline (Phase 0)

**Reference fixture:** `docs/content-pipeline/reference/aquarium_content_plan.xlsx`  
**Root copy:** `aquarium_content_plan.xlsx` (different file; see §5)  
**Parser used for audit:** Python 3 + `openpyxl` (read-only, `data_only=True`)  
**No workbook was modified.**

---

## 1. Verified reference workbook counts

| Metric | Result | Acceptance target |
|---|---:|---:|
| Worksheets | **30** | 30 |
| Index sheet | **1** (`📊 Mục Lục`) | 1 |
| Topic-group sheets | **29** | 29 |
| Topic rows | **1,004** | 1,004 |
| `Bài đơn` rows | **889** | 889 |
| `Series` rows | **115** | 115 |
| Index total row (`TỔNG CỘNG`) | **1,004** | 1,004 |
| Rows with an extra trailing `X`/`x` marker | **16** | 16 |
| Sheets containing those markers | **2** | — |
| Exact duplicate topic titles | **0** | report only |
| Distinct `Nhóm / Series` values | **141** | preserved, not treated as 29 groups |

**Important:** “29 topic groups” means **29 topic worksheets**, not 29 distinct `Nhóm / Series` cell values. The workbook has 141 distinct series/group labels across those sheets.

**Important:** do not compute the topic total by summing every numeric cell in the index sheet. The index contains both 29 group counts and a `TỔNG CỘNG` row; summing all numeric cells double-counts the total (the audit script observed 1,826 when naive). Read the explicit total row or compare the 29 per-sheet counts.

---

## 2. Per-sheet row counts (reference workbook)

| Worksheet | Topic rows |
|---|---:|
| 🦐 Tôm Cảnh | 71 |
| 🐠 Cá Nước Ngọt | 85 |
| 🌊 Cá & Sinh Vật Biển | 47 |
| 🪸 San Hô & Reef | 46 |
| 🌿 Thủy Sinh | 56 |
| 🎨 Phong Cách Nghệ Thuật | 38 |
| 🔧 DIY Tự Làm | 41 |
| 💊 Bệnh & Điều Trị | 35 |
| ⚙️ Kỹ Thuật & Thiết Bị | 38 |
| 🌱 Terrarium & Paludarium | 25 |
| 🛒 Mua Bán & Cộng Đồng | 23 |
| 🎓 Hướng Dẫn Người Mới | 28 |
| ⭐ Review Thiết Bị | 24 |
| 🔬 Khoa Học & Nghiên Cứu | 20 |
| 📱 Social Media Content | 28 |
| 🐢 Bò Sát & Lưỡng Cư Bán Thủy | 24 |
| 🎣 Câu Cá & Hồ Ngoài Trời | 26 |
| 🧪 Hóa Chất & Sản Phẩm | 30 |
| 📸 Nhiếp Ảnh & Video | 17 |
| 🌏 Cá Bản Địa Việt Nam | 17 |
| 🌡️ Quản Lý Hồ Nâng Cao | 23 |
| 🧩 Sinh Vật Đặc Biệt | 29 |
| 🗺️ Thủy Sinh Thế Giới | 16 |
| 💡 Mẹo & Tricks | 26 |
| 🎵 Trải Nghiệm & Lifestyle | 22 |
| 🐞 Pest & Problem Solving | 27 |
| 📚 Lịch Sử & Văn Hóa | 15 |
| 🔄 Chăm Sóc Định Kỳ | 50 |
| 📖 Hướng Dẫn Loài Cụ Thể | 77 |
| **Total** | **1,004** |

---

## 3. Header structure

All 29 topic sheets use the same first four headers:

- `STT`
- `Nhóm / Series`
- `Chủ Đề Bài Viết`
- `Loại`

Two sheets have an extra **unnamed fifth column**:

- `⚙️ Kỹ Thuật & Thiết Bị`
- `🎓 Hướng Dẫn Người Mới`

Sixteen rows in those two sheets contain `X`/`x`/`q`-style values in that unnamed column. The workbook does **not** define the marker’s meaning. It must be preserved as opaque source metadata until the owner maps it.

---

## 4. The 16 flagged rows (reference workbook)

| Sheet | Row | Title | Marker |
|---|---:|---|---|
| ⚙️ Kỹ Thuật & Thiết Bị | 3 | Chu trình Nitrogen - Nền tảng mọi hồ cá | `x` |
| ⚙️ Kỹ Thuật & Thiết Bị | 4 | Các loại lọc hồ cá - So sánh ưu nhược điểm | `X` |
| ⚙️ Kỹ Thuật & Thiết Bị | 35 | Lịch thay nước hợp lý cho từng loại hồ | `X` |
| ⚙️ Kỹ Thuật & Thiết Bị | 36 | Cách thay nước đúng cách - Không làm stress cá | `X` |
| 🎓 Hướng Dẫn Người Mới | 3 | Chơi cá cảnh - Bắt đầu từ đâu? Hướng dẫn toàn diện | `X` |
| 🎓 Hướng Dẫn Người Mới | 4 | Ngân sách cho hồ cá đầu tiên - Bao nhiêu là đủ? | `X` |
| 🎓 Hướng Dẫn Người Mới | 5 | Hồ nano 20-30L - Lựa chọn hoàn hảo cho người mới | `X` |
| 🎓 Hướng Dẫn Người Mới | 6 | 5 sai lầm thường gặp nhất của người mới chơi cá | `X` |
| 🎓 Hướng Dẫn Người Mới | 7 | Checklist thiết bị cần có cho hồ cá đầu tiên | `X` |
| 🎓 Hướng Dẫn Người Mới | 9 | Cá dễ nuôi nhất cho người mới bắt đầu | `X` |
| 🎓 Hướng Dẫn Người Mới | 11 | pH, GH, KH, TDS, Ammonia - Giải thích đơn giản | `X` |
| 🎓 Hướng Dẫn Người Mới | 12 | Chu trình Nitrogen - Phiên bản dễ hiểu nhất | `X` |
| 🎓 Hướng Dẫn Người Mới | 13 | Tại sao cá chết sau khi mua về? - Nguyên nhân phổ biến | `x` |
| 🎓 Hướng Dẫn Người Mới | 17 | Thức ăn cá cảnh - Các loại và cách dùng | `X` |
| 🎓 Hướng Dẫn Người Mới | 19 | 30 ngày đầu với hồ cá - Nhật ký người mới | `X` |
| 🎓 Hướng Dẫn Người Mới | 20 | Hồ 40cm cho người mới - Từng bước thiết lập | `X` |

**Do not set `workflow_status` to published/completed based on this marker.** Store it under `unmapped_source_fields` and show it in the import preview until the owner defines it.

---

## 5. Root workbook differs from the reference

| File | SHA-256 | Topic rows | `X`/`x` markers |
|---|---|---:|---:|
| `docs/content-pipeline/reference/aquarium_content_plan.xlsx` | `12e897b63132ad581a14c005253845c60f5c90207237118b5ba98fcb1cac00a5` | 1,004 | **16** |
| `aquarium_content_plan.xlsx` (root) | `92818ea253358d3e5ab3a388f5d09b4c654efe8e5135d9fe2be64f687a840694` | 1,004 | **1** (`q` in `🎓 Hướng Dẫn Người Mới` row 3) |

Both files have the same 30 worksheets, 1,004 topic rows, 889 `Bài đơn`, and 115 `Series`. The root copy appears to be a later/edited copy with the trailing marker column mostly cleared.

**Decision:** use the **reference workbook** as the immutable acceptance fixture. The importer must accept any valid `.xlsx` and preserve the source file hash; it must not assume the 16-marker pattern for every file.

---

## 6. Importer requirements derived from the audit

1. Parse all worksheets, not just the active one.
2. Detect the index sheet by name/content (`Mục Lục`) and exclude it from topic rows.
3. Map headers by name; do not rely only on fixed indexes.
4. Treat rows with a non-empty `Chủ Đề Bài Viết` as topic rows and preserve the 1-based worksheet row number.
5. Preserve every unrecognized column/value under `unmapped_source_fields` with original column letter/header.
6. Store `source_sheet_name`, `source_row_number`, `source_stt`, `topic_group`, `series_name`, `title_original`, `article_type`, and `normalized_title`.
7. Validate extracted count against the index total row; display a discrepancy rather than silently correcting it.
8. Report exact duplicate normalized titles; do not auto-merge.
9. Re-import is duplicate-safe by file hash + sheet + row, not by title alone.
10. Show the 16 flagged rows in the preview; ask for marker mapping before any status assignment.
11. Do not set `published`/`completed` from an unmapped marker.
12. Keep the original workbook file and its hash for traceability.
13. Handle merged cells, empty rows, unexpected headers, malformed files, and extra trailing columns.

---

## 7. Acceptance fixture expectations for Phase 2

The Phase 2 parser test must assert:

```text
sheetCount = 30
topicSheetCount = 29
topicRows = 1004
articleTypes["Bài đơn"] = 889
articleTypes["Series"] = 115
flaggedRows = 16
indexTotal = 1004
```

If the importer is run against the root copy, it must still return 1,004/889/115 but only the markers actually present in that file; it must not force 16.
