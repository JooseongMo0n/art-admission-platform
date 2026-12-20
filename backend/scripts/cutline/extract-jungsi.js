/**
 * 정시 입시결과 추출 스크립트 (가군/나군/다군 한번에 처리)
 *
 * 사용법:
 *   node test-jungsi.js <대학명>
 *
 * 예시:
 *   node test-jungsi.js 국민대
 */
import Anthropic from '@anthropic-ai/sdk';
import fs from 'fs';
import path from 'path';
import { parse } from 'csv-parse/sync';
import { stringify } from 'csv-stringify/sync';
import { fileURLToPath } from 'url';
import { execSync } from 'child_process';
import dotenv from 'dotenv';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.join(__dirname, '../../.env') });

const anthropic = new Anthropic();

// CSV 파일 위치: ai/resources/
const RESOURCES_DIR = path.join(__dirname, '../../ai/resources');
const CSV_FILES = {
  '정시_가군': path.join(RESOURCES_DIR, '정시_가군.csv'),
  '정시_나군': path.join(RESOURCES_DIR, '정시_나군.csv'),
  '정시_다군': path.join(RESOURCES_DIR, '정시_다군.csv'),
};

const PDF_DIR = path.join(__dirname, '../../../docs/admission-pdfs');

// 하나의 PDF에 여러 캠퍼스 데이터가 있는 대학
const MULTI_CAMPUS_UNIVS = {
  '경기대': ['경기대', '경기대(수원)'],
  '경희대': ['경희대', '경희대(국제)'],
  '중부대': ['중부대(고양)'],
  '한양대(에리카)': ['한양대(에리카)'],
  '예원예술대(드림)': ['예원예술대(드림)', '예원예술대(희망)'],
  '중앙대': ['중앙대', '중앙대(다빈치)'],
  '명지대': ['명지대', '명지대(용인)'],
  '단국대(죽전)': ['단국대(죽전)', '단국대(천안)'],
  '상명대': ['상명대', '상명대(천안)'],
  '홍익대': ['홍익대', '홍익대(세종)'],
  '고려대': ['고려대', '고려대(세종)'],
  '연세대': ['연세대', '연세대(미래)'],
};

// 파일명 → CSV 대학명 매핑
const FILE_NAME_MAPPING = {
  '한양대(ERICA)': '한양대(에리카)',
  '건국대(GLOCAL)': '건국대(글로컬)',
  '동국대(WISE)': '동국대(경주)',
  '예원예술대': '예원예술대(드림)',
  '중부대': '중부대(고양)',
  '동양대': '동양대(동두천)',
  '경동대': '경동대(양주)',
  '단국대': '단국대(죽전)',  // 단국대_정시_(죽전).pdf 파일명
};

/**
 * 대학이 이미 데이터가 있는지 확인
 */
function checkUniversityHasData(universityName) {
  const targetUnivs = MULTI_CAMPUS_UNIVS[universityName] || [universityName];

  for (const csvPath of Object.values(CSV_FILES)) {
    if (!fs.existsSync(csvPath)) continue;

    const content = fs.readFileSync(csvPath, 'utf-8');
    const records = parse(content, {
      columns: true,
      skip_empty_lines: true,
      bom: true,
      relax_quotes: true,
      relax_column_count: true
    });

    for (const record of records) {
      if (!targetUnivs.includes(record['대학'])) continue;

      const hasData = record['경쟁률'] ||
                      record['합격선_최고'] ||
                      record['합격선_평균'] ||
                      record['합격선_최저'];

      if (hasData) {
        return true;
      }
    }
  }

  return false;
}

/**
 * xlsx 파일에서 모든 시트의 데이터 추출
 */
function getAllXlsxSheets(filePath) {
  const sheetList = execSync(`npx xlsx-cli -l "${filePath}"`, { encoding: 'utf-8' });
  const sheets = sheetList.trim().split('\n').filter(s => s.trim());

  let allLines = [];
  for (const sheet of sheets) {
    const sheetName = sheet.trim();
    if (!sheetName) continue;
    try {
      const output = execSync(`npx xlsx-cli -s "${sheetName}" "${filePath}"`, { encoding: 'utf-8', maxBuffer: 50 * 1024 * 1024 });
      allLines.push(`=== ${sheetName} ===`);
      allLines.push(output);
    } catch (e) {
      // 시트 읽기 실패시 무시
    }
  }
  return allLines.join('\n');
}

/**
 * xlsx 파일에서 정시 데이터 추출
 */
function extractFromXlsx(filePath, universityName) {
  const xlsxOutput = getAllXlsxSheets(filePath);
  const lines = xlsxOutput.split('\n');

  const extractedData = {
    '가군': {},
    '나군': {},
    '다군': {},
  };

  let currentGroup = null; // 현재 군

  for (const line of lines) {
    // 시트 구분
    if (line.includes('=== ')) {
      currentGroup = null;
      continue;
    }

    // 정시 시트 감지
    if (line.includes('정시')) {
      currentGroup = '가군'; // 기본값, 아래서 갱신
    }

    const cols = line.split(',');
    if (cols.length < 5) continue;

    // 군 감지 (컬럼에서)
    for (const col of cols) {
      const trimmed = col?.trim();
      if (['가군', '나군', '다군'].includes(trimmed)) {
        currentGroup = trimmed;
        break;
      }
    }

    // 학과명 찾기
    let 학과 = null;
    let 경쟁률 = null;

    for (let i = 0; i < cols.length; i++) {
      const col = cols[i]?.trim();

      // 학과명 찾기 (괄호 허용)
      if (!학과 && col && /[가-힣]+(과|학과|전공|학부)(\([^)]+\))?$/.test(col)) {
        학과 = col;
      }

      // 경쟁률 찾기
      if (/^\d+\.\d+$/.test(col) && !경쟁률) {
        경쟁률 = parseFloat(col);
      }
    }

    if (!학과 || !경쟁률 || !currentGroup) continue;

    extractedData[currentGroup][학과] = {
      경쟁률,
      합격선: { 최고: null, 평균: null, 최저: null },
      영어: { 최고: null, 평균: null, 최저: null },
    };
  }

  return extractedData;
}

/**
 * Claude Vision으로 PDF/이미지에서 데이터 추출
 */
async function extractWithClaude(filePath, universityName, allTargets) {
  // 모든 군의 타겟을 합쳐서 한번에 요청
  const targetList = [];
  for (const [군, targets] of Object.entries(allTargets)) {
    for (const t of targets) {
      targetList.push(`- ${군}_${t.전형명}_${t.학과}`);
    }
  }

  const fileBuffer = fs.readFileSync(filePath);
  const base64Data = fileBuffer.toString('base64');
  const ext = path.extname(filePath).toLowerCase();

  let mediaType;
  if (ext === '.pdf') mediaType = 'application/pdf';
  else if (ext === '.jpg' || ext === '.jpeg') mediaType = 'image/jpeg';
  else if (ext === '.png') mediaType = 'image/png';

  // 학과명만 추출 (군/전형 제외)
  const deptList = [];
  for (const [군, targets] of Object.entries(allTargets)) {
    for (const t of targets) {
      deptList.push(t.학과);
    }
  }
  const uniqueDepts = [...new Set(deptList)];

  const prompt = `이 문서는 ${universityName}의 정시 입시결과입니다.

다음 학과들의 데이터를 추출해주세요:
${uniqueDepts.map(d => `- ${d}`).join('\n')}

JSON 형식으로만 출력:
{
  "학과명": {
    "경쟁률": 숫자 또는 null,
    "합격선": { "최고": "숫자" 또는 "숫자(N%)", "평균": "숫자" 또는 "숫자(N%)", "최저": "숫자" 또는 "숫자(N%)" },
    "영어": { "최고": 숫자, "평균": 숫자, "최저": 숫자 }
  }
}

주의:
- 학과명 유사하면 추출 (예: "무대패션" = "무대패션전공", "라이프스타일디자인" = "LF_라이프스타일디자인")
- 경쟁률 "3.5:1"은 3.5로 변환
- 합격선: 실제 최고/평균/최저면 숫자만, N%컷이면 "45(70%)" 형식 (50%, 70%, 80% 등 문서에 표시된 대로)
- 영어등급: 최고(숫자 작은=좋은), 평균, 최저(숫자 큰=나쁜). 하나만 있으면 모두 같은 값
- 같은 칸 공유하는 학과(예: 무대기술 무대/조명)는 동일한 합격선 적용
- 없는 값은 null
- JSON만 출력`;

  console.log('\nClaude API 호출 중...\n');

  const response = await anthropic.messages.create({
    model: 'claude-haiku-4-5-20251001',
    max_tokens: 8192,
    messages: [{
      role: 'user',
      content: [
        {
          type: ext === '.pdf' ? 'document' : 'image',
          source: {
            type: 'base64',
            media_type: mediaType,
            data: base64Data
          }
        },
        { type: 'text', text: prompt }
      ]
    }]
  });

  const text = response.content[0].text;
  console.log('=== Claude 결과 ===');
  console.log(text);
  console.log(`\n토큰 사용: ${response.usage.input_tokens + response.usage.output_tokens}`);

  let jsonText = text.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
  const jsonStart = jsonText.indexOf('{');
  const jsonEnd = jsonText.lastIndexOf('}');
  if (jsonStart !== -1 && jsonEnd !== -1) {
    jsonText = jsonText.substring(jsonStart, jsonEnd + 1);
  }

  return JSON.parse(jsonText);
}

