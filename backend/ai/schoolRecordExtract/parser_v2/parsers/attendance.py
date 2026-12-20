"""
출결상황 파서
"""
from typing import List, Dict, Any, Optional
import re


def parse_attendance(tables: List[Dict[str, Any]]) -> Dict[str, Any]:
    """
    출결상황 테이블 파싱

    :param tables: 출결 관련 테이블 목록
    :return: 학년별 출결 데이터
    """
    result = {}

    for table_info in tables:
        rows = table_info['rows']
        parsed = _parse_attendance_table(rows)
        for grade, data in parsed.items():
            if grade not in result:
                result[grade] = data

    return result


def _parse_attendance_table(rows: List[List[str]]) -> Dict[str, Any]:
    """
    단일 출결 테이블 파싱

    PyMuPDF 추출 시 여러 학년이 한 셀에 공백으로 합쳐짐:
    행1: ['1 2', '192 190', ...] - 1학년, 2학년
    행2: ['2 3', '190 62', ...]  - 2학년, 3학년 (중복)

    모든 데이터 행을 순회하며 각 학년 데이터 추출
    """
    result = {}

    # 데이터 행 찾기
    data_start_idx = _find_data_start(rows)
    if data_start_idx is None:
        return result

    # 모든 데이터 행 순회
    for data_row in rows[data_start_idx:]:
        if not data_row or not data_row[0]:
            continue

        first_cell = str(data_row[0]).strip()
        grade_list = [g for g in first_cell.split() if g in ['1', '2', '3']]

        if not grade_list:
            continue

        # None이 아닌 값들만 추출
        values = [str(cell).strip() if cell is not None else '' for cell in data_row]

        # 각 학년별로 데이터 추출 (중복 학년은 첫 번째 값 유지)
        for idx, grade in enumerate(grade_list):
            grade_key = f"{grade}학년"
            if grade_key not in result:
                result[grade_key] = _extract_grade_at_index(values, idx)

    return result


def _find_data_start(rows: List[List[str]]) -> Optional[int]:
    """데이터 시작 행 찾기 (질병/미인정/기타 헤더 다음)"""
    for idx, row in enumerate(rows):
        if not row:
            continue
        row_text = ''.join(str(cell) for cell in row if cell)
        if '질병' in row_text and '미인정' in row_text:
            return idx + 1
    return None


def _extract_grade_at_index(values: List[str], idx: int) -> Dict[str, Any]:
    """values 리스트에서 idx번째 값들을 추출하여 출결 데이터 구성"""

    def get_val(col_idx: int) -> str:
        """컬럼에서 idx번째 값 추출"""
        if col_idx >= len(values):
            return ''
        parts = values[col_idx].split()
        if idx < len(parts):
            return parts[idx]
        return parts[0] if parts else ''

    def to_int(val: str) -> int:
        """정수 변환 (. → 0)"""
        if val in ['.', '', 'None']:
            return 0
        nums = re.findall(r'\d+', val)
        return int(nums[0]) if nums else 0

    # 컬럼 순서: 학년(0), 수업일수(1), 결석(2-4), 지각(5-7), 조퇴(8-10), 결과(11-13), 특기사항(14)
    return {
        '수업일수': to_int(get_val(1)),
        '결석': {
            '질병': to_int(get_val(2)),
            '미인정': to_int(get_val(3)),
            '기타': to_int(get_val(4)),
        },
        '지각': {
            '질병': to_int(get_val(5)),
            '미인정': to_int(get_val(6)),
            '기타': to_int(get_val(7)),
        },
        '조퇴': {
            '질병': to_int(get_val(8)),
            '미인정': to_int(get_val(9)),
            '기타': to_int(get_val(10)),
        },
        '결과': {
            '질병': to_int(get_val(11)),
            '미인정': to_int(get_val(12)),
            '기타': to_int(get_val(13)),
        },
        '특기사항': _get_remark(values, idx),
    }


def _get_remark(values: List[str], idx: int) -> str:
    """특기사항 추출 (마지막 컬럼)"""
    if len(values) <= 14:
        return ''
    remark = values[14]
    if not remark:
        return ''
    # 특기사항은 공백 분리가 아닌 전체 텍스트일 수 있음
    # 1학년만 특기사항이 있는 경우가 많음
    if idx == 0:
        return remark.replace('\n', ' ').strip()
    return ''
