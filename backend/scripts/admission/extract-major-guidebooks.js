/**
 * 전공가이드북 PDF → Part5 데이터 추출 스크립트
 * Claude Vision으로 PDF에서 학과별 교육과정, 인재상, 진로 정보 추출
 *
 * 사용법:
 *   node scripts/admission/extract-major-guidebooks.js                 # 전체
 *   node scripts/admission/extract-major-guidebooks.js --file 홍익대   # 특정 대학
 *   node scripts/admission/extract-major-guidebooks.js --dept 시각디자인  # 특정 학과
 *   node scripts/admission/extract-major-guidebooks.js --force         # 기존 JSON 덮어쓰기
 */

require('dotenv').config();
const Anthropic = require('@anthropic-ai/sdk');
const fs = require('fs');
const path = require('path');
const { PDFDocument } = require('pdf-lib');

const GUIDEBOOKS_DIR = path.join(__dirname, '../../../docs/major-guidebooks');
const OUTPUT_DIR = path.join(__dirname, '../../../docs/major-guidebooks/extracted');

const MODEL_ID = 'claude-haiku-4-5-20251001';  // Vision용 Haiku 4.5
const MAX_FILE_SIZE_MB = 20;
const MAX_FILE_SIZE_BYTES = MAX_FILE_SIZE_MB * 1024 * 1024;
const PAGES_PER_CHUNK = 25;  // 15 → 25페이지로 증가 (비용 절감)

let anthropic = null;

// seed-universities.js에서 artUniversityDict 가져오기
let artUniversityDict = {};
try {
  artUniversityDict = require('../seed/seed-universities').artUniversityDict || {};
} catch (e) {
  console.warn('artUniversityDict 로드 실패, 키워드 기반 필터링 사용');
}

/**
 * 파일명 → artUniversityDict 키 수동 매핑
 * (파일명에서 추출된 대학명이 artUniversityDict 키와 다를 때 사용)
 */
const FILE_TO_DICT_MAPPING = {
  // 약칭 → 정식명
  '서울과기대': '서울과학기술대학교',
  '서울과학기술대': '서울과학기술대학교',
  '가톨릭대': '가톨릭대학교',
  '강릉원주대': '국립강릉원주대학교',
  '강서대': '강서대학교',
  '건국대': '건국대학교',
  '건국대(서울)': '건국대학교',
  '건국대(글로컬)': '건국대학교_글로컬',
  '건대': '건국대학교',
  '경기대': '경기대학교',
  '경북대': '경북대학교',
  '경희대': '경희대학교',
  '고려대': '고려대학교',
  '고려대(세종)': '고려대학교',  // 세종캠 미대 없음, 서울캠으로 매핑
  '고대': '고려대학교',
  '광운대': '광운대학교',
  '국립공주대': '국립공주대학교',
  '공주대': '국립공주대학교',
  '남서울대': '남서울대학교',
  '단국대': '단국대학교',
  '단국대(죽전)': '단국대학교',
  '단국대(천안)': '단국대학교_천안',
  '동국대': '동국대학교',
  '부산대': '부산대학교',
  '상명대': '상명대학교',
  '상명대(서울)': '상명대학교',
  '상명대(천안)': '상명대학교_천안',
  '서강대': '서강대학교',
  '서울시립대': '서울시립대학교',
  '선문대': '선문대학교',
  '성균관대': '성균관대학교',
  '성신여대': '성신여자대학교',
  '세종대': '세종대학교',
  '숙명여대': '숙명여자대학교',
  '순천향대': '순천향대학교',
  '숭실대': '숭실대학교',
  '연세대': '연세대학교',
  '연세대(서울)': '연세대학교',
  '이화여대': '이화여자대학교',
  '이화여자대': '이화여자대학교',
  '인천대': '인천대학교',
  '인하대': '인하대학교',
  '전남대': '전남대학교',
  '중부대': '중부대학교',
  '차의과학대': '차의과학대학교',
  '충남대': '충남대학교',
  '충북대': '충북대학교',
  '한국외국어대학교_서울': '한국외국어대학교',
  '한국외대': '한국외국어대학교',
  '한림대': '한림대학교',
  '한신대': '한신대학교',
  '한양대': '한양대학교',
  '한양대(에리카)': '한양대학교_에리카',
  '한양대(ERICA)': '한양대학교_에리카',
  '한양대(erica)': '한양대학교_에리카',
  '협성대': '협성대학교',
  '계명대': '계명대학교',
  '국민대': '국민대학교',
  '대진대': '대진대학교',
  '동서대': '동서대학교',
  '동아대': '동아대학교',
  '배재대': '배재대학교',
  '부경대': '국립부경대학교',
  '삼육대': '삼육대학교',
  '서울여대': '서울여자대학교',
  '세명대': '세명대학교',
  '수원대': '수원대학교',
  '원광대': '원광대학교',
  '전주대': '전주대학교',
  '중앙대': '중앙대학교',
  '중원대': '중원대학교',
  '청주대': '청주대학교',
  '평택대': '평택대학교',
  '한국기술교육대': '한국기술교육대학교',
  '한남대': '한남대학교',
  '한동대': '한동대학교',
  '우송대': '우송대학교',
  '창원대': '국립창원대학교',
  '경주대': '경주대학교',
  '가톨릭관동대': '가톨릭관동대학교',
  '목포해양대': '목포해양대학교',
  '공주교대': '공주교육대학교',
  '서울신학대': '서울신학대학교',
  '대구대': '대구대학교',
  '대전대': '대전대학교',
  // 추가 매핑 (파일명 패턴)
  '2021년 부산대학교': '부산대학교',
  '숙명여대': '숙명여자대학교',
  '국립목포대': '국립목포대학교',
  '목포대': '국립목포대학교',
  '숭실대학교': '숭실대학교',  // artUniversityDict 키 확인 필요
};

