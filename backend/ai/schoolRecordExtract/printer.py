from typing import List, Dict
import json

class Printer:

    def print_table(self, table: List[List[str]]):
        row_count = len(table)
        col_count = len(table[0]) if row_count > 0 else 0
        print(f"--- {row_count} x {col_count} ---")
        for row in table:
            print(row)
        print('')


    def print_all_tables(self, tables: List[List[List[str]]]):
        for table in tables:
            self.print_table(table)
            print('')


    def print_dict_tables(self, data):
        print("{")

        # 1. Section 순회
        sections = list(data.keys())
        for i, section in enumerate(sections):
            tables = data[section]
            print(f'    "{section}": [')

            # 2. Table 순회
            for j, table in enumerate(tables):
                print("        [")

                # 3. Row 순회 (핵심: indent 없이 json.dumps 개별 호출)
                for k, row in enumerate(table):
                    # row 리스트 자체를 JSON 문자열로 변환 (한 줄로 나옴)
                    row_str = json.dumps(row, ensure_ascii=False)

                    # 마지막 row가 아니면 콤마 추가
                    comma = "," if k < len(table) - 1 else ""
                    print(f"            {row_str}{comma}")

                # Table 닫기
                table_comma = "," if j < len(tables) - 1 else ""
                print(f"        ]{table_comma}")

            # Section 닫기
            section_comma = "," if i < len(sections) - 1 else ""
            print(f"    ]{section_comma}")

        print("}")




    def total_amount(self, tables: List[List[List[str]]]):
        print(f"=== 총 {len(tables)} 개의 tables ===")