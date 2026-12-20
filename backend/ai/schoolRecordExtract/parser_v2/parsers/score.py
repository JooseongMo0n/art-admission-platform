"""
성적 파서 (주요과목, 진로선택, 체육예술)
"""
from typing import List, Dict, Any, Optional, Tuple
import re


def parse_scores(
    main_tables: List[Dict[str, Any]],
    career_tables: List[Dict[str, Any]],
    physical_art_tables: List[Dict[str, Any]],
    grade_markers: List[Dict[str, Any]]
) -> Dict[str, Any]:
    """
    성적 테이블 파싱

    :param main_tables: 주요과목 성적 테이블
    :param career_tables: 진로선택 성적 테이블
    :param physical_art_tables: 체육예술 성적 테이블
    :param grade_markers: 학년 마커 테이블
    :return: 학년별 성적 데이터
    """
    result = {}

    # 테이블 순서에 따른 학년 추적
    # 체육예술 → 주요과목 순서면 새 학년
    all_tables = []

    for table in main_tables:
        all_tables.append(('main', table))
    for table in career_tables:
        all_tables.append(('career', table))
    for table in physical_art_tables:
        all_tables.append(('physical_art', table))

    # 페이지와 인덱스로 정렬
    all_tables.sort(key=lambda x: (x[1].get('page', 0), x[1].get('index', 0)))

    # 학년 마커 위치 매핑
    grade_marker_positions = {}
    for marker in grade_markers:
        page = marker.get('page', 0)
        grade = _extract_grade_from_marker(marker['rows'])
        if grade:
            grade_marker_positions[page] = grade

    current_grade = 1

    for score_type, table in all_tables:
        page = table.get('page', 0)

        # 학년 마커 확인
        if page in grade_marker_positions:
            current_grade = grade_marker_positions[page]

        grade_key = f"{current_grade}학년"
        if grade_key not in result:
            result[grade_key] = {
                '주요과목': [],
                '진로선택': [],
                '체육예술': []
            }

        # 테이블 파싱
        if score_type == 'main':
            subjects = _parse_main_score_table(table['rows'])
            result[grade_key]['주요과목'].extend(subjects)
        elif score_type == 'career':
            subjects = _parse_career_score_table(table['rows'])
            result[grade_key]['진로선택'].extend(subjects)
        elif score_type == 'physical_art':
            subjects = _parse_physical_art_table(table['rows'])
            result[grade_key]['체육예술'].extend(subjects)

            # 체육예술 다음 주요과목이면 새 학년 (마커 없을 때)
            # 이 로직은 all_tables 순회 중에 처리

    return result


def _extract_grade_from_marker(rows: List[List[str]]) -> Optional[int]:
    """학년 마커에서 학년 추출"""
    for row in rows:
        for cell in row:
            if cell:
                text = str(cell).replace(' ', '')
                if '[1학년]' in text:
                    return 1
                if '[2학년]' in text:
                    return 2
                if '[3학년]' in text:
                    return 3
    return None


def _parse_main_score_table(rows: List[List[str]]) -> List[Dict[str, Any]]:
    """
    주요과목 성적 테이블 파싱

    컬럼: 학기, 교과, 과목, 단위수, 원점수/평균, 표준편차, 성취도, 수강자수, 석차등급
    """
    result = []

    data_start_idx = _find_score_data_start(rows)
    if data_start_idx is None:
        return result

    for row in rows[data_start_idx:]:
        if not row:
            continue

        # "해당 사항 없음" 체크
        row_text = ''.join(str(cell) for cell in row if cell)
        if '해당' in row_text and '없음' in row_text:
            continue

        # 줄바꿈으로 합쳐진 데이터 분리
        subjects = _parse_main_score_row(row)
        result.extend(subjects)

    return result


