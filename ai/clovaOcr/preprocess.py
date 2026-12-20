#!/usr/bin/env python3
"""
Common preprocessing script for OCR extracted CSV data.
Applies basic transformations that work across different table types.
"""

import argparse
import csv
import re
from pathlib import Path
from typing import List, Optional, Tuple


def normalize_whitespace(text: str) -> str:
    """
    Normalize whitespace and fix common OCR artifacts.

    - Replace multiple spaces with single space
    - Replace '_ _' with single space
    - Strip leading/trailing whitespace
    """
    if not text:
        return text

    # Fix '_ _' pattern (common OCR artifact)
    text = re.sub(r'_\s+_', ' ', text)

    # Replace multiple spaces with single space
    text = re.sub(r'\s+', ' ', text)

    return text.strip()


def remove_empty_columns(rows: List[List[str]]) -> List[List[str]]:
    """
    Remove columns where the header is empty.
    """
    if not rows or len(rows) < 1:
        return rows

    header = rows[0]
    cols_to_keep = [i for i, h in enumerate(header) if h.strip()]

    result = []
    for row in rows:
        new_row = [row[i] for i in cols_to_keep if i < len(row)]
        result.append(new_row)

    return result


def remove_all_empty_columns(rows: List[List[str]]) -> List[List[str]]:
    """
    Remove columns where ALL cells are empty.
    """
    if not rows:
        return rows

    num_cols = max(len(row) for row in rows)
    cols_to_keep = []

    for col_idx in range(num_cols):
        has_value = False
        for row in rows:
            if col_idx < len(row) and row[col_idx].strip():
                has_value = True
                break
        if has_value:
            cols_to_keep.append(col_idx)

    result = []
    for row in rows:
        new_row = [row[i] if i < len(row) else '' for i in cols_to_keep]
        result.append(new_row)

    return result


def fill_merged_cells(rows: List[List[str]], columns: Optional[List[int]] = None) -> List[List[str]]:
    """
    Fill empty cells with value from the cell above.

    Args:
        rows: 2D list of cell values
        columns: List of column indices to apply (None = first 2 columns only)

    Returns:
        Rows with merged cells filled
    """
    if not rows:
        return rows

    num_cols = len(rows[0]) if rows else 0
    result = [row.copy() for row in rows]

    # Default: apply to first 2 columns only (대학, 전형명)
    if columns is None:
        columns = [0, 1] if num_cols >= 2 else [0]

    for col_idx in columns:
        if col_idx >= num_cols:
            continue

        last_value = ""
        for row_idx, row in enumerate(result):
            if row_idx == 0:  # Skip header
                continue
            if col_idx < len(row):
                cell_value = row[col_idx].strip()
                if cell_value:
                    last_value = cell_value
                else:
                    row[col_idx] = last_value

    return result


def remove_duplicate_headers(rows: List[List[str]]) -> List[List[str]]:
    """
    Remove rows that appear to be duplicate headers.
    Keeps only the first header row.
    """
    if not rows or len(rows) < 2:
        return rows

    header = rows[0]
    result = [header]

    # Common header indicators
    header_keywords = ['지역', '대학', '모집단위', '전형', '모집인원']

    for row in rows[1:]:
        # Check if this row looks like a header
        is_header = False
        if len(row) > 0:
            first_cell = row[0].strip()
            if first_cell in header_keywords:
                is_header = True
            # Also check if row matches original header
            if row == header:
                is_header = True

        if not is_header:
            result.append(row)

    return result


def split_univ_and_type(value: str) -> Tuple[str, str, str]:
    """
    Split combined university and admission type string.

    Input: "경기대 실기(일괄)_일반 예능실기우수자"
    Output: ("경기대", "실기(일괄)", "일반 예능실기우수자")

    Input: "동국대 학교_일반 교과우수자"
    Output: ("동국대", "학교", "일반 교과우수자")
    """
    if not value:
        return ("", "", "")

    value = normalize_whitespace(value)

    # Pattern 1: "대학명 전형유형_세부전형"
    # e.g., "경기대 실기(일괄)_일반 예능실기우수자"
    match = re.match(r'^((?:국립)?[가-힣]+(?:대|대학|대학교))\s+(.+)$', value)
    if match:
        univ = match.group(1)
        rest = match.group(2)

        # Split rest by first underscore
        if '_' in rest:
            parts = rest.split('_', 1)
            type_name = parts[0]
            detail = parts[1] if len(parts) > 1 else ""
            return (univ, type_name, detail)
        else:
            return (univ, rest, "")

    return (value, "", "")


