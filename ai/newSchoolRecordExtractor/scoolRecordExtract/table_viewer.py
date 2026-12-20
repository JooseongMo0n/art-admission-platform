import pdfplumber
import sys


def print_separator(char='=', length=60):
    print(char * length)


def print_table(table_index, table):
    if not table:
        print(f"--- Table {table_index} (빈 테이블) ---")
        return

    rows = len(table)
    cols = len(table[0]) if rows > 0 else 0
    print(f"\n--- Table {table_index} ({rows} x {cols}) ---")

    for row_idx, row in enumerate(table):
        print(f"Row {row_idx}: {row}")


def extract_default(pdf_path):
    """기본 extract_tables() 사용"""
    tables = []
    with pdfplumber.open(pdf_path) as pdf:
        for page in pdf.pages:
            page_tables = page.extract_tables()
            tables.extend(page_tables)
    return tables


def main():
    if len(sys.argv) < 2:
        print("사용법: python table_viewer.py <pdf_path>")
        print("예시: python table_viewer.py resources/sample.pdf")
        sys.exit(1)

    pdf_path = sys.argv[1]

    print_separator()
    print(f"PDF: {pdf_path}")
    print_separator()

    # 기본 추출
    print("\n[기본 추출 (extract_tables)]")
    tables = extract_default(pdf_path)
    print(f"총 {len(tables)}개 테이블")

    for idx, table in enumerate(tables):
        print_table(idx, table)

    print_separator()


if __name__ == '__main__':
    main()
