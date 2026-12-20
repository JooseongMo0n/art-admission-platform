/**
 * 모집요강 PDF → 입시 데이터 추출 스크립트
 * Claude Vision으로 PDF에서 인재상, 평가요소, 성적환산 정보 추출
 *
 * 사용법:
 *   node scripts/admission/extract-guidelines-pdfs.js                 # 전체 (수시만)
 *   node scripts/admission/extract-guidelines-pdfs.js --file 서울대   # 특정 대학
 *   node scripts/admission/extract-guidelines-pdfs.js --all           # 수시+정시 모두
 *   node scripts/admission/extract-guidelines-pdfs.js --save-db       # DB에 저장
 *   node scripts/admission/extract-guidelines-pdfs.js --force         # 기존 JSON 덮어쓰기
 */

require('dotenv').config();
const Anthropic = require('@anthropic-ai/sdk');
const fs = require('fs');
const path = require('path');
const { PDFDocument } = require('pdf-lib');
const prisma = require('../../src/utils/prisma');

const GUIDELINES_DIR = path.join(__dirname, '../../../docs/guidelines');
const OUTPUT_DIR = path.join(__dirname, '../../../docs/guidelines/extracted');

const MODEL_ID = 'claude-haiku-4-5-20251001';  // Vision용 Haiku 4.5 (비용 절감)
const MAX_FILE_SIZE_MB = 20;
const MAX_FILE_SIZE_BYTES = MAX_FILE_SIZE_MB * 1024 * 1024;

let anthropic = null;

/**
 * 분캠 → 본캠 매핑 (본캠 PDF에 분캠 정보 포함된 경우)
 */
const CAMPUS_MAPPING = {
  '경기대학교_수원': '경기대학교',
  '경희대학교_국제': '경희대학교',
  '명지대학교_용인': '명지대학교',
  '중앙대학교_안성': '중앙대학교',
  '홍익대학교_세종': '홍익대학교',
};

/**
 * 파일명 정규화 (오타 수정용 - 파일명 수정 후 비워둠)
 * 오타 파일이 다시 생기면 여기에 추가
 */
const NAME_NORMALIZATION = {
  // '대구카톨릭대학교': '대구가톨릭대학교',  // 파일명 수정됨
  // '인천카톨릭대학교': '인천가톨릭대학교',  // 파일명 수정됨
  // '동국대학교_WISE': '동국대학교_경주',    // 파일명 수정됨
  // '국립경국대학교': null,                   // 삭제됨
};

/**
 * 대학명을 seed 기준으로 정규화
 */
function normalizeUniversityName(name) {
  // 오타 수정
  if (NAME_NORMALIZATION.hasOwnProperty(name)) {
    return NAME_NORMALIZATION[name];
  }
  return name;
}

/**
 * 분캠의 경우 본캠 PDF 파일명 반환
 */
function getMainCampusFile(branchName, admissionType) {
  const mainCampus = CAMPUS_MAPPING[branchName];
  if (mainCampus) {
    return `${mainCampus}_${admissionType}.pdf`;
  }
  return null;
}

function initialize() {
  if (!process.env.ANTHROPIC_API_KEY) {
    throw new Error('ANTHROPIC_API_KEY 환경변수가 설정되지 않았습니다.');
  }
  anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });
  console.log(`Claude 초기화 완료 (모델: ${MODEL_ID})`);
}

/**
 * 파일명에서 대학명 추출 (정규화 포함)
 */
function extractUniversityName(filename) {
  const match = filename.match(/^(.+?)_(수시|정시)\.pdf$/);
  if (!match) return null;

  const rawName = match[1];
  const normalized = normalizeUniversityName(rawName);

  // null이면 무시할 파일 (오타 등)
  return normalized;
}

/**
 * 파일명에서 전형유형 추출
 */
function extractAdmissionType(filename) {
  const match = filename.match(/_(수시|정시)\.pdf$/);
  return match ? match[1] : null;
}

/**
 * 프롬프트 생성 - 수시용
 */
