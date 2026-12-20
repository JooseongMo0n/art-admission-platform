import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// CSV -> JS 대학명 매핑 테이블
// 괄호가 있는 경우: "홍익대(세종)" -> "홍익대학교(세종)"
const universityMap = {
  "가천대": "가천대학교",
  "강남대": "강남대학교",
  "강원대": "강원대학교",
  "건국대": "건국대학교",
  "건국대(글로컬)": "건국대학교(글로컬)",
  "건양대": "건양대학교",
  "경기대": "경기대학교",
  "경기대(수원)": "경기대학교(수원)",
  "경남대": "경남대학교",
  "경동대(양주)": "경동대학교(양주)",
  "경북대": "경북대학교",
  "경상국립대": "경상국립대학교",
  "경성대": "경성대학교",
  "경일대": "경일대학교",
  "경희대": "경희대학교",
  "경희대(국제)": "경희대학교(국제)",
  "계명대": "계명대학교",
  "고려대": "고려대학교",
  "고려대(세종)": "고려대학교(세종)",
  "고신대": "고신대학교",
  "광주대": "광주대학교",
  "광주여대": "광주여자대학교",
  "국립경국대": "국립경북대학교",
  "국립공주대": "국립공주대학교",
  "국립군산대": "국립군산대학교",
  "국립목포대": "국립목포대학교",
  "국립부경대": "부경대학교",
  "국립순천대": "국립순천대학교",
  "국립창원대": "국립창원대학교",
  "국립한밭대": "국립한밭대학교",
  "국민대": "국민대학교",
  "극동대": "극동대학교",
  "남서울대": "남서울대학교",
  "단국대(죽전)": "단국대학교(죽전)",
  "단국대(천안)": "단국대학교(천안)",
  "대구가톨릭대": "대구가톨릭대학교",
  "대구대": "대구대학교",
  "대구예술대": "대구예술대학교",
  "대구한의대": "대구한의대학교",
  "대전대": "대전대학교",
  "대진대": "대진대학교",
  "덕성여대": "덕성여자대학교",
  "동국대": "동국대학교",
  "동국대(경주)": "동국대학교(경주)",
  "동덕여대": "동덕여자대학교",
  "동명대": "동명대학교",
  "동서대": "동서대학교",
  "동아대": "동아대학교",
  "동양대(동두천)": "동양대학교(동두천)",
  "동의대": "동의대학교",
  "명지대": "명지대학교",
  "명지대(용인)": "명지대학교(용인)",
  "목원대": "목원대학교",
  "배재대": "배재대학교",
  "백석대": "백석대학교",
  "부산대": "부산대학교",
  "삼육대": "삼육대학교",
  "상명대": "상명대학교",
  "상명대(천안)": "상명대학교(천안)",
  "상지대": "상지대학교",
  "서경대": "서경대학교",
  "서울과기대": "서울과학기술대학교",
  "서울대": "서울대학교",
  "서울시립대": "서울시립대학교",
  "서울여대": "서울여자대학교",
  "서원대": "서원대학교",
  "성균관대": "성균관대학교",
  "성신여대": "성신여자대학교",
  "세명대": "세명대학교",
  "세종대": "세종대학교",
  "세한대": "세한대학교",
  "수원대": "수원대학교",
  "숙명여대": "숙명여자대학교",
  "순천향대": "순천향대학교",
  "신라대": "신라대학교",
  "신한대": "신한대학교",
  "연세대": "연세대학교",
  "영남대": "영남대학교",
  "영산대": "영산대학교",
  "예원예술대(드림)": "예원예술대학교(드림)",
  "예원예술대(희망)": "예원예술대학교(희망)",
  "용인대": "용인대학교",
  "우송대": "우송대학교",
  "울산대": "울산대학교",
  "원광대": "원광대학교",
  "이화여대": "이화여자대학교",
  "인제대": "인제대학교",
  "인천가톨릭대": "인천가톨릭대학교",
  "인천대": "인천대학교",
  "인하대": "인하대학교",
  "전남대": "전남대학교",
  "전북대": "전북대학교",
  "전주대": "전주대학교",
  "제주대": "제주대학교",
  "조선대": "조선대학교",
  "중부대(고양)": "중부대학교(고양)",
  "중앙대(다빈치)": "중앙대학교(다빈치)",
  "청주대": "청주대학교",
  "추계예술대": "추계예술대학교",
  "충남대": "충남대학교",
  "충북대": "충북대학교",
  "평택대": "평택대학교",
  "한경대": "한경국립대학교",
  "한국공학대": "한국공학대학교",
  "한국교원대": "한국교원대학교",
  "한남대": "한남대학교",
  "한서대": "한서대학교",
  "한성대": "한성대학교",
  "한세대": "한세대학교",
  "한양대(에리카)": "한양대학교(에리카)",
  "협성대": "협성대학교",
  "호남대": "호남대학교",
  "호서대": "호서대학교",
  "홍익대": "홍익대학교",
  "홍익대(세종)": "홍익대학교(세종)"
};

