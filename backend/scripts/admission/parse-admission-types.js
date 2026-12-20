/**
 * 입학전형 유형별 선발 결과 엑셀 파싱
 * - 수시/정시 모집인원 0인 건 제외
 * - seed 대학 기준 필터링
 */
const XLSX = require('xlsx');
const path = require('path');
const fs = require('fs');

// seed 대학 목록
const seedUniversities = [
  '가천대학교', '가톨릭관동대학교', '강남대학교', '강원대학교', '건국대학교', '건양대학교', '경기대학교', '경남대학교', '경동대학교', '경북대학교', '경상국립대학교', '경성대학교', '경일대학교', '경희대학교', '경희대학교_국제', '계명대학교', '고려대학교', '고신대학교', '광주대학교', '광주여자대학교', '국립강릉원주대학교', '국립경북대학교', '국립공주대학교', '국립군산대학교', '국립목포대학교', '국립부경대학교', '국립순천대학교', '국립창원대학교', '국립한국교통대학교', '국립한밭대학교', '국민대학교', '극동대학교', '남서울대학교', '단국대학교', '대구가톨릭대학교', '대구대학교', '대구예술대학교', '대구한의대학교', '대전대학교', '대진대학교', '덕성여자대학교', '동국대학교', '동덕여자대학교', '동명대학교', '동서대학교', '동아대학교', '동양대학교', '동의대학교', '명지대학교', '목원대학교', '배재대학교', '백석대학교', '부산대학교', '삼육대학교', '상명대학교', '상지대학교', '서경대학교', '서울과학기술대학교', '서울대학교', '서울시립대학교', '서울여자대학교', '서원대학교', '선문대학교', '성균관대학교', '성신여자대학교', '세명대학교', '세종대학교', '세한대학교', '수원대학교', '숙명여자대학교', '순천향대학교', '신경주대학교', '신라대학교', '신한대학교', '연세대학교', '영남대학교', '영산대학교', '예원예술대학교', '용인대학교', '우송대학교', '울산대학교', '원광대학교', '을지대학교', '이화여자대학교', '인제대학교', '인천가톨릭대학교', '인천대학교', '인하대학교', '전남대학교', '전북대학교', '전주대학교', '제주대학교', '조선대학교', '중부대학교', '중앙대학교', '청운대학교', '청주대학교', '추계예술대학교', '충남대학교', '충북대학교', '평택대학교', '한경국립대학교', '한국공학대학교', '한국교원대학교', '한국예술종합학교', '한국전통문화대학교', '한남대학교', '한라대학교', '한서대학교', '한성대학교', '한세대학교', '한양대학교', '한양대학교_에리카', '협성대학교', '호남대학교', '호서대학교', '홍익대학교'
];

// 대학명 매칭 함수 (엑셀의 대학명 → seed 대학명)
function matchUniversity(excelName) {
  // 공백, 괄호 등 정리
  const cleaned = excelName.trim().replace(/\s+/g, '');

  for (const seedUniv of seedUniversities) {
    const seedCleaned = seedUniv.replace(/\s+/g, '');

    // 정확히 일치
    if (cleaned === seedCleaned) return seedUniv;

    // seed가 엑셀명에 포함 (예: 가천대학교 in 가천대학교(글로벌))
    if (cleaned.includes(seedCleaned.replace('_', ''))) return seedUniv;

    // 특수 케이스 매칭
    const specialCases = {
      '한양대학교(ERICA)': '한양대학교_에리카',
      '경희대학교(국제)': '경희대학교_국제',
      '강릉원주대학교': '국립강릉원주대학교',
      '공주대학교': '국립공주대학교',
      '군산대학교': '국립군산대학교',
      '목포대학교': '국립목포대학교',
      '부경대학교': '국립부경대학교',
      '순천대학교': '국립순천대학교',
      '창원대학교': '국립창원대학교',
      '한국교통대학교': '국립한국교통대학교',
      '한밭대학교': '국립한밭대학교',
      '경북대학교': '국립경북대학교'
    };

    for (const [excelPattern, seedName] of Object.entries(specialCases)) {
      if (cleaned.includes(excelPattern.replace(/\s+/g, ''))) return seedName;
    }
  }

  return null;
}

