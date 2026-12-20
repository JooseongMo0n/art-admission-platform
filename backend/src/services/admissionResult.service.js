/**
 * 입시결과 PDF 추출 서비스
 * Document AI로 정확한 OCR + Claude CLI로 구조화
 */
const { DocumentProcessorServiceClient } = require('@google-cloud/documentai').v1;
const { execSync } = require('child_process');
const pdfParse = require('pdf-parse');
const fs = require('fs');
const path = require('path');
const os = require('os');
const prisma = require('../utils/prisma');
const { normalizeUniversityName } = require('../utils/universityNameMapping');
const logger = require('../utils/logger');

let documentAIClient = null;

/**
 * Document AI 클라이언트 초기화
 */
function initializeDocumentAI() {
  if (!process.env.GOOGLE_CLOUD_PROJECT_ID) {
    logger.warn('GOOGLE_CLOUD_PROJECT_ID 미설정 - Document AI 비활성화');
    return false;
  }

  try {
    documentAIClient = new DocumentProcessorServiceClient();
    return true;
  } catch (err) {
    logger.warn('Document AI 초기화 실패:', err.message);
    return false;
  }
}

/**
 * Document AI로 PDF에서 텍스트 및 테이블 추출
 * @param {Buffer} pdfBuffer - PDF 버퍼
 * @returns {Promise<Object>} 추출된 텍스트 및 테이블 데이터
 */
async function extractWithDocumentAI(pdfBuffer) {
  const projectId = process.env.GOOGLE_CLOUD_PROJECT_ID;
  const location = process.env.DOCUMENT_AI_LOCATION || 'us';
  const processorId = process.env.DOCUMENT_AI_PROCESSOR_ID;

  if (!projectId || !processorId) {
    throw new Error('Document AI 설정이 필요합니다 (PROJECT_ID, PROCESSOR_ID)');
  }

  const name = `projects/${projectId}/locations/${location}/processors/${processorId}`;

  const request = {
    name,
    rawDocument: {
      content: pdfBuffer.toString('base64'),
      mimeType: 'application/pdf',
    },
  };

  const [result] = await documentAIClient.processDocument(request);
  const { document } = result;

  // 전체 텍스트 추출
  const fullText = document.text || '';

  // 테이블 데이터 추출
  const tables = [];
  if (document.pages) {
    for (const page of document.pages) {
      if (page.tables) {
        for (const table of page.tables) {
          const tableData = {
            headers: [],
            rows: []
          };

          // 헤더 행 추출
          if (table.headerRows) {
            for (const headerRow of table.headerRows) {
              const headerCells = headerRow.cells.map(cell => {
                return extractTextFromLayout(cell.layout, document.text);
              });
              tableData.headers.push(headerCells);
            }
          }

          // 데이터 행 추출
          if (table.bodyRows) {
            for (const bodyRow of table.bodyRows) {
              const rowCells = bodyRow.cells.map(cell => {
                return extractTextFromLayout(cell.layout, document.text);
              });
              tableData.rows.push(rowCells);
            }
          }

          tables.push(tableData);
        }
      }
    }
  }

  return {
    text: fullText,
    tables,
    pageCount: document.pages?.length || 0
  };
}

/**
 * Document AI 레이아웃에서 텍스트 추출
 */
function extractTextFromLayout(layout, fullText) {
  if (!layout || !layout.textAnchor || !layout.textAnchor.textSegments) {
    return '';
  }

  let text = '';
  for (const segment of layout.textAnchor.textSegments) {
    const startIndex = parseInt(segment.startIndex) || 0;
    const endIndex = parseInt(segment.endIndex) || 0;
    text += fullText.substring(startIndex, endIndex);
  }
  return text.trim();
}

/**
 * pdfplumber(Python)로 PDF에서 텍스트/테이블 추출
 * @param {Buffer|string} pdfInput - PDF 버퍼 또는 파일 경로
 * @returns {Promise<Object>} 추출된 텍스트 및 테이블 데이터
 */
