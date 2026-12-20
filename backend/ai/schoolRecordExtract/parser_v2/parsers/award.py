"""
수상경력 파서
"""
from typing import List, Dict, Any, Optional
import re


def parse_award(tables: List[Dict[str, Any]]) -> List[Dict[str, Any]]:
    """
    수상경력 테이블 파싱

    :param tables: 수상경력 관련 테이블 목록
    :return: 수상경력 배열
    """
    result = []

    for table_info in tables:
        rows = table_info['rows']
        parsed = _parse_award_table(rows)
        result.extend(parsed)

    return result


def _parse_award_table(rows: List[List[str]]) -> List[Dict[str, Any]]:
    """
    단일 수상경력 테이블 파싱

    테이블 구조:
    - 행 0: 헤더 (3. 수 상 경 력)
    - 행 1: 컬럼 헤더 (학년(학기), 수상명, 등급(위), 수상연월일, 수여기관, 참가대상)
    - 행 2+: 데이터
    """
    result = []

    # 데이터 행 찾기
    data_start_idx = _find_data_start(rows)
    if data_start_idx is None:
        return result

    current_grade = None

    for row in rows[data_start_idx:]:
        if not row:
            continue

        # "해당 사항 없음" 체크
        row_text = ''.join(str(cell) for cell in row if cell)
        if '해당' in row_text and '없음' in row_text:
            continue

        # 이수단위 합계 등 무시
        if row[0] and '합계' in str(row[0]):
            continue

        # 학년/학기 추출
        grade, semester = _extract_grade_semester(row, current_grade)
        if grade:
            current_grade = grade

        # 빈 데이터 행 무시
        if not _has_valid_data(row):
            continue

        # 데이터 파싱
        award_data = _parse_award_row(row, current_grade, semester)
        if award_data:
            result.append(award_data)

    return result


def _find_data_start(rows: List[List[str]]) -> Optional[int]:
    """데이터 시작 행 인덱스 찾기"""
    for idx, row in enumerate(rows):
        if not row:
            continue
        first_cell = str(row[0]).strip() if row[0] else ''
        # 학년(1, 2, 3) 또는 빈 셀로 시작하는 데이터 행 찾기
        if first_cell in ['1', '2', '3']:
            return idx
        # 헤더 행 다음이 데이터
        row_text = ''.join(str(cell) for cell in row if cell)
        if '학년' in row_text and '학기' in row_text:
            return idx + 1
    return None


def _extract_grade_semester(row: List[str], current_grade: Optional[int]) -> tuple:
    """학년과 학기 추출"""
    grade = current_grade
    semester = None

    if row[0]:
        first_cell = str(row[0]).strip()
        if first_cell in ['1', '2', '3']:
            grade = int(first_cell)

    # 학기는 보통 두 번째 컬럼에 있음
    if len(row) > 1 and row[1]:
        second_cell = str(row[1]).strip()
        if second_cell in ['1', '2']:
            semester = int(second_cell)

    return grade, semester


def _has_valid_data(row: List[str]) -> bool:
    """유효한 데이터가 있는지 확인"""
    # 학년/학기 제외한 나머지 셀에 데이터가 있는지
    for idx, cell in enumerate(row):
        if idx < 2:  # 학년, 학기 컬럼 제외
            continue
        if cell and str(cell).strip() and str(cell).strip() not in ['', 'None']:
            # 해당 사항 없음은 유효하지 않음
            if '해당' not in str(cell):
                return True
    return False


def _parse_award_row(row: List[str], grade: Optional[int], semester: Optional[int]) -> Optional[Dict[str, Any]]:
    """단일 행 파싱"""
    try:
        # None 필터링하고 유효한 값만 추출
        values = []
        for cell in row:
            if cell is None:
                continue
            val = str(cell).strip()
            if val:
                values.append(val)

        # 최소 필요한 데이터가 있는지 확인
        if len(values) < 3:
            return None

        # 값 매핑 (컬럼 개수에 따라 조정)
        # 일반적인 순서: 학년, 학기, 수상명, 등급, 수상연월일, 수여기관, 참가대상
        result = {
            '학년': grade,
            '학기': semester,
            '수상명': '',
            '등급': '',
            '수상연월일': '',
            '수여기관': '',
            '참가대상': '',
        }

        # 값 할당 (위치 기반)
        idx = 0
        for val in values:
            # 학년/학기 값은 건너뛰기
            if val in ['1', '2', '3'] and idx == 0:
                idx += 1
                continue
            if val in ['1', '2'] and idx == 1:
                idx += 1
                continue

            # 날짜 패턴 확인
            if re.match(r'\d{4}\.\d{2}\.\d{2}', val):
                result['수상연월일'] = val
            # 등급 패턴 확인 (괄호 포함)
            elif '(' in val and ('위' in val or '상' in val or '등' in val):
                result['등급'] = val
            # 기관명 패턴 확인
            elif '장' in val or '교장' in val or '교육' in val:
                result['수여기관'] = val
            # 참가대상 패턴 확인
            elif '명' in val or '학년' in val or '전교생' in val or '수강자' in val:
                result['참가대상'] = _clean_text(val)
            # 나머지는 수상명으로
            elif not result['수상명']:
                result['수상명'] = val

        # 수상명이 없으면 유효하지 않은 데이터
        if not result['수상명']:
            return None

        return result

    except Exception:
        return None


def _clean_text(text: str) -> str:
    """텍스트 정리"""
    if not text:
        return ""
    text = text.replace('\n', ' ').replace('\r', '')
    text = re.sub(r'\s+', ' ', text)
    return text.strip()
