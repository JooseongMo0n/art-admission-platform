"""
봉사활동실적 파서
"""
from typing import List, Dict, Any, Optional
import re


def parse_volunteer(tables: List[Dict[str, Any]]) -> Dict[str, Any]:
    """
    봉사활동 테이블 파싱

    :param tables: 봉사활동 관련 테이블 목록
    :return: 학년별 봉사활동 데이터
    """
    result = {}

    for table_info in tables:
        rows = table_info['rows']
        parsed = _parse_volunteer_table(rows)
        for grade, data in parsed.items():
            if grade not in result:
                result[grade] = data
            else:
                # 같은 학년 데이터 병합
                result[grade].extend(data)

    return result


def _parse_volunteer_table(rows: List[List[str]]) -> Dict[str, Any]:
    """
    단일 봉사활동 테이블 파싱

    테이블 구조:
    - 모든 컬럼이 하나의 셀에 줄바꿈으로 합쳐짐
    - 학년, 일자/기간, 장소, 활동내용, 시간, 누계시간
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

        # 학년 추출 (첫 번째 컬럼)
        if row[0] and str(row[0]).strip() in ['1', '2', '3']:
            current_grade = f"{str(row[0]).strip()}학년"

        if not current_grade:
            # 첫 번째 셀에서 학년 찾기
            for cell in row:
                if cell:
                    cell_str = str(cell).strip()
                    if cell_str.startswith('1') or cell_str.startswith('2') or cell_str.startswith('3'):
                        lines = cell_str.split('\n')
                        if lines[0].strip() in ['1', '2', '3']:
                            current_grade = f"{lines[0].strip()}학년"
                            break

        if not current_grade:
            continue

        if current_grade not in result:
            result[current_grade] = []

        # 데이터 파싱
        activities = _parse_volunteer_row(row)
        result[current_grade].extend(activities)

    return result


def _find_data_start(rows: List[List[str]]) -> Optional[int]:
    """데이터 시작 행 인덱스 찾기"""
    for idx, row in enumerate(rows):
        if not row:
            continue
        row_text = ''.join(str(cell) for cell in row if cell).replace(' ', '')
        # 컬럼 헤더 행 찾기
        if '일자' in row_text and '장소' in row_text and '시간' in row_text:
            return idx + 1
        if '기간' in row_text and '활동내용' in row_text:
            return idx + 1
    return None


def _has_valid_data(row: List[str]) -> bool:
    """유효한 데이터가 있는지 확인"""
    for cell in row:
        if cell and str(cell).strip() and str(cell).strip() not in ['', 'None']:
            if '해당' not in str(cell) and len(str(cell).strip()) > 5:
                return True
    return False


def _parse_volunteer_row(row: List[str]) -> List[Dict[str, Any]]:
    """
    단일 행 파싱
    모든 데이터가 줄바꿈으로 합쳐진 경우 처리
    """
    result = []

    try:
        # 셀 내용 합치기
        all_content = []
        for cell in row:
            if cell and str(cell).strip():
                all_content.append(str(cell).strip())

        if not all_content:
            return result

        # 전체 텍스트
        full_text = '\n'.join(all_content)

        # 날짜 패턴으로 활동 분리
        # 날짜 패턴: YYYY.MM.DD. 또는 YYYY.MM.DD.~YYYY.MM.DD.
        date_pattern = r'(\d{4}\.\d{2}\.\d{2}\.?)(?:~(\d{4}\.\d{2}\.\d{2}\.?))?'

        lines = full_text.split('\n')
        current_activity = None

        for line in lines:
            line = line.strip()
            if not line:
                continue

            # 학년 라인 스킵
            if line in ['1', '2', '3']:
                continue

            # 날짜로 시작하는 라인 = 새 활동
            date_match = re.match(date_pattern, line)
            if date_match:
                # 이전 활동 저장
                if current_activity and current_activity.get('일자'):
                    result.append(current_activity)

                # 새 활동 시작
                current_activity = {
                    '일자': '',
                    '장소': '',
                    '활동내용': '',
                    '시간': 0,
                    '누계시간': 0
                }

                # 날짜 추출
                if date_match.group(2):
                    # 기간
                    current_activity['일자'] = f"{date_match.group(1)}~{date_match.group(2)}"
                else:
                    current_activity['일자'] = date_match.group(1)

                # 날짜 뒤의 내용 파싱
                remaining = line[date_match.end():].strip()
                if remaining:
                    _parse_activity_details(current_activity, remaining)

            elif current_activity:
                # 기존 활동에 추가 정보
                _parse_activity_details(current_activity, line)

        # 마지막 활동 저장
        if current_activity and current_activity.get('일자'):
            result.append(current_activity)

        return result

    except Exception:
        return result


def _parse_activity_details(activity: Dict[str, Any], text: str):
    """
    활동 상세 정보 파싱

    패턴:
    (학교)샘플고등학교 봉사활동 사전 교육 1 1
    """
    text = text.strip()
    if not text:
        return

    # 장소 패턴: (학교)XXX 또는 (개인)XXX
    place_match = re.match(r'\(([^)]+)\)([^\d]+)', text)
    if place_match:
        place_type = place_match.group(1)
        place_name = place_match.group(2).strip()
        activity['장소'] = f"({place_type}){place_name}"
        text = text[place_match.end():].strip()

    # 숫자 추출 (시간, 누계시간)
    numbers = re.findall(r'(\d+)', text)
    if len(numbers) >= 2:
        activity['시간'] = int(numbers[-2])
        activity['누계시간'] = int(numbers[-1])
    elif len(numbers) == 1:
        if activity['시간'] == 0:
            activity['시간'] = int(numbers[0])
        else:
            activity['누계시간'] = int(numbers[0])

    # 활동내용 (숫자 제외)
    content = re.sub(r'\d+\s*$', '', text).strip()
    content = re.sub(r'\s+\d+\s+\d+\s*$', '', content).strip()
    if content and not activity['활동내용']:
        activity['활동내용'] = content
    elif content:
        activity['활동내용'] += ' ' + content


def _clean_text(text: str) -> str:
    """텍스트 정리"""
    if not text:
        return ""
    text = text.replace('\n', ' ').replace('\r', '')
    text = re.sub(r'\s+', ' ', text)
    return text.strip()