function buildPromptSusi(universityName) {
  return `이 문서는 ${universityName}의 2026학년도 수시 모집요강입니다.

다음 정보를 **정확하게** 추출해주세요. 문서에 없는 정보는 null로 표시하세요.

## 1. 대학 기본 정보
- 대학 인재상
- 학생부종합전형 평가요소 (학업역량, 전공적합성, 인성, 발전가능성 등)

## 2. 미술/디자인 관련 학과의 전형별 성적 산출 방법

각 전형(학생부교과, 학생부종합, 실기전형 등)에 대해:

### 2-1. 전형 요소 반영비율
- 실기 : 학생부 : 면접 : 서류 비율

### 2-2. 학생부 교과 성적 산출 (있는 경우)
- **반영교과**: 계열별(인문/자연/예체능) 반영 과목 목록
- **반영과목수**: 전과목 or 상위 N과목
- **학년별 반영비율**: 1학년:2학년:3학년 비율 (없으면 동일)
- **교과별 가중치**: 특정 교과 가중치 (없으면 null)
- **이수단위 반영여부**: 이수단위로 가중평균 하는지
- **공통+일반선택 vs 진로선택 반영비율**: 예) 80:20
- **진로선택과목 성취도 환산**: A/B/C → 점수 (예: A=100, B=80, C=60)
- **등급별 환산점수표**: 1~9등급 각각의 점수

### 2-3. 수능 최저학력기준
- 적용여부 및 기준 (예: "국수영탐 중 2개 등급합 5 이내")

### 2-4. 동점자 처리기준
- 우선순위 (예: 1순위 실기, 2순위 국어...)

## 3. 전공연계 교과이수 권장과목 (있는 경우)

모집요강에 "전공 연계 교과이수과목", "권장과목", "핵심 권장과목" 등의 정보가 있다면 학과별로 추출:
- **학과명**: 해당 학과/전공 이름
- **소속 단과대학**: 미술대학, 디자인대학 등
- **핵심 권장과목**: 필수적으로 이수를 권장하는 과목
- **권장과목**: 이수를 권장하는 과목

---

**중요**:
- 표, 이미지에 있는 숫자와 비율을 정확히 추출
- 학과/계열별로 다른 경우 모두 구분하여 기록
- 원문 그대로 인용 (해석하지 말 것)

JSON 형식으로만 반환:
{
  "universityName": "${universityName}",
  "admissionType": "수시",
  "year": 2026,

  "universityProfile": {
    "idealCandidate": "대학 인재상 원문",
    "evaluationCriteria": "평가요소 원문"
  },

  "admissions": [
    {
      "admissionCategory": "실기(일반전형)",
      "departments": ["시각디자인학과", "산업디자인학과"],

      "selectionRatio": {
        "practicalExam": 60,
        "schoolRecord": 40,
        "interview": 0,
        "document": 0,
        "csat": 0
      },

      "schoolRecordCalc": {
        "reflectedSubjects": {
          "trackName": "예술체육계열",
          "commonGeneral": ["국어", "영어"],
          "elective": ["국어", "영어"],
          "electiveTopN": 3
        },
        "weights": {
          "commonGeneral": 80,
          "elective": 20
        },
        "gradeYearWeights": { "1": 100, "2": 100, "3": 100 },
        "subjectWeights": null,
        "useCredits": true,
        "achievementConversion": { "A": 100, "B": 80, "C": 60 },
        "gradeConversionTable": {
          "1": 100, "2": 98, "3": 95, "4": 90, "5": 85,
          "6": 78, "7": 70, "8": 60, "9": 50
        },
        "maxScore": 400,
        "minScore": 0
      },

      "csatMinimum": {
        "required": false,
        "criteria": null,
        "areas": [],
        "count": 0,
        "gradeSum": 0
      },

      "tiebreaker": ["practicalExam", "schoolRecord"],

      "notes": "기타 특이사항"
    }
  ],

  "departmentRecommendedSubjects": [
    {
      "department": "디자인학부",
      "college": "미술대학",
      "coreSubjects": ["미술", "미술 창작"],
      "recommendedSubjects": ["미술 감상과 비평", "매체 미술"]
    }
  ],

  "rawExcerpts": {
    "gradeCalculation": "성적 산출 관련 원문 발췌",
    "conversionTable": "환산표 관련 원문 발췌"
  }
}`;
}

