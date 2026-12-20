/**
 * 수시 입시결과 추출 스크립트 (학생부/실기 한번에 처리)
 *
 * 사용법:
 *   node extract-susi.js <대학명>
 *
 * 예시:
 *   node extract-susi.js 경기대
 *   node extract-susi.js 서경대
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
  '수시_실기': path.join(RESOURCES_DIR, '수시_실기.csv'),
  '수시_학생부': path.join(RESOURCES_DIR, '수시_학생부.csv'),
};

const PDF_DIR = path.join(__dirname, '../../../docs/admission-pdfs');

// 하나의 PDF에 여러 캠퍼스 데이터가 있는 대학 (CSV 대학명 기준)
// 파일명 대학 → CSV 대학명 매핑
const MULTI_CAMPUS_UNIVS = {
  '경희대': ['경희대', '경희대(국제)'],
  '경기대': ['경기대', '경기대(수원)'],
  '경동대': ['경동대(양주)'],
  '동양대': ['동양대(동두천)'],
  '중부대': ['중부대(고양)'],
  '한양대(에리카)': ['한양대(에리카)'],  // 파일명: 한양대(ERICA)
  '예원예술대(드림)': ['예원예술대(드림)', '예원예술대(희망)'],
  '중앙대': ['중앙대', '중앙대(다빈치)'],
};

// 파일명 → CSV 대학명 매핑 (영문/한글 변환, 특수 패턴)
const FILE_NAME_MAPPING = {
  '한양대(ERICA)': '한양대(에리카)',
  '상명대_(천안)': '상명대(천안)',
  '상명대_(서울)': '상명대(서울)',
  '경국대': '국립경국대',
  '동국대(WISE)': '동국대(경주)',
  '예원예술대': '예원예술대(드림)',
  '중부대': '중부대(고양)',
  '건국대(GLOCAL)': '건국대(글로컬)',
};

/**
 * xlsx 파일에서 모든 시트의 데이터 추출
 */
function getAllXlsxSheets(filePath) {
  // 시트 목록 가져오기
  const sheetList = execSync(`npx xlsx-cli -l "${filePath}"`, { encoding: 'utf-8' });
  const sheets = sheetList.trim().split('\n').filter(s => s.startsWith('Table') || s.trim());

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
 * xlsx 파일에서 수시 데이터 추출
 */
function extractFromXlsx(filePath, universityName) {
  const xlsxOutput = getAllXlsxSheets(filePath);
  const lines = xlsxOutput.split('\n');

  const extractedData = {
    '학생부': {},
    '실기': {},
  };

  let currentSheetType = null; // 현재 시트가 실기인지 학생부인지
  let currentSection = null;   // 현재 전형명 섹션

  for (const line of lines) {
    // 시트 구분
    if (line.includes('=== ')) {
      currentSheetType = null;
      currentSection = null;
      // 시트명으로 타입 감지
      if (line.includes('수시')) {
        currentSheetType = '학생부';
      }
      continue;
    }

    // 시트 타입 감지
    if (line.includes('실기') || line.includes('실적')) {
      currentSheetType = '실기';
    } else if (line.includes('학생부') || line.includes('교과') || line.includes('종합')) {
      currentSheetType = '학생부';
    }

    // 전형명 섹션 감지 (전형명이 있고 나머지가 비어있는 행)
    const cols = line.split(',');
    if (cols[0] && cols[0].includes('전형') && cols.slice(1, 4).every(c => !c.trim())) {
      currentSection = cols[0].trim();
      continue;
    }

    if (cols.length < 3) continue;

    // 학과명 찾기
    let 학과 = null;
    let 경쟁률 = null;
    let 평균등급 = null;

    for (let i = 0; i < cols.length; i++) {
      const col = cols[i]?.trim();

      // 경쟁률 찾기 (숫자.숫자 형태 또는 N.NN : 1 형태)
      if (!경쟁률) {
        if (/^\d+\.\d+$/.test(col)) {
          경쟁률 = parseFloat(col);
        } else if (/^\d+\.?\d*\s*:\s*1$/.test(col)) {
          경쟁률 = parseFloat(col.split(':')[0].trim());
        }
      }

      // 학과명 찾기 (한글 + 과/학과/전공/학부 포함, 괄호 허용)
      if (!학과 && col && /[가-힣]+(과|학과|전공|학부)(\([^)]+\))?$/.test(col)) {
        학과 = col;
      }
    }

    if (!학과 || !경쟁률) continue;

    // 평균등급 찾기 (1~9 사이 소수점)
    for (let i = 0; i < cols.length; i++) {
      const col = cols[i]?.trim();
      const num = parseFloat(col);
      if (num >= 1 && num <= 9 && col.includes('.')) {
        평균등급 = num;
        break;
      }
    }

    const type = currentSheetType || '학생부';

    // 같은 학과가 여러 전형에 있을 수 있으므로, 없는 경우에만 저장 (첫 번째 우선)
    if (!extractedData[type][학과]) {
      extractedData[type][학과] = {
        경쟁률,
        합격선: { 최고: null, 평균: 평균등급, 최저: null },
      };
    }
  }

  return extractedData;
}

