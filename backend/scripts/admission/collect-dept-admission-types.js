/**
 * 학과별 전형유형 데이터 수집
 * 진학사/유웨이 경쟁률 크롤러를 활용하여 학과-전형 매핑 생성
 *
 * 사용법:
 *   node scripts/collect-dept-admission-types.js         # 전체 수집
 *   node scripts/collect-dept-admission-types.js test    # 테스트 (1개 대학만)
 */
require('dotenv').config();
const axios = require('axios');
const cheerio = require('cheerio');
const iconv = require('iconv-lite');
const fs = require('fs');
const path = require('path');
const { normalizeType, extractUniqueTypes } = require('./utils/admissionTypeMapper');

// ========================================
// 딜레이 함수
// ========================================

function getPageViewDelay() {
  return Math.floor(Math.random() * 5000) + 2000; // 2~7초
}

function delay(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

// ========================================
// 진학사 대학 코드 (crawl-jinhaksa-ratio.js에서 가져옴)
// ========================================

const JINHAKSA_CODES = {
  "가천대학교": "10190551",
  "건양대학교": "10100581",
  "경기대학교": "1012251",
  "경남대학교": "10130451",
  "경동대학교": "10140291",
  "경일대학교": "10200401",
  "경상국립대학교": "10170791",
  "광주대학교": "11780141",
  "국립강릉원주대학교": "10060361",
  "국립공주대학교": "10280671",
  "국립군산대학교": "10350481",
  "국립목포대학교": "10690091",
  "국립순천대학교": "10990311",
  "국립창원대학교": "11350471",
  "대구가톨릭대학교": "10460711",
  "대구대학교": "10440611",
  "대구한의대학교": "10160641",
  "대전대학교": "10500681",
  "대진대학교": "1051331",
  "덕성여자대학교": "10530541",
  "동국대학교": "10550471",
  "동명대학교": "30050521",
  "동서대학교": "10570311",
  "동아대학교": "10591271",
  "동의대학교": "10610041",
  "명지대학교": "10650061",
  "목원대학교": "10670681",
  "배재대학교": "1071501",
  "부경대학교": "10720271",
  "삼육대학교": "10760611",
  "서경대학교": "1081291",
  "서울과학기술대학교": "30090041",
  "서울시립대학교": "1084631",
  "서울여자대학교": "10860661",
  "서원대학교": "10880441",
  "성균관대학교": "10920501",
  "성신여자대학교": "1209151",
  "세종대학교": "1095601",
  "수원대학교": "10970351",
  "숙명여자대학교": "10980041",
  "신라대학교": "11020451",
  "신한대학교": "11870451",
  "연세대학교": "11080231",
  "영산대학교": "30100251",
  "용인대학교": "1114361",
  "우송대학교": "30110061",
  "원광대학교": "1117671",
  "인제대학교": "1121511",
  "전남대학교": "11260371",
  "전북대학교": "11270181",
  "전주대학교": "1128591",
  "제주대학교": "11290081",
  "조선대학교": "11300511",
  "중부대학교": "11310691",
  "청주대학교": "1137541",
  "추계예술대학교": "11390051",
  "한경국립대학교": "30161041",
  "한국공학대학교": "30170421",
  "한국교원대학교": "11480301",
  "한국외국어대학교": "11510091",
  "한남대학교": "11560631",
  "한서대학교": "11600691",
  "한성대학교": "11940141",
  "한양대학교": "11640021",
  "호남대학교": "11690391"
};

// ========================================
// 유웨이 대학 코드 (crawl-uway-ratio.js에서 가져옴)
// ========================================

const UWAY_CODES = {
  "고려대학교": "Sl5KOGB9YTlKZiUmOiZKI2ZUZg==",
  "중앙대학교": "Sl5KOjhMSmYlJjomSi1mVGY=",
  "경희대학교": "Sl5KOnw5SnJXOi9KLWZUZg==",
  "동덕여자대학교": "Sl5KOTpWcldhVkpmJSY6JkojZlRm",
  "한림대학교": "Sl5KTWJDQzh8SnJXOi9KLWZUZg==",
  "가톨릭관동대학교": "Sl5KOjlMSiZgfWFoSi1mVGY=",
  "강남대학교": "Sl5KTThXclc4OUpmJSY6JkojZlRm",
  "경성대학교": "Sl5KJjlKZiUmOiZKLWZUZg==",
  "고신대학교": "Sl5KVyUmYTlKclc6L0ojZlRm",
  "광주여자대학교": "Sl5KOk45SmYlJjomSiNmVGY=",
  "극동대학교": "Sl5KOlY5SmYlJjomSiNmVGY=",
  "대구예술대학교": "Sl5KOjgwSmYlJjomSiNmVGY=",
  "백석대학교": "Sl5KOkJKZiUmOiZKLWZUZg==",
  "세명대학교": "SmZKclc6Yk1gJkpmclc6L0ojZlRm",
  "순천향대학교": "Sl5KfEwmSiZgfWFoSi1mVGY=",
  "영남대학교": "Sl5KOmJKclc6L0ojZlRm",
  "울산대학교": "Sl5KVzgmQzpKZiUmOiZKLWZUZg==",
  "평택대학교": "Sl5KOjBpSmYlJjomSiNmVGY=",
  "한세대학교": "Sl5KJWAmVzh8SmYlJjomSi1mVGY=",
  "협성대학교": "Sl5Kclc6Jmk6YnxKclc6L0ojZlRm",
  "상지대학교": "Sl5KJS9yVzgmSmYlJjomSi1mVGY="
};

// ========================================
// 진학사 크롤링 함수
// ========================================

async function fetchJinhaksaPage(code) {
  const url = `https://addon.jinhakapply.com/RatioV1/RatioH/Ratio${code}.html`;

  try {
    const response = await axios.get(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36',
        'Accept': 'text/html,application/xhtml+xml',
        'Accept-Language': 'ko-KR,ko;q=0.9'
      },
      timeout: 15000
    });
    return response.data;
  } catch (error) {
    if (error.response?.status === 404) return null;
    throw error;
  }
}

/**
 * 편입학 페이지인지 확인
 */
function isTransferPage($) {
  let transferCount = 0;
  let totalCount = 0;

  $('select#selType option').each((i, opt) => {
    const text = $(opt).text().trim();
    const value = $(opt).attr('value');
    if (value && value !== '0') {
      totalCount++;
      if (text.includes('편입')) transferCount++;
    }
  });

  // 모든 전형이 편입학이면 true
  return totalCount > 0 && transferCount === totalCount;
}

/**
 * 수시/정시 구분
 */
function getAdmissionPeriod(typeName) {
  if (!typeName) return '수시';
  const t = typeName.toLowerCase();

  // 정시 키워드
  if (t.includes('가군') || t.includes('나군') || t.includes('다군') ||
      t.includes('정시') || t.includes('수능')) {
    return '정시';
  }

  return '수시';
}

/**
 * 테이블 헤더 분석해서 컬럼 인덱스 파악
 */
function analyzeTableHeader($table, $) {
  const headers = [];
  $table.find('tr').first().find('th, td').each((i, cell) => {
    headers.push($(cell).text().trim());
  });

  return {
    headers,
    deptIndex: headers.findIndex(h => h.includes('모집단위') || h.includes('학과')),
    typeIndex: headers.findIndex(h => h === '전형' || h === '전형명'),
    hasTypeColumn: headers.some(h => h === '전형' || h === '전형명')
  };
}

function parseJinhaksaTable($) {
  const results = [];

  // 편입학 페이지면 스킵
  if (isTransferPage($)) {
    return { skip: true, reason: '편입학 페이지', data: [] };
  }

  // select 옵션에서 전형명 매핑 추출
  const admissionTypeMap = {};
  $('select#selType option').each((i, opt) => {
    const value = $(opt).attr('value');
    const text = $(opt).text().trim();
    if (value && value !== '0') {
      admissionTypeMap[value] = text;
    }
  });

  // SelType으로 시작하는 div에서 전형명 추출 후 테이블 파싱
  $('div[id^="SelType"]').each((divIndex, div) => {
    const $div = $(div);
    const divId = $div.attr('id');
    const typeCode = divId ? divId.replace('SelType', '') : null;
    const currentAdmissionType = typeCode ? admissionTypeMap[typeCode] : null;

    // 수시/정시 구분
    const period = getAdmissionPeriod(currentAdmissionType);

    $div.find('table.tableRatio3').each((tableIndex, table) => {
      const $table = $(table);

      // 헤더 분석
      const headerInfo = analyzeTableHeader($table, $);

      $table.find('tr').each((rowIndex, row) => {
        if (rowIndex === 0) return; // 헤더 스킵

        const cells = $(row).find('td');
        if (cells.length === 0) return;

        let department = null;
        let rowAdmissionType = currentAdmissionType;

        // 테이블에 '전형' 컬럼이 있으면 해당 컬럼에서 전형명 추출 (건양대 케이스)
        if (headerInfo.hasTypeColumn && headerInfo.typeIndex >= 0) {
          const typeCell = $(cells[headerInfo.typeIndex]);
          if (typeCell.length && typeCell.hasClass('unit')) {
            const typeText = typeCell.text().trim();
            if (typeText && typeText.length > 1) {
              rowAdmissionType = typeText;
            }
          }
        }

        cells.each((i, td) => {
          const $td = $(td);
          const text = $td.text().trim().replace(/,/g, '');

          // 학과명 (unit 클래스이고 한글 포함)
          if ($td.hasClass('unit') && /[가-힣]/.test(text) && text.length > 1) {
            // 계열, 전형명은 제외
            if (!/(계열|소계|합계|총계)$/.test(text) &&
                !text.includes('전형') &&
                !text.includes('[최저]') &&
                !text.includes('[면접]') &&
                !text.includes('[교과]') &&
                !text.includes('[실기]')) {
              if (!department) department = text;
            }
          }
        });

        if (department && rowAdmissionType) {
          results.push({
            department,
            admissionType: rowAdmissionType,
            period
          });
        }
      });
    });
  });

  return { skip: false, data: results };
}

