/**
 * 진학사 페이지 구조 확인용 테스트 스크립트
 */
const axios = require('axios');
const cheerio = require('cheerio');

async function testJinhaksa(code, name) {
  console.log(`\n=== ${name} (${code}) ===`);

  const url = `https://addon.jinhakapply.com/RatioV1/RatioH/Ratio${code}.html`;

  try {
    const res = await axios.get(url, { timeout: 10000 });
    const $ = cheerio.load(res.data);

    const title = $('title').text().trim();
    console.log('Title:', title);

    // 수시/정시/편입 구분
    const isTransfer = title.includes('편입') || title.includes('편입학');
    const isRegular = title.includes('정시');
    const isEarly = title.includes('수시') || (!isTransfer && !isRegular);
    console.log(`유형: ${isTransfer ? '편입' : isRegular ? '정시' : '수시'}`);

    // 전형 옵션 확인
    console.log('\n전형 옵션:');
    let hasTransferType = false;
    $('select#selType option').each((i, opt) => {
      const val = $(opt).attr('value');
      const text = $(opt).text().trim();
      if (val && val !== '0') {
        if (text.includes('편입')) hasTransferType = true;
        console.log(`  ${val}: ${text}`);
      }
    });
    console.log(`\n편입 전형 포함: ${hasTransferType}`);

    // 첫 번째 SelType div의 테이블 구조 확인
    console.log('\n첫 번째 전형 테이블 샘플:');
    const firstDiv = $('div[id^="SelType"]').first();
    const firstTable = firstDiv.find('table.tableRatio3').first();

    firstTable.find('tr').slice(0, 5).each((i, tr) => {
      const cells = [];
      $(tr).find('th, td').each((j, cell) => {
        const text = $(cell).text().trim().replace(/\s+/g, ' ').substring(0, 20);
        const hasUnit = $(cell).hasClass('unit') ? '[unit]' : '';
        cells.push(`${text}${hasUnit}`);
      });
      console.log(`  Row ${i}: ${cells.join(' | ')}`);
    });

  } catch (e) {
    console.log('에러:', e.message);
  }
}

async function main() {
  // 정상 데이터: 가천대
  await testJinhaksa('10190551', '가천대학교');

  // 문제 데이터: 경기대
  await testJinhaksa('1012251', '경기대학교');

  // 문제 데이터: 건양대
  await testJinhaksa('10100581', '건양대학교');

  // 추가 테스트: 동국대
  await testJinhaksa('10550471', '동국대학교');
}

main();
