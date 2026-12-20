"""
자격증 파서
"""
from typing import List, Dict, Any, Optional
import re


def parse_qualification(tables: List[Dict[str, Any]]) -> List[Dict[str, Any]]:
    """
    자격증 테이블 파싱

    :param tables: 자격증 관련 테이블 목록
    :return: 자격증 배열
    """
    result = []

    for table_info in tables:
        rows = table_info['rows']
        parsed = _parse_qualification_table(rows)
        result.extend(parsed)

    return result


def _parse_qualification_table(rows: List[List[str]]) -> List[Dict[str, Any]]:
    """
    단일 자격증 테이블 파싱

    테이블 구조:
    - 행 0: 헤더 (4. 자격증 및 인증 취득상황)
    - 행 1: 부제목 (<자격증 및 인증 취득상황>)
    - 행 2: 컬럼 헤더 (구분, 명칭, 번호, 취득연월일, 발급기관)
    - 행 3+: 데이터
    """
    result = []

    # 데이터 행 찾기
    data_start_idx = _find_data_start(rows)
    if data_start_idx is None:
        return result

    for row in rows[data_start_idx:]:
        if not row:
            continue

        # 빈 데이터 행 무시
        if not _has_valid_data(row):
            continue

        # 데이터 파싱
        qual_data = _parse_qualification_row(row)
        if qual_data:
            result.append(qual_data)

    return result


def _find_data_start(rows: List[List[str]]) -> Optional[int]:
    """데이터 시작 행 인덱스 찾기"""
    for idx, row in enumerate(rows):
        if not row:
            continue
        row_text = ''.join(str(cell) for cell in row if cell).replace(' ', '')
        # 컬럼 헤더 행 찾기
        if '구분' in row_text and ('명칭' in row_text or '종류' in row_text):
            return idx + 1
    return None


def _has_valid_data(row: List[str]) -> bool:
    """유효한 데이터가 있는지 확인"""
    for cell in row:
        if cell and str(cell).strip() and str(cell).strip() not in ['', 'None']:
            return True
    return False


def _parse_qualification_row(row: List[str]) -> Optional[Dict[str, Any]]:
    """단일 행 파싱"""
    try:
        # None 필터링하고 유효한 값만 추출
        values = []
        for cell in row:
            if cell is None:
                continue
            val = str(cell).strip()
            values.append(val)

        # 빈 데이터 확인
        non_empty = [v for v in values if v]
        if len(non_empty) < 2:
            return None

        result = {
            '구분': '',
            '명칭': '',
            '번호': '',
            '취득연월일': '',
            '발급기관': '',
        }

        # 위치 기반 매핑 (일반적인 순서)
        for val in values:
            if not val:
                continue

            # 구분 (자격증, 인증 등)
            if val in ['자격증', '인증'] and not result['구분']:
                result['구분'] = val
            # 날짜 패턴
            elif re.match(r'\d{4}\.\d{2}\.\d{2}', val):
                result['취득연월일'] = val
            # 발급기관 패턴
            elif '본부' in val or '협회' in val or '원' in val or '부' in val:
                result['발급기관'] = val
            # 번호 패턴 (영문+숫자 조합)
            elif re.search(r'[A-Z0-9]{5,}', val):
                result['번호'] = val
            # 나머지는 명칭
            elif not result['명칭']:
                result['명칭'] = _clean_text(val)

        # 명칭이 없으면 유효하지 않은 데이터
        if not result['명칭']:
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
