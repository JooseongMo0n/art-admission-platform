#!/usr/bin/env python3
"""
생기부 PDF 추출 CLI 인터페이스 (하이브리드: text_parser + section_parser)
- 출결, 창체, 봉사, 행동특성: text_parser (pdftext 기반)
- 성적, 세부능력: section_parser (pdfplumber 기반, 더 정확)

Usage: python main_v2.py <pdf_path>
Output: JSON (stdout)
"""

import sys
import json
import os
import warnings

warnings.filterwarnings("ignore")
os.environ["PYMUPDF_QUIET"] = "1"

# text_parser 사용 (출결, 창체, 봉사 등)
from text_based.text_parser import TextParser

# section_parser 사용 (성적, 세부능력)
import pdfplumber
from section_parser import SectionParser


def extract_with_section_parser(pdf_path: str) -> dict:
    """section_parser로 전체 데이터 추출 (테이블 기반, 더 정확)"""
    tables = []
    with pdfplumber.open(pdf_path) as pdf:
        for page in pdf.pages:
            tables.extend(page.extract_tables())

    parser = SectionParser()

    # 테이블 분류
    classified = parser.classify_tables(tables)

    result = {
        "교과학습발달상황": {},
        "세부능력및특기사항": {},
        "창의적체험활동": [],
        "희망분야": []
    }

    # 창의적체험활동 파싱
    creative_tables = classified.get('창의적체험활동', [])
    if creative_tables:
        creative_result = parser.parse_creative(creative_tables)
        result["창의적체험활동"] = creative_result.get("창의적체험활동", [])
        result["희망분야"] = creative_result.get("희망분야", [])

    # 교과학습발달상황 섹션 시작 찾기 (세특과 함께 파싱 필요)
    grade_start_idx = None
    for i, table in enumerate(tables):
        first_row = ''.join(str(cell or '') for cell in table[0]) if table else ''
        if '교과학습발달상황' in first_row or ('6.' in first_row and '교과' in first_row):
            grade_start_idx = i
            break

    if grade_start_idx is not None:
        grade_section_tables = tables[grade_start_idx:]
        grades_result = parser.parse_grades_and_remarks(grade_section_tables)
        result["교과학습발달상황"] = grades_result.get("교과학습발달상황", {})
        result["세부능력및특기사항"] = grades_result.get("세부능력및특기사항", {})

    return result


def convert_scores(raw_grades: dict) -> dict:
    """
    성적을 프론트엔드 형식으로 변환
    Input: {"교과학습발달상황": {"1학년": {"주요": [...], "진로": [...], "체육예술": [...]}}}
    Output: {"1학년": {"일반": [...], "진로": [...], "체육예술": [...]}}
    """
    grades_data = raw_grades.get("교과학습발달상황", {})
    result = {
        "1학년": {"일반": [], "진로": [], "체육예술": []},
        "2학년": {"일반": [], "진로": [], "체육예술": []},
        "3학년": {"일반": [], "진로": [], "체육예술": []}
    }

    for grade_key, grade_data in grades_data.items():
        if grade_key not in result:
            continue

        # 주요 과목 -> 일반
        for s in grade_data.get("주요", []):
            result[grade_key]["일반"].append({
                "학기": s.get("학기", 1),
                "교과": s.get("교과", ""),
                "과목": s.get("과목", ""),
                "단위수": s.get("단위수", 0),
                "원점수": s.get("원점수", 0),
                "과목평균": s.get("과목평균", 0),
                "표준편차": s.get("표준편차", 0),
                "성취도": s.get("성취도", ""),
                "수강자수": s.get("수강자수", 0),
                "석차등급": s.get("석차등급"),
            })

        # 진로 선택 과목
        for s in grade_data.get("진로", []):
            result[grade_key]["진로"].append({
                "학기": s.get("학기", 1),
                "교과": s.get("교과", ""),
                "과목": s.get("과목", ""),
                "단위수": s.get("단위수", 0),
                "원점수": s.get("원점수", 0),
                "과목평균": s.get("과목평균", 0),
                "표준편차": s.get("표준편차", 0),
                "성취도": s.get("성취도", ""),
                "수강자수": s.get("수강자수", 0),
                "성취도비율": s.get("성취도별분포비율", ""),
            })

        # 체육/예술 과목
        for s in grade_data.get("체육예술", []):
            result[grade_key]["체육예술"].append({
                "학기": s.get("학기", 1),
                "교과": s.get("교과", ""),
                "과목": s.get("과목", ""),
                "단위수": s.get("단위수", 0),
                "성취도": s.get("성취도", ""),
            })

    return result