/**
 * Claude Vision으로 PDF/이미지에서 데이터 추출
 */
async function extractWithClaude(filePath, universityName, allTargets) {
  // CSV의 전형명_학과명 조합 추출
  const targetKeys = [];
  for (const [type, targets] of Object.entries(allTargets)) {
    for (const t of targets) {
      targetKeys.push(`${t.전형명}_${t.학과}`);
    }
  }
  const uniqueKeys = [...new Set(targetKeys)];

  const fileBuffer = fs.readFileSync(filePath);
  const base64Data = fileBuffer.toString('base64');
  const ext = path.extname(filePath).toLowerCase();

  let mediaType;
  if (ext === '.pdf') mediaType = 'application/pdf';
  else if (ext === '.jpg' || ext === '.jpeg') mediaType = 'image/jpeg';
  else if (ext === '.png') mediaType = 'image/png';

  const prompt = `이 문서는 ${universityName}의 수시 입시결과입니다.

다음 항목들의 데이터를 추출해주세요 (키를 정확히 그대로 사용):
${uniqueKeys.map(k => `- ${k}`).join('\n')}

JSON 형식으로만 출력 (키는 위 목록 그대로 사용):
{
  "전형명_학과명": {
    "경쟁률": 숫자 또는 null,
    "합격선": { "최고": "숫자" 또는 "숫자(N%)", "평균": "숫자" 또는 "숫자(N%)", "최저": "숫자" 또는 "숫자(N%)" }
  }
}

주의:
- 키는 위 목록에서 제공된 것을 정확히 그대로 사용
- 문서에서 해당 전형+학과 조합을 찾아 데이터 추출
- 경쟁률 "3.5:1"은 3.5로 변환
- 합격선은 내신등급 (숫자가 작을수록 좋음)
- 합격선: 실제 최고/평균/최저면 숫자만, N%컷이면 "3.5(70%)" 형식 (50%, 70%, 80% 등 문서에 표시된 대로)
- 같은 칸 공유하는 학과는 동일한 합격선 적용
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
  const targetKeys = [];
  for (const [type, targets] of Object.entries(allTargets)) {
    for (const t of targets) {
      targetKeys.push(`${t.전형명}_${t.학과}`);
    }
  }
  const uniqueKeys = [...new Set(targetKeys)];

  const prompt = `이 데이터는 ${universityName}의 수시 입시결과 XLSX 파일 내용입니다.

다음 항목들의 데이터를 추출해주세요 (키를 정확히 그대로 사용):
${uniqueKeys.map(k => `- ${k}`).join('\n')}

JSON 형식으로만 출력 (키는 위 목록 그대로 사용):
{
  "전형명_학과명": {
    "경쟁률": 숫자 또는 null,
    "합격선": { "최고": "숫자" 또는 "숫자(N%)", "평균": "숫자" 또는 "숫자(N%)", "최저": "숫자" 또는 "숫자(N%)" }
  }
}

주의:
- 키는 위 목록에서 제공된 것을 정확히 그대로 사용
- 표 헤더에서 전형 구분과 컬럼 위치를 파악해서 해당 전형+학과 조합을 찾아 데이터 추출
- 경쟁률 "3.5:1"은 3.5로 변환
- 합격선은 내신등급 (숫자가 작을수록 좋음)
- 합격선: 실제 최고/평균/최저면 숫자만, N%컷이면 "3.5(70%)" 형식
- 없는 값은 null
- JSON만 출력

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

  return JSON.parse(jsonText);
}

