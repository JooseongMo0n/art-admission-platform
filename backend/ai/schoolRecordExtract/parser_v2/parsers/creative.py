"""
창의적 체험활동상황 파서
"""
from typing import List, Dict, Any, Optional
import re


def parse_creative(tables: List[Dict[str, Any]]) -> Dict[str, Any]:
    """
    창의적 체험활동 테이블 파싱

    :param tables: 창의적 체험활동 관련 테이블 목록
    :return: 학년별 활동 데이터
    """
    result = {}

    for table_info in tables:
        rows = table_info['rows']
        parsed = _parse_creative_table(rows)
        for grade, data in parsed.items():
            if grade not in result:
                result[grade] = data
            else:
                # 같은 학년 데이터 병합
                for activity_type, activity_data in data.items():
                    if activity_type not in result[grade]:
                        result[grade][activity_type] = activity_data
                    elif activity_data.get('특기사항'):
                        # 특기사항 텍스트 병합
                        existing = result[grade][activity_type].get('특기사항', '')
                        new_text = activity_data.get('특기사항', '')
                        if new_text and new_text not in existing:
                            result[grade][activity_type]['특기사항'] = existing + ' ' + new_text if existing else new_text

    return result


def _parse_creative_table(rows: List[List[str]]) -> Dict[str, Any]:
    """
    단일 창의적 체험활동 테이블 파싱

    테이블 구조:
    - 행 0: 헤더 (5. 창의적 체험활동상황)
    - 행 1: 컬럼 헤더 (학년, 영역, 시간, 특기사항)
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
            result[current_grade] = {}

        # 데이터 파싱
        activities = _parse_creative_row(row)
        for activity_type, activity_data in activities.items():
            if activity_type not in result[current_grade]:
                result[current_grade][activity_type] = activity_data
            else:
                # 기존 데이터에 병합
                if activity_data.get('특기사항'):
                    existing = result[current_grade][activity_type].get('특기사항', '')
                    new_text = activity_data.get('특기사항', '')
                    if new_text and new_text not in existing:
                        result[current_grade][activity_type]['특기사항'] = existing + ' ' + new_text if existing else new_text
                if activity_data.get('시간', 0) > 0:
                    result[current_grade][activity_type]['시간'] = activity_data['시간']
                if activity_data.get('희망분야'):
                    result[current_grade][activity_type]['희망분야'] = activity_data['희망분야']

    return result


def _find_data_start(rows: List[List[str]]) -> Optional[int]:
    """데이터 시작 행 인덱스 찾기"""
    for idx, row in enumerate(rows):
        if not row:
            continue
        row_text = ''.join(str(cell) for cell in row if cell).replace(' ', '')
        # 컬럼 헤더 행 찾기
        if '영역' in row_text and '시간' in row_text and '특기사항' in row_text:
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


def _parse_creative_row(row: List[str]) -> Dict[str, Dict[str, Any]]:
    """
    단일 행 파싱
    영역이 줄바꿈으로 합쳐진 경우 분리 처리
    """
    result = {}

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

        # 영역 찾기 (자율활동, 동아리활동, 진로활동)
        activity_types = []
        times = []
        descriptions = []

        for val in values:
            # 학년은 건너뛰기
            if val in ['1', '2', '3']:
                continue

            # 영역 파싱 (줄바꿈으로 분리된 경우)
            if '활동' in val:
                # 줄바꿈으로 여러 영역이 합쳐진 경우
                parts = val.split('\n')
                for part in parts:
                    part = part.strip()
                    if part in ['자율활동', '동아리활동', '진로활동']:
                        activity_types.append(part)
                    elif '자율' in part:
                        activity_types.append('자율활동')
                    elif '동아리' in part:
                        activity_types.append('동아리활동')
                    elif '진로' in part:
                        activity_types.append('진로활동')
                continue

            # 시간 파싱 (줄바꿈으로 분리된 경우)
            if val.isdigit() or '\n' in val:
                parts = val.split('\n') if '\n' in val else [val]
                for part in parts:
                    part = part.strip()
                    if part.isdigit():
                        times.append(int(part))
                continue

            # 특기사항 파싱
            if len(val) > 5:
                descriptions.append(val)

        # 활동별로 데이터 구성
        for i, activity_type in enumerate(activity_types):
            activity_data = {
                '시간': times[i] if i < len(times) else 0,
                '특기사항': ''
            }

            # 진로활동의 경우 희망분야 추가
            if activity_type == '진로활동':
                activity_data['희망분야'] = ''

            result[activity_type] = activity_data

        # 특기사항 분배 (줄바꿈으로 분리된 경우)
        if descriptions:
            # 모든 특기사항을 하나로 합침
            all_desc = '\n'.join(descriptions)

            # 영역별 특기사항 분리 시도
            _distribute_descriptions(result, all_desc)

        return result

    except Exception:
        return result


def _distribute_descriptions(activities: Dict[str, Dict[str, Any]], description: str):
    """
    특기사항을 영역별로 분배

    패턴:
    - (자율활동) 텍스트... (동아리활동) 텍스트...
    - 자율활동: 텍스트... 동아리활동: 텍스트...
    """
    # 영역별 분리 패턴
    patterns = [
        r'\(자율활동\)',
        r'\(동아리활동\)',
        r'\(진로활동\)',
        r'자율활동\s*:',
        r'동아리활동\s*:',
        r'진로활동\s*:',
    ]

    # 영역 태그로 분리 시도
    activity_sections = {
        '자율활동': [],
        '동아리활동': [],
        '진로활동': []
    }

    # 패턴 기반 분리
    current_type = None
    remaining = description

    # 자율활동 찾기
    auto_match = re.search(r'\(자율활동\)|자율활동\s*:', remaining)
    club_match = re.search(r'\(동아리활동\)|동아리활동\s*:', remaining)
    career_match = re.search(r'\(진로활동\)|진로활동\s*:', remaining)

    matches = []
    if auto_match:
        matches.append(('자율활동', auto_match.start()))
    if club_match:
        matches.append(('동아리활동', club_match.start()))
    if career_match:
        matches.append(('진로활동', career_match.start()))

    # 위치순 정렬
    matches.sort(key=lambda x: x[1])

    if matches:
        for i, (activity_type, start_pos) in enumerate(matches):
            # 해당 영역의 시작점 찾기
            pattern = r'\(' + activity_type + r'\)|' + activity_type + r'\s*:'
            match = re.search(pattern, remaining)
            if match:
                end_pos = len(remaining)
                # 다음 영역까지만
                if i + 1 < len(matches):
                    next_pattern = r'\(' + matches[i + 1][0] + r'\)|' + matches[i + 1][0] + r'\s*:'
                    next_match = re.search(next_pattern, remaining)
                    if next_match:
                        end_pos = next_match.start()

                section_text = remaining[match.end():end_pos].strip()
                activity_sections[activity_type].append(section_text)
    else:
        # 패턴이 없으면 첫 번째 활동에 전체 할당
        if activities:
            first_type = list(activities.keys())[0]
            activity_sections[first_type].append(description)

    # 분배된 특기사항 적용
    for activity_type, texts in activity_sections.items():
        if activity_type in activities and texts:
            combined = ' '.join(texts)
            activities[activity_type]['특기사항'] = _clean_text(combined)

            # 진로활동의 희망분야 추출
            if activity_type == '진로활동':
                hope_field = _extract_hope_field(combined)
                if hope_field:
                    activities[activity_type]['희망분야'] = hope_field


def _extract_hope_field(text: str) -> str:
    """
    희망분야 추출

    패턴:
    - 희망분야 XXX
    - 희망분야: XXX
    """
    patterns = [
        r'희망분야\s*[:：]?\s*([가-힣A-Za-z\s]+?)(?:\s*[,\.]|\s+[가-힣])',
        r'희망분야\s*[:：]?\s*([가-힣A-Za-z\s]+)',
    ]

    for pattern in patterns:
        match = re.search(pattern, text)
        if match:
            return match.group(1).strip()

    return ''


def _clean_text(text: str) -> str:
    """텍스트 정리"""
    if not text:
        return ""
    # 줄바꿈을 공백으로 변환
    text = text.replace('\n', ' ').replace('\r', '')
    # 연속 공백 제거
    text = re.sub(r'\s+', ' ', text)
    return text.strip()
