/**
 * 대학 프로필(인재상/평가요소) 추출 서비스
 * Claude API를 사용하여 PDF/이미지에서 대학 인재상 및 평가요소 추출
 */
const Anthropic = require('@anthropic-ai/sdk');
const logger = require('../utils/logger');

let anthropic = null;

const MODEL_ID = 'claude-haiku-4-5-20251001';  // Vision용 Haiku 4.5

// 토큰 제한 상수
const MAX_TOKENS = 200000;
const MAX_FILE_SIZE_MB = 12;
const MAX_FILE_SIZE_BYTES = MAX_FILE_SIZE_MB * 1024 * 1024;

/**
 * Anthropic 클라이언트 초기화
 */
function initialize() {
  if (!process.env.ANTHROPIC_API_KEY) {
    throw new Error('ANTHROPIC_API_KEY 환경변수가 설정되지 않았습니다.');
  }
  anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });
  logger.info(`UniversityProfile 추출 서비스 초기화 완료 (모델: ${MODEL_ID})`);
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
 * PDF/이미지에서 대학 인재상 및 평가요소 추출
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
    logger.info(`UniversityProfile 추출 시작: ${universityName}`);

    const response = await anthropic.messages.create({
      model: MODEL_ID,
      max_tokens: 4096,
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

    logger.info(`UniversityProfile 추출 완료: ${universityName} (토큰: ${tokensUsed.total})`);

    return {
      success: true,
      data: {
        universityName,
        idealCandidate: parsed.idealCandidate || null,
        evaluationCriteria: parsed.evaluationCriteria || null,
      },
      tokensUsed,
      extractionMethod: 'claude-vision'
    };
  } catch (error) {
    logger.error(`UniversityProfile 추출 오류 (${universityName}):`, error.message);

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
  return `이 문서는 ${universityName}의 입학 안내 자료입니다.

다음 정보를 추출해주세요:

1. **대학 인재상**: 대학이 추구하는 인재의 특성, 교육이념, 핵심가치, 인재 양성 목표 등
2. **학생부종합전형 평가요소**: 학업역량, 전공적합성, 인성, 발전가능성 등 평가 기준과 세부 항목

※ 중요:
- 원문에 있는 내용을 최대한 그대로 추출해주세요
- 찾을 수 없는 항목은 null로 표시
- 다른 설명 없이 JSON만 출력

JSON 형식으로만 반환:
{
  "idealCandidate": "대학 인재상 내용 (문서에서 추출한 원문 그대로)",
  "evaluationCriteria": "평가요소 내용 (문서에서 추출한 원문 그대로)"
}

예시:
{
  "idealCandidate": "창의적 전문인, 실천적 봉사인, 개방적 문화인을 양성하고자 함. 자기주도적 학습능력과 창의성이 뛰어나 발전가능성이 있는 자.",
  "evaluationCriteria": "학업역량: 학업성취도, 학업태도와 학업의지, 탐구력. 전공적합성: 전공관련 교과목 이수 및 성취도, 전공에 대한 관심과 이해. 인성: 협업능력, 나눔과 배려, 소통능력, 성실성. 발전가능성: 자기주도성, 경험의 다양성, 리더십, 창의적 문제해결력."
}`;
}

module.exports = {
  initialize,
  extractFromFile,
  buildPrompt,
};
