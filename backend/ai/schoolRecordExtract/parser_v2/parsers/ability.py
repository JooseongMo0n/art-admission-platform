"""
세부능력 및 특기사항 파서
"""
from typing import List, Dict, Any, Optional
import re


def parse_ability(tables: List[Dict[str, Any]]) -> Dict[str, Any]:
    """
    세부능력 및 특기사항 테이블 파싱

    :param tables: 세특 관련 테이블 목록
    :return: 학년별 세특 데이터
    """
    result = {}

    for table_info in tables:
        rows = table_info['rows']
        parsed = _parse_ability_table(rows)
        for grade, data in parsed.items():
            if grade not in result:
                result[grade] = data
            else:
                # 같은 학년 데이터 병합
                for score_type, subjects in data.items():
                    if score_type not in result[grade]:
                        result[grade][score_type] = subjects
                    else:
                        for subject, text in subjects.items():
                            if subject not in result[grade][score_type]:
                                result[grade][score_type][subject] = text
                            else:
                                # 텍스트 병합
                                existing = result[grade][score_type][subject]
                                if text and text not in existing:
                                    result[grade][score_type][subject] = existing + ' ' + text

    return result


def _parse_ability_table(rows: List[List[str]]) -> Dict[str, Any]:
    """
    단일 세특 테이블 파싱

    테이블 구조:
    - 과목명: 텍스트 형식
    - (1학기), (2학기) 구분
    """
    result = {}

    # 데이터 추출
    data_start_idx = _find_data_start(rows)
    if data_start_idx is None:
        data_start_idx = 0

    current_grade = None

    for row in rows[data_start_idx:]:
        if not row:
            continue

        # 학년 마커 확인
        row_text = ''.join(str(cell) for cell in row if cell)
        grade = _extract_grade(row_text)
        if grade:
            current_grade = grade
            continue

        if not current_grade:
            current_grade = "1학년"  # 기본값

        if current_grade not in result:
            result[current_grade] = {
                '주요과목': {},
                '진로선택': {},
                '체육예술': {}
            }

        # 세특 데이터 파싱
        abilities = _parse_ability_row(row)
        for subject, text in abilities.items():
            # 과목 유형 판단 (기본은 주요과목)
            score_type = _determine_score_type(subject)
            if subject not in result[current_grade][score_type]:
                result[current_grade][score_type][subject] = text
            else:
                existing = result[current_grade][score_type][subject]
                if text and text not in existing:
                    result[current_grade][score_type][subject] = existing + ' ' + text

    return result


def _find_data_start(rows: List[List[str]]) -> Optional[int]:
    """데이터 시작 행 찾기"""
    for idx, row in enumerate(rows):
        if not row:
            continue
        row_text = ''.join(str(cell) for cell in row if cell).replace(' ', '')
        if '세부능력' in row_text or '특기사항' in row_text:
            return idx + 1
    return None


def _extract_grade(text: str) -> Optional[str]:
    """학년 추출"""
    text = text.replace(' ', '')
    if '[1학년]' in text or '1학년' in text:
        return '1학년'
    if '[2학년]' in text or '2학년' in text:
        return '2학년'
    if '[3학년]' in text or '3학년' in text:
        return '3학년'
    return None


def _parse_ability_row(row: List[str]) -> Dict[str, str]:
    """
    세특 행 파싱

    패턴:
    - 과목명: 텍스트 (한 셀에 모든 내용)
    - (1학기) 과목명: 텍스트 (2학기) 과목명: 텍스트
    """
    result = {}

    try:
        # 모든 셀 내용 합치기
        all_text = ''
        for cell in row:
            if cell and str(cell).strip():
                all_text += str(cell).strip() + ' '

        all_text = all_text.strip()
        if not all_text:
            return result

        # 과목별 분리 패턴
        # 패턴: (학기) 과목명: 텍스트 또는 과목명: 텍스트
        subject_pattern = r'(?:\(([12])학기\)\s*)?([가-힣A-Za-zⅠⅡⅢ·\s]+?)[:：]\s*'

        # 모든 과목 찾기
        matches = list(re.finditer(subject_pattern, all_text))

        for i, match in enumerate(matches):
            semester = match.group(1)
            subject_name = match.group(2).strip()

            # 과목명 정리
            subject_name = _clean_subject_name(subject_name)
            if not subject_name:
                continue

            # 다음 과목까지의 텍스트 추출
            start_pos = match.end()
            end_pos = matches[i + 1].start() if i + 1 < len(matches) else len(all_text)
            content = all_text[start_pos:end_pos].strip()

            # 학기 표시가 있으면 과목명에 포함
            if semester:
                full_subject = f"({semester}학기) {subject_name}"
            else:
                full_subject = subject_name

            # 결과 저장
            if full_subject in result:
                result[full_subject] += ' ' + content
            else:
                result[full_subject] = content

        # 패턴 매칭이 안 되면 전체를 하나의 텍스트로
        if not result and all_text:
            # 과목명 추출 시도
            simple_match = re.match(r'([가-힣A-Za-zⅠⅡⅢ·\s]+?)[:：]\s*(.+)', all_text, re.DOTALL)
            if simple_match:
                subject = _clean_subject_name(simple_match.group(1))
                content = simple_match.group(2).strip()
                if subject:
                    result[subject] = content

        return result

    except Exception:
        return result


def _clean_subject_name(name: str) -> str:
    """과목명 정리"""
    if not name:
        return ""

    # 공백 정규화
    name = re.sub(r'\s+', ' ', name).strip()

    # 불필요한 문자 제거
    name = name.replace('\n', ' ').replace('\r', '')

    # 너무 긴 과목명은 제외 (설명 텍스트일 가능성)
    if len(name) > 30:
        return ""

    # 과목명으로 보이지 않는 경우 제외
    if any(kw in name for kw in ['해당', '없음', '사항']):
        return ""

    return name.strip()


def _determine_score_type(subject: str) -> str:
    """
    과목 유형 판단

    - 체육예술: 체육, 음악, 미술 등
    - 진로선택: 심화, 실용, 과학실험, 사회탐구방법 등
    - 주요과목: 나머지
    """
    # 체육예술 과목
    pe_art_keywords = ['체육', '음악', '미술', '운동', '스포츠', '연극', '무용', '댄스']
    for kw in pe_art_keywords:
        if kw in subject:
            return '체육예술'

    # 진로선택 과목 (일반적으로 심화/실용 키워드)
    career_keywords = ['심화', '실용', '과제연구', '융합', '실험', '탐구', '프로젝트']
    for kw in career_keywords:
        if kw in subject:
            return '진로선택'

    return '주요과목'


def _clean_text(text: str) -> str:
    """텍스트 정리"""
    if not text:
        return ""
    text = text.replace('\n', ' ').replace('\r', '')
    text = re.sub(r'\s+', ' ', text)
    return text.strip()
