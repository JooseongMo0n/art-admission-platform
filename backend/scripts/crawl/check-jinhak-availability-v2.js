/**
 * 진학사에서 미확보 대학 입시결과 존재 여부 확인 v2
 * 대학명 변형 (캠퍼스명 등) 고려
 */
const { chromium } = require('playwright');

// 미확보 대학 + 매칭 키워드
const missingUniversities = {
  '강남대학교': ['강남대'],
  '건양대학교': ['건양대'],
  '경기대학교': ['경기대'],
  '경북대학교': ['경북대'],
  '경희대학교_국제': ['경희대', '국제'],
  '계명대학교': ['계명대'],
  '광주여자대학교': ['광주여대', '광주여자대'],
  '국립한국교통대학교': ['한국교통대', '교통대'],
  '대구예술대학교': ['대구예술대'],
  '덕성여자대학교': ['덕성여대', '덕성여자대'],
  '서경대학교': ['서경대'],
  '성균관대학교': ['성균관대'],
  '성신여자대학교': ['성신여대', '성신여자대'],
  '세한대학교': ['세한대'],
  '수원대학교': ['수원대'],
  '신경주대학교': ['신경주대'],
  '연세대학교': ['연세대'],
  '영남대학교': ['영남대'],
  '예원예술대학교': ['예원예술대', '예원대'],
  '용인대학교': ['용인대'],
  '우송대학교': ['우송대'],
  '전북대학교': ['전북대'],
  '청주대학교': ['청주대'],
  '추계예술대학교': ['추계예술대', '추계대'],
  '한국교원대학교': ['한국교원대', '교원대'],
  '한국예술종합학교': ['한국예술종합', '한예종', '예술종합'],
  '한국전통문화대학교': ['한국전통문화대', '전통문화대'],
  '한양대학교': ['한양대'],
  '한양대학교_에리카': ['한양대', 'ERICA', '에리카'],
  '호남대학교': ['호남대'],
  '홍익대학교': ['홍익대']
};

// 수시만 있는 대학
const susiOnlyUniversities = {
  '국립군산대학교': ['군산대'],
  '서울시립대학교': ['서울시립대', '시립대'],
  '숙명여자대학교': ['숙명여대', '숙명여자대'],
  '인하대학교': ['인하대'],
  '한라대학교': ['한라대']
};

// 정시만 있는 대학
const jeongsiOnlyUniversities = {
  '경일대학교': ['경일대'],
  '국립경북대학교': ['경북대', '국립경북대'],
  '신라대학교': ['신라대'],
  '원광대학교': ['원광대'],
  '전남대학교': ['전남대'],
  '중앙대학교': ['중앙대'],
  '협성대학교': ['협성대']
};

async function checkAvailability() {
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({
    userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36',
  });
  const page = await context.newPage();

  console.log('=== 진학사 미확보 대학 검색 v2 (캠퍼스명 변형 고려) ===\n');

  const found = {};
  const allItems = []; // 전체 항목 기록

  try {
    await page.goto('https://www.jinhak.com/jh/high3/univ-entrance-info/ipsi-archive/admission/result', {
      waitUntil: 'networkidle',
      timeout: 60000
    });
    await page.waitForTimeout(2000);

    let currentPage = 1;
    const maxPages = 50;

    while (currentPage <= maxPages) {
      console.log(`페이지 ${currentPage} 탐색 중...`);

      const listItems = await page.$$('div[class*="items-center"][class*="justify-between"][class*="gap-5"][class*="border-b"]');

      for (const item of listItems) {
        const itemText = await item.textContent();
        if (!itemText?.includes('입시결과')) continue;

        // 대학명 & 입시유형 추출
        const univMatch = itemText.match(/(\d{4}학년도)(.+?)(정시|수시)\s*입시결과/);
        if (!univMatch) continue;

        const univName = univMatch[2].trim();
        const admType = univMatch[3];

        allItems.push({ name: univName, type: admType });

        // 미확보 대학 매칭
        for (const [targetUniv, keywords] of Object.entries(missingUniversities)) {
          const matches = keywords.some(kw => univName.includes(kw));
          if (matches) {
            if (!found[targetUniv]) found[targetUniv] = { 수시: [], 정시: [] };
            if (!found[targetUniv][admType].includes(univName)) {
              found[targetUniv][admType].push(univName);
              console.log(`  ✓ ${targetUniv} 매칭: ${univName} (${admType})`);
            }
          }
        }

        // 수시만 있는 대학 매칭
        for (const [targetUniv, keywords] of Object.entries(susiOnlyUniversities)) {
          const matches = keywords.some(kw => univName.includes(kw));
          if (matches) {
            if (!found[targetUniv]) found[targetUniv] = { 수시: [], 정시: [] };
            if (!found[targetUniv][admType].includes(univName)) {
              found[targetUniv][admType].push(univName);
              console.log(`  ✓ ${targetUniv} 매칭: ${univName} (${admType})`);
            }
          }
        }

        // 정시만 있는 대학 매칭
        for (const [targetUniv, keywords] of Object.entries(jeongsiOnlyUniversities)) {
          const matches = keywords.some(kw => univName.includes(kw));
          if (matches) {
            if (!found[targetUniv]) found[targetUniv] = { 수시: [], 정시: [] };
            if (!found[targetUniv][admType].includes(univName)) {
              found[targetUniv][admType].push(univName);
              console.log(`  ✓ ${targetUniv} 매칭: ${univName} (${admType})`);
            }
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
        console.log(`\n마지막 페이지: ${currentPage}`);
        break;
      }
    }

  } catch (error) {
    console.error('오류:', error.message);
  } finally {
    await browser.close();
  }

  // 결과 출력
  console.log('\n\n' + '='.repeat(60));
  console.log('검색 결과');
  console.log('='.repeat(60));

  console.log('\n📋 미확보 대학 (수시+정시 모두 필요):');
  for (const univ of Object.keys(missingUniversities)) {
    const status = found[univ];
    if (status && (status.수시.length > 0 || status.정시.length > 0)) {
      console.log(`  ✅ ${univ}:`);
      if (status.수시.length > 0) console.log(`     수시: ${status.수시.join(', ')}`);
      if (status.정시.length > 0) console.log(`     정시: ${status.정시.join(', ')}`);
    } else {
      console.log(`  ❌ ${univ}: 없음`);
    }
  }

  console.log('\n📋 수시만 있는 대학 (정시 필요):');
  for (const univ of Object.keys(susiOnlyUniversities)) {
    const status = found[univ];
    if (status?.정시.length > 0) {
      console.log(`  ✅ ${univ}: 정시 발견 - ${status.정시.join(', ')}`);
    } else {
      console.log(`  ❌ ${univ}: 정시 없음`);
    }
  }

  console.log('\n📋 정시만 있는 대학 (수시 필요):');
  for (const univ of Object.keys(jeongsiOnlyUniversities)) {
    const status = found[univ];
    if (status?.수시.length > 0) {
      console.log(`  ✅ ${univ}: 수시 발견 - ${status.수시.join(', ')}`);
    } else {
      console.log(`  ❌ ${univ}: 수시 없음`);
    }
  }

  // 전체 대학 목록 (디버그용)
  console.log('\n\n📋 진학사 전체 대학 목록 (중복 제거):');
  const uniqueUnivs = [...new Set(allItems.map(i => i.name))].sort();
  uniqueUnivs.forEach(u => console.log(`  - ${u}`));
}

checkAvailability().catch(console.error);