def _parse_main_score_row(row: List[str]) -> List[Dict[str, Any]]:
    """주요과목 행 파싱"""
    result = []

    try:
        # 컬럼별 데이터 수집
        semesters = []
        subjects_data = []
        courses = []
        units = []
        scores_avg = []
        std_devs = []
        achievements = []
        students = []
        ranks = []

        for idx, cell in enumerate(row):
            if cell is None:
                continue
            cell_str = str(cell).strip()
            if not cell_str:
                continue

            # 줄바꿈으로 분리
            lines = cell_str.split('\n')

            if idx == 0:  # 학기
                semesters = [l.strip() for l in lines if l.strip()]
            elif idx == 1:  # 교과
                subjects_data = [l.strip() for l in lines if l.strip()]
            elif idx == 2:  # 과목
                courses = [l.strip() for l in lines if l.strip()]
            elif idx == 3:  # 단위수
                units = [l.strip() for l in lines if l.strip()]
            elif idx == 4:  # 원점수/평균
                scores_avg = [l.strip() for l in lines if l.strip()]
            elif idx == 5:  # 표준편차
                std_devs = [l.strip() for l in lines if l.strip()]
            elif idx == 6:  # 성취도(수강자수)
                achievements = [l.strip() for l in lines if l.strip()]
            elif idx == 7:  # 석차등급
                ranks = [l.strip() for l in lines if l.strip()]

        # 과목 개수 결정
        num_subjects = max(len(courses), len(semesters), len(subjects_data))

        for i in range(num_subjects):
            subject = {
                '학기': _parse_semester(semesters[i] if i < len(semesters) else ''),
                '교과': subjects_data[i] if i < len(subjects_data) else '',
                '과목': courses[i] if i < len(courses) else '',
                '단위수': _parse_int(units[i] if i < len(units) else ''),
                '원점수': 0,
                '평균': 0.0,
                '표준편차': 0.0,
                '성취도': '',
                '수강자수': 0,
                '석차등급': 0
            }

            # 원점수/평균 파싱
            if i < len(scores_avg):
                score, avg = _parse_score_avg(scores_avg[i])
                subject['원점수'] = score
                subject['평균'] = avg

            # 표준편차
            if i < len(std_devs):
                subject['표준편차'] = _parse_float(std_devs[i])

            # 성취도(수강자수)
            if i < len(achievements):
                ach, num = _parse_achievement_students(achievements[i])
                subject['성취도'] = ach
                subject['수강자수'] = num

            # 석차등급
            if i < len(ranks):
                subject['석차등급'] = _parse_int(ranks[i])

            if subject['과목'] or subject['교과']:
                result.append(subject)

        return result

    except Exception:
        return result


def _parse_career_score_table(rows: List[List[str]]) -> List[Dict[str, Any]]:
    """
    진로선택 성적 테이블 파싱

    컬럼: 학기, 교과, 과목, 단위수, 원점수/평균, 성취도, 성취도별 분포비율
    """
    result = []

    data_start_idx = _find_score_data_start(rows)
    if data_start_idx is None:
        return result

    for row in rows[data_start_idx:]:
        if not row:
            continue

        row_text = ''.join(str(cell) for cell in row if cell)
        if '해당' in row_text and '없음' in row_text:
            continue

        subjects = _parse_career_score_row(row)
        result.extend(subjects)

    return result


def _parse_career_score_row(row: List[str]) -> List[Dict[str, Any]]:
    """진로선택 행 파싱"""
    result = []

    try:
        semesters = []
        subjects_data = []
        courses = []
        units = []
        scores_avg = []
        achievements = []
        distributions = []

        for idx, cell in enumerate(row):
            if cell is None:
                continue
            cell_str = str(cell).strip()
            if not cell_str:
                continue

            lines = cell_str.split('\n')

            if idx == 0:
                semesters = [l.strip() for l in lines if l.strip()]
            elif idx == 1:
                subjects_data = [l.strip() for l in lines if l.strip()]
            elif idx == 2:
                courses = [l.strip() for l in lines if l.strip()]
            elif idx == 3:
                units = [l.strip() for l in lines if l.strip()]
            elif idx == 4:
                scores_avg = [l.strip() for l in lines if l.strip()]
            elif idx == 5:
                achievements = [l.strip() for l in lines if l.strip()]
            elif idx == 6:
                distributions = [l.strip() for l in lines if l.strip()]

        num_subjects = max(len(courses), len(semesters))

        for i in range(num_subjects):
            subject = {
                '학기': _parse_semester(semesters[i] if i < len(semesters) else ''),
                '교과': subjects_data[i] if i < len(subjects_data) else '',
                '과목': courses[i] if i < len(courses) else '',
                '단위수': _parse_int(units[i] if i < len(units) else ''),
                '원점수': 0,
                '평균': 0.0,
                '성취도': '',
                '성취도별분포비율': ''
            }

            if i < len(scores_avg):
                score, avg = _parse_score_avg(scores_avg[i])
                subject['원점수'] = score
                subject['평균'] = avg

            if i < len(achievements):
                subject['성취도'] = achievements[i]

            if i < len(distributions):
                subject['성취도별분포비율'] = distributions[i]

            if subject['과목'] or subject['교과']:
                result.append(subject)

        return result

    except Exception:
        return result


