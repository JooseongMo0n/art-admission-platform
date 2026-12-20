const fs = require('fs');

// CSV 파일 경로
const CSV_PATH = 'ai/resources/수시_학생부.csv';

// CSV 파싱 함수
function parseCSV(content) {
  const lines = content.split('\n');
  const headers = parseCSVLine(lines[0]);
  const data = [];

  for (let i = 1; i < lines.length; i++) {
    if (lines[i].trim()) {
      const values = parseCSVLine(lines[i]);
      const row = {};
      headers.forEach((h, idx) => {
        row[h] = values[idx] || '';
      });
      data.push(row);
    }
  }
  return { headers, data };
}

function parseCSVLine(line) {
  const result = [];
  let current = '';
  let inQuotes = false;

  for (let i = 0; i < line.length; i++) {
    const char = line[i];
    if (char === '"') {
      inQuotes = !inQuotes;
    } else if (char === ',' && !inQuotes) {
      result.push(current.trim());
      current = '';
    } else {
      current += char;
    }
  }
  result.push(current.trim());
  return result;
}

function escapeCSVValue(value) {
  if (value === null || value === undefined) return '';
  const str = String(value);
  if (str.includes(',') || str.includes('"') || str.includes('\n')) {
    return '"' + str.replace(/"/g, '""') + '"';
  }
  return str;
}

function generateCSV(headers, data) {
  const lines = [headers.map(escapeCSVValue).join(',')];
  for (const row of data) {
    const values = headers.map(h => escapeCSVValue(row[h]));
    lines.push(values.join(','));
  }
  return lines.join('\n');
}

// 인천대 2025 수시 입시결과 데이터 (PDF에서 추출)
// 학생부교과(교과성적우수자전형) - 디자인학부 데이터
const incheonData = {
  // 교과성적우수자 전형
  '디자인학부': { competition: '8.70', average: '2.70', lowest: '2.74' },
  // 실기우수자 전형
  '조형예술학부': { competition: '10.29', average: '4.83', lowest: '5.10' },
  '공연예술학과': { competition: '42.82', average: '4.64', lowest: '5.41' }
};

// CSV 읽기
const csvContent = fs.readFileSync(CSV_PATH, 'utf-8');
const { headers, data } = parseCSV(csvContent.replace(/^\uFEFF/, ''));

// 인천대 데이터 업데이트
let updatedCount = 0;
for (const row of data) {
  if (row['대학'] === '인천대') {
    const dept = row['모집단위'];
    const type = row['전형명'];
    let match = incheonData[dept];

    if (match) {
      if (match.competition && !row['경쟁률']) row['경쟁률'] = match.competition;
      if (match.average && !row['합격선_평균']) row['합격선_평균'] = match.average;
      if (match.lowest && !row['합격선_최저']) row['합격선_최저'] = match.lowest;
      updatedCount++;
      console.log('인천대 ' + type + ' ' + dept + ': 경쟁률=' + match.competition + ', 평균=' + match.average + ', 최저=' + match.lowest);
    }
  }
}

// CSV 저장
const output = generateCSV(headers, data);
fs.writeFileSync(CSV_PATH, '\uFEFF' + output, 'utf-8');
console.log('\n인천대 업데이트 완료: ' + updatedCount + '건');
