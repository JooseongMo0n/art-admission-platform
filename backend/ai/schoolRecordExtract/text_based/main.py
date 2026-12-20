#!/usr/bin/env python3
"""
생기부 PDF 추출 CLI 인터페이스 (텍스트 기반)
Usage: python main.py <pdf_path>
Output: JSON (stdout)
"""

import sys
import json
import os
import warnings

# PyMuPDF 경고 메시지 억제
os.environ["PYMUPDF_QUIET"] = "1"
warnings.filterwarnings("ignore")

from text_parser import TextParser


def extract_student_record(pdf_path: str) -> dict:
    """
    생기부 PDF에서 데이터를 추출하여 dict로 반환
    pdftext 기반 텍스트 파싱 사용 (깨진 문자 없음)
    """
    parser = TextParser()
    result = parser.parse(pdf_path)
    return result


def main():
    if len(sys.argv) < 2:
        print(json.dumps({
            "success": False,
            "error": "PDF 파일 경로가 필요합니다."
        }, ensure_ascii=False))
        sys.exit(1)

    pdf_path = sys.argv[1]

    try:
        result = extract_student_record(pdf_path)
        output = {
            "success": True,
            "data": result
        }
        print(json.dumps(output, ensure_ascii=False, indent=2))
    except FileNotFoundError:
        print(json.dumps({
            "success": False,
            "error": f"파일을 찾을 수 없습니다: {pdf_path}"
        }, ensure_ascii=False))
        sys.exit(1)
    except Exception as e:
        print(json.dumps({
            "success": False,
            "error": f"처리 중 오류가 발생했습니다: {str(e)}"
        }, ensure_ascii=False))
        sys.exit(1)


if __name__ == '__main__':
    main()