def split_type_and_name(value: str) -> Tuple[str, str]:
    """
    Split combined admission type and name string.

    Input: "실기(일괄)_일반 예능실기우수자"
    Output: ("실기(일괄)", "일반 예능실기우수자")

    Input: "학교_일반 교과성적우수자"
    Output: ("학교", "일반 교과성적우수자")
    """
    if not value:
        return ("", "")

    value = normalize_whitespace(value)

    # Split by first underscore
    if '_' in value:
        parts = value.split('_', 1)
        return (parts[0], parts[1] if len(parts) > 1 else "")

    return (value, "")




def apply_column_split(rows: List[List[str]], col_idx: int,
                       split_func, new_headers: List[str]) -> List[List[str]]:
    """
    Apply a split function to a specific column and expand into multiple columns.

    Args:
        rows: Original rows
        col_idx: Index of column to split
        split_func: Function that takes a string and returns a tuple
        new_headers: New header names for the split columns

    Returns:
        Rows with the column split into multiple columns
    """
    if not rows:
        return rows

    result = []
    for row_idx, row in enumerate(rows):
        new_row = []
        for i, cell in enumerate(row):
            if i == col_idx:
                if row_idx == 0:
                    # Replace header with new headers
                    new_row.extend(new_headers)
                else:
                    # Apply split function
                    parts = split_func(cell)
                    new_row.extend(parts)
            else:
                new_row.append(cell)
        result.append(new_row)

    return result


def normalize_all_cells(rows: List[List[str]]) -> List[List[str]]:
    """
    Apply whitespace normalization to all cells.
    """
    result = []
    for row in rows:
        new_row = [normalize_whitespace(cell) for cell in row]
        result.append(new_row)
    return result


def merge_header_rows(rows: List[List[str]]) -> List[List[str]]:
    """
    Merge multi-row headers into a single header row.
    Specifically handles grade score columns (등급별 반영 점수).

    E.g., Row 1: ["등급별 반영 점수", "", "", ...]
          Row 2: ["", "2", "3", "4", ...]
    Data row: [100, 99, 97, 95, ...]

    The first data value is 1등급, second is 2등급, etc.
    Output headers: ["1등급", "2등급", "3등급", ..., "9등급"]
    """
    if len(rows) < 2:
        return rows

    header1 = rows[0]
    header2 = rows[1]

    # Check if row 2 looks like a continuation header (mostly single digits or empty)
    is_continuation = True
    has_numbers = False
    for cell in header2:
        cell = cell.strip()
        if cell and not cell.isdigit() and cell not in ['-', '']:
            if len(cell) > 3:  # Allow short abbreviations
                is_continuation = False
                break
        if cell.isdigit():
            has_numbers = True

    if not is_continuation or not has_numbers:
        return rows

    # Find "등급별 반영 점수" column and count how many grade columns follow
    grade_start_idx = -1
    for i, h in enumerate(header1):
        if '등급' in h and '반영' in h:
            grade_start_idx = i
            break

    # Merge headers
    merged_header = []
    grade_counter = 1  # Start from 1등급

    for i in range(max(len(header1), len(header2))):
        h1 = header1[i].strip() if i < len(header1) else ""
        h2 = header2[i].strip() if i < len(header2) else ""

        # If this is within grade columns range
        if grade_start_idx >= 0 and i >= grade_start_idx:
            # Check if there's data in this column (not empty in all rows)
            has_data = False
            for row in rows[2:]:
                if i < len(row) and row[i].strip():
                    has_data = True
                    break

            if has_data or h2.isdigit() or (h1 and '등급' in h1):
                merged_header.append(f"{grade_counter}등급")
                grade_counter += 1
            else:
                merged_header.append("")
        elif h1 and h2:
            if h2.isdigit():
                merged_header.append(f"{h2}등급")
            else:
                merged_header.append(f"{h1}_{h2}")
        elif h1:
            merged_header.append(h1)
        elif h2:
            if h2.isdigit():
                merged_header.append(f"{h2}등급")
            else:
                merged_header.append(h2)
        else:
            merged_header.append("")

    result = [merged_header] + rows[2:]
    return result