def _parse_physical_art_table(rows: List[List[str]]) -> List[Dict[str, Any]]:
    """
    체육예술 성적 테이블 파싱

    컬럼: 학기, 교과, 과목, 단위수, 성취도
    """
    result = []

    data_start_idx = _find_score_data_start(rows)
    if data_start_idx is None:
        return result

    for row in rows[data_start_idx:]:
        if not row:
            continue

        row_text = ''.join(str(cell) for cell in row if cell)
        if '해당' in row_text and '없음' in row_text:
            continue

        subjects = _parse_physical_art_row(row)
        result.extend(subjects)

    return result


def _parse_physical_art_row(row: List[str]) -> List[Dict[str, Any]]:
    """체육예술 행 파싱"""
    result = []

    try:
        semesters = []
        subjects_data = []
        courses = []
        units = []
        achievements = []

        for idx, cell in enumerate(row):
            if cell is None:
                continue
            cell_str = str(cell).strip()
            if not cell_str:
                continue

            lines = cell_str.split('\n')

            if idx == 0:
                semesters = [l.strip() for l in lines if l.strip()]
            elif idx == 1:
                subjects_data = [l.strip() for l in lines if l.strip()]
            elif idx == 2:
                courses = [l.strip() for l in lines if l.strip()]
            elif idx == 3:
                units = [l.strip() for l in lines if l.strip()]
            elif idx == 4:
                achievements = [l.strip() for l in lines if l.strip()]

        num_subjects = max(len(courses), len(semesters))

        for i in range(num_subjects):
            subject = {
                '학기': _parse_semester(semesters[i] if i < len(semesters) else ''),
                '교과': subjects_data[i] if i < len(subjects_data) else '',
                '과목': courses[i] if i < len(courses) else '',
                '단위수': _parse_int(units[i] if i < len(units) else ''),
                '성취도': achievements[i] if i < len(achievements) else ''
            }

            if subject['과목'] or subject['교과']:
                result.append(subject)

        return result

    except Exception:
        return result


def _find_score_data_start(rows: List[List[str]]) -> Optional[int]:
    """데이터 시작 행 찾기"""
    for idx, row in enumerate(rows):
        if not row:
            continue
        row_text = ''.join(str(cell) for cell in row if cell).replace(' ', '')
        if '학기' in row_text and '교과' in row_text and '과목' in row_text:
            return idx + 1
        if '교과' in row_text and '단위수' in row_text:
            return idx + 1
    return None


def _parse_semester(val: str) -> int:
    """학기 파싱"""
    val = str(val).strip()
    if val == '1' or '1학기' in val:
        return 1
    if val == '2' or '2학기' in val:
        return 2
    return 0


def _parse_int(val: str) -> int:
    """정수 파싱"""
    val = str(val).strip()
    if not val or val in ['.', 'P', 'p']:
        return 0
    numbers = re.findall(r'\d+', val)
    return int(numbers[0]) if numbers else 0


def _parse_float(val: str) -> float:
    """실수 파싱"""
    val = str(val).strip()
    if not val or val == '.':
        return 0.0
    try:
        return float(val)
    except ValueError:
        numbers = re.findall(r'[\d.]+', val)
        return float(numbers[0]) if numbers else 0.0


def _parse_score_avg(val: str) -> Tuple[int, float]:
    """원점수/평균 파싱 (예: 82/65.4)"""
    val = str(val).strip()
    if '/' in val:
        parts = val.split('/')
        score = _parse_int(parts[0])
        avg = _parse_float(parts[1]) if len(parts) > 1 else 0.0
        return score, avg
    return _parse_int(val), 0.0


def _parse_achievement_students(val: str) -> Tuple[str, int]:
    """성취도(수강자수) 파싱 (예: B(209))"""
    val = str(val).strip()
    match = re.match(r'([A-E])\s*\((\d+)\)', val)
    if match:
        return match.group(1), int(match.group(2))
    # 성취도만 있는 경우
    if val in ['A', 'B', 'C', 'D', 'E', 'P']:
        return val, 0
    return '', 0
