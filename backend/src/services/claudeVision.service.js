/**
 * Claude Vision 입시결과 추출 서비스
 * PDF/이미지에서 특정 전형/학과의 경쟁률, 합격선 추출
 */
const Anthropic = require('@anthropic-ai/sdk');
const fs = require('fs');
const path = require('path');
const { parse } = require('csv-parse/sync');
const { stringify } = require('csv-stringify/sync');
const logger = require('../utils/logger');

let anthropic = null;

const MODEL_ID = 'claude-haiku-4-5-20251001';  // Vision용 Haiku 4.5

// 토큰 제한 상수
const MAX_TOKENS = 200000;
// PDF는 대략 1MB당 약 15,000~20,000 토큰 (이미지 기반)
// 보수적으로 12MB 제한 (약 180,000 토큰 추정)
const MAX_FILE_SIZE_MB = 12;
const MAX_FILE_SIZE_BYTES = MAX_FILE_SIZE_MB * 1024 * 1024;

// CSV 파일 경로 (프로젝트 루트의 ai/resources)
const CSV_DIR = path.join(__dirname, '../../../ai/resources');
const CSV_FILES = {
  '수시_실기': path.join(CSV_DIR, '수시_실기.csv'),
  '수시_학생부': path.join(CSV_DIR, '수시_학생부.csv'),
  '정시_가군': path.join(CSV_DIR, '정시_가군.csv'),
  '정시_나군': path.join(CSV_DIR, '정시_나군.csv'),
  '정시_다군': path.join(CSV_DIR, '정시_다군.csv'),
};

/**
 * Anthropic 클라이언트 초기화
 */
function initialize() {
  if (!process.env.ANTHROPIC_API_KEY) {
    throw new Error('ANTHROPIC_API_KEY 환경변수가 설정되지 않았습니다.');
  }
  anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });
  logger.info(`Claude Vision 서비스 초기화 완료 (모델: ${MODEL_ID})`);
}

/**
 * MIME 타입 추론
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
 * CSV에서 대학별 전형/학과 목록 조회
 * @param {string} universityName - 대학명
 * @param {string} csvType - CSV 타입 (수시_실기, 수시_학생부, 정시_가군 등)
 * @returns {Array} 전형/학과 목록
 */
function getUniversityTargets(universityName, csvType) {
  const csvPath = CSV_FILES[csvType];
  if (!csvPath || !fs.existsSync(csvPath)) {
    throw new Error(`CSV 파일을 찾을 수 없습니다: ${csvType}`);
  }

  const content = fs.readFileSync(csvPath, 'utf-8');
  const records = parse(content, {
    columns: true,
    skip_empty_lines: true,
    bom: true,
    relax_quotes: true,
    relax_column_count: true
  });

  // 대학명으로 필터링
  const filtered = records.filter(r => r['대학'] === universityName);

  // 수시 vs 정시 컬럼명 차이 처리
  const isJungsi = csvType.startsWith('정시');

  return filtered.map(r => ({
    전형명: isJungsi ? r['학교별 전형명'] : r['전형명'],
    학과: isJungsi ? r['학과'] : r['모집단위'],
    전형유형: r['전형유형'] || null,
  }));
}

/**
 * Claude Vision으로 특정 전형/학과 데이터 추출
 * @param {Buffer|string} fileInput - 파일 버퍼 또는 경로
 * @param {string} mimeType - MIME 타입
 * @param {string} universityName - 대학명
 * @param {Array} targets - 추출 대상 [{전형명, 학과}]
 * @param {string} csvType - CSV 타입 (수시_실기, 수시_학생부, 정시_가군 등)
 * @returns {Promise<Object>} 추출 결과
 */