/**
 * 대학이 이미 데이터가 있는지 확인 (경쟁률 또는 합격선 값이 있으면 true)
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

    // 해당 대학의 레코드 중 데이터가 있는지 확인
    for (const record of records) {
      if (!targetUnivs.includes(record['대학'])) continue;

      // 경쟁률 또는 합격선 값이 하나라도 있으면 데이터 있음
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
 * CSV에서 대학의 타겟 조회
 */
function getUniversityTargets(universityName) {
  const allTargets = {};
  // 멀티캠퍼스면 모든 캠퍼스 포함
  const targetUnivs = MULTI_CAMPUS_UNIVS[universityName] || [universityName];

  for (const [csvType, csvPath] of Object.entries(CSV_FILES)) {
    const type = csvType.replace('수시_', '');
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
        전형명: r['전형명'],
        학과: r['모집단위'] || r['모집단위 (대학/학부/학과/전공)'],
      }));

    if (targets.length > 0) {
      allTargets[type] = targets;
    }
  }

  return allTargets;
}

/**
 * 키 매칭 (정확한 매칭 우선)
 */
function matchDepartment(csvKey, extractedDepts) {
  // 1. 정확한 매칭
  if (extractedDepts[csvKey]) return csvKey;

  const normalize = (s) => s
    .replace(/[.·\-_]/g, '')
    .replace(/\(야\)/g, '야')
    .replace(/\(주\)/g, '주')
    .replace(/\(([^)]+)\)/g, '$1')
    .trim();

  // 2. 정규화 후 매칭
  const csvNorm = normalize(csvKey);
  for (const key of Object.keys(extractedDepts)) {
    if (normalize(key) === csvNorm) return key;
  }

  // 3. 학과명만으로 매칭 (fallback - 전형명 없이 학과만 있는 경우)
  const csvParts = csvKey.split('_');
  const csv학과 = csvParts[csvParts.length - 1];
  for (const key of Object.keys(extractedDepts)) {
    if (key === csv학과 || key.endsWith('_' + csv학과)) {
      return key;
    }
  }

  return null;
}

/**
 * CSV 업데이트
 */
function updateCsv(type, universityName, extractedData) {
  const csvType = `수시_${type}`;
  const csvPath = CSV_FILES[csvType];
  const content = fs.readFileSync(csvPath, 'utf-8');
  const records = parse(content, {
    columns: true,
    skip_empty_lines: true,
    bom: true,
    relax_quotes: true,
    relax_column_count: true
  });

  // 업데이트 대상 대학명 목록 (멀티캠퍼스면 모두 포함)
  const targetUnivs = MULTI_CAMPUS_UNIVS[universityName] || [universityName];

  let updatedCount = 0;

  for (const record of records) {
    if (!targetUnivs.includes(record['대학'])) continue;

    const 전형명 = record['전형명'] || '';
    const 학과 = record['모집단위'] || record['모집단위 (대학/학부/학과/전공)'];

    // 전형명_학과 조합으로 먼저 매칭 시도, 실패시 학과만으로 매칭
    const fullKey = `${전형명}_${학과}`;
    let matchedKey = matchDepartment(fullKey, extractedData);
    if (!matchedKey) {
      matchedKey = matchDepartment(학과, extractedData);
    }

    if (matchedKey && extractedData[matchedKey]) {
      const data = extractedData[matchedKey];
      // null이 아닐 때만 업데이트 (기존 값 보존)
      if (data.경쟁률 != null) record['경쟁률'] = data.경쟁률;
      if (data.합격선?.최고 != null) record['합격선_최고'] = data.합격선.최고;
      if (data.합격선?.평균 != null) record['합격선_평균'] = data.합격선.평균;
      if (data.합격선?.최저 != null) record['합격선_최저'] = data.합격선.최저;
      updatedCount++;
      console.log(`  ✓ ${type} ${전형명}_${학과} → ${matchedKey}`);
    }
  }

  // 컬럼 정리
  const columns = Object.keys(records[0]);
  if (!columns.includes('경쟁률')) columns.push('경쟁률');
  if (!columns.includes('합격선_최고')) columns.push('합격선_최고');
  if (!columns.includes('합격선_평균')) columns.push('합격선_평균');
  if (!columns.includes('합격선_최저')) columns.push('합격선_최저');

  const output = stringify(records, { header: true, columns });
  fs.writeFileSync(csvPath, output, 'utf-8');

  return updatedCount;
}

