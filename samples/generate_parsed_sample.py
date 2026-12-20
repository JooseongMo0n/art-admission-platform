"""school_record_tables.sample.json(가상 extractor 출력)을 실제 parser_v2로 파싱해
school_record_parsed.sample.json을 만든다.

PDF 추출 단계(PyMuPDF/pdftext)만 샘플 JSON으로 대체하고, 그 뒤의
group_tables_by_section + parse_* 흐름은 parser_v2.main.parse_school_record를 그대로 쓴다.

사용법: python3 samples/generate_parsed_sample.py
"""
import json
import sys
import types
from pathlib import Path

SAMPLES_DIR = Path(__file__).resolve().parent
REPO_ROOT = SAMPLES_DIR.parent
INPUT_PATH = SAMPLES_DIR / "school_record_tables.sample.json"
OUTPUT_PATH = SAMPLES_DIR / "school_record_parsed.sample.json"

sys.path.insert(0, str(REPO_ROOT / "backend" / "ai" / "schoolRecordExtract"))

# PDF 라이브러리가 없어도 import되도록 stub 처리 (샘플 생성에는 쓰지 않음)
try:
    import fitz  # noqa: F401
except ImportError:
    sys.modules["fitz"] = types.ModuleType("fitz")
try:
    from pdftext.extraction import dictionary_output  # noqa: F401
except ImportError:
    pdftext = types.ModuleType("pdftext")
    extraction = types.ModuleType("pdftext.extraction")
    extraction.dictionary_output = lambda *a, **k: []
    pdftext.extraction = extraction
    sys.modules["pdftext"] = pdftext
    sys.modules["pdftext.extraction"] = extraction

from parser_v2 import main as parser_main  # noqa: E402


def _load_sample_tables(self, path):
    with open(path, encoding="utf-8") as f:
        return json.load(f)


parser_main.PDFExtractor.extract_tables_with_metadata = _load_sample_tables

result = parser_main.parse_school_record(str(INPUT_PATH))

with open(OUTPUT_PATH, "w", encoding="utf-8") as f:
    f.write(json.dumps(result, ensure_ascii=False, indent=2))
    f.write("\n")

print(f"wrote {OUTPUT_PATH.relative_to(REPO_ROOT)}")
