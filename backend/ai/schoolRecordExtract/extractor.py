import pdfplumber
from typing import List
from rich import print

# 성적은 settings O / 그 외는 settings X
class Extractor:

    def extract_tables(self, pdf_path) -> List[List[List[str]]]:
        """
        학생부 pdf에서 '성적' 외 table을 추출하는 함수
        :param pdf_path: 학생부 pdf
        :return: 학생부 table 배열
        """
        result = []

        with pdfplumber.open(pdf_path) as pdf:
            for page in pdf.pages:
                tables = page.extract_tables()

                for table in tables:
                    result.append(table)

        return result


    def extract_tables_by_row(self, pdf_path) -> List[List[List[str]]]:
        """
        학생부 pdf에서 '성적' table을 추출하는 함수
        :param pdf_path:
        :return: 성적 테이블들의 배열
        """
        settings = {
            'horizontal_strategy': 'text',
        }
        result = []

        with pdfplumber.open(pdf_path) as pdf:
            for page in pdf.pages:
                tables = page.extract_tables(settings)
                result.extend(tables)

            return result


    def extract_score_tables(self, tables: List[List[List[str]]]):
        """
        table의 배열에서 필요한 row만을 추출하여 하나의 table로 만듬 (score_table)
        row를 검사하여 keywords가 존재한다면, result에 해당 table을 row 단위로 추가. (extend)

        없다면
        :param tables:
        :return:
        """
        result = []

        start_score_table_index = None
        end_score_table_index = None
        for index, table in enumerate(tables):
            start_row = ''.join(str(cell) for cell in table[0]).replace(' ', '').strip()

            # 해당 단어가 모두 있지 않으면 continue (score table 시작점 찾기)
            if start_score_table_index == None:
                if '6.' in start_row and '교과학습' in start_row and '발달' in start_row:
                    start_score_table_index = index
                continue

            if '학년' in start_row and '과목' in start_row and '또는' in start_row and '영역' in start_row:
                end_score_table_index = index
                break

        if end_score_table_index == None:
            end_score_table_index = len(table)


        for table in tables[start_score_table_index:end_score_table_index]:
            first_row = ''.join(str(cell) for cell in table[0]).replace(' ', '').strip()

            if '반' in first_row and '번호' in first_row and '이름' in first_row:
                continue

            if '세부능력' in first_row and '특기사항' in first_row:
                continue

            result.append(table)
        return result

















