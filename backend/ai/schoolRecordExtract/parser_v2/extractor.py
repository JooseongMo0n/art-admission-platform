"""
PDF 테이블 추출 모듈
PyMuPDF + pdftext 조합으로 테이블 추출
"""
import fitz
from pdftext.extraction import dictionary_output
from typing import List, Dict, Any
import sys
import os
from contextlib import contextmanager


@contextmanager
def suppress_stdout():
    """stdout 일시적 억제 (PyMuPDF 경고 메시지 숨기기)"""
    with open(os.devnull, 'w') as devnull:
        old_stdout = sys.stdout
        sys.stdout = devnull
        try:
            yield
        finally:
            sys.stdout = old_stdout


class PDFExtractor:
    """PDF에서 테이블을 추출하는 클래스"""

    def __init__(self):
        self._pdftext_cache = {}

    def _get_pdftext_data(self, pdf_path: str) -> List[dict]:
        """pdftext 결과 캐싱"""
        if pdf_path not in self._pdftext_cache:
            self._pdftext_cache[pdf_path] = dictionary_output(pdf_path)
        return self._pdftext_cache[pdf_path]

    def _get_text_in_bbox(self, page_data: dict, bbox: tuple, tolerance: float = 5.0) -> str:
        """
        주어진 bbox 영역 내의 텍스트를 pdftext에서 추출
        overlap 기반 매칭: span이 cell과 30% 이상 겹치면 포함
        """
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

    def _clean_text(self, text: str) -> str:
        """추출된 텍스트 정리"""
        if text is None:
            return ""
        return text.strip()

    def extract_tables(self, pdf_path: str) -> List[List[List[str]]]:
        """
        PDF에서 모든 테이블 추출

        :param pdf_path: PDF 파일 경로
        :return: 테이블들의 배열 [[[cell, ...], ...], ...]
        """
        result = []

        pdftext_pages = self._get_pdftext_data(pdf_path)

        doc = fitz.open(pdf_path)
        for page_num, page in enumerate(doc):
            with suppress_stdout():
                table_finder = page.find_tables()

            page_data = pdftext_pages[page_num] if page_num < len(pdftext_pages) else {}

            for table in table_finder.tables:
                cleaned_table = []
                for row in table.rows:
                    cleaned_row = []
                    for cell_bbox in row.cells:
                        if cell_bbox is None:
                            cleaned_row.append(None)
                        else:
                            text = self._get_text_in_bbox(page_data, cell_bbox)
                            cleaned_row.append(self._clean_text(text))
                    cleaned_table.append(cleaned_row)
                if cleaned_table:
                    result.append(cleaned_table)

        doc.close()
        return result

    def extract_tables_with_metadata(self, pdf_path: str) -> List[Dict[str, Any]]:
        """
        PDF에서 테이블 추출 (메타데이터 포함)

        :param pdf_path: PDF 파일 경로
        :return: 테이블 정보 배열 [{"page": int, "index": int, "rows": [[cell, ...], ...]}, ...]
        """
        result = []

        pdftext_pages = self._get_pdftext_data(pdf_path)

        doc = fitz.open(pdf_path)
        for page_num, page in enumerate(doc):
            with suppress_stdout():
                table_finder = page.find_tables()

            page_data = pdftext_pages[page_num] if page_num < len(pdftext_pages) else {}

            for table_idx, table in enumerate(table_finder.tables):
                cleaned_table = []
                for row in table.rows:
                    cleaned_row = []
                    for cell_bbox in row.cells:
                        if cell_bbox is None:
                            cleaned_row.append(None)
                        else:
                            text = self._get_text_in_bbox(page_data, cell_bbox)
                            cleaned_row.append(self._clean_text(text))
                    cleaned_table.append(cleaned_row)

                if cleaned_table:
                    result.append({
                        "page": page_num + 1,
                        "index": table_idx,
                        "rows": cleaned_table
                    })

        doc.close()
        return result
