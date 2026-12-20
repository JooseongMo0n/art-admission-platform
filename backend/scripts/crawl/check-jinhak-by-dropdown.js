/**
 * 진학사 - 드롭다운에서 대학 선택해서 입시결과 확인
 */
const { chromium } = require('playwright');

// 확인할 대학 목록 (seed에서 미확보된 대학) - 짧은 이름으로
const targetUniversities = [
  // 미확보 대학 (수시+정시 둘 다 없음)
  '강남대', '건양대', '경기대', '경북대', '계명대',
  '광주여자대', '대구예술대', '덕성여자대', '서경대',
  '성균관대', '성신여자대', '세한대', '수원대',
  '신경주대', '연세대', '영남대', '예원예술대', '용인대',
  '우송대', '전북대', '청주대', '추계예술대',
  '한국교원대', '한국예술종합', '한국전통문화대',
  '한양대', '호남대', '홍익대',
  // 수시만 있음 (정시 필요)
  '서울시립대', '숙명여자대', '인하대', '한라대',
  // 정시만 있음 (수시 필요)
  '경일대', '신라대', '원광대', '전남대', '중앙대', '협성대'
];

async function checkByDropdown() {
  const browser = await chromium.launch({ headless: false });
  const context = await browser.newContext({
    userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36',
  });
  const page = await context.newPage();

  console.log('=== 진학사 대학별 입시결과 확인 ===\n');

  const results = {};

  try {
    await page.goto('https://www.jinhak.com/jh/high3/univ-entrance-info/ipsi-archive/admission/result', {
      waitUntil: 'networkidle',
      timeout: 60000
    });
    await page.waitForTimeout(3000);

    for (const targetUniv of targetUniversities) {
      console.log(`\n검색 중: ${targetUniv}`);

      // 1. 드롭다운 버튼 클릭해서 열기
      // div.cursor-pointer 클래스를 가진 요소 클릭
      const dropdownDiv = await page.$('div.cursor-pointer.flex.items-center.justify-between');
      if (dropdownDiv) {
        await dropdownDiv.click();
        console.log('  드롭다운 클릭 완료');
        await page.waitForTimeout(1500);
      } else {
        // 대체: 모든 cursor-pointer div 중 첫번째
        const allDivs = await page.$$('div.cursor-pointer');
        if (allDivs.length > 0) {
          await allDivs[0].click();
          console.log('  드롭다운 클릭 (대체)');
          await page.waitForTimeout(1500);
        }
      }

      // 2. 이제 li 항목 검색
      const listItems = await page.$$('ul[role="listbox"] li');
      console.log(`  드롭다운 항목 수: ${listItems.length}`);

      let found = false;
      for (const li of listItems) {
        const text = await li.textContent();
        if (text && text.includes(targetUniv)) {
          console.log(`  ✓ 발견: ${text.trim()}`);
          await li.click();
          await page.waitForTimeout(2000);
          await page.waitForLoadState('networkidle').catch(() => {});
          found = true;

          // 결과 확인
          const items = await page.$$('div[class*="items-center"][class*="justify-between"][class*="border-b"]');
          let hasSusi = false;
          let hasJeongsi = false;
          let hasCombined = false; // 수시/정시 구분 없이 "입시결과"만 있는 경우

          for (const item of items) {
            const itemText = await item.textContent();
            if (itemText?.includes('2025') && itemText?.includes('입시결과')) {
              if (itemText.includes('수시')) hasSusi = true;
              if (itemText.includes('정시')) hasJeongsi = true;
              // 수시/정시 둘 다 없으면 합본
              if (!itemText.includes('수시') && !itemText.includes('정시')) {
                hasCombined = true;
              }
            }
          }

          // 합본이면 수시+정시 둘 다 있는 것으로 처리
          if (hasCombined) {
            hasSusi = true;
            hasJeongsi = true;
          }

          results[targetUniv] = {
            found: true,
            dropdownName: text.trim(),
            수시: hasSusi,
            정시: hasJeongsi,
            합본: hasCombined
          };
          console.log(`  → 2025 수시: ${hasSusi ? '✅' : '❌'}, 정시: ${hasJeongsi ? '✅' : '❌'}${hasCombined ? ' (합본)' : ''}`);
          break;
        }
      }

      if (!found) {
        results[targetUniv] = { found: false, 수시: false, 정시: false };
        console.log(`  → 드롭다운에 없음`);
        // ESC로 닫기
        await page.keyboard.press('Escape');
        await page.waitForTimeout(300);
      }
    }

  } catch (error) {
    console.error('오류:', error.message);
  } finally {
    await browser.close();
  }

  // 결과 요약
  console.log('\n\n' + '='.repeat(60));
  console.log('최종 결과');
  console.log('='.repeat(60));

  const canDownloadBoth = [];
  const canDownloadSusi = [];
  const canDownloadJeongsi = [];
  const noData = [];
  const notOnJinhak = [];

  for (const [univ, status] of Object.entries(results)) {
    if (!status.found) {
      notOnJinhak.push(univ);
    } else if (status.수시 && status.정시) {
      canDownloadBoth.push({ univ, name: status.dropdownName });
    } else if (status.수시) {
      canDownloadSusi.push({ univ, name: status.dropdownName });
    } else if (status.정시) {
      canDownloadJeongsi.push({ univ, name: status.dropdownName });
    } else {
      noData.push({ univ, name: status.dropdownName });
    }
  }

  console.log('\n✅ 수시+정시 모두 있음:');
  canDownloadBoth.forEach(item => console.log(`  ${item.univ} → ${item.name}`));

  console.log('\n📘 수시만 있음:');
  canDownloadSusi.forEach(item => console.log(`  ${item.univ} → ${item.name}`));

  console.log('\n📙 정시만 있음:');
  canDownloadJeongsi.forEach(item => console.log(`  ${item.univ} → ${item.name}`));

  console.log('\n⚠️ 대학은 있지만 2025 데이터 없음:');
  noData.forEach(item => console.log(`  ${item.univ} → ${item.name}`));

  console.log('\n❌ 진학사에 없음:');
  notOnJinhak.forEach(univ => console.log(`  ${univ}`));
}

checkByDropdown().catch(console.error);
