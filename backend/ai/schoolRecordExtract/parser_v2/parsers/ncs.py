"""
국가직무능력표준(NCS) 이수상황 파서
"""
from typing import List, Dict, Any, Optional
import re


def parse_ncs(tables: List[Dict[str, Any]]) -> List[Dict[str, Any]]:
    """
    NCS 이수상황 테이블 파싱

    :param tables: NCS 관련 테이블 목록
    :return: NCS 이수 배열
    """
    result = []

    for table_info in tables:
        rows = table_info['rows']
        parsed = _parse_ncs_table(rows)
        result.extend(parsed)

    return result


def _parse_ncs_table(rows: List[List[str]]) -> List[Dict[str, Any]]:
    """
    단일 NCS 테이블 파싱

    테이블 구조:
    - 행 0: 헤더 (<국가직무능력표준 이수상황>)
    - 행 1: 컬럼 헤더 (학년, 학기, 세분류, 능력단위, 이수시간, 원점수, 성취도, 비고)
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

        # 빈 데이터 행 무시
        if not _has_valid_data(row):
            continue

        # 학년 추출
        if row[0] and str(row[0]).strip() in ['1', '2', '3']:
            current_grade = int(str(row[0]).strip())

        # 데이터 파싱
        ncs_data = _parse_ncs_row(row, current_grade)
        if ncs_data:
            result.append(ncs_data)

    return result


def _find_data_start(rows: List[List[str]]) -> Optional[int]:
    """데이터 시작 행 인덱스 찾기"""
    for idx, row in enumerate(rows):
        if not row:
            continue
        row_text = ''.join(str(cell) for cell in row if cell).replace(' ', '')
        # 컬럼 헤더 행 찾기
        if '학년' in row_text and '학기' in row_text and '세분류' in row_text:
            return idx + 1
    return None


def _has_valid_data(row: List[str]) -> bool:
    """유효한 데이터가 있는지 확인"""
    valid_count = 0
    for cell in row:
        if cell and str(cell).strip() and str(cell).strip() not in ['', 'None']:
            if '해당' not in str(cell):
                valid_count += 1
    return valid_count >= 3


def _parse_ncs_row(row: List[str], current_grade: Optional[int]) -> Optional[Dict[str, Any]]:
    """단일 행 파싱"""
    try:
        # None 필터링하고 유효한 값만 추출
        values = []
        for cell in row:
            if cell is None:
                continue
            val = str(cell).strip()
            values.append(val)

        # 최소 필요한 데이터가 있는지 확인
        if len(values) < 4:
            return None

        result = {
            '학년': current_grade,
            '학기': None,
            '세분류': '',
            '능력단위': '',
            '이수시간': 0,
            '원점수': 0,
            '성취도': '',
            '비고': '',
        }

        # 위치 기반 매핑
        idx = 0
        for val in values:
            if not val:
                idx += 1
                continue

            # 학년
            if val in ['1', '2', '3'] and idx == 0:
                result['학년'] = int(val)
                idx += 1
                continue

            # 학기
            if val in ['1', '2'] and idx <= 1:
                result['학기'] = int(val)
                idx += 1
                continue

            # 성취도 (A, B, C)
            if val in ['A', 'B', 'C', 'D', 'E']:
                result['성취도'] = val
                continue

            # 숫자 값 (이수시간, 원점수)
            # 줄바꿈으로 분리된 경우 마지막 값 사용
            if '\n' in val:
                parts = val.split('\n')
                numbers = [p.strip() for p in parts if p.strip().isdigit()]
                if numbers:
                    val = numbers[-1]

            if val.isdigit():
                num = int(val)
                if result['이수시간'] == 0:
                    result['이수시간'] = num
                elif result['원점수'] == 0:
                    result['원점수'] = num
                continue

            # 비고 ([실무과목] 패턴)
            if '[실무과목]' in val or '실무과목' in val:
                result['비고'] = _clean_text(val)
                continue

            # 능력단위 (코드 포함)
            if re.search(r'\d{6,}', val) or '_' in val:
                result['능력단위'] = _clean_text(val)
                continue

            # 세분류
            if not result['세분류'] and len(val) > 2:
                result['세분류'] = _clean_text(val)

        # 세분류나 능력단위가 없으면 유효하지 않은 데이터
        if not result['세분류'] and not result['능력단위']:
            return None

        return result

    except Exception:
        return None


def _clean_text(text: str) -> str:
    """텍스트 정리"""
    if not text:
        return ""
    text = text.replace('\n', ' ').replace('\r', '')
    text = text.replace('_', '')
    text = re.sub(r'\s+', ' ', text)
    return text.strip()
