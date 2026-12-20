#!/usr/bin/env python3
"""
Post-processor for OCR extracted data.
- Splits combined columns (e.g., "대학 전형명" → separate columns)
- Fills merged cells with duplicated values
"""

import argparse
import csv
import json
import re
from pathlib import Path
from typing import List, Dict, Any, Optional


def fill_merged_cells(rows: List[List[str]]) -> List[List[str]]:
    """
    Fill empty cells that were part of merged regions.
    Copies the value from the cell above if current cell is empty.

    Args:
        rows: 2D list of cell values

    Returns:
        Rows with merged cells filled
    """
    if not rows:
        return rows

    num_cols = len(rows[0]) if rows else 0
    result = [row.copy() for row in rows]

    # For each column, fill empty cells with value from above
    for col_idx in range(num_cols):
        last_value = ""
        for row_idx, row in enumerate(result):
            if col_idx < len(row):
                cell_value = row[col_idx].strip()
                if cell_value:
                    last_value = cell_value
                else:
                    # Fill with last non-empty value
                    row[col_idx] = last_value

    return result


def split_university_and_admission_type(value: str) -> tuple:
    """
    Split combined university and admission type.

    Examples:
        "국립군산대 일반전형_미술" → ("국립군산대", "일반전형_미술")
        "광주대 일반학생" → ("광주대", "일반학생")
        "전북대 예체능-실기" → ("전북대", "예체능-실기")
        "삼육대 외_농어촌" → ("삼육대", "외_농어촌")

    Args:
        value: Combined string

    Returns:
        Tuple of (university, admission_type)
    """
    if not value:
        return ("", "")

    value = value.strip()

    # Pattern: "대학명 전형명" or "대학명_캠퍼스 전형명"
    # University names typically end with 대, 대학, 대학교
    patterns = [
        # "국립OO대 전형명" or "OO대 전형명"
        r'^((?:국립)?[가-힣]+대)\s+(.+)$',
        # "OO대학교 전형명"
        r'^([가-힣]+대학교)\s+(.+)$',
        # "OO대학 전형명"
        r'^([가-힣]+대학)\s+(.+)$',
        # "OO대_캠퍼스 전형명" (e.g., 경기대_수원)
        r'^([가-힣]+대_[가-힣]+)\s+(.+)$',
        # "OO대학교_캠퍼스 전형명"
        r'^([가-힣]+대학교_[가-힣]+)\s+(.+)$',
    ]

    for pattern in patterns:
        match = re.match(pattern, value)
        if match:
            return (match.group(1), match.group(2))

    # If no pattern matches, return original value as university
    return (value, "")


def process_table(table_data: Dict[str, Any]) -> List[List[str]]:
    """
    Process a table: fill merged cells and split columns.

    Args:
        table_data: Table data from OCR JSON

    Returns:
        Processed rows as 2D list
    """
    rows = table_data.get('rows', [])

    # Extract text from cells
    text_rows = []
    for row in rows:
        text_row = [cell.get('text', '') for cell in row]
        text_rows.append(text_row)

    # Fill merged cells
    filled_rows = fill_merged_cells(text_rows)

    return filled_rows


def remove_empty_columns(rows: List[List[str]]) -> List[List[str]]:
    """
    Remove columns that have empty headers (merged placeholder columns).

    Args:
        rows: 2D list of cell values

    Returns:
        Rows with empty-header columns removed
    """
    if not rows or len(rows) < 1:
        return rows

    # Find columns to keep (columns that have non-empty header)
    header_row = rows[0]
    cols_to_keep = []
    for col_idx, header in enumerate(header_row):
        if header.strip():  # Keep columns with non-empty header
            cols_to_keep.append(col_idx)

    # Filter columns
    result = []
    for row in rows:
        new_row = [row[col_idx] for col_idx in cols_to_keep if col_idx < len(row)]
        result.append(new_row)

    return result


def transform_admission_table(rows: List[List[str]]) -> List[List[str]]:
    """
    Transform admission info table:
    - Split "대학 (전형명)" column into separate columns

    Expected input columns:
    [지역, 대학 (전형명), 모집단위, 모집인원, 2026모집인원, 전형요소, 실기과목...]

    Output columns:
    [지역, 대학, 전형명, 모집단위, 모집인원, 2026모집인원, 전형요소, 실기과목...]

    Args:
        rows: 2D list of cell values

    Returns:
        Transformed rows with split columns
    """
    if not rows:
        return rows

    result = []

    for row_idx, row in enumerate(rows):
        new_row = []

        for col_idx, cell in enumerate(row):
            # Check if this is the "대학 (전형명)" column (usually column 1)
            if col_idx == 1:
                # Check if header row
                if row_idx == 0 and '대학' in cell and '전형' in cell:
                    new_row.append('대학')
                    new_row.append('전형명')
                else:
                    univ, admission_type = split_university_and_admission_type(cell)
                    new_row.append(univ)
                    new_row.append(admission_type)
            else:
                new_row.append(cell)

        result.append(new_row)

    return result


def process_json_file(json_path: str, output_dir: str = None) -> List[str]:
    """
    Process OCR JSON file and output transformed CSVs.

    Args:
        json_path: Path to input JSON file
        output_dir: Output directory (optional)

    Returns:
        List of created file paths
    """
    json_path = Path(json_path)

    with open(json_path, 'r', encoding='utf-8') as f:
        data = json.load(f)

    output_dir = Path(output_dir) if output_dir else json_path.parent
    output_dir.mkdir(parents=True, exist_ok=True)

    created_files = []

    pages = data.get('pages', [])

    for page in pages:
        page_num = page.get('pageNumber', 1)
        tables = page.get('tables', [])

        for table_idx, table in enumerate(tables):
            # Process table
            rows = process_table(table)

            # Fill merged cells
            rows = fill_merged_cells(rows)

            # Transform (split university/admission type)
            rows = transform_admission_table(rows)

            # Remove empty columns
            rows = remove_empty_columns(rows)

            # Generate output filename
            out_path = output_dir / f"{json_path.stem}_p{page_num}_t{table_idx}_processed.csv"

            # Write CSV
            with open(out_path, 'w', encoding='utf-8-sig', newline='') as f:
                writer = csv.writer(f)
                writer.writerows(rows)

            created_files.append(str(out_path))
            print(f"Created: {out_path}")

    return created_files


def main():
    parser = argparse.ArgumentParser(
        description='Post-process OCR JSON: fill merged cells and split columns'
    )
    parser.add_argument(
        'json_file',
        help='Input JSON file from OCR'
    )
    parser.add_argument(
        '-o', '--output-dir',
        help='Output directory for CSV files'
    )

    args = parser.parse_args()
    process_json_file(args.json_file, args.output_dir)


if __name__ == '__main__':
    main()
