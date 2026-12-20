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

// 인하대 2025 수시 입시결과 데이터 (PDF 7페이지, 9페이지에서 추출)
// 학생부종합(인하미래인재 면접형) - 최종등록자 교과등급 50%CUT, 70%CUT
// 학생부교과(지역균형) - 최종등록자 교과등급 50%CUT, 70%CUT

const inhaData = {
  // 인하미래인재(면접형) - 의류디자인학과(일반)
  '의류디자인학과': {
    competition: '23.3',
    average: '3.34',  // 최종등록자 50%CUT
    lowest: '3.35'    // 최종등록자 70%CUT
  },
  '의류디자인학과(일반)': {
    competition: '23.3',
    average: '3.34',
    lowest: '3.35'
  },
  // 디자인테크놀로지학과 - 인하미래인재(면접형)
  '디자인테크놀로지학과': {
    competition: '12.1',
    average: '2.81',
    lowest: '3.02'
  }
};

// 지역균형 전형 데이터
const inhaJiyeokData = {
  '의류디자인학과(일반)': {
    competition: '8.0',
    average: '2.51',  // 50%CUT
    lowest: '2.58'    // 70%CUT
  },
  '의류디자인학과': {
    competition: '8.0',
    average: '2.51',
    lowest: '2.58'
  }
};

// CSV 읽기
const csvContent = fs.readFileSync(CSV_PATH, 'utf-8');
const { headers, data } = parseCSV(csvContent.replace(/^\uFEFF/, ''));

// 인하대 데이터 업데이트
let updatedCount = 0;
for (const row of data) {
  if (row['대학'] === '인하대') {
    const dept = row['모집단위'];
    const type = row['전형명'];
    let match = null;

    // 지역균형 전형
    if (type.includes('지역균형')) {
      match = inhaJiyeokData[dept];
    }
    // 인하미래인재 또는 기타 전형
    else {
      match = inhaData[dept];
    }

    if (match) {
      if (match.competition && !row['경쟁률']) row['경쟁률'] = match.competition;
      if (match.average && !row['합격선_평균']) row['합격선_평균'] = match.average;
      if (match.lowest && !row['합격선_최저']) row['합격선_최저'] = match.lowest;
      updatedCount++;
      console.log('인하대 ' + type + ' ' + dept + ': 경쟁률=' + match.competition + ', 평균=' + match.average + ', 최저=' + match.lowest);
    }
  }
}

// CSV 저장
const output = generateCSV(headers, data);
fs.writeFileSync(CSV_PATH, '\uFEFF' + output, 'utf-8');
console.log('\n인하대 업데이트 완료: ' + updatedCount + '건');
