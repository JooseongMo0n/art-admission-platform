/**
 * 진학사 경쟁률 크롤링 스크립트
 * addon.jinhakapply.com에서 대학별 경쟁률 데이터를 수집
 *
 * 사람처럼 자연스러운 요청 패턴 사용:
 * - 페이지 조회: 2~8초 랜덤 딜레이
 * - 10~20개 요청마다 15~60초 휴식
 * - 세션당 최대 50개 요청 후 장시간 휴식
 */
require('dotenv').config();
const axios = require('axios');
const cheerio = require('cheerio');
const prisma = require('../src/utils/prisma');

// ========================================
// 사람 같은 딜레이 패턴
// ========================================

/**
 * 페이지 조회 간 딜레이 (2~8초)
 * 실제 사람이 페이지 읽는 시간 시뮬레이션
 */
function getPageViewDelay() {
  return Math.floor(Math.random() * 6000) + 2000; // 2000~8000ms
}

/**
 * 짧은 휴식 딜레이 (15~60초)
 * 10~20개 요청마다 한 번
 */
function getShortBreakDelay() {
  return Math.floor(Math.random() * 45000) + 15000; // 15~60초
}

/**
 * 긴 휴식 딜레이 (2~5분)
 * 50개 요청마다 한 번
 */
function getLongBreakDelay() {
  return Math.floor(Math.random() * 180000) + 120000; // 2~5분
}

