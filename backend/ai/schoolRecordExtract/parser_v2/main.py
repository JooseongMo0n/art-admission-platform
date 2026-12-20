"""
학교생활기록부 PDF 파서 v2 메인 모듈
"""
import json
import sys
from typing import Dict, Any

from .extractor import PDFExtractor
from .section_identifier import SectionType, group_tables_by_section

from .parsers.attendance import parse_attendance
from .parsers.award import parse_award
from .parsers.qualification import parse_qualification
from .parsers.ncs import parse_ncs
from .parsers.creative import parse_creative
from .parsers.volunteer import parse_volunteer
from .parsers.score import parse_scores
from .parsers.ability import parse_ability
from .parsers.reading import parse_reading
from .parsers.character import parse_character


def parse_school_record(pdf_path: str) -> Dict[str, Any]:
    """
    학교생활기록부 PDF 파싱

    :param pdf_path: PDF 파일 경로
    :return: 파싱된 데이터
    """
    # 1. PDF에서 테이블 추출
    extractor = PDFExtractor()
    tables = extractor.extract_tables_with_metadata(pdf_path)

    # 2. 섹션별로 그룹화
    grouped = group_tables_by_section(tables)

    # 3. 섹션별 파싱
    result = {
        '출결상황': {},
        '수상경력': [],
        '자격증': [],
        'NCS이수상황': [],
        '창의적체험활동': {},
        '봉사활동': {},
        '성적': {},
        '세부능력및특기사항': {},
        '독서활동': {},
        '행동특성및종합의견': {}
    }

    # 출결상황
    if grouped[SectionType.ATTENDANCE]:
        result['출결상황'] = parse_attendance(grouped[SectionType.ATTENDANCE])

    # 수상경력
    if grouped[SectionType.AWARD]:
        result['수상경력'] = parse_award(grouped[SectionType.AWARD])

    # 자격증
    if grouped[SectionType.QUALIFICATION]:
        result['자격증'] = parse_qualification(grouped[SectionType.QUALIFICATION])

    # NCS 이수상황
    if grouped[SectionType.NCS]:
        result['NCS이수상황'] = parse_ncs(grouped[SectionType.NCS])

    # 창의적 체험활동
    if grouped[SectionType.CREATIVE]:
        result['창의적체험활동'] = parse_creative(grouped[SectionType.CREATIVE])

    # 봉사활동
    if grouped[SectionType.VOLUNTEER]:
        result['봉사활동'] = parse_volunteer(grouped[SectionType.VOLUNTEER])

    # 성적 (주요과목, 진로선택, 체육예술)
    result['성적'] = parse_scores(
        main_tables=grouped[SectionType.SCORE_MAIN],
        career_tables=grouped[SectionType.SCORE_CAREER],
        physical_art_tables=grouped[SectionType.SCORE_PHYSICAL_ART],
        grade_markers=grouped[SectionType.GRADE_MARKER]
    )

    # 세부능력 및 특기사항
    if grouped[SectionType.ABILITY]:
        result['세부능력및특기사항'] = parse_ability(grouped[SectionType.ABILITY])

    # 독서활동
    if grouped[SectionType.READING]:
        result['독서활동'] = parse_reading(grouped[SectionType.READING])

    # 행동특성 및 종합의견
    if grouped[SectionType.CHARACTER]:
        result['행동특성및종합의견'] = parse_character(grouped[SectionType.CHARACTER])

    return result


def main():
    """CLI 엔트리포인트"""
    if len(sys.argv) < 2:
        print("Usage: python -m parser_v2.main <pdf_path>")
        sys.exit(1)

    pdf_path = sys.argv[1]

    try:
        result = parse_school_record(pdf_path)
        print(json.dumps(result, ensure_ascii=False, indent=2))
    except Exception as e:
        print(f"Error: {e}", file=sys.stderr)
        sys.exit(1)


if __name__ == "__main__":
    main()