/**
 * XLSX 텍스트를 Claude에게 전송하여 추출
 */
async function extractWithClaudeText(xlsxText, universityName, allTargets) {
  const deptList = [];
  for (const [군, targets] of Object.entries(allTargets)) {
    for (const t of targets) {
      deptList.push(t.학과);
    }
  }
  const uniqueDepts = [...new Set(deptList)];

  const prompt = `이 데이터는 ${universityName}의 정시 입시결과 XLSX 파일 내용입니다.

다음 학과들의 데이터를 추출해주세요:
${uniqueDepts.map(d => `- ${d}`).join('\n')}

반드시 JSON 형식으로만 출력하세요. 다른 설명 없이 JSON만 출력:
{
  "학과명": {
    "경쟁률": 숫자 또는 null,
    "합격선": { "최고": "숫자" 또는 "숫자(N%)", "평균": "숫자" 또는 "숫자(N%)", "최저": "숫자" 또는 "숫자(N%)" },
    "영어": { "최고": 숫자, "평균": 숫자, "최저": 숫자 }
  }
}

주의:
- 표 헤더에서 군 구분(가군, 나군, 다군)과 컬럼 위치를 파악하세요
- 학과명 유사하면 추출 (예: "산업디자인전공" = "산업디자인학전공", "공업디자인전공" = "공업디자인학과")
- 경쟁률 "3.5:1"은 3.5로, "7.25 "는 7.25로 변환
- 합격선: 환산점수 컬럼의 최고/평균/50%/80% 값 사용. 실제 최고/평균/최저면 숫자만, N%컷이면 "45(70%)" 형식
- 영어등급: 등급 컬럼의 최고(숫자 작은=좋은), 평균, 최저(숫자 큰=나쁜)
- 데이터가 없거나 찾을 수 없으면 null
- 반드시 JSON만 출력하고 다른 텍스트는 출력하지 마세요

=== XLSX 데이터 ===
${xlsxText}`;

  console.log('Claude API 호출 중...\n');

  const response = await anthropic.messages.create({
    model: 'claude-haiku-4-5-20251001',
    max_tokens: 8192,
    messages: [{
      role: 'user',
      content: prompt
    }]
  });

  const text = response.content[0].text;
  console.log('=== Claude 결과 ===');
  console.log(text);
  console.log(`\n토큰 사용: ${response.usage.input_tokens + response.usage.output_tokens}`);

  let jsonText = text.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
  const jsonStart = jsonText.indexOf('{');
  const jsonEnd = jsonText.lastIndexOf('}');
  if (jsonStart !== -1 && jsonEnd !== -1) {
    jsonText = jsonText.substring(jsonStart, jsonEnd + 1);
  }

  try {
    return JSON.parse(jsonText);
  } catch (e) {
    console.log('JSON 파싱 실패, 재시도 중...');
    // 재시도: 더 강력한 프롬프트로
    const retryResponse = await anthropic.messages.create({
      model: 'claude-haiku-4-5-20251001',
      max_tokens: 8192,
      messages: [{
        role: 'user',
        content: `다음 데이터에서 학과별 입시 결과를 JSON으로 추출해주세요.

찾을 학과: ${uniqueDepts.join(', ')}

출력 예시 (실제 숫자로 채워주세요):
{"패션디자인학과": {"경쟁률": 7.25, "합격선": {"최고": "663.5", "평균": "660.0", "최저": null}, "영어": {"최고": 3, "평균": 3.5, "최저": 4}}}

규칙:
- 경쟁률은 숫자 (예: 7.25)
- 합격선은 환산점수 컬럼 사용, 문자열로 (예: "663.5")
- 영어는 등급 컬럼 사용, 숫자로 (예: 3)
- 없으면 null
- JSON만 출력, 다른 텍스트 없이

데이터:
${xlsxText.substring(0, 8000)}`
      }]
    });

    let retryText = retryResponse.content[0].text.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
    const retryStart = retryText.indexOf('{');
    const retryEnd = retryText.lastIndexOf('}');
    if (retryStart !== -1 && retryEnd !== -1) {
      retryText = retryText.substring(retryStart, retryEnd + 1);
    }
    console.log('=== 재시도 결과 ===');
    console.log(retryText);
    return JSON.parse(retryText);
  }
}

