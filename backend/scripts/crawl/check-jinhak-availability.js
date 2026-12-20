/**
 * 진학사에서 미확보 대학 입시결과 존재 여부 확인
 * 다운로드 없이 전체 페이지 탐색
 */
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

// 미확보 대학 목록 (수시/정시 둘 다 없는 대학)
const missingUniversities = [
  '강남대학교', '건양대학교', '경기대학교', '경북대학교', '경희대학교_국제',
  '계명대학교', '광주여자대학교', '국립한국교통대학교', '대구예술대학교', '덕성여자대학교',
  '서경대학교', '성균관대학교', '성신여자대학교', '세한대학교', '수원대학교',
  '신경주대학교', '연세대학교', '영남대학교', '예원예술대학교', '용인대학교',
  '우송대학교', '전북대학교', '청주대학교', '추계예술대학교', '한국교원대학교',
  '한국예술종합학교', '한국전통문화대학교', '한양대학교', '한양대학교_에리카',
  '호남대학교', '홍익대학교'
];

// 수시만 있는 대학 (정시 필요)
const susiOnlyUniversities = [
  '국립군산대학교', '서울시립대학교', '숙명여자대학교', '인하대학교', '한라대학교'
];

// 정시만 있는 대학 (수시 필요)
const jeongsiOnlyUniversities = [
  '경일대학교', '국립경북대학교', '신라대학교', '원광대학교', '전남대학교', '중앙대학교', '협성대학교'
];

// 대학명 매칭
function matchUniversity(name, targetList) {
  const normalized = name.replace(/\s+/g, '').replace(/[_-]/g, '').replace(/캠퍼스/g, '');

  for (const target of targetList) {
    const normalizedTarget = target.replace(/\s+/g, '').replace(/[_-]/g, '');
    if (normalizedTarget === normalized ||
        normalizedTarget.includes(normalized) ||
        normalized.includes(normalizedTarget)) {
      return target;
    }
  }
  return null;
}

async function checkAvailability() {
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({
    userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36',
  });
  const page = await context.newPage();

  console.log('=== 진학사 미확보 대학 검색 ===\n');

  // 전체 대학 + 필요한 유형 기록
  const allNeeded = {};
  missingUniversities.forEach(u => allNeeded[u] = { need수시: true, need정시: true });
  susiOnlyUniversities.forEach(u => allNeeded[u] = { need수시: false, need정시: true });
  jeongsiOnlyUniversities.forEach(u => allNeeded[u] = { need수시: true, need정시: false });

  const found = {};

  try {
    await page.goto('https://www.jinhak.com/jh/high3/univ-entrance-info/ipsi-archive/admission/result', {
      waitUntil: 'networkidle',
      timeout: 60000
    });
    await page.waitForTimeout(2000);

    let currentPage = 1;
    const maxPages = 50;

    while (currentPage <= maxPages) {
      console.log(`\n=== 페이지 ${currentPage} 탐색 중... ===`);

      const listItems = await page.$$('div[class*="items-center"][class*="justify-between"][class*="gap-5"][class*="border-b"]');

      for (const item of listItems) {
        const itemText = await item.textContent();
        if (!itemText?.includes('입시결과')) continue;

        // 대학명 & 입시유형 추출
        const univMatch = itemText.match(/(\d{4}학년도)([^정수]+)(정시|수시)/);
        if (!univMatch) continue;

        const univName = univMatch[2].trim();
        const admType = univMatch[3]; // 수시 or 정시

        // 필요한 대학인지 확인
        for (const [targetUniv, needs] of Object.entries(allNeeded)) {
          const matched = matchUniversity(univName, [targetUniv]);
          if (matched) {
            if (!found[targetUniv]) {
              found[targetUniv] = { 수시: false, 정시: false };
            }
            if (admType === '수시') found[targetUniv].수시 = true;
            if (admType === '정시') found[targetUniv].정시 = true;
            console.log(`  ✓ 발견: ${univName} (${admType})`);
          }
        }
      }

      // 다음 페이지
      const nextPageNum = currentPage + 1;
      const allButtons = await page.$$('button');
      let nextBtn = null;

      for (const btn of allButtons) {
        const text = await btn.textContent();
        if (text?.trim() === String(nextPageNum)) {
          nextBtn = btn;
          break;
        }
      }

      if (nextBtn) {
        await nextBtn.click();
        await page.waitForTimeout(1500);
        await page.waitForLoadState('networkidle').catch(() => {});
        currentPage++;
      } else {
        console.log(`\n마지막 페이지 도달 (${currentPage})`);
        break;
      }
    }

  } catch (error) {
    console.error('오류:', error.message);
  } finally {
    await browser.close();
  }

  // 결과 분석
  console.log('\n\n========================================');
  console.log('=== 검색 결과 ===');
  console.log('========================================\n');

  console.log('📋 미확보 대학 (수시+정시 모두 필요):');
  for (const univ of missingUniversities) {
    const status = found[univ];
    if (status) {
      console.log(`  ✅ ${univ}: 수시=${status.수시 ? '있음' : '없음'}, 정시=${status.정시 ? '있음' : '없음'}`);
    } else {
      console.log(`  ❌ ${univ}: 진학사에 없음`);
    }
  }

  console.log('\n📋 수시만 있는 대학 (정시 필요):');
  for (const univ of susiOnlyUniversities) {
    const status = found[univ];
    if (status?.정시) {
      console.log(`  ✅ ${univ}: 정시 있음`);
    } else {
      console.log(`  ❌ ${univ}: 정시 없음`);
    }
  }

  console.log('\n📋 정시만 있는 대학 (수시 필요):');
  for (const univ of jeongsiOnlyUniversities) {
    const status = found[univ];
    if (status?.수시) {
      console.log(`  ✅ ${univ}: 수시 있음`);
    } else {
      console.log(`  ❌ ${univ}: 수시 없음`);
    }
  }

  // 요약
  const foundMissing = missingUniversities.filter(u => found[u]);
  const foundSusiNeeded = susiOnlyUniversities.filter(u => found[u]?.정시);
  const foundJeongsiNeeded = jeongsiOnlyUniversities.filter(u => found[u]?.수시);

  console.log('\n========================================');
  console.log('=== 요약 ===');
  console.log(`미확보 대학 중 진학사에 있음: ${foundMissing.length}/${missingUniversities.length}개`);
  console.log(`수시만 있는 대학 중 정시 추가 가능: ${foundSusiNeeded.length}/${susiOnlyUniversities.length}개`);
  console.log(`정시만 있는 대학 중 수시 추가 가능: ${foundJeongsiNeeded.length}/${jeongsiOnlyUniversities.length}개`);
  console.log('========================================');
}

checkAvailability().catch(console.error);
