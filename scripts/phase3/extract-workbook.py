#!/usr/bin/env python
"""Extract the content-plan workbook into deterministic JSON for Phase 3 audits.

Read-only: opens the workbook, writes only the requested local JSON file.
Requires openpyxl (already available in the project environment).
"""
import hashlib
import json
import os
import sys

import openpyxl


def cell_text(value):
    if value is None:
        return ""
    return str(value).strip()


def main():
    if len(sys.argv) != 3:
        print("usage: extract-workbook.py <workbook.xlsx> <output.json>", file=sys.stderr)
        return 2

    workbook_path, output_path = sys.argv[1], sys.argv[2]
    with open(workbook_path, "rb") as handle:
        digest = hashlib.sha256(handle.read()).hexdigest()

    wb = openpyxl.load_workbook(workbook_path, read_only=True, data_only=True)
    index_entries = []
    total_declared = None
    sheets = []
    topic_number = 0

    for sheet_index, ws in enumerate(wb.worksheets):
        rows = list(ws.iter_rows(values_only=True))
        if ws.title.startswith("\U0001f4ca"):
            for row in rows[2:]:
                label = cell_text(row[0])
                if not label:
                    continue
                if "T\u1ed4NG" in label.upper():
                    total_declared = int(row[1]) if isinstance(row[1], (int, float)) else None
                    continue
                count = int(row[1]) if isinstance(row[1], (int, float)) else None
                index_entries.append({"label": label, "declaredCount": count, "description": cell_text(row[2])})
            continue

        header = rows[1] if len(rows) > 1 else ()
        topics = []
        for row_index, row in enumerate(rows[2:], start=3):
            title = cell_text(row[2])
            if not title:
                continue
            topic_number += 1
            topics.append(
                {
                    "topicId": f"T{topic_number:04d}",
                    "sheet": ws.title,
                    "sheetIndex": sheet_index,
                    "row": row_index,
                    "stt": row[0],
                    "group": cell_text(row[1]),
                    "title": title,
                    "format": cell_text(row[3]),
                }
            )
        sheets.append(
            {
                "name": ws.title,
                "index": sheet_index,
                "headers": [cell_text(value) for value in header],
                "topics": topics,
                "topicCount": len(topics),
            }
        )

    payload = {
        "workbook": os.path.basename(workbook_path),
        "sha256": digest,
        "sheetCount": len(wb.sheetnames),
        "contentSheetCount": len(sheets),
        "topicCount": sum(sheet["topicCount"] for sheet in sheets),
        "index": {
            "entries": index_entries,
            "declaredGroupCount": len(index_entries),
            "declaredTotal": total_declared,
            "sumOfListedGroups": sum(entry["declaredCount"] or 0 for entry in index_entries),
        },
        "sheets": sheets,
    }

    os.makedirs(os.path.dirname(os.path.abspath(output_path)), exist_ok=True)
    with open(output_path, "w", encoding="utf-8", newline="\n") as handle:
        json.dump(payload, handle, ensure_ascii=False, indent=2, sort_keys=False)
        handle.write("\n")
    print(f"wrote {output_path}: {payload['topicCount']} topics across {payload['contentSheetCount']} sheets")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
