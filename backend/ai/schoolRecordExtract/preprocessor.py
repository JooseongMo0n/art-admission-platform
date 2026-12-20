from typing import List, Dict

class Preprocessor:

    # ===============================
    # Score Table
    # ===============================
    def eliminate_null_and_empty(self, tables: List[List[List[str]]]):
        """
        None을 ''로 바꾼 후, ''만 있는 row 삭제
        """
        result = []

        for table in tables:
            cleaned_table = []

            for row in table:
                cleaned_row = [
                    '' if cell is None else str(cell).replace('\n', '').replace('\r', '').strip()
                    for cell in row
                ]

                if any(cleaned_row):
                    cleaned_table.append(cleaned_row)

            if cleaned_table:
                result.append(cleaned_table)

        return result


    def clean_scores(self, tables: List[List[List[str]]]) -> Dict[int, List[List[List[str]]]]:
        # 1. 학년별 저장소 초기화
        cleaned_data = {1: [], 2: [], 3: []}
        current_grade = None

        for table in tables:
            for row in table:
                # 2. Row 데이터 클리닝 (None -> '', 앞뒤 공백 제거)
                clean_row = [str(cell).strip() if cell else '' for cell in row]
                row_str = "".join(clean_row)

                # 3. [상태 변경] 학년 감지 로직
                # 해당 키워드가 나오면 현재 Grade 상태를 변경하고, 해당 행(헤더)은 건너뜀
                if '[1학년]' in row_str:
                    current_grade = 1;
                    continue
                elif '[2학년]' in row_str:
                    current_grade = 2;
                    continue
                elif '[3학년]' in row_str:
                    current_grade = 3;
                    continue

                # 아직 학년이 감지되지 않은 앞부분(표지 등)은 스킵
                if current_grade is None:
                    continue

                # 4. [데이터 필터링] 유효한 행인지 판별
                is_valid_row = False

                # 조건 A: row[0]이 학기 구분자('1' 또는 '2')인 경우
                # (예: ['1', '양', ...] 처럼 줄바꿈 찌꺼기라도 학기 정보가 있으면 일단 살림)
                if clean_row[0] in ['1', '2']:
                    is_valid_row = True

                # 조건 B: row[2](과목)에 내용이 있고, row[3](단위수)이 숫자인 경우
                # (이 조건으로 '학기/교과/과목' 같은 헤더나 '이수단위 합계' 같은 푸터를 제거함)
                # row 길이가 충분한지도 확인
                elif len(clean_row) > 3 and clean_row[2] and clean_row[3].isdigit():
                    is_valid_row = True

                # 유효한 행이면 현재 학년 리스트에 추가
                if is_valid_row:
                    cleaned_data[current_grade].append(clean_row)

        return cleaned_data


    # ===============================
    # 일반 Table
    # ===============================
    def eliminate_none_and_escape(self, tables: List[List[List[str]]]) -> List[List[List[str]]]:
        def clean_cell(cell: str) -> str:
            if cell is None:
                return ''
            return cell.replace('\n', ' ').replace('\r', ' ').strip()

        return [
            [
                [clean_cell(cell) for cell in row]
                for row in table
            ]
            for table in tables
        ]


    def delete_unused_tables(self, tables: List[List[List[str]]]) -> List[List[List[str]]]:
        """
        page의 마지막 공통 table (반, 번호, 이름), 인적 사항, 성적 등 불필요 table 삭제
        :param tables: raw_tables
        :return: 필요한 table 배열
        """
        result = []
        common_keywords = {'반', '번호', '이름'}
        grade_keywords = {'[1학년]', '[2학년]', '[3학년]'}
        score_keywords = {'학기', '교과', '과목', '성취도'}
        last_table_keywords = {'학교생활기록부', '사본'}
        school_record_info_keywords = {'졸업', '대장', '번호'}
        personal_info_keywords = {'1.', '인적', '학적'}

        for table in tables:
            is_deleted = False
            is_grade = False
            grade_index = -1

            for index, row in enumerate(table):
                text = ' '.join(str(cell) for cell in row).lower()

                if all(common_kwd in text for common_kwd in common_keywords):
                    is_deleted = True
                    break

                if any(grade_kwd in text for grade_kwd in grade_keywords):
                    is_grade = True
                    is_deleted = True
                    grade_index = index
                    break

                if all(score_kwd in text for score_kwd in score_keywords):
                    is_deleted = True
                    break

                if all(last_table_kwd in text for last_table_kwd in last_table_keywords):
                    is_deleted = True
                    break

                if all(info_kwd in text for info_kwd in school_record_info_keywords):
                    is_deleted = True
                    break

                if all(personal_kwd in text for personal_kwd in personal_info_keywords):
                    is_deleted = True
                    break

            if is_grade:
                grade_text = table[grade_index][0]
                reconstruct_table = [[grade_text]]
                result.append(reconstruct_table)

            if not is_deleted:
                result.append(table)

        return result