/**
 * 프롬프트 생성 - 정시용
 */
function buildPromptJungsi(universityName) {
  return `이 문서는 ${universityName}의 2026학년도 정시 모집요강입니다.

다음 정보를 **정확하게** 추출해주세요. 문서에 없는 정보는 null로 표시하세요.

## 미술/디자인 관련 학과의 전형별 성적 산출 방법

각 모집군(가군/나군/다군) 및 전형에 대해:

### 1. 전형 요소 반영비율
- 실기 : 수능 : 학생부 비율

### 2. 수능 성적 산출
- **반영영역**: 국어, 수학, 영어, 탐구 중 반영 영역
- **영역별 반영비율**: 예) 국어 30%, 수학 35%, 영어 15%, 탐구 20%
- **점수활용지표**: 각 영역별 표준점수/백분위/변환표준점수 중 어느 것 사용
- **영어 등급별 환산점수**: 1~9등급 각각의 점수
- **한국사 등급별 가감점**: 등급별 가산점 또는 감점
- **수학 선택과목 가산점**: 미적분/기하 선택시 가산점 (%)
- **탐구 과목수**: 1과목 or 2과목 반영
- **탐구 변환표준점수**: 사용여부 (실제 표는 수능 후 발표)
- **과탐 가산점**: 과학탐구 선택시 가산점

### 3. 학생부 반영 (있는 경우)
- 반영교과, 반영비율

### 4. 동점자 처리기준

---

**중요**:
- 표, 이미지에 있는 숫자와 비율을 정확히 추출
- 모집군별로 다른 경우 모두 구분
- 원문 그대로 인용

JSON 형식으로만 반환:
{
  "universityName": "${universityName}",
  "admissionType": "정시",
  "year": 2026,

  "admissions": [
    {
      "recruitmentGroup": "가군",
      "admissionCategory": "일반전형",
      "departments": ["시각디자인학과"],

      "selectionRatio": {
        "practicalExam": 60,
        "csat": 40,
        "schoolRecord": 0
      },

      "csatCalc": {
        "reflectedAreas": ["korean", "math", "english", "inquiry"],
        "areaWeights": {
          "korean": 30,
          "math": 35,
          "english": 15,
          "inquiry": 20
        },
        "scoreType": {
          "korean": "standard",
          "math": "standard",
          "english": "grade",
          "inquiry": "converted"
        },
        "englishGradeTable": {
          "1": 100, "2": 98, "3": 95, "4": 90, "5": 85,
          "6": 78, "7": 70, "8": 60, "9": 50
        },
        "historyGradeTable": {
          "1": 10, "2": 10, "3": 10, "4": 10, "5": 9.8,
          "6": 9.6, "7": 9.4, "8": 9.2, "9": 9.0
        },
        "mathSelectBonus": {
          "calculus": 0,
          "geometry": 0
        },
        "scienceInquiryBonus": 0,
        "inquiryCount": 2,
        "useConvertedStandard": true,
        "maxScore": 400
      },

      "schoolRecordCalc": null,

      "tiebreaker": ["practicalExam", "csat", "korean"],

      "notes": "기타 특이사항"
    }
  ],

  "rawExcerpts": {
    "csatCalculation": "수능 산출 관련 원문",
    "conversionTable": "환산표 관련 원문"
  }
}`;
}

// 토큰 한도 (약간의 여유를 둠)
const MAX_TOKENS = 180000;
// MB당 대략적인 토큰 수 (PDF 기준 추정치)
// 서울대 1.7MB→196K (115K/MB), 과기대 3.2MB→183K (57K/MB)
// 보수적으로 높은 값 사용
const TOKENS_PER_MB = 120000;

/**
 * PDF를 페이지 범위로 실제 분할 (pdf-lib 사용)
 */