/**
 * 파일명에서 캠퍼스 정보 추출하고 CSV 대학명으로 매핑
 */
function getCsvUniversityName(fileName, baseUnivName) {
  // 파일명에서 대학명 추출 후 FILE_NAME_MAPPING 확인
  for (const [fileUniv, csvUniv] of Object.entries(FILE_NAME_MAPPING)) {
    if (fileName.includes(fileUniv)) {
      return csvUniv;
    }
  }

  // 캠퍼스 매핑 (파일명 → CSV 대학명)
  const campusMapping = {
    '서울': '',           // 연세대(서울) → 연세대
    '원주': '(미래)',     // 연세대(원주) → 연세대(미래)
    '미래': '(미래)',
    '수원': '(수원)',     // 경기대(수원) → 경기대(수원)
    '천안': '(천안)',
    '세종': '(세종)',
  };

  // 파일명에서 캠퍼스 추출: 대학명(캠퍼스) - 대학명 바로 뒤에 붙은 것만
  const campusMatch = fileName.match(new RegExp(`^${baseUnivName}\\(([^)]+)\\)`));
  if (campusMatch) {
    const campus = campusMatch[1];
    const suffix = campusMapping[campus];
    if (suffix !== undefined) {
      return baseUnivName + suffix;
    }
    // 알려진 캠퍼스만 처리, 아니면 무시
  }

  return baseUnivName;
}

/**
 * 단일 파일 처리
 */
async function processFile(filePath, csvUnivName) {
  const ext = path.extname(filePath).toLowerCase();
  const fileName = path.basename(filePath);

  console.log(`\n${'='.repeat(50)}`);
  console.log(`파일: ${fileName}`);
  console.log(`CSV 대학명: ${csvUnivName}`);

  // 타겟 조회
  const allTargets = getUniversityTargets(csvUnivName);
  const totalTargets = Object.values(allTargets).reduce((sum, arr) => sum + arr.length, 0);

  console.log(`총 타겟: ${totalTargets}개`);
  for (const [type, targets] of Object.entries(allTargets)) {
    console.log(`  ${type}: ${targets.length}개`);
    targets.forEach(t => console.log(`    - ${t.전형명}_${t.학과}`));
  }

  if (totalTargets === 0) {
    console.log('타겟이 없습니다. 스킵.');
    return 0;
  }

  // 데이터 추출 - 모든 파일 Claude로 처리 (복잡한 레이아웃 대응)
  let extractedData;
  if (ext === '.xlsx' || ext === '.xls') {
    // XLSX를 텍스트로 변환 후 Claude에게 전송
    console.log('\nXLSX → Claude API 호출 중...\n');
    const xlsxText = getAllXlsxSheets(filePath);
    extractedData = await extractWithClaudeText(xlsxText, csvUnivName, allTargets);
  } else {
    extractedData = await extractWithClaude(filePath, csvUnivName, allTargets);
  }

  // CSV 업데이트
  console.log('\n=== CSV 업데이트 ===');
  let totalUpdated = 0;

  const isFlat = !extractedData['학생부'] && !extractedData['실기'];

  for (const type of ['학생부', '실기']) {
    const data = isFlat ? extractedData : extractedData[type];
    if (data && Object.keys(data).length > 0) {
      const count = updateCsv(type, csvUnivName, data);
      totalUpdated += count;
    }
  }

  console.log(`완료! ${totalUpdated}개 레코드 업데이트됨`);
  return totalUpdated;
}

