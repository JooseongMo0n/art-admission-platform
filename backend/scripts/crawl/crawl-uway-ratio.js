/**
 * 유웨이 경쟁률 크롤링 스크립트
 * ratio.uwayapply.com에서 대학별 경쟁률 데이터를 수집
 *
 * 사람처럼 자연스러운 요청 패턴 사용:
 * - 페이지 조회: 3~10초 랜덤 딜레이
 * - 10~20개 요청마다 20~90초 휴식
 */
require('dotenv').config();
const axios = require('axios');
const cheerio = require('cheerio');
const iconv = require('iconv-lite');
const prisma = require('../src/utils/prisma');

// ========================================
// 사람 같은 딜레이 패턴
// ========================================

function getPageViewDelay() {
  return Math.floor(Math.random() * 7000) + 3000; // 3~10초
}

function getShortBreakDelay() {
  return Math.floor(Math.random() * 70000) + 20000; // 20~90초
}

function delay(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

// ========================================
// 유웨이 대학 코드 (웹 검색으로 발견)
// URL 패턴: https://ratio.uwayapply.com/{인코딩된코드}
// ========================================

const UWAY_CODES = {
  // 서울 주요 대학
  "고려대학교": "Sl5KOGB9YTlKZiUmOiZKI2ZUZg==",
  "고려대학교(세종)": "Sl5KcldhL2AmOzhgfWE5SiZgfWFoSi1mVGY=",
  "중앙대학교": "Sl5KOjhMSmYlJjomSi1mVGY=",
  "경희대학교": "Sl5KOnw5SnJXOi9KLWZUZg==",
  "동덕여자대학교": "Sl5KOTpWcldhVkpmJSY6JkojZlRm",

  // 강원/충청
  "강원대학교_유웨이": "Sl5KV2FOclc4OUpmJSY6JkojZlRm",
  "한림대학교": "Sl5KTWJDQzh8SnJXOi9KLWZUZg==",
  "호서대학교_유웨이": "Sl5KYWAmYXxKclc6L0ojZlRm",
  "청운대학교": "Sl5KV2FhTnJXOnxMSmYlJjomSiNmVGY=",

  // 기타
  "서울시립대학교_유웨이": "Sl5KJmE6SmYlJjomSiNmVGY=",
  "한국외국어대학교_유웨이": "Sl5KJmg6fEpmJSY6JkojZlRm",

  // 3차 웹 검색으로 발견한 코드 (2026.01.01)
  "가톨릭관동대학교": "Sl5KOjlMSiZgfWFoSi1mVGY=",
  "강남대학교": "Sl5KTThXclc4OUpmJSY6JkojZlRm",
  "경기대학교": "Sl5KJXJyV2FiOUpmJSY6JkotZlRm",
  "경성대학교": "Sl5KJjlKZiUmOiZKLWZUZg==",
  "고신대학교": "Sl5KVyUmYTlKclc6L0ojZlRm",
  "광주대학교": "Sl5KOi9yVzhOckpyVzovSiNmVGY=",
  "광주여자대학교": "Sl5KOk45SmYlJjomSiNmVGY=",
  "국립강릉원주대학교": "Sl5KOldOckpmJSY6JkojZlRm",
  "국립순천대학교": "Sl5KV2F8TFc6JkpmJSY6JkpmZlRm",
  "극동대학교": "Sl5KOlY5SmYlJjomSiNmVGY=",
  "남서울대학교": "Sl5KQzphYCZNOFdKZiUmOiZKLWZUZg==",
  "대구예술대학교": "Sl5KOjgwSmYlJjomSiNmVGY=",
  "동의대학교": "Sl5KOmBWSmYlJjomSiNmVGY=",
  "배재대학교": "Sl5KOkxpSmYlJjomSi1mVGY=",
  "백석대학교": "Sl5KOkJKZiUmOiZKLWZUZg==",
  "선문대학교": "Sl5KV2FhTVc6JkpmJSY6JkotZlRm",
  "세명대학교": "SmZKclc6Yk1gJkpmclc6L0ojZlRm",
  "순천향대학교": "Sl5KfEwmSiZgfWFoSi1mVGY=",
  "영남대학교": "Sl5KOmJKclc6L0ojZlRm",
  "용인대학교": "SmZKVyVyV2FiSmZyVzovSiNmVGY=",
  "우송대학교": "Sl5KcldhJmFhTkpmJSY6JkotZlRm",
  "울산대학교": "Sl5KVzgmQzpKZiUmOiZKLWZUZg==",
  "원광대학교": "Sl5Kclc4TjlXYU5KZiUmOiZKI2ZUZg==",
  "인제대학교": "Sl5KYC9XJUpmclc6L0ojZlRm",
  "전남대학교": "Sl5KOlcvSmYlJjomSiNmVGY=",
  "전북대학교": "Sl5KOldCL0pmJSY6JkotZlRm",
  "전주대학교": "Sl5KOi9XYWEvSmYlJjomSi1mVGY=",
  "제주대학교": "Sl5KOlc6L2AvSmYlJjomSi1mVGY=",
  "추계예술대학교": "Sl5KYGJyOnxMSmYlJjomSiNmVGY=",
  "평택대학교": "Sl5KOjBpSmYlJjomSiNmVGY=",
  "한성대학교": "Sl5Kclc6Jlc4fEpmJSY6JkojZlRm",
  "한세대학교": "Sl5KJWAmVzh8SmYlJjomSi1mVGY=",
  "협성대학교": "Sl5Kclc6Jmk6YnxKclc6L0ojZlRm",

  // 수동 추가 (웹검색 미발견)
  "상지대학교": "Sl5KJS9yVzgmSmYlJjomSi1mVGY=",
  "한라대학교": "Sl5KOENDOHxKZiUmOiZKLWZUZg=="
};

// ========================================
// 크롤링 함수
// ========================================

/**
 * 유웨이 경쟁률 페이지 HTML 가져오기
 */
async function fetchRatioPage(code) {
  const url = `https://ratio.uwayapply.com/${code}`;

  try {
    const response = await axios.get(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
        'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,image/apng,*/*;q=0.8',
        'Accept-Language': 'ko-KR,ko;q=0.9,en-US;q=0.8,en;q=0.7',
        'Accept-Encoding': 'gzip, deflate, br',
        'Connection': 'keep-alive',
        'Upgrade-Insecure-Requests': '1'
      },
      timeout: 15000,
      responseType: 'arraybuffer'  // 바이너리로 받아서 인코딩 변환
    });

    // EUC-KR로 디코딩 시도, 실패하면 UTF-8
    let html;
    try {
      html = iconv.decode(response.data, 'euc-kr');
    } catch (e) {
      html = iconv.decode(response.data, 'utf-8');
    }

    return html;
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
  // 타이틀에서 추출
  const title = $('title').text().trim();
  const match = title.match(/^(.+?)\s*경/);
  if (match) {
    return match[1].trim();
  }

  // h1, h2에서 추출
  const header = $('h1, h2, .univ-name').first().text().trim();
  if (header) {
    const headerMatch = header.match(/^(.+?)\s*(경쟁률|수시|정시)/);
    if (headerMatch) {
      return headerMatch[1].trim();
    }
  }

  return title.split(' ')[0] || null;
}

