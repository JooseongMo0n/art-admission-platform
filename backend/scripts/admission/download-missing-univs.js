/**
 * 미확보 대학 입시결과 다운로드
 */
const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs');

const outputDir = path.resolve(__dirname, '../../docs/admission-pdfs');

// 다운로드할 대학 (합본 포함)
const targetUniversities = [
  '성균관대', '성신여자대', '세한대', '용인대', '우송대', '전북대', '한양대'
];

function sanitizeFileName(name) {
  return name.replace(/[<>:"/\\|?*]/g, '').replace(/\s+/g, '_').substring(0, 100).trim();
}

async function downloadMissingUnivs() {
  const browser = await chromium.launch({ headless: false });
  const context = await browser.newContext({
    acceptDownloads: true,
    userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36',
  });
  const page = await context.newPage();

  console.log('=== 미확보 대학 입시결과 다운로드 ===\n');

  const downloaded = [];

  try {
    await page.goto('https://www.jinhak.com/jh/high3/univ-entrance-info/ipsi-archive/admission/result', {
      waitUntil: 'networkidle',
      timeout: 60000
    });
    await page.waitForTimeout(3000);

    for (const targetUniv of targetUniversities) {
      console.log(`\n=== ${targetUniv} ===`);

      // 1. 드롭다운 열기
      const dropdownDiv = await page.$('div.cursor-pointer.flex.items-center.justify-between');
      if (dropdownDiv) {
        await dropdownDiv.click();
        await page.waitForTimeout(1500);
      }

      // 2. 대학 선택
      const listItems = await page.$$('ul[role="listbox"] li');
      let found = false;

      for (const li of listItems) {
        const text = await li.textContent();
        if (text && text.includes(targetUniv)) {
          console.log(`  선택: ${text.trim()}`);
          await li.click();
          await page.waitForTimeout(2000);
          await page.waitForLoadState('networkidle').catch(() => {});
          found = true;
          break;
        }
      }

      if (!found) {
        console.log(`  대학 찾기 실패`);
        await page.keyboard.press('Escape');
        continue;
      }

      // 3. 2025 입시결과 다운로드
      const items = await page.$$('div[class*="items-center"][class*="justify-between"][class*="border-b"]');

      for (const item of items) {
        const itemText = await item.textContent();
        if (!itemText?.includes('2025') || !itemText?.includes('입시결과')) continue;

        const isSusi = itemText.includes('수시');
        const isJeongsi = itemText.includes('정시');
        // 합본: 수시/정시 둘 다 없는 경우
        const isCombined = !isSusi && !isJeongsi;
        const admType = isSusi ? '수시' : (isJeongsi ? '정시' : (isCombined ? '합본' : ''));

        if (!admType) continue;

        console.log(`  다운로드 시도: ${admType}`);

        try {
          // 다운로드 버튼 클릭
          const downloadBtn = await item.$('svg, button:last-of-type');
          if (!downloadBtn) continue;

          const [download] = await Promise.all([
            page.waitForEvent('download', { timeout: 15000 }),
            downloadBtn.click()
          ]);

          if (download) {
            const suggestedName = download.suggestedFilename();
            const fileName = sanitizeFileName(suggestedName || `${targetUniv}_2025_${admType}_입시결과.pdf`);
            const filePath = path.join(outputDir, fileName);

            await download.saveAs(filePath);
            downloaded.push(fileName);
            console.log(`    ✓ 저장: ${fileName}`);
          }
        } catch (err) {
          console.log(`    다운로드 실패: ${err.message}`);
        }

        await page.waitForTimeout(500);
      }
    }

  } catch (error) {
    console.error('오류:', error.message);
  } finally {
    await browser.close();
  }

  console.log('\n\n=== 완료 ===');
  console.log(`다운로드된 파일: ${downloaded.length}개`);
  downloaded.forEach((f, i) => console.log(`  ${i + 1}. ${f}`));
}

downloadMissingUnivs().catch(console.error);