async function splitPdfPages(pdfBuffer, startPage, endPage) {
  const srcDoc = await PDFDocument.load(pdfBuffer);
  const newDoc = await PDFDocument.create();

  // 0-indexed 페이지 복사 (startPage, endPage는 1-indexed)
  const pageIndices = [];
  for (let i = startPage - 1; i < endPage; i++) {
    pageIndices.push(i);
  }

  const copiedPages = await newDoc.copyPages(srcDoc, pageIndices);
  copiedPages.forEach(page => newDoc.addPage(page));

  const pdfBytes = await newDoc.save();
  return Buffer.from(pdfBytes).toString('base64');
}

/**
 * 페이지 범위로 PDF 청크 추출 후 결과 병합
 * pdf-lib를 사용해서 실제로 PDF를 분할하여 전송
 */
async function extractWithChunks(base64Data, universityName, admissionType, prompt, totalPages, fileSizeMB) {
  // 청크당 처리할 페이지 수 계산 (토큰 한도 기준)
  const estimatedTokensPerPage = (fileSizeMB * TOKENS_PER_MB) / totalPages;
  const pagesPerChunk = Math.floor(MAX_TOKENS / estimatedTokensPerPage);
  const safePages = Math.max(5, Math.min(pagesPerChunk, 30)); // 5~30 페이지

  const chunks = [];
  for (let start = 1; start <= totalPages; start += safePages) {
    const end = Math.min(start + safePages - 1, totalPages);
    chunks.push({ start, end });
  }

  console.log(`      📄 ${totalPages}페이지 → ${chunks.length}청크로 분할 (청크당 ~${safePages}페이지)`);

  // 원본 PDF 버퍼
  const pdfBuffer = Buffer.from(base64Data, 'base64');

  const results = [];
  let totalTokens = { input: 0, output: 0 };

  for (let i = 0; i < chunks.length; i++) {
    const chunk = chunks[i];
    console.log(`      🔄 청크 ${i + 1}/${chunks.length} (p.${chunk.start}-${chunk.end}) 처리 중...`);

    try {
      // pdf-lib로 해당 페이지만 추출한 새 PDF 생성
      const chunkBase64 = await splitPdfPages(pdfBuffer, chunk.start, chunk.end);

      const response = await anthropic.messages.create({
        model: MODEL_ID,
        max_tokens: 8192,
        messages: [{
          role: 'user',
          content: [
            {
              type: 'document',
              source: {
                type: 'base64',
                media_type: 'application/pdf',
                data: chunkBase64
              }
            },
            {
              type: 'text',
              text: `[전체 문서 중 페이지 ${chunk.start}-${chunk.end} 분석]\n\n${prompt}`
            }
          ]
        }]
      });

      totalTokens.input += response.usage?.input_tokens || 0;
      totalTokens.output += response.usage?.output_tokens || 0;

      const text = response.content[0]?.text || '';
      let jsonText = text.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
      const jsonStart = jsonText.indexOf('{');
      const jsonEnd = jsonText.lastIndexOf('}');
      if (jsonStart !== -1 && jsonEnd !== -1) {
        jsonText = jsonText.substring(jsonStart, jsonEnd + 1);
        try {
          results.push(JSON.parse(jsonText));
          console.log(`      ✅ 청크 ${i + 1} 완료 (토큰: ${response.usage?.input_tokens})`);
        } catch (e) {
          console.log(`      ⚠️ 청크 ${i + 1} JSON 파싱 실패`);
        }
      }

      // API 레이트 리밋 방지 (60초 대기 - 30K/분 한도)
      if (i < chunks.length - 1) {
        const waitTime = Math.ceil((response.usage?.input_tokens || 30000) / 500); // 토큰당 대기
        console.log(`      ⏳ Rate limit 대기 ${waitTime}초...`);
        await new Promise(resolve => setTimeout(resolve, waitTime * 1000));
      }
    } catch (err) {
      console.log(`      ❌ 청크 ${i + 1} 오류: ${err.message}`);
    }
  }

  // 결과 병합
  const merged = mergeChunkResults(results, universityName, admissionType);
  return {
    success: true,
    data: merged,
    tokensUsed: { ...totalTokens, total: totalTokens.input + totalTokens.output },
    chunksProcessed: results.length,
    totalChunks: chunks.length
  };
}

