#!/usr/bin/env python3
"""
Merge multiple processed CSV files into one.
Handles header normalization and data alignment.
"""

import argparse
import csv
from pathlib import Path
from typing import List


def read_csv(file_path: str) -> List[List[str]]:
    """Read CSV file and return rows."""
    with open(file_path, 'r', encoding='utf-8-sig') as f:
        reader = csv.reader(f)
        return list(reader)


def write_csv(file_path: str, rows: List[List[str]]) -> None:
    """Write rows to CSV file."""
    with open(file_path, 'w', encoding='utf-8-sig', newline='') as f:
        writer = csv.writer(f)
        writer.writerows(rows)


def normalize_row_to_header(row: List[str], target_header: List[str]) -> List[str]:
    """
    Normalize a data row to match target header length.
    Pads with empty strings if row is shorter.
    """
    result = row.copy()
    while len(result) < len(target_header):
        result.append('')
    return result[:len(target_header)]


def merge_csv_files(base_file: str, additional_files: List[str], output_file: str) -> None:
    """
    Merge multiple CSV files.
    Uses the first file's header as the standard.

    Args:
        base_file: The base CSV file (header will be used)
        additional_files: List of additional CSV files to merge
        output_file: Output merged CSV file
    """
    # Read base file
    base_rows = read_csv(base_file)
    if not base_rows:
        print(f"Error: Base file {base_file} is empty")
        return

    header = base_rows[0]
    all_rows = [header]

    # Add base file data rows
    for row in base_rows[1:]:
        if row and any(cell.strip() for cell in row):  # Skip empty rows
            all_rows.append(normalize_row_to_header(row, header))

    base_count = len(base_rows) - 1
    print(f"Base file: {base_count} rows")

    # Add additional files
    for file_path in additional_files:
        if not Path(file_path).exists():
            print(f"Warning: File not found: {file_path}")
            continue

        rows = read_csv(file_path)
        if not rows:
            continue

        added = 0
        for row in rows[1:]:  # Skip header
            if row and any(cell.strip() for cell in row):  # Skip empty rows
                all_rows.append(normalize_row_to_header(row, header))
                added += 1

        print(f"Added {added} rows from {Path(file_path).name}")

    # Write output
    write_csv(output_file, all_rows)
    print(f"\nTotal: {len(all_rows) - 1} rows (excluding header)")
    print(f"Saved to: {output_file}")


def main():
    parser = argparse.ArgumentParser(
        description='Merge multiple CSV files'
    )
    parser.add_argument(
        'base_file',
        help='Base CSV file (header will be used as standard)'
    )
    parser.add_argument(
        'additional_files',
        nargs='+',
        help='Additional CSV files to merge'
    )
    parser.add_argument(
        '-o', '--output',
        required=True,
        help='Output merged CSV file'
    )

    args = parser.parse_args()
    merge_csv_files(args.base_file, args.additional_files, args.output)


if __name__ == '__main__':
    main()