/**
 * HTML에서 전형 유형 추출
 */
function extractAdmissionType($) {
  const text = $('body').text();
  if (text.includes('정시모집')) return '정시';
  if (text.includes('수시모집')) return '수시';
  return '수시';
}

/**
 * HTML에서 연도 추출
 */
function extractYear($) {
  const text = $('body').text();
  const match = text.match(/(\d{4})학년도/);
  return match ? parseInt(match[1]) : 2026;
}

/**
 * HTML에서 경쟁률 테이블 파싱
 * 유웨이 테이블 구조에 맞게 파싱
 */
function parseRatioTable($) {
  const results = [];

  $('table').each((tableIndex, table) => {
    const $table = $(table);
    let currentCategory = null;
    let currentAdmissionType = null;

    // 헤더에서 컬럼 인덱스 파악
    const headers = [];
    $table.find('thead th, tr:first-child th').each((i, th) => {
      headers.push($(th).text().trim());
    });

    // 모집단위, 모집인원, 지원인원, 경쟁률 컬럼 찾기
    const colIndex = {
      계열: headers.findIndex(h => h.includes('계열')),
      모집단위: headers.findIndex(h => h.includes('모집단위') || h.includes('학과') || h.includes('전공')),
      전형: headers.findIndex(h => h.includes('전형') && !h.includes('요소')),
      모집인원: headers.findIndex(h => h.includes('모집') && (h.includes('인원') || h.includes('정원'))),
      지원인원: headers.findIndex(h => h.includes('지원') && h.includes('인원')),
      경쟁률: headers.findIndex(h => h.includes('경쟁률'))
    };

    $table.find('tbody tr, tr').each((rowIndex, row) => {
      if (rowIndex === 0 && $(row).find('th').length > 0) return; // 헤더 스킵

      const cells = $(row).find('td');
      if (cells.length === 0) return;

      const getCellText = (index) => {
        if (index < 0 || index >= cells.length) return null;
        return $(cells[index]).text().trim().replace(/,/g, '');
      };

      // 계열 업데이트 (rowspan이 있는 경우)
      const firstCell = $(cells[0]);
      if (firstCell.attr('rowspan')) {
        currentCategory = firstCell.text().trim();
      }

      // 데이터 추출
      let department = null;
      let quota = null;
      let applicants = null;
      let ratio = null;

      cells.each((i, cell) => {
        const text = $(cell).text().trim().replace(/,/g, '');

        // 경쟁률 패턴 (예: "25.67:1", "25.67 : 1")
        const ratioMatch = text.match(/^([\d.]+)\s*:\s*1$/);
        if (ratioMatch) {
          ratio = parseFloat(ratioMatch[1]);
          return;
        }

        // 숫자만 (모집인원, 지원인원)
        if (/^\d+$/.test(text)) {
          const num = parseInt(text);
          if (quota === null) {
            quota = num;
          } else if (applicants === null) {
            applicants = num;
          }
          return;
        }

        // 학과명 (한글 포함)
        if (/[가-힣]/.test(text) && text.length > 1) {
          if (!/(계열|소계|합계|총계|전형|모집)$/.test(text) && !department) {
            department = text;
          }
        }
      });

      if (department && ratio !== null && ratio > 0) {
        results.push({
          category: currentCategory || '기타',
          department,
          quota,
          applicants,
          competitionRatio: ratio
        });
      }
    });
  });

  return results;
}