async function crawlJinhaksa(univName, code) {
  console.log(`  [진학사] ${univName} 크롤링...`);

  const html = await fetchJinhaksaPage(code);
  if (!html) {
    console.log(`    → 페이지 없음`);
    return { skip: true, reason: '페이지 없음', data: [] };
  }

  const $ = cheerio.load(html);
  const result = parseJinhaksaTable($);

  if (result.skip) {
    console.log(`    → 스킵: ${result.reason}`);
    return result;
  }

  console.log(`    → ${result.data.length}개 학과-전형 매핑 수집`);
  return result;
}

// ========================================
// 유웨이 크롤링 함수
// ========================================

async function fetchUwayPage(code) {
  const url = `https://ratio.uwayapply.com/${code}`;

  try {
    const response = await axios.get(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36',
        'Accept': 'text/html,application/xhtml+xml'
      },
      timeout: 15000,
      responseType: 'arraybuffer'
    });

    let html;
    try {
      html = iconv.decode(response.data, 'euc-kr');
    } catch (e) {
      html = iconv.decode(response.data, 'utf-8');
    }
    return html;
  } catch (error) {
    if (error.response?.status === 404) return null;
    throw error;
  }
}

function parseUwayTable($) {
  const results = [];

  // 편입학 체크 (유웨이도 편입 페이지가 있을 수 있음)
  const pageTitle = $('title').text().trim();
  if (pageTitle.includes('편입')) {
    return { skip: true, reason: '편입학 페이지', data: [] };
  }

  $('table').each((tableIndex, table) => {
    const $table = $(table);

    // 헤더에서 전형 컬럼 찾기
    const headers = [];
    $table.find('thead th, tr:first-child th').each((i, th) => {
      headers.push($(th).text().trim());
    });

    const admissionTypeIdx = headers.findIndex(h => h.includes('전형') && !h.includes('요소'));

    $table.find('tbody tr, tr').each((rowIndex, row) => {
      if (rowIndex === 0 && $(row).find('th').length > 0) return;

      const cells = $(row).find('td');
      if (cells.length === 0) return;

      let department = null;
      let admissionType = null;

      cells.each((i, cell) => {
        const text = $(cell).text().trim();

        // 전형명 컬럼
        if (admissionTypeIdx >= 0 && i === admissionTypeIdx) {
          admissionType = text;
          return;
        }

        // 학과명 (한글 포함, 계열/합계 제외)
        if (/[가-힣]/.test(text) && text.length > 1) {
          if (!/(계열|소계|합계|총계|전형|모집)$/.test(text) && !department) {
            department = text;
          }
        }
      });

      if (department) {
        const period = getAdmissionPeriod(admissionType);
        results.push({
          department,
          admissionType: admissionType || '미분류',
          period
        });
      }
    });
  });

  return { skip: false, data: results };
}

async function crawlUway(univName, code) {
  console.log(`  [유웨이] ${univName} 크롤링...`);

  const html = await fetchUwayPage(code);
  if (!html) {
    console.log(`    → 페이지 없음`);
    return { skip: true, reason: '페이지 없음', data: [] };
  }

  const $ = cheerio.load(html);
  const result = parseUwayTable($);

  if (result.skip) {
    console.log(`    → 스킵: ${result.reason}`);
    return result;
  }

  console.log(`    → ${result.data.length}개 학과-전형 매핑 수집`);
  return result;
}

// ========================================
// 메인 수집 함수
// ========================================

