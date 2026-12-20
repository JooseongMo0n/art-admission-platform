/**
 * 대학어디가 (adiga.kr) 크롤링
 * 학과별 전형유형 데이터 수집
 */
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

// 전형유형 간소화 매핑
function simplifyAdmissionType(typeName) {
  if (!typeName) return null;
  const t = typeName.trim();

  if (t.includes('학생부교과') || t.includes('교과성적') || t.includes('지역인재(교과)')) return '교과';
  if (t.includes('학생부종합') || t.includes('종합평가') || t.includes('서류평가')) return '학종';
  if (t.includes('실기') || t.includes('실기/실적') || t.includes('특기자')) return '실기';
  if (t.includes('논술')) return '논술';
  if (t.includes('수능') || t.includes('정시') || t.includes('일반전형')) return '수능';

  return t;
}

async function crawlUniversity(page, univName) {
  console.log(`\n=== ${univName} 검색 ===`);
  const results = [];

  // 검색 페이지로 이동
  const searchUrl = `https://www.adiga.kr/man/sch/searchView.do?menuId=PCMANSCH5001&checkMiss=1&search=${encodeURIComponent(univName)}`;
  await page.goto(searchUrl, { waitUntil: 'networkidle', timeout: 60000 });
  await page.waitForTimeout(3000);

  // 스크린샷 1 - 검색 결과
  await page.screenshot({ path: `/tmp/adiga-${univName}-1.png`, fullPage: true });
  console.log('검색 결과 페이지 로드');

  // "전형정보 바로가기" 링크 클릭
  try {
    const link = await page.$('a:has-text("전형정보 바로가기"), button:has-text("전형정보 바로가기")');
    if (link) {
      console.log('전형정보 바로가기 클릭');
      await link.click();
      await page.waitForTimeout(3000);
    } else {
      // 또는 "전형정보" 탭 클릭
      const tab = await page.$('a:has-text("전형정보"), button:has-text("전형정보")');
      if (tab) {
        console.log('전형정보 탭 클릭');
        await tab.click();
        await page.waitForTimeout(3000);
      }
    }
  } catch (e) {
    console.log('전형정보 링크 클릭 실패:', e.message);
  }

  // 스크린샷 2 - 전형정보 페이지
  await page.screenshot({ path: `/tmp/adiga-${univName}-2.png`, fullPage: true });
  console.log('현재 URL:', page.url());

  // 왼쪽 대학명 검색창에 입력하여 필터링
  try {
    const univInput = await page.$('input[placeholder*="대학명"]');
    if (univInput) {
      await univInput.fill(univName);
      await page.waitForTimeout(500);

      // 검색 버튼 클릭 (돋보기 아이콘)
      const searchIcon = await page.$('input[placeholder*="대학명"] + button, input[placeholder*="대학명"] ~ button');
      if (searchIcon) {
        await searchIcon.click();
      } else {
        await univInput.press('Enter');
      }
      await page.waitForTimeout(3000);
      console.log(`대학명 "${univName}" 필터링 완료`);
    }
  } catch (e) {
    console.log('대학명 필터링 실패:', e.message);
  }

  // 스크린샷 3 - 필터링 후
  await page.screenshot({ path: `/tmp/adiga-${univName}-3.png`, fullPage: true });

  // "전체보기" 버튼 클릭 (더 많은 데이터 로드)
  try {
    const moreBtn = await page.$('text=전체보기');
    if (moreBtn) {
      await moreBtn.click();
      await page.waitForTimeout(2000);
    }
  } catch (e) {}

  // 페이지 HTML 구조 분석 - 더 자세히
  const pageStructure = await page.evaluate(() => {
    const info = {
      lists: [],
      divs: [],
      tables: []
    };

    // ul/li 구조 확인
    document.querySelectorAll('ul').forEach((ul, idx) => {
      const items = ul.querySelectorAll('li');
      if (items.length > 5) {
        const sampleText = items[0]?.textContent?.trim().substring(0, 100);
        info.lists.push({
          index: idx,
          itemCount: items.length,
          className: ul.className,
          sample: sampleText
        });
      }
    });

    // div 기반 리스트 확인
    document.querySelectorAll('[class*="list"], [class*="item"], [class*="row"]').forEach((el, idx) => {
      const text = el.textContent?.trim();
      if (text?.includes('홍익대학교') && text.length < 200 && idx < 20) {
        info.divs.push({
          tag: el.tagName,
          className: el.className,
          text: text.substring(0, 100)
        });
      }
    });

    // 테이블 확인
    document.querySelectorAll('table').forEach((table, idx) => {
      const rows = table.querySelectorAll('tr');
      info.tables.push({
        index: idx,
        rowCount: rows.length,
        className: table.className,
        parentClass: table.parentElement?.className
      });
    });

    // 페이지 전체에서 학과 데이터 형태 확인
    const bodyHTML = document.body.innerHTML;
    const deptPattern = /홍익대학교[^\n<]{0,100}/g;
    const matches = bodyHTML.match(deptPattern);
    info.deptMatches = matches?.slice(0, 15) || [];

    return info;
  });

  console.log('\n=== 페이지 구조 분석 ===');

  console.log(`\nul/li 리스트: ${pageStructure.lists.length}개`);
  pageStructure.lists.forEach(l => {
    console.log(`  - ${l.itemCount}개 항목, class="${l.className}", sample: ${l.sample?.substring(0, 50)}`);
  });

  console.log(`\ndiv 기반 요소: ${pageStructure.divs.length}개`);
  pageStructure.divs.slice(0, 5).forEach(d => {
    console.log(`  - <${d.tag}> class="${d.className}": ${d.text?.substring(0, 50)}`);
  });

  console.log(`\n테이블: ${pageStructure.tables.length}개`);
  pageStructure.tables.forEach(t => {
    console.log(`  - ${t.rowCount}행, class="${t.className}", parent="${t.parentClass}"`);
  });

  console.log('\n학과 데이터 패턴:');
  pageStructure.deptMatches.slice(0, 10).forEach(m => console.log(`  - ${m.substring(0, 80)}`));

  // ul/li 구조에서 데이터 추출
  const deptList = await page.evaluate(() => {
    const results = [];

    // 홍익대학교가 포함된 ul 찾기
    document.querySelectorAll('ul').forEach(ul => {
      const lis = ul.querySelectorAll('li');
      if (lis.length >= 6 && lis.length <= 10) {
        const firstLiText = lis[0]?.textContent?.trim();
        if (firstLiText?.includes('홍익대학교')) {
          // 각 li에서 데이터 추출
          const data = {
            university: lis[0]?.textContent?.trim().replace(/\s+/g, ' '),
            department: lis[1]?.textContent?.trim().replace(/\s+/g, ' '),
            region: lis[2]?.textContent?.trim().replace(/\s+/g, ' '),
            competition: lis[3]?.textContent?.trim().replace(/\s+/g, ' '),
            quota: lis[4]?.textContent?.trim().replace(/\s+/g, ' '),
            result: lis[5]?.textContent?.trim().replace(/\s+/g, ' ')
          };

          if (data.department && !data.department.includes('대학명')) {
            results.push(data);
          }
        }
      }
    });

    return results;
  });

  console.log(`\n추출된 학과 수: ${deptList.length}건`);
  deptList.slice(0, 10).forEach(d => {
    console.log(`  - ${d.university} | ${d.department} | ${d.region} | 모집 ${d.quota}명`);
  });

  // 전형유형별 필터링하여 학과 추출
  // 먼저 "전형" 필터 섹션 펼치기
  console.log('\n--- 전형 필터 섹션 펼치기 ---');

  try {
    // "전형" 라벨 클릭하여 드롭다운 펼치기
    const filterSection = await page.$('text=전형 >> xpath=..');
    if (filterSection) {
      await filterSection.click();
      await page.waitForTimeout(1000);
    }
  } catch (e) {
    console.log('전형 섹션 펼치기 실패:', e.message);
  }

  await page.screenshot({ path: `/tmp/adiga-${univName}-filter.png`, fullPage: true });

  const admissionTypes = ['학생부위주(교과)', '학생부위주(종합)', '실기위주', '논술위주'];
  const deptByType = {};

  for (const admType of admissionTypes) {
    console.log(`\n--- ${admType} 필터링 ---`);

    try {
      // JavaScript로 체크박스 직접 조작
      const checked = await page.evaluate((typeText) => {
        const lis = document.querySelectorAll('li');
        for (const li of lis) {
          if (li.textContent?.includes(typeText)) {
            const checkbox = li.querySelector('input[type="checkbox"]');
            if (checkbox) {
              checkbox.click();
              return true;
            }
            // 또는 li 자체 클릭
            li.click();
            return true;
          }
        }
        return false;
      }, admType);

      if (checked) {
        await page.waitForTimeout(2000);

        // 필터링된 학과 추출
        const filteredDepts = await page.evaluate((univName) => {
          const results = [];
          document.querySelectorAll('ul').forEach(ul => {
            const lis = ul.querySelectorAll('li');
            if (lis.length >= 6 && lis.length <= 10) {
              const firstLiText = lis[0]?.textContent?.trim();
              if (firstLiText?.includes(univName.replace('대학교', ''))) {
                const dept = lis[1]?.textContent?.trim().replace(/\s+/g, ' ');
                if (dept && !dept.includes('대학명') && !dept.includes('학과명')) {
                  results.push(dept);
                }
              }
            }
          });
          return [...new Set(results)];
        }, univName);

        console.log(`  ${admType}: ${filteredDepts.length}개 학과`);
        filteredDepts.slice(0, 3).forEach(d => console.log(`    - ${d}`));

        deptByType[admType] = filteredDepts;

        // 체크박스 해제
        await page.evaluate((typeText) => {
          const lis = document.querySelectorAll('li');
          for (const li of lis) {
            if (li.textContent?.includes(typeText)) {
              const checkbox = li.querySelector('input[type="checkbox"]');
              if (checkbox) checkbox.click();
              else li.click();
              break;
            }
          }
        }, admType);
        await page.waitForTimeout(1000);
      } else {
        console.log(`  ${admType} 체크박스 찾지 못함`);
      }
    } catch (e) {
      console.log(`  ${admType} 필터 실패:`, e.message);
    }
  }

  // 결과 정리: 학과별 전형유형 매핑
  const deptAdmissionMap = {};
  for (const [admType, depts] of Object.entries(deptByType)) {
    for (const dept of depts) {
      if (!deptAdmissionMap[dept]) {
        deptAdmissionMap[dept] = [];
      }
      // 간소화된 전형유형
      let simpleType = admType;
      if (admType.includes('교과')) simpleType = '교과';
      else if (admType.includes('종합')) simpleType = '학종';
      else if (admType.includes('실기')) simpleType = '실기';
      else if (admType.includes('논술')) simpleType = '논술';

      if (!deptAdmissionMap[dept].includes(simpleType)) {
        deptAdmissionMap[dept].push(simpleType);
      }
    }
  }

  console.log(`\n=== 학과별 전형유형 매핑 (${Object.keys(deptAdmissionMap).length}개 학과) ===`);
  Object.entries(deptAdmissionMap).slice(0, 15).forEach(([dept, types]) => {
    console.log(`  ${dept}: ${types.join(', ')}`);
  });

  await page.screenshot({ path: `/tmp/adiga-${univName}-final.png`, fullPage: true });
  console.log(`\n최종 스크린샷: /tmp/adiga-${univName}-final.png`);

  return { deptList, deptByType, deptAdmissionMap };
}

async function crawlAdiga() {
  const browser = await chromium.launch({ headless: false });
  const context = await browser.newContext({
    userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36'
  });
  const page = await context.newPage();

  console.log('=== 대학어디가 크롤링 ===\n');

  try {
    await crawlUniversity(page, '홍익대학교');
    await page.waitForTimeout(2000);

  } catch (error) {
    console.error('에러:', error.message);
  } finally {
    await browser.close();
  }
}

crawlAdiga().catch(console.error);