async function extractTextWithPdfplumber(pdfInput) {
  let tempFile = null;

  try {
    // 버퍼인 경우 임시 파일로 저장
    if (Buffer.isBuffer(pdfInput)) {
      tempFile = path.join(os.tmpdir(), `pdf_extract_${Date.now()}.pdf`);
      fs.writeFileSync(tempFile, pdfInput);
    }

    const pdfPath = tempFile || pdfInput;
    const scriptPath = path.join(__dirname, '../../ai/pdfExtract/extract_text.py');
    const venvPython = path.join(__dirname, '../../ai/schoolRecordExtract/venv/bin/python');
    const pythonCommand = fs.existsSync(venvPython) ? venvPython : 'python3';

    const result = execSync(`${pythonCommand} "${scriptPath}" "${pdfPath}"`, {
      encoding: 'utf-8',
      maxBuffer: 50 * 1024 * 1024, // 50MB
      timeout: 60000 // 1분
    });

    const parsed = JSON.parse(result);
    if (!parsed.success) {
      throw new Error(parsed.error || 'PDF 추출 실패');
    }

    return parsed.data;
  } finally {
    // 임시 파일 삭제
    if (tempFile && fs.existsSync(tempFile)) {
      try {
        fs.unlinkSync(tempFile);
      } catch (e) {
        // 무시
      }
    }
  }
}

/**
 * pdf-parse로 PDF에서 텍스트 추출 (레거시 폴백)
 * @param {Buffer|string} pdfInput - PDF 버퍼 또는 파일 경로
 * @returns {Promise<string>} 추출된 텍스트
 */
async function extractTextWithPdfParse(pdfInput) {
  let dataBuffer;

  if (Buffer.isBuffer(pdfInput)) {
    dataBuffer = pdfInput;
  } else if (typeof pdfInput === 'string') {
    dataBuffer = fs.readFileSync(pdfInput);
  } else {
    throw new Error('PDF 입력은 Buffer 또는 파일 경로여야 합니다.');
  }

  const data = await pdfParse(dataBuffer);
  return data.text;
}

/**
 * Claude CLI로 입시결과 데이터 추출 (테이블 데이터 포함)
 * @param {Object} extractedData - Document AI에서 추출한 데이터
 * @param {string} universityName - 대학명 (선택)
 * @returns {Promise<Object>} 추출된 입시결과 데이터
 */