/**
 * 청크 결과 병합
 */
function mergeChunkResults(results, universityName, admissionType) {
  if (results.length === 0) return null;
  if (results.length === 1) return results[0];

  const merged = {
    universityName,
    admissionType,
    year: 2026,
    universityProfile: null,
    admissions: [],
    departmentRecommendedSubjects: [],
    rawExcerpts: {}
  };

  for (const result of results) {
    // 대학 프로필 (첫 번째 유효한 값 사용)
    if (!merged.universityProfile && result.universityProfile) {
      merged.universityProfile = result.universityProfile;
    }

    // 전형 정보 병합 (중복 제거)
    if (result.admissions) {
      for (const admission of result.admissions) {
        const exists = merged.admissions.some(a =>
          a.admissionCategory === admission.admissionCategory &&
          JSON.stringify(a.departments) === JSON.stringify(admission.departments)
        );
        if (!exists) {
          merged.admissions.push(admission);
        }
      }
    }

    // 학과별 권장과목 병합 (중복 제거)
    if (result.departmentRecommendedSubjects) {
      for (const dept of result.departmentRecommendedSubjects) {
        const exists = merged.departmentRecommendedSubjects.some(d =>
          d.department === dept.department && d.college === dept.college
        );
        if (!exists) {
          merged.departmentRecommendedSubjects.push(dept);
        }
      }
    }

    // 원문 발췌 병합
    if (result.rawExcerpts) {
      Object.assign(merged.rawExcerpts, result.rawExcerpts);
    }
  }

  return merged;
}

/**
 * PDF 총 페이지 수 가져오기 (pdf-lib 사용)
 */
async function getTotalPages(fileBuffer) {
  try {
    const pdfDoc = await PDFDocument.load(fileBuffer);
    return pdfDoc.getPageCount();
  } catch (error) {
    console.log(`      ⚠️ 페이지 수 추출 실패, 파일 크기로 추정`);
    // 폴백: 파일 크기 기반 추정
    const fileSizeMB = fileBuffer.length / (1024 * 1024);
    return Math.ceil(fileSizeMB * 1024 / 75);
  }
}

/**
 * PDF 파일에서 데이터 추출 (토큰 초과 시 자동 분할)
 */
async function extractFromPDF(filePath, universityName, admissionType) {
  if (!anthropic) initialize();

  const fileBuffer = fs.readFileSync(filePath);
  const fileSizeMB = fileBuffer.length / (1024 * 1024);

  if (fileBuffer.length > MAX_FILE_SIZE_BYTES) {
    return {
      success: false,
      error: `파일이 너무 큽니다 (${fileSizeMB.toFixed(1)}MB). 최대 ${MAX_FILE_SIZE_MB}MB`
    };
  }

  const base64Data = fileBuffer.toString('base64');
  const prompt = admissionType === '정시'
    ? buildPromptJungsi(universityName)
    : buildPromptSusi(universityName);

  // 토큰 초과 예상 시 청크 분할
  const estimatedTokens = fileSizeMB * TOKENS_PER_MB;
  if (estimatedTokens > MAX_TOKENS) {
    const totalPages = await getTotalPages(fileBuffer);  // ← pdf-lib로 정확한 페이지 수
    console.log(`      ⚠️ 토큰 초과 예상 (~${Math.round(estimatedTokens/1000)}K) → 페이지 분할 모드`);
    return await extractWithChunks(base64Data, universityName, admissionType, prompt, totalPages, fileSizeMB);
  }

  try {
    const response = await anthropic.messages.create({
      model: MODEL_ID,
      max_tokens: 8192,
      messages: [{
        role: 'user',
        content: [
          {
            type: 'document',
            source: {
              type: 'base64',
              media_type: 'application/pdf',
              data: base64Data
            }
          },
          { type: 'text', text: prompt }
        ]
      }]
    });

    const text = response.content[0]?.text || '';
    const tokensUsed = {
      input: response.usage?.input_tokens || 0,
      output: response.usage?.output_tokens || 0,
      total: (response.usage?.input_tokens || 0) + (response.usage?.output_tokens || 0)
    };

    // JSON 추출
    let jsonText = text.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
    const jsonStart = jsonText.indexOf('{');
    const jsonEnd = jsonText.lastIndexOf('}');
    if (jsonStart !== -1 && jsonEnd !== -1) {
      jsonText = jsonText.substring(jsonStart, jsonEnd + 1);
    }

    const parsed = JSON.parse(jsonText);

    return {
      success: true,
      data: parsed,
      tokensUsed,
      fileSizeMB: fileSizeMB.toFixed(1)
    };
  } catch (error) {
    if (error instanceof SyntaxError) {
      return {
        success: false,
        error: 'JSON 파싱 실패',
        rawResponse: error.message
      };
    }
    return { success: false, error: error.message };
  }
}

