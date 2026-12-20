/**
 * 전공가이드북 PDF 크롤러
 * 서울진로진학정보센터에서 대학별 전공가이드북 PDF 다운로드
 *
 * 사용법:
 *   node scripts/admission/crawl-major-guidebooks.js          # 전체 다운로드
 *   node scripts/admission/crawl-major-guidebooks.js --page 1 # 특정 페이지만
 *   node scripts/admission/crawl-major-guidebooks.js --dry    # 목록만 확인 (다운로드 안함)
 */

const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

const BASE_URL = 'https://www.jinhak.or.kr/subList/20000000243';
const OUTPUT_DIR = path.join(__dirname, '../../../docs/major-guidebooks');

// 사람처럼 행동하기 위한 딜레이 설정
const DELAY = {
  MIN: 3000,        // 최소 3초
  MAX: 7000,        // 최대 7초
  PAGE_MIN: 5000,   // 페이지 이동 시 최소 5초
  PAGE_MAX: 10000,  // 페이지 이동 시 최대 10초
  LONG_BREAK: 30000, // 10개마다 30초 휴식
  LONG_BREAK_EVERY: 10
};

// 랜덤 딜레이 (사람처럼)
function randomDelay(min, max) {
  const delay = Math.floor(Math.random() * (max - min + 1)) + min;
  return new Promise(resolve => setTimeout(resolve, delay));
}

// 진행률 표시
function showProgress(current, total) {
  const percent = Math.round((current / total) * 100);
  const bar = '█'.repeat(Math.floor(percent / 5)) + '░'.repeat(20 - Math.floor(percent / 5));
  return `[${bar}] ${percent}% (${current}/${total})`;
}

// 이미 다운로드된 파일 확인
function getExistingFiles() {
  if (!fs.existsSync(OUTPUT_DIR)) {
    fs.mkdirSync(OUTPUT_DIR, { recursive: true });
    return new Set();
  }
  const files = fs.readdirSync(OUTPUT_DIR).filter(f => f.endsWith('.pdf'));
  // 파일명 정규화: 공백, 언더스코어, 하이픈 통일
  return new Set(files.map(f => normalizeForCompare(f.replace('.pdf', ''))));
}

// 비교용 정규화 (공백/언더스코어/하이픈 모두 제거)
function normalizeForCompare(name) {
  return name.replace(/[\s_\-]/g, '').toLowerCase();
}