async function extractAdmissionResults(extractedData, universityName = null) {
  // 테이블 데이터를 문자열로 변환
  let tableInfo = '';
  if (extractedData.tables && extractedData.tables.length > 0) {
    tableInfo = '\n\n[추출된 테이블 데이터]\n';
    extractedData.tables.forEach((table, idx) => {
      tableInfo += `\n--- 테이블 ${idx + 1} ---\n`;
      if (table.headers && table.headers.length > 0) {
        // headers가 2차원 배열인지 1차원 배열인지 확인
        const isNestedArray = Array.isArray(table.headers[0]);
        if (isNestedArray) {
          tableInfo += `헤더: ${table.headers.map(h => Array.isArray(h) ? h.join(' | ') : h).join('\n')}\n`;
        } else {
          tableInfo += `헤더: ${table.headers.join(' | ')}\n`;
        }
      }
      if (table.rows && table.rows.length > 0) {
        tableInfo += `데이터:\n${table.rows.map(r => Array.isArray(r) ? r.join(' | ') : r).join('\n')}\n`;
      }
    });
  }

  const textContent = typeof extractedData === 'string'
    ? extractedData
    : extractedData.text || '';

  const prompt = `You must output ONLY valid JSON. No explanations, no markdown.

Parse Korean university admission data. Return JSON object:

{
  "universityName": "대학명",
  "admissionCategory": "수시" or "정시",
  "results": [...]
}

=== 수시 (Early Admission) fields ===
- department: 학과명
- admissionType: 전형명 (학생부종합, 실기우수자, 교과우수자 등)
- year: 연도
- quota: 모집인원
- prevYearQuota: 전년도/2026 모집인원
- applicants: 지원인원
- competitionRatio: 경쟁률
- region: 지역 (서울, 경기, 충남 등)
- selectionRatio: 전형요소 반영비율 (예: "실기60%/학생부40%")
- practicalSubject: 실기과목 (기초소양실기, 발상과표현 등)
- avgScore: 평균 내신등급 (1~9)
- minScore: 최저 내신등급
- maxScore: 최고 내신등급
- minimumRequirement: 최저학력기준 (수시 학생부 전형)
- scoreType: "grade"

=== 정시 (Regular Admission) fields ===
- department: 학과명
- admissionType: 전형명 (일반(수능), 일반(수능+실기) 등)
- year: 연도
- quota: 모집인원
- prevYearQuota: 전년도 모집인원
- applicants: 지원인원
- competitionRatio: 경쟁률
- region: 지역 (서울, 경기, 충남 등)
- admissionRound: 군 (가군/나군/다군)
- admissionTypeCategory: 전형유형 (일반전형, 실기/실적 등)
- prevCompetitionRatio: 전년도 경쟁률
- percentile: 평균 백분위
- standardScore: 표준점수
- englishGrade: 영어등급 (1~9)
- convertedScore: { max, avg, min } 환산점수
- selectionRatio: 반영비율 (예: "수능60%/실기40%")
- practicalSubject: 실기과목
- scoreType: "percentile"

${universityName ? `University: ${universityName}` : ''}

Text:
${textContent.substring(0, 8000)}
${tableInfo}

Output ONLY JSON object:`;

  // 임시 파일에 프롬프트 저장
  const tempFile = path.join(os.tmpdir(), `admission_prompt_${Date.now()}.txt`);

  try {
    fs.writeFileSync(tempFile, prompt);

    // Claude CLI 실행
    logger.info('Claude CLI로 데이터 추출 중...');
    const result = execSync(`cat "${tempFile}" | claude -p --output-format text`, {
      encoding: 'utf-8',
      maxBuffer: 10 * 1024 * 1024,
      timeout: 180000 // 3분 타임아웃
    });

    // JSON 추출 (마크다운 코드 블록 제거)
    let text = result.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();

    // JSON 시작/끝 찾기
    const jsonStart = text.indexOf('{');
    const jsonEnd = text.lastIndexOf('}');
    if (jsonStart !== -1 && jsonEnd !== -1) {
      text = text.substring(jsonStart, jsonEnd + 1);
    }

    // 배열 형태 처리
    const arrayStart = text.indexOf('[');
    const arrayEnd = text.lastIndexOf(']');
    if (jsonStart === -1 && arrayStart !== -1 && arrayEnd !== -1) {
      text = text.substring(arrayStart, arrayEnd + 1);
    }

    const parsed = JSON.parse(text);
    const data = Array.isArray(parsed)
      ? { universityName: universityName || '알 수 없음', admissionCategory: '정시', results: parsed }
      : parsed;

    return {
      success: true,
      data: Array.isArray(data) ? data : [data]
    };
  } catch (error) {
    // 실패 시 raw 응답 저장
    let rawOutput = null;
    try {
      rawOutput = execSync(`cat "${tempFile}" | claude -p --output-format text 2>&1 | head -100`, {
        encoding: 'utf-8',
        timeout: 5000
      });
    } catch (e) { /* ignore */ }

    logger.error('Claude CLI 오류:', error.message);
    return {
      success: false,
      error: `Claude CLI 실행 실패: ${error.message}`,
      rawResponse: rawOutput
    };
  } finally {
    // 임시 파일 정리
    try {
      if (fs.existsSync(tempFile)) {
        fs.unlinkSync(tempFile);
      }
    } catch (e) {
      // 무시
    }
  }
}

/**
 * 학과 매칭 함수 (개선된 버전)
 * @param {number} universityId - 대학 ID
 * @param {string} departmentName - 학과명
 * @returns {Promise<Object>} { department, matchType, originalName }
 */