/**
 * CSV에서 대학의 타겟 조회
 */
function getUniversityTargets(universityName) {
  const allTargets = {};
  // 멀티캠퍼스면 모든 캠퍼스 포함
  const targetUnivs = MULTI_CAMPUS_UNIVS[universityName] || [universityName];

  for (const [csvType, csvPath] of Object.entries(CSV_FILES)) {
    const 군 = csvType.replace('정시_', '');
    const content = fs.readFileSync(csvPath, 'utf-8');
    const records = parse(content, {
      columns: true,
      skip_empty_lines: true,
      bom: true,
      relax_quotes: true,
      relax_column_count: true
    });

    const targets = records
      .filter(r => targetUnivs.includes(r['대학']))
      .map(r => ({
        전형명: r['학교별 전형명'],
        학과: r['학과'],
      }));

    if (targets.length > 0) {
      allTargets[군] = targets;
    }
  }

  return allTargets;
}

/**
 * 학과명 매칭 (부분 매칭 지원)
 */
function matchDepartment(csvDept, xlsxDepts) {
  // 1. 정확한 매칭
  if (xlsxDepts[csvDept]) return csvDept;

  // 2. 특수문자 정규화 후 매칭 (., ·, - 등, (야)/(주) 표기 통일)
  const normalize = (s) => s
    .replace(/[.·\-_]/g, '')
    .replace(/\(야\)/g, '야')
    .replace(/\(주\)/g, '주')
    .replace(/\(([^)]+)\)/g, '$1')  // (인문) → 인문, (자연) → 자연
    .trim();
  const csvNorm = normalize(csvDept);
  for (const xlsxDept of Object.keys(xlsxDepts)) {
    if (normalize(xlsxDept) === csvNorm) return xlsxDept;
  }

  // 3. CSV 학과가 xlsx에 포함된 경우 (회화전공 → 미술학부 회화전공)
  for (const xlsxDept of Object.keys(xlsxDepts)) {
    if (xlsxDept.includes(csvDept) && csvDept.length >= 3) {
      return xlsxDept;
    }
  }

  // 4. 미래융합전공 특수 처리 (A→인문, B→자연, C→예체능)
  if (csvDept.includes('미래융합전공')) {
    const mappings = {
      '미래융합전공(A)': '미래융합전공(인문)',
      '미래융합전공(B)': '미래융합전공(자연)',
      '미래융합전공(C)': '미래융합전공(예체능)',
    };
    if (mappings[csvDept] && xlsxDepts[mappings[csvDept]]) {
      return mappings[csvDept];
    }
  }

  // 5. 자유전공 특수 처리 (자유전공 → 자유전공(A) 또는 자유전공(B))
  if (csvDept === '자유전공') {
    for (const xlsxDept of Object.keys(xlsxDepts)) {
      if (xlsxDept.startsWith('자유전공')) return xlsxDept;
    }
  }

  // 6. 핵심 단어 포함 매칭 (무대패션전공 ↔ 공연예술학부_무대패션)
  const csvCore = csvDept.replace(/전공$/, '').replace(/학과$/, '').replace(/학부$/, '');
  for (const xlsxDept of Object.keys(xlsxDepts)) {
    if (xlsxDept.includes(csvCore) && csvCore.length >= 3) {
      return xlsxDept;
    }
  }

  return null;
}