def fill_common_fields_by_university(rows: List[List[str]]) -> List[List[str]]:
    """
    Fill empty common fields based on same university.
    For each university, fill empty cells with value from the previous row
    of the SAME university (like vertical merge fill, but university-aware).

    If a cell has a value, keep it. Only fill when empty.

    Fills: 반영 비율, 학년별, 요소별, 반영 방법, 활용 지표, 등급별 점수 (1~9등급)

    Args:
        rows: 2D list of cell values (with header)

    Returns:
        Rows with common fields filled
    """
    if not rows or len(rows) < 2:
        return rows

    header = rows[0]
    result = [row.copy() for row in rows]

    # Find columns to fill (common fields that are shared within same university)
    fill_cols = []
    for i, h in enumerate(header):
        h_lower = h.strip()
        # Grade columns (1등급 ~ 9등급)
        if '등급' in h_lower and len(h_lower) > 0 and h_lower[0].isdigit():
            fill_cols.append(i)
        # Other common fields
        elif '반영' in h_lower and '비율' in h_lower:  # 반영 비율
            fill_cols.append(i)
        elif '학년' in h_lower:  # 학년별
            fill_cols.append(i)
        elif '요소' in h_lower:  # 요소별
            fill_cols.append(i)
        elif '반영' in h_lower and '방법' in h_lower:  # 반영 방법
            fill_cols.append(i)
        elif '활용' in h_lower and '지표' in h_lower:  # 활용 지표
            fill_cols.append(i)

    if not fill_cols:
        return rows

    # Find university column (대학)
    univ_col = -1
    for i, h in enumerate(header):
        if h.strip() == '대학':
            univ_col = i
            break

    if univ_col < 0:
        return rows

    # Track last values per university (for each fill column)
    # Key: university name, Value: dict of {col_idx: last_value}
    univ_last_values = {}

    # Process rows top to bottom
    for row_idx, row in enumerate(result[1:], 1):
        if univ_col >= len(row):
            continue
        univ = row[univ_col].strip()
        if not univ:
            continue

        # Initialize tracking for new university
        if univ not in univ_last_values:
            univ_last_values[univ] = {}

        # For each fill column
        for col_idx in fill_cols:
            if col_idx >= len(row):
                continue

            current_val = row[col_idx].strip()

            if current_val:
                # Has value - update last known value for this university
                univ_last_values[univ][col_idx] = current_val
            else:
                # Empty - fill from last known value of same university
                if col_idx in univ_last_values[univ]:
                    row[col_idx] = univ_last_values[univ][col_idx]

    return result


def preprocess_csv(input_path: str, output_path: str,
                   fill_merged: bool = True,
                   remove_empty: bool = True,
                   remove_dup_headers: bool = True,
                   normalize_ws: bool = True,
                   split_univ: bool = False,
                   split_type: bool = False,
                   merge_headers: bool = False,
                   fill_grades: bool = False,
                   merge_columns: Optional[List[int]] = None) -> None:
    """
    Main preprocessing function.

    Args:
        input_path: Input CSV file path
        output_path: Output CSV file path
        fill_merged: Fill merged cells with value from above
        remove_empty: Remove columns with empty headers
        remove_dup_headers: Remove duplicate header rows
        normalize_ws: Normalize whitespace in all cells
        split_univ: Split "대학 전형명" combined column (column 1)
        split_type: Split "전형유형_전형명" column into two
        merge_headers: Merge multi-row headers into single row
        fill_grades: Fill empty grade scores based on same university
        merge_columns: Specific columns to apply merge fill (default: [0, 1])
    """
    input_path = Path(input_path)

    # Read CSV
    with open(input_path, 'r', encoding='utf-8-sig') as f:
        reader = csv.reader(f)
        rows = list(reader)

    if not rows:
        print("Empty file, nothing to process")
        return

    print(f"Read {len(rows)} rows, {len(rows[0])} columns")

    # Apply transformations in order
    if normalize_ws:
        rows = normalize_all_cells(rows)
        print("  - Normalized whitespace")

    if merge_headers:
        before = len(rows)
        rows = merge_header_rows(rows)
        if len(rows) < before:
            print("  - Merged multi-row headers")

    if remove_empty:
        before = len(rows[0])
        rows = remove_empty_columns(rows)
        rows = remove_all_empty_columns(rows)
        after = len(rows[0])
        if before != after:
            print(f"  - Removed {before - after} empty columns")

    if remove_dup_headers:
        before = len(rows)
        rows = remove_duplicate_headers(rows)
        after = len(rows)
        if before != after:
            print(f"  - Removed {before - after} duplicate header rows")

    if fill_merged:
        rows = fill_merged_cells(rows, merge_columns)
        print(f"  - Filled merged cells (columns: {merge_columns or [0, 1]})")

    if split_univ and len(rows[0]) > 1:
        # Check if column 1 contains combined "대학 전형명"
        header = rows[0][1] if len(rows[0]) > 1 else ""
        # Only split if it's truly combined (contains space pattern like "대학 전형명")
        if '대학' in header and '전형' in header and ' ' in header:
            rows = apply_column_split(rows, 1, split_univ_and_type,
                                      ['대학', '전형유형', '전형명'])
            print("  - Split 대학/전형유형/전형명 column")

    if split_type and len(rows[0]) > 1:
        # Find column with "전형유형" or "전형명" that contains underscore pattern
        header_row = rows[0]
        for i, h in enumerate(header_row):
            if '전형' in h and ('유형' in h or '명' in h):
                # Check if data contains underscore pattern
                sample = rows[1][i] if len(rows) > 1 and i < len(rows[1]) else ""
                if '_' in sample:
                    rows = apply_column_split(rows, i, split_type_and_name,
                                              ['전형유형', '전형명'])
                    print(f"  - Split 전형유형/전형명 column (index {i})")
                    break

    if fill_grades:
        rows = fill_common_fields_by_university(rows)
        print("  - Filled common fields by university (반영비율, 학년별, 요소별, 반영방법, 활용지표, 등급점수)")

    # Write output
    output_path = Path(output_path)
    with open(output_path, 'w', encoding='utf-8-sig', newline='') as f:
        writer = csv.writer(f)
        writer.writerows(rows)

    print(f"\nSaved to: {output_path}")
    print(f"Final: {len(rows)} rows, {len(rows[0])} columns")