async function findMatchingDepartment(universityId, departmentName) {
  if (!departmentName) {
    return { department: null, matchType: 'none', originalName: departmentName };
  }

  // 1. 정확한 이름 매칭
  let dept = await prisma.department.findFirst({
    where: {
      universityId,
      name: departmentName
    }
  });

  if (dept) {
    return { department: dept, matchType: 'exact', originalName: departmentName };
  }

  // 2. 접미사 제거 후 매칭 (학과, 학부, 전공, 과 등)
  const normalizedName = departmentName
    .replace(/학과$|학부$|전공$|과$/, '')
    .trim();

  if (normalizedName !== departmentName) {
    dept = await prisma.department.findFirst({
      where: {
        universityId,
        OR: [
          { name: normalizedName },
          { name: `${normalizedName}학과` },
          { name: `${normalizedName}학부` },
          { name: `${normalizedName}전공` },
          { name: `${normalizedName}과` }
        ]
      }
    });

    if (dept) {
      return { department: dept, matchType: 'normalized', originalName: departmentName };
    }
  }

  // 3. 부분 매칭 (contains)
  dept = await prisma.department.findFirst({
    where: {
      universityId,
      name: { contains: normalizedName }
    }
  });

  if (dept) {
    return { department: dept, matchType: 'partial', originalName: departmentName };
  }

  // 4. 역방향 부분 매칭 (학과명이 입력을 포함하는 경우)
  const departments = await prisma.department.findMany({
    where: { universityId },
    select: { id: true, name: true }
  });

  for (const d of departments) {
    const deptNormalized = d.name.replace(/학과$|학부$|전공$|과$/, '').trim();
    if (normalizedName.includes(deptNormalized) || deptNormalized.includes(normalizedName)) {
      return {
        department: d,
        matchType: 'fuzzy',
        originalName: departmentName
      };
    }
  }

  // 5. 매칭 실패 - 후보 목록 반환
  const candidates = departments
    .filter(d => {
      const dName = d.name.toLowerCase();
      const search = normalizedName.toLowerCase();
      return dName.includes(search.substring(0, 2)) || search.includes(dName.substring(0, 2));
    })
    .slice(0, 5);

  return {
    department: null,
    matchType: 'none',
    originalName: departmentName,
    candidates: candidates.map(c => ({ id: c.id, name: c.name }))
  };
}

/**
 * 추출된 결과를 DB에 저장
 * @param {Object} extractedData - 추출된 데이터
 * @returns {Promise<Object>} 저장 결과
 */
async function saveAdmissionResults(extractedData) {
  const { universityName: rawUniversityName, admissionCategory, results } = extractedData;

  if (!results || !Array.isArray(results) || results.length === 0) {
    return { success: false, error: '저장할 결과가 없습니다.' };
  }

  const universityName = normalizeUniversityName(rawUniversityName);

  // 대학 찾기
  const university = await prisma.university.findFirst({
    where: { name: universityName }
  });

  if (!university) {
    return {
      success: false,
      error: `대학을 찾을 수 없습니다: ${rawUniversityName} → ${universityName}`
    };
  }

  let created = 0;
  let updated = 0;
  let errors = [];
  let matchStats = { exact: 0, normalized: 0, partial: 0, fuzzy: 0, none: 0, created: 0 };

  for (const result of results) {
    try {
      // 개선된 학과 매칭
      const matchResult = await findMatchingDepartment(university.id, result.department);
      let department = matchResult.department;

      // 매칭 통계 업데이트
      matchStats[matchResult.matchType]++;

      // 학과를 찾지 못한 경우 새로 생성
      if (!department) {
        department = await prisma.department.create({
          data: {
            name: result.department,
            universityId: university.id
          }
        });
        matchStats.created++;
      }

      // 기존 cutline 확인 (admissionCategory 포함)
      const existingCutline = await prisma.cutline.findFirst({
        where: {
          universityId: university.id,
          departmentId: department.id,
          admissionCategory: admissionCategory || null,
          admissionType: result.admissionType,
          year: result.year || 2025
        }
      });

      const cutlineData = {
        admissionCategory: admissionCategory || null, // 수시/정시 구분
        admissionQuota: result.quota || null,
        prevYearQuota: result.prevYearQuota || null, // 전년도/2026 모집인원
        competitionRatio: result.competitionRatio || null,
        minScore: result.minScore || null,
        avgScore: result.avgScore || null,
        maxScore: result.maxScore || null,
        // 공통 추가 필드
        region: result.region || null, // 지역
        selectionRatio: result.selectionRatio || null, // 전형요소 반영비율
        practicalSubject: result.practicalSubject || null, // 실기과목
        // 정시 전용 필드
        admissionRound: result.admissionRound || null, // 군 (가/나/다)
        admissionTypeCategory: result.admissionTypeCategory || null, // 전형유형
        prevCompetitionRatio: result.prevCompetitionRatio || null, // 전년도 경쟁률
        percentile: result.percentile || null,
        standardScore: result.standardScore || null,
        englishGrade: result.englishGrade || null,
        convertedScore: result.convertedScore || null,
        // 수시 학생부 전용
        minimumAcademicRequirement: result.minimumRequirement || null, // 최저학력기준
        remarks: result.remarks || null,
        selectionCriteria: {
          scoreType: result.scoreType || 'grade',
          applicants: result.applicants || null
        }
      };

      if (existingCutline) {
        await prisma.cutline.update({
          where: { id: existingCutline.id },
          data: cutlineData
        });
        updated++;
      } else {
        await prisma.cutline.create({
          data: {
            universityId: university.id,
            departmentId: department.id,
            year: result.year || 2025,
            admissionType: result.admissionType,
            ...cutlineData
          }
        });
        created++;
      }
    } catch (err) {
      errors.push({
        department: result.department,
        error: err.message
      });
    }
  }

  return {
    success: true,
    universityName,
    created,
    updated,
    matchStats,
    errors: errors.length > 0 ? errors : null
  };
}

