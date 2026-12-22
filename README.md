# Art Admission Platform (미대입시 플랫폼)

> A full-stack web platform for Korean art-college applicants. It parses school record (생활기록부) PDFs into structured JSON, produces LLM-based admission reports from university cut-lines and guidelines, and connects students with consultants through booking, Toss Payments checkout and refunds, and real-time chat. The stack is Vue 3, Vite, Pinia and Tailwind/shadcn-vue on the front end, Express 5, Prisma 7 and PostgreSQL on the back end, plus AWS S3, JWT with Kakao/Naver/Google OAuth, Socket.IO, Python pipelines for Naver Clova OCR table reconstruction and PDF school-record parsing, and Gemini, Claude and Google Document AI. It was built by a team; as a freelancer I was responsible for the school-record parser, the Clova OCR table reconstruction, the LLM-based structuring of admission guidelines, admission results and major guidebooks, and the LLM analysis report. This repository is a sanitized portfolio copy, with all personal data and client assets removed.

## 1. 개요

미대 입시생을 대상으로 한 AI 합격예측·컨설팅 매칭 플랫폼이다. 팀 개발로 진행하였으며, 본인은 프리랜서로 참여하여 생활기록부 파서, OCR 표 복원, 모집요강·입시결과·전공가이드북 구조화, LLM 분석 리포트를 담당하였다. 본인 담당 구현은 3절, 그 외 팀 구현은 4절에 구분하여 기재한다. 아래는 플랫폼 전체의 기능이다.

- 생활기록부 등록: PDF 업로드 시 Python 파서가 출결·수상·창체·봉사·성적·세특·독서·행동특성을 구조화함
- AI 분석 리포트: 성적·생활기록부와 대학별 모집요강·입시결과(컷라인)를 근거로 수시 종합평가 리포트를 생성하고 Puppeteer로 PDF 출력
- 정시 성적 환산: 대학별 환산식과 수능 컷 데이터로 정시 점수 비교
- 컨설팅 매칭: 강사·학원 클래스 등록, 상담 신청·예약, 결제(Toss Payments)·쿠폰·이용권, 환불·정산, 1:1 채팅(Socket.IO), 웹 푸시 알림
- 관리자 기능: 회원·클래스·결제·환불·정산·대학 데이터·컷라인·사이트 설정·감사 로그 관리
- 본 저장소는 고객 납품물을 정리한 공개판이며, 제외 항목은 7절에 기재함

## 2. 시스템 구성

서비스는 Vue 3 SPA와 Express 5 API 서버로 구성된다. 입시 데이터는 별도의 오프라인 파이프라인에서 수집·가공한 뒤 DB에 적재한다.

```mermaid
flowchart LR
  subgraph Client
    FE["Vue 3 SPA<br/>Vite · Pinia · Tailwind · shadcn-vue"]
  end
  subgraph Server["Backend (Docker + Nginx)"]
    API["Express 5 REST API<br/>JWT · OAuth(Kakao/Naver/Google)"]
    WS["Socket.IO<br/>1:1 chat"]
    PY["Python 생기부 파서<br/>pdfplumber · pdftext · PyMuPDF"]
  end
  DB[("PostgreSQL<br/>Prisma 7")]
  S3[("AWS S3<br/>uploads")]
  LLM["Gemini · Claude<br/>Google Document AI"]
  PAY["Toss Payments"]
  subgraph Offline["Offline data pipelines"]
    CR["Crawlers<br/>Playwright · Puppeteer · Cheerio"]
    OCR["Clova OCR<br/>table reconstruction"]
    ETL["Cut-line / guideline<br/>extraction & seed scripts"]
  end

  FE -- "REST /api/v1" --> API
  FE <-- "WebSocket" --> WS
  API --> DB
  WS --> DB
  API --> S3
  API -- "spawn" --> PY
  API --> LLM
  API --> PAY
  CR --> ETL
  OCR --> ETL
  ETL --> DB
```

## 3. 본인 담당 구현

### 3.1 OCR 표 복원 파이프라인 (`ai/clovaOcr`)

입시 자료 PDF의 표를 CSV로 복원하는 파이프라인이다. 처리 단계는 다음과 같다.

1. `pdf_to_image.py`: pypdfium2로 PDF 페이지를 이미지로 변환
2. `clova_ocr_client.py`: Naver Clova OCR API 호출, 표·셀·바운딩박스·신뢰도 파싱
3. `table_reconstructor.py`: 셀의 row/column 좌표로 표 그리드 재구성
4. `cell_merge_handler.py`: 병합 셀 감지 및 값 전파
5. `preprocess.py`, `postprocessor.py`: 빈 컬럼 제거, 반복 헤더 행 제거, 다중 헤더 병합, "대학 전형명" 등 결합 컬럼 분리
6. `typo_corrector.py`: 사전 기반·숫자 패턴 오탈자 교정, 저신뢰도 셀 추출
7. `merge_pages.py`, `merge_csvs.py`: 헤더 정규화 후 페이지별 결과를 단일 CSV로 병합

