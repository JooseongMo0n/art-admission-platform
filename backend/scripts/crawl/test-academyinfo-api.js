/**
 * 대학알리미 API 테스트 v2
 * - BasicInformationService: 대학 목록/코드 조회
 * - StudentService: 학생 현황 조회
 */
require('dotenv').config();
const axios = require('axios');
const { parseStringPromise } = require('xml2js');

const API_KEY = process.env.ACADEMY_INFO_API_KEY;

if (!API_KEY) {
  console.error('❌ ACADEMY_INFO_API_KEY가 .env에 설정되지 않았습니다.');
  process.exit(1);
}

// XML 파싱
async function parseXml(xmlData) {
  try {
    return await parseStringPromise(xmlData, { explicitArray: false });
  } catch (e) {
    return null;
  }
}

// API 호출
async function callApi(url) {
  console.log(`\n📡 ${url.substring(0, 120)}...`);
  try {
    const res = await axios.get(url, { timeout: 30000 });
    console.log(`   Status: ${res.status}, Type: ${typeof res.data}`);

    // JSON 응답인 경우
    if (typeof res.data === 'object') {
      return res.data;
    }

    // XML 응답인 경우
    const parsed = await parseXml(res.data);
    if (parsed?.response?.header?.resultCode === '00') {
      return parsed;
    }

    console.log('   응답:', JSON.stringify(res.data).substring(0, 300));
    return parsed;
  } catch (e) {
    console.log(`   ❌ 에러: ${e.message}`);
    return null;
  }
}

async function main() {
  console.log('=== 대학알리미 API 테스트 ===');
  console.log(`API 키: ${API_KEY.substring(0, 15)}...`);

  const svyYr = '2024';

  // 1. 대학 검색 목록 조회 (BasicInformationService)
  console.log('\n\n=== 1. 대학 검색 목록 조회 ===');
  const searchUrl = `https://openapi.academyinfo.go.kr/openapi/service/rest/BasicInformationService/getComparisonSchoolList?serviceKey=${API_KEY}&svyYr=${svyYr}&numOfRows=10`;
  const searchResult = await callApi(searchUrl);

  if (searchResult?.response?.body?.items?.item) {
    const items = [].concat(searchResult.response.body.items.item);
    console.log(`   ✅ 대학 ${items.length}개 조회됨`);
    items.slice(0, 3).forEach(i => console.log(`      - ${i.schlNm} (ID: ${i.schlId})`));
  }

  // 2. 공시년도 조회
  console.log('\n\n=== 2. 공시년도 조회 ===');
  const yearUrl = `https://openapi.academyinfo.go.kr/openapi/service/rest/BasicInformationService/getComparisonPubYear?serviceKey=${API_KEY}`;
  const yearResult = await callApi(yearUrl);

  if (yearResult?.response?.body?.items?.item) {
    const items = [].concat(yearResult.response.body.items.item);
    console.log(`   ✅ 공시년도: ${items.map(i => i.svyYr || i).join(', ')}`);
  }

  // 3. 학교 종류별 코드 조회
  console.log('\n\n=== 3. 학교종류별 코드 조회 ===');
  const codeUrl = `https://openapi.academyinfo.go.kr/openapi/service/rest/BasicInformationService/getCodeBySchoolKind?serviceKey=${API_KEY}`;
  const codeResult = await callApi(codeUrl);

  if (codeResult?.response?.body?.items?.item) {
    const items = [].concat(codeResult.response.body.items.item);
    console.log(`   ✅ 학교종류:`);
    items.forEach(i => console.log(`      - ${i.schlKndNm}: ${i.schlKndCd}`));
  }

  // 4. 특정 대학 학생현황 조회 (홍익대 테스트)
  // 먼저 홍익대 학교ID 찾기
  console.log('\n\n=== 4. 홍익대학교 검색 ===');
  const hongikUrl = `https://openapi.academyinfo.go.kr/openapi/service/rest/BasicInformationService/getComparisonSchoolList?serviceKey=${API_KEY}&svyYr=${svyYr}&schlNm=홍익&numOfRows=10`;
  const hongikResult = await callApi(hongikUrl);

  let hongikId = null;
  if (hongikResult?.response?.body?.items?.item) {
    const items = [].concat(hongikResult.response.body.items.item);
    console.log(`   ✅ 검색 결과:`);
    items.forEach(i => {
      console.log(`      - ${i.schlNm} (ID: ${i.schlId})`);
      if (i.schlNm?.includes('홍익대학교')) hongikId = i.schlId;
    });
  }

  // 5. StudentService - 신입생 경쟁률 조회
  if (hongikId) {
    console.log(`\n\n=== 5. 홍익대 신입생 경쟁률 (ID: ${hongikId}) ===`);
    const compUrl = `https://openapi.academyinfo.go.kr/openapi/service/rest/StudentService/getComparisonFreshmanCompetitionRate?serviceKey=${API_KEY}&schlId=${hongikId}&svyYr=${svyYr}`;
    const compResult = await callApi(compUrl);

    if (compResult?.response?.body?.items?.item) {
      console.log(`   ✅ 데이터:`, JSON.stringify(compResult.response.body.items.item, null, 2).substring(0, 500));
    }

    // 6. 신입생 충원현황
    console.log(`\n\n=== 6. 홍익대 신입생 충원현황 ===`);
    const enrollUrl = `https://openapi.academyinfo.go.kr/openapi/service/rest/StudentService/getComparisonFreshmanEnrollmentRate?serviceKey=${API_KEY}&schlId=${hongikId}&svyYr=${svyYr}`;
    const enrollResult = await callApi(enrollUrl);

    if (enrollResult?.response?.body?.items?.item) {
      console.log(`   ✅ 데이터:`, JSON.stringify(enrollResult.response.body.items.item, null, 2).substring(0, 500));
    }
  }

  console.log('\n\n=== 테스트 완료 ===');
}

main().catch(console.error);