/**
 * PDF 파일에서 입시결과 추출 및 저장 (통합 함수)
 * Document AI 우선, 실패 시 pdf-parse로 폴백
 *
 * @param {Buffer|string} pdfInput - PDF 버퍼 또는 파일 경로
 * @param {string} universityName - 대학명 힌트 (선택)
 * @param {boolean} autoSave - 자동 저장 여부
 * @returns {Promise<Object>} 처리 결과
 */
async function processAdmissionPDF(pdfInput, universityName = null, autoSave = false) {
  try {
    let pdfBuffer;
    if (Buffer.isBuffer(pdfInput)) {
      pdfBuffer = pdfInput;
    } else if (typeof pdfInput === 'string') {
      pdfBuffer = fs.readFileSync(pdfInput);
    } else {
      throw new Error('PDF 입력은 Buffer 또는 파일 경로여야 합니다.');
    }

    let extractedData;
    let extractionMethod = 'pdf-parse';

    // Document AI 시도
    const documentAIEnabled = initializeDocumentAI();
    if (documentAIEnabled && process.env.DOCUMENT_AI_PROCESSOR_ID) {
      try {
        logger.info('Document AI로 PDF 처리 시작...');
        extractedData = await extractWithDocumentAI(pdfBuffer);
        extractionMethod = 'document-ai';
        logger.info(`Document AI 추출 완료: ${extractedData.pageCount}페이지, 테이블 ${extractedData.tables?.length || 0}개`);
      } catch (docAIError) {
        logger.warn('Document AI 실패, pdf-parse로 폴백:', docAIError.message);
      }
    }

    // Document AI 실패 시 pdfplumber(Python) 사용
    if (!extractedData) {
      logger.info('pdfplumber로 PDF 처리...');
      try {
        extractedData = await extractTextWithPdfplumber(pdfBuffer);
        extractionMethod = 'pdfplumber';
        logger.info(`pdfplumber 추출 완료: ${extractedData.pageCount}페이지, 테이블 ${extractedData.tables?.length || 0}개`);
      } catch (pdfplumberError) {
        logger.warn('pdfplumber 실패, pdf-parse로 폴백:', pdfplumberError.message);
        // pdf-parse 폴백
        const text = await extractTextWithPdfParse(pdfBuffer);
        extractedData = { text, tables: [] };
        extractionMethod = 'pdf-parse';
      }
    }

    // 추출된 텍스트 검증
    const textContent = extractedData.text || '';
    if (textContent.trim().length < 100 && (!extractedData.tables || extractedData.tables.length === 0)) {
      return {
        success: false,
        error: 'PDF에서 충분한 텍스트를 추출할 수 없습니다. 스캔된 이미지 PDF인 경우 Document AI 설정이 필요합니다.'
      };
    }

    // AI로 데이터 구조화
    const extractResult = await extractAdmissionResults(extractedData, universityName);

    if (!extractResult.success) {
      return extractResult;
    }

    // 자동 저장 (옵션)
    if (autoSave && extractResult.data) {
      const saveResult = await saveAdmissionResults(extractResult.data);
      return {
        ...extractResult,
        extractionMethod,
        saveResult
      };
    }

    return {
      ...extractResult,
      extractionMethod
    };
  } catch (error) {
    logger.error('PDF 처리 오류:', error);
    return {
      success: false,
      error: error.message
    };
  }
}