/**
 * CSV 업데이트
 */
function updateCsv(군, universityName, extractedData) {
  const csvType = `정시_${군}`;
  const csvPath = CSV_FILES[csvType];
  const content = fs.readFileSync(csvPath, 'utf-8');
  const records = parse(content, {
    columns: true,
    skip_empty_lines: true,
    bom: true,
    relax_quotes: true,
    relax_column_count: true
  });

  // 멀티캠퍼스면 모든 캠퍼스 포함
  const targetUnivs = MULTI_CAMPUS_UNIVS[universityName] || [universityName];

  let updatedCount = 0;

  for (const record of records) {
    if (!targetUnivs.includes(record['대학'])) continue;

    const 학과 = record['학과'];
    const matchedDept = matchDepartment(학과, extractedData);

    if (matchedDept && extractedData[matchedDept]) {
      const data = extractedData[matchedDept];
      // null이 아닐 때만 업데이트 (기존 값 보존)
      if (data.경쟁률 != null) record['경쟁률'] = data.경쟁률;
      if (data.합격선?.최고 != null) record['합격선_최고'] = data.합격선.최고;
      if (data.합격선?.평균 != null) record['합격선_평균'] = data.합격선.평균;
      if (data.합격선?.최저 != null) record['합격선_최저'] = data.합격선.최저;
      if (data.영어?.최고 != null) record['영어_최고'] = data.영어.최고;
      if (data.영어?.평균 != null) record['영어_평균'] = data.영어.평균;
      if (data.영어?.최저 != null) record['영어_최저'] = data.영어.최저;
      updatedCount++;
      console.log(`  ✓ ${군} ${학과} → ${matchedDept}`);
    }
  }

  // 컬럼 정리
  const columns = Object.keys(records[0]);
  if (!columns.includes('경쟁률')) columns.push('경쟁률');
  if (!columns.includes('합격선_최고')) columns.push('합격선_최고');
  if (!columns.includes('합격선_평균')) columns.push('합격선_평균');
  if (!columns.includes('합격선_최저')) columns.push('합격선_최저');
  if (!columns.includes('영어_최고')) columns.push('영어_최고');
  if (!columns.includes('영어_평균')) columns.push('영어_평균');
  if (!columns.includes('영어_최저')) columns.push('영어_최저');

  const output = stringify(records, { header: true, columns });
  fs.writeFileSync(csvPath, output, 'utf-8');

  return updatedCount;
}

