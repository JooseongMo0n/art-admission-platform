/**
 * 진학사 페이지 구조 분석 스크립트
 */
const { chromium } = require('playwright');

async function analyzePage() {
  console.log('브라우저 시작...');
  const browser = await chromium.launch({ headless: false });
  const page = await browser.newPage();

  console.log('페이지 로드 중...');
  await page.goto('https://www.jinhak.com/jh/high3/univ-entrance-info/ipsi-archive/admission/result', {
    waitUntil: 'networkidle',
    timeout: 60000
  });

  console.log('로드 대기...');
  await page.waitForTimeout(5000);

  console.log('\n=== 페이지 구조 분석 ===\n');

  const analysis = await page.evaluate(() => {
    const result = {
      title: document.title,
      allText: [],
      clickableElements: [],
      svgIcons: []
    };

    // 메인 콘텐츠 영역 찾기
    const mainContent = document.querySelector('main, [class*="content"], [class*="container"]');

    // 리스트 아이템 찾기 - 파일 목록 형태
    const listItems = document.querySelectorAll('li, [role="listitem"], [class*="item"]');
    listItems.forEach((item, idx) => {
      const text = item.textContent?.trim();
      if (text && (text.includes('대') || text.includes('.pdf') || text.includes('입시'))) {
        result.allText.push({
          idx,
          text: text.substring(0, 150),
          tagName: item.tagName,
          className: item.className?.substring(0, 80)
        });
      }
    });

    // 클릭 가능한 요소 찾기
    document.querySelectorAll('button, a, [role="button"], [onclick]').forEach(el => {
      const text = el.textContent?.trim() || '';
      const ariaLabel = el.getAttribute('aria-label') || '';

      if (text.includes('다운') || text.includes('PDF') || ariaLabel.includes('다운')) {
        result.clickableElements.push({
          tag: el.tagName,
          text: text.substring(0, 50),
          ariaLabel,
          className: el.className?.substring(0, 50),
          href: el.href?.substring(0, 80)
        });
      }
    });

    // SVG 아이콘 (다운로드 버튼일 수 있음)
    document.querySelectorAll('svg').forEach((svg, idx) => {
      const parent = svg.parentElement;
      const parentText = parent?.textContent?.trim().substring(0, 30);
      if (parent?.tagName === 'BUTTON' || parent?.tagName === 'A') {
        result.svgIcons.push({
          parentTag: parent.tagName,
          parentText,
          parentClass: parent.className?.substring(0, 50)
        });
      }
    });

    return result;
  });

  console.log(`제목: ${analysis.title}\n`);

  console.log(`=== 파일 목록 후보 (${analysis.allText.length}개) ===`);
  analysis.allText.slice(0, 15).forEach(item => {
    console.log(`[${item.tagName}] ${item.text}`);
    console.log(`  class: ${item.className}\n`);
  });

  console.log(`\n=== 클릭 가능 요소 (${analysis.clickableElements.length}개) ===`);
  analysis.clickableElements.slice(0, 10).forEach(el => {
    console.log(`<${el.tag}> ${el.text} [${el.className}]`);
  });

  console.log(`\n=== SVG 버튼 (${analysis.svgIcons.length}개) ===`);
  analysis.svgIcons.slice(0, 10).forEach(icon => {
    console.log(`<${icon.parentTag}> ${icon.parentText} [${icon.parentClass}]`);
  });

  // 스크린샷 저장
  await page.screenshot({
    path: require('path').resolve(__dirname, '../../temp/page_screenshot.png'),
    fullPage: true
  });
  console.log('\n스크린샷 저장 완료: docs/admission-pdfs/page_screenshot.png');

  // HTML 저장
  const html = await page.content();
  require('fs').writeFileSync(
    require('path').resolve(__dirname, '../../temp/page_source.html'),
    html
  );
  console.log('HTML 저장 완료: docs/admission-pdfs/page_source.html');

  await browser.close();
  console.log('\n분석 완료!');
}

analyzePage().catch(console.error);
