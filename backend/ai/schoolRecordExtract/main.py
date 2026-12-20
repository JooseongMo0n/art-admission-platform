import sys
import json
import os
import uuid

from extractor import Extractor
from section_divider import SectionDivider
from preprocessor import Preprocessor
from student_record_engine import StudentRecordEngine


def save_result(success, data=None, error=None):
    """결과를 JSON 파일로 저장하고 파일 경로 출력 (인코딩 깨짐 방지)"""
    result = {"success": success}
    if data is not None:
        result["data"] = data
    if error is not None:
        result["error"] = error

    # 임시 파일 경로 생성
    temp_dir = os.path.join(os.path.dirname(__file__), 'temp')
    os.makedirs(temp_dir, exist_ok=True)
    output_path = os.path.join(temp_dir, f'result_{uuid.uuid4().hex}.json')

    # JSON 파일로 저장 (UTF-8)
    with open(output_path, 'w', encoding='utf-8') as f:
        json.dump(result, f, ensure_ascii=False, indent=2)

    # 파일 경로만 stdout으로 출력
    print(output_path)


if __name__ == '__main__':
    try:
        if len(sys.argv) < 2:
            save_result(False, error="Usage: python main.py <pdf_path>")
            sys.exit(1)

        pdf_path = sys.argv[1]
        extractor = Extractor()
        preprocessor = Preprocessor()
        divider = SectionDivider()
        engine = StudentRecordEngine()

        # Score Tables
        raw_text_tables = extractor.extract_tables_by_row(pdf_path)
        preprocessed_text_tables = preprocessor.eliminate_null_and_empty(raw_text_tables)
        score_tables = extractor.extract_score_tables(preprocessed_text_tables)
        clean_score_tables = preprocessor.clean_scores(score_tables)
        scores_result = engine.process_scores(clean_score_tables)

        # Another Tables
        raw_tables = extractor.extract_tables(pdf_path)
        preprocessed_tables = preprocessor.eliminate_none_and_escape(raw_tables)
        preprocessed_tables = preprocessor.delete_unused_tables(preprocessed_tables)
        tables_dict = divider.divide(preprocessed_tables)
        result = engine.process(tables_dict)
        result['성적'] = scores_result

        # JSON 파일로 저장
        save_result(True, data=result)

    except Exception as e:
        save_result(False, error=str(e))
        sys.exit(1)