def main():
    parser = argparse.ArgumentParser(
        description='Preprocess OCR extracted CSV data'
    )
    parser.add_argument(
        'input_file',
        help='Input CSV file'
    )
    parser.add_argument(
        '-o', '--output',
        help='Output CSV file (default: input_preprocessed.csv)'
    )
    parser.add_argument(
        '--no-fill-merged',
        action='store_true',
        help='Skip filling merged cells'
    )
    parser.add_argument(
        '--no-remove-empty',
        action='store_true',
        help='Skip removing empty columns'
    )
    parser.add_argument(
        '--no-remove-dup-headers',
        action='store_true',
        help='Skip removing duplicate headers'
    )
    parser.add_argument(
        '--no-normalize',
        action='store_true',
        help='Skip whitespace normalization'
    )
    parser.add_argument(
        '--split-univ-type',
        action='store_true',
        help='Split combined "대학 전형명" column into separate columns'
    )
    parser.add_argument(
        '--split-type-name',
        action='store_true',
        help='Split "전형유형_전형명" column into two columns'
    )
    parser.add_argument(
        '--merge-headers',
        action='store_true',
        help='Merge multi-row headers (e.g., grade columns with number sub-headers)'
    )
    parser.add_argument(
        '--fill-grades',
        action='store_true',
        help='Fill empty grade scores based on same university'
    )
    parser.add_argument(
        '--merge-columns',
        type=str,
        help='Columns to apply merge fill, comma-separated (e.g., "0,1,2")'
    )
    parser.add_argument(
        '--all',
        action='store_true',
        help='Apply all preprocessing including splits'
    )

    args = parser.parse_args()

    # Default output path
    input_path = Path(args.input_file)
    if args.output:
        output_path = args.output
    else:
        output_path = input_path.with_name(f"{input_path.stem}_preprocessed.csv")

    # Parse merge columns
    merge_columns = None
    if args.merge_columns:
        merge_columns = [int(x.strip()) for x in args.merge_columns.split(',')]

    # Apply all if --all flag is set
    split_univ = args.split_univ_type or args.all
    split_type = args.split_type_name or args.all
    merge_headers = args.merge_headers or args.all
    fill_grades = args.fill_grades or args.all

    preprocess_csv(
        str(input_path),
        str(output_path),
        fill_merged=not args.no_fill_merged,
        remove_empty=not args.no_remove_empty,
        remove_dup_headers=not args.no_remove_dup_headers,
        normalize_ws=not args.no_normalize,
        split_univ=split_univ,
        split_type=split_type,
        merge_headers=merge_headers,
        fill_grades=fill_grades,
        merge_columns=merge_columns
    )


if __name__ == '__main__':
    main()
