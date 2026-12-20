from typing import List, Dict, Any
from collections import defaultdict
import re

class StudentRecordEngine:

    # ================================================
    # Score Tables
    # ================================================
    def process_scores(self, tables: Dict[int, List[List[List[str]]]]):
        result = {}

        for grade, rows in tables.items():
            grade_key = f"{grade}학년"
            result[grade_key] = []

            # === 1st Pass: 각 row의 학기 결정 ===
            semester_map = {}  # idx -> semester
            current_semester = 1
            prev_marker = None
            prev_marker_idx = -1

            for idx, row in enumerate(rows):
                if not row:
                    continue

                semester_cell = str(row[0]).strip()
                subject_name = str(row[2]).strip() if len(row) > 2 else ''

                # 학기 마커 발견 (row[0]이 '1' 또는 '2')
                if semester_cell in ['1', '2']:
                    curr_marker = semester_cell

                    # 1 → 2 전환: 역추적하여 '국어' 찾고 그 지점부터 2학기 (없으면 '외국어' 다음 행부터)
                    if prev_marker == '1' and curr_marker == '2':
                        found = False
                        # 먼저 '국어' 찾기
                        for back_idx in range(idx - 1, prev_marker_idx, -1):
                            back_row = rows[back_idx]
                            if len(back_row) > 1:
                                back_category = str(back_row[1]).strip()
                                if back_category == '국어':
                                    for update_idx in range(back_idx, idx):
                                        if update_idx in semester_map:
                                            semester_map[update_idx] = 2
                                    current_semester = 2
                                    found = True
                                    break
                        # '국어' 없으면 '외국어' 찾고 그 다음 행부터 2학기
                        if not found:
                            for back_idx in range(idx - 1, prev_marker_idx, -1):
                                back_row = rows[back_idx]
                                if len(back_row) > 1:
                                    back_category = str(back_row[1]).strip()
                                    if '외국어' in back_category:
                                        # 외국어 다음 행부터 2학기
                                        for update_idx in range(back_idx + 1, idx):
                                            if update_idx in semester_map:
                                                semester_map[update_idx] = 2
                                        current_semester = 2
                                        found = True
                                        break
                        # '국어', '외국어' 없으면 '체육' 찾고 그 지점부터 2학기 (체육/예술 블록)
                        if not found:
                            for back_idx in range(idx - 1, prev_marker_idx, -1):
                                back_row = rows[back_idx]
                                if len(back_row) > 1:
                                    back_category = str(back_row[1]).strip()
                                    if back_category == '체육':
                                        for update_idx in range(back_idx, idx):
                                            if update_idx in semester_map:
                                                semester_map[update_idx] = 2
                                        current_semester = 2
                                        found = True
                                        break
                        if not found:
                            current_semester = 2

                    # 2 → 1 전환: 역추적하여 '국어' 찾고 그 지점부터 1학기 (없으면 '체육')
                    elif prev_marker == '2' and curr_marker == '1':
                        found = False
                        for back_idx in range(idx - 1, prev_marker_idx, -1):
                            back_row = rows[back_idx]
                            if len(back_row) > 1:
                                back_category = str(back_row[1]).strip()
                                if back_category == '국어':
                                    for update_idx in range(back_idx, idx):
                                        if update_idx in semester_map:
                                            semester_map[update_idx] = 1
                                    current_semester = 1
                                    found = True
                                    break
                        if not found:
                            for back_idx in range(idx - 1, prev_marker_idx, -1):
                                back_row = rows[back_idx]
                                if len(back_row) > 1:
                                    back_category = str(back_row[1]).strip()
                                    if back_category == '체육':
                                        for update_idx in range(back_idx, idx):
                                            if update_idx in semester_map:
                                                semester_map[update_idx] = 1
                                        current_semester = 1
                                        found = True
                                        break
                        if not found:
                            current_semester = 1

                    prev_marker = curr_marker
                    prev_marker_idx = idx

                # 과목이 있으면 학기 기록
                if subject_name:
                    semester_map[idx] = current_semester

            # === 2nd Pass: 실제 파싱 ===
            for idx, row in enumerate(rows):
                if not row or len(row) < 5:
                    continue

                subject_name = str(row[2]).strip() if len(row) > 2 else ''
                if not subject_name:
                    continue

                # 학기 결정
                current_semester = semester_map.get(idx, 1)

                # 단위수
                unit = self._safe_int(row[3]) if len(row) > 3 else 0

                # 원점수/평균(표준편차) 파싱
                score_cell = str(row[4]).strip() if len(row) > 4 else ''

                # 성취도만 있는 경우 (체육, 예술, Pass/Non-Pass 등)
                if score_cell in ['A', 'B', 'C', 'D', 'E', 'P']:
                    score_entry = {
                        '학기': current_semester,
                        '과목': subject_name,
                        '단위수': unit,
                        '성취도': score_cell
                    }
                    result[grade_key].append(score_entry)
                    continue

                # 일반 과목 점수 파싱
                raw_score = ''
                avg_score = ''
                std_dev = ''

                # "80/72.2(18.4)" 형태 파싱
                score_pattern = re.match(r'(\d+)/(\d+\.?\d*)\((\d+\.?\d*)\)', score_cell)
                if score_pattern:
                    raw_score = score_pattern.group(1)
                    avg_score = score_pattern.group(2)
                    std_dev = score_pattern.group(3)
                # "87/77.0" 형태 (표준편차 없음)
                else:
                    simple_pattern = re.match(r'(\d+)/(\d+\.?\d*)', score_cell)
                    if simple_pattern:
                        raw_score = simple_pattern.group(1)
                        avg_score = simple_pattern.group(2)

                # 성취도(수강자수)
                achievement_cell = str(row[5]).strip() if len(row) > 5 else ''
                achievement = ''
                num_students = ''
                achievement_match = re.match(r'([A-E])\((\d+)\)', achievement_cell)
                if achievement_match:
                    achievement = achievement_match.group(1)
                    num_students = achievement_match.group(2)

                # 등급 또는 성취도 비율
                rank_cell = str(row[6]).strip() if len(row) > 6 else ''
                rank = ''
                achievement_ratio = ''

                if rank_cell.isdigit():
                    rank = rank_cell
                elif 'A(' in rank_cell or 'B(' in rank_cell:
                    # "A(49.1) B(36.4) C(14.5)" 형태
                    achievement_ratio = rank_cell

                score_entry = {
                    '학기': current_semester,
                    '과목': subject_name,
                    '단위수': unit,
                    '원점수': self._safe_int(raw_score),
                    '평균': float(avg_score) if avg_score else 0.0,
                    '표준편차': float(std_dev) if std_dev else 0.0,
                    '성취도': achievement,
                    '수강자수': self._safe_int(num_students),
                    '등급': self._safe_int(rank) if rank else '',
                    '성취도비율': achievement_ratio
                }

                result[grade_key].append(score_entry)

        return result


    # ================================================
    # Another Table s
    # ================================================
    def process(self, tables: Dict[str, List[List[List[str]]]]):
        result = {}

        process_map = {
            'attendance': self._process_attendance,
            'award': self._process_award,
            'qualification': self._process_qualification,
            'ncs': self._process_ncs,
            'creative': self._process_creative,
            'volunteer': self._process_volunteer,
            'ability': self._process_ability,
            'book': self._process_book,
            'character': self._process_character
        }

        for section_key, tables_value in tables.items():
            if section_key in process_map:
                process_function = process_map[section_key]

                if tables_value:
                    result[section_key] = process_function(tables_value)

            else:
                continue

        return result


    def _process_attendance(self, tables: List[List[List[str]]]) -> Dict[str, Dict[str, Any]]:
        attendance_result = {}

        def safe_int(val):
            if not val: return 0
            val = str(val).strip()
            if val == '.' or val == '': return 0
            try:
                return int(val)
            except ValueError:
                return 0


        for table in tables:
            data_start_index = -1

            for index, row in enumerate(table):
                row_text = ''.join(str(cell) for cell in row).replace(' ', '')

                if '질병' in row_text and '미인정' in row_text and '기타' in row_text:
                    data_start_index = index + 1
                    break

            if data_start_index == -1 or data_start_index >= len(table):
                continue

            for row in table[data_start_index:]:
                if not row or len(row) < 15:
                    continue

                grade = row[0].strip()
                if not grade.isdigit():
                    continue

                grade = f"{safe_int(grade)}학년"

                attendance_recrod = {
                    '학년': safe_int(row[0]),
                    "수업일수": safe_int(row[1]),
                    "결석_질병": safe_int(row[2]),
                    "결석_미인정": safe_int(row[3]),
                    "결석_기타": safe_int(row[4]),
                    "지각_질병": safe_int(row[5]),
                    "지각_미인정": safe_int(row[6]),
                    "지각_기타": safe_int(row[7]),
                    "조퇴_질병": safe_int(row[8]),
                    "조퇴_미인정": safe_int(row[9]),
                    "조퇴_기타": safe_int(row[10]),
                    "결과_질병": safe_int(row[11]),
                    "결과_미인정": safe_int(row[12]),
                    "결과_기타": safe_int(row[13]),
                    "특기사항": row[14]
                }

                attendance_result[grade] = attendance_recrod

        return attendance_result


    def _process_award(self, tables: List[List[List[str]]]) -> List[Any]:
        result = []
        current_grade = ''

        for table in tables:
            for row in table:
                row_text = ''.join(str(cell) for cell in row).replace(' ', '')

                if '수상경력' in row_text or '수상명' in row_text:
                    continue

                if '해당사항없음' in row_text:
                    continue

                if len(row) < 7:
                    continue

                grade_cell = str(row[0]).strip()

                if grade_cell.isdigit():
                    current_grade = grade_cell
                elif grade_cell == '' and current_grade:
                    grade_cell = current_grade
                else:
                    continue

                award_entry = {
                    "학년": self._safe_int(row[0]),
                    "학기": self._safe_int(row[1]),
                    "수상명": str(row[2]).strip(),
                    "등급": str(row[3]).strip(),
                    "수상연월일": str(row[4]).strip(),
                    "수여기관": str(row[5]).strip(),
                    "참가대상": str(row[6]).strip()
                }

                result.append(award_entry)

        return result


    def _process_qualification(self, tables: List[List[List[str]]]):
        result = []

        for table in tables:
            for row in table:
                row_text = ''.join(str(cell) for cell in row).replace(' ', '')

                if '자격증' in row_text and '인증취득' in row_text:
                    continue

                if '구분' in row_text and '취득연월일' in row_text:
                    continue

                if not row_text:
                    continue

                if not row or len(row) < 5:
                    continue

                qualification_entry = {
                    '구분': str(row[0]).strip(),
                    '명칭 또는 종류': str(row[1]).strip(),
                    '번호 또는 내용': str(row[2]).strip(),
                    '취득연월일': str(row[3]).strip(),
                    '발급기관': str(row[4]).strip()
                }

                result.append(qualification_entry)

        return result


    def _process_ncs(self, tables: List[List[List[str]]]):
        result = []

        for table in tables:
            for row in table:
                row_text = ''.join(str(cell) for cell in row).replace(' ', '')

                if '국가직무' in row_text and '능력표준' in row_text:
                    continue

                if '세분류' in row_text and '능력단위' in row_text:
                    continue

                if '해당사항없음' in row_text:
                    continue

                if not row_text:
                    continue

                if not row or len(row) < 8:
                    continue

                qualification_entry = {
                    '구분': str(row[0]).strip(),
                    '명칭 또는 종류': str(row[1]).strip(),
                    '번호 또는 내용': str(row[2]).strip(),
                    '취득연월일': str(row[3]).strip(),
                    '발급기관': str(row[4]).strip()
                }

                result.append(qualification_entry)

        return result


    def _process_creative(self, tables: List[List[List[str]]]):
        result = defaultdict(lambda: defaultdict(dict))

        current_grade = None
        current_activity = None
        activity_queue = []

        def ensure_activity_structure(grade, activity):
            if not result[grade][activity]:
                result[grade][activity]["시간"] = "0"
                result[grade][activity]["특기사항"] = ""

                if activity == "진로활동":
                    result[grade][activity]["희망분야"] = ""

        for table in tables:
            for row in table:
                clean_row = []
                for cell in row:
                    text = str(cell).replace('\r', ' ').replace('\n', ' ').strip() if cell else ""
                    clean_row.append(text)

                if not any(clean_row):
                    continue

                row_str = "".join(clean_row).replace(" ", "")
                if "창의적체험활동상황" in row_str or "특기사항" in row_str:
                    continue

                if clean_row[0].isdigit():
                    current_grade = f"{clean_row[0]}학년"
                    activity_queue = []
                    current_activity = None

                if not current_grade:
                    continue

                area_text = clean_row[1].replace(" ", "")
                detected_activities = []
                if '자율' in area_text: detected_activities.append('자율활동')
                if '동아리' in area_text: detected_activities.append('동아리활동')
                if '진로' in area_text: detected_activities.append('진로활동')

                if detected_activities:
                    for act in detected_activities:
                        if act not in activity_queue:
                            activity_queue.append(act)

                if clean_row[2].isdigit():
                    if activity_queue:
                        current_activity = activity_queue.pop(0)
                        ensure_activity_structure(current_grade, current_activity)
                        result[current_grade][current_activity]['시간'] = clean_row[2]

                if not current_activity:
                    continue

                ensure_activity_structure(current_grade, current_activity)

                hope_value_index = -1

                if current_activity == '진로활동':
                    for idx, text in enumerate(clean_row):
                        if '희망분야' in text:
                            if idx + 1 < len(clean_row):
                                val = clean_row[idx + 1]
                                if val:
                                    result[current_grade][current_activity]['희망분야'] = val
                                    hope_value_index = idx + 1
                            break

                start_idx = 3
                for i in range(start_idx, len(clean_row)):
                    text = clean_row[i]
                    if not text: continue

                    if text == '희망분야':
                        continue

                    if i == hope_value_index:
                        continue

                    prev_text = result[current_grade][current_activity]['특기사항']
                    if prev_text:
                        result[current_grade][current_activity]['특기사항'] += " " + text
                    else:
                        result[current_grade][current_activity]['특기사항'] = text

        final_result = {}
        for grade, areas in result.items():
            final_result[grade] = dict(areas)

        return final_result


    def _process_volunteer(self, tables: List[List[List[str]]]):
        result = []
        current_grade = 0
        pattern = re.compile(
            r"(\d{4}\.\d{2}\.\d{2}\.(?:[\s-]*\d{4}\.\d{2}\.\d{2}\.)?)"  # Group 1: Date
            r"\s*(.*?)\s+"  # Group 2: Content (Place + Desc)
            r"(\d+)\s+(\d+)"  # Group 3, 4: Time, Total Time
        )

        for table in tables:
            for row in table:
                clean_row = []

                for cell in row:
                    cell_text = str(cell).strip()
                    clean_row.append(cell_text)

                if not any(clean_row):
                    continue

                row_text = ''.join(clean_row).replace(' ', '')

                if '봉사활동실적' in row_text or '주관기관' in row_text or '활동내용' in row_text:
                    continue

                grade_cell = str(clean_row[0]).strip()
                if grade_cell.isdigit():
                    current_grade = int(grade_cell)

                if current_grade not in [1, 2, 3]:
                    continue

                content_buffer = ' '.join(clean_row[1:])
                matches = pattern.findall(content_buffer)

                for match in matches:
                    date_str = match[0].strip()
                    content_str = match[1].strip()
                    time_str = match[2]
                    total_time_str = match[3]

                    vol_entry = {
                        "학년": current_grade,
                        "일자 또는 기간": date_str,
                        "장소 및 활동내용": content_str,
                        "시간": int(time_str),
                        "누계시간": int(total_time_str)
                    }
                    result.append(vol_entry)

        return result


    def _process_ability(self, tables: List[List[List[str]]]):
        result = {}
        current_grade = 0
        grade_texts = {}  # 학년을 키로 사용

        # ====================================================
        # 1단계: 흩어진 테이블 데이터를 학년별로 하나의 텍스트로 통합
        # ====================================================
        for table in tables:
            if not table: continue

            for row in table:
                # Row 데이터 정제 (빈 셀 제거 및 문자열 변환)
                row_clean = [str(cell).strip() for cell in row if str(cell).strip()]
                row_text = ' '.join(row_clean)

                if not row_text: continue

                # --- [학년 인식 로직] ---
                # 공백을 제거하여 "[3학년]"과 "[ 3 학 년 ]"을 모두 처리
                row_nospace = row_text.replace(' ', '')

                # 1. "[N학년]" 패턴이거나
                # 2. "N학년"이 포함되어 있고 행 길이가 짧은 경우 (헤더일 확률 높음)
                if '학년' in row_nospace and ('[' in row_nospace or len(row_nospace) < 10):
                    # 숫자만 추출
                    grade_num_str = re.sub(r'[^0-9]', '', row_nospace)
                    if grade_num_str:
                        new_grade = int(grade_num_str)
                        # 유효한 학년(1,2,3)인 경우 상태 변경
                        if 1 <= new_grade <= 3:
                            current_grade = new_grade
                            if current_grade not in grade_texts:
                                grade_texts[current_grade] = ""
                            continue  # 학년 헤더 행은 텍스트에 포함하지 않음

                # --- [불필요한 헤더/데이터 스킵] ---
                if '과목' in row_nospace and '세부능력' in row_nospace: continue
                if '해당' in row_nospace and '사항' in row_nospace and '없음' in row_nospace: continue
                if '전과목' in row_nospace and '세부능력' in row_nospace: continue

                # --- [데이터 병합] ---
                if current_grade > 0:
                    if current_grade not in grade_texts:
                        grade_texts[current_grade] = ""
                    # 앞 문장과 자연스럽게 이어지도록 공백 추가
                    grade_texts[current_grade] += " " + row_text

        # ====================================================
        # 2단계: 통합된 텍스트에서 정규식으로 과목과 내용 분리
        # ====================================================

        # [Regex 설명]
        # (?:\s|^)       : 앞에 공백이 있거나 문장의 시작이어야 함 (단어 중간 매칭 방지)
        # ( ... )        : 과목명 캡처 그룹
        # [가-힣...]{1,15}: 첫 번째 단어 (한글/영문/특수문자 포함, 15자 이내)
        # (?:\s+[...]+)* : 띄어쓰기로 구분된 추가 단어들 (예: "화법과 작문", "생활과 윤리")
        # \s*:           : 과목명 바로 뒤에 콜론(:) 필수

        subject_pattern = re.compile(
            r'(?:\s|^)([가-힣A-Za-z0-9\(\)\[\]·ⅠⅡⅢIV]{1,15}(?:\s+[가-힣A-Za-z0-9\(\)\[\]·ⅠⅡⅢIV]{1,15})*)\s*:'
        )

        for grade, full_text in grade_texts.items():
            result[grade] = {}

            # 전체 텍스트에서 과목명 패턴을 모두 찾음
            matches = list(subject_pattern.finditer(full_text))

            for i, match in enumerate(matches):
                subject_name = match.group(1).strip()

                # Start: 콜론(:) 바로 다음 글자부터
                start_idx = match.end()

                # End: 다음 과목 패턴이 시작되는 곳 직전까지
                if i + 1 < len(matches):
                    end_idx = matches[i + 1].start()
                    content = full_text[start_idx:end_idx].strip()
                else:
                    # 마지막 과목이면 끝까지
                    content = full_text[start_idx:].strip()

                # 내용이 유효하면 저장 (너무 짧거나 쓰레기값 방지)
                if content and len(content) > 1:
                    result[grade][subject_name] = content

        return result


    def _process_book(self, tables: List[List[List[str]]]):
        result = []
        current_grade = ''

        for table in tables:
            for row in table:
                row_text = ''.join(str(cell) for cell in row).replace(' ', '')

                if '독서활동상황' in row_text or '과목또는영역' in row_text:
                    continue

                grade_num = str(row[0]).strip()
                final_grade = ''

                if grade_num.isdigit():
                    current_grade = grade_num
                    final_grade = grade_num
                elif grade_num == '' and current_grade:
                    final_grade = current_grade
                else:
                    continue

                book_entry = {
                    '학년': self._safe_int(final_grade),
                    '과목 또는 영역': str(row[1]).strip(),
                    '독서 활동 상황': str(row[2]).strip()
                }

                result.append(book_entry)

        return result


    def _process_character(self, tables: List[List[List[str]]]):
        result = {}
        current_grade = ''

        for table in tables:
            for row in table:
                row_text = ''.join(str(cell) for cell in row).replace(' ', '')

                if '학년' in row_text and '행동특성' in row_text and '종합의견' in row_text:
                    continue

                grade_cell = str(row[0]).strip()
                content_cell = str(row[1]).strip()

                if grade_cell.isdigit():
                    current_grade = grade_cell
                elif not grade_cell and current_grade:
                    pass
                else:
                    continue

                key = f'{current_grade}학년'

                if key in result:
                    result[key] += '' + content_cell
                else:
                    result[key] = content_cell

        return result


    def _safe_int(self, val):
        val = str(val).strip()
        if val.isdigit(): return int(val)
        else: return 0


