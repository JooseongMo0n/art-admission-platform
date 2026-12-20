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

// 동덕여대 2025 수시 학생부교과우수자 데이터 (PDF 9페이지에서 추출)
const dongdukData = {
  '큐레이터학전공': { competition: '5.7', average: '2.4' },
  '커뮤니케이션콘텐츠전공': { competition: '5.6', average: '2.3' },
  '문화예술경영전공': { competition: '5.1', average: '2.4' }
};

// CSV 읽기
const csvContent = fs.readFileSync(CSV_PATH, 'utf-8');
const { headers, data } = parseCSV(csvContent.replace(/^\uFEFF/, ''));

// 동덕여대 데이터 업데이트
let updatedCount = 0;
for (const row of data) {
  if (row['대학'] === '동덕여대' && row['전형명'].includes('학생부교과우수자')) {
    const dept = row['모집단위'];
    const match = dongdukData[dept];
    if (match) {
      if (match.competition && !row['경쟁률']) row['경쟁률'] = match.competition;
      if (match.average && !row['합격선_평균']) row['합격선_평균'] = match.average;
      updatedCount++;
      console.log('동덕여대 ' + dept + ': 경쟁률=' + match.competition + ', 평균=' + match.average);
    }
  }
}

// CSV 저장
const output = generateCSV(headers, data);
fs.writeFileSync(CSV_PATH, '\uFEFF' + output, 'utf-8');
console.log('\n동덕여대 업데이트 완료: ' + updatedCount + '건');
