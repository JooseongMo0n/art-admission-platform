/**
 * 진학사 대학 코드 추출 스크립트 v2
 */
const { chromium } = require('playwright');

async function getUnivCodes() {
  const browser = await chromium.launch({ headless: false }); // visible mode
  const context = await browser.newContext();
  const page = await context.newPage();

  const univCodes = {};

  // 네트워크 요청 모니터링
  page.on('request', request => {
    const url = request.url();
    if (url.includes('univCode=')) {
      const match = url.match(/univCode=(\d+)/);
      if (match) {
        console.log('Request univCode:', match[1], url);
      }
    }
  });

  console.log('페이지 로드 중...');
  await page.goto('https://www.jinhak.com/jh/high3/univ-entrance-info/ipsi-archive/admission/result', {
    waitUntil: 'networkidle',
    timeout: 60000
  });

  await page.waitForTimeout(3000);

  // 페이지 소스에서 대학 코드 매핑 찾기
  const pageContent = await page.content();

  // 드롭다운 버튼 찾기
  console.log('드롭다운 버튼 찾는 중...');
  const allButtons = await page.$$('button');
  console.log(`버튼 수: ${allButtons.length}`);

  for (const btn of allButtons) {
    const text = await btn.textContent();
    if (text && (text.includes('대학 선택') || text.includes('대학교'))) {
      console.log('드롭다운 버튼 발견:', text.substring(0, 30));
      await btn.click();
      await page.waitForTimeout(1000);
      break;
    }
  }

  // 리스트 아이템 찾기
  const listItems = await page.$$('li');
  console.log(`리스트 아이템 수: ${listItems.length}`);

  // 대학 이름이 있는 li 찾기
  const univItems = [];
  for (const item of listItems) {
    const text = await item.textContent();
    if (text && text.includes('대학교')) {
      univItems.push({ element: item, name: text.trim() });
    }
  }
  console.log(`대학교 항목 수: ${univItems.length}`);

  // 처음 몇 개 테스트
  for (let i = 0; i < Math.min(5, univItems.length); i++) {
    const { element, name } = univItems[i];
    console.log(`\n클릭: ${name}`);

    try {
      const [request] = await Promise.all([
        page.waitForRequest(req => req.url().includes('univCode='), { timeout: 5000 }),
        element.click()
      ]);

      if (request) {
        const url = request.url();
        const match = url.match(/univCode=(\d+)/);
        if (match) {
          univCodes[name] = match[1];
          console.log(`✓ ${name}: ${match[1]}`);
        }
      }
    } catch (e) {
      console.log(`✗ ${name}: 요청 없음`);
    }

    await page.waitForTimeout(1000);

    // 드롭다운 다시 열기
    for (const btn of allButtons) {
      const text = await btn.textContent();
      if (text && text.includes('대학교')) {
        await btn.click();
        await page.waitForTimeout(500);
        break;
      }
    }
  }

  await browser.close();

  console.log('\n=== 추출된 대학 코드 ===');
  console.log(JSON.stringify(univCodes, null, 2));
}

getUnivCodes().catch(console.error);
