"""
독서활동상황 파서
"""
from typing import List, Dict, Any, Optional
import re


def parse_reading(tables: List[Dict[str, Any]]) -> Dict[str, Any]:
    """
    독서활동 테이블 파싱

    :param tables: 독서활동 관련 테이블 목록
    :return: 학년별 독서활동 데이터
    """
    result = {}

    for table_info in tables:
        rows = table_info['rows']
        parsed = _parse_reading_table(rows)
        for grade, data in parsed.items():
            if grade not in result:
                result[grade] = data
            else:
                # 같은 학년 데이터 병합
                result[grade].extend(data)

    return result


def _parse_reading_table(rows: List[List[str]]) -> Dict[str, Any]:
    """
    단일 독서활동 테이블 파싱

    테이블 구조:
    - 행 0: 헤더 (8. 독서활동상황)
    - 행 1: 컬럼 헤더 (학년, 과목 또는 영역, 독서 활동 상황)
    - 행 2+: 데이터
    """
    result = {}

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
            current_grade = f"{str(row[0]).strip()}학년"

        if not current_grade:
            continue

        if current_grade not in result:
            result[current_grade] = []

        # 데이터 파싱
        reading_data = _parse_reading_row(row)
        if reading_data:
            result[current_grade].extend(reading_data)

    return result


def _find_data_start(rows: List[List[str]]) -> Optional[int]:
    """데이터 시작 행 인덱스 찾기"""
    for idx, row in enumerate(rows):
        if not row:
            continue
        row_text = ''.join(str(cell) for cell in row if cell).replace(' ', '')
        # 컬럼 헤더 행 찾기
        if '과목' in row_text and '독서' in row_text:
            return idx + 1
        if '영역' in row_text and '독서' in row_text:
            return idx + 1
    return None


def _has_valid_data(row: List[str]) -> bool:
    """유효한 데이터가 있는지 확인"""
    valid_count = 0
    for cell in row:
        if cell and str(cell).strip() and str(cell).strip() not in ['', 'None']:
            if '해당' not in str(cell):
                valid_count += 1
    return valid_count >= 2


def _parse_reading_row(row: List[str]) -> List[Dict[str, str]]:
    """
    단일 행 파싱

    구조:
    - 학년(0), 과목(1), 독서(2)
    - 또는 줄바꿈으로 합쳐진 경우
    """
    result = []

    try:
        # None 필터링하고 유효한 값만 추출
        values = []
        for cell in row:
            if cell is None:
                continue
            val = str(cell).strip()
            if val:
                values.append(val)

        if len(values) < 2:
            return result

        # 학년 스킵
        start_idx = 0
        if values[0] in ['1', '2', '3']:
            start_idx = 1

        # 과목과 독서 분리
        if len(values) >= start_idx + 2:
            subjects_text = values[start_idx]
            readings_text = values[start_idx + 1] if start_idx + 1 < len(values) else ''

            # 줄바꿈으로 분리
            subjects = [s.strip() for s in subjects_text.split('\n') if s.strip()]
            readings = [r.strip() for r in readings_text.split('\n') if r.strip()]

            # 과목별 매핑
            for i, subject in enumerate(subjects):
                reading = readings[i] if i < len(readings) else ''
                if subject or reading:
                    result.append({
                        '과목': _clean_text(subject),
                        '독서': _clean_text(reading)
                    })

        elif len(values) == start_idx + 1:
            # 모든 데이터가 한 셀에 있는 경우
            all_text = values[start_idx]
            # 과목명: 독서내용 패턴 파싱
            pattern = r'([가-힣A-Za-z]+)\s*[:：]\s*(.+?)(?=(?:[가-힣A-Za-z]+\s*[:：])|$)'
            matches = re.findall(pattern, all_text, re.DOTALL)
            for subject, reading in matches:
                result.append({
                    '과목': _clean_text(subject),
                    '독서': _clean_text(reading)
                })

        return result

    except Exception:
        return result


def _clean_text(text: str) -> str:
    """텍스트 정리"""
    if not text:
        return ""
    # 줄바꿈을 공백으로 변환
    text = text.replace('\n', ' ').replace('\r', '')
    # 연속 공백 제거
    text = re.sub(r'\s+', ' ', text)
    return text.strip()