// 파일명 정규화 (특수문자 제거)
function sanitizeFilename(name) {
  return name
    .replace(/[/\\?%*:|"<>]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

async function crawlMajorGuidebooks(options = {}) {
  const { startPage = 1, endPage = 99, dryRun = false } = options;

  console.log('='.repeat(60));
  console.log('📚 전공가이드북 PDF 크롤러');
  console.log('='.repeat(60));
  console.log(`출력 폴더: ${OUTPUT_DIR}`);
  console.log(`모드: ${dryRun ? '목록 확인만 (dry run)' : '다운로드'}`);
  console.log('');

  const existingFiles = getExistingFiles();
  console.log(`기존 파일: ${existingFiles.size}개`);

  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({
    acceptDownloads: true,
    userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
    viewport: { width: 1920, height: 1080 },
    locale: 'ko-KR'
  });
  const page = await context.newPage();

  let downloadCount = 0; // 다운로드 카운터 (휴식용)

  const results = {
    downloaded: [],
    skipped: [],    // PDF 없음 (링크만)
    existing: [],   // 이미 다운로드됨
    failed: []
  };

  let currentPage = startPage;
  let hasMorePages = true;

  try {
    // 목록 페이지로 이동
    console.log('📄 목록 페이지 로딩...');
    await page.goto(BASE_URL, { waitUntil: 'networkidle' });
    await page.waitForTimeout(1000);

    while (hasMorePages && currentPage <= endPage) {
      console.log(`\n${'─'.repeat(50)}`);
      console.log(`📑 페이지 ${currentPage} 처리 중...`);

      // 페이지 이동 (첫 페이지가 아니면)
      if (currentPage > 1) {
        console.log(`   📖 페이지 ${currentPage}로 이동 중...`);
        await randomDelay(DELAY.PAGE_MIN, DELAY.PAGE_MAX);

        // 정확한 페이지 번호 링크 찾기 (숫자만 있는 링크)
        const pageLink = page.locator(`a`).filter({ hasText: new RegExp(`^${currentPage}$`) }).first();
        if (await pageLink.count() === 0) {
          // 다음 페이지 그룹으로 이동 (다음▶ 버튼)
          const nextGroup = page.locator('a:has-text("다음▶")').first();
          if (await nextGroup.count() > 0) {
            console.log(`   📖 다음 페이지 그룹으로 이동...`);
            await nextGroup.click();
            await randomDelay(2000, 4000);
            const pageLinkAfter = page.locator(`a`).filter({ hasText: new RegExp(`^${currentPage}$`) }).first();
            if (await pageLinkAfter.count() > 0) {
              await pageLinkAfter.click();
              await randomDelay(2000, 4000);
            } else {
              console.log(`   ⚠️ 페이지 ${currentPage} 링크를 찾을 수 없음`);
              hasMorePages = false;
              break;
            }
          } else {
            console.log(`   ⚠️ 더 이상 페이지 없음`);
            hasMorePages = false;
            break;
          }
        } else {
          await pageLink.click();
          await randomDelay(2000, 4000);
        }
      }

      // 현재 페이지의 항목들 수집
      const rows = await page.locator('table tbody tr').all();
      console.log(`   항목 수: ${rows.length}개`);

      for (let i = 0; i < rows.length; i++) {
        const row = rows[i];
        const titleCell = row.locator('td').nth(1);
        const titleLink = titleCell.locator('a').first();

        if (await titleLink.count() === 0) continue;

        const title = await titleLink.textContent();
        const cleanTitle = sanitizeFilename(title.trim());

        // (링크) 표시가 있으면 PDF 없음
        if (title.includes('(링크)')) {
          console.log(`   ⏭️  스킵 (링크): ${cleanTitle}`);
          results.skipped.push(cleanTitle);
          continue;
        }

        // 이미 다운로드된 파일 확인
        const normalizedTitle = normalizeForCompare(cleanTitle);
        const normalizedWithoutYear = normalizeForCompare(cleanTitle.replace(/\s*\(\d{4}\)\s*$/, ''));
        if (existingFiles.has(normalizedTitle) || existingFiles.has(normalizedWithoutYear)) {
          console.log(`   ✓  이미 있음: ${cleanTitle}`);
          results.existing.push(cleanTitle);
          continue;
        }

        if (dryRun) {
          console.log(`   📋 대상: ${cleanTitle}`);
          results.downloaded.push(cleanTitle);
          continue;
        }

        // 상세 페이지 열기
        console.log(`   📥 다운로드 중: ${cleanTitle}`);

        try {
          await titleLink.click();
          await randomDelay(2000, 4000);

          // PDF 첨부파일 링크 찾기
          const pdfLink = page.locator('a:has-text(".pdf")').first();

          if (await pdfLink.count() === 0) {
            console.log(`      ⚠️  PDF 첨부파일 없음`);
            results.skipped.push(cleanTitle);

            // 목록으로 돌아가기
            const backBtn = page.locator('a:has-text("목록")').first();
            if (await backBtn.count() > 0) {
              await backBtn.click();
              await page.waitForTimeout(1000);
            }
            continue;
          }

          // 다운로드 시작
          const [download] = await Promise.all([
            page.waitForEvent('download'),
            pdfLink.click()
          ]);

          // 파일 저장
          const suggestedFilename = download.suggestedFilename();
          const finalFilename = sanitizeFilename(suggestedFilename);
          const savePath = path.join(OUTPUT_DIR, finalFilename);

          await download.saveAs(savePath);

          const stats = fs.statSync(savePath);
          const sizeMB = (stats.size / (1024 * 1024)).toFixed(1);
          console.log(`      ✅ 저장 완료: ${finalFilename} (${sizeMB}MB)`);

          results.downloaded.push(finalFilename);
          existingFiles.add(normalizeForCompare(finalFilename.replace('.pdf', '')));
          downloadCount++;

          // 목록으로 돌아가기
          const backBtn = page.locator('a:has-text("목록")').first();
          if (await backBtn.count() > 0) {
            await backBtn.click();
            await page.waitForTimeout(1500);
          }

          // 랜덤 딜레이 (사람처럼)
          const waitTime = Math.floor(Math.random() * (DELAY.MAX - DELAY.MIN + 1)) + DELAY.MIN;
          console.log(`      ⏳ ${(waitTime/1000).toFixed(1)}초 대기...`);
          await randomDelay(DELAY.MIN, DELAY.MAX);

          // 10개마다 긴 휴식
          if (downloadCount % DELAY.LONG_BREAK_EVERY === 0) {
            console.log(`\n   ☕ ${DELAY.LONG_BREAK/1000}초 휴식 (${downloadCount}개 완료)...\n`);
            await randomDelay(DELAY.LONG_BREAK, DELAY.LONG_BREAK + 5000);
          }

        } catch (err) {
          console.log(`      ❌ 오류: ${err.message}`);
          results.failed.push({ title: cleanTitle, error: err.message });

          // 오류 시 목록 페이지로 복귀
          await page.goto(BASE_URL, { waitUntil: 'networkidle' });
          await page.waitForTimeout(1000);

          // 현재 페이지로 다시 이동
          if (currentPage > 1) {
            const pageLink = page.locator(`ul.pagingNum a:has-text("${currentPage}")`).first();
            if (await pageLink.count() > 0) {
              await pageLink.click();
              await page.waitForTimeout(1000);
            }
          }
        }
      }

      currentPage++;

      // 다음 페이지 존재 여부 확인
      const nextPageLink = page.locator(`a`).filter({ hasText: new RegExp(`^${currentPage}$`) }).first();
      const nextGroupLink = page.locator('a:has-text("다음▶")').first();

      if (await nextPageLink.count() === 0 && await nextGroupLink.count() === 0) {
        console.log(`   ℹ️ 마지막 페이지 도달`);
        hasMorePages = false;
      }
    }

  } catch (err) {
    console.error('\n❌ 크롤링 오류:', err.message);
  } finally {
    await browser.close();
  }

  // 결과 출력
  console.log('\n' + '='.repeat(60));
  console.log('📊 결과 요약');
  console.log('='.repeat(60));
  console.log(`✅ 다운로드: ${results.downloaded.length}개`);
  console.log(`⏭️  스킵 (링크/PDF없음): ${results.skipped.length}개`);
  console.log(`✓  이미 있음: ${results.existing.length}개`);
  console.log(`❌ 실패: ${results.failed.length}개`);
  console.log(`📁 저장 위치: ${OUTPUT_DIR}`);

  if (results.failed.length > 0) {
    console.log('\n실패 목록:');
    results.failed.forEach(f => console.log(`  - ${f.title}: ${f.error}`));
  }

  // 결과 JSON 저장
  const resultPath = path.join(OUTPUT_DIR, '_crawl_result.json');
  fs.writeFileSync(resultPath, JSON.stringify(results, null, 2));
  console.log(`\n📋 결과 저장: ${resultPath}`);
}

// CLI 인자 파싱
const args = process.argv.slice(2);
const pageIdx = args.indexOf('--page');
const startPage = pageIdx !== -1 ? parseInt(args[pageIdx + 1]) : 1;
const dryRun = args.includes('--dry');

crawlMajorGuidebooks({ startPage, dryRun }).catch(console.error);