function delay(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

// ========================================
// seed-universities.js 기반 대학 목록
// ========================================

const TARGET_UNIVERSITIES = [
  "가천대학교", "강남대학교", "강원대학교", "건국대학교", "건양대학교",
  "경기대학교", "경남대학교", "경동대학교", "경북대학교", "경상국립대학교",
  "경성대학교", "경일대학교", "경희대학교", "계명대학교", "고려대학교",
  "고신대학교", "광주대학교", "광주여자대학교", "국립강릉원주대학교",
  "국립공주대학교", "국립군산대학교", "국립목포대학교", "국립순천대학교",
  "국립창원대학교", "국립한밭대학교", "국민대학교", "극동대학교",
  "단국대학교", "대구가톨릭대학교", "대구대학교", "대구예술대학교",
  "대구한의대학교", "대전대학교", "대진대학교", "덕성여자대학교",
  "동국대학교", "동덕여자대학교", "동명대학교", "동서대학교", "동아대학교",
  "동양대학교", "동의대학교", "명지대학교", "목원대학교", "배재대학교",
  "백석대학교", "부경대학교", "부산대학교", "삼육대학교", "상명대학교",
  "상지대학교", "서경대학교", "서울과학기술대학교", "서울대학교",
  "서울시립대학교", "서울여자대학교", "서원대학교", "성균관대학교",
  "성신여자대학교", "세명대학교", "세종대학교", "세한대학교", "수원대학교",
  "숙명여자대학교", "순천향대학교", "신라대학교", "신한대학교",
  "연세대학교", "영남대학교", "영산대학교", "예원예술대학교", "용인대학교",
  "우송대학교", "울산대학교", "원광대학교", "이화여자대학교", "인제대학교",
  "인천가톨릭대학교", "인천대학교", "인하대학교", "전남대학교", "전북대학교",
  "전주대학교", "제주대학교", "조선대학교", "중부대학교", "중앙대학교",
  "청주대학교", "추계예술대학교", "충남대학교", "충북대학교", "평택대학교",
  "한경국립대학교", "한국공학대학교", "한국교원대학교", "한남대학교",
  "한서대학교", "한성대학교", "한세대학교", "한양대학교", "협성대학교",
  "호남대학교", "호서대학교", "홍익대학교"
];

// 이미 발견된 대학 코드 (웹 검색으로 확인된 것들)
// URL 패턴: https://addon.jinhakapply.com/RatioV1/RatioH/Ratio{코드}.html
const DISCOVERED_CODES = {
  // 기존 발견 코드
  "가천대학교": "10190551",
  "동국대학교": "10550471",
  "동아대학교": "10591271",
  "목원대학교": "10670581",
  "조선대학교": "11300511",
  "한국항공대학교": "11540831",
  "한동대학교": "11570461",
  "한신대학교": "11630321",
  "한국교통대학교": "30150431",
  "경상국립대학교": "10170791",
  "한국공학대학교": "30170421",

  // 웹 검색으로 새로 발견한 코드
  "연세대학교": "11080231",
  "한양대학교": "11640021",
  "한양대학교_에리카": "11650561",
  "서강대학교": "12050121",
  "성신여자대학교": "1209151",
  "숙명여자대학교": "10980041",
  "숭실대학교": "1101871",
  "명지대학교": "10650061",
  "서울과학기술대학교": "30090041",
  "서울시립대학교": "1084631",
  "서경대학교": "1081291",
  "세종대학교": "1095601",
  "한국외국어대학교": "11510091",
  "가톨릭대학교": "10030221",
  "강원대학교": "3007271",
  "한라대학교": "1158511",
  "서울여자대학교": "10860661",
  "한경국립대학교": "30161041",

  // 2차 웹 검색으로 발견한 코드
  "수원대학교": "10970351",
  "청주대학교": "1137541",
  "호남대학교": "11690391",
  "성균관대학교": "10920501",
  "신라대학교": "11020451",

  // 3차 웹 검색으로 발견한 코드 (2026.01.01)
  "건양대학교": "10100581",
  "경기대학교": "1012251",
  "경남대학교": "10130451",
  "경동대학교": "10140291",
  "경일대학교": "10200401",
  "광주대학교": "11780141",
  "국립강릉원주대학교": "10060361",
  "국립공주대학교": "10280671",
  "국립군산대학교": "10350481",
  "국립목포대학교": "10690091",
  "부경대학교": "10720271",
  "국립순천대학교": "10990311",
  "국립창원대학교": "11350471",
  "대구가톨릭대학교": "10460711",
  "대구대학교": "10440611",
  "대구한의대학교": "10160641",
  "대전대학교": "10500681",
  "대진대학교": "1051331",
  "덕성여자대학교": "10530541",
  "동명대학교": "30050521",
  "동서대학교": "10570311",
  "동의대학교": "10610041",
  "배재대학교": "1071501",
  "서원대학교": "10880441",
  "용인대학교": "1114361",
  "우송대학교": "30110061",
  "원광대학교": "1117671",
  "인제대학교": "1121511",
  "전남대학교": "11260371",
  "전북대학교": "11270181",
  "전주대학교": "1128591",
  "제주대학교": "11290081",
  "중부대학교": "11310691",
  "추계예술대학교": "11390051",
  "한국교원대학교": "11480301",
  "한남대학교": "11560631",
  "한서대학교": "11600691",
  "한성대학교": "11940141",
  "신한대학교": "11870451",
  "영산대학교": "30100251",

  // 수동 추가 (웹검색 미발견)
  "삼육대학교": "10760611",
  "목원대학교": "10670681"
};

// ========================================
// 크롤링 함수
// ========================================

/**
 * 경쟁률 페이지 HTML 가져오기
 */
async function fetchRatioPage(code) {
  const url = `https://addon.jinhakapply.com/RatioV1/RatioH/Ratio${code}.html`;

  try {
    const response = await axios.get(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
        'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,image/apng,*/*;q=0.8',
        'Accept-Language': 'ko-KR,ko;q=0.9,en-US;q=0.8,en;q=0.7',
        'Accept-Encoding': 'gzip, deflate, br',
        'Connection': 'keep-alive',
        'Upgrade-Insecure-Requests': '1',
        'Cache-Control': 'max-age=0'
      },
      timeout: 15000
    });

    return response.data;
  } catch (error) {
    if (error.response?.status === 404) {
      return null;
    }
    throw error;
  }
}

