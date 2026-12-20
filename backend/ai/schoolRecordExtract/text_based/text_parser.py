"""
pdftext 기반 생기부 텍스트 파서
테이블 구조 대신 텍스트 패턴으로 파싱
"""
import re
from typing import Dict, List, Any
from pdftext.extraction import plain_text_output


class TextParser:
    VERSION = "4.0-scores-restructured"

    def __init__(self):
        import sys
        print(f"[TextParser] Version: {self.VERSION}", file=sys.stderr)

    def parse(self, pdf_path: str) -> Dict[str, Any]:
        """PDF에서 텍스트 추출 후 파싱"""
        text = plain_text_output(pdf_path)

        result = {
            "attendance": self._parse_attendance(text),
            "award": self._parse_awards(text),
            "qualification": [],
            "ncs": [],
            "creative": self._parse_creative(text),
            "volunteer": self._parse_volunteer(text),
            "ability": self._parse_ability(text),
            "book": self._parse_books(text),
            "character": self._parse_character(text),
            "scores": self._parse_scores(text),
        }

        return result

    def _parse_attendance(self, text: str) -> Dict[str, Any]:
        """출결 상황 파싱"""
        result = {}

        # 출결 섹션 찾기
        attendance_match = re.search(
            r'2\.\s*출\s*결\s*상\s*황(.*?)(?=3\.\s*수\s*상|$)',
            text,
            re.DOTALL
        )
        if not attendance_match:
            return result

        section = attendance_match.group(1)

        # 각 학년별 출결 데이터 파싱
        # 패턴: 학년 수업일수 결석(질병/미인정/기타) 지각(...) 조퇴(...) 결과(...) 특기사항
        lines = section.split('\n')

        for i, line in enumerate(lines):
            # 학년 시작 패턴: 숫자 190 ...
            match = re.match(r'^(\d)\s+(\d+)\s+', line.strip())
            if match:
                grade = int(match.group(1))
                days = int(match.group(2))

                # 숫자들 추출 (. 은 0으로 처리)
                numbers = re.findall(r'(\d+|\.)', line)

                # 특기사항 찾기 (다음 줄들에서)
                special_note = ""
                for j in range(i + 1, min(i + 3, len(lines))):
                    next_line = lines[j].strip()
                    if next_line and not re.match(r'^\d\s+\d+', next_line):
                        if '원격수업' in next_line or '개근' in next_line:
                            special_note = next_line
                            break

                # 데이터 매핑 (최소 14개 필드 필요)
                def to_int(val):
                    return 0 if val == '.' else int(val)

                if len(numbers) >= 14:
                    result[f"{grade}학년"] = {
                        "학년": grade,
                        "수업일수": to_int(numbers[1]),
                        "결석_질병": to_int(numbers[2]),
                        "결석_미인정": to_int(numbers[3]),
                        "결석_기타": to_int(numbers[4]),
                        "지각_질병": to_int(numbers[5]),
                        "지각_미인정": to_int(numbers[6]),
                        "지각_기타": to_int(numbers[7]),
                        "조퇴_질병": to_int(numbers[8]),
                        "조퇴_미인정": to_int(numbers[9]),
                        "조퇴_기타": to_int(numbers[10]),
                        "결과_질병": to_int(numbers[11]),
                        "결과_미인정": to_int(numbers[12]),
                        "결과_기타": to_int(numbers[13]),
                        "특기사항": special_note,
                    }

        return result

    def _parse_awards(self, text: str) -> List[Dict]:
        """수상 경력 파싱"""
        result = []

        # 수상 섹션 찾기
        award_match = re.search(
            r'3\.\s*수\s*상\s*경\s*력(.*?)(?=4\.\s*자격증|$)',
            text,
            re.DOTALL
        )
        if not award_match:
            return result

        section = award_match.group(1)

        # 수상 패턴: 학년 학기 수상명 등급 수상연월일 수여기관 참가대상
        # 예: 1 2 개근상 2022.12.21. 샘플고등학교장 1학년(267명)
        pattern = r'(\d)\s+(\d)\s+(\S+상)\s+(\d{4}\.\d{2}\.\d{2}\.?)\s+(\S+)\s+(\d학년\([^)]+\))'

        for match in re.finditer(pattern, section):
            result.append({
                "학년": int(match.group(1)),
                "학기": int(match.group(2)),
                "수상명": match.group(3),
                "등급": "",
                "수상연월일": match.group(4),
                "수여기관": match.group(5),
                "참가대상": match.group(6),
            })

        return result

    def _parse_creative(self, text: str) -> Dict[str, Any]:
        """창의적 체험활동 파싱"""
        import sys
        result = {}

        # 창의적 체험활동 섹션 찾기
        creative_match = re.search(
            r'5\.\s*창의적\s*체험활동상황(.*?)(?=6\.\s*교과학습|7\.\s*봉사|$)',
            text,
            re.DOTALL
        )
        if not creative_match:
            print("[TextParser] 창의적 체험활동 섹션을 찾을 수 없음", file=sys.stderr)
            return result

        section = creative_match.group(1)
        print(f"[TextParser] 창의적 체험활동 섹션 길이: {len(section)}자", file=sys.stderr)

        # 학년별로 분리
        current_grade = None
        current_activity = None

        # 활동 유형: 자율활동, 동아리활동, 진로활동, 봉사활동
        activity_pattern = r'(자율활동|동아리활동|진로활동|봉사활동)\s+(\d+)'

        lines = section.split('\n')
        i = 0
        while i < len(lines):
            line = lines[i].strip()

            # 학년 감지 - 여러 패턴 지원
            detected_grade = None

            # 패턴 1: "2 자율활동" 또는 "2자율활동" (줄 시작, 공백 있거나 없음)
            grade_match = re.match(r'^([123])\s*(자율활동|동아리활동|진로활동)', line)
            if grade_match:
                detected_grade = int(grade_match.group(1))
                print(f"[TextParser] 학년 감지 (패턴1): {detected_grade}학년 - '{line[:50]}'", file=sys.stderr)

            # 패턴 2: 줄이 숫자 하나로만 구성된 경우
            if not detected_grade and re.match(r'^[123]$', line):
                detected_grade = int(line)
                print(f"[TextParser] 학년 감지 (패턴2): {detected_grade}학년", file=sys.stderr)

            # 패턴 3: "학년 영역 시간" 형태 (예: "2 동아리활동 34")
            if not detected_grade and re.match(r'^([123])\s+.*활동', line):
                detected_grade = int(re.match(r'^([123])', line).group(1))
                print(f"[TextParser] 학년 감지 (패턴3): {detected_grade}학년 - '{line[:50]}'", file=sys.stderr)

            # 패턴 4: 다음 줄 미리보기 - 현재 줄이 숫자로 시작하고 다음 줄에 활동이 있는 경우
            if not detected_grade and re.match(r'^([123])(\s|$)', line):
                potential_grade = int(re.match(r'^([123])', line).group(1))
                # 다음 몇 줄 확인
                for lookahead in range(1, min(3, len(lines) - i)):
                    next_line = lines[i + lookahead].strip() if i + lookahead < len(lines) else ""
                    if '자율활동' in next_line or '동아리활동' in next_line or '진로활동' in next_line:
                        detected_grade = potential_grade
                        print(f"[TextParser] 학년 감지 (패턴4-미리보기): {detected_grade}학년 - '{line}'", file=sys.stderr)
                        break

            # 학년이 감지되었으면 업데이트
            if detected_grade and detected_grade in [1, 2, 3]:
                if detected_grade != current_grade:
                    current_grade = detected_grade
                    if f"{current_grade}학년" not in result:
                        result[f"{current_grade}학년"] = {}

            # 활동 유형 감지
            activity_match = re.search(activity_pattern, line)
            if activity_match:
                current_activity = activity_match.group(1)
                hours = activity_match.group(2)
                print(f"[TextParser] 활동 감지: {current_grade}학년 {current_activity} ({hours}시간) - '{line[:50]}'", file=sys.stderr)

                if current_grade and current_activity:
                    if f"{current_grade}학년" not in result:
                        result[f"{current_grade}학년"] = {}

                    # 특기사항 수집 (다음 줄들)
                    content_lines = []
                    j = i + 1

                    # 희망분야 체크
                    hope_field = ""
                    if j < len(lines) and "희망분야" in lines[j]:
                        hope_match = re.search(r'희망분야\s+(.+)', lines[j])
                        if hope_match:
                            hope_field = hope_match.group(1).strip()
                        j += 1

                    # 특기사항 내용 수집
                    while j < len(lines):
                        next_line = lines[j].strip()
                        # 다음 활동이나 새 학년 시작 시 중단
                        # 패턴: "2 자율활동" 또는 "2자율활동" (공백 유무 무관)
                        if re.match(r'^[123]\s*(자율활동|동아리활동|진로활동|봉사활동)', next_line):
                            break
                        if re.match(activity_pattern, next_line):
                            break
                        # 단독 학년 숫자도 새 학년 시작으로 판단
                        if re.match(r'^[123]$', next_line):
                            break
                        if re.search(r'[가-힣]+고등학교', next_line) and '반' in next_line and '번호' in next_line:
                            j += 1
                            continue
                        if next_line and not next_line.startswith('영역') and not next_line.startswith('시간'):
                            content_lines.append(next_line)
                        j += 1

                    content = ' '.join(content_lines).strip()

                    # 페이지 헤더 제거
                    content = re.sub(r'[가-힣]+고등학교\s+\d{4}년.*?이름\s+\S+', '', content)
                    content = re.sub(r'학년\s+창\s*의\s*적\s*체\s*험\s*활\s*동\s*상\s*황', '', content)
                    content = re.sub(r'영역\s+시간\s+특기사항', '', content)
                    # 봉사활동 테이블 데이터 제거
                    content = re.sub(r'학\s*년\s+봉\s*사\s*활\s*동\s*실\s*적.*', '', content, flags=re.DOTALL)
                    content = re.sub(r'일자 또는 기간\s+장소.*?누계시간.*', '', content, flags=re.DOTALL)
                    content = re.sub(r'\d{4}\.\d{2}\.\d{2}\.?\s*(?:-\s*\d{4}\.\d{2}\.\d{2}\.?)?\s*\(학교\).*?\d+\s+\d+', '', content)
                    content = ' '.join(content.split())

                    result[f"{current_grade}학년"][current_activity] = {
                        "시간": hours,
                        "특기사항": content,
                    }

                    if hope_field and current_activity == "진로활동":
                        result[f"{current_grade}학년"][current_activity]["희망분야"] = hope_field

            i += 1

        # 결과 로깅
        print(f"[TextParser] 창의적 체험활동 추출 결과:", file=sys.stderr)
        for grade, activities in result.items():
            print(f"  {grade}: {list(activities.keys())}", file=sys.stderr)

        return result

    def _parse_volunteer(self, text: str) -> List[Dict]:
        """봉사활동 파싱"""
        result = []

        # 봉사활동 관련 텍스트 전체에서 찾기
        # 패턴: 날짜 (학교)학교명 활동내용 시간 누계시간
        # 예: 2022.03.02. (학교)샘플고등학교 봉사활동 소양교육 1 1

        current_grade = 1

        # 날짜 패턴으로 봉사활동 라인 찾기
        lines = text.split('\n')

        for i, line in enumerate(lines):
            line = line.strip()

            # 학년 변경 감지 (단독 숫자)
            if re.match(r'^[123]$', line):
                current_grade = int(line)
                continue

            # 봉사활동 라인 패턴: 날짜 (학교)... 숫자 숫자
            match = re.match(
                r'([\d.]+(?:\s*-\s*[\d.]+)?)\s+(\([^)]+\).+?)\s+(\d+)\s+(\d+)\s*$',
                line
            )
            if match:
                result.append({
                    "학년": current_grade,
                    "일자 또는 기간": match.group(1).strip(),
                    "장소 및 활동내용": match.group(2).strip(),
                    "시간": int(match.group(3)),
                    "누계시간": int(match.group(4)),
                })

        return result

    def _parse_ability(self, text: str) -> Dict[str, Dict]:
        """세부능력 및 특기사항 파싱"""
        result = {}

        # 과목 리스트
        subjects = [
            '국어', '수학', '영어', '한국사', '통합사회', '통합과학', '과학탐구실험',
            '기술·가정', '정보', '체육', '음악', '미술', '언어와 매체', '문학',
            '수학Ⅰ', '수학Ⅱ', '영어Ⅰ', '영어Ⅱ', '한국지리', '세계지리',
            '사회·문화', '윤리와 사상', '생활과 윤리', '일본어Ⅰ', '일본 문화',
            '확률과 통계', '영어 독해와 작문', '독서', '운동과 건강', '스포츠 생활',
            '미술 창작', '생활과 과학', '현대문학 감상', '고전 읽기', '진로 영어',
            '사회문제 탐구', '지역 이해', '생활과 한문'
        ]

        # 세부능력 섹션 시작점 찾기
        ability_start = text.find('세 부 능 력 및 특 기 사 항')
        if ability_start == -1:
            ability_start = text.find('세부능력 및 특기사항')
        if ability_start == -1:
            return result

        # 행동특성까지만 파싱 (그 이후는 다른 섹션)
        ability_end = text.find('행동특성 및 종합의견', ability_start)
        if ability_end == -1:
            ability_end = text.find('행 동 특 성 및 종 합 의 견', ability_start)

        if ability_end != -1:
            ability_text = text[ability_start:ability_end]
        else:
            ability_text = text[ability_start:]

        # [1학년], [2학년], [3학년] 마커로 학년 구분
        grade_markers = list(re.finditer(r'\[(\d)학년\]', ability_text))
        grade_positions = [(m.group(1), m.start()) for m in grade_markers]

        # 학년별 텍스트 분리
        grade_texts = {}

        # 첫 번째 마커 이전 텍스트는 1학년으로 처리
        if grade_positions:
            first_marker_pos = grade_positions[0][1]
            first_grade = grade_positions[0][0]

            # 첫 마커 이전에 과목 내용이 있으면 1학년으로 처리
            if first_marker_pos > 100 and first_grade != "1":
                grade_texts["1"] = ability_text[:first_marker_pos]

            for i, (grade, pos) in enumerate(grade_positions):
                if i + 1 < len(grade_positions):
                    next_pos = grade_positions[i + 1][1]
                    grade_texts[grade] = ability_text[pos:next_pos]
                else:
                    grade_texts[grade] = ability_text[pos:]
        else:
            # 학년 마커가 없으면 전체를 1학년으로 처리
            grade_texts["1"] = ability_text

        # 각 학년별로 과목:내용 파싱
        subject_pattern = '|'.join(map(re.escape, subjects))
        pattern = rf'({subject_pattern}):\s*(.+?)(?=(?:{subject_pattern}):|\[[\d]학년\]|\Z)'

        for grade, grade_text in grade_texts.items():
            # 페이지 헤더 제거
            grade_text = re.sub(r'[가-힣]+고등학교\s+\d{4}년.*?이름\s+\S+', '', grade_text)
            grade_text = re.sub(r'과목\s+세\s*부\s*능\s*력.*?사\s*항', '', grade_text)

            for match in re.finditer(pattern, grade_text, re.DOTALL):
                subject = match.group(1)
                content = match.group(2).strip()

                # 성적표 데이터 제거 (학기 교과 과목 단위수 패턴)
                content = re.sub(r'학기\s+교과\s+과목\s+단위수.*?이수단위\s+합계\s+\d+', '', content, flags=re.DOTALL)
                content = re.sub(r'\d\s+국어\s+문학\s+\d+\s+\d+/.*', '', content)
                content = re.sub(r'<진로 선택 과목>.*?이수단위 합계 \d+', '', content, flags=re.DOTALL)
                content = re.sub(r'<체육ㆍ예술>.*?이수단위 합계', '', content, flags=re.DOTALL)

                content = ' '.join(content.split())

                if len(content) > 30:
                    if grade not in result:
                        result[grade] = {}
                    result[grade][subject] = content[:2000]

        return result

    def _parse_books(self, text: str) -> List[Dict]:
        """독서활동 파싱"""
        result = {}

        # 독서 섹션 찾기 (7. 독서활동상황 또는 9. 독서활동상황)
        book_match = re.search(
            r'(?:7|9)\.\s*독서활동상황(.*?)(?=(?:8|10)\.\s*행동|$)',
            text,
            re.DOTALL
        )
        if not book_match:
            return result

        section = book_match.group(1)

        # 학년별 독서 파싱
        current_grade = "1"

        lines = section.split('\n')
        for line in lines:
            line = line.strip()

            # 학년 감지 (단독 숫자)
            if re.match(r'^[123]$', line):
                current_grade = line
                continue

            # 책 패턴들: '책제목(저자)', "책제목(저자)", 책제목(저자)
            book_patterns = [
                r"'([^']+)\(([^)]+)\)'",  # '책제목(저자)'
                r'"([^"]+)\(([^)]+)\)"',  # "책제목(저자)"
                r"'([^']+)'\s*\(([^)]+)\)",  # '책제목' (저자)
                r'"([^"]+)"\s*\(([^)]+)\)',  # "책제목" (저자)
            ]

            for pattern in book_patterns:
                for match in re.finditer(pattern, line):
                    if current_grade not in result:
                        result[current_grade] = []
                    result[current_grade].append({
                        "제목": match.group(1).strip(),
                        "저자": match.group(2).strip(),
                    })

        return result

    def _parse_character(self, text: str) -> Dict[str, str]:
        """행동특성 및 종합의견 파싱"""
        result = {}

        # 행동특성 섹션 찾기 (8. 또는 10. 행동특성)
        char_match = re.search(
            r'(?:8|10)\.\s*행\s*동\s*특\s*성\s*및\s*종\s*합\s*의\s*견(.*)',
            text,
            re.DOTALL
        )
        if not char_match:
            return result

        section = char_match.group(1)

        # 학년별 내용 파싱
        lines = section.split('\n')
        current_grade = None
        current_content = []

        for line in lines:
            line = line.strip()

            # 학년 시작 감지 (단독 숫자 또는 시작 부분의 숫자)
            if re.match(r'^[123]$', line):
                # 이전 학년 저장
                if current_grade and current_content:
                    content = ' '.join(current_content)
                    content = re.sub(r'[가-힣]+고등학교\s+\d{4}년.*?이름\s+\S+', '', content)
                    content = re.sub(r'학\s*년\s+행\s*동\s*특\s*성.*?의\s*견', '', content)
                    content = ' '.join(content.split())
                    if content:
                        result[f"{current_grade}학년"] = content

                current_grade = line
                current_content = []
                continue

            # 내용 수집 (긴 텍스트 라인)
            if current_grade and len(line) > 10:
                # 헤더 라인 제외
                if '행 동 특 성' in line or ('학년' in line and '의 견' in line):
                    continue
                # 종료 조건 (다른 섹션 시작)
                if re.match(r'^\d+\.\s*', line):
                    break
                current_content.append(line)

        # 마지막 학년 저장
        if current_grade and current_content:
            content = ' '.join(current_content)
            content = re.sub(r'[가-힣]+고등학교\s+\d{4}년.*?이름\s+\S+', '', content)
            content = re.sub(r'학\s*년\s+행\s*동\s*특\s*성.*?의\s*견', '', content)
            # 발급번호, 증명서 관련 텍스트 제거
            content = re.sub(r'발급번호\s*:.*', '', content, flags=re.DOTALL)
            content = re.sub(r'학\s*교\s*생\s*활\s*기\s*록\s*부.*', '', content, flags=re.DOTALL)
            content = re.sub(r'주민등록번호.*', '', content, flags=re.DOTALL)
            content = ' '.join(content.split())
            if content:
                result[f"{current_grade}학년"] = content

        return result

    def _parse_scores(self, text: str) -> Dict[str, List]:
        """성적 파싱 - 카테고리별 구조로 반환"""
        import sys
        result = {
            "1학년": {"일반": [], "진로": [], "체육예술": []},
            "2학년": {"일반": [], "진로": [], "체육예술": []},
            "3학년": {"일반": [], "진로": [], "체육예술": []},
        }

        # 교과명 -> 교과 분류
        subject_categories = {
            '국어': '국어', '문학': '국어', '독서': '국어', '화법과 작문': '국어',
            '언어와 매체': '국어', '현대문학 감상': '국어', '고전 읽기': '국어',
            '수학': '수학', '수학Ⅰ': '수학', '수학Ⅱ': '수학', '확률과 통계': '수학',
            '미적분': '수학', '기하': '수학',
            '영어': '영어', '영어Ⅰ': '영어', '영어Ⅱ': '영어',
            '영어 독해와 작문': '영어', '진로 영어': '영어', '영어 회화': '영어',
            '한국사': '한국사',
            '통합사회': '사회', '한국지리': '사회', '세계지리': '사회',
            '사회·문화': '사회', '윤리와 사상': '사회', '생활과 윤리': '사회',
            '사회문제 탐구': '사회', '지역 이해': '사회', '정치와 법': '사회',
            '통합과학': '과학', '과학탐구실험': '과학', '물리학Ⅰ': '과학',
            '화학Ⅰ': '과학', '생명과학Ⅰ': '과학', '지구과학Ⅰ': '과학',
            '생활과 과학': '과학',
            '기술·가정': '기술·가정', '정보': '기술·가정',
            '체육': '체육', '운동과 건강': '체육', '스포츠 생활': '체육',
            '음악': '예술', '미술': '예술', '미술 창작': '예술',
            '일본어Ⅰ': '제2외국어', '일본 문화': '제2외국어',
            '중국어Ⅰ': '제2외국어', '생활과 한문': '한문',
        }

        # [N학년] 마커 위치 찾기
        grade_markers = list(re.finditer(r'\[(\d)학년\]', text))
        if not grade_markers:
            print("[TextParser] No grade markers found", file=sys.stderr)
            return result

        # 각 학년별 섹션 추출
        for i, marker in enumerate(grade_markers):
            grade = marker.group(1)
            start = marker.end()
            if i + 1 < len(grade_markers):
                end = grade_markers[i + 1].start()
            else:
                end = len(text)

            grade_full_text = text[start:end]

            # 1. 체육예술 섹션 추출 (전체 학년 텍스트에서)
            pe_art_section = ""
            pe_art_match = re.search(r'<체육[ㆍ·]?예술>(.*?)(?=\[\d학년\]|$)', grade_full_text, re.DOTALL)
            if pe_art_match:
                pe_art_section = pe_art_match.group(1)
                # 이수단위 합계 이전까지만 성적 데이터
                units_idx = pe_art_section.find('이수단위 합계')
                if units_idx != -1:
                    pe_art_section = pe_art_section[:units_idx]

            # 2. 진로선택 섹션 추출 (전체 학년 텍스트에서)
            career_section = ""
            career_match = re.search(r'<진로\s*선택\s*과목>(.*?)(?=<체육|$)', grade_full_text, re.DOTALL)
            if career_match:
                career_section = career_match.group(1)
                # 이수단위 합계 이전까지만 성적 데이터
                units_idx = career_section.find('이수단위 합계')
                if units_idx != -1:
                    career_section = career_section[:units_idx]

            # 3. 일반선택: 첫 번째 세부능력 또는 <진로 선택 과목> 이전까지
            general_text = grade_full_text

            # 진로선택 섹션 시작점 찾기
            career_start = grade_full_text.find('<진로')
            if career_start != -1:
                general_text = general_text[:career_start]

            # 체육예술 섹션 시작점이 더 먼저면 그 전까지
            pe_start = grade_full_text.find('<체육')
            if pe_start != -1 and (career_start == -1 or pe_start < career_start):
                general_text = general_text[:pe_start]

            # 첫 번째 세부능력 이전까지만 (성적표 이후 세특 제외)
            ability_start = general_text.find('세 부 능 력')
            if ability_start == -1:
                ability_start = general_text.find('세부능력')
            if ability_start != -1:
                general_text = general_text[:ability_start]

            # 파싱 실행
            self._parse_general_subjects(general_text, grade, result, subject_categories)

            if career_section and '해당 사항 없음' not in career_section:
                self._parse_career_subjects(career_section, grade, result, subject_categories)

            if pe_art_section:
                self._parse_pe_art_subjects(pe_art_section, grade, result, subject_categories)

        for grade_key, categories in result.items():
            print(f"[_parse_scores] {grade_key}: 일반={len(categories.get('일반', []))}건, 진로={len(categories.get('진로', []))}건, 체육예술={len(categories.get('체육예술', []))}건", file=sys.stderr)

        return result

    def _parse_general_subjects(self, text: str, grade: str, result: dict, subject_categories: dict):
        """일반선택 과목 파싱"""
        import sys
        current_semester = 1
        lines = text.split('\n')

        # 일반선택 패턴: 과목명 단위수 원점수/평균(표준편차) 성취도(수강자수) [석차등급]
        # 예: 국어 4 76/76.5(16.1) B(270) 5
        # 예: 과학탐구실험 1 83/80.0(14.8) A(270)  (석차등급 없음)
        general_pattern = re.compile(
            r'([가-힣A-Za-z·ⅠⅡⅢ\s]+?)\s+'  # 과목명
            r'(\d+)\s+'                       # 단위수
            r'(\d+)/(\d+\.?\d*)\((\d+\.?\d*)\)\s+'  # 원점수/평균(표준편차)
            r'([A-E])\((\d+)\)\s*'            # 성취도(수강자수)
            r'(\d+)?'                         # 석차등급 (선택적)
        )

        for line in lines:
            line = line.strip()

            # 학기 감지 (단독 숫자)
            if re.match(r'^[12]$', line):
                current_semester = int(line)
                continue

            # 스킵 조건
            if not line or re.search(r'[가-힣]+고등학교', line) or '이수단위' in line:
                continue
            if '학기' in line and '교과' in line:
                continue
            if '원점수' in line or '석차등급' in line or '비고' in line:
                continue

            # 패턴 매칭
            match = general_pattern.search(line)
            if match:
                raw_subject = match.group(1).strip()
                subject = self._extract_subject_name(raw_subject)
                category = subject_categories.get(subject, '교과')

                score_entry = {
                    "학기": current_semester,
                    "교과": category,
                    "과목": subject,
                    "단위수": int(match.group(2)),
                    "원점수": int(match.group(3)),
                    "평균": float(match.group(4)),
                    "표준편차": float(match.group(5)),
                    "성취도": match.group(6),
                    "수강자수": int(match.group(7)),
                }

                # 석차등급이 있으면 추가
                if match.group(8):
                    score_entry["등급"] = int(match.group(8))

                result[f"{grade}학년"]["일반"].append(score_entry)

    def _parse_career_subjects(self, text: str, grade: str, result: dict, subject_categories: dict):
        """진로선택 과목 파싱"""
        import sys
        current_semester = 1
        lines = text.split('\n')

        # 진로선택 패턴: 과목명 단위수 원점수/평균 성취도(수강자수) A(비율) B(비율) C(비율)
        career_pattern = re.compile(
            r'([가-힣A-Za-z·ⅠⅡⅢ\s]+?)\s+'
            r'(\d+)\s+'
            r'(\d+)/(\d+\.?\d*)\s+'
            r'([A-E])\((\d+)\)\s*'
            r'A\((\d+\.?\d*)\)\s*B\((\d+\.?\d*)\)\s*C\((\d+\.?\d*)\)'
        )

        for line in lines:
            line = line.strip()

            if re.match(r'^[12]$', line):
                current_semester = int(line)
                continue

            if not line or re.search(r'[가-힣]+고등학교', line) or '이수단위' in line:
                continue

            match = career_pattern.search(line)
            if match:
                raw_subject = match.group(1).strip()
                subject = self._extract_subject_name(raw_subject)
                category = subject_categories.get(subject, '교과')

                result[f"{grade}학년"]["진로"].append({
                    "학기": current_semester,
                    "교과": category,
                    "과목": subject,
                    "단위수": int(match.group(2)),
                    "원점수": int(match.group(3)),
                    "평균": float(match.group(4)),
                    "성취도": match.group(5),
                    "수강자수": int(match.group(6)),
                    "성취도비율": f"A({match.group(7)}) B({match.group(8)}) C({match.group(9)})",
                })

    def _parse_pe_art_subjects(self, text: str, grade: str, result: dict, subject_categories: dict):
        """체육예술 과목 파싱"""
        import sys
        current_semester = 1
        lines = text.split('\n')

        # 체육예술 패턴: 교과 과목 단위수 성취도
        # 예: 체육 체육 2 A
        # 예: 예술 음악 3 B
        pe_art_pattern = re.compile(
            r'(체육|예술)\s+([가-힣A-Za-z·ⅠⅡⅢ\s]+?)\s+(\d+)\s+([A-E])'
        )

        for line in lines:
            line = line.strip()

            if re.match(r'^[12]$', line):
                current_semester = int(line)
                continue

            if not line or re.search(r'[가-힣]+고등학교', line) or '이수단위' in line:
                continue
            if '학기' in line and '교과' in line:
                continue

            match = pe_art_pattern.search(line)
            if match:
                category = match.group(1)
                subject = match.group(2).strip()

                result[f"{grade}학년"]["체육예술"].append({
                    "학기": current_semester,
                    "교과": category,
                    "과목": subject,
                    "단위수": int(match.group(3)),
                    "성취도": match.group(4),
                })

    def _extract_subject_name(self, raw_subject: str) -> str:
        """교과명에서 과목명만 추출 (예: '국어 문학' -> '문학')"""
        subject_parts = raw_subject.split()
        if len(subject_parts) >= 2:
            # 첫 단어가 교과명이면 제외
            first_word = subject_parts[0]
            if first_word in ['국어', '수학', '영어', '사회', '과학', '한국사',
                              '기술・가정/제2', '외국어/한문/교', '양', '체육', '예술',
                              '사회(역사/도덕', '포함)']:
                return ' '.join(subject_parts[1:])
        return raw_subject
