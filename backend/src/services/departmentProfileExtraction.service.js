/**
 * 학과 프로필(전공가이드북) 추출 서비스
 * Claude API를 사용하여 PDF에서 학과별 상세 정보 추출
 */
const Anthropic = require('@anthropic-ai/sdk');
const logger = require('../utils/logger');

let anthropic = null;

const MODEL_ID = 'claude-haiku-4-5-20251001';  // Vision용 Haiku 4.5

// 토큰 제한 상수
const MAX_TOKENS = 200000;
const MAX_FILE_SIZE_MB = 20;  // 전공가이드북은 더 클 수 있음
const MAX_FILE_SIZE_BYTES = MAX_FILE_SIZE_MB * 1024 * 1024;

/**
 * Anthropic 클라이언트 초기화
 */
function initialize() {
  if (!process.env.ANTHROPIC_API_KEY) {
    throw new Error('ANTHROPIC_API_KEY 환경변수가 설정되지 않았습니다.');
  }
  anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });
  logger.info(`DepartmentProfile 추출 서비스 초기화 완료 (모델: ${MODEL_ID})`);
}

/**
 * MIME 타입 유효성 검증
 */
function isValidMimeType(mimeType) {
  const validTypes = [
    'application/pdf',
    'image/jpeg',
    'image/png',
    'image/gif',
    'image/webp',
  ];
  return validTypes.includes(mimeType);
}

/**
 * PDF에서 학과 프로필 추출
 * @param {Buffer} fileBuffer - 파일 버퍼
 * @param {string} mimeType - MIME 타입
 * @param {string} universityName - 대학명
 * @returns {Promise<Object>} 추출 결과
 */
async function extractFromFile(fileBuffer, mimeType, universityName) {
  if (!anthropic) initialize();

  if (!Buffer.isBuffer(fileBuffer)) {
    return { success: false, error: '파일 버퍼가 필요합니다.' };
  }

  if (!mimeType || !isValidMimeType(mimeType)) {
    return { success: false, error: `지원하지 않는 파일 형식입니다: ${mimeType}` };
  }

  if (!universityName) {
    return { success: false, error: '대학명이 필요합니다.' };
  }

  // 파일 크기 체크
  const fileSizeMB = fileBuffer.length / (1024 * 1024);
  if (fileBuffer.length > MAX_FILE_SIZE_BYTES) {
    const estimatedTokens = Math.round(fileSizeMB * 17000);
    logger.warn(`파일 크기 초과: ${fileSizeMB.toFixed(1)}MB (추정 토큰: ${estimatedTokens.toLocaleString()})`);
    return {
      success: false,
      error: `파일이 너무 큽니다 (${fileSizeMB.toFixed(1)}MB). 최대 ${MAX_FILE_SIZE_MB}MB까지 지원됩니다.`,
      fileSizeMB: fileSizeMB.toFixed(1),
      estimatedTokens,
      maxTokens: MAX_TOKENS
    };
  }

  const base64Data = fileBuffer.toString('base64');
  const isPdf = mimeType === 'application/pdf';

  const contentBlock = isPdf
    ? { type: 'document', source: { type: 'base64', media_type: mimeType, data: base64Data } }
    : { type: 'image', source: { type: 'base64', media_type: mimeType, data: base64Data } };

  const prompt = buildPrompt(universityName);

  try {
    logger.info(`DepartmentProfile 추출 시작: ${universityName}`);

    const response = await anthropic.messages.create({
      model: MODEL_ID,
      max_tokens: 8192,  // 학과별 데이터가 많으므로 늘림
      messages: [{ role: 'user', content: [contentBlock, { type: 'text', text: prompt }] }],
    });

    const text = response.content[0]?.text || '';
    const tokensUsed = {
      input: response.usage?.input_tokens || 0,
      output: response.usage?.output_tokens || 0,
      total: (response.usage?.input_tokens || 0) + (response.usage?.output_tokens || 0),
    };

    // JSON 추출
    let jsonText = text.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
    const jsonStart = jsonText.indexOf('{');
    const jsonEnd = jsonText.lastIndexOf('}');
    if (jsonStart !== -1 && jsonEnd !== -1) {
      jsonText = jsonText.substring(jsonStart, jsonEnd + 1);
    }

    const parsed = JSON.parse(jsonText);

    logger.info(`DepartmentProfile 추출 완료: ${universityName} - ${parsed.departments?.length || 0}개 학과 (토큰: ${tokensUsed.total})`);

    return {
      success: true,
      data: {
        universityName,
        departments: parsed.departments || []
      },
      tokensUsed,
      extractionMethod: 'claude-vision'
    };
  } catch (error) {
    logger.error(`DepartmentProfile 추출 오류 (${universityName}):`, error.message);

    // JSON 파싱 실패 시 raw 텍스트 반환
    if (error instanceof SyntaxError) {
      return {
        success: false,
        error: 'AI 응답을 JSON으로 파싱할 수 없습니다. 문서 형식을 확인해주세요.',
        rawResponse: error.message
      };
    }

    return { success: false, error: `추출 실패: ${error.message}` };
  }
}