/**
 * HTML에서 대학명 추출
 */
function extractUniversityName($) {
  const title = $('title').text().trim();
  // "가천대학교 경쟁률 서비스" -> "가천대학교"
  const match = title.match(/^(.+?)\s*경쟁률/);
  if (match) {
    return match[1].trim();
  }
  // 대안: 공백 기준 첫 단어
  const words = title.split(/\s+/);
  if (words.length > 0 && words[0].includes('대학')) {
    return words[0];
  }
  return title;
}

/**
 * HTML에서 전형 유형 추출 (수시/정시)
 */
function extractAdmissionType($) {
  const title = $('title').text();
  if (title.includes('정시')) return '정시';
  if (title.includes('수시')) return '수시';
  return '수시';
}

/**
 * HTML에서 연도 추출
 */
function extractYear($) {
  const title = $('title').text();
  const match = title.match(/(\d{4})학년도/);
  return match ? parseInt(match[1]) : 2026;
}

/**
 * HTML에서 경쟁률 테이블 파싱
 * tableRatio3 클래스 = 학과별 상세 데이터
 * 구조: 계열 | 모집단위 | 모집인원 | 지원인원 | 경쟁률
 */
function parseRatioTable($) {
  const results = [];

  // select 옵션에서 전형명 매핑 추출
  // <option value="418"> 논술 전형</option> -> { "418": "논술 전형" }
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
    const divId = $div.attr('id'); // "SelType418"

    // div ID에서 전형 코드 추출
    const typeCode = divId ? divId.replace('SelType', '') : null;
    const currentAdmissionType = typeCode ? admissionTypeMap[typeCode] : null;

    // tableRatio3 = 학과별 상세 테이블
    $div.find('table.tableRatio3').each((tableIndex, table) => {
      const $table = $(table);
      let currentCategory = null; // 현재 계열

      $table.find('tr').each((rowIndex, row) => {
        if (rowIndex === 0) return; // 헤더 스킵

        const cells = $(row).find('td');
        if (cells.length === 0) return;

        // 셀 데이터 추출
        const cellData = [];
        cells.each((i, td) => {
          cellData.push({
            text: $(td).text().trim().replace(/,/g, ''), // 콤마 제거
            rowspan: parseInt($(td).attr('rowspan')) || 1,
            hasUnitClass: $(td).hasClass('unit')
          });
        });

        // 계열 업데이트 (rowspan이 있는 첫번째 셀)
        if (cellData[0] && cellData[0].rowspan > 1 && cellData[0].hasUnitClass) {
          currentCategory = cellData[0].text;
        }

        // 모집단위(학과) 찾기 - unit 클래스가 있는 셀
        let department = null;
        let quota = null;
        let applicants = null;
        let ratio = null;

        for (let i = 0; i < cellData.length; i++) {
          const cell = cellData[i];
          const text = cell.text;

          // 경쟁률 (예: "41.57 : 1" -> 41.57)
          const ratioMatch = text.match(/^([\d.]+)\s*:\s*1$/);
          if (ratioMatch) {
            ratio = parseFloat(ratioMatch[1]);
            continue;
          }

          // 숫자만 (모집인원, 지원인원)
          if (/^\d+$/.test(text)) {
            const num = parseInt(text);
            if (quota === null) {
              quota = num;
            } else if (applicants === null) {
              applicants = num;
            }
            continue;
          }

          // 학과명 (unit 클래스이고 한글 포함)
          if (cell.hasUnitClass && /[가-힣]/.test(text) && text.length > 1) {
            // 계열명이 아닌 경우만
            if (!/(계열|소계|합계|총계)$/.test(text)) {
              department = text;
            }
          }
        }

        // 유효한 데이터만 추가
        if (department && ratio !== null && ratio > 0) {
          results.push({
            category: currentCategory || '기타',
            department,
            admissionType: currentAdmissionType,
            quota,
            applicants,
            competitionRatio: ratio
          });
        }
      });
    });
  });

  return results;
}