// JS 파일에서 데이터 추출
function extractJsData(filePath) {
  const content = fs.readFileSync(filePath, 'utf8');
  // const extractedCutlinesData = [...] 형태에서 배열 추출
  const match = content.match(/const\s+extractedCutlinesData\s*=\s*(\[[\s\S]*?\]);?\s*$/m);
  if (!match) {
    console.error(`Failed to extract data from ${filePath}`);
    return [];
  }
  try {
    return eval(match[1]);
  } catch (e) {
    console.error(`Failed to parse data from ${filePath}:`, e.message);
    return [];
  }
}

// CSV 파일 파싱
function parseCsv(filePath) {
  const content = fs.readFileSync(filePath, 'utf8');
  const lines = content.trim().split('\n');
  const headers = lines[0].split(',');

  return lines.slice(1).map(line => {
    const values = [];
    let current = '';
    let inQuotes = false;

    for (let i = 0; i < line.length; i++) {
      const char = line[i];
      if (char === '"') {
        inQuotes = !inQuotes;
      } else if (char === ',' && !inQuotes) {
        values.push(current);
        current = '';
      } else {
        current += char;
      }
    }
    values.push(current);

    const row = {};
    headers.forEach((header, i) => {
      row[header.trim()] = values[i] || '';
    });
    return row;
  });
}

// 학과명 정규화 (세부 전공 제거)
function normalizeDepartment(dept) {
  // 공백, 특수문자 제거
  let norm = dept
    .replace(/\s+/g, '')
    .replace(/[·.]/g, '')
    .replace(/[-]/g, '');

  // 언더스코어 뒤의 세부 전공 제거 (예: 애니메이션학과_상상과표현 -> 애니메이션학과)
  // 단, LF_라이프스타일디자인, VD_비주얼디자인 등 접두사 패턴은 유지
  if (norm.includes('_')) {
    const parts = norm.split('_');
    // 첫 부분이 2글자 이하이면 접두사로 간주하여 전체 유지
    if (parts[0].length > 2) {
      norm = parts[0]; // 첫 부분만 사용
    }
  }

  return norm;
}

// 매칭 키 생성 (대학명 + 학과 + 전형유형)
function createMatchKey(university, department, admissionType) {
  const normDept = normalizeDepartment(department);

  const normAdmType = admissionType
    .replace(/\s+/g, '')
    .replace(/[_-]/g, '');

  return `${university}|${normDept}|${normAdmType}`;
}

// JS 데이터를 매핑용 객체로 변환
function createJsDataMap(jsData) {
  const map = {};
  jsData.forEach(item => {
    const key = createMatchKey(item.university, item.departmentName, item.admissionType);
    map[key] = item;
  });
  return map;
}

// 비실기 여부 판단
function isNonPractical(elementRatio) {
  return !elementRatio.includes('실기') ? 'Y' : 'N';
}

