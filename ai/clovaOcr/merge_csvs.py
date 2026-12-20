#!/usr/bin/env python3
"""
Merge multiple OCR JSON files into a single CSV.
Processes each JSON, applies transformations, and combines into one file.
"""

import argparse
import csv
import json
from pathlib import Path
from typing import List

from postprocessor import (
    process_table,
    fill_merged_cells,
    transform_admission_table,
    remove_empty_columns
)


def process_and_merge(json_files: List[str], output_path: str, table_index: int = 0):
    """
    Process multiple JSON files and merge into a single CSV.

    Args:
        json_files: List of JSON file paths
        output_path: Output CSV file path
        table_index: Which table to extract from each page (default: 0)
    """
    all_rows = []
    header_added = False

    for json_path in sorted(json_files):
        json_path = Path(json_path)
        if not json_path.exists():
            print(f"Skipping (not found): {json_path}")
            continue

        with open(json_path, 'r', encoding='utf-8') as f:
            data = json.load(f)

        pages = data.get('pages', [])

        for page in pages:
            page_num = page.get('pageNumber', 0)
            tables = page.get('tables', [])

            if table_index >= len(tables):
                print(f"Page {page_num}: No table at index {table_index}")
                continue

            table = tables[table_index]

            # Process table
            rows = process_table(table)
            rows = fill_merged_cells(rows)
            rows = transform_admission_table(rows)
            rows = remove_empty_columns(rows)

            if not rows:
                continue

            # Add header only once
            if not header_added:
                all_rows.append(rows[0])
                header_added = True

            # Add data rows (skip header row and any duplicate headers)
            for row in rows[1:]:
                # Skip rows that look like headers
                if len(row) > 0 and row[0] == '지역':
                    continue
                all_rows.append(row)

            print(f"Page {page_num}: Added {len(rows) - 1} rows")

    # Write merged CSV
    output_path = Path(output_path)
    with open(output_path, 'w', encoding='utf-8-sig', newline='') as f:
        writer = csv.writer(f)
        writer.writerows(all_rows)

    print(f"\nTotal rows: {len(all_rows)} (including header)")
    print(f"Saved to: {output_path}")


def main():
    parser = argparse.ArgumentParser(
        description='Merge multiple OCR JSON files into a single CSV'
    )
    parser.add_argument(
        'json_files',
        nargs='+',
        help='Input JSON files'
    )
    parser.add_argument(
        '-o', '--output',
        required=True,
        help='Output CSV file'
    )
    parser.add_argument(
        '-t', '--table-index',
        type=int,
        default=0,
        help='Table index to extract (default: 0)'
    )

    args = parser.parse_args()
    process_and_merge(args.json_files, args.output, args.table_index)


if __name__ == '__main__':
    main()