/**
 * XLSX 파일에서 입시결과 추출
 * @param {Buffer} xlsxBuffer - XLSX 버퍼
 * @param {string} universityName - 대학명 힌트 (선택)
 * @param {boolean} autoSave - 자동 저장 여부
 * @returns {Promise<Object>} 처리 결과
 */
async function processXLSX(xlsxBuffer, universityName = null, autoSave = false) {
  const XLSX = require('xlsx');

  try {
    logger.info('XLSX 파일 처리 시작...');

    // XLSX 파싱
    const workbook = XLSX.read(xlsxBuffer, { type: 'buffer' });

    // 모든 시트의 데이터를 텍스트로 변환
    let allData = [];
    let textContent = '';

    for (const sheetName of workbook.SheetNames) {
      const sheet = workbook.Sheets[sheetName];
      const jsonData = XLSX.utils.sheet_to_json(sheet, { header: 1, defval: '' });

      textContent += `\n\n=== 시트: ${sheetName} ===\n`;

      // 각 행을 텍스트로 변환
      jsonData.forEach((row, idx) => {
        if (Array.isArray(row) && row.some(cell => cell !== '')) {
          textContent += row.join(' | ') + '\n';
        }
      });

      // JSON 데이터도 저장 (테이블 형태)
      if (jsonData.length > 1) {
        const headers = jsonData[0];
        const rows = jsonData.slice(1).filter(row => row.some(cell => cell !== ''));
        allData.push({
          sheetName,
          headers,
          rows
        });
      }
    }

    if (textContent.trim().length < 50) {
      return {
        success: false,
        error: 'Excel 파일에서 충분한 데이터를 추출할 수 없습니다.'
      };
    }

    // 테이블 데이터 구조화
    const tableInfo = allData.map((table, idx) => {
      return `\n--- 테이블 ${idx + 1} (${table.sheetName}) ---\n` +
        `헤더: ${table.headers.join(' | ')}\n` +
        `데이터:\n${table.rows.map(r => r.join(' | ')).join('\n')}`;
    }).join('\n');

    // AI로 데이터 구조화 (PDF와 동일한 함수 사용)
    const extractedData = { text: textContent, tables: allData };
    const extractResult = await extractAdmissionResults(extractedData, universityName);

    if (!extractResult.success) {
      return extractResult;
    }

    // 자동 저장 (옵션)
    if (autoSave && extractResult.data) {
      const saveResult = await saveAdmissionResults(extractResult.data);
      return {
        ...extractResult,
        extractionMethod: 'xlsx',
        saveResult
      };
    }

    return {
      ...extractResult,
      extractionMethod: 'xlsx'
    };
  } catch (error) {
    logger.error('XLSX 처리 오류:', error);
    return {
      success: false,
      error: `Excel 파일 처리 실패: ${error.message}`
    };
  }
}

/**
 * 파일에서 입시결과 추출 (PDF/XLSX 자동 감지)
 * @param {Buffer} fileBuffer - 파일 버퍼
 * @param {string} mimeType - 파일 MIME 타입
 * @param {string} universityName - 대학명 힌트 (선택)
 * @param {boolean} autoSave - 자동 저장 여부
 * @returns {Promise<Object>} 처리 결과
 */
async function processAdmissionFile(fileBuffer, mimeType, universityName = null, autoSave = false) {
  const xlsxTypes = [
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    'application/vnd.ms-excel'
  ];

  if (xlsxTypes.includes(mimeType)) {
    return processXLSX(fileBuffer, universityName, autoSave);
  } else {
    return processAdmissionPDF(fileBuffer, universityName, autoSave);
  }
}

module.exports = {
  initializeDocumentAI,
  extractWithDocumentAI,
  extractTextWithPdfParse,
  extractAdmissionResults,
  findMatchingDepartment,
  saveAdmissionResults,
  processAdmissionPDF,
  processXLSX,
  processAdmissionFile
};