async function extractTargetedData(fileInput, mimeType = null, universityName, targets, csvType = '') {
  if (!anthropic) initialize();

  let fileBuffer;
  let fileMimeType = mimeType;

  if (Buffer.isBuffer(fileInput)) {
    fileBuffer = fileInput;
    if (!fileMimeType) throw new Error('버퍼 입력 시 mimeType 필수');
  } else if (typeof fileInput === 'string') {
    fileBuffer = fs.readFileSync(fileInput);
    fileMimeType = fileMimeType || getMimeType(fileInput);
  } else {
    throw new Error('파일 입력은 Buffer 또는 파일 경로여야 합니다.');
  }

  // 파일 크기 체크 (토큰 제한 초과 방지)
  const fileSizeMB = fileBuffer.length / (1024 * 1024);
  if (fileBuffer.length > MAX_FILE_SIZE_BYTES) {
    const estimatedTokens = Math.round(fileSizeMB * 17000); // 대략적인 토큰 추정
    logger.warn(`파일 크기 초과: ${fileSizeMB.toFixed(1)}MB (추정 토큰: ${estimatedTokens.toLocaleString()})`);
    return {
      success: false,
      error: `파일이 너무 큽니다 (${fileSizeMB.toFixed(1)}MB). 최대 ${MAX_FILE_SIZE_MB}MB까지 지원됩니다. Claude API 토큰 제한(${MAX_TOKENS.toLocaleString()}) 초과 예상.`,
      fileSizeMB: fileSizeMB.toFixed(1),
      estimatedTokens,
      maxTokens: MAX_TOKENS
    };
  }

  const base64Data = fileBuffer.toString('base64');
  const isPdf = fileMimeType === 'application/pdf';

  const contentBlock = isPdf
    ? { type: 'document', source: { type: 'base64', media_type: fileMimeType, data: base64Data } }
    : { type: 'image', source: { type: 'base64', media_type: fileMimeType, data: base64Data } };

  // 추출 대상 목록 생성
  const targetList = targets.map(t => `- ${t.전형명}_${t.학과}`).join('\n');

  // 수시 vs 정시 프롬프트 분기
  const isJungsi = csvType.startsWith('정시');

  const prompt = isJungsi
    ? `이 문서는 ${universityName}의 정시 입시결과 자료입니다.

다음 전형/학과 조합에 대해서만 경쟁률, 합격선(최고/평균/최저), 영어등급을 추출해주세요:
${targetList}

반드시 아래 JSON 형식으로만 응답하세요. 다른 설명 없이 JSON만 출력:

{
  "전형명_학과": {
    "경쟁률": 숫자,
    "합격선": {
      "최고": 숫자,
      "평균": 숫자,
      "최저": 숫자
    },
    "영어등급": 숫자
  }
}

예시:
{
  "실기_일반_현대미술학과": {
    "경쟁률": 5.22,
    "합격선": {
      "최고": 410,
      "평균": 403,
      "최저": 395
    },
    "영어등급": 3
  }
}

주의:
- 경쟁률이 "3.5:1" 형태면 3.5로 변환
- 합격선은 백분위 또는 환산점수 등 문서에 있는 숫자 그대로
- 영어등급은 1~9 사이 숫자
- 찾을 수 없는 항목은 null
- 요청한 전형/학과만 추출 (다른 데이터 무시)`
    : `이 문서는 ${universityName}의 수시 입시결과 자료입니다.

다음 전형/학과 조합에 대해서만 경쟁률과 합격선(최고/평균/최저)을 추출해주세요:
${targetList}

반드시 아래 JSON 형식으로만 응답하세요. 다른 설명 없이 JSON만 출력:

{
  "전형명_학과": {
    "경쟁률": 숫자,
    "합격선": {
      "최고": 숫자,
      "평균": 숫자,
      "최저": 숫자
    }
  }
}

예시:
{
  "교과성적우수자_미디어영상학과": {
    "경쟁률": 29.33,
    "합격선": {
      "최고": 1.638,
      "평균": 1.748,
      "최저": 1.818
    }
  }
}

주의:
- 경쟁률이 "3.5:1" 형태면 3.5로 변환
- 합격선은 내신등급 (숫자가 낮을수록 좋음, 예: 1.5등급)
- 찾을 수 없는 항목은 null
- 요청한 전형/학과만 추출 (다른 데이터 무시)`;

  try {
    logger.info(`Claude Vision 추출 시작: ${universityName} (${targets.length}개 대상)`);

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

    logger.info(`Claude Vision 추출 완료 (토큰: ${tokensUsed.total})`);

    return { success: true, data: parsed, tokensUsed, extractionMethod: 'claude-vision' };
  } catch (error) {
    logger.error('Claude Vision 추출 오류:', error.message);
    return { success: false, error: `Claude Vision 추출 실패: ${error.message}` };
  }
}

