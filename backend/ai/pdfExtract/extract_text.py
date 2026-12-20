#!/usr/bin/env python3
"""
PDF 텍스트 추출 스크립트 (pdfplumber 사용)
Usage: python extract_text.py <pdf_path>
Output: JSON (stdout)
"""

import sys
import json
import pdfplumber


def extract_text_from_pdf(pdf_path: str) -> dict:
    """PDF에서 텍스트와 테이블 추출"""
    result = {
        "text": "",
        "tables": [],
        "pageCount": 0
    }

    try:
        with pdfplumber.open(pdf_path) as pdf:
            result["pageCount"] = len(pdf.pages)
            all_text = []

            for page_num, page in enumerate(pdf.pages, 1):
                # 텍스트 추출
                text = page.extract_text() or ""
                all_text.append(f"--- Page {page_num} ---\n{text}")

                # 테이블 추출
                tables = page.extract_tables()
                for table in tables:
                    if table:
                        result["tables"].append({
                            "page": page_num,
                            "headers": table[0] if table else [],
                            "rows": table[1:] if len(table) > 1 else []
                        })

            result["text"] = "\n\n".join(all_text)

        return {"success": True, "data": result}

    except Exception as e:
        return {"success": False, "error": str(e)}


def main():
    if len(sys.argv) < 2:
        print(json.dumps({"success": False, "error": "PDF 파일 경로가 필요합니다."}))
        sys.exit(1)

    pdf_path = sys.argv[1]
    result = extract_text_from_pdf(pdf_path)
    print(json.dumps(result, ensure_ascii=False))


if __name__ == '__main__':
    main()
