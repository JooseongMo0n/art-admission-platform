/**
 * 진학사 입시결과 PDF 크롤러 v3
 *
 * 사용법: node scripts/crawl-jinhak-pdfs.js [옵션]
 *
 * 옵션:
 *   --limit=N      다운로드할 최대 파일 수 (기본: 5)
 *   --debug        디버그 모드 (페이지 구조 출력)
 *   --headless     헤드리스 모드 (기본: false)
 *   --all          seed에 있는 모든 대학 다운로드 (limit 무시)
 *   --filter-seed  seed-universities에 있는 대학만 필터링 (기본: true)
 */

const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');
const https = require('https');

// seed-universities.js에서 대학 목록 가져오기
function getTargetUniversities() {
  const seedPath = path.resolve(__dirname, 'seed-universities.js');
  const seedContent = fs.readFileSync(seedPath, 'utf-8');
  const dictMatch = seedContent.match(/const artUniversityDict = ({[\s\S]*?});/);
  if (!dictMatch) return [];

  const seedData = eval('(' + dictMatch[1] + ')');
  return Object.keys(seedData);
}

// 대학명 매칭 (유사도 기반)
function matchUniversity(name, targetList) {
  const normalized = name.replace(/\s+/g, '').replace(/[_-]/g, '');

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

// 설정
const CONFIG = {
  baseUrl: 'https://www.jinhak.com/jh/high3/univ-entrance-info/ipsi-archive/admission/result',
  outputDir: path.resolve(__dirname, '../../docs/admission-pdfs'),
  limit: 5,
  headless: false,
  debug: false,
  timeout: 60000,
  filterBySeed: true,  // seed에 있는 대학만 다운로드
  downloadAll: false,  // seed의 모든 대학 다운로드
};

// 명령줄 인자 파싱
function parseArgs() {
  const args = process.argv.slice(2);
  args.forEach(arg => {
    if (arg.startsWith('--limit=')) {
      CONFIG.limit = parseInt(arg.split('=')[1], 10);
    } else if (arg === '--headless') {
      CONFIG.headless = true;
    } else if (arg === '--debug') {
      CONFIG.debug = true;
    } else if (arg.startsWith('--output=')) {
      CONFIG.outputDir = path.resolve(arg.split('=')[1]);
    } else if (arg === '--all') {
      CONFIG.downloadAll = true;
      CONFIG.limit = 9999; // 사실상 무제한
    } else if (arg === '--no-filter') {
      CONFIG.filterBySeed = false;
    }
  });
}

// 디렉토리 생성
function ensureDir(dir) {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
}

// 파일명 정리
function sanitizeFileName(name) {
  return name
    .replace(/[<>:"/\\|?*]/g, '')
    .replace(/\s+/g, '_')
    .substring(0, 100)
    .trim();
}

// HTTPS로 파일 다운로드
function downloadFile(url, filePath) {
  return new Promise((resolve, reject) => {
    const file = fs.createWriteStream(filePath);
    https.get(url, response => {
      if (response.statusCode === 302 || response.statusCode === 301) {
        // 리다이렉트 처리
        https.get(response.headers.location, res => {
          res.pipe(file);
          file.on('finish', () => {
            file.close();
            resolve(filePath);
          });
        }).on('error', reject);
      } else {
        response.pipe(file);
        file.on('finish', () => {
          file.close();
          resolve(filePath);
        });
      }
    }).on('error', reject);
  });
}

// 한 페이지에서 다운로드 처리
async function processPage(page, targetUniversities, downloadedFiles, stats) {
  const listItemSelector = 'div[class*="items-center"][class*="justify-between"][class*="gap-5"][class*="border-b"]';

  const listItems = await page.$$(listItemSelector);
  console.log(`  현재 페이지 항목: ${listItems.length}개`);

  for (let i = 0; i < listItems.length; i++) {
    if (stats.downloadCount >= CONFIG.limit) break;

    try {
      const item = listItems[i];
      const itemText = await item.textContent();

      if (!itemText?.includes('입시결과')) continue;

      // 대학명 추출
      const univMatch = itemText.match(/(\d{4}학년도)([^정수]+)(정시|수시)/);
      const univName = univMatch ? univMatch[2].trim() : `대학_${i}`;
      const admType = univMatch ? univMatch[3] : '';

      // seed 대학 필터링
      if (CONFIG.filterBySeed && targetUniversities.length > 0) {
        const matchedUniv = matchUniversity(univName, targetUniversities);
        if (!matchedUniv) {
          stats.skippedCount++;
          continue;
        }
      }

      // 이미 다운로드한 대학인지 확인
      const existingFile = downloadedFiles.find(f => f.includes(univName.replace(/\s+/g, '')));
      if (existingFile) {
        console.log(`  [스킵] 이미 다운로드됨: ${univName}`);
        continue;
      }

      console.log(`  ${stats.downloadCount + 1}. ${univName} (${admType})`);

      let downloadEl = await item.$('button:last-of-type, a:last-of-type');
      if (!downloadEl) {
        downloadEl = await item.$('svg');
        if (downloadEl) {
          downloadEl = await item.$('button, a, [role="button"]') || downloadEl;
        }
      }

      const clickTarget = downloadEl || item;

      const [download] = await Promise.all([
        page.waitForEvent('download', { timeout: 10000 }).catch(() => null),
        clickTarget.click()
      ]);

      if (download) {
        const suggestedName = download.suggestedFilename();
        const fileName = sanitizeFileName(suggestedName || `${univName}_${admType}_입시결과.pdf`);
        const filePath = path.join(CONFIG.outputDir, fileName);

        await download.saveAs(filePath);
        downloadedFiles.push(fileName);
        stats.downloadCount++;
        console.log(`     ✓ 저장: ${fileName}`);
      }

      await page.waitForTimeout(300);

    } catch (err) {
      // 무시
    }
  }
}

// 메인 크롤러
async function crawlJinhakPDFs() {
  parseArgs();
  ensureDir(CONFIG.outputDir);

  // 타겟 대학 목록 로드
  const targetUniversities = CONFIG.filterBySeed ? getTargetUniversities() : [];

  console.log('=== 진학사 입시결과 PDF 크롤러 v4 (Pagination) ===');
  console.log(`저장 경로: ${CONFIG.outputDir}`);
  console.log(`다운로드 제한: ${CONFIG.downloadAll ? '전체' : CONFIG.limit + '개'}`);
  console.log(`대학 필터: ${CONFIG.filterBySeed ? '활성 (' + targetUniversities.length + '개 대학)' : '비활성'}`);
  console.log(`디버그 모드: ${CONFIG.debug}`);
  console.log('');

  const browser = await chromium.launch({
    headless: CONFIG.headless,
  });

  const context = await browser.newContext({
    acceptDownloads: true,
    userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36',
  });

  const page = await context.newPage();
  const downloadedFiles = [];

  try {
    console.log('페이지 로드 중...');
    await page.goto(CONFIG.baseUrl, {
      waitUntil: 'networkidle',
      timeout: CONFIG.timeout
    });

    await page.waitForTimeout(2000);

    const stats = { downloadCount: 0, skippedCount: 0 };
    let currentPage = 1;
    const maxPages = 50; // 최대 페이지 수 제한

    // Pagination 루프
    while (stats.downloadCount < CONFIG.limit && currentPage <= maxPages) {
      console.log(`\n=== 페이지 ${currentPage} ===`);

      // 현재 페이지에서 다운로드
      await processPage(page, targetUniversities, downloadedFiles, stats);

      if (stats.downloadCount >= CONFIG.limit) {
        console.log(`\n다운로드 제한 도달: ${CONFIG.limit}개`);
        break;
      }

      // 다음 페이지 버튼 찾기 - 숫자 버튼 직접 탐색
      const nextPageNum = currentPage + 1;

      // 모든 버튼 중 다음 페이지 번호 찾기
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
        console.log(`\n다음 페이지(${nextPageNum})로 이동...`);
        await nextBtn.click();
        await page.waitForTimeout(2000);
        await page.waitForLoadState('networkidle').catch(() => {});
        currentPage++;
      } else {
        console.log(`\n페이지 ${nextPageNum} 버튼 없음 - 마지막 페이지`);
        break;
      }
    }

    console.log(`\n총 다운로드: ${stats.downloadCount}개`);
    console.log(`스킵된 대학 (seed에 없음): ${stats.skippedCount}개`);
    console.log(`탐색한 페이지: ${currentPage}개`);

  } catch (error) {
    console.error('오류:', error.message);
  } finally {
    await browser.close();
  }

  // 결과 요약
  console.log('\n=== 완료 ===');
  console.log(`다운로드된 파일: ${downloadedFiles.length}개`);
  downloadedFiles.forEach((f, i) => {
    console.log(`  ${i + 1}. ${path.basename(f)}`);
  });

  return downloadedFiles;
}

// 실행
crawlJinhakPDFs()
  .then(() => process.exit(0))
  .catch(err => {
    console.error('치명적 오류:', err);
    process.exit(1);
  });