async function main() {
  const universityName = process.argv[2];
  const forceFlag = process.argv.includes('--force');

  if (!universityName) {
    console.log('사용법: node extract-susi.js <대학명> [--force]');
    console.log('예시: node extract-susi.js 경기대');
    console.log('  --force: 이미 데이터가 있어도 강제 추출');
    process.exit(1);
  }

  // 이미 데이터가 있는지 확인 (--force 플래그가 없을 때만)
  if (!forceFlag && checkUniversityHasData(universityName)) {
    console.log(`${universityName}: 이미 데이터가 있습니다. 스킵. (강제 추출: --force)`);
    process.exit(0);
  }

  // 파일 찾기
  const files = fs.readdirSync(PDF_DIR).map(f => f.normalize('NFC'));

  // 대학명 변형 (한글/영문 변환 포함)
  const univVariants = [universityName, universityName + '학교', universityName.replace('대', '대학교')];
  // 역방향 매핑 추가 (에리카 → ERICA)
  for (const [fileUniv, csvUniv] of Object.entries(FILE_NAME_MAPPING)) {
    if (csvUniv === universityName) {
      univVariants.push(fileUniv);
    }
  }

  // 캠퍼스명 추출 (예: 상명대(천안) → 천안)
  const campusMatch = universityName.match(/\(([^)]+)\)$/);
  const campusName = campusMatch ? campusMatch[1] : null;
  const baseUnivName = campusName ? universityName.replace(/\([^)]+\)$/, '') : universityName;

  let matched = files.filter(f => {
    let hasUniv = univVariants.some(v => f.includes(v));
    // 캠퍼스명이 있는 경우: 기본 대학명 + 캠퍼스명 둘 다 포함되어야 함
    // 예: 상명대(천안) → 파일에 상명대와 (천안) 또는 _(천안) 포함
    if (!hasUniv && campusName) {
      const hasCampus = f.includes(`(${campusName})`) || f.includes(`_(${campusName})`);
      hasUniv = f.includes(baseUnivName) && hasCampus;
    }
    const hasValidExt = f.endsWith('.pdf') || f.endsWith('.jpg') || f.endsWith('.png') || f.endsWith('.xlsx') || f.endsWith('.xls');

    // 수시 파일 조건:
    // 1. 수시_정시 (통합 파일) - 둘 다 포함
    // 2. 수시만 포함 (정시 미포함)
    // 3. 입시결과/전형결과만 (수시/정시 미포함)
    const isCombined = f.includes('수시') && f.includes('정시');  // 수시_정시_입시결과
    const isSusiOnly = f.includes('수시') && !f.includes('정시'); // 수시_입시결과
    const isGeneral = (f.includes('입시결과') || f.includes('전형결과')) && !f.includes('정시');

    return hasUniv && hasValidExt && (isCombined || isSusiOnly || isGeneral);
  });

  // 경쟁률 파일 제외
  matched = matched.filter(f => !f.includes('경쟁률'));

  if (matched.length === 0) {
    console.log(`수시 파일을 찾을 수 없습니다: ${universityName}`);
    process.exit(1);
  }

  console.log(`매칭된 파일: ${matched.length}개`);
  matched.forEach(f => console.log(`  - ${f}`));

  // 각 파일 처리
  let grandTotal = 0;
  for (const fileName of matched) {
    const filePath = path.join(PDF_DIR, fileName);
    const csvUnivName = getCsvUniversityName(fileName, universityName);
    const count = await processFile(filePath, csvUnivName);
    grandTotal += count;
  }

  console.log(`\n${'='.repeat(50)}`);
  console.log(`전체 완료! 총 ${grandTotal}개 레코드 업데이트됨`);
}

main().catch(console.error);
