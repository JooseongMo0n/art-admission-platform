"""
행동특성 및 종합의견 파서
"""
from typing import List, Dict, Any, Optional
import re


def parse_character(tables: List[Dict[str, Any]]) -> Dict[str, str]:
    """
    행동특성 및 종합의견 테이블 파싱

    :param tables: 행동특성 관련 테이블 목록
    :return: 학년별 행동특성 데이터
    """
    result = {}

    for table_info in tables:
        rows = table_info['rows']
        parsed = _parse_character_table(rows)
        for grade, text in parsed.items():
            if grade not in result:
                result[grade] = text
            else:
                # 페이지 분리된 텍스트 병합
                existing = result[grade]
                if text and text not in existing:
                    result[grade] = existing + ' ' + text

    # 텍스트 정리
    for grade in result:
        result[grade] = _clean_text(result[grade])

    return result


def _parse_character_table(rows: List[List[str]]) -> Dict[str, str]:
    """
    단일 행동특성 테이블 파싱

    테이블 구조:
    - 행 0: 헤더 (9. 행 동 특 성 및 종 합 의 견)
    - 행 1: 컬럼 헤더 (학년, 행동특성 및 종합의견)
    - 행 2+: 데이터
    """
    result = {}

    # 데이터 행 찾기
    data_start_idx = _find_data_start(rows)
    if data_start_idx is None:
        data_start_idx = 0

    current_grade = None

    for row in rows[data_start_idx:]:
        if not row:
            continue

        # "해당 사항 없음" 체크
        row_text = ''.join(str(cell) for cell in row if cell)
        if '해당' in row_text and '없음' in row_text:
            continue

        # 헤더 행 스킵
        if '행동특성' in row_text and '종합의견' in row_text and '학년' in row_text:
            continue

        # 빈 데이터 행 무시
        if not _has_valid_data(row):
            continue

        # 학년 추출
        first_cell = str(row[0]).strip() if row[0] else ''

        if first_cell in ['1', '2', '3']:
            current_grade = f"{first_cell}학년"
        elif first_cell == '' and current_grade:
            # 빈 학년 = 이전 학년 텍스트에 병합
            pass
        elif not current_grade:
            # 첫 번째 셀에서 학년 찾기
            for cell in row:
                if cell:
                    cell_str = str(cell).strip()
                    if cell_str.startswith('1') and '학년' not in cell_str[:5]:
                        current_grade = '1학년'
                        break
                    elif cell_str.startswith('2') and '학년' not in cell_str[:5]:
                        current_grade = '2학년'
                        break
                    elif cell_str.startswith('3') and '학년' not in cell_str[:5]:
                        current_grade = '3학년'
                        break

        if not current_grade:
            continue

        # 데이터 파싱
        text = _parse_character_row(row)
        if text:
            if current_grade not in result:
                result[current_grade] = text
            else:
                # 텍스트 병합 (페이지 분리)
                existing = result[current_grade]
                if text not in existing:
                    # 소문자/조사로 시작하면 이어붙이기
                    if _should_merge(existing, text):
                        result[current_grade] = existing + text
                    else:
                        result[current_grade] = existing + ' ' + text

    return result


def _find_data_start(rows: List[List[str]]) -> Optional[int]:
    """데이터 시작 행 인덱스 찾기"""
    for idx, row in enumerate(rows):
        if not row:
            continue
        row_text = ''.join(str(cell) for cell in row if cell).replace(' ', '')
        # 컬럼 헤더 행 찾기
        if '학년' in row_text and '행동특성' in row_text:
            return idx + 1
        if '학년' in row_text and '종합의견' in row_text:
            return idx + 1
    return None


def _has_valid_data(row: List[str]) -> bool:
    """유효한 데이터가 있는지 확인"""
    for cell in row:
        if cell and str(cell).strip() and str(cell).strip() not in ['', 'None']:
            if '해당' not in str(cell) and len(str(cell).strip()) > 3:
                return True
    return False


def _parse_character_row(row: List[str]) -> str:
    """단일 행 파싱"""
    try:
        texts = []
        for idx, cell in enumerate(row):
            if cell is None:
                continue
            cell_str = str(cell).strip()
            if not cell_str:
                continue

            # 학년(첫 번째 셀)은 스킵 (1, 2, 3만)
            if idx == 0 and cell_str in ['1', '2', '3']:
                continue

            # 헤더 텍스트 스킵
            if '행동특성' in cell_str or '종합의견' in cell_str:
                continue

            texts.append(cell_str)

        return ' '.join(texts)

    except Exception:
        return ''


def _should_merge(existing: str, new_text: str) -> bool:
    """
    텍스트를 이어붙여야 하는지 판단

    - 기존 텍스트가 마침표/문장부호로 끝나지 않음
    - 새 텍스트가 소문자/조사로 시작
    """
    if not existing or not new_text:
        return False

    # 기존 텍스트가 완전한 문장인지
    existing = existing.rstrip()
    if existing.endswith(('.', '!', '?', '。')):
        return False

    # 새 텍스트가 연결되어야 하는지
    # 조사/어미로 시작하면 이어붙이기
    connectors = ['이', '가', '을', '를', '은', '는', '에', '에서', '으로', '로', '와', '과', '고', '며', '면서']
    first_char = new_text.lstrip()[0] if new_text.strip() else ''

    for conn in connectors:
        if new_text.strip().startswith(conn):
            return True

    return False


def _clean_text(text: str) -> str:
    """텍스트 정리"""
    if not text:
        return ""
    # 줄바꿈을 공백으로 변환
    text = text.replace('\n', ' ').replace('\r', '')
    # 연속 공백 제거
    text = re.sub(r'\s+', ' ', text)
    return text.strip()
