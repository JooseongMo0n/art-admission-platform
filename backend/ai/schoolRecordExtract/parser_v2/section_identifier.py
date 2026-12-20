"""
섹션 식별 모듈
테이블 헤더를 분석하여 섹션 유형을 식별
"""
from typing import List, Dict, Any, Optional
from enum import Enum


class SectionType(Enum):
    """섹션 유형"""
    ATTENDANCE = "attendance"           # 출결상황
    AWARD = "award"                     # 수상경력
    QUALIFICATION = "qualification"     # 자격증
    NCS = "ncs"                         # 국가직무능력표준
    CREATIVE = "creative"               # 창의적 체험활동
    VOLUNTEER = "volunteer"             # 봉사활동
    SCORE_MAIN = "score_main"           # 주요과목 성적
    SCORE_CAREER = "score_career"       # 진로선택 성적
    SCORE_PHYSICAL_ART = "score_physical_art"  # 체육예술 성적
    ABILITY = "ability"                 # 세부능력 및 특기사항
    READING = "reading"                 # 독서활동
    CHARACTER = "character"             # 행동특성 및 종합의견
    PERSONAL_INFO = "personal_info"     # 인적사항 (필터링 대상)
    GRADE_MARKER = "grade_marker"       # 학년 마커 ([1학년], [2학년], [3학년])
    UNKNOWN = "unknown"                 # 알 수 없음


class SectionIdentifier:
    """테이블의 섹션 유형을 식별하는 클래스"""

    # 인적사항 테이블 키워드 (필터링 대상)
    PERSONAL_INFO_KEYWORDS = ['반', '번호', '이름']

    # 섹션별 키워드
    SECTION_KEYWORDS = {
        SectionType.ATTENDANCE: [['출결', '상황'], ['2.', '출']],
        SectionType.AWARD: [['수상', '경력'], ['3.', '수상']],
        SectionType.QUALIFICATION: [['자격증', '인증'], ['4.', '자격']],
        SectionType.NCS: [['국가직무능력표준'], ['국가', '직무', '표준']],
        SectionType.CREATIVE: [['창의적', '체험활동'], ['5.', '창의']],
        SectionType.VOLUNTEER: [['봉사', '활동', '실적'], ['봉사활동']],
        SectionType.READING: [['독서활동상황'], ['독서', '활동']],
        SectionType.CHARACTER: [['행동특성', '종합의견'], ['행동', '특성', '종합']],
    }

    # 성적 테이블 구분 키워드
    SCORE_KEYWORDS = {
        SectionType.SCORE_MAIN: ['석차등급'],
        SectionType.SCORE_CAREER: ['성취도별', '분포비율', '<진로', '선택 과목>'],
        SectionType.SCORE_PHYSICAL_ART: ['<체육', '예술>'],
    }

    # 세특 테이블 키워드
    ABILITY_KEYWORDS = ['세부능력', '특기사항', '세 부 능 력']

    # 학년 마커 패턴
    GRADE_MARKERS = ['[1학년]', '[2학년]', '[3학년]']

    def identify(self, table: List[List[str]]) -> SectionType:
        """
        테이블의 섹션 유형 식별

        :param table: 테이블 (2D 배열)
        :return: 섹션 유형
        """
        if not table or not table[0]:
            return SectionType.UNKNOWN

        # 첫 2~3행을 검사 대상으로 사용
        header_text = self._get_header_text(table)

        # 학년 마커 확인
        if self._is_grade_marker(header_text):
            return SectionType.GRADE_MARKER

        # 인적사항 테이블 확인 (필터링 대상)
        if self._is_personal_info(header_text):
            return SectionType.PERSONAL_INFO

        # 일반 섹션 확인 (세특보다 먼저 - 출결/수상 등에도 '특기사항' 컬럼이 있음)
        for section_type, keyword_groups in self.SECTION_KEYWORDS.items():
            for keywords in keyword_groups:
                if all(kw in header_text for kw in keywords):
                    return section_type

        # 성적 테이블 확인 (순서 중요: 체육예술 > 진로선택 > 주요과목)
        score_type = self._identify_score_type(header_text)
        if score_type:
            return score_type

        # 세특 테이블 확인 (다른 섹션 확인 후에 - '특기사항'이 다른 테이블에도 있을 수 있음)
        if self._is_ability_table(header_text):
            return SectionType.ABILITY

        return SectionType.UNKNOWN

    def _get_header_text(self, table: List[List[str]], max_rows: int = 3) -> str:
        """테이블의 헤더 텍스트 추출"""
        texts = []
        for row_idx, row in enumerate(table):
            if row_idx >= max_rows:
                break
            for cell in row:
                if cell:
                    texts.append(str(cell))
        return ''.join(texts).replace(' ', '')

    def _is_grade_marker(self, header_text: str) -> bool:
        """학년 마커인지 확인"""
        for marker in self.GRADE_MARKERS:
            if marker.replace(' ', '') in header_text:
                return True
        return False

    def _is_personal_info(self, header_text: str) -> bool:
        """인적사항 테이블인지 확인"""
        return all(kw in header_text for kw in self.PERSONAL_INFO_KEYWORDS)

    def _is_ability_table(self, header_text: str) -> bool:
        """세특 테이블인지 확인"""
        return any(kw.replace(' ', '') in header_text for kw in self.ABILITY_KEYWORDS)

    def _identify_score_type(self, header_text: str) -> Optional[SectionType]:
        """성적 테이블 유형 식별"""
        # 체육예술 확인 (먼저)
        for kw in self.SCORE_KEYWORDS[SectionType.SCORE_PHYSICAL_ART]:
            if kw.replace(' ', '') in header_text:
                return SectionType.SCORE_PHYSICAL_ART

        # 진로선택 확인
        for kw in self.SCORE_KEYWORDS[SectionType.SCORE_CAREER]:
            if kw.replace(' ', '') in header_text:
                return SectionType.SCORE_CAREER

        # 주요과목 확인
        for kw in self.SCORE_KEYWORDS[SectionType.SCORE_MAIN]:
            if kw in header_text:
                return SectionType.SCORE_MAIN

        return None


def group_tables_by_section(tables: List[Dict[str, Any]]) -> Dict[SectionType, List[Dict[str, Any]]]:
    """
    테이블들을 섹션별로 그룹화

    :param tables: 테이블 목록 (메타데이터 포함)
    :return: 섹션별 테이블 그룹
    """
    identifier = SectionIdentifier()
    grouped = {section_type: [] for section_type in SectionType}

    for table in tables:
        section_type = identifier.identify(table['rows'])
        grouped[section_type].append(table)

    return grouped


def filter_personal_info_tables(tables: List[Dict[str, Any]]) -> List[Dict[str, Any]]:
    """
    인적사항 테이블 필터링

    :param tables: 테이블 목록
    :return: 인적사항 제외된 테이블 목록
    """
    identifier = SectionIdentifier()
    return [
        table for table in tables
        if identifier.identify(table['rows']) != SectionType.PERSONAL_INFO
    ]