/**
 * 대학명으로 학과 목록 가져오기
 */
function getTargetDepartments(universityName) {
  // 1. 수동 매핑 테이블 확인
  const mappedName = FILE_TO_DICT_MAPPING[universityName];
  if (mappedName && artUniversityDict[mappedName]) {
    return { key: mappedName, departments: artUniversityDict[mappedName] };
  }

  // 2. 정확히 일치
  if (artUniversityDict[universityName]) {
    return { key: universityName, departments: artUniversityDict[universityName] };
  }

  // 3. 대학교 접미사 추가/제거 시도
  const variations = [
    universityName,
    universityName + '대학교',
    universityName.replace(/대$/, '대학교'),
    universityName.replace(/대학교$/, ''),
  ];

  for (const v of variations) {
    if (artUniversityDict[v]) {
      return { key: v, departments: artUniversityDict[v] };
    }
  }

  // 4. 매칭 실패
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
 * 프롬프트 생성 - 전공가이드북용
 * @param {string} universityName - 대학명
 * @param {string|null} departmentName - 특정 학과명 (옵션)
 * @param {string[]|null} targetDepts - 추출 대상 학과 목록 (artUniversityDict에서)
 */
function buildPrompt(universityName, departmentName = null, targetDepts = null) {
  let deptFilter;

  if (departmentName) {
    deptFilter = `특히 "${departmentName}" 학과/전공에 집중하여 추출하세요.`;
  } else if (targetDepts && targetDepts.length > 0) {
    // artUniversityDict에서 가져온 학과 목록 직접 명시
    deptFilter = `**아래 학과들만 추출하세요 (다른 학과는 무시):**\n${targetDepts.map(d => `- ${d}`).join('\n')}`;
  } else {
    deptFilter = '미술/디자인 관련 모든 학과의 정보를 추출하세요.';
  }

  return `이 문서는 ${universityName}의 전공가이드북(학과안내서)입니다.
${deptFilter}

다음 정보를 **JSON 형식으로 정확하게** 추출해주세요. 문서에 없는 정보는 null로 표시하세요.

---

## 추출할 데이터 구조

\`\`\`json
{
  "universityName": "${universityName}",
  "departments": [
    {
      "departmentName": "시각디자인학과",
      "college": "미술대학",

      "departmentIntro": "학과 개요/소개 (1-2문장)",

      "idealCandidates": [
        {
          "title": "창의적 사고력",
          "description": "새로운 시각으로 문제를 해결하고 독창적인 아이디어를 발전시키는 인재"
        },
        {
          "title": "탐구적 태도",
          "description": "디자인 현상을 깊이 분석하고 지속적으로 연구하는 자세를 가진 인재"
        }
      ],

      "curriculum": {
        "basic": "기초 교과목 (예: 드로잉, 색채학, 조형 기초, 타이포그래피)",
        "advanced": "심화 교과목 (예: 그래픽 디자인, 편집디자인, UX/UI, 브랜딩)",
        "relatedModules": "연계/융합 모듈 (예: 디지털 미디어, 사용자 심리학, 디자인 리서치)"
      },

      "studyConnectionTips": {
        "setak": "세특에서 보여주면 좋은 활동 (예: 디자인 리서치, 사용자 경험 분석, 색채 심리 탐구)",
        "clubActivity": "동아리에서 보여주면 좋은 활동 (예: 포스터 제작, 브랜딩 프로젝트)",
        "autonomous": "자율활동에서 보여주면 좋은 활동 (예: 공공디자인 캠페인, 환경 디자인)",
        "projectCollaboration": "협업 프로젝트 예시 (예: 학교 행사 포스터, 홍보 캠페인)",
        "selfStudy": "자율 탐구 예시 (예: 디자인 도서/논문 탐구 보고서)"
      },

      "careerPaths": [
        {
          "title": "브랜드 디자이너",
          "setakTip": "세특에 기록하면 좋은 내용 (예: 브랜딩 사례 분석, 로고 디자인 과정)",
          "activityTip": "활동으로 보여주면 좋은 내용 (예: 학교 축제 브랜드 아이덴티티 기획)"
        },
        {
          "title": "UI/UX 디자이너",
          "setakTip": "앱 인터페이스 분석, 개선안 보고서",
          "activityTip": "사용자 인터뷰 후 앱 시안 제작"
        }
      ],

      "evaluationPoints": {
        "mainFocus": "가장 중요하게 평가하는 역량 (예: 전공역량 40%)",
        "admittedPattern": "합격생 공통 패턴 (예: 문제 정의 → 탐구 과정 → 결과물 제시)",
        "professorView": "교수진 관점 (예: 그림 실력보다 문제 해결 과정을 중시)",
        "growthPotential": "발전가능성 평가 기준 (예: 반복 탐구와 개선 흔적)"
      },

      "recommendedKeywords": [
        "브랜딩·로고 아이덴티티",
        "UX/UI 디자인",
        "색채 심리",
        "디지털 미디어",
        "사회 문제 해결형 디자인"
      ],

      "bonusFactors": [
        "미술·디자인 관련 교과 이수 및 성취",
        "탐구 산출물 (리서치 보고서, 디자인 기획안)",
        "전시·공모전·협업 프로젝트 경험",
        "활동 기록의 구체성"
      ]
    }
  ]
}
\`\`\`

---

## 추출 지침

### 1. 학과 소개 (departmentIntro)
- 학과의 핵심 정체성을 1-2문장으로
- 예: "시각디자인은 시각 커뮤니케이션 전반을 다루는 전공입니다"

### 2. 인재상 (idealCandidates) ⭐ 중요
- 학과에서 원하는 인재상/핵심 역량 2-4개
- 각각 title(짧은 키워드 3-6자)과 description(상세 설명)
- **적극적으로 추출하세요! 다음 모든 곳에서 찾기:**
  - 학과 소개/개요 ("~인재를 양성", "~능력을 키우고", "~능력을 배양")
  - 교육목표, 비전, 핵심 역량
  - "이런 학생을 원합니다", "적합한 학생"
  - 커리큘럼 설명에서 강조하는 역량
- 예시: "체계적인 사고능력과 창의적 감성 및 공감능력을 바탕으로"
  → [{ title: "체계적 사고력", description: "..." }, { title: "창의적 감성", description: "..." }]
- **명시적 "인재상" 섹션이 없어도, 학과가 강조하는 역량을 추출하세요**

### 3. 교육과정 (curriculum)
- **basic**: 1-2학년 기초 교과목
- **advanced**: 3-4학년 심화/전공 교과목
- **relatedModules**: 융합/연계 교과목, 타 전공 연계 과목

### 4. 학생부 연결 팁 (studyConnectionTips)
- 이 전공에 지원하려면 고등학교 때 어떤 활동을 하면 좋은지
- 세특/동아리/자율활동/협업프로젝트/자율탐구 각각에 맞는 예시

### 5. 진로 방향 (careerPaths)
- 졸업 후 진출 분야 3-5개
- 각 진로에 맞는 세특/활동 팁 포함

### 6. 평가 포인트 (evaluationPoints)
- 학종 평가에서 중요하게 보는 요소
- 합격생 공통 패턴
- 교수진 관점

### 7. 추천 탐구 키워드 (recommendedKeywords)
- 이 전공과 관련된 탐구 주제 키워드 5-8개

### 8. 가점 요소 (bonusFactors)
- 합격에 유리한 요소 3-5개

---

**중요**:
- 문서에 명시된 내용만 추출 (추측하지 않기)
- **위에 명시된 학과만 추출하세요!** (명시되지 않은 학과는 무시)
- 학과별로 정보가 다르면 각각 분리하여 기록
- JSON 형식으로만 응답 (다른 텍스트 없이)
`;
}

/**
 * PDF를 base64로 읽기
 */
async function readPdfAsBase64(filePath) {
  const buffer = fs.readFileSync(filePath);
  return buffer.toString('base64');
}

/**
 * PDF 페이지 수 확인
 */
async function getPdfPageCount(filePath) {
  const buffer = fs.readFileSync(filePath);
  const pdfDoc = await PDFDocument.load(buffer);
  return pdfDoc.getPageCount();
}

/**
 * PDF 일부 페이지만 추출
 */
async function extractPdfPages(filePath, startPage, endPage) {
  const buffer = fs.readFileSync(filePath);
  const pdfDoc = await PDFDocument.load(buffer);
  const newPdf = await PDFDocument.create();

  const pageCount = pdfDoc.getPageCount();
  const actualEnd = Math.min(endPage, pageCount);

  for (let i = startPage; i < actualEnd; i++) {
    const [page] = await newPdf.copyPages(pdfDoc, [i]);
    newPdf.addPage(page);
  }

  const pdfBytes = await newPdf.save();
  return Buffer.from(pdfBytes).toString('base64');
}

/**
 * Claude Vision으로 PDF 분석
 */
async function extractWithClaude(pdfBase64, universityName, departmentName = null, chunkInfo = null, targetDepts = null) {
  let prompt = buildPrompt(universityName, departmentName, targetDepts);

  // 청킹 중일 때 추가 안내
  if (chunkInfo) {
    const { chunkNum, totalChunks, extractedDepts } = chunkInfo;
    prompt += `\n\n---\n**추가 안내**: 이것은 ${totalChunks}개 청크 중 ${chunkNum}번째 청크입니다.`;
    if (extractedDepts && extractedDepts.length > 0) {
      prompt += `\n이전 청크에서 이미 추출된 학과: ${extractedDepts.join(', ')}`;
      prompt += `\n위 학과들은 제외하고, 이 청크에서 새로 발견된 학과만 추출해주세요.`;
    }
  }

  const response = await anthropic.messages.create({
    model: MODEL_ID,
    max_tokens: 8000,
    messages: [
      {
        role: 'user',
        content: [
          {
            type: 'document',
            source: {
              type: 'base64',
              media_type: 'application/pdf',
              data: pdfBase64
            }
          },
          {
            type: 'text',
            text: prompt
          }
        ]
      }
    ]
  });

  return {
    content: response.content[0].text,
    usage: response.usage
  };
}

/**
 * JSON 파싱 (마크다운 코드블록 제거)
 */
function parseJsonResponse(text) {
  // 마크다운 코드블록 제거
  let cleaned = text.replace(/```json\s*/gi, '').replace(/```\s*/g, '');
  cleaned = cleaned.trim();

  try {
    return JSON.parse(cleaned);
  } catch (e) {
    console.error('JSON 파싱 실패:', e.message);
    console.error('원본 텍스트 (처음 500자):', cleaned.substring(0, 500));
    return null;
  }
}

/**
 * 단일 PDF 처리
 */
async function processFile(filename, options = {}) {
  const filePath = path.join(GUIDEBOOKS_DIR, filename);

  // 파일명에서 대학명 추출 (다양한 형식 지원)
  // 예: 홍익대학교_전공가이드북.pdf, [서울과학기술대] 전공안내서.pdf, 서울과학기술대학교 전공안내서.pdf
  let universityName = null;

  // 패턴 1: [대학명] 형식
  const bracketMatch = filename.match(/^\[([^\]]+)\]/);
  if (bracketMatch) {
    universityName = bracketMatch[1];
  }
  // 패턴 2: 대학명_전공가이드북 형식
  else if (filename.includes('_')) {
    const underscoreMatch = filename.match(/^(.+?)_/);
    if (underscoreMatch) {
      universityName = underscoreMatch[1];
    }
  }
  // 패턴 3: 연도 대학명 형식 (예: 2023 강원대학교 학과소개.pdf)
  else if (filename.match(/^\d{4}\s+/)) {
    const yearMatch = filename.match(/^\d{4}\s+(.+?)\s+(?:전공|학과|진로)/);
    if (yearMatch) {
      universityName = yearMatch[1];
    }
  }
  // 패턴 4: 대학명 전공안내서 형식 (공백으로 구분)
  else {
    const spaceMatch = filename.match(/^(.+?(?:대학교?|대))\s+(?:전공|학과|진로)/);
    if (spaceMatch) {
      universityName = spaceMatch[1];
    }
  }

  if (!universityName) {
    console.log(`⚠️  스킵: ${filename} (대학명 추출 실패)`);
    return null;
  }

  // artUniversityDict에서 학과 목록 가져오기
  const targetInfo = getTargetDepartments(universityName);
  if (!targetInfo) {
    console.log(`⚠️  스킵: ${filename} (artUniversityDict에 없음: ${universityName})`);
    return null;
  }

  // 매핑된 대학명 사용 (예: 서울과기대 → 서울과학기술대학교)
  const mappedUnivName = targetInfo.key;
  const targetDepts = targetInfo.departments;

  const outputFilename = `${mappedUnivName}_전공가이드.json`;
  const outputPath = path.join(OUTPUT_DIR, outputFilename);

  // 이미 추출된 파일 스킵 (--force 옵션 없으면)
  if (!options.force && fs.existsSync(outputPath)) {
    console.log(`⏭️  스킵: ${mappedUnivName} (이미 추출됨)`);
    return null;
  }

  console.log(`\n📄 처리 중: ${mappedUnivName} (${targetDepts.length}개 학과 대상)`);

  // 파일 크기 확인
  const stats = fs.statSync(filePath);
  const fileSizeMB = (stats.size / (1024 * 1024)).toFixed(1);
  console.log(`   파일 크기: ${fileSizeMB}MB`);

  if (stats.size > MAX_FILE_SIZE_BYTES) {
    console.log(`   ⚠️  파일이 너무 큼 (${fileSizeMB}MB > ${MAX_FILE_SIZE_MB}MB), 페이지 분할 처리`);
  }

  try {
    const pageCount = await getPdfPageCount(filePath);
    console.log(`   페이지 수: ${pageCount}`);

    // 청킹 설정: 상단 상수 사용 (PAGES_PER_CHUNK = 25)
    const totalChunks = Math.ceil(pageCount / PAGES_PER_CHUNK);

    // 결과 누적
    let allDepartments = [];
    let totalTokens = { input: 0, output: 0 };
    const startTime = Date.now();

    console.log(`   🔄 청크 수: ${totalChunks}개 (${PAGES_PER_CHUNK}페이지씩)`);

    for (let chunkNum = 1; chunkNum <= totalChunks; chunkNum++) {
      const startPage = (chunkNum - 1) * PAGES_PER_CHUNK;
      const endPage = Math.min(chunkNum * PAGES_PER_CHUNK, pageCount);

      console.log(`   📖 청크 ${chunkNum}/${totalChunks} (페이지 ${startPage + 1}-${endPage})...`);

      // 청크 추출
      let pdfBase64;
      if (totalChunks === 1) {
        pdfBase64 = await readPdfAsBase64(filePath);
      } else {
        pdfBase64 = await extractPdfPages(filePath, startPage, endPage);
      }

      // 이미 추출된 학과명 목록
      const extractedDepts = allDepartments.map(d => d.departmentName);

      // Claude로 추출 (targetDepts 전달하여 해당 학과만 추출)
      const chunkInfo = totalChunks > 1 ? { chunkNum, totalChunks, extractedDepts } : null;
      const result = await extractWithClaude(pdfBase64, mappedUnivName, options.dept, chunkInfo, targetDepts);

      // 토큰 누적
      totalTokens.input += result.usage.input_tokens;
      totalTokens.output += result.usage.output_tokens;

      // JSON 파싱
      const parsed = parseJsonResponse(result.content);
      if (parsed && parsed.departments && parsed.departments.length > 0) {
        // 중복 제거하며 학과 추가
        for (const dept of parsed.departments) {
          const exists = allDepartments.some(d => d.departmentName === dept.departmentName);
          if (!exists) {
            allDepartments.push(dept);
            console.log(`      ✓ ${dept.departmentName}`);
          }
        }
      }

      // 청크 간 딜레이 (레이트 리밋 방지)
      if (chunkNum < totalChunks) {
        console.log(`      ⏳ 3초 대기...`);
        await new Promise(r => setTimeout(r, 3000));
      }
    }

    const elapsed = ((Date.now() - startTime) / 1000).toFixed(1);

    console.log(`   ⏱️  총 소요시간: ${elapsed}초`);
    console.log(`   📊 총 토큰: 입력 ${totalTokens.input.toLocaleString()}, 출력 ${totalTokens.output.toLocaleString()}`);

    if (allDepartments.length === 0) {
      console.log(`   ⚠️  추출된 학과 없음`);
      return null;
    }

    // 최종 결과 조합
    const finalResult = {
      universityName: mappedUnivName,
      departments: allDepartments,
      _meta: {
        extractedAt: new Date().toISOString(),
        sourceFile: filename,
        fileSizeMB,
        pageCount,
        chunksProcessed: totalChunks,
        tokensUsed: {
          input: totalTokens.input,
          output: totalTokens.output,
          total: totalTokens.input + totalTokens.output
        }
      }
    };

    // 결과 저장
    fs.writeFileSync(outputPath, JSON.stringify(finalResult, null, 2), 'utf8');
    console.log(`   ✅ 저장 완료: ${outputFilename}`);
    console.log(`   → 학과 수: ${allDepartments.length}개`);

    return finalResult;

  } catch (error) {
    console.error(`   ❌ 오류: ${error.message}`);
    return null;
  }
}