전체 단계의 조율은 `ocr_engine.py`, CLI 진입점은 `main.py`가 담당함.

### 3.2 생활기록부 파서 (`backend/ai/schoolRecordExtract`)

- 운영 경로 `main_v2.py`는 하이브리드 방식임. 출결·창체·봉사·행동특성은 `text_based/text_parser.py`(pdftext 텍스트 기반), 성적·세특은 `section_parser.py`(pdfplumber 표 기반)로 추출함
- 백엔드는 `src/utils/pythonRunner.js`에서 위 스크립트를 `spawn`으로 실행하고 결과 JSON 파일을 읽음
- `parser_v2/`는 PyMuPDF `find_tables()`와 pdftext를 조합한 표 기반 파서임. `section_identifier.py`가 헤더 키워드로 표를 섹션별로 분류하고 인적사항 표를 제외함
- 분류 대상 섹션은 출결, 수상, 자격증, NCS, 창체, 봉사, 주요과목·진로선택·체육예술 성적, 세특, 독서, 행동특성임. 섹션별 파서(`parsers/*.py`)의 결과는 단일 JSON 스키마로 정규화함
- 입력·출력 예시는 [`samples/`](samples/) 참고(가상 데이터)

### 3.3 LLM 분석 리포트 (`backend/src/services/aiAnalysis.service.js`)

- 성적·생활기록부 데이터를 입력으로 Gemini를 호출하여 수시 종합평가 리포트를 생성함
- 구조화 출력: Zod 스키마를 JSON Schema로 변환하여 Gemini `responseSchema`로 응답을 받음
- 스키마 제약 대응: 깊게 중첩된 스키마에서 top-level 속성이 약 12개를 넘으면 요청이 실패하는 현상을 실험으로 확인함(`backend/docs/GEMINI_SCHEMA_LIMITS.md`). 이에 `splitSchemaIntoChunks()`로 복잡한 속성을 서로 다른 청크에 나누어 요청하고 결과를 병합함

### 3.4 모집요강·입시결과(컷라인)·전공가이드북 구조화

- `backend/scripts/admission/extract-guidelines-pdfs.js`, `backend/scripts/cutline/extract-susi.js`, `extract-jungsi.js`, `extract-batch.js`가 PDF를 Claude Haiku 4.5에 문서로 입력하여 인재상·평가요소·성적환산·전형별 결과를 JSON/CSV로 추출함
- `backend/scripts/admission/extract-major-guidebooks.js`가 전공가이드북 PDF를 Claude에 입력하여 학과별 교육과정·인재상·진로 정보를 JSON으로 추출함
- 입시결과 PDF에는 Google Document AI OCR 경로(`src/services/admissionResult.service.js`)를 별도로 둠

## 4. 팀 구현(본인 담당 외)

본인이 담당하지 않은 영역이다. 플랫폼의 전체 구성을 설명하기 위해 기재한다.

### 4.1 서비스 기능

- 결제·환불: Toss Payments 결제 승인·취소(`src/utils/tossPayments.js`), 환불 요청·금액 미리보기·관리자 처리(`refund.routes.js`), 쿠폰·이용권·강사 정산
- 실시간 채팅: Socket.IO(`src/socket/`), 대화·메시지 모델 저장
- 인증: JWT access/refresh, Kakao·Naver·Google OAuth 3종(`auth.routes.js`의 `/sns-login/*`)
- 파일: AWS S3 업로드(multer-s3), CloudFront URL 지원(`src/config/s3.config.js`)
- 배포: 백엔드는 Dockerfile(Node 22 + Chromium), Docker Compose, Nginx(SSL 리버스 프록시, WebSocket 프록시)로 AWS EC2에 배포. 프론트엔드는 Cloudflare Pages(`wrangler pages deploy`)에 배포
- 기타: 웹 푸시(web-push, Service Worker), node-cron, winston 로깅, helmet·rate limit

### 4.2 크롤러·ETL (`backend/scripts`, `scripts/`)

- `crawl/`: 대학어디가 학과별 전형유형(`crawl-adiga.js`), 진학사·유웨이 경쟁률(`crawl-jinhaksa-ratio.js`, `crawl-uway-ratio.js`), 진학사 입시결과 PDF 수집(`crawl-jinhak-pdfs.js`), 대학알리미 API 테스트. 경쟁률 크롤러는 랜덤 지연과 휴식 주기로 요청 속도를 제한함
- `admission/`: 대학 코드 수집, 모집요강·전공가이드 PDF 다운로드, 학과별 전형유형 정규화·커버리지 점검
- `cutline/`: 정시 군별 병합(`merge-jungsi.js`), CSV 데이터의 DB 시드(`seed-cutlines-*.js`)
- 루트 `scripts/update-*.js`: 대학별 공개 입시결과 수치로 입시결과 CSV 보정

