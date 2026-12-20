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

// 상명대 2025 수시 고교추천전형 데이터 (PDF 1페이지에서 추출)
// 학생부교과 - 고교추천전형 데이터 (경쟁률, 평균, 최저)
const sangmyungData = {
  // 자유전공 계열
  '자유전공(인문사회계열)': { competition: '7.78', average: '2.91', lowest: '3.21' },
  '자유전공(경영경제계열)': { competition: '7.83', average: '2.98', lowest: '3.35' },
  '자유전공(IT계열)': { competition: '8.05', average: '2.94', lowest: '3.15' },
  '자유전공(이공계열)': { competition: '7.00', average: '2.75', lowest: '2.96' },
  '자유전공(예체능계열)': { competition: '7.00', average: '3.24', lowest: '3.55' },
  // 일반 학과
  '역사콘텐츠전공': { competition: '5.33', average: '2.80', lowest: '3.11' },
  '지적재산권전공': { competition: '11.00', average: '2.98', lowest: '3.25' },
  '문헌정보학전공': { competition: '5.00', average: '3.04', lowest: '4.13' },
  '한일문화콘텐츠전공': { competition: '9.00', average: '2.98', lowest: '3.20' },
  '공간환경학부': { competition: '7.29', average: '2.79', lowest: '2.95' },
  '행정학부': { competition: '7.50', average: '2.80', lowest: '3.08' },
  '가족복지학과': { competition: '8.00', average: '2.82', lowest: '3.12' },
  '경제금융학부': { competition: '8.10', average: '2.71', lowest: '2.95' },
  '경영학부': { competition: '12.00', average: '2.68', lowest: '2.88' },
  '글로벌경영학과': { competition: '8.00', average: '2.88', lowest: '3.19' },
  '국가안보학과': { competition: '7.79', average: '3.99', lowest: '4.69' },
  '국어교육과': { competition: '4.58', average: '2.77', lowest: '3.12' },
  '영어교육과': { competition: '5.36', average: '2.48', lowest: '2.83' },
  '교육학과': { competition: '8.13', average: '2.78', lowest: '3.17' },
  '수학교육과': { competition: '8.33', average: '3.19', lowest: '2.51' },
  '휴먼지능정보공학전공': { competition: '7.68', average: '2.83', lowest: '2.99' },
  '핀테크전공·빅데이터융합전공·스마트생산전공': { competition: '8.08', average: '2.88', lowest: '3.03' },
  '컴퓨터과학전공': { competition: '8.14', average: '2.76', lowest: '3.02' },
  '전기공학전공': { competition: '4.40', average: '2.95', lowest: '3.77' },
  '게임전공': { competition: '5.29', average: '2.87', lowest: '3.04' },
  '생명공학전공': { competition: '6.29', average: '2.35', lowest: '2.81' },
  '화학에너지공학전공': { competition: '6.86', average: '2.56', lowest: '2.65' },
  '화공신소재전공': { competition: '6.29', average: '2.42', lowest: '2.53' },
  '식품영양학전공': { competition: '5.20', average: '2.90', lowest: '3.56' },
  '의류학전공': { competition: '7.80', average: '2.64', lowest: '2.98' },
  '애니메이션전공': { competition: '14.17', average: '2.37', lowest: '2.56' },
  '스포츠건강관리전공': { competition: '25.00', average: '3.27', lowest: '4.05' },
  '무용예술전공(한국무용)': { competition: '14.67', average: '5.67', lowest: '7.34' },
  '무용예술전공(현대무용)': { competition: '18.11', average: '5.87', lowest: '7.89' },
  '무용예술전공(발레)': { competition: '12.90', average: '5.63', lowest: '7.29' },
  '조형예술전공': { competition: '15.11', average: '3.49', lowest: '3.88' },
  '생활예술전공': { competition: '32.10', average: '4.80', lowest: '6.60' },
  '음악학부': { competition: '11.78', average: '5.18', lowest: '7.35' }
};

// CSV 읽기
const csvContent = fs.readFileSync(CSV_PATH, 'utf-8');
const { headers, data } = parseCSV(csvContent.replace(/^\uFEFF/, ''));

// 상명대 데이터 업데이트
let updatedCount = 0;
for (const row of data) {
  // 상명대(서울) 고교추천 전형
  if (row['대학'] === '상명대' && row['전형명'].includes('고교추천')) {
    const dept = row['모집단위'];
    let match = sangmyungData[dept];

    // 자유전공 매칭
    if (!match) {
      if (dept.includes('자유전공') && dept.includes('인문')) {
        match = sangmyungData['자유전공(인문사회계열)'];
      } else if (dept.includes('자유전공') && dept.includes('이공')) {
        match = sangmyungData['자유전공(이공계열)'];
      } else if (dept.includes('자유전공') && dept.includes('예체능')) {
        match = sangmyungData['자유전공(예체능계열)'];
      }
    }

    if (match) {
      if (match.competition && !row['경쟁률']) row['경쟁률'] = match.competition;
      if (match.average && !row['합격선_평균']) row['합격선_평균'] = match.average;
      if (match.lowest && !row['합격선_최저']) row['합격선_최저'] = match.lowest;
      updatedCount++;
      console.log('상명대 ' + dept + ': 경쟁률=' + match.competition + ', 평균=' + match.average + ', 최저=' + match.lowest);
    }
  }
}

// CSV 저장
const output = generateCSV(headers, data);
fs.writeFileSync(CSV_PATH, '\uFEFF' + output, 'utf-8');
console.log('\n상명대 업데이트 완료: ' + updatedCount + '건');
