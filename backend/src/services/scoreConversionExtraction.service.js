/**
 * 대학별 환산식 추출 서비스
 * Claude API를 사용하여 PDF/이미지에서 미대 환산 공식 추출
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
  logger.info(`ScoreConversion 추출 서비스 초기화 완료 (모델: ${MODEL_ID})`);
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
 * 환산식 추출용 프롬프트 생성
 */
function buildPrompt(universityName) {
  return `이 문서는 ${universityName}의 정시 모집요강입니다.
다음 환산 관련 정보를 추출해주세요.

## 추출 항목

1. **수능 반영 비율** (전체 점수 중 수능이 차지하는 비율 %)
2. **실기 반영 비율** (전체 점수 중 실기가 차지하는 비율 %)
3. **영역별 가중치** (국어, 수학, 영어, 탐구 각각의 비율 %)
4. **영역별 최고점** (국어, 수학, 탐구 각 영역의 최고점, 해당시)
5. **영어 등급별 환산점수** (1~9등급 각각의 점수)
6. **한국사 등급별 감점/가산점** (1~9등급)
7. **탐구 변환표준점수표** (해당시, 과목별 원점수→변환점수 매핑)
8. **환산유형**:
   - STANDARD_RAW: 표준점수 그대로 사용
   - CONVERTED_STANDARD: 대학 자체 변환표준점수 사용
   - STANDARD_MAX: 최고점 대비 비율 환산
9. **환산 공식 원문** (문서에 나온 그대로)

## 응답 형식 (JSON만 반환)

{
  "conversionType": "STANDARD_RAW | CONVERTED_STANDARD | STANDARD_MAX",
  "suneungRatio": 40,
  "practicalRatio": 60,
  "koreanWeight": 25.0,
  "mathWeight": 25.0,
  "englishWeight": 25.0,
  "inquiryWeight": 25.0,
  "koreanMaxScore": null,
  "mathMaxScore": null,
  "inquiryMaxScore": null,
  "englishBonusTable": {"1": 100, "2": 98, "3": 95, "4": 90, "5": 85, "6": 80, "7": 70, "8": 60, "9": 50},
  "historyPenaltyTable": {"1": 0, "2": 0, "3": 0, "4": -0.5, "5": -1, "6": -1.5, "7": -2, "8": -2.5, "9": -3},
  "inquiryConversionTable": null,
  "conversionFormula": "환산 공식 원문 그대로..."
}

※ 문서에서 찾을 수 없는 항목은 null로 표시
※ JSON 형식으로만 반환 (추가 설명 없이)
※ 가중치는 소수점 포함 가능 (예: 33.3)`;
}

/**
 * PDF/이미지에서 환산식 추출
 * @param {Buffer} fileBuffer - 파일 버퍼
 * @param {string} mimeType - MIME 타입
 * @param {string} universityName - 대학명
 * @returns {Promise<Object>} 추출 결과
 */
async function extractFromFile(fileBuffer, mimeType, universityName) {
  if (!anthropic) initialize();

  // 1. 파일 크기 검증
  if (fileBuffer.length > MAX_FILE_SIZE_BYTES) {
    return {
      success: false,
      error: `파일 크기가 ${MAX_FILE_SIZE_MB}MB를 초과합니다.`,
    };
  }

  // 2. MIME 타입 검증
  if (!isValidMimeType(mimeType)) {
    return {
      success: false,
      error: '지원하지 않는 파일 형식입니다. (PDF, JPEG, PNG, GIF, WEBP만 가능)',
    };
  }

  try {
    // 3. Base64 인코딩
    const base64Data = fileBuffer.toString('base64');
    const prompt = buildPrompt(universityName);

    // 4. 콘텐츠 블록 구성
    let contentBlock;
    if (mimeType === 'application/pdf') {
      contentBlock = {
        type: 'document',
        source: {
          type: 'base64',
          media_type: mimeType,
          data: base64Data,
        },
      };
    } else {
      contentBlock = {
        type: 'image',
        source: {
          type: 'base64',
          media_type: mimeType,
          data: base64Data,
        },
      };
    }

    // 5. Claude API 호출
    logger.info(`ScoreConversion 추출 시작: ${universityName}`);
    const startTime = Date.now();

    const response = await anthropic.messages.create({
      model: MODEL_ID,
      max_tokens: 4096,
      messages: [{ role: 'user', content: [contentBlock, { type: 'text', text: prompt }] }],
    });

    const elapsed = Date.now() - startTime;
    logger.info(`ScoreConversion 추출 완료: ${universityName} (${elapsed}ms)`);

    // 6. 응답 파싱
    const responseText = response.content[0]?.text || '';

    // JSON 추출 (마크다운 코드 블록 처리)
    let jsonStr = responseText;
    const jsonMatch = responseText.match(/```(?:json)?\s*([\s\S]*?)```/);
    if (jsonMatch) {
      jsonStr = jsonMatch[1].trim();
    }

    let extractedData;
    try {
      extractedData = JSON.parse(jsonStr);
    } catch (parseError) {
      logger.error('JSON 파싱 실패:', { responseText, error: parseError.message });
      return {
        success: false,
        error: 'AI 응답을 파싱할 수 없습니다.',
        rawResponse: responseText,
      };
    }

    // 7. 토큰 사용량 계산
    const tokensUsed = {
      input: response.usage?.input_tokens || 0,
      output: response.usage?.output_tokens || 0,
      total: (response.usage?.input_tokens || 0) + (response.usage?.output_tokens || 0),
    };

    return {
      success: true,
      data: {
        universityName,
        conversionType: extractedData.conversionType || null,
        suneungRatio: extractedData.suneungRatio ?? null,
        practicalRatio: extractedData.practicalRatio ?? null,
        koreanWeight: extractedData.koreanWeight ?? null,
        mathWeight: extractedData.mathWeight ?? null,
        englishWeight: extractedData.englishWeight ?? null,
        inquiryWeight: extractedData.inquiryWeight ?? null,
        koreanMaxScore: extractedData.koreanMaxScore ?? null,
        mathMaxScore: extractedData.mathMaxScore ?? null,
        inquiryMaxScore: extractedData.inquiryMaxScore ?? null,
        englishBonusTable: extractedData.englishBonusTable || null,
        historyPenaltyTable: extractedData.historyPenaltyTable || null,
        inquiryConversionTable: extractedData.inquiryConversionTable || null,
        conversionFormula: extractedData.conversionFormula || null,
      },
      tokensUsed,
    };
  } catch (error) {
    logger.error('ScoreConversion 추출 오류:', { universityName, error: error.message });
    return {
      success: false,
      error: error.message || '추출 중 오류가 발생했습니다.',
    };
  }
}

module.exports = {
  initialize,
  extractFromFile,
};