### 4.3 플랫폼 전체 규모

2026.12. 기준 저장소 코드에서 집계한 팀 전체 수치이다.

| 항목 | 수치 | 집계 대상 |
|---|---|---|
| Prisma 모델 / enum | 88개 / 26개 | `backend/prisma/schema.prisma` |
| API 라우트 파일 | 35개 | `*.routes.js` |
| API 엔드포인트 정의 | 441개 | `router.get·post·put·patch·delete` |
| 컨트롤러 / 서비스 | 52개 / 18개 | |
| 프론트엔드 화면 | 144개 | `views/*.vue` |
| 컴포넌트 | 181개(shadcn-vue ui 136개 포함) | `components/*.vue` |

## 5. 디렉터리 구조

```
ai/
  clovaOcr/                 OCR 표 복원 파이프라인 (Python)
  newSchoolRecordExtractor/ 생기부 표 파서 실험 버전 (Python)
backend/
  src/                      Express API (routes, controllers, services, socket, middleware)
  prisma/schema.prisma      DB 스키마
  ai/schoolRecordExtract/   생기부 파서 (main_v2, parser_v2, text_based)
  ai/pdfExtract/            PDF 텍스트 추출
  java-wrapper/             정부24 전자증명서 API 래퍼 소스 (Java)
  scripts/                  크롤러·ETL
  nginx/, Dockerfile, docker-compose*.yml
frontend/                   Vue 3 SPA
samples/                    가상 생기부 JSON
scripts/                    입시결과 CSV 보정 스크립트
```

## 6. 실행 방법

실행 환경은 Node.js 22, Python 3, Docker이다.

```bash
# 1) DB
cd backend
cp .env.example .env            # 값 채우기 (POSTGRES_*, DATABASE_URL, JWT_SECRET 등)
docker compose --env-file .env up -d postgres

# 2) Backend
npm ci
npx prisma generate
npx prisma db push              # 마이그레이션 이력은 포함하지 않았으므로 스키마를 직접 반영
npm run dev                     # http://localhost:3000

# 3) 생기부 파서 (선택)
cd ai/schoolRecordExtract
python3 -m venv venv && ./venv/bin/pip install -r requirements.txt

# 4) Frontend
cd ../../../frontend
cp .env.example .env
npm ci
npm run dev                     # http://localhost:5173 (/api → localhost:3000 프록시)
```

- TinyMCE: 관리자 화면 에디터는 `/tinymce/js/tinymce/tinymce.min.js`를 self-hosted 방식으로 불러옴. 서드파티 번들이므로 저장소에서 제외함. 필요 시 `npm i tinymce` 실행 후 `node_modules/tinymce`를 `frontend/public/tinymce/js/tinymce/`로 복사. 빌드에는 불필요함
- 폰트: Pretendard(OFL)는 jsDelivr CDN에서 불러옴
- 정부24 연동: `backend/java-wrapper/Gov24Wrapper.java`는 소스만 포함함. 실행에는 기관 SDK와 컴파일이 필요함
- OCR 파이프라인: `cd ai/clovaOcr && pip install -r requirements.txt && cp .env.example .env` 실행 후 `python main.py --input <pdf> --output result.json`으로 실행
- 외부 API 키(Gemini, Anthropic, Clova OCR, Toss, OAuth, S3)가 없으면 해당 기능은 동작하지 않음

## 7. 공개 범위

본 저장소는 고객 납품물에서 개인정보와 고객사 자산을 제거한 포트폴리오 공개판이다.

- 제거한 고객사 자산은 서비스명, 도메인, 로고·이미지, 사업자 정보, 서버 정보, 키임
- 실제 데이터는 포함하지 않음. 학생 생활기록부, 입시 결과 CSV/PDF, 시드 데이터, `resources/` 폴더를 모두 제외함. `samples/`의 생기부 JSON은 전부 가상 데이터임
- 일부 에셋(로고, 페이지 이미지, 일러스트 SVG, 파비콘, 푸시 아이콘)은 회색 placeholder(`frontend/src/assets/placeholder.svg`)로 대체함
- 서비스명은 중립 명칭(Art Admission Platform / 미대입시 플랫폼)으로, 도메인은 `example.com`으로 변경함
- 배포 스크립트(서버 접속 정보 포함)와 git 이력은 포함하지 않음. 본 저장소의 이력은 새로 시작함
