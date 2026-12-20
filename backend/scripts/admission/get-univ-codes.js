/**
 * 진학사 대학 코드 추출 스크립트
 */
const { chromium } = require('playwright');

async function getUnivCodes() {
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage();

  console.log('페이지 로드 중...');
  await page.goto('https://www.jinhak.com/jh/high3/univ-entrance-info/ipsi-archive/admission/result', {
    waitUntil: 'networkidle',
    timeout: 60000
  });

  await page.waitForTimeout(2000);

  // 드롭다운 클릭해서 열기
  const dropdown = await page.$('button[class*="relative"][class*="items-center"]');
  if (dropdown) {
    await dropdown.click();
    await page.waitForTimeout(1000);
  }

  // 네트워크 요청 가로채기 설정
  const univCodes = {};

  page.on('response', async (response) => {
    const url = response.url();
    if (url.includes('/api/') && url.includes('univCode')) {
      console.log('API URL:', url);
      const match = url.match(/univCode=(\d+)/);
      if (match) {
        console.log('Found univCode:', match[1]);
      }
    }
  });

  // 각 대학 선택해서 univCode 추출
  const listItems = await page.$$('ul[role="listbox"] li');
  console.log(`대학 목록 항목 수: ${listItems.length}`);

  // 처음 몇 개 테스트
  for (let i = 1; i < Math.min(10, listItems.length); i++) {
    const item = listItems[i];
    const text = await item.textContent();

    // 클릭하고 네트워크 요청 관찰
    const [request] = await Promise.all([
      page.waitForRequest(req => req.url().includes('univCode='), { timeout: 5000 }).catch(() => null),
      item.click()
    ]);

    if (request) {
      const url = request.url();
      const match = url.match(/univCode=(\d+)/);
      if (match) {
        univCodes[text.trim()] = match[1];
        console.log(`${text.trim()}: ${match[1]}`);
      }
    }

    await page.waitForTimeout(500);

    // 드롭다운 다시 열기
    const dropdownBtn = await page.$('button[class*="relative"][class*="items-center"]');
    if (dropdownBtn) {
      await dropdownBtn.click();
      await page.waitForTimeout(500);
    }
  }

  await browser.close();

  console.log('\n=== 추출된 대학 코드 ===');
  console.log(JSON.stringify(univCodes, null, 2));
}

getUnivCodes().catch(console.error);
