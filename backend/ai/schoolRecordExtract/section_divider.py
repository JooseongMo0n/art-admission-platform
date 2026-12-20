from typing import List, Dict

class SectionDivider:
    SECTION_KEYWORDS = {
        'attendance': ['2.', '출결', '상황'],
        'award': ['3.', '수상', '경력'],
        'qualification': ['4.', '자격증', '인증'],
        'ncs': ['국가', '직무', '표준'],
        'creative': ['5.', '창의', '체험'],
        'volunteer': ['봉사', '실적'],
        'ability': ['[1학년]'],
        'book': ['독서', '활동'],
        'character': ['행동', '특성', '종합']
    }

    def divide(self, tables: List[List[List[str]]]) -> Dict[str, List[List[List[str]]]]:
        """
        table의 첫 row를 검사하여 keyword가 일치하는지 확인.
        일치하고 전 section과 일치한 table의 section이 다르면
        :param tables:
        :return:
        """
        divided_tables: Dict[str, List[List[List[str]]]] = {
            key: [] for key in self.SECTION_KEYWORDS.keys()
        }
        current_section = None

        for table in tables:
            if not table:
                continue

            first_row_text = ''.join(str(cell) for cell in table[0]).replace(' ', '')

            match_section = None
            for section, keywords in self.SECTION_KEYWORDS.items():
                if all(kwd in first_row_text for kwd in keywords):
                    match_section = section
                    break

            if match_section:
                current_section = match_section

            if current_section in divided_tables:
                divided_tables[current_section].append(table)
            else:
                pass

        return divided_tables