def convert_creative(raw_creative: list, raw_wishes: list) -> dict:
    """
    창의적체험활동을 프론트엔드 형식으로 변환
    Input: [{"학년": 1, "영역": "자율", "시간": 34, "특기사항": "..."}, ...]
    Output: {"1학년": {"자율활동": {"시간": 34, "특기사항": "..."}, ...}, ...}
    """
    result = {
        "1학년": {
            "자율활동": {"시간": 0, "특기사항": ""},
            "동아리활동": {"시간": 0, "특기사항": "", "자율동아리": ""},
            "진로활동": {"시간": 0, "특기사항": "", "희망분야": ""}
        },
        "2학년": {
            "자율활동": {"시간": 0, "특기사항": ""},
            "동아리활동": {"시간": 0, "특기사항": "", "자율동아리": ""},
            "진로활동": {"시간": 0, "특기사항": "", "희망분야": ""}
        },
        "3학년": {
            "자율활동": {"시간": 0, "특기사항": ""},
            "동아리활동": {"시간": 0, "특기사항": "", "자율동아리": ""},
            "진로활동": {"시간": 0, "특기사항": "", "희망분야": ""}
        }
    }

    # 영역명 매핑
    area_map = {
        "자율": "자율활동",
        "동아리": "동아리활동",
        "진로": "진로활동"
    }

    for activity in raw_creative:
        grade = activity.get("학년", 0)
        area = activity.get("영역", "")
        hours = activity.get("시간", 0)
        content = activity.get("특기사항", "")

        grade_key = f"{grade}학년"
        area_key = area_map.get(area, "")

        if grade_key in result and area_key:
            result[grade_key][area_key]["시간"] = hours
            result[grade_key][area_key]["특기사항"] = content

    # 희망분야 추가
    for wish in raw_wishes:
        grade = wish.get("학년", 0)
        wish_value = wish.get("희망분야", "")
        grade_key = f"{grade}학년"
        if grade_key in result:
            result[grade_key]["진로활동"]["희망분야"] = wish_value

    return result


def convert_ability(raw_grades: dict) -> dict:
    """
    세부능력을 카테고리별로 분류하여 변환
    Input: {"세부능력및특기사항": {"1학년": {"주요": [...], "진로": [...], "체육예술": [...]}}}
    Output: {
        "1": {"일반": {과목명: 내용}, "진로": {...}, "체육예술": {...}},
        "2": {...},
        "3": {...}
    }
    """
    remarks_data = raw_grades.get("세부능력및특기사항", {})
    result = {
        "1": {"일반": {}, "진로": {}, "체육예술": {}},
        "2": {"일반": {}, "진로": {}, "체육예술": {}},
        "3": {"일반": {}, "진로": {}, "체육예술": {}}
    }
    grade_map = {"1학년": "1", "2학년": "2", "3학년": "3"}
    category_map = {"주요": "일반", "진로": "진로", "체육예술": "체육예술"}

    for grade_key, grade_data in remarks_data.items():
        grade_num = grade_map.get(grade_key)
        if not grade_num:
            continue

        for remark_type in ["주요", "진로", "체육예술"]:
            category = category_map[remark_type]
            for r in grade_data.get(remark_type, []):
                subject = r.get("과목", "")
                content = r.get("내용", "")
                if subject and content:
                    if subject in result[grade_num][category]:
                        result[grade_num][category][subject] += " " + content
                    else:
                        result[grade_num][category][subject] = content

    return result


def extract_student_record(pdf_path: str) -> dict:
    """생기부 PDF에서 전체 데이터 추출 (하이브리드 방식)"""

    # 1. text_parser로 기본 데이터 추출 (출결, 수상, 봉사, 행동특성 등)
    text_parser = TextParser()
    text_result = text_parser.parse(pdf_path)

    # 2. section_parser로 성적/세부능력/창체 추출 (테이블 기반, 더 정확)
    section_result = extract_with_section_parser(pdf_path)

    # 3. 결과 합성 (section_parser 결과 우선)
    result = {
        "attendance": text_result.get("attendance", {}),
        "award": text_result.get("award", []),
        "qualification": text_result.get("qualification", []),
        "ncs": text_result.get("ncs", []),
        # 창체는 section_parser 결과 사용 (더 정확)
        "creative": convert_creative(
            section_result.get("창의적체험활동", []),
            section_result.get("희망분야", [])
        ),
        "volunteer": text_result.get("volunteer", []),
        "book": text_result.get("book", {}),
        "character": text_result.get("character", {}),
        # 성적/세부능력은 section_parser 결과 사용
        "scores": convert_scores(section_result),
        "ability": convert_ability(section_result),
    }

    return result


def save_result(output: dict):
    """결과를 JSON 파일로 저장하고 파일 경로 출력 (인코딩 깨짐 방지)"""
    import uuid
    temp_dir = os.path.join(os.path.dirname(__file__), 'temp')
    os.makedirs(temp_dir, exist_ok=True)
    output_path = os.path.join(temp_dir, f'result_{uuid.uuid4().hex}.json')

    with open(output_path, 'w', encoding='utf-8') as f:
        json.dump(output, f, ensure_ascii=False, indent=2)

    # 파일 경로만 stdout으로 출력
    print(output_path)


def main():
    if len(sys.argv) < 2:
        save_result({
            "success": False,
            "error": "PDF 파일 경로가 필요합니다."
        })
        sys.exit(1)

    pdf_path = sys.argv[1]

    try:
        result = extract_student_record(pdf_path)
        save_result({"success": True, "data": result})
    except FileNotFoundError:
        save_result({
            "success": False,
            "error": f"파일을 찾을 수 없습니다: {pdf_path}"
        })
        sys.exit(1)
    except Exception as e:
        import traceback
        traceback.print_exc(file=sys.stderr)
        save_result({
            "success": False,
            "error": f"처리 중 오류가 발생했습니다: {str(e)}"
        })
        sys.exit(1)


if __name__ == '__main__':
    main()