// CSV 값 이스케이프
function escapeCSV(value) {
  if (value === null || value === undefined) return '';
  // 줄바꿈 문자를 공백으로 대체
  const str = String(value).replace(/[\r\n]+/g, ' ').trim();
  if (str.includes(',') || str.includes('"')) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

// 메인 함수
function main() {
  const resourcesDir = __dirname;

  // JS 데이터 로드
  console.log('Loading JS data...');
  const gaJs = extractJsData(path.join(resourcesDir, 'cutlines/results/ga/cutlineGa.js'));
  const naJs = extractJsData(path.join(resourcesDir, 'cutlines/results/na/cutlineNa.js'));
  const daJs = extractJsData(path.join(resourcesDir, 'cutlines/results/da/cutlineDa.js'));

  console.log(`Loaded: 가군 ${gaJs.length}, 나군 ${naJs.length}, 다군 ${daJs.length} records from JS`);

  // JS 데이터 매핑
  const gaMap = createJsDataMap(gaJs);
  const naMap = createJsDataMap(naJs);
  const daMap = createJsDataMap(daJs);

  // CSV 데이터 로드
  console.log('Loading CSV data...');
  const gaCsv = parseCsv(path.join(resourcesDir, '정시_가군.csv'));
  const naCsv = parseCsv(path.join(resourcesDir, '정시_나군.csv'));
  const daCsv = parseCsv(path.join(resourcesDir, '정시_다군.csv'));

  console.log(`Loaded: 가군 ${gaCsv.length}, 나군 ${naCsv.length}, 다군 ${daCsv.length} records from CSV`);

  // 중복 제거 (CSV에 중복 데이터 있음)
  function deduplicateCsv(csvData) {
    const seen = new Set();
    return csvData.filter(row => {
      const key = `${row['대학']}|${row['학과']}|${row['전형유형']}`;
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });
  }

  const gaCsvUnique = deduplicateCsv(gaCsv);
  const naCsvUnique = deduplicateCsv(naCsv);
  const daCsvUnique = deduplicateCsv(daCsv);

  console.log(`After dedup: 가군 ${gaCsvUnique.length}, 나군 ${naCsvUnique.length}, 다군 ${daCsvUnique.length}`);

  // 결과 데이터 생성
  const results = [];
  let matchedCount = 0;
  let unmatchedCount = 0;

  function processGroup(csvData, jsMap, groupName) {
    csvData.forEach(row => {
      const csvUniv = row['대학'];
      const jsUniv = universityMap[csvUniv] || csvUniv + '대학교';
      const dept = row['학과'];
      const admType = row['전형유형'];

      // 매칭 키 생성
      const key = createMatchKey(jsUniv, dept, admType);
      const jsData = jsMap[key];

      if (jsData) {
        matchedCount++;
      } else {
        unmatchedCount++;
        // 디버깅: 매칭 실패 케이스 출력 (처음 10개만)
        if (unmatchedCount <= 10) {
          console.log(`Unmatched: ${csvUniv} -> ${jsUniv}, ${dept}, ${admType}`);
        }
      }

      // 결과 행 생성
      const resultRow = {
        '군': groupName,
        '대학명': jsData ? jsData.university : jsUniv,
        '학과': dept,
        '학교별전형명': admType,
        '전형유형': admType,
        '전년도모집인원': jsData ? jsData.lastYearRecruitNumber : '',
        '모집인원': jsData ? jsData.recruitNumber : '',
        '전년도경쟁률': jsData ? jsData.lastYearCompetitionRate : '',
        '전형요소비율': jsData ? jsData.elementRatio : row['전형요소 반영비율'],
        '실기과목': jsData ? (jsData.practicalExamSubject || '') : row['실기과목'],
        '전년도합격생환산점': jsData ? jsData.convertedScore : '',
        '백분위(합격시작)': jsData ? jsData.yellowStartLine : '',
        '백분위(합격평균)': jsData ? jsData.redStartLine : '',
        '영어등급': jsData ? jsData.englishGrade : '',
        '합격생환산점수': '',  // 추가 수집 필요
        '합격단계': '',  // 추가 수집 필요
        '비실기여부': isNonPractical(row['전형요소 반영비율'] || '')
      };

      results.push(resultRow);
    });
  }

  processGroup(gaCsvUnique, gaMap, '가군');
  processGroup(naCsvUnique, naMap, '나군');
  processGroup(daCsvUnique, daMap, '다군');

  console.log(`\nMatching results: ${matchedCount} matched, ${unmatchedCount} unmatched`);

  // CSV 헤더
  const headers = [
    '군', '대학명', '학과', '학교별전형명', '전형유형',
    '전년도모집인원', '모집인원', '전년도경쟁률', '전형요소비율', '실기과목',
    '전년도합격생환산점', '백분위(합격시작)', '백분위(합격평균)', '영어등급',
    '합격생환산점수', '합격단계', '비실기여부'
  ];

  // CSV 파일 생성
  const csvLines = [headers.join(',')];
  results.forEach(row => {
    const line = headers.map(h => escapeCSV(row[h])).join(',');
    csvLines.push(line);
  });

  // UTF-8 BOM 추가
  const BOM = '\uFEFF';
  const outputPath = path.join(resourcesDir, '정시.csv');
  fs.writeFileSync(outputPath, BOM + csvLines.join('\n'), 'utf8');

  console.log(`\nOutput saved to: ${outputPath}`);
  console.log(`Total records: ${results.length}`);
}

main();