async function main() {
  const universityName = process.argv[2];
  const forceFlag = process.argv.includes('--force');

  if (!universityName) {
    console.log('사용법: node extract-jungsi.js <대학명> [--force]');
    console.log('예시: node extract-jungsi.js 국민대');
    console.log('  --force: 이미 데이터가 있어도 강제 추출');
    process.exit(1);
  }

  // 이미 데이터가 있는지 확인
  if (!forceFlag && checkUniversityHasData(universityName)) {
    console.log(`${universityName}: 이미 데이터가 있습니다. 스킵. (강제 추출: --force)`);
    process.exit(0);
  }

  // 파일 찾기
  const files = fs.readdirSync(PDF_DIR).map(f => f.normalize('NFC'));
  const univVariants = [universityName, universityName + '학교', universityName.replace('대', '대학교')];

  // 괄호 안 캠퍼스명을 가진 경우 기본 대학명도 추가 (예: 단국대(죽전) → 단국대)
  const campusMatch = universityName.match(/^(.+대)\((.+)\)$/);
  if (campusMatch) {
    const baseUniv = campusMatch[1];  // 단국대
    const campus = campusMatch[2];    // 죽전
    univVariants.push(baseUniv);
    // 파일명 패턴 매칭: 단국대_...(죽전).pdf
    univVariants.push(`${baseUniv}_`);
  }

  // 역방향 매핑 추가
  for (const [fileUniv, csvUniv] of Object.entries(FILE_NAME_MAPPING)) {
    if (csvUniv === universityName) {
      univVariants.push(fileUniv);
    }
  }

  let matched = files.filter(f => {
    let matchesUniv = univVariants.some(v => f.includes(v));

    // 캠퍼스 구분이 있는 경우 (예: 단국대(죽전)), 기본 대학명 + 캠퍼스명 모두 포함 확인
    if (campusMatch && !matchesUniv) {
      const baseUniv = campusMatch[1];
      const campus = campusMatch[2];
      // 파일명에 기본 대학명과 캠퍼스명이 모두 포함되어야 함
      matchesUniv = f.includes(baseUniv) && f.includes(`(${campus})`);
    }

    const hasValidExt = f.endsWith('.pdf') || f.endsWith('.jpg') || f.endsWith('.png') || f.endsWith('.xlsx');
    const hasJungsi = f.includes('정시');
    const hasSusi = f.includes('수시');
    // 정시 포함하거나, 수시+정시 조합 파일 허용, 수시만 있는 파일은 제외
    const isJungsiFile = hasJungsi || (!hasSusi && (f.includes('입시결과') || f.includes('전형결과')));
    return matchesUniv && hasValidExt && isJungsiFile;
  });

  // 경쟁률 파일 제외
  if (matched.length > 1) {
    const mainFiles = matched.filter(f => !f.includes('경쟁률'));
    if (mainFiles.length > 0) matched = mainFiles;
  }

  if (matched.length === 0) {
    console.log(`정시 파일을 찾을 수 없습니다: ${universityName}`);
    process.exit(1);
  }

  const filePath = path.join(PDF_DIR, matched[0]);
  const ext = path.extname(filePath).toLowerCase();
  console.log(`파일: ${matched[0]}`);

  // 타겟 조회
  const allTargets = getUniversityTargets(universityName);
  const totalTargets = Object.values(allTargets).reduce((sum, arr) => sum + arr.length, 0);

  console.log(`\n총 타겟: ${totalTargets}개`);
  for (const [군, targets] of Object.entries(allTargets)) {
    console.log(`  ${군}: ${targets.length}개`);
    targets.forEach(t => console.log(`    - ${t.전형명}_${t.학과}`));
  }

  if (totalTargets === 0) {
    console.log('타겟이 없습니다.');
    process.exit(1);
  }

  // 데이터 추출 - 모든 파일 Claude로 처리 (복잡한 레이아웃 대응)
  let extractedData;
  if (ext === '.xlsx') {
    console.log('\nXLSX → Claude API 호출 중...\n');
    const xlsxText = getAllXlsxSheets(filePath);
    extractedData = await extractWithClaudeText(xlsxText, universityName, allTargets);
  } else {
    extractedData = await extractWithClaude(filePath, universityName, allTargets);
  }

  // CSV 업데이트
  console.log('\n=== CSV 업데이트 ===');
  let totalUpdated = 0;

  // xlsx는 군별 구조, pdf는 플랫 구조
  const isFlat = !extractedData['가군'] && !extractedData['나군'] && !extractedData['다군'];

  for (const 군 of ['가군', '나군', '다군']) {
    const data = isFlat ? extractedData : extractedData[군];
    if (data && Object.keys(data).length > 0) {
      const count = updateCsv(군, universityName, data);
      totalUpdated += count;
    }
  }

  console.log(`\n완료! 총 ${totalUpdated}개 레코드 업데이트됨`);
}

main().catch(console.error);
