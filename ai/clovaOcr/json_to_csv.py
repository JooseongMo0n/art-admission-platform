#!/usr/bin/env python3
"""
Convert OCR JSON output to CSV for easier viewing in Excel/Sheets.
"""

import argparse
import csv
import json
from pathlib import Path


def json_to_csv(json_path: str, output_path: str = None):
    """
    Convert OCR JSON to CSV file(s).

    Args:
        json_path: Path to the JSON file
        output_path: Output CSV path (optional, auto-generated if not provided)
    """
    json_path = Path(json_path)

    with open(json_path, 'r', encoding='utf-8') as f:
        data = json.load(f)

    pages = data.get('pages', [])

    for page in pages:
        page_num = page.get('pageNumber', 1)
        tables = page.get('tables', [])

        for table_idx, table in enumerate(tables):
            # Generate output filename
            if output_path:
                out_path = Path(output_path)
                if len(pages) > 1 or len(tables) > 1:
                    out_path = out_path.with_name(
                        f"{out_path.stem}_p{page_num}_t{table_idx}{out_path.suffix}"
                    )
            else:
                out_path = json_path.with_name(
                    f"{json_path.stem}_p{page_num}_t{table_idx}.csv"
                )

            # Extract rows
            rows = table.get('rows', [])

            # Convert to simple text grid
            csv_rows = []
            for row in rows:
                csv_row = []
                for cell in row:
                    text = cell.get('text', '')
                    # Skip merged placeholders (they're empty anyway)
                    csv_row.append(text)
                csv_rows.append(csv_row)

            # Write CSV
            with open(out_path, 'w', encoding='utf-8-sig', newline='') as f:
                writer = csv.writer(f)
                writer.writerows(csv_rows)

            print(f"Created: {out_path}")


def main():
    parser = argparse.ArgumentParser(
        description='Convert OCR JSON to CSV'
    )
    parser.add_argument(
        'json_file',
        help='Input JSON file'
    )
    parser.add_argument(
        '-o', '--output',
        help='Output CSV file (optional)'
    )

    args = parser.parse_args()
    json_to_csv(args.json_file, args.output)


if __name__ == '__main__':
    main()
