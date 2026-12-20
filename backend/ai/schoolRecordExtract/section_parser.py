from typing import List, Dict, Any, Optional
import re


class SectionParser:
    """Section별 테이블 파싱 클래스"""

    # 섹션별 헤더 키워드 정의
    SECTION_HEADERS = {
        '출결상황': ['2.', '출결'],
        '수상경력': ['3.', '수상'],
        '자격증': ['4.', '자격증'],
        '국가직무능력표준': ['국가직무'],
        '창의적체험활동': ['5.', '창의적'],
        '봉사활동': ['봉사', '실적'],
        '교과학습발달상황': ['6.', '교과학습'],
        '세부능력및특기사항': ['세부능력', '특기사항'],
        '독서활동': ['독서', '활동'],
        '행동특성및종합의견': ['행동특성', '종합의견']
    }

    def identify_section(self, table: List[List[str]]) -> Optional[str]:
        """테이블의 첫 번째 row를 검사하여 섹션 식별"""
        if not table or len(table) < 1:
            return None

        # 첫 번째 row의 모든 셀을 합쳐서 검사
        first_row_text = ''.join(str(cell or '') for cell in table[0]).replace(' ', '')

        for section_name, keywords in self.SECTION_HEADERS.items():
            if all(kw in first_row_text for kw in keywords):
                return section_name

        # 페이지 넘김으로 인한 연속 테이블 감지 (컬럼 헤더로 판단)
        # 수상경력: 7컬럼, '학년' + '수상명' 패턴
        if len(table[0]) == 7 and '학년' in first_row_text and '수상명' in first_row_text:
            return '수상경력'

        # 창의적체험활동: '학년' + '창의적체험활동상황' 또는 '영역' + '시간' + '특기사항'
        if '학년' in first_row_text and '창의적체험활동상황' in first_row_text:
            return '창의적체험활동'
        if '영역' in first_row_text and '시간' in first_row_text and '특기사항' in first_row_text:
            return '창의적체험활동'

        return None

    def classify_tables(self, tables: List[List[List[str]]]) -> Dict[str, List[List[List[str]]]]:
        """모든 테이블을 섹션별로 분류"""
        classified = {section: [] for section in self.SECTION_HEADERS.keys()}
        classified['미분류'] = []

        for table in tables:
            section = self.identify_section(table)
            if section:
                classified[section].append(table)
            else:
                classified['미분류'].append(table)

        return classified

    def parse_attendance(self, table: List[List[str]]) -> Dict[str, Any]:
        """
        출결상황 테이블 파싱

        입력 테이블 구조:
        - Row 0: 섹션 헤더 ('2. 출 결 상 황')
        - Row 1-2: 컬럼 헤더
        - Row 3~: 학년별 데이터 (1~3학년, 가변)

        컬럼 구조 (15개):
        [0]학년, [1]수업일수,
        [2]결석_질병, [3]결석_미인정, [4]결석_기타,
        [5]지각_질병, [6]지각_미인정, [7]지각_기타,
        [8]조퇴_질병, [9]조퇴_미인정, [10]조퇴_기타,
        [11]결과_질병, [12]결과_미인정, [13]결과_기타,
        [14]특기사항
        """
        result = {}

        # Row 3부터 데이터 시작
        for row in table[3:]:
            if not row or len(row) < 15:
                continue

            grade = row[0]
            if not grade or not grade.strip().isdigit():
                continue

            grade_key = f"{grade.strip()}학년"

            result[grade_key] = {
                "수업일수": self._to_int(row[1]),
                "결석": {
                    "질병": self._to_int(row[2]),
                    "미인정": self._to_int(row[3]),
                    "기타": self._to_int(row[4])
                },
                "지각": {
                    "질병": self._to_int(row[5]),
                    "미인정": self._to_int(row[6]),
                    "기타": self._to_int(row[7])
                },
                "조퇴": {
                    "질병": self._to_int(row[8]),
                    "미인정": self._to_int(row[9]),
                    "기타": self._to_int(row[10])
                },
                "결과": {
                    "질병": self._to_int(row[11]),
                    "미인정": self._to_int(row[12]),
                    "기타": self._to_int(row[13])
                },
                "특기사항": self._clean_text(row[14])
            }

        return result

    def parse_award(self, tables: List[List[List[str]]]) -> List[Dict[str, Any]]:
        """
        수상경력 테이블 파싱 (여러 테이블을 합쳐서 처리)

        입력 테이블 구조:
        - Row 0: 섹션 헤더 ('3. 수 상 경 력') 또는 컬럼 헤더 (페이지 넘김)
        - Row 1: 컬럼 헤더 ('학년(학기)', '수상명', ...)
        - Row 2~: 데이터

        컬럼 구조 (7개):
        [0]학년, [1]학기, [2]수상명, [3]등급(위), [4]수상연월일, [5]수여기관, [6]참가대상
        """
        result = []
        current_grade = None

        for table in tables:
            for row in table:
                if not row or len(row) < 7:
                    continue

                row_text = ''.join(str(cell or '') for cell in row).replace(' ', '')

                # 헤더 row 스킵
                if '수상경력' in row_text or '학년' in row_text and '학기' in row_text:
                    continue

                # 해당 사항 없음 스킵
                if '해당사항없음' in row_text or '해당 사항 없음' in row_text.replace(' ', ''):
                    continue

                # 학년 처리 (빈 값이면 이전 학년 유지)
                grade_cell = self._clean_text(row[0])
                if grade_cell and grade_cell.isdigit():
                    current_grade = int(grade_cell)
                elif current_grade is None:
                    continue

                # 학기 처리
                semester = self._to_int(row[1])
                if semester == 0:
                    continue

                # 수상명이 비어있으면 스킵
                award_name = self._clean_text(row[2])
                if not award_name:
                    continue

                award_entry = {
                    "학년": current_grade,
                    "학기": semester,
                    "수상명": award_name,
                    "등급": self._clean_text(row[3]),
                    "수상연월일": self._clean_text(row[4]),
                    "수여기관": self._clean_text(row[5]),
                    "참가대상": self._clean_text(row[6])
                }

                result.append(award_entry)

        return result

    def parse_certificate(self, tables: List[List[List[str]]]) -> List[Dict[str, Any]]:
        """
        자격증 및 인증 취득상황 테이블 파싱

        입력 테이블 구조:
        - Row 0: 섹션 헤더 ('4. 자격증 및 인증 취득상')
        - Row 1: 서브 헤더 ('<자격증 및 인증 취득상황>')
        - Row 2: 컬럼 헤더 ('구분', '명칭 또는 종류', ...)
        - Row 3~: 데이터

        컬럼 구조 (5개):
        [0]구분, [1]명칭 또는 종류, [2]번호 또는 내용, [3]취득연월일, [4]발급기관
        """
        result = []

        for table in tables:
            for row in table:
                if not row or len(row) < 5:
                    continue

                row_text = ''.join(str(cell or '') for cell in row).replace(' ', '')

                # 헤더 row 스킵
                if '자격증' in row_text and ('취득' in row_text or '인증' in row_text):
                    continue
                if '구분' in row_text and '명칭' in row_text:
                    continue

                # 빈 row 스킵 (모든 셀이 빈 값)
                if not row_text:
                    continue

                # 구분이 비어있으면 스킵
                category = self._clean_text(row[0])
                if not category:
                    continue

                cert_entry = {
                    "구분": category,
                    "명칭": self._clean_text(row[1]),
                    "번호": self._clean_text(row[2]),
                    "취득연월일": self._clean_text(row[3]),
                    "발급기관": self._clean_text(row[4])
                }

                result.append(cert_entry)

        return result

    def parse_ncs(self, tables: List[List[List[str]]]) -> List[Dict[str, Any]]:
        """
        국가직무능력표준 이수상황 테이블 파싱

        입력 테이블 구조:
        - Row 0: 섹션 헤더 ('<국가직무능력표준 이수상')
        - Row 1: 컬럼 헤더 ('학년', '학기', '세분류', ...)
        - Row 2~: 데이터

        컬럼 구조 (8개):
        [0]학년, [1]학기, [2]세분류, [3]능력단위(코드), [4]이수시간, [5]원점수, [6]성취도, [7]비고
        """
        result = []
        current_grade = None

        for table in tables:
            for row in table:
                if not row or len(row) < 8:
                    continue

                row_text = ''.join(str(cell or '') for cell in row).replace(' ', '')

                # 헤더 row 스킵
                if '국가직무능력표준' in row_text or '국가직무' in row_text:
                    continue
                if '학년' in row_text and '학기' in row_text and '세분류' in row_text:
                    continue

                # 해당 사항 없음 스킵
                if '해당사항없음' in row_text:
                    continue

                # 빈 row 스킵
                if not row_text:
                    continue

                # 학년 처리 (빈 값이면 이전 학년 유지)
                grade_cell = self._clean_text(row[0])
                if grade_cell and grade_cell.isdigit():
                    current_grade = int(grade_cell)
                elif current_grade is None:
                    continue

                # 학기 처리
                semester = self._to_int(row[1])
                if semester == 0:
                    continue

                # 세분류가 비어있으면 스킵
                category = self._clean_text(row[2])
                if not category:
                    continue

                ncs_entry = {
                    "학년": current_grade,
                    "학기": semester,
                    "세분류": category,
                    "능력단위": self._clean_text(row[3]),
                    "이수시간": self._to_int(row[4]),
                    "원점수": self._to_int(row[5]),
                    "성취도": self._clean_text(row[6]),
                    "비고": self._clean_text(row[7])
                }

                result.append(ncs_entry)

        return result

    def parse_volunteer(self, tables: List[List[List[str]]]) -> List[Dict[str, Any]]:
        """
        봉사활동 실적 테이블 파싱

        입력 테이블 구조:
        - Row 0: 섹션 헤더 ('학 년', '봉 사 활 동 실 적')
        - Row 1: 컬럼 헤더 ('일자 또는 기간', '장소 또는 주관기관명', ...)
        - Row 2~: 학년별 데이터 (한 셀에 여러 활동이 \n으로 연결)

        데이터 패턴:
        - 단일 날짜: 2021.03.12. (학교)샘플고등학교 봉사활동 사전 교육 1 1
        - 기간: 2021.04.01. - 2021.12.31. (학교)샘플고등학교 활동내용 5 6
        - 활동내용이 여러 줄에 걸쳐 있는 경우:
          학교주변 및 교사내 환경정화 활
          2024.05.31. (학교)샘플고등학교 1 2
          동
        """
        result = []
        current_grade = None

        for table in tables:
            for row in table:
                if not row or len(row) < 2:
                    continue

                row_text = ''.join(str(cell or '') for cell in row).replace(' ', '')

                # 헤더 row 스킵
                if '봉사활동실적' in row_text or '봉사활동' in row_text and '실적' in row_text:
                    continue
                if '일자' in row_text and '기간' in row_text:
                    continue

                # 학년 처리
                grade_cell = self._clean_text(row[0])
                if grade_cell and grade_cell.isdigit():
                    current_grade = int(grade_cell)

                if current_grade is None:
                    continue

                # 데이터 셀 (row[1]에 모든 봉사활동 데이터가 있음)
                data_cell = str(row[1] or '')
                if not data_cell:
                    continue

                # 각 봉사활동 항목 파싱
                entries = self._parse_volunteer_entries(data_cell, current_grade)
                result.extend(entries)

        return result

    def _parse_volunteer_entries(self, data_cell: str, grade: int) -> List[Dict[str, Any]]:
        """봉사활동 데이터 셀에서 개별 항목 추출 (줄 단위 처리)"""
        result = []

        # \r 제거 후 줄 분리
        cleaned_cell = data_cell.replace('\r', '')
        lines = [line.strip() for line in cleaned_cell.split('\n') if line.strip()]

        # 완전한 항목 패턴: 날짜 + 장소 + 활동내용 + 시간 + 누계시간
        full_pattern = re.compile(
            r'^(\d{4}\.\d{2}\.\d{2}\.)'  # 시작 날짜
            r'(?:\s*-\s*(\d{4}\.\d{2}\.\d{2}\.))?'  # 종료 날짜 (선택)
            r'\s*(\([^)]+\)\S+)'  # 장소
            r'\s+(.+?)'  # 활동내용 (필수, 1자 이상)
            r'\s+(\d+)\s+(\d+)$'  # 시간 + 누계시간
        )

        # 활동내용 없는 패턴: 날짜 + 장소 + 시간 + 누계시간
        no_activity_pattern = re.compile(
            r'^(\d{4}\.\d{2}\.\d{2}\.)'  # 시작 날짜
            r'(?:\s*-\s*(\d{4}\.\d{2}\.\d{2}\.))?'  # 종료 날짜 (선택)
            r'\s*(\([^)]+\)\S+)'  # 장소
            r'\s+(\d+)\s+(\d+)$'  # 시간 + 누계시간 (활동내용 없음)
        )

        i = 0
        while i < len(lines):
            line = lines[i]

            # 1. 완전한 항목인지 확인
            full_match = full_pattern.match(line)
            if full_match:
                entry = {
                    "학년": grade,
                    "일자": full_match.group(1) if not full_match.group(2) else f"{full_match.group(1)} - {full_match.group(2)}",
                    "장소": full_match.group(3),
                    "활동내용": full_match.group(4),
                    "시간": int(full_match.group(5)),
                    "누계시간": int(full_match.group(6))
                }
                result.append(entry)
                i += 1
                continue

            # 2. 활동내용 없는 항목인지 확인 → 이전 줄 + 다음 줄 = 활동내용
            no_activity_match = no_activity_pattern.match(line)
            if no_activity_match:
                # 이전 줄 (활동내용 앞부분)
                prev_text = lines[i - 1] if i > 0 else ""
                # 다음 줄 (활동내용 뒷부분)
                next_text = lines[i + 1] if i + 1 < len(lines) else ""

                # 이전/다음 줄이 날짜로 시작하면 활동내용이 아님
                date_start = re.compile(r'^\d{4}\.\d{2}\.\d{2}\.')
                if date_start.match(prev_text):
                    prev_text = ""
                if date_start.match(next_text):
                    next_text = ""

                activity_parts = [p for p in [prev_text, next_text] if p]
                activity = ' '.join(activity_parts)

                entry = {
                    "학년": grade,
                    "일자": no_activity_match.group(1) if not no_activity_match.group(2) else f"{no_activity_match.group(1)} - {no_activity_match.group(2)}",
                    "장소": no_activity_match.group(3),
                    "활동내용": activity,
                    "시간": int(no_activity_match.group(4)),
                    "누계시간": int(no_activity_match.group(5))
                }
                result.append(entry)

                # 다음 줄을 활동내용으로 사용했으면 스킵
                if next_text and not date_start.match(lines[i + 1] if i + 1 < len(lines) else ""):
                    i += 2
                else:
                    i += 1
                continue

            # 3. 어느 패턴에도 안 맞으면 스킵 (활동내용 텍스트만 있는 줄)
            i += 1

        return result

    def parse_reading(self, tables: List[List[List[str]]]) -> List[Dict[str, Any]]:
        """
        독서활동상황 테이블 파싱

        입력 테이블 구조:
        - Row 0: 섹션 헤더 ('7. 독서활동상황') 또는 컬럼 헤더 (페이지 넘김)
        - Row 1: 컬럼 헤더 ('학년', '과목 또는 영역', '독서 활동 상황')
        - Row 2~: 데이터

        컬럼 구조 (3개):
        [0]학년, [1]과목 또는 영역, [2]독서 활동 상황
        """
        result = []
        current_grade = None
        current_subject = None

        for table in tables:
            for row in table:
                if not row or len(row) < 3:
                    continue

                row_text = ''.join(str(cell or '') for cell in row).replace(' ', '')

                # 헤더 row 스킵
                if '독서활동상황' in row_text or '독서활동' in row_text:
                    continue
                if '학년' in row_text and '과목' in row_text and '영역' in row_text:
                    continue

                # 학년 처리 (빈 값이면 이전 학년 유지)
                grade_cell = self._clean_text(row[0])
                if grade_cell and grade_cell.isdigit():
                    current_grade = int(grade_cell)
                    current_subject = None  # 새 학년이면 과목 초기화

                if current_grade is None:
                    continue

                # 과목 처리 (빈 값이면 이전 과목 유지)
                subject_cell = self._clean_text(row[1])
                if subject_cell:
                    current_subject = subject_cell

                # 독서활동 내용
                reading_content = self._clean_text(row[2])

                # 내용이 비어있으면 스킵
                if not reading_content:
                    continue

                reading_entry = {
                    "학년": current_grade,
                    "과목": current_subject or '',
                    "독서활동": reading_content
                }

                result.append(reading_entry)

        return result

    def parse_creative(self, tables: List[List[List[str]]]) -> Dict[str, Any]:
        """
        창의적 체험활동상황 테이블 파싱

        입력 테이블 구조가 다양함:
        - 섹션 헤더: '5. 창의적 체험활동상황'
        - 컬럼 헤더: '학년', '영역', '시간', '특기사항', (희망분야)

        영역 순서: 자율 → 동아리 → 진로 (한 학년 사이클)
        - 진로활동에만 희망분야 존재
        - 특기사항이 다음 row에 이어지는 경우 있음

        반환값:
        {
            "창의적체험활동": [...],
            "희망분야": [...]
        }
        """
        activities = []
        wishes = []

        # 영역 사이클로 학년 추적
        area_cycle = ['자율', '동아리', '진로']
        current_grade = 0
        current_area_index = -1
        current_area = None
        current_hours = 0
        content_buffer = ""

        # 복합 영역 대기 상태 (첫 번째 영역 특기사항이 다음 row에 올 때)
        pending_area = None  # 대기 중인 영역명
        pending_hours = 0    # 대기 중인 시간
        pending_grade = 0    # 대기 중인 학년

        for table in tables:
            for row in table:
                if not row or len(row) < 3:
                    continue

                row_text = ''.join(str(cell or '') for cell in row).replace(' ', '')

                # 헤더 row 스킵
                if '창의적체험활동' in row_text or '창의적' in row_text and '체험활동' in row_text:
                    continue
                if '학년' in row_text and '영역' in row_text and '시간' in row_text:
                    continue
                if row_text == '영역시간특기사항':
                    continue
                # 컬럼 헤더 row 스킵 (시간, 특기사항만 있는 row)
                if row[0] is None and row[1] is None and '시간' in str(row[2] or '') and '특기사항' in str(row[3] or ''):
                    continue

                # row[0]: 학년, row[1]: 영역, row[2]: 시간, row[3]: 특기사항, row[4]: 희망분야
                grade_cell = self._clean_text(row[0]) if len(row) > 0 else ''
                area_cell = self._clean_text(row[1]) if len(row) > 1 else ''
                hours_cell = row[2] if len(row) > 2 else ''
                content_cell = self._clean_text(row[3]) if len(row) > 3 else ''
                wish_cell = self._clean_text(row[4]) if len(row) > 4 else ''

                # 영역 감지 (자율활동, 동아리활동, 진로활동)
                detected_areas = []
                for area in area_cycle:
                    if area in area_cell:
                        detected_areas.append(area)

                # 새 영역 시작
                if detected_areas:
                    # 이전 영역 저장 (학년 업데이트 전에 저장해야 함)
                    prev_grade = current_grade  # 이전 학년 보존

                    # 첫 번째 감지된 영역 처리
                    first_area = detected_areas[0]
                    first_area_idx = area_cycle.index(first_area)

                    # 학년 업데이트 (새 사이클 시작 또는 명시적 학년)
                    if grade_cell and grade_cell.isdigit():
                        current_grade = int(grade_cell)
                    elif first_area_idx <= current_area_index:
                        # 사이클이 다시 시작 (자율이 다시 나옴)
                        current_grade += 1

                    # 이전 영역 저장 (이전 학년 사용)
                    if current_area and content_buffer:
                        activities.append({
                            "학년": prev_grade,
                            "영역": current_area,
                            "시간": current_hours,
                            "특기사항": content_buffer.strip()
                        })
                        content_buffer = ""

                    current_area_index = first_area_idx
                    current_area = first_area
                    current_hours = self._to_int(hours_cell)

                    # 특기사항 시작
                    if content_cell:
                        content_buffer = content_cell

                    # 희망분야 처리 (진로활동)
                    if first_area == '진로':
                        wish_value = self._extract_wish(content_cell, wish_cell)
                        if wish_value:
                            wishes.append({
                                "학년": current_grade,
                                "희망분야": wish_value
                            })

                    # 복합 영역 처리 (동아리활동\n진로활동)
                    if len(detected_areas) > 1:
                        if content_buffer:
                            # 특기사항이 이미 있으면 바로 저장
                            activities.append({
                                "학년": current_grade,
                                "영역": first_area,
                                "시간": current_hours,
                                "특기사항": content_buffer.strip()
                            })
                        else:
                            # 특기사항이 없으면 pending 상태로 (다음 row에서 올 것)
                            pending_area = first_area
                            pending_hours = current_hours
                            pending_grade = current_grade

                        # 두 번째 영역으로 전환
                        current_area = detected_areas[1]
                        current_area_index = area_cycle.index(detected_areas[1])
                        current_hours = 0  # 다음 row에서 시간 받음
                        content_buffer = ""  # 버퍼 초기화

                elif current_area:
                    # 이어지는 데이터 row (영역 없이 특기사항만 있는 경우)
                    new_hours = self._to_int(hours_cell) if hours_cell and str(hours_cell).strip().isdigit() else 0

                    # pending 영역이 있으면 먼저 처리 (복합 영역의 첫 번째)
                    if pending_area and content_cell and new_hours == 0:
                        # 특기사항이 있고 시간이 없으면 pending 영역의 특기사항
                        activities.append({
                            "학년": pending_grade,
                            "영역": pending_area,
                            "시간": pending_hours,
                            "특기사항": content_cell
                        })
                        pending_area = None
                        pending_hours = 0
                        pending_grade = 0
                        continue  # 이 row는 pending 영역 처리 완료

                    if new_hours > 0:
                        # 새 시간이 있으면 새 항목 (복합 영역의 두 번째)
                        # pending 영역이 아직 있으면 빈 특기사항으로 저장
                        if pending_area:
                            activities.append({
                                "학년": pending_grade,
                                "영역": pending_area,
                                "시간": pending_hours,
                                "특기사항": ""
                            })
                            pending_area = None
                            pending_hours = 0
                            pending_grade = 0

                        # 이전 영역 저장 (content_buffer가 있고 시간도 있는 경우만)
                        if content_buffer and current_hours > 0:
                            activities.append({
                                "학년": current_grade,
                                "영역": current_area,
                                "시간": current_hours,
                                "특기사항": content_buffer.strip()
                            })
                            content_buffer = ""
                        current_hours = new_hours

                    # 특기사항 이어붙이기
                    if content_cell:
                        if content_buffer:
                            content_buffer += ' ' + content_cell
                        else:
                            content_buffer = content_cell

                    # 희망분야 처리
                    if current_area == '진로':
                        wish_value = self._extract_wish(content_cell, wish_cell)
                        if wish_value and not any(w['학년'] == current_grade for w in wishes):
                            wishes.append({
                                "학년": current_grade,
                                "희망분야": wish_value
                            })

        # 마지막 영역 저장
        if current_area and content_buffer:
            activities.append({
                "학년": current_grade,
                "영역": current_area,
                "시간": current_hours,
                "특기사항": content_buffer.strip()
            })

        return {
            "창의적체험활동": activities,
            "희망분야": wishes
        }

    def _extract_wish(self, content: str, wish_cell: str) -> str:
        """희망분야 추출"""
        # 별도 컬럼에 있는 경우
        if wish_cell:
            return wish_cell

        # 특기사항 내에 '희망분야 XXX' 형태로 있는 경우
        if '희망분야' in content:
            match = re.search(r'희망분야\s*([^\n]+?)(?:\n|$)', content)
            if match:
                wish = match.group(1).strip()
                return wish
        return ''

    def parse_behavior(self, tables: List[List[List[str]]]) -> List[Dict[str, Any]]:
        """
        행동특성 및 종합의견 테이블 파싱

        입력 테이블 구조:
        - Row 0: 컬럼 헤더 ('학년', '행 동 특 성 및 종 합 의 견')
        - Row 1~: 학년별 데이터

        특이사항:
        - 페이지 넘김 시 학년이 빈 값('')이면 이전 학년의 내용 이어짐
        - 비공개 안내문구 (「공공기관의 정보공개에 관한 법률」) 그대로 저장

        컬럼 구조 (2개):
        [0]학년, [1]행동특성 및 종합의견
        """
        result = []
        current_grade = None
        content_buffer = {}  # 학년별 내용 버퍼 (이어지는 내용 처리)

        for table in tables:
            for row in table:
                if not row or len(row) < 2:
                    continue

                row_text = ''.join(str(cell or '') for cell in row).replace(' ', '')

                # 헤더 row 스킵
                if '행동특성' in row_text and '종합의견' in row_text and '학년' in row_text:
                    continue

                # 학년 처리
                grade_cell = self._clean_text(row[0])

                if grade_cell and grade_cell.isdigit():
                    # 새 학년 시작
                    current_grade = int(grade_cell)
                    content = self._clean_text(row[1])
                    if content:
                        content_buffer[current_grade] = content
                elif grade_cell == '' and current_grade is not None:
                    # 이전 학년 내용 이어짐 (페이지 넘김)
                    content = self._clean_text(row[1])
                    if content and current_grade in content_buffer:
                        content_buffer[current_grade] += ' ' + content
                    elif content:
                        content_buffer[current_grade] = content

        # 버퍼에서 결과 생성
        for grade in sorted(content_buffer.keys()):
            result.append({
                "학년": grade,
                "내용": content_buffer[grade]
            })

        return result

    def parse_grades(self, tables: List[List[List[str]]]) -> Dict[str, List[Dict[str, Any]]]:
        """
        교과학습발달상황 테이블 파싱

        테이블 구조:
        - 주요과목: 8컬럼 (학기, 교과, 과목, 단위수, 원점수/과목평균(표준편차), 성취도(수강자수), 석차등급, 비고)
        - 진로선택: '<진로 선택 과목>'으로 시작, 8컬럼 (석차등급 대신 성취도별분포비율)
        - 체육예술: '<체육ㆍ예술>'으로 시작, 6컬럼

        순서: 주요과목 → 진로선택 → 체육예술 (1학년) → 주요과목 → 진로선택 → 체육예술 (2학년) → ...

        데이터 특성:
        - 한 셀에 여러 과목이 \n으로 구분됨 (원본 PDF에서는 한 행당 한 과목)
        - 학교자율과정은 스킵
        """
        result = {
            "주요과목": [],
            "진로선택": [],
            "체육예술": []
        }

        # 상태: 'main'(주요과목), 'career'(진로선택), 'pe_art'(체육예술)
        type_cycle = ['main', 'career', 'pe_art']
        current_type_idx = 0
        current_grade = 1

        for table in tables:
            for row in table:
                if not row:
                    continue

                row_text = ''.join(str(cell or '') for cell in row).replace(' ', '')

                # 헤더 스킵
                if '교과학습발달상황' in row_text or '6.교과학습' in row_text:
                    continue
                if '학기' in row_text and '교과' in row_text and '과목' in row_text:
                    continue

                # 타입 전환 감지
                if '진로선택과목' in row_text or '<진로선택' in row_text:
                    if current_type_idx == 0:  # main → career
                        current_type_idx = 1
                    continue
                if '체육ㆍ예술' in row_text or '<체육' in row_text or '체육·예술' in row_text:
                    if current_type_idx <= 1:  # career → pe_art
                        current_type_idx = 2
                    continue

                # [학년] 패턴 감지
                grade_match = re.search(r'\[(\d)학년\]', row_text)
                if grade_match:
                    new_grade = int(grade_match.group(1))
                    if new_grade > current_grade:
                        current_grade = new_grade
                        current_type_idx = 0  # 새 학년은 주요과목부터 시작
                    continue

                # 빈 row 스킵
                if not row_text or row_text.replace('.', '').replace(' ', '') == '':
                    continue

                # 타입별 파싱
                current_type = type_cycle[current_type_idx]

                if current_type == 'main':
                    self._parse_main_grades(row, current_grade, result["주요과목"])
                elif current_type == 'career':
                    self._parse_career_grades(row, current_grade, result["진로선택"])
                elif current_type == 'pe_art':
                    self._parse_pe_art_grades(row, current_grade, result["체육예술"])

        return result

    def _parse_main_grades(self, row: List, grade: int, result_list: List[Dict[str, Any]]):
        """주요과목 성적 파싱 (8컬럼)"""
        if len(row) < 8:
            return

        # 각 컬럼에서 \n으로 분리된 값들
        semesters = str(row[0] or '').split('\n')
        subjects_dept = str(row[1] or '').split('\n')  # 교과
        subjects_name = str(row[2] or '').split('\n')  # 과목
        units = str(row[3] or '').split('\n')          # 단위수
        scores = str(row[4] or '').split('\n')         # 원점수/과목평균(표준편차)
        grades_str = str(row[5] or '').split('\n')     # 성취도(수강자수)
        ranks = str(row[6] or '').split('\n')          # 석차등급
        notes = str(row[7] or '').split('\n')          # 비고

        # 가장 긴 리스트 기준으로 반복
        max_len = max(len(semesters), len(subjects_name), 1)

        for i in range(max_len):
            subject_name = subjects_name[i].strip() if i < len(subjects_name) else ''

            # 학교자율과정 스킵
            if '학교자율과정' in subject_name:
                continue

            # 과목명이 없으면 스킵
            if not subject_name:
                continue

            # 헤더 행 스킵
            if subject_name == '과목':
                continue

            entry = {
                "학년": grade,
                "학기": self._to_int(semesters[i] if i < len(semesters) else ''),
                "교과": subjects_dept[i].strip() if i < len(subjects_dept) else '',
                "과목": subject_name,
                "단위수": self._to_int(units[i] if i < len(units) else ''),
                "원점수_과목평균": scores[i].strip() if i < len(scores) else '',
                "성취도_수강자수": grades_str[i].strip() if i < len(grades_str) else '',
                "석차등급": self._to_int(ranks[i] if i < len(ranks) else ''),
                "비고": notes[i].strip() if i < len(notes) else ''
            }

            result_list.append(entry)

    def _parse_career_grades(self, row: List, grade: int, result_list: List[Dict[str, Any]]):
        """진로선택 과목 성적 파싱 (8컬럼, 석차등급 대신 성취도별분포비율)"""
        if len(row) < 8:
            return

        semesters = str(row[0] or '').split('\n')
        subjects_dept = str(row[1] or '').split('\n')
        subjects_name = str(row[2] or '').split('\n')
        units = str(row[3] or '').split('\n')
        scores = str(row[4] or '').split('\n')
        grades_str = str(row[5] or '').split('\n')
        distribution = str(row[6] or '').split('\n')  # 성취도별분포비율
        notes = str(row[7] or '').split('\n')

        max_len = max(len(semesters), len(subjects_name), 1)

        for i in range(max_len):
            subject_name = subjects_name[i].strip() if i < len(subjects_name) else ''

            if '학교자율과정' in subject_name:
                continue

            if not subject_name:
                continue

            if subject_name == '과목':
                continue

            entry = {
                "학년": grade,
                "학기": self._to_int(semesters[i] if i < len(semesters) else ''),
                "교과": subjects_dept[i].strip() if i < len(subjects_dept) else '',
                "과목": subject_name,
                "단위수": self._to_int(units[i] if i < len(units) else ''),
                "원점수_과목평균": scores[i].strip() if i < len(scores) else '',
                "성취도_수강자수": grades_str[i].strip() if i < len(grades_str) else '',
                "성취도별분포비율": distribution[i].strip() if i < len(distribution) else '',
                "비고": notes[i].strip() if i < len(notes) else ''
            }

            result_list.append(entry)

    def _parse_pe_art_grades(self, row: List, grade: int, result_list: List[Dict[str, Any]]):
        """체육/예술 성적 파싱 (6컬럼)"""
        if len(row) < 6:
            return

        semesters = str(row[0] or '').split('\n')
        subjects_dept = str(row[1] or '').split('\n')
        subjects_name = str(row[2] or '').split('\n')
        units = str(row[3] or '').split('\n')
        grades_str = str(row[4] or '').split('\n')  # 성취도
        notes = str(row[5] or '').split('\n')

        max_len = max(len(semesters), len(subjects_name), 1)

        for i in range(max_len):
            subject_name = subjects_name[i].strip() if i < len(subjects_name) else ''

            if '학교자율과정' in subject_name:
                continue

            if not subject_name:
                continue

            if subject_name == '과목':
                continue

            entry = {
                "학년": grade,
                "학기": self._to_int(semesters[i] if i < len(semesters) else ''),
                "교과": subjects_dept[i].strip() if i < len(subjects_dept) else '',
                "과목": subject_name,
                "단위수": self._to_int(units[i] if i < len(units) else ''),
                "성취도": grades_str[i].strip() if i < len(grades_str) else '',
                "비고": notes[i].strip() if i < len(notes) else ''
            }

            result_list.append(entry)

    def parse_subject_remarks(self, tables: List[List[List[str]]]) -> List[Dict[str, Any]]:
        """
        세부능력 및 특기사항 테이블 파싱

        테이블 구조:
        - 2컬럼: [0]과목, [1]세부능력 및 특기사항
        - 과목 셀에 과목명이 없으면, 내용에서 '과목명:' 또는 '(학기)과목명:' 패턴으로 추출

        학년은 교과학습발달상황과 번갈아 나오므로 별도 추적 필요
        순서: 주요과목 세특 → 진로선택 세특 → 체육예술 세특 (per 학년)
        """
        result = []
        current_grade = 1

        for table in tables:
            for row in table:
                if not row or len(row) < 2:
                    continue

                row_text = ''.join(str(cell or '') for cell in row).replace(' ', '')

                # 헤더 스킵
                if '세부능력' in row_text and '특기사항' in row_text and '과목' in row_text:
                    continue

                # [학년] 패턴 감지
                grade_match = re.search(r'\[(\d)학년\]', row_text)
                if grade_match:
                    new_grade = int(grade_match.group(1))
                    if new_grade > current_grade:
                        current_grade = new_grade
                    continue

                subject_cell = self._clean_text(row[0])
                content_cell = str(row[1] or '')

                # 학교자율과정 스킵
                if '학교자율과정' in subject_cell or '학교자율과정' in content_cell:
                    continue

                # 빈 내용 스킵
                if not content_cell.strip():
                    continue

                # 과목 셀에 과목명이 있는 경우
                if subject_cell and subject_cell not in ['', '과목']:
                    # 내용에서 여러 과목 분리 (과목명: 패턴)
                    entries = self._parse_remarks_content(content_cell, subject_cell, current_grade)
                    result.extend(entries)
                else:
                    # 과목 셀이 비어있는 경우, 내용에서 과목 추출
                    entries = self._parse_remarks_content(content_cell, None, current_grade)
                    result.extend(entries)

        return result

    def _parse_remarks_content(self, content: str, default_subject: Optional[str], grade: int) -> List[Dict[str, Any]]:
        """
        세부능력 및 특기사항 내용 파싱

        패턴: '과목명:' 또는 '(1학기)과목명:' 또는 '(2학기)과목명:'
        """
        result = []

        # 과목명: 패턴 찾기
        # 패턴: (학기)?과목명: 형태
        # 예: 국어:, (1학기)국어:, (2학기)수학Ⅰ:
        pattern = r'(?:\((\d)학기\))?([가-힣a-zA-ZⅠⅡ]+(?:\s*[가-힣a-zA-ZⅠⅡ]*)*)\s*:'

        # 모든 과목 패턴 위치 찾기
        matches = list(re.finditer(pattern, content))

        if not matches:
            # 패턴이 없으면 기본 과목 사용
            if default_subject:
                result.append({
                    "학년": grade,
                    "과목": default_subject,
                    "내용": content.strip()
                })
            return result

        # 각 과목별 내용 추출
        for i, match in enumerate(matches):
            semester = match.group(1)  # 학기 (없을 수 있음)
            subject = match.group(2).strip()  # 과목명

            # 학교자율과정 스킵
            if '학교자율과정' in subject:
                continue

            # 내용 범위: 현재 매치 끝 ~ 다음 매치 시작 (또는 끝)
            start_idx = match.end()
            end_idx = matches[i + 1].start() if i + 1 < len(matches) else len(content)

            subject_content = content[start_idx:end_idx].strip()

            # 과목명에 학기 포함 표시
            if semester:
                subject_with_semester = f"({semester}학기){subject}"
            else:
                subject_with_semester = subject

            result.append({
                "학년": grade,
                "과목": subject_with_semester,
                "내용": subject_content
            })

        return result

    def parse_grades_and_remarks(self, tables: List[List[List[str]]]) -> Dict[str, Any]:
        """
        교과학습발달상황 + 세부능력및특기사항 통합 파싱

        학년 전환 기준: 체육예술 세특 이후, 주요과목 교과성적이 다시 나타날 때
        [학년] 패턴은 신뢰하지 않음

        테이블 순서 (학년별 사이클):
        주요과목 교과성적 → 주요과목 세특 → 진로선택 교과성적 → 진로선택 세특
        → 체육예술 교과성적 → 체육예술 세특 → (학년+1) → 반복

        Returns:
        {
            "교과학습발달상황": {
                "1학년": {"주요": [...], "진로": [...], "체육예술": [...]},
                "2학년": {...},
                "3학년": {...}
            },
            "세부능력및특기사항": {
                "1학년": {"주요": [...], "진로": [...], "체육예술": [...]},
                ...
            }
        }
        """
        # 결과 구조 초기화
        result = {
            "교과학습발달상황": {},
            "세부능력및특기사항": {}
        }

        # 상태 추적
        current_grade = 1
        # 사이클 상태: 'main', 'career', 'pe'
        current_type = 'main'
        # 마지막 테이블 종류: 'grade' or 'remark'
        last_table_kind = None

        # 세특 이어붙임용 버퍼
        last_subject = None

        for table in tables:
            table_type = self._detect_table_type(table)

            if table_type is None:
                continue

            # [n학년] 마커만 있는 테이블 처리
            if table_type and table_type.startswith('grade_marker_'):
                new_grade = int(table_type.split('_')[-1])
                current_grade = new_grade
                current_type = 'main'  # 새 학년 시작시 주요로 리셋
                continue

            # [n학년] 마커 + 교과성적 데이터가 함께 있는 테이블 처리
            if table_type and table_type.startswith('main_grade_with_marker_'):
                new_grade = int(table_type.split('_')[-1])
                current_grade = new_grade
                current_type = 'main'
                table_type = 'main_grade'  # main_grade로 변환하여 아래에서 파싱

            # 세특 테이블은 이전 타입을 따라감
            if table_type == 'remark':
                table_type = f'{current_type}_remark'

            # 연속 교과성적 테이블은 이전 타입을 따라감
            if table_type == 'continuation_grade':
                table_type = f'{current_type}_grade'

            # 학년 전환 감지: 체육예술 이후 주요과목 교과성적이 나오면 (백업 로직)
            if table_type == 'main_grade' and current_type == 'pe' and last_table_kind == 'remark':
                current_grade += 1
                current_type = 'main'

            # 타입 전환
            if table_type == 'main_grade':
                current_type = 'main'
                last_table_kind = 'grade'
            elif table_type == 'main_remark':
                last_table_kind = 'remark'
            elif table_type == 'career_grade':
                current_type = 'career'
                last_table_kind = 'grade'
            elif table_type == 'career_remark':
                last_table_kind = 'remark'
            elif table_type == 'pe_grade':
                current_type = 'pe'
                last_table_kind = 'grade'
            elif table_type == 'pe_remark':
                last_table_kind = 'remark'

            # 학년 키 초기화
            grade_key = f"{current_grade}학년"
            if grade_key not in result["교과학습발달상황"]:
                result["교과학습발달상황"][grade_key] = {"주요": [], "진로": [], "체육예술": []}
            if grade_key not in result["세부능력및특기사항"]:
                result["세부능력및특기사항"][grade_key] = {"주요": [], "진로": [], "체육예술": []}

            # 테이블 타입별 파싱
            if table_type == 'main_grade':
                entries = self._parse_grade_table(table, current_grade, 'main')
                result["교과학습발달상황"][grade_key]["주요"].extend(entries)

            elif table_type == 'main_remark':
                entries = self._parse_remark_table(table, current_grade, last_subject)
                result["세부능력및특기사항"][grade_key]["주요"].extend(entries)
                if entries:
                    last_subject = entries[-1].get("과목")

            elif table_type == 'career_grade':
                entries = self._parse_grade_table(table, current_grade, 'career')
                result["교과학습발달상황"][grade_key]["진로"].extend(entries)

            elif table_type == 'career_remark':
                entries = self._parse_remark_table(table, current_grade, last_subject)
                result["세부능력및특기사항"][grade_key]["진로"].extend(entries)
                if entries:
                    last_subject = entries[-1].get("과목")

            elif table_type == 'pe_grade':
                entries = self._parse_grade_table(table, current_grade, 'pe')
                result["교과학습발달상황"][grade_key]["체육예술"].extend(entries)

            elif table_type == 'pe_remark':
                entries = self._parse_remark_table(table, current_grade, last_subject)
                result["세부능력및특기사항"][grade_key]["체육예술"].extend(entries)
                if entries:
                    last_subject = entries[-1].get("과목")

        # 세특: 같은 과목 병합
        for grade_key in result["세부능력및특기사항"]:
            for type_name in result["세부능력및특기사항"][grade_key]:
                entries = result["세부능력및특기사항"][grade_key][type_name]
                result["세부능력및특기사항"][grade_key][type_name] = self._merge_same_subjects(entries)

        return result

    def _detect_table_type(self, table: List[List[str]]) -> Optional[str]:
        """
        테이블 타입 감지

        Returns:
        - 'main_grade': 주요과목 교과성적
        - 'main_remark': 주요과목 세특
        - 'career_grade': 진로선택 교과성적
        - 'career_remark': 진로선택 세특
        - 'pe_grade': 체육예술 교과성적
        - 'pe_remark': 체육예술 세특
        - None: 해당 없음
        """
        if not table or len(table) < 1:
            return None

        # 헤더 row 텍스트
        first_row_text = ''.join(str(cell or '') for cell in table[0]).replace(' ', '')

        # 행동특성및종합의견, 독서활동상황 등 다른 섹션은 세특 아님
        if '행동특성' in first_row_text or '종합의견' in first_row_text:
            return None
        if '독서활동' in first_row_text:
            return None

        # [n학년] 마커 감지 - 내부에 교과성적 데이터가 있는지 확인
        import re
        grade_marker_match = re.search(r'\[(\d)학년\]', first_row_text)
        if grade_marker_match:
            # 테이블 내부에 학기/교과/과목 헤더가 있는지 확인
            for row in table[1:4]:
                row_text = ''.join(str(cell or '') for cell in row).replace(' ', '')
                if '학기' in row_text and '교과' in row_text and '과목' in row_text:
                    # 마커 + 교과성적 데이터가 함께 있는 테이블
                    return f'main_grade_with_marker_{grade_marker_match.group(1)}'
            # 마커만 있는 테이블
            return f'grade_marker_{grade_marker_match.group(1)}'

        # 세특 테이블 감지 (최우선 - 헤더 기반)
        # 빈 데이터여도 타입은 인식해야 학년/타입 사이클 유지됨
        if '과목' in first_row_text and '세부능력' in first_row_text:
            return 'remark'

        # 전체 테이블 텍스트 (처음 4개 row - 교과학습발달상황 헤더 테이블 포함)
        full_text = ''
        for row in table[:4]:
            full_text += ''.join(str(cell or '') for cell in row).replace(' ', '')

        # 빈 테이블 또는 해당사항없음 스킵 (세특 헤더 체크 후)
        if '해당사항없음' in full_text or '해당내용은「공공기관' in full_text:
            return None

        # 진로선택 교과성적 - 헤더 키워드로 감지
        if '진로선택과목' in full_text or '<진로선택' in full_text:
            return 'career_grade'

        # 진로선택 교과성적 - 성취도별분포비율 컬럼 구조로 감지 (연속 테이블)
        # 주요과목은 성취도별분포비율 컬럼이 없음
        if '성취도별' in first_row_text and '분포비율' in first_row_text:
            return 'career_grade'

        # 체육예술 교과성적
        if '체육ㆍ예술' in full_text or '<체육' in full_text or '체육·예술' in full_text:
            return 'pe_grade'

        # 주요과목 교과성적 (학기/교과/과목 컬럼 구조 - 첫 번째 또는 내부 row에서)
        if '학기' in first_row_text and '교과' in first_row_text and '과목' in first_row_text:
            return 'main_grade'

        # 교과학습발달상황 섹션 헤더가 있는 테이블 (내부에 학기/교과/과목 헤더 포함)
        if '교과학습발달상황' in first_row_text:
            # 내부 row에서 학기/교과/과목 헤더 찾기
            for row in table[1:4]:
                row_text = ''.join(str(cell or '') for cell in row).replace(' ', '')
                if '학기' in row_text and '교과' in row_text and '과목' in row_text:
                    return 'main_grade'

        # 교과성적 연속 테이블 (헤더 없이 데이터만 있는 경우)
        if len(table[0]) >= 6 and self._looks_like_grade_data(table[0]):
            return 'continuation_grade'

        # 2컬럼이고 두 번째 컬럼에 긴 텍스트가 있는 경우 (세특 연속 테이블)
        if len(table) > 1 and len(table[0]) == 2:
            content = str(table[1][1] or '') if len(table[1]) > 1 else ''
            if len(content) > 100:
                return 'remark'

        return None

    def _is_remark_table(self, table: List[List[str]]) -> bool:
        """세특 테이블인지 확인"""
        if not table:
            return False

        first_row_text = ''.join(str(cell or '') for cell in table[0]).replace(' ', '')

        # '과목' + '세부능력및특기사항' 헤더
        if '과목' in first_row_text and '세부능력' in first_row_text:
            return True

        # 2컬럼이고 두 번째 컬럼에 긴 텍스트가 있는 경우
        if len(table) > 1 and len(table[0]) == 2:
            content = str(table[1][1] or '') if len(table[1]) > 1 else ''
            if len(content) > 100:  # 세특은 보통 긴 텍스트
                return True

        return False

    def _looks_like_grade_data(self, row: List) -> bool:
        """교과성적 데이터 row처럼 보이는지 확인"""
        if len(row) < 6:
            return False

        # 첫 번째 셀이 학기(1 또는 2)인지
        first_cell = str(row[0] or '').strip()
        if first_cell in ['1', '2'] or '\n' in first_cell:
            return True

        return False

    def _parse_grade_table(self, table: List[List[str]], grade: int, grade_type: str) -> List[Dict[str, Any]]:
        """
        교과성적 테이블 파싱

        grade_type: 'main', 'career', 'pe'
        """
        result = []

        for row in table:
            if not row:
                continue

            row_text = ''.join(str(cell or '') for cell in row).replace(' ', '')

            # 헤더/타입마커 스킵
            if any(skip in row_text for skip in ['학기', '교과학습', '진로선택', '체육ㆍ예술', '체육·예술', '이수단위합계', '이수학점합계', '[학년]']):
                continue

            # 빈 row 스킵
            if not row_text or row_text.replace('.', '').replace(' ', '') == '':
                continue

            # 타입별 파싱
            if grade_type == 'pe':
                entries = self._parse_pe_art_row(row, grade)
            else:
                entries = self._parse_main_career_row(row, grade, grade_type)

            result.extend(entries)

        return result

    def _parse_main_career_row(self, row: List, grade: int, grade_type: str) -> List[Dict[str, Any]]:
        """주요과목/진로선택 성적 row 파싱"""
        result = []

        if len(row) < 7:
            return result

        # 각 컬럼에서 \n으로 분리
        semesters = self._split_cell(row[0])
        subjects_dept = self._split_cell(row[1])  # 교과
        subjects_name = self._split_cell(row[2])
        units = self._split_cell(row[3])
        scores = self._split_cell(row[4])
        grades_str = self._split_cell(row[5])
        col6 = self._split_cell(row[6]) if len(row) > 6 else []

        # 학기 값은 첫 번째에만 있음 - 나머지 과목에도 동일하게 적용
        base_semester = self._to_int(semesters[0]) if semesters else 0
        if base_semester == 0:
            return result

        max_len = max(len(subjects_name), 1)

        # 석차등급이 없는 과목 식별 (탐구실험 등)
        # PDF에서 빈 셀이 누락되어 인덱스가 밀리는 문제 해결
        no_rank_subjects = []
        for i, subj in enumerate(subjects_name):
            if '탐구실험' in subj or '실험' in subj:
                no_rank_subjects.append(i)

        # 석차등급 인덱스 오프셋 계산
        rank_offset = 0

        for i in range(max_len):
            subject_name = subjects_name[i].strip() if i < len(subjects_name) else ''

            # 스킵 조건
            if not subject_name or subject_name == '과목':
                continue
            if '학교자율과정' in subject_name:
                continue

            semester = base_semester  # 모든 과목에 같은 학기 적용

            # 교과 값 추출 - 과목명으로 추론 (PDF 줄바꿈 파싱 오류 방지)
            dept_value = self._infer_curriculum(subject_name)

            entry = {
                "학년": grade,
                "학기": semester,
                "교과": dept_value,
                "과목": subject_name,
                "단위수": self._to_int(units[i]) if i < len(units) else 0,
            }

            # 원점수/과목평균(표준편차) 파싱
            score_str = scores[i].strip() if i < len(scores) else ''
            parsed_score = self._parse_score_string(score_str)
            entry.update(parsed_score)

            # 성취도(수강자수) 파싱
            grade_str = grades_str[i].strip() if i < len(grades_str) else ''
            parsed_grade = self._parse_grade_string(grade_str)
            entry.update(parsed_grade)

            if grade_type == 'main':
                # 석차등급이 없는 과목인지 확인
                is_no_rank = i in no_rank_subjects

                if is_no_rank:
                    entry["석차등급"] = None
                    rank_offset += 1  # 다음 과목부터 오프셋 적용
                else:
                    # 오프셋 적용하여 석차등급 가져오기
                    rank_idx = i - rank_offset
                    rank_str = col6[rank_idx].strip() if rank_idx < len(col6) else ''
                    rank_val = self._to_int(rank_str)
                    # 성취도가 P이거나 석차등급이 파싱 안되면 None
                    if entry.get("성취도") == "P" or rank_str == "P" or rank_str == "":
                        entry["석차등급"] = None
                    else:
                        entry["석차등급"] = rank_val if rank_val > 0 else None
            else:
                # 진로선택: 성취도별분포비율
                entry["성취도별분포비율"] = col6[i].strip() if i < len(col6) else ''

            result.append(entry)

        return result

    def _parse_pe_art_row(self, row: List, grade: int) -> List[Dict[str, Any]]:
        """체육예술 성적 row 파싱"""
        result = []

        if len(row) < 5:
            return result

        semesters = self._split_cell(row[0])
        subjects_dept = self._split_cell(row[1])  # 교과
        subjects_name = self._split_cell(row[2])
        units = self._split_cell(row[3])
        grades_str = self._split_cell(row[4])

        # 학기 값은 첫 번째에만 있음 - 나머지 과목에도 동일하게 적용
        base_semester = self._to_int(semesters[0]) if semesters else 0
        if base_semester == 0:
            return result

        max_len = max(len(subjects_name), 1)

        for i in range(max_len):
            subject_name = subjects_name[i].strip() if i < len(subjects_name) else ''

            if not subject_name or subject_name == '과목':
                continue
            if '학교자율과정' in subject_name:
                continue

            semester = base_semester  # 모든 과목에 같은 학기 적용

            # 교과 값 추출 - 과목명으로 추론 (PDF 줄바꿈 파싱 오류 방지)
            dept_value = self._infer_curriculum(subject_name)

            entry = {
                "학년": grade,
                "학기": semester,
                "교과": dept_value,
                "과목": subject_name,
                "단위수": self._to_int(units[i]) if i < len(units) else 0,
                "성취도": grades_str[i].strip() if i < len(grades_str) else ''
            }

            result.append(entry)

        return result

    def _parse_score_string(self, score_str: str) -> Dict[str, Any]:
        """원점수/과목평균(표준편차) 문자열 파싱"""
        result = {"원점수": 0, "과목평균": 0.0, "표준편차": 0.0}

        if not score_str:
            return result

        # 패턴: 80/72.2(18.4) 또는 80/72.2
        match = re.match(r'(\d+)/(\d+\.?\d*)\(?(\d+\.?\d*)?\)?', score_str.replace('\r', ''))
        if match:
            result["원점수"] = int(match.group(1))
            result["과목평균"] = float(match.group(2))
            if match.group(3):
                result["표준편차"] = float(match.group(3))

        return result

    def _parse_grade_string(self, grade_str: str) -> Dict[str, Any]:
        """성취도(수강자수) 문자열 파싱"""
        result = {"성취도": "", "수강자수": 0}

        if not grade_str:
            return result

        # 패턴: B(275) 또는 B
        match = re.match(r'([A-E])\(?(\d+)?\)?', grade_str.replace('\r', ''))
        if match:
            result["성취도"] = match.group(1)
            if match.group(2):
                result["수강자수"] = int(match.group(2))

        return result

    def _split_cell(self, cell) -> List[str]:
        """셀 값을 \n으로 분리"""
        if cell is None:
            return ['']
        cell_str = str(cell).replace('\r', '')
        return [s.strip() for s in cell_str.split('\n')]

    def _infer_curriculum(self, subject_name: str) -> str:
        """
        과목명으로 교과를 추론
        PDF에서 교과 셀이 줄바꿈으로 잘못 분리되는 문제를 해결
        """
        if not subject_name:
            return ""

        name = subject_name.strip()

        # 국어 교과
        if name in ['국어', '문학', '독서', '화법과 작문', '언어와 매체'] or \
           any(k in name for k in ['실용 국어', '심화 국어', '고전 읽기']):
            return "국어"

        # 수학 교과
        # 수학Ⅰ, 수학Ⅱ (로마 숫자) + 수학I, 수학II (라틴 문자) 모두 지원
        if name in ['수학', '확률과 통계', '미적분', '기하'] or \
           any(k in name for k in ['수학Ⅰ', '수학Ⅱ', '수학 Ⅰ', '수학 Ⅱ',
                                    '수학I', '수학II', '수학 I', '수학 II',
                                    '경제 수학', '수학과제', '기본수학', '실용수학']) or \
           '수학' in name:
            return "수학"

        # 영어 교과
        if any(k in name for k in ['영어', 'English']):
            return "영어"

        # 한국사
        if '한국사' in name:
            return "한국사"

        # 사회 교과
        # 지역 이해, 사회문제 탐구, 사회과제 연구 등 포함
        if name in ['통합사회', '한국지리', '세계지리', '세계사', '동아시아사',
                    '경제', '정치와 법', '사회·문화', '사회문화',
                    '생활과 윤리', '윤리와 사상', '지역 이해', '사회문제 탐구'] or \
           any(k in name for k in ['사회', '지리', '윤리', '정치', '역사', '지역']):
            return "사회"

        # 과학 교과
        if name in ['통합과학', '과학탐구실험'] or \
           any(k in name for k in ['물리', '화학', '생명과학', '지구과학', '과학']):
            return "과학"

        # 체육 교과
        if any(k in name for k in ['체육', '운동', '스포츠']):
            return "체육"

        # 예술 교과 (음악/미술)
        if any(k in name for k in ['음악', '미술', '연극', '예술']):
            return "예술"

        # 기술·가정/정보 교과
        if any(k in name for k in ['기술', '가정', '정보', '로봇', '공학', '농업', '창의 경영']):
            return "기술·가정/제2외국어/한문/교양"

        # 제2외국어
        if any(k in name for k in ['독일어', '프랑스어', '스페인어', '중국어', '일본어',
                                    '러시아어', '아랍어', '베트남어']):
            return "제2외국어"

        # 한문
        if '한문' in name:
            return "한문"

        # 교양
        if any(k in name for k in ['철학', '논리학', '심리학', '교육학', '종교', '진로']):
            return "교양"

        # 기본값
        return ""

    def _parse_remark_table(self, table: List[List[str]], grade: int, last_subject: Optional[str]) -> List[Dict[str, Any]]:
        """
        세특 테이블 파싱

        패턴: '과목명: 내용' 형태로 여러 과목이 들어있음
        첫 줄에 과목명이 없으면 last_subject에 이어붙임

        테이블 구조:
        - Row 0: ['과목', '세 부 능 력 및 특 기 사 항']  # 헤더
        - Row 1: ['과목명: 내용...', None]  # 내용이 첫 번째 컬럼에 있음
        """
        result = []

        for row in table:
            if not row:
                continue

            row_text = ''.join(str(cell or '') for cell in row).replace(' ', '')

            # 헤더 스킵
            if '과목' in row_text and '세부능력' in row_text:
                continue

            # 빈 데이터 스킵
            if '해당사항없음' in row_text or '해당내용은「공공기관' in row_text:
                continue

            # 내용 추출: row[0] 또는 row[1] 중 더 긴 것 사용
            content0 = str(row[0] or '') if len(row) > 0 else ''
            content1 = str(row[1] or '') if len(row) > 1 else ''
            content = content0 if len(content0) > len(content1) else content1

            if not content.strip():
                continue

            # 과목명: 패턴으로 분리
            entries = self._extract_remarks_by_subject(content, grade, last_subject)

            if entries:
                result.extend(entries)
                last_subject = entries[-1].get("과목")

        return result

    def _extract_remarks_by_subject(self, content: str, grade: int, last_subject: Optional[str]) -> List[Dict[str, Any]]:
        """
        세특 내용에서 과목별로 분리

        패턴: '과목명:' 또는 '(n학기)과목명:' (앞에 공백이나 줄바꿈)
        """
        result = []

        # 행동특성및종합의견이 내용에 포함되어 있으면 그 이전까지만 사용
        # 일부 PDF에서 세특과 행동특성이 한 셀에 합쳐져 있는 경우가 있음
        behavior_markers = ['행 동 특 성 및 종 합 의 견', '행동특성및종합의견', '행동 특성 및 종합 의견']
        for marker in behavior_markers:
            if marker in content:
                content = content.split(marker)[0]
                break

        # 과목명 패턴: 줄 시작 또는 줄바꿈 후 "(n학기)과목명:" 또는 "과목명:"
        # 과목명은 한글, 영문, 숫자, 특수문자(·, Ⅰ, Ⅱ 등) 포함 가능
        # (1학기)한국사: 또는 한국사: 형태
        # 주의: \s 대신 공백만 허용 (줄바꿈 포함하면 '함\n수학'이 '함 수학'으로 잘못 매칭됨)
        pattern = r'(?:^|\n)((?:\([12]학기\))?[가-힣a-zA-ZⅠⅡ ·]+?):'

        matches = list(re.finditer(pattern, content))

        if not matches:
            # 패턴이 없으면 이전 과목에 이어붙임 또는 전체를 하나로
            if last_subject:
                cleaned_content = content.strip().replace('\n', ' ').replace('\r', ' ')
                return [{
                    "학년": grade,
                    "과목": last_subject,
                    "내용": cleaned_content
                }]
            return []

        # 첫 번째 매치 앞에 내용이 있으면 이전 과목에 이어붙임
        first_match_start = matches[0].start()
        if first_match_start > 0:
            prefix_content = content[:first_match_start].strip().replace('\n', ' ').replace('\r', ' ')
            if prefix_content and last_subject:
                result.append({
                    "학년": grade,
                    "과목": last_subject,
                    "내용": prefix_content
                })

        # 각 과목별 내용 추출
        for i, match in enumerate(matches):
            subject = match.group(1).strip().replace('\r', '')

            # 학교자율과정 스킵
            if '학교자율과정' in subject:
                continue

            # 내용 범위
            start_idx = match.end()
            end_idx = matches[i + 1].start() if i + 1 < len(matches) else len(content)

            subject_content = content[start_idx:end_idx].strip()

            if subject_content:
                # \n을 공백으로 교체
                cleaned_content = subject_content.replace('\n', ' ').replace('\r', ' ')
                result.append({
                    "학년": grade,
                    "과목": subject,
                    "내용": cleaned_content
                })

        return result

    def _merge_same_subjects(self, entries: List[Dict[str, Any]]) -> List[Dict[str, Any]]:
        """
        같은 과목명을 가진 항목들을 병합

        테이블이 페이지에 걸쳐 분리된 경우 같은 과목이 여러 번 나타날 수 있음.
        이를 하나로 병합하여 내용을 이어붙임.
        """
        if not entries:
            return []

        merged = {}
        order = []  # 원래 순서 유지

        for entry in entries:
            subject = entry.get("과목")
            if subject in merged:
                # 같은 과목이면 내용 이어붙임
                merged[subject]["내용"] += " " + entry.get("내용", "")
            else:
                # 새 과목
                merged[subject] = entry.copy()
                order.append(subject)

        return [merged[subj] for subj in order]

    def _to_int(self, value) -> int:
        """문자열을 정수로 변환. '.' 또는 빈 값은 0으로 처리"""
        if value is None:
            return 0
        value = str(value).strip()
        if value == '.' or value == '':
            return 0
        try:
            return int(value)
        except ValueError:
            return 0

    def _clean_text(self, value) -> str:
        """텍스트 정리. None, 개행문자 처리"""
        if value is None:
            return ""
        return str(value).replace('\n', ' ').replace('\r', ' ').strip()
