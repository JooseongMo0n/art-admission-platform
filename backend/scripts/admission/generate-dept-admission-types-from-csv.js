/**
 * CSV 파일에서 학과별 전형유형 데이터 생성
 * 크롤링 대신 정확한 CSV 데이터 활용
 *
 * 사용법:
 *   node scripts/generate-dept-admission-types-from-csv.js
 */
const fs = require('fs');
const path = require('path');

// CSV 파일 경로
const CSV_DIR = path.resolve(__dirname, '../../ai/resources');

// CSV 파싱 함수 (간단한 구현)
function parseCSV(content) {
  const lines = content.split('\n').filter(line => line.trim());
  if (lines.length === 0) return [];

  // 헤더 파싱
  const headers = parseCSVLine(lines[0]);

  // 데이터 파싱
  const data = [];
  for (let i = 1; i < lines.length; i++) {
    const values = parseCSVLine(lines[i]);
    if (values.length === 0) continue;

    const row = {};
    headers.forEach((header, idx) => {
      row[header.trim()] = (values[idx] || '').trim();
    });
    data.push(row);
  }

  return data;
}

// CSV 라인 파싱 (쉼표와 따옴표 처리)
function parseCSVLine(line) {
  const result = [];
  let current = '';
  let inQuotes = false;

  for (let i = 0; i < line.length; i++) {
    const char = line[i];

    if (char === '"') {
      inQuotes = !inQuotes;
    } else if (char === ',' && !inQuotes) {
      result.push(current);
      current = '';
    } else {
      current += char;
    }
  }
  result.push(current);

  return result.map(s => s.replace(/^"|"$/g, '').trim());
}

// 대학명 정규화
function normalizeUnivName(name) {
  if (!name) return '';

  // 잘못된 데이터 필터링
  if (name.startsWith('외_') || name.includes('특수교육')) return '';

  let normalized = name.replace(/\s+/g, '');

  // 여대 → 여자대학교
  normalized = normalized.replace(/여대$/, '여자대학교');

  // 대 → 대학교 (여자대학교 제외)
  if (!normalized.endsWith('대학교') && normalized.endsWith('대')) {
    normalized = normalized.replace(/대$/, '대학교');
  }

  return normalized;
}

async function main() {
  console.log('===========================================');
  console.log('CSV에서 학과별 전형유형 데이터 생성');
  console.log('===========================================\n');

  const result = {};

  // 1. 수시_학생부.csv 파싱
  console.log('1. 수시_학생부.csv 파싱...');
  const suSiHakbu = fs.readFileSync(path.join(CSV_DIR, '수시_학생부.csv'), 'utf8');
  const hakbuData = parseCSV(suSiHakbu);
  console.log(`   → ${hakbuData.length}개 레코드`);

  for (const row of hakbuData) {
    const univ = normalizeUnivName(row['대학']);
    const dept = row['모집단위'];
    const type = row['전형명'];

    if (!univ || !dept || !type) continue;

    if (!result[univ]) result[univ] = {};
    if (!result[univ][dept]) result[univ][dept] = { 수시: [], 정시: [] };

    if (!result[univ][dept].수시.includes(type)) {
      result[univ][dept].수시.push(type);
    }
  }

  // 2. 수시_실기.csv 파싱
  console.log('2. 수시_실기.csv 파싱...');
  const suSiSilgi = fs.readFileSync(path.join(CSV_DIR, '수시_실기.csv'), 'utf8');
  const silgiData = parseCSV(suSiSilgi);
  console.log(`   → ${silgiData.length}개 레코드`);

  for (const row of silgiData) {
    const univ = normalizeUnivName(row['대학']);
    const dept = row['모집단위 (대학/학부/학과/전공)'] || row['모집단위'];
    const type = row['전형명'];

    if (!univ || !dept || !type) continue;

    if (!result[univ]) result[univ] = {};
    if (!result[univ][dept]) result[univ][dept] = { 수시: [], 정시: [] };

    if (!result[univ][dept].수시.includes(type)) {
      result[univ][dept].수시.push(type);
    }
  }

  // 3. 정시 CSV 파싱 (가군, 나군, 다군)
  for (const gun of ['가군', '나군', '다군']) {
    console.log(`3. 정시_${gun}.csv 파싱...`);
    const jeongSiPath = path.join(CSV_DIR, `정시_${gun}.csv`);

    if (!fs.existsSync(jeongSiPath)) {
      console.log(`   → 파일 없음`);
      continue;
    }

    const jeongSiCSV = fs.readFileSync(jeongSiPath, 'utf8');
    const jeongSiData = parseCSV(jeongSiCSV);
    console.log(`   → ${jeongSiData.length}개 레코드`);

    for (const row of jeongSiData) {
      const univ = normalizeUnivName(row['대학']);
      const dept = row['학과'] || row['모집단위'];
      const schoolType = row['학교별 전형명'] || row['전형명'] || gun;
      const type = `${gun} ${schoolType}`;

      if (!univ || !dept) continue;

      if (!result[univ]) result[univ] = {};
      if (!result[univ][dept]) result[univ][dept] = { 수시: [], 정시: [] };

      if (!result[univ][dept].정시.includes(type)) {
        result[univ][dept].정시.push(type);
      }
    }
  }

  // 4. 결과 저장
  const outputDir = path.resolve(__dirname, '../data');
  if (!fs.existsSync(outputDir)) {
    fs.mkdirSync(outputDir, { recursive: true });
  }

  const outputPath = path.join(outputDir, 'dept-admission-types.json');
  fs.writeFileSync(outputPath, JSON.stringify(result, null, 2), 'utf8');

  // 5. 통계
  let totalDepts = 0;
  let suSiCount = 0;
  let jeongSiCount = 0;

  for (const univData of Object.values(result)) {
    totalDepts += Object.keys(univData).length;
    for (const deptData of Object.values(univData)) {
      if (deptData.수시 && deptData.수시.length > 0) suSiCount++;
      if (deptData.정시 && deptData.정시.length > 0) jeongSiCount++;
    }
  }

  console.log('\n===========================================');
  console.log('생성 완료');
  console.log('===========================================');
  console.log(`대학 수: ${Object.keys(result).length}개`);
  console.log(`총 학과 수: ${totalDepts}개`);
  console.log(`수시 전형 보유 학과: ${suSiCount}개`);
  console.log(`정시 전형 보유 학과: ${jeongSiCount}개`);
  console.log(`저장 위치: ${outputPath}`);

  // 6. 샘플 출력
  console.log('\n=== 샘플 데이터 ===');
  const sampleUnivs = Object.keys(result).slice(0, 3);
  for (const univ of sampleUnivs) {
    console.log(`\n${univ}:`);
    const depts = Object.entries(result[univ]).slice(0, 3);
    for (const [dept, types] of depts) {
      console.log(`  ${dept}:`);
      console.log(`    [수시] ${types.수시.length > 0 ? types.수시.join(', ') : '없음'}`);
      console.log(`    [정시] ${types.정시.length > 0 ? types.정시.join(', ') : '없음'}`);
    }
  }
}

main().catch(console.error);
