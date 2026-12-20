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

// 홍익대 2025 수시 학교장추천자 전형 데이터 (PDF에서 추출)
// 서울캠퍼스 - 교과등급 평균, 70%
const hongikData = {
  // 서울캠퍼스 학교장추천자
  '서울캠퍼스자율전공(자연·예능)': { competition: '8.07', average: '1.81', lowest: '1.87' },
  '서울캠퍼스자율전공(인문·예능)': { competition: '10.76', average: '1.72', lowest: '1.79' },
  '서울캠퍼스자율전공_자연.예능': { competition: '8.07', average: '1.81', lowest: '1.87' },
  '서울캠퍼스자율전공_인문.예능': { competition: '10.76', average: '1.72', lowest: '1.79' },
  '전자·전기공학부': { competition: '6.50', average: '1.80', lowest: '1.84' },
  '신소재·화공시스템공학부': { competition: '5.42', average: '1.86', lowest: '1.88' },
  '컴퓨터공학과': { competition: '8.14', average: '1.88', lowest: '1.92' },
  '산업·데이터공학과': { competition: '8.09', average: '1.95', lowest: '2.00' },
  '기계·시스템디자인공학과': { competition: '6.95', average: '1.95', lowest: '2.00' },
  '건설환경공학과': { competition: '15.13', average: '1.96', lowest: '1.93' },
  '건축학부 건축학전공(5년제)': { competition: '8.57', average: '1.53', lowest: '1.48' },
  '건축학부 실내건축학전공': { competition: '12.00', average: '2.02', lowest: '2.12' },
  '도시공학과': { competition: '7.50', average: '1.82', lowest: '1.91' },
  '수학교육과': { competition: '9.00', average: '1.78', lowest: '1.83' },
  '국어교육과': { competition: '10.40', average: '2.03', lowest: '2.06' },
  '영어교육과': { competition: '11.20', average: '1.95', lowest: '2.01' },
  '역사교육과': { competition: '8.75', average: '2.26', lowest: '2.16' },
  '교육학과': { competition: '13.20', average: '2.34', lowest: '2.23' },
  '경영학부': { competition: '8.78', average: '1.94', lowest: '2.04' },
  '영어영문학과': { competition: '10.80', average: '2.09', lowest: '2.09' },
  '독어독문학과': { competition: '14.50', average: '2.10', lowest: '2.10' },
  '불어불문학과': { competition: '19.50', average: '2.02', lowest: '2.07' },
  '국어국문학과': { competition: '16.00', average: '2.02', lowest: '2.04' },
  '법학부': { competition: '8.42', average: '2.03', lowest: '2.07' },
  '경제학부': { competition: '10.71', average: '1.91', lowest: '1.84' },
  '예술학과': { competition: '21.50', average: '2.06', lowest: '2.11' },
  // 세종캠퍼스 교과우수자
  '세종캠퍼스자율전공(자연·예능)': { competition: '3.75', average: '3.75', lowest: '4.08' },
  '세종캠퍼스자율전공(인문·예능)': { competition: '4.46', average: '2.95', lowest: '3.20' },
  '과학기술대학 자율전공': { competition: '5.00', average: '4.18', lowest: '4.27' },
  '전자전기융합공학과': { competition: '4.50', average: '4.51', lowest: '4.56' },
  '소프트웨어융합학과': { competition: '4.11', average: '4.31', lowest: '4.69' },
  '나노신소재학과': { competition: '3.08', average: '4.42', lowest: '4.52' },
  '건축공학부': { competition: '5.31', average: '3.79', lowest: '4.15' },
  '기계정보공학과': { competition: '3.36', average: '4.44', lowest: '4.48' },
  '조선해양공학과': { competition: '7.10', average: '4.98', lowest: '5.09' },
  '바이오화학공학과': { competition: '3.92', average: '4.28', lowest: '4.56' },
  '게임학부 게임소프트웨어전공(공학계)': { competition: '4.80', average: '4.08', lowest: '3.93' },
  '상경학부': { competition: '4.75', average: '4.13', lowest: '4.35' },
  '광고홍보학부': { competition: '9.58', average: '3.35', lowest: '3.46' },
  // 미술우수자 전형
  '동양화과': { competition: '6.05', average: '3.02', lowest: '3.42' },
  '회화과': { competition: '5.32', average: '2.83', lowest: '3.21' },
  '판화과': { competition: '6.39', average: '3.42', lowest: '3.47' },
  '조소과': { competition: '6.78', average: '4.32', lowest: '4.91' },
  '디자인학부': { competition: '6.40', average: '1.87', lowest: '2.05' },
  '금속조형디자인과': { competition: '7.73', average: '3.17', lowest: '3.26' },
  '도예·유리과': { competition: '7.47', average: '3.39', lowest: '3.61' },
  '목조형가구학과': { competition: '7.93', average: '3.12', lowest: '3.21' },
  '섬유미술·패션디자인과': { competition: '7.33', average: '2.37', lowest: '2.31' },
  '미술대학자율전공': { competition: '7.27', average: '2.22', lowest: '2.44' },
  '디자인컨버전스학부': { competition: '5.85', average: '3.57', lowest: '3.87' },
  '영상애니메이션학부': { competition: '7.32', average: '3.17', lowest: '3.45' },
  '게임학부 게임그래픽디자인전공(미술계)': { competition: '6.24', average: '4.29', lowest: '4.60' }
};

// CSV 읽기
const csvContent = fs.readFileSync(CSV_PATH, 'utf-8');
const { headers, data } = parseCSV(csvContent.replace(/^\uFEFF/, ''));

// 홍익대 데이터 업데이트
let updatedCount = 0;
for (const row of data) {
  if (row['대학'] === '홍익대' || row['대학'] === '홍익대(세종)') {
    const dept = row['모집단위'];
    let match = hongikData[dept];

    // 자율전공 매칭 시도
    if (!match) {
      // 서울캠퍼스자율전공_인문.예능 -> 서울캠퍼스자율전공(인문·예능)
      const normalizedDept = dept
        .replace(/_/g, '(')
        .replace(/\./g, '·')
        .replace(/예능$/, '예능)');
      match = hongikData[normalizedDept];
    }

    if (match) {
      // 이미 값이 있으면 덮어쓰기 (홍익대 데이터가 더 정확함)
      if (match.competition) row['경쟁률'] = match.competition;
      if (match.average) row['합격선_평균'] = match.average;
      if (match.lowest) row['합격선_최저'] = match.lowest;
      updatedCount++;
      console.log(row['대학'] + ' ' + dept + ': 경쟁률=' + match.competition + ', 평균=' + match.average + ', 최저=' + match.lowest);
    }
  }
}

// CSV 저장
const output = generateCSV(headers, data);
fs.writeFileSync(CSV_PATH, '\uFEFF' + output, 'utf-8');
console.log('\n홍익대 업데이트 완료: ' + updatedCount + '건');
