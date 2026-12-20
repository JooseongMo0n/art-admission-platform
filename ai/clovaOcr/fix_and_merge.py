#!/usr/bin/env python3
"""
Fix headers and merge CSV files for pages 16-35.
"""

import csv
from pathlib import Path


def read_csv(file_path: str):
    with open(file_path, 'r', encoding='utf-8-sig') as f:
        reader = csv.reader(f)
        return list(reader)


def write_csv(file_path: str, rows):
    with open(file_path, 'w', encoding='utf-8-sig', newline='') as f:
        writer = csv.writer(f)
        writer.writerows(rows)


def add_rows(all_rows, source_rows, standard_header, label, skip_header=True):
    """Add rows from source to all_rows, normalizing to standard header length."""
    count = 0
    start_idx = 1 if skip_header else 0

    for row in source_rows[start_idx:]:
        if not row or not any(cell.strip() for cell in row):
            continue

        # First 8 columns are correct
        new_row = row[:8] if len(row) >= 8 else row + [''] * (8 - len(row))

        # Map remaining columns to grade columns
        remaining = row[8:] if len(row) > 8 else []

        # Add grade columns (pad with empty if not enough)
        for i in range(9):  # 1등급 to 9등급
            if i < len(remaining):
                new_row.append(remaining[i])
            else:
                new_row.append('')

        all_rows.append(new_row[:len(standard_header)])
        count += 1

    print(f"{label}: {count} rows")
    return count


def main():
    # Standard header from page 16
    standard_header = [
        '대학', '전형유형 전형명', '모집단위', '반영 비율',
        '학년별 (1/2/3)', '요소별 (교과/출석 /봉사)',
        '반영 방법', '활용 지표',
        '1등급', '2등급', '3등급', '4등급', '5등급',
        '6등급', '7등급', '8등급', '9등급'
    ]

    # Start with standard header
    all_rows = [standard_header]

    # Read and add page 16 data
    page16_path = '../resources/입학정보_page16_raw.csv'
    if Path(page16_path).exists():
        page16_rows = read_csv(page16_path)
        # Skip first 2 rows (multi-row header)
        add_rows(all_rows, page16_rows[1:], standard_header, "Page 16", skip_header=True)

    # Read and add page 17 data
    page17_path = '../resources/입학정보_page17.csv'
    if Path(page17_path).exists():
        page17_rows = read_csv(page17_path)
        add_rows(all_rows, page17_rows, standard_header, "Page 17", skip_header=True)

    # Read and add 18-35 data (from previous OCR)
    pages18_35_path = '../resources/입학정보_17_35_merged.csv'
    if Path(pages18_35_path).exists():
        pages18_35_rows = read_csv(pages18_35_path)
        add_rows(all_rows, pages18_35_rows, standard_header, "Pages 18-35", skip_header=True)

    # Write merged output
    output_path = '../resources/입학정보_16_35_merged.csv'
    write_csv(output_path, all_rows)

    print(f"\nTotal: {len(all_rows) - 1} rows")
    print(f"Saved to: {output_path}")


if __name__ == '__main__':
    main()
