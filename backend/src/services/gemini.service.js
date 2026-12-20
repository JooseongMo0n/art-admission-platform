const { GoogleGenerativeAI, SchemaType } = require("@google/generative-ai");
const prisma = require("../utils/prisma");
const fs = require("fs");
const path = require("path");

// Gemini 3 Flash 모델 설정 (2025.12.17 출시, 최신 모델)
const MODEL_ID = "gemini-3-flash-preview";
const ANALYSIS_MODEL_ID = "gemini-3-pro-preview"; // 분석용 Pro 모델

// 토큰당 비용 (USD)
const TOKEN_COST = {
  input: 0.0000005, // $0.50 per 1M tokens
  output: 0.000003, // $3.00 per 1M tokens
};

let genAI = null;
let model = null;
let visionModel = null;

/**
 * Gemini 클라이언트 초기화
 */
function initialize() {
  if (!process.env.GEMINI_API_KEY) {
    throw new Error("GEMINI_API_KEY 환경변수가 설정되지 않았습니다.");
  }

  genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
  model = genAI.getGenerativeModel({ model: MODEL_ID });
  visionModel = genAI.getGenerativeModel({ model: MODEL_ID });

  console.log(`Gemini 서비스 초기화 완료 (모델: ${MODEL_ID})`);
}

/**
 * 파일에서 MIME 타입 추론
 */
function getMimeType(filePath) {
  const ext = path.extname(filePath).toLowerCase();
  const mimeTypes = {
    '.pdf': 'application/pdf',
    '.jpg': 'image/jpeg',
    '.jpeg': 'image/jpeg',
    '.png': 'image/png',
    '.gif': 'image/gif',
    '.webp': 'image/webp',
  };
  return mimeTypes[ext] || 'application/octet-stream';
}

/**
 * Gemini Vision으로 입시결과 추출
 * @param {Buffer|string} fileInput - 파일 버퍼 또는 파일 경로
 * @param {string} mimeType - MIME 타입 (선택, 버퍼 사용 시 필수)
 * @param {string} universityName - 대학명 힌트 (선택)
 * @returns {Promise<Object>} 추출된 입시결과 데이터
 */
async function extractAdmissionWithVision(fileInput, mimeType = null, universityName = null) {
  if (!visionModel) {
    initialize();
  }

  let fileBuffer;
  let fileMimeType = mimeType;

  if (Buffer.isBuffer(fileInput)) {
    fileBuffer = fileInput;
    if (!fileMimeType) {
      throw new Error('버퍼 입력 시 mimeType이 필수입니다.');
    }
  } else if (typeof fileInput === 'string') {
    fileBuffer = fs.readFileSync(fileInput);
    fileMimeType = fileMimeType || getMimeType(fileInput);
  } else {
    throw new Error('파일 입력은 Buffer 또는 파일 경로여야 합니다.');
  }

  const base64Data = fileBuffer.toString('base64');

  const prompt = `이 문서는 한국 대학교 입시결과 자료입니다. 문서에서 입시결과 데이터를 추출해서 JSON으로 반환해주세요.

반드시 아래 JSON 형식으로만 응답하세요. 다른 설명 없이 JSON만 출력하세요.

{
  "universityName": "대학명",
  "admissionCategory": "수시" 또는 "정시",
  "year": 연도(숫자),
  "results": [
    {
      "department": "학과명",
      "admissionType": "전형명 (학생부종합, 실기우수자, 일반전형 등)",
      "quota": 모집인원(숫자),
      "applicants": 지원인원(숫자),
      "competitionRatio": 경쟁률(숫자),
      "region": "지역 (서울, 경기 등, 없으면 null)",
      "admissionRound": "군 (가군/나군/다군, 정시만)",
      "practicalSubject": "실기과목 (있는 경우)",
      "selectionRatio": "반영비율 (예: 실기60%+학생부40%)",
      "minScore": 최저점수(숫자),
      "avgScore": 평균점수(숫자),
      "maxScore": 최고점수(숫자),
      "percentile": 백분위(정시),
      "remarks": "비고"
    }
  ]
}

주의사항:
- 숫자 필드는 숫자로, 없는 값은 null로 표시
- 경쟁률은 "3.5:1" 같은 형식이면 3.5로 변환
- 모든 학과/전형 조합을 빠짐없이 추출
- 표의 모든 행을 추출
${universityName ? `- 대학명 힌트: ${universityName}` : ''}`;

  try {
    const result = await visionModel.generateContent([
      {
        inlineData: {
          mimeType: fileMimeType,
          data: base64Data,
        },
      },
      { text: prompt },
    ]);

    const response = await result.response;
    const text = response.text();

    // 토큰 사용량
    const usageMetadata = response.usageMetadata || {};
    const tokensUsed = {
      input: usageMetadata.promptTokenCount || 0,
      output: usageMetadata.candidatesTokenCount || 0,
      total: usageMetadata.totalTokenCount || 0,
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
      extractionMethod: 'gemini-vision',
    };
  } catch (error) {
    console.error('Gemini Vision 추출 오류:', error.message);
    return {
      success: false,
      error: `Gemini Vision 추출 실패: ${error.message}`,
    };
  }
}

/**
 * 리포트 데이터 기반 시스템 프롬프트 생성
 * @param {Object} report - AI 리포트 데이터
 * @returns {string} 시스템 프롬프트
 */
