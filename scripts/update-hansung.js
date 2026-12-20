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

// 한성대 2025 수시 교과우수/지역균형 데이터 (PDF 1페이지에서 추출)
// 환산등급 50% Cut, 70% Cut 데이터
const hansungData = {
  // 교과우수 주간
  '크리에이티브인문학부': { competition: '970.57', highest: '2.42', lowest: '2.50' }, // 주간
  '크리에이티브인문학부_야': { competition: '960.73', highest: '2.96', lowest: '3.02' }, // 야간
  '미래융합사회과학대학': { competition: '969.02', highest: '2.55', lowest: '2.62' }, // 주간
  '미래융합사회과학대학_야': { competition: '961.13', highest: '2.89', lowest: '2.94' }, // 야간
  '글로벌패션산업학부': { competition: '972.08', highest: '2.31', lowest: '2.40' }, // 주간
  '글로벌패션산업학부_야': { competition: '959.26', highest: '3.04', lowest: '3.20' }, // 야간
  'IT공과대학': { competition: '971.48', highest: '2.43', lowest: '2.46' }, // 주간
  'IT공과대학_야': { competition: '962.61', highest: '2.75', lowest: '2.94' }, // 야간
  '상상력인재학부': { competition: '971.20', highest: '2.43', lowest: '2.50' }, // 주간
  '문학문화콘텐츠학과': { competition: '972.44', highest: '2.34', lowest: '2.45' }, // 주간
  '문학문화콘텐츠학과_야': { competition: '962.26', highest: '2.89', lowest: '2.96' }, // 야간
  'AI응용학과': { competition: '968.89', highest: '2.55', lowest: '2.58' }, // 주간
  'AI응용학과_야': { competition: '956.67', highest: '3.10', lowest: '3.11' }, // 야간
  '융합보안학과': { competition: '967.50', highest: '2.63', lowest: '2.67' }, // 주간
  // 지역균형 주간
  '크리에이티브인문학부_지역': { competition: '957.17', highest: '3.14', lowest: '3.28' },
  '미래융합사회과학대학_지역': { competition: '950.29', highest: '3.35', lowest: '3.40' },
  '글로벌패션산업학부_지역': { competition: '969.16', highest: '2.54', lowest: '2.54' },
  '뷰티디자인메니지먼트학과': { competition: '953.76', highest: '2.80', lowest: '2.80' },
  'IT공과대학_지역': { competition: '963.60', highest: '2.78', lowest: '2.86' },
  '상상력인재학부_지역': { competition: '961.92', highest: '2.87', lowest: '2.94' },
  '문학문화콘텐츠학과_지역': { competition: '961.70', highest: '2.88', lowest: '2.91' },
  '미래모빌리티학과': { competition: '959.16', highest: '2.98', lowest: '3.04' }
};

// CSV용 데이터 (학과명 매칭용) - 교과우수 전형
const hansungDataSimple = {
  '글로벌패션산업학부': { competition: '12', average: '2.31', lowest: '2.40' },
  '상상력인재학부': { competition: '56', average: '2.43', lowest: '2.50' }
};

// 지역균형 전형
const hansungDataJiyeok = {
  '글로벌패션산업학부': { competition: '1', average: '2.54', lowest: '2.54' },
  '뷰티디자인메니지먼트학과': { competition: '4', average: '2.80', lowest: '2.80' },
  '상상력인재학부': { competition: '103', average: '2.87', lowest: '2.94' }
};

// CSV 읽기
const csvContent = fs.readFileSync(CSV_PATH, 'utf-8');
const { headers, data } = parseCSV(csvContent.replace(/^\uFEFF/, ''));

// 한성대 데이터 업데이트
let updatedCount = 0;
for (const row of data) {
  if (row['대학'] === '한성대') {
    const dept = row['모집단위'];
    const type = row['전형명'];
    let match = null;

    // 교과우수 전형
    if (type.includes('교과우수')) {
      match = hansungDataSimple[dept];
    }
    // 지역균형 전형
    else if (type.includes('지역균형')) {
      match = hansungDataJiyeok[dept];
    }

    if (match) {
      if (match.competition && !row['경쟁률']) row['경쟁률'] = match.competition;
      if (match.average && !row['합격선_평균']) row['합격선_평균'] = match.average;
      if (match.lowest && !row['합격선_최저']) row['합격선_최저'] = match.lowest;
      updatedCount++;
      console.log('한성대 ' + type + ' ' + dept + ': 경쟁률=' + (match.competition || '-') + ', 평균=' + (match.average || '-') + ', 최저=' + (match.lowest || '-'));
    }
  }
}

// CSV 저장
const output = generateCSV(headers, data);
fs.writeFileSync(CSV_PATH, '\uFEFF' + output, 'utf-8');
console.log('\n한성대 업데이트 완료: ' + updatedCount + '건');