/**
 * 추출된 데이터를 CSV에 업데이트
 * @param {string} csvType - CSV 타입
 * @param {string} universityName - 대학명
 * @param {Object} extractedData - 추출된 데이터
 * @returns {Object} 업데이트 결과
 */
function updateCsvWithExtractedData(csvType, universityName, extractedData) {
  const csvPath = CSV_FILES[csvType];
  if (!csvPath || !fs.existsSync(csvPath)) {
    throw new Error(`CSV 파일을 찾을 수 없습니다: ${csvType}`);
  }

  const content = fs.readFileSync(csvPath, 'utf-8');
  const records = parse(content, {
    columns: true,
    skip_empty_lines: true,
    bom: true,
    relax_quotes: true,
    relax_column_count: true
  });

  const isJungsi = csvType.startsWith('정시');
  let updatedCount = 0;

  // 각 레코드 업데이트
  for (const record of records) {
    if (record['대학'] !== universityName) continue;

    const 전형명 = isJungsi ? record['학교별 전형명'] : record['전형명'];
    const 학과 = isJungsi ? record['학과'] : record['모집단위'];
    const key = `${전형명}_${학과}`;

    if (extractedData[key]) {
      const data = extractedData[key];
      record['경쟁률'] = data.경쟁률 ?? '';
      record['합격선_최고'] = data.합격선?.최고 ?? '';
      record['합격선_평균'] = data.합격선?.평균 ?? '';
      record['합격선_최저'] = data.합격선?.최저 ?? '';
      // 정시인 경우 영어등급 추가
      if (isJungsi) {
        record['영어등급'] = data.영어등급 ?? '';
      }
      updatedCount++;
    }
  }

  // CSV 저장
  const columns = Object.keys(records[0]);
  // 새 컬럼 추가 (없으면)
  if (!columns.includes('경쟁률')) columns.push('경쟁률');
  if (!columns.includes('합격선_최고')) columns.push('합격선_최고');
  if (!columns.includes('합격선_평균')) columns.push('합격선_평균');
  if (!columns.includes('합격선_최저')) columns.push('합격선_최저');
  // 정시인 경우 영어등급 컬럼 추가
  if (isJungsi && !columns.includes('영어등급')) columns.push('영어등급');

  const output = stringify(records, { header: true, columns });
  fs.writeFileSync(csvPath, output, 'utf-8');

  return { success: true, updatedCount, csvPath };
}

/**
 * 전체 프로세스: PDF에서 추출 → CSV 업데이트
 */
async function extractAndUpdateCsv(fileInput, mimeType, universityName, csvType) {
  // 1. 대상 목록 조회
  const targets = getUniversityTargets(universityName, csvType);
  if (targets.length === 0) {
    return { success: false, error: `${universityName}의 데이터가 ${csvType}에 없습니다.` };
  }

  // 2. Claude Vision 추출 (csvType 전달하여 수시/정시 구분)
  const extractResult = await extractTargetedData(fileInput, mimeType, universityName, targets, csvType);
  if (!extractResult.success) {
    return extractResult;
  }

  // 3. CSV 업데이트
  const updateResult = updateCsvWithExtractedData(csvType, universityName, extractResult.data);

  return {
    success: true,
    extracted: extractResult.data,
    tokensUsed: extractResult.tokensUsed,
    updated: updateResult,
  };
}

module.exports = {
  initialize,
  getUniversityTargets,
  extractTargetedData,
  updateCsvWithExtractedData,
  extractAndUpdateCsv,
  CSV_FILES,
};
