#!/usr/bin/env python3
"""
CLI for Clova OCR table extraction.

Usage:
    python main.py --input document.pdf --output result.json
    python main.py --input document.pdf --page 0  # Single page
    python main.py --input image.png --output result.json
"""

import argparse
import json
import os
import sys
from pathlib import Path

from dotenv import load_dotenv


def main():
    parser = argparse.ArgumentParser(
        description='Extract table data from PDF/images using Naver Clova OCR'
    )

    parser.add_argument(
        '--input', '-i',
        required=True,
        help='Input PDF or image file path'
    )

    parser.add_argument(
        '--output', '-o',
        help='Output JSON file path (default: <input_name>_ocr.json)'
    )

    parser.add_argument(
        '--page', '-p',
        type=int,
        help='Process specific page only (0-indexed)'
    )

    parser.add_argument(
        '--pages',
        type=str,
        help='Page range to process (e.g., "0-5" or "0,2,4")'
    )

    parser.add_argument(
        '--dpi',
        type=int,
        default=300,
        help='DPI for PDF rendering (default: 300)'
    )

    parser.add_argument(
        '--correct-typos',
        action='store_true',
        help='Enable automatic typo correction'
    )

    parser.add_argument(
        '--env-file',
        type=str,
        help='Path to .env file (default: looks in current and parent dirs)'
    )

    args = parser.parse_args()

    # Load environment variables
    if args.env_file:
        load_dotenv(args.env_file)
    else:
        # Try to find .env file
        load_dotenv()  # Current directory
        if not os.getenv('NAVER_CLOVA_OCR_API_URL'):
            # Try parent directory (ai/.env)
            parent_env = Path(__file__).parent.parent / '.env'
            if parent_env.exists():
                load_dotenv(parent_env)

    # Check for required environment variables
    api_url = os.getenv('NAVER_CLOVA_OCR_API_URL')
    secret_key = os.getenv('NAVER_CLOVA_OCR_SECRET_KEY')

    if not api_url or not secret_key:
        print("Error: Missing environment variables.", file=sys.stderr)
        print("Please set NAVER_CLOVA_OCR_API_URL and NAVER_CLOVA_OCR_SECRET_KEY", file=sys.stderr)
        print("\nYou can set them in a .env file:", file=sys.stderr)
        print("  NAVER_CLOVA_OCR_API_URL=https://...", file=sys.stderr)
        print("  NAVER_CLOVA_OCR_SECRET_KEY=your_secret_key", file=sys.stderr)
        sys.exit(1)

    # Import after environment is loaded
    from .ocr_engine import OCREngine

    # Validate input file
    input_path = Path(args.input)
    if not input_path.exists():
        print(f"Error: Input file not found: {input_path}", file=sys.stderr)
        sys.exit(1)

    # Determine output path
    if args.output:
        output_path = Path(args.output)
    else:
        output_path = input_path.with_suffix('.json')
        output_path = output_path.with_name(f"{input_path.stem}_ocr.json")

    # Parse page range
    pages = None
    if args.page is not None:
        pages = [args.page]
    elif args.pages:
        pages = parse_page_range(args.pages)

    # Create engine
    engine = OCREngine(
        api_url=api_url,
        secret_key=secret_key,
        dpi=args.dpi,
        enable_typo_correction=args.correct_typos
    )

    # Process input
    input_ext = input_path.suffix.lower()

    try:
        if input_ext == '.pdf':
            print(f"Processing PDF: {input_path}")
            result = engine.process_pdf(str(input_path), pages=pages)
        elif input_ext in ['.png', '.jpg', '.jpeg']:
            print(f"Processing image: {input_path}")
            result = engine.process_image(str(input_path))
        else:
            print(f"Error: Unsupported file type: {input_ext}", file=sys.stderr)
            sys.exit(1)

        # Save result
        engine.save_result(result, str(output_path))
        print(f"Result saved to: {output_path}")

        # Print summary
        print_summary(result)

    except Exception as e:
        print(f"Error: {e}", file=sys.stderr)
        sys.exit(1)


def parse_page_range(page_str: str) -> list:
    """
    Parse page range string.

    Examples:
        "0-5" -> [0, 1, 2, 3, 4, 5]
        "0,2,4" -> [0, 2, 4]
        "0-2,5,7-9" -> [0, 1, 2, 5, 7, 8, 9]
    """
    pages = []
    parts = page_str.split(',')

    for part in parts:
        part = part.strip()
        if '-' in part:
            start, end = part.split('-')
            pages.extend(range(int(start), int(end) + 1))
        else:
            pages.append(int(part))

    return sorted(set(pages))


def print_summary(result: dict):
    """Print extraction summary."""
    print("\n" + "=" * 50)
    print("Extraction Summary")
    print("=" * 50)

    source = result.get('source', {})
    print(f"File: {source.get('filename', 'N/A')}")
    print(f"Total pages: {source.get('totalPages', 'N/A')}")
    print(f"Processed pages: {source.get('processedPages', len(result.get('pages', [])))}")

    quality = result.get('quality', {})
    print(f"\nTables found: {quality.get('total_tables', 0)}")
    print(f"Total cells: {quality.get('total_cells', 0)}")

    low_conf = quality.get('low_confidence_cells', 0)
    if low_conf > 0:
        print(f"Low confidence cells: {low_conf} (may need review)")

    corrected = quality.get('corrected_cells', 0)
    if corrected > 0:
        print(f"Corrected cells: {corrected}")

    failed = quality.get('failed_pages', [])
    if failed:
        print(f"\nFailed pages: {len(failed)}")
        for fp in failed:
            print(f"  - Page {fp['page']}: {fp['error']}")

    print("=" * 50)


if __name__ == '__main__':
    main()