/**
 * DB에 저장
 */
async function saveToDatabase(data) {
  try {
    const universityName = data.universityName;

    // UniversityProfile 업데이트 (인재상/평가요소)
    if (data.universityProfile) {
      await prisma.universityProfile.upsert({
        where: { universityName },
        create: {
          universityName,
          idealCandidate: data.universityProfile.idealCandidate,
          evaluationCriteria: data.universityProfile.evaluationCriteria,
        },
        update: {
          idealCandidate: data.universityProfile.idealCandidate,
          evaluationCriteria: data.universityProfile.evaluationCriteria,
          updatedAt: new Date(),
        }
      });
    }

    // TODO: AdmissionCalculation 테이블에 성적 산출 정보 저장
    // 현재는 JSON 파일로만 저장

    return true;
  } catch (err) {
    console.log(`   ❌ DB 저장 오류: ${err.message}`);
    return false;
  }
}

/**
 * 메인 추출 함수
 */
async function extractGuidelines(options = {}) {
  const { targetFile, includeAll, saveDb, force } = options;

  console.log('='.repeat(70));
  console.log('📄 모집요강 PDF → 입시 데이터 추출 (Claude Vision)');
  console.log('='.repeat(70));

  // 출력 디렉토리 생성
  if (!fs.existsSync(OUTPUT_DIR)) {
    fs.mkdirSync(OUTPUT_DIR, { recursive: true });
  }

  // PDF 파일 목록 (macOS NFD → NFC 정규화)
  let files = fs.readdirSync(GUIDELINES_DIR)
    .map(f => f.normalize('NFC'))  // macOS NFD → NFC 변환
    .filter(f => f.endsWith('.pdf'))
    .filter(f => {
      if (!includeAll && !f.includes('_수시')) return false;
      if (targetFile) {
        // 정확한 파일명 매칭: 시작부분 또는 전체 매칭
        const normalizedFile = f.toLowerCase().normalize('NFC');
        const normalizedTarget = targetFile.toLowerCase().normalize('NFC');
        // "서울대학교" → "서울대학교_" 로 시작하는지 확인 (남서울대학교 제외)
        // "서울대학교_수시" → 전체 매칭
        if (!normalizedFile.startsWith(normalizedTarget) &&
            !normalizedFile.startsWith(normalizedTarget + '_') &&
            normalizedFile !== normalizedTarget + '.pdf') {
          return false;
        }
      }
      return true;
    })
    .sort();

  // 이미 추출된 파일 제외 (--force 없으면)
  const pendingFiles = force ? files : files.filter(f => {
    const jsonPath = path.join(OUTPUT_DIR, f.replace('.pdf', '.json'));
    return !fs.existsSync(jsonPath);
  });

  console.log(`총 PDF: ${files.length}개`);
  console.log(`이미 추출됨: ${files.length - pendingFiles.length}개`);
  console.log(`처리 예정: ${pendingFiles.length}개`);
  console.log(`DB 저장: ${saveDb ? 'YES' : 'NO'}`);
  console.log(`강제 덮어쓰기: ${force ? 'YES' : 'NO'}`);

  // 분캠 매핑 정보 표시
  console.log('\n📍 분캠 → 본캠 매핑 (본캠 PDF에서 추출):');
  Object.entries(CAMPUS_MAPPING).forEach(([branch, main]) => {
    console.log(`   ${branch} → ${main}`);
  });

  // 무시되는 파일 표시
  const ignoredFiles = files.filter(f => {
    const name = f.match(/^(.+?)_(수시|정시)\.pdf$/)?.[1];
    return name && NAME_NORMALIZATION[name] === null;
  });
  if (ignoredFiles.length > 0) {
    console.log('\n⚠️  무시되는 파일 (오타/잘못된 이름):');
    ignoredFiles.forEach(f => console.log(`   ${f}`));
  }
  console.log('');

  let successCount = 0;
  let failCount = 0;

  for (let i = 0; i < pendingFiles.length; i++) {
    const file = pendingFiles[i];
    // NFD로 다시 변환하여 실제 파일시스템과 매칭
    const actualFiles = fs.readdirSync(GUIDELINES_DIR);
    const actualFile = actualFiles.find(f => f.normalize('NFC') === file) || file;
    const filePath = path.join(GUIDELINES_DIR, actualFile);
    const jsonPath = path.join(OUTPUT_DIR, file.replace('.pdf', '.json'));
    const universityName = extractUniversityName(file);
    const admissionType = extractAdmissionType(file);

    console.log(`\n[${i + 1}/${pendingFiles.length}] 📄 ${file}`);
    console.log(`   대학: ${universityName} | 유형: ${admissionType}`);

    if (!universityName) {
      console.log('   ⚠️  대학명 추출 실패 - 건너뜀');
      failCount++;
      continue;
    }

    try {
      console.log('   🤖 Claude Vision 추출 중...');
      const result = await extractFromPDF(filePath, universityName, admissionType);

      if (result.success) {
        // JSON 저장
        const output = {
          ...result.data,
          _meta: {
            extractedAt: new Date().toISOString(),
            sourceFile: file,
            fileSizeMB: result.fileSizeMB,
            tokensUsed: result.tokensUsed
          }
        };
        fs.writeFileSync(jsonPath, JSON.stringify(output, null, 2), 'utf-8');

        const admissionCount = result.data.admissions?.length || 0;
        console.log(`   ✅ JSON 저장 (전형 ${admissionCount}개)`);
        console.log(`   📊 토큰: ${result.tokensUsed.total.toLocaleString()} (${result.fileSizeMB}MB)`);

        // DB 저장
        if (saveDb) {
          const dbSaved = await saveToDatabase(result.data);
          if (dbSaved) console.log(`   💾 DB 저장 완료`);
        }

        successCount++;
      } else {
        console.log(`   ❌ 추출 실패: ${result.error}`);
        failCount++;
      }
    } catch (err) {
      console.log(`   ❌ 오류: ${err.message}`);
      failCount++;
    }

    // API 레이트 리밋 방지 (2초 대기)
    if (i < pendingFiles.length - 1) {
      await new Promise(resolve => setTimeout(resolve, 2000));
    }
  }

  console.log('\n' + '='.repeat(70));
  console.log('📊 결과 요약');
  console.log('='.repeat(70));
  console.log(`✅ 성공: ${successCount}개`);
  console.log(`❌ 실패: ${failCount}개`);
  console.log(`⏭️  스킵: ${files.length - pendingFiles.length}개`);
  console.log(`📁 출력: ${OUTPUT_DIR}`);

  if (saveDb) {
    await prisma.$disconnect();
  }
}

// CLI 인자 파싱
const args = process.argv.slice(2);
const fileIdx = args.indexOf('--file');
const targetFile = fileIdx !== -1 ? args[fileIdx + 1] : null;
const includeAll = args.includes('--all');
const saveDb = args.includes('--save-db');
const force = args.includes('--force');

extractGuidelines({ targetFile, includeAll, saveDb, force });