/**
 * 프롬프트 생성
 */
function buildPrompt(universityName) {
  return `이 문서는 ${universityName}의 전공가이드북 또는 학과 안내 자료입니다.

문서에서 각 학과별로 다음 정보를 추출해주세요:

1. **학과명** (departmentName): 정확한 학과/전공 명칭
2. **단과대학** (collegeName): 소속 단과대학명 (있는 경우)
3. **학과 소개** (departmentIntro): 학과 개요, 교육 목표
4. **인재상** (idealCandidates): 학과가 원하는 학생 유형 (배열)
5. **교육과정** (curriculum):
   - basic: 기초/기반 교과목
   - advanced: 심화/전공 교과목
   - relatedModules: 연계 교과목
6. **학생부 연결 팁** (studyConnectionTips):
   - setak: 세특에서 강조할 점
   - clubActivity: 동아리 활동 연결 방법
   - autonomous: 자율활동 연결 방법
   - projectCollaboration: 프로젝트/협업 경험
7. **진로 방향** (careerPaths): 졸업 후 진로 (배열, 각각 title과 description)
8. **평가 포인트** (evaluationPoints):
   - mainFocus: 핵심 평가 요소
   - professorView: 교수진 평가 관점
   - admittedPattern: 합격생 공통 패턴
   - growthPotential: 발전가능성 평가 기준
9. **추천 탐구 키워드** (recommendedKeywords): 세특/탐구 활동에 활용할 키워드 (배열)
10. **가점 요소** (bonusFactors): 합격에 유리한 요소들 (배열)

※ 중요 지침:
- 원문에 있는 내용을 최대한 그대로 추출
- 찾을 수 없는 항목은 null 또는 빈 배열
- 모든 학과를 departments 배열에 포함
- 다른 설명 없이 JSON만 출력

JSON 형식:
{
  "departments": [
    {
      "departmentName": "시각디자인학과",
      "collegeName": "미술대학",
      "departmentIntro": "시각 커뮤니케이션 전반을 다루는 전공...",
      "idealCandidates": [
        { "title": "시각적 사고력", "description": "시각적 표현에 관심과 능력이 있는 학생" },
        { "title": "문제 해결력", "description": "디자인을 통해 문제를 해결하고자 하는 학생" }
      ],
      "curriculum": {
        "basic": "드로잉, 색채학, 타이포그래피",
        "advanced": "그래픽 디자인, UX/UI, 브랜딩",
        "relatedModules": "디지털 미디어, 사용자 심리학"
      },
      "studyConnectionTips": {
        "setak": "디자인 리서치, 사용자 경험 분석 활동 기록",
        "clubActivity": "디자인 동아리, 홍보물 제작 경험",
        "autonomous": "사회 문제 해결형 디자인 프로젝트",
        "projectCollaboration": "팀 프로젝트, 전시 기획 경험"
      },
      "careerPaths": [
        { "title": "브랜드 디자이너", "description": "기업/제품 브랜딩 및 아이덴티티 디자인" },
        { "title": "UI/UX 디자이너", "description": "앱/웹 인터페이스 및 사용자 경험 설계" }
      ],
      "evaluationPoints": {
        "mainFocus": "전공 탐구의 연속성과 깊이",
        "professorView": "문제 정의와 해결 과정 중시",
        "admittedPattern": "세특에서 디자인 탐구 기록이 명확한 학생",
        "growthPotential": "반복 탐구와 개선 흔적"
      },
      "recommendedKeywords": ["브랜딩", "UX/UI", "색채 심리", "사용자 경험", "공공디자인"],
      "bonusFactors": ["미술 관련 교과 이수", "탐구 산출물", "전시/공모전 경험"]
    }
  ]
}`;
}

module.exports = {
  initialize,
  extractFromFile,
  buildPrompt,
};
