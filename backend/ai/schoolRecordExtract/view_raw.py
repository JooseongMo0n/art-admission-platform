"""
PDF 원본 테이블 추출 결과 확인용 스크립트
사용법: python view_raw.py <pdf_path>
"""
import sys
import fitz
from pdftext.extraction import dictionary_output


def view_tables(pdf_path: str):
    """PyMuPDF로 테이블 구조 확인"""
    doc = fitz.open(pdf_path)

    print("=" * 80)
    print(f"PDF: {pdf_path}")
    print(f"총 페이지 수: {len(doc)}")
    print("=" * 80)

    for page_num, page in enumerate(doc):
        table_finder = page.find_tables()

        if not table_finder.tables:
            continue

        print(f"\n{'='*80}")
        print(f"[페이지 {page_num + 1}] 테이블 {len(table_finder.tables)}개 발견")
        print("=" * 80)

        for table_idx, table in enumerate(table_finder.tables):
            print(f"\n--- 테이블 {table_idx + 1} (행: {len(table.rows)}개) ---")

            # PyMuPDF 기본 추출
            extracted = table.extract()

            for row_idx, row in enumerate(extracted):
                print(f"  [{row_idx:2d}] {row}")

    doc.close()


def view_tables_with_pdftext(pdf_path: str):
    """PyMuPDF 구조 + pdftext 텍스트 조합 확인 (현재 extractor.py 방식)"""
    doc = fitz.open(pdf_path)
    pdftext_pages = dictionary_output(pdf_path)

    print("=" * 80)
    print(f"PDF: {pdf_path}")
    print(f"총 페이지 수: {len(doc)}")
    print("=" * 80)

    for page_num, page in enumerate(doc):
        table_finder = page.find_tables()
        page_data = pdftext_pages[page_num] if page_num < len(pdftext_pages) else {}

        if not table_finder.tables:
            continue

        print(f"\n{'='*80}")
        print(f"[페이지 {page_num + 1}] 테이블 {len(table_finder.tables)}개 발견")
        print("=" * 80)

        for table_idx, table in enumerate(table_finder.tables):
            print(f"\n--- 테이블 {table_idx + 1} (행: {len(table.rows)}개) ---")

            for row_idx, row in enumerate(table.rows):
                cells = []
                for cell_bbox in row.cells:
                    if cell_bbox is None:
                        cells.append("")
                    else:
                        text = get_text_in_bbox(page_data, cell_bbox)
                        cells.append(text)
                print(f"  [{row_idx:2d}] {cells}")

    doc.close()


def get_text_in_bbox(page_data: dict, bbox: tuple, tolerance: float = 5.0) -> str:
    """bbox 영역 내 텍스트 추출 (30% overlap 기준)"""
    x0, y0, x1, y1 = bbox
    texts = []

    x0 -= tolerance
    y0 -= tolerance
    x1 += tolerance
    y1 += tolerance

    for block in page_data.get('blocks', []):
        for line in block.get('lines', []):
            for span in line.get('spans', []):
                span_bbox = span.get('bbox', [0, 0, 0, 0])
                sx0, sy0, sx1, sy1 = span_bbox

                overlap_x0 = max(x0, sx0)
                overlap_y0 = max(y0, sy0)
                overlap_x1 = min(x1, sx1)
                overlap_y1 = min(y1, sy1)

                if overlap_x0 < overlap_x1 and overlap_y0 < overlap_y1:
                    span_width = sx1 - sx0
                    span_height = sy1 - sy0
                    overlap_width = overlap_x1 - overlap_x0
                    overlap_height = overlap_y1 - overlap_y0

                    if span_width > 0 and span_height > 0:
                        overlap_ratio = (overlap_width * overlap_height) / (span_width * span_height)
                        if overlap_ratio >= 0.3:
                            text = span.get('text', '').strip()
                            if text and text != '\n':
                                texts.append(text)

    return ' '.join(texts)


def view_raw_text(pdf_path: str):
    """pdftext 원본 텍스트 블록 확인"""
    pdftext_pages = dictionary_output(pdf_path)

    print("=" * 80)
    print(f"PDF: {pdf_path} - pdftext 원본")
    print("=" * 80)

    for page_num, page_data in enumerate(pdftext_pages):
        print(f"\n[페이지 {page_num + 1}]")
        print("-" * 40)

        for block in page_data.get('blocks', []):
            for line in block.get('lines', []):
                line_text = ' '.join(
                    span.get('text', '') for span in line.get('spans', [])
                ).strip()
                if line_text:
                    print(line_text)


if __name__ == "__main__":
    if len(sys.argv) < 2:
        print("사용법:")
        print("  python view_raw.py <pdf_path>           # PyMuPDF 기본 추출")
        print("  python view_raw.py <pdf_path> --pdftext # PyMuPDF + pdftext 조합")
        print("  python view_raw.py <pdf_path> --text    # pdftext 원본 텍스트")
        sys.exit(1)

    pdf_path = sys.argv[1]

    if len(sys.argv) >= 3:
        if sys.argv[2] == "--pdftext":
            view_tables_with_pdftext(pdf_path)
        elif sys.argv[2] == "--text":
            view_raw_text(pdf_path)
        else:
            print(f"알 수 없는 옵션: {sys.argv[2]}")
            sys.exit(1)
    else:
        view_tables(pdf_path)
