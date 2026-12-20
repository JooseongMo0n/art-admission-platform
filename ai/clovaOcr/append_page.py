#!/usr/bin/env python3
"""
Append page data to 학생부교과반영.csv
Usage: python append_page.py <page_number>
"""

import csv
import re
import sys


def read_csv(file_path: str):
    with open(file_path, 'r', encoding='utf-8-sig') as f:
        reader = csv.reader(f)
        return list(reader)


def write_csv(file_path: str, rows):
    with open(file_path, 'w', encoding='utf-8-sig', newline='') as f:
        writer = csv.writer(f)
        writer.writerows(rows)


def normalize_whitespace(text: str) -> str:
    if not text:
        return text
    text = re.sub(r'_\s+_', ' ', text)
    text = re.sub(r'\s+', ' ', text)
    return text.strip()


def split_type_and_name(value: str):
    """Split '전형유형_전형명' into (전형유형, 전형명)"""
    if not value:
        return ("", "")
    value = normalize_whitespace(value)
    if '_' in value:
        parts = value.split('_', 1)
        return (parts[0], parts[1] if len(parts) > 1 else "")
    return (value, "")


def main():
    # Get page number from command line
    if len(sys.argv) < 2:
        print("Usage: python append_page.py <page_number>")
        sys.exit(1)

    page_num = sys.argv[1]

    # Read existing file
    existing_path = '../resources/학생부교과반영.csv'
    existing_rows = read_csv(existing_path)

    header = existing_rows[0]
    print(f"기존 파일: {len(existing_rows) - 1} rows")

    # Read page raw data
    page_path = f'../resources/입학정보_page{page_num}.csv'
    page_rows = read_csv(page_path)

    # Process page data (skip first 2 rows - multi-row header)
    new_rows = []
    last_univ = ""
    last_values = {}  # Track last values for fill

    # Skip header rows (first 2 rows for multi-row header)
    start_idx = 2 if len(page_rows) > 2 and page_rows[1][0] == '' else 1

    for row in page_rows[start_idx:]:
        if not row or not any(cell.strip() for cell in row):
            continue

        # Normalize whitespace
        row = [normalize_whitespace(cell) for cell in row]

        # Column mapping from raw to processed:
        # raw: 대학, 전형유형 전형명, 모집단위, 반영비율, 학년별, 요소별, 반영방법, 활용지표, (grades...)
        # target: 대학, 전형유형, 전형명, 모집단위, 반영비율, 학년별, 요소별, 반영방법, 활용지표, 1등급~9등급

        univ = row[0] if len(row) > 0 else ""
        type_name_combined = row[1] if len(row) > 1 else ""
        mojip = row[2] if len(row) > 2 else ""
        ratio = row[3] if len(row) > 3 else ""
        year = row[4] if len(row) > 4 else ""
        element = row[5] if len(row) > 5 else ""
        method = row[6] if len(row) > 6 else ""
        indicator = row[7] if len(row) > 7 else ""

        # Split type/name
        type_val, name_val = split_type_and_name(type_name_combined)

        # Fill university from above if empty
        if univ:
            last_univ = univ
        else:
            univ = last_univ

        # Get grade columns (8 onwards in raw)
        grades = []
        for i in range(8, 17):
            val = row[i] if i < len(row) else ""
            grades.append(val)

        # Fill from last values if empty (same university)
        if univ == last_univ:
            if not ratio and 'ratio' in last_values:
                ratio = last_values['ratio']
            if not year and 'year' in last_values:
                year = last_values['year']
            if not element and 'element' in last_values:
                element = last_values['element']
            if not method and 'method' in last_values:
                method = last_values['method']
            if not indicator and 'indicator' in last_values:
                indicator = last_values['indicator']
            if not any(grades) and 'grades' in last_values:
                grades = last_values['grades']

        # Update last values
        if ratio:
            last_values['ratio'] = ratio
        if year:
            last_values['year'] = year
        if element:
            last_values['element'] = element
        if method:
            last_values['method'] = method
        if indicator:
            last_values['indicator'] = indicator
        if any(grades):
            last_values['grades'] = grades

        # Build new row matching target format
        new_row = [
            univ,           # 대학
            type_val,       # 전형유형
            name_val,       # 전형명
            mojip,          # 모집단위
            ratio,          # 반영 비율
            year,           # 학년별
            element,        # 요소별
            method,         # 반영 방법
            indicator,      # 활용 지표
        ] + grades          # 1등급~9등급

        # Pad to header length
        while len(new_row) < len(header):
            new_row.append('')

        new_rows.append(new_row[:len(header)])

    print(f"Page {page_num}: {len(new_rows)} rows to add")

    # Append to existing
    all_rows = existing_rows + new_rows

    # Write output
    write_csv(existing_path, all_rows)
    print(f"\nTotal: {len(all_rows) - 1} rows")
    print(f"Saved to: {existing_path}")


if __name__ == '__main__':
    main()