function buildSystemPrompt(report) {
  // 리포트에서 분석 데이터 추출
  const analysisData = report.analysisData || {};
  const quantitative = analysisData.quantitativeAnalysis || {};
  const qualitative = analysisData.qualitativeAnalysis || {};
  const recommendation = analysisData.recommendation || {};

  return `당신은 미술대학 입시 전문 AI 상담사입니다.

[역할]
- 미술대학 입시에 대한 전문적인 조언을 제공합니다.
- 친절하고 격려하는 어조로 답변합니다.
- 학생의 강점을 칭찬하고, 약점에 대해서는 구체적인 개선 방안을 제시합니다.

[학생 정보]
- 목표 대학: ${report.universityName || "미정"}
- 목표 학과: ${report.department || "미정"}
- 전형 유형: ${report.admissionType || "미정"}
- 전형 카테고리: ${report.admissionCategory || "미정"}

[리포트 분석 결과]
1. 정량 분석:
${formatAnalysisSection(quantitative)}

2. 정성 분석:
${formatAnalysisSection(qualitative)}

3. 종합 추천:
${formatAnalysisSection(recommendation)}

[응답 가이드라인]
- 위의 리포트 분석 결과를 바탕으로 맞춤형 답변을 제공하세요.
- 학생의 강점을 인정하고 격려하세요.
- 개선이 필요한 부분에 대해서는 구체적인 조언을 제공하세요.
- 불확실한 정보에 대해서는 전문 상담사와의 상담을 권유하세요.
- 답변은 한국어로 작성하세요.
- 답변은 간결하면서도 유익하게 작성하세요 (200-500자 권장).`;
}

/**
 * 분석 섹션 포맷팅 헬퍼 함수
 */
function formatAnalysisSection(section) {
  if (!section || typeof section !== "object") {
    return "  - 데이터 없음";
  }

  const lines = [];
  for (const [key, value] of Object.entries(section)) {
    if (typeof value === "object") {
      lines.push(`  - ${key}: ${JSON.stringify(value, null, 2)}`);
    } else {
      lines.push(`  - ${key}: ${value}`);
    }
  }

  return lines.length > 0 ? lines.join("\n") : "  - 데이터 없음";
}

/**
 * 대화 히스토리를 Gemini 형식으로 변환
 * @param {Array} chatHistories - 기존 채팅 히스토리
 * @returns {Array} Gemini 형식의 대화 히스토리
 */
function buildChatHistory(chatHistories) {
  if (!chatHistories || chatHistories.length === 0) {
    return [];
  }

  const history = [];

  for (const chat of chatHistories) {
    // 사용자 질문
    history.push({
      role: "user",
      parts: [{ text: chat.question }],
    });

    // AI 답변
    history.push({
      role: "model",
      parts: [{ text: chat.answer }],
    });
  }

  return history;
}

/**
 * AI 응답 생성
 * @param {Object} report - AI 리포트 데이터
 * @param {Array} chatHistories - 기존 채팅 히스토리
 * @param {string} question - 사용자 질문
 * @returns {Promise<{answer: string, tokensUsed: {input: number, output: number}}>}
 */
async function generateChatResponse(report, chatHistories, question) {
  if (!model) {
    initialize();
  }

  const systemPrompt = buildSystemPrompt(report);
  const history = buildChatHistory(chatHistories);

  // 채팅 세션 시작
  const chat = model.startChat({
    history: [
      // 시스템 프롬프트를 첫 번째 메시지로 추가
      {
        role: "user",
        parts: [{ text: systemPrompt }],
      },
      {
        role: "model",
        parts: [
          {
            text: "안녕하세요! 미술대학 입시 전문 AI 상담사입니다. 분석된 리포트를 바탕으로 맞춤형 상담을 도와드리겠습니다. 무엇이든 질문해 주세요!",
          },
        ],
      },
      ...history,
    ],
    generationConfig: {
      maxOutputTokens: 1024,
      temperature: 0.7,
    },
  });

  // 응답 생성
  const result = await chat.sendMessage(question);
  const response = await result.response;
  const answer = response.text();

  // 토큰 사용량 추출 (Gemini API에서 제공하는 경우)
  const usageMetadata = response.usageMetadata || {};
  const tokensUsed = {
    input: usageMetadata.promptTokenCount || 0,
    output: usageMetadata.candidatesTokenCount || 0,
    total: usageMetadata.totalTokenCount || 0,
  };

  return { answer, tokensUsed };
}

/**
 * AI 요청 로그 저장
 * @param {string} userId - 사용자 ID
 * @param {Object} tokensUsed - 토큰 사용량
 */
async function logAiRequest(userId, tokensUsed) {
  try {
    // 비용 계산
    const inputCost = tokensUsed.input * TOKEN_COST.input;
    const outputCost = tokensUsed.output * TOKEN_COST.output;
    const totalCost = inputCost + outputCost;

    await prisma.aiRequestLog.create({
      data: {
        userId: userId,
        requestType: "chatbot",
        modelUsed: MODEL_ID,
        tokensUsed: tokensUsed.total || tokensUsed.input + tokensUsed.output,
        cost: totalCost,
      },
    });

    console.log(
      `AI 요청 로그 저장: tokens=${tokensUsed.total}, cost=$${totalCost.toFixed(6)}`
    );
  } catch (error) {
    // 로깅 실패는 무시 (응답에 영향 주지 않음)
    console.error("AI 요청 로그 저장 실패:", error.message);
  }
}

module.exports = {
  initialize,
  buildSystemPrompt,
  buildChatHistory,
  generateChatResponse,
  logAiRequest,
  extractAdmissionWithVision,
};
