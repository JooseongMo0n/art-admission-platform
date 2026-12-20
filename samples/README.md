# 학교생활기록부 파서 샘플

- 이 폴더의 데이터는 모두 가상입니다. 학생(홍길동), 학교(샘플고등학교), 수상·자격·도서명은 실제와 무관합니다.
- `school_record_tables.sample.json`: 파서 입력입니다. `PDFExtractor.extract_tables_with_metadata()`가 NEIS PDF에서 뽑는 테이블 목록(`page`, `index`, `rows`)을 흉내 냈습니다.
- `school_record_parsed.sample.json`: 파서 출력입니다. 위 입력을 실제 `parser_v2`(`parse_school_record`)로 파싱한 결과이며, PDF 추출 단계만 샘플 JSON으로 대체했습니다.
- 다시 생성하려면 저장소 루트에서 `python3 samples/generate_parsed_sample.py`를 실행합니다. PyMuPDF나 pdftext가 없어도 됩니다.