// 메인 파싱 함수
async function parseAdmissionTypes() {
  const excelPath = path.resolve(__dirname, '../../docs/fromsheet/입학전형_유형별_선발_결과.xlsx');

  console.log('=== 입학전형 유형별 선발 결과 파싱 ===\n');
  console.log(`파일: ${excelPath}`);

  const wb = XLSX.readFile(excelPath);
  const sheet = wb.Sheets[wb.SheetNames[0]];
  const data = XLSX.utils.sheet_to_json(sheet, { header: 1 });

  console.log(`총 행 수: ${data.length}`);

  // 컬럼 인덱스 (5행부터 데이터)
  const COL = {
    기준연도: 0,
    학교종류: 1,
    설립구분: 2,
    지역: 3,
    상태: 4,
    학교: 5,
    정원구분: 6,
    전형유형: 7,
    전형명_대: 8,
    전형명_중: 9,
    전형명_소: 10,
    수시_모집인원: 11,
    수시_등록인원: 12,
    수시_등록률: 13,
    정시_모집인원: 14,
    정시_등록인원: 15,
    정시_등록률: 16
  };

  // 결과 저장
  const results = {};
  let matchedCount = 0;
  let totalRows = 0;

  // 데이터 파싱 (6행부터 = index 5)
  for (let i = 5; i < data.length; i++) {
    const row = data[i];
    if (!row || row.length === 0) continue;

    const 학교 = row[COL.학교];
    if (!학교) continue;

    totalRows++;

    // seed 대학 매칭
    const matchedUniv = matchUniversity(학교);
    if (!matchedUniv) continue;

    const 수시모집 = Number(row[COL.수시_모집인원]) || 0;
    const 정시모집 = Number(row[COL.정시_모집인원]) || 0;

    // 모집인원 0인 건 제외
    if (수시모집 === 0 && 정시모집 === 0) continue;

    matchedCount++;

    // 결과 구조화
    if (!results[matchedUniv]) {
      results[matchedUniv] = {
        학교명: matchedUniv,
        엑셀명: 학교,
        지역: row[COL.지역],
        설립구분: row[COL.설립구분],
        수시: [],
        정시: []
      };
    }

    const 전형정보 = {
      정원구분: row[COL.정원구분],
      전형유형: row[COL.전형유형],
      전형명_대: row[COL.전형명_대],
      전형명_중: row[COL.전형명_중],
      전형명_소: row[COL.전형명_소]
    };

    if (수시모집 > 0) {
      results[matchedUniv].수시.push({
        ...전형정보,
        모집인원: 수시모집,
        등록인원: Number(row[COL.수시_등록인원]) || 0,
        등록률: Number(row[COL.수시_등록률]) || 0
      });
    }

    if (정시모집 > 0) {
      results[matchedUniv].정시.push({
        ...전형정보,
        모집인원: 정시모집,
        등록인원: Number(row[COL.정시_등록인원]) || 0,
        등록률: Number(row[COL.정시_등록률]) || 0
      });
    }
  }

  // 통계
  console.log(`\n=== 파싱 결과 ===`);
  console.log(`총 데이터 행: ${totalRows}`);
  console.log(`매칭된 대학 수: ${Object.keys(results).length}개`);
  console.log(`매칭된 전형 수: ${matchedCount}개`);

  // 대학별 전형 수 출력
  console.log('\n=== 대학별 전형 현황 ===');
  const sorted = Object.entries(results).sort((a, b) => a[0].localeCompare(b[0], 'ko'));

  for (const [univ, data] of sorted) {
    console.log(`${univ}: 수시 ${data.수시.length}개, 정시 ${data.정시.length}개`);
  }

  // 샘플 상세 출력 (첫 3개 대학)
  console.log('\n=== 샘플 상세 데이터 ===');
  const sampleUnivs = ['국립목포대학교', '홍익대학교', '서울대학교'];

  for (const univ of sampleUnivs) {
    if (results[univ]) {
      console.log(`\n📌 ${univ}`);
      console.log('수시 전형:');
      results[univ].수시.slice(0, 3).forEach((t, i) => {
        console.log(`  ${i + 1}. ${t.전형유형} > ${t.전형명_중} > ${t.전형명_소} (모집: ${t.모집인원}명)`);
      });
      console.log('정시 전형:');
      results[univ].정시.slice(0, 3).forEach((t, i) => {
        console.log(`  ${i + 1}. ${t.전형유형} > ${t.전형명_중} > ${t.전형명_소} (모집: ${t.모집인원}명)`);
      });
    }
  }

  // JSON 파일로 저장
  const outputPath = path.resolve(__dirname, '../../docs/fromsheet/parsed_admission_types.json');
  fs.writeFileSync(outputPath, JSON.stringify(results, null, 2), 'utf8');
  console.log(`\n✅ 결과 저장: ${outputPath}`);

  return results;
}

parseAdmissionTypes().catch(console.error);
