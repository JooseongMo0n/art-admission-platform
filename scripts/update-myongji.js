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

// 명지대 2025 수시 학교장추천 전형 데이터 (PDF 1페이지에서 추출)
const myongjiData = {
  '디지털콘텐츠디자인학과': { competition: '7.00', highest: '2.19', average: '2.48', lowest: '2.71' },
  '자율전공학부(인문)': { competition: '8.67', highest: '1.89', average: '2.46', lowest: '2.27' },
  '자율전공학부(자연)': { competition: '8.82', highest: '2.14', average: '2.40', lowest: '2.52' }
};

// CSV 읽기
const csvContent = fs.readFileSync(CSV_PATH, 'utf-8');
const { headers, data } = parseCSV(csvContent.replace(/^\uFEFF/, ''));

// 명지대 데이터 업데이트
let updatedCount = 0;
for (const row of data) {
  // 명지대 또는 명지대(용인) 학교장추천 전형
  if ((row['대학'] === '명지대' || row['대학'] === '명지대(용인)') && row['전형명'].includes('학교장추천')) {
    const dept = row['모집단위'];
    let match = myongjiData[dept];

    // 자율전공학부 매칭
    if (!match && dept.includes('자율전공학부')) {
      if (dept.includes('인문')) {
        match = myongjiData['자율전공학부(인문)'];
      } else if (dept.includes('자연')) {
        match = myongjiData['자율전공학부(자연)'];
      }
    }

    if (match) {
      if (match.competition && !row['경쟁률']) row['경쟁률'] = match.competition;
      if (match.highest && !row['합격선_최고']) row['합격선_최고'] = match.highest;
      if (match.average && !row['합격선_평균']) row['합격선_평균'] = match.average;
      if (match.lowest && !row['합격선_최저']) row['합격선_최저'] = match.lowest;
      updatedCount++;
      console.log(row['대학'] + ' ' + dept + ': 경쟁률=' + match.competition + ', 최고=' + match.highest + ', 평균=' + match.average + ', 최저=' + match.lowest);
    }
  }
}

// CSV 저장
const output = generateCSV(headers, data);
fs.writeFileSync(CSV_PATH, '\uFEFF' + output, 'utf-8');
console.log('\n명지대 업데이트 완료: ' + updatedCount + '건');