/**
 * 대학 코드 탐색 (브루트포스)
 * 기본 코드 + 일반적인 전형 코드 조합
 */
async function discoverUniversityCode(baseCode, maxAttempts = 20) {
  const suffixes = [
    '0401', '0501', '0511', '0521', '0551', '0561', '0581',
    '0601', '0611', '0621', '0641', '0661', '0671',
    '0701', '0711', '0751', '0761',
    '0801', '0831', '0841', '0851',
    '1021', '1041', '1051', '1271'
  ];

  for (let i = 0; i < Math.min(suffixes.length, maxAttempts); i++) {
    const code = baseCode + suffixes[i];
    const html = await fetchRatioPage(code);

    if (html) {
      console.log(`  → 코드 발견: ${code}`);
      return { code, html };
    }

    // 사람 같은 딜레이
    await delay(getPageViewDelay());
  }

  return null;
}

/**
 * 단일 대학 크롤링
 */
async function crawlUniversity(univName) {
  console.log(`\n[${univName}] 크롤링 시작...`);

  // 이미 알려진 코드가 있는지 확인
  let code = DISCOVERED_CODES[univName];
  let html = null;

  if (code) {
    console.log(`  → 알려진 코드 사용: ${code}`);
    html = await fetchRatioPage(code);
  }

  if (!html) {
    console.log(`  → 코드 탐색 중...`);
    // 대학명에서 기본 코드 추정 (추후 개선 필요)
    // 일단 null 반환
    return null;
  }

  const $ = cheerio.load(html);
  const extractedName = extractUniversityName($);
  const admissionType = extractAdmissionType($);
  const year = extractYear($);
  const ratioData = parseRatioTable($);

  console.log(`  → 추출된 대학: ${extractedName}`);
  console.log(`  → 전형: ${year}학년도 ${admissionType}`);
  console.log(`  → 학과 수: ${ratioData.length}개`);

  return {
    code,
    universityName: extractedName || univName,
    admissionType,
    year,
    ratioData
  };
}

/**
 * DB에 경쟁률 데이터 업데이트
 */
async function updateCompetitionRatios(result) {
  if (!result || !result.ratioData || result.ratioData.length === 0) {
    return 0;
  }

  // 대학 찾기 (부분 매칭)
  const searchName = result.universityName.replace(/\(.*\)/, '').trim();
  const university = await prisma.university.findFirst({
    where: {
      OR: [
        { name: searchName },
        { name: { contains: searchName } }
      ]
    }
  });

  if (!university) {
    console.log(`  → DB에 대학 없음: ${result.universityName}`);
    return 0;
  }

  let updated = 0;

  for (const data of result.ratioData) {
    // 해당 학과의 Cutline 찾아서 경쟁률 업데이트
    const updateResult = await prisma.cutline.updateMany({
      where: {
        universityId: university.id,
        department: {
          name: { contains: data.department.substring(0, 10) }
        },
        year: result.year
      },
      data: {
        competitionRatio: data.competitionRatio
      }
    });

    if (updateResult.count > 0) {
      updated += updateResult.count;
    } else {
      // Cutline이 없으면 새로 생성
      const department = await prisma.department.findFirst({
        where: {
          universityId: university.id,
          name: { contains: data.department.substring(0, 10) }
        }
      });

      if (department) {
        await prisma.cutline.create({
          data: {
            universityId: university.id,
            departmentId: department.id,
            year: result.year,
            admissionType: result.admissionType,
            competitionRatio: data.competitionRatio,
            admissionQuota: data.quota,
            hasPracticalExam: false
          }
        });
        updated++;
      }
    }
  }

  return updated;
}

/**
 * 메인: 알려진 코드만 크롤링
 */