/**
 * 단일 대학 크롤링
 */
async function crawlUniversity(univName, code) {
  console.log(`\n[${univName}] 크롤링 시작...`);
  console.log(`  → 코드: ${code.substring(0, 20)}...`);

  const html = await fetchRatioPage(code);
  if (!html) {
    console.log(`  → 페이지 없음`);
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
    universityName: extractedName || univName.replace(/_유웨이$/, ''),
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
 * 테스트: 단일 페이지
 */
async function testSinglePage(code) {
  console.log(`=== 유웨이 단일 페이지 테스트 ===\n`);
  console.log(`코드: ${code}\n`);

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
  } else {
    console.log('파싱된 데이터가 없습니다. HTML 구조를 확인해주세요.');
    // HTML 일부 출력 (디버깅용)
    console.log('\n=== HTML 샘플 (테이블 부분) ===');
    console.log($('table').first().html()?.substring(0, 1000) || 'No table found');
  }
}

/**
 * 알려진 코드들 전체 크롤링
 */
async function crawlAllKnown() {
  console.log('==========================================');
  console.log('유웨이 경쟁률 크롤링 시작');
  console.log('==========================================\n');

  const results = [];
  let requestCount = 0;
  const shortBreakInterval = Math.floor(Math.random() * 10) + 10;

  for (const [univName, code] of Object.entries(UWAY_CODES)) {
    requestCount++;

    try {
      const result = await crawlUniversity(univName, code);
      if (result) {
        results.push(result);
      }
    } catch (error) {
      console.error(`  → 에러: ${error.message}`);
    }

    const pageDelay = getPageViewDelay();
    console.log(`  → ${(pageDelay / 1000).toFixed(1)}초 대기...`);
    await delay(pageDelay);

    if (requestCount % shortBreakInterval === 0) {
      const breakDelay = getShortBreakDelay();
      console.log(`\n☕ 잠시 휴식 (${(breakDelay / 1000).toFixed(0)}초)...\n`);
      await delay(breakDelay);
    }
  }

  console.log('\n==========================================');
  console.log(`총 ${results.length}개 대학 크롤링 완료`);
  console.log('==========================================');

  return results;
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
        const code = args[1] || UWAY_CODES["고려대학교"];
        await testSinglePage(code);
        break;

      case 'crawl':
        const crawlResults = await crawlAllKnown();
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
        const saveResults = await crawlAllKnown();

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
        console.log('유웨이 경쟁률 크롤러\n');
        console.log('사용법:');
        console.log('  node crawl-uway-ratio.js test [코드]  - 단일 페이지 테스트');
        console.log('  node crawl-uway-ratio.js crawl        - 알려진 코드 크롤링');
        console.log('  node crawl-uway-ratio.js save         - 크롤링 후 DB 저장');
        console.log('\n예시:');
        console.log('  node crawl-uway-ratio.js test Sl5KOGB9YTlKZiUmOiZKI2ZUZg==');
    }
  } catch (error) {
    console.error('실행 오류:', error);
  } finally {
    await prisma.$disconnect();
  }
}

main();
