import pdfplumber
import json
import sys
from section_parser import SectionParser


def main():
    if len(sys.argv) < 2:
        print("사용법: python test_grades.py <pdf_path>")
        print("예시: python test_grades.py resources/sample.pdf")
        sys.exit(1)

    pdf_path = sys.argv[1]

    # PDF에서 테이블 추출
    tables = []
    with pdfplumber.open(pdf_path) as pdf:
        for page in pdf.pages:
            tables.extend(page.extract_tables())

    print(f"총 {len(tables)}개 테이블 추출")

    # 파서 초기화
    parser = SectionParser()

    # 테이블 분류
    classified = parser.classify_tables(tables)

    print("\n=== 분류 결과 ===")
    for section, section_tables in classified.items():
        print(f"{section}: {len(section_tables)}개 테이블")

    # 교과학습발달상황 테이블 추출
    grade_tables = classified.get('교과학습발달상황', [])
    remark_tables = classified.get('세부능력및특기사항', [])

    # 교과학습발달상황 + 세특 테이블 합치기 (순서 유지 필요)
    # 실제로는 원본 테이블 순서대로 처리해야 함
    all_tables = grade_tables + remark_tables

    print(f"\n=== 교과학습발달상황 + 세특 raw ({len(all_tables)}개 테이블) ===")
    for i, table in enumerate(all_tables[:5]):  # 처음 5개만 출력
        print(f"\n[테이블 {i}] {len(table)} rows")
        for j, row in enumerate(table[:3]):  # 각 테이블의 처음 3개 row만
            print(f"  Row {j}: {row}")

    # 새로운 통합 파서 테스트 (원본 테이블 순서 유지)
    # classify_tables에서 분류된 테이블이 아닌 원본 테이블 사용
    # 교과학습발달상황 섹션부터 끝까지 추출
    grade_start_idx = None
    for i, table in enumerate(tables):
        first_row = ''.join(str(cell or '') for cell in table[0]) if table else ''
        if '교과학습발달상황' in first_row or '6.' in first_row and '교과' in first_row:
            grade_start_idx = i
            break

    if grade_start_idx is not None:
        grade_section_tables = tables[grade_start_idx:]
        print(f"\n교과학습발달상황 섹션부터 {len(grade_section_tables)}개 테이블")

        # 파싱 실행
        result = parser.parse_grades_and_remarks(grade_section_tables)

        # 요약 출력
        print("\n=== 파싱 결과 요약 ===")
        for section_name, grades_data in result.items():
            print(f"\n{section_name}:")
            for grade_key, type_data in grades_data.items():
                print(f"  {grade_key}:")
                for type_name, entries in type_data.items():
                    print(f"    {type_name}: {len(entries)}개")

        # 상세 결과 출력 (1학년 주요과목만)
        print("\n=== 1학년 주요과목 교과성적 (처음 5개) ===")
        main_grades = result.get("교과학습발달상황", {}).get("1학년", {}).get("주요", [])
        for entry in main_grades[:5]:
            print(json.dumps(entry, ensure_ascii=False))

        print("\n=== 1학년 주요과목 세특 (처음 3개) ===")
        main_remarks = result.get("세부능력및특기사항", {}).get("1학년", {}).get("주요", [])
        for entry in main_remarks[:3]:
            print(f"과목: {entry.get('과목')}")
            content = entry.get('내용', '')[:100]
            print(f"내용: {content}...")
            print()


if __name__ == '__main__':
    main()