async function crawlKnownCodes() {
  console.log('===========================================');
  console.log('진학사 경쟁률 크롤링 시작 (알려진 코드만)');
  console.log('===========================================\n');

  const results = [];
  let requestCount = 0;
  const shortBreakInterval = Math.floor(Math.random() * 10) + 10; // 10~20

  for (const [univName, code] of Object.entries(DISCOVERED_CODES)) {
    requestCount++;

    try {
      const result = await crawlUniversity(univName);
      if (result) {
        results.push(result);
      }
    } catch (error) {
      console.error(`  → 에러: ${error.message}`);
    }

    // 사람 같은 딜레이
    const pageDelay = getPageViewDelay();
    console.log(`  → ${(pageDelay / 1000).toFixed(1)}초 대기...`);
    await delay(pageDelay);

    // 주기적 휴식
    if (requestCount % shortBreakInterval === 0) {
      const breakDelay = getShortBreakDelay();
      console.log(`\n☕ 잠시 휴식 (${(breakDelay / 1000).toFixed(0)}초)...\n`);
      await delay(breakDelay);
    }
  }

  console.log('\n===========================================');
  console.log(`총 ${results.length}개 대학 크롤링 완료`);
  console.log('===========================================');

  return results;
}

/**
 * 테스트: 단일 페이지
 */
async function testSinglePage(code = '10190551') {
  console.log(`=== 단일 페이지 테스트 (코드: ${code}) ===\n`);

  const html = await fetchRatioPage(code);
  if (!html) {
    console.log('페이지를 찾을 수 없습니다.');
    return;
  }

  const $ = cheerio.load(html);
  const univName = extractUniversityName($);
  const admissionType = extractAdmissionType($);
  const year = extractYear($);
  const ratioData = parseRatioTable($);

  console.log(`대학: ${univName}`);
  console.log(`전형: ${year}학년도 ${admissionType}`);
  console.log(`학과 수: ${ratioData.length}개\n`);

  if (ratioData.length > 0) {
    console.log('=== 샘플 데이터 (상위 15개) ===');
    console.table(ratioData.slice(0, 15));
  }
}

/**
 * 메인
 */
async function main() {
  const args = process.argv.slice(2);
  const command = args[0] || 'help';

  try {
    switch (command) {
      case 'test':
        const code = args[1] || '10190551';
        await testSinglePage(code);
        break;

      case 'crawl':
        const crawlResults = await crawlKnownCodes();
        console.log('\n결과 요약:');
        let totalDepts = 0;
        for (const r of crawlResults) {
          console.log(`  ${r.universityName}: ${r.ratioData.length}개 학과`);
          totalDepts += r.ratioData.length;
        }
        console.log(`\n총 ${totalDepts}개 학과 데이터 수집`);
        break;

      case 'save':
        console.log('크롤링 후 DB 저장을 시작합니다...\n');
        const saveResults = await crawlKnownCodes();

        console.log('\n=== DB 저장 중 ===');
        let totalUpdated = 0;
        for (const result of saveResults) {
          const updated = await updateCompetitionRatios(result);
          console.log(`${result.universityName}: ${updated}개 업데이트`);
          totalUpdated += updated;
        }
        console.log(`\n총 ${totalUpdated}개 레코드 업데이트 완료`);
        break;

      default:
        console.log('진학사 경쟁률 크롤러\n');
        console.log('사용법:');
        console.log('  node crawl-jinhaksa-ratio.js test [코드]  - 단일 페이지 테스트');
        console.log('  node crawl-jinhaksa-ratio.js crawl        - 알려진 코드 크롤링');
        console.log('  node crawl-jinhaksa-ratio.js save         - 크롤링 후 DB 저장');
        console.log('\n예시:');
        console.log('  node crawl-jinhaksa-ratio.js test 10190551');
    }
  } catch (error) {
    console.error('실행 오류:', error);
  } finally {
    await prisma.$disconnect();
  }
}

main();
