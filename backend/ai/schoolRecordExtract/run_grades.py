import pdfplumber
import json
import sys
import os
from section_parser import SectionParser


def main():
    if len(sys.argv) < 2:
        print("사용법: python run_grades.py <pdf_path>")
        print("예시: python run_grades.py resources/sample.pdf")
        sys.exit(1)

    pdf_path = sys.argv[1]

    # PDF 파일 존재 확인
    if not os.path.exists(pdf_path):
        print(f"파일을 찾을 수 없습니다: {pdf_path}")
        sys.exit(1)

    # PDF에서 테이블 추출
    tables = []
    with pdfplumber.open(pdf_path) as pdf:
        for page in pdf.pages:
            tables.extend(page.extract_tables())

    # 파서 초기화
    parser = SectionParser()

    # 교과학습발달상황 섹션 시작 찾기
    grade_start_idx = None
    for i, table in enumerate(tables):
        first_row = ''.join(str(cell or '') for cell in table[0]) if table else ''
        if '교과학습발달상황' in first_row or ('6.' in first_row and '교과' in first_row):
            grade_start_idx = i
            break

    if grade_start_idx is None:
        print("교과학습발달상황 섹션을 찾을 수 없습니다.")
        sys.exit(1)

    # 파싱 실행
    grade_section_tables = tables[grade_start_idx:]
    result = parser.parse_grades_and_remarks(grade_section_tables)

    # 출력 파일명 생성 (PDF와 같은 이름으로 .json 확장자)
    base_name = os.path.splitext(pdf_path)[0]
    output_path = f"{base_name}.json"

    # JSON 파일로 저장
    with open(output_path, 'w', encoding='utf-8') as f:
        json.dump(result, f, ensure_ascii=False, indent=2)

    print(f"완료: {output_path}")


if __name__ == '__main__':
    main()