/**
 * 메인 실행
 */
async function main() {
  const args = process.argv.slice(2);
  const options = {
    file: null,
    dept: null,
    force: args.includes('--force')
  };

  // --file 옵션
  const fileIdx = args.indexOf('--file');
  if (fileIdx !== -1 && args[fileIdx + 1]) {
    options.file = args[fileIdx + 1];
  }

  // --dept 옵션
  const deptIdx = args.indexOf('--dept');
  if (deptIdx !== -1 && args[deptIdx + 1]) {
    options.dept = args[deptIdx + 1];
  }

  // 초기화
  initialize();

  // 출력 폴더 생성
  if (!fs.existsSync(OUTPUT_DIR)) {
    fs.mkdirSync(OUTPUT_DIR, { recursive: true });
  }

  // 가이드북 폴더 확인
  if (!fs.existsSync(GUIDEBOOKS_DIR)) {
    console.log(`\n⚠️  가이드북 폴더가 없습니다: ${GUIDEBOOKS_DIR}`);
    console.log('   docs/major-guidebooks 폴더를 만들고 PDF를 넣어주세요.');
    console.log('   파일명 형식: {대학명}_전공가이드북.pdf');
    return;
  }

  // PDF 파일 목록
  let files = fs.readdirSync(GUIDEBOOKS_DIR)
    .filter(f => f.endsWith('.pdf'))
    .map(f => f.normalize('NFC'))  // macOS NFD 정규화
    .sort((a, b) => a.localeCompare(b, 'ko'));

  // --file 옵션으로 필터링
  if (options.file) {
    files = files.filter(f => f.includes(options.file));
    if (files.length === 0) {
      console.log(`\n⚠️  "${options.file}"를 포함하는 파일을 찾을 수 없습니다.`);
      return;
    }
  }

  console.log(`\n📚 전공가이드북 추출 시작`);
  console.log(`   대상 파일: ${files.length}개`);
  if (options.dept) console.log(`   특정 학과: ${options.dept}`);
  if (options.force) console.log(`   강제 덮어쓰기: ON`);

  // 처리
  let successCount = 0;
  let skipCount = 0;
  let errorCount = 0;

  for (const file of files) {
    const result = await processFile(file, options);
    if (result) {
      successCount++;
    } else if (result === null) {
      // 스킵 또는 에러
      skipCount++;
    }

    // API 레이트 리밋 방지
    if (result) {
      await new Promise(r => setTimeout(r, 2000));
    }
  }

  console.log(`\n📊 완료 요약`);
  console.log(`   성공: ${successCount}개`);
  console.log(`   스킵: ${skipCount}개`);
  console.log(`   출력 폴더: ${OUTPUT_DIR}`);
}

main().catch(console.error);