async function collectAll(testMode = false) {
  console.log('===========================================');
  console.log('학과별 전형유형 데이터 수집 시작');
  console.log('수시/정시 구분 포함, 편입학 제외');
  console.log('===========================================\n');

  const result = {};
  let requestCount = 0;
  let skippedCount = 0;

  /**
   * 데이터 집계 헬퍼 함수
   * result 구조: { 대학: { 학과: { 수시: [...], 정시: [...] } } }
   */
  function aggregateData(univName, items) {
    if (!result[univName]) result[univName] = {};

    for (const item of items) {
      const dept = item.department;
      const type = normalizeType(item.admissionType);
      const period = item.period || '수시';

      if (!type) continue;

      if (!result[univName][dept]) {
        result[univName][dept] = { 수시: [], 정시: [] };
      }

      if (!result[univName][dept][period].includes(type)) {
        result[univName][dept][period].push(type);
      }
    }
  }

  // 진학사 크롤링
  console.log('=== 진학사 크롤링 ===\n');
  const jinhaksaCodes = testMode
    ? { "가천대학교": "10190551", "동국대학교": "10550471", "경기대학교": "1012251" } // 테스트용 (경기대=편입 테스트)
    : JINHAKSA_CODES;

  for (const [univName, code] of Object.entries(jinhaksaCodes)) {
    try {
      const crawlResult = await crawlJinhaksa(univName, code);

      if (crawlResult.skip) {
        skippedCount++;
      } else if (crawlResult.data.length > 0) {
        aggregateData(univName, crawlResult.data);
      }

      requestCount++;
      if (requestCount % 10 === 0) {
        console.log(`\n--- ${requestCount}개 대학 처리 완료, 잠시 휴식 ---\n`);
        await delay(10000);
      } else {
        await delay(getPageViewDelay());
      }
    } catch (error) {
      console.log(`    → 에러: ${error.message}`);
    }
  }

  // 유웨이 크롤링
  console.log('\n=== 유웨이 크롤링 ===\n');
  const uwayCodes = testMode ? {} : UWAY_CODES;

  for (const [univName, code] of Object.entries(uwayCodes)) {
    // 진학사에서 이미 수집한 대학은 스킵
    if (result[univName] && Object.keys(result[univName]).length > 10) {
      console.log(`  [유웨이] ${univName} - 진학사 데이터 있음, 스킵`);
      continue;
    }

    try {
      const crawlResult = await crawlUway(univName, code);

      if (crawlResult.skip) {
        skippedCount++;
      } else if (crawlResult.data.length > 0) {
        aggregateData(univName, crawlResult.data);
      }

      requestCount++;
      await delay(getPageViewDelay());
    } catch (error) {
      console.log(`    → 에러: ${error.message}`);
    }
  }

  // 결과 저장
  const outputDir = path.resolve(__dirname, '../data');
  if (!fs.existsSync(outputDir)) {
    fs.mkdirSync(outputDir, { recursive: true });
  }

  const outputPath = path.join(outputDir, 'dept-admission-types.json');
  fs.writeFileSync(outputPath, JSON.stringify(result, null, 2), 'utf8');

  // 통계 계산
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

  // 통계 출력
  console.log('\n===========================================');
  console.log('수집 완료');
  console.log('===========================================');
  console.log(`대학 수: ${Object.keys(result).length}개`);
  console.log(`총 학과 수: ${totalDepts}개`);
  console.log(`수시 전형 보유 학과: ${suSiCount}개`);
  console.log(`정시 전형 보유 학과: ${jeongSiCount}개`);
  console.log(`스킵된 페이지 (편입 등): ${skippedCount}개`);
  console.log(`저장 위치: ${outputPath}`);

  // 샘플 출력
  console.log('\n=== 샘플 데이터 (수시/정시 구분) ===');
  const sampleUnivs = Object.keys(result).slice(0, 3);
  for (const univ of sampleUnivs) {
    console.log(`\n${univ}:`);
    const depts = Object.entries(result[univ]).slice(0, 3);
    for (const [dept, types] of depts) {
      const suSiTypes = types.수시?.join(', ') || '없음';
      const jeongSiTypes = types.정시?.join(', ') || '없음';
      console.log(`  ${dept}:`);
      console.log(`    [수시] ${suSiTypes}`);
      console.log(`    [정시] ${jeongSiTypes}`);
    }
  }

  return result;
}

// ========================================
// 메인
// ========================================

async function main() {
  const args = process.argv.slice(2);
  const testMode = args.includes('test');

  if (testMode) {
    console.log('*** 테스트 모드 (1개 대학만) ***\n');
  }

  try {
    await collectAll(testMode);
  } catch (error) {
    console.error('실행 오류:', error);
    process.exit(1);
  }
}

main();
