/**
 * 학과별 전형유형 정확 업데이트
 * collect-dept-admission-types.js로 수집한 데이터를 DB에 반영
 *
 * 사용법:
 *   node scripts/update-dept-admission-types-accurate.js           # 실제 업데이트
 *   node scripts/update-dept-admission-types-accurate.js --dry-run # 테스트 (DB 변경 없음)
 */
require('dotenv').config();
const prisma = require('../src/utils/prisma');
const fs = require('fs');
const path = require('path');

// ========================================
// 학과명 매칭 로직
// ========================================

/**
 * 학과명 정규화 (비교용)
 */
function normalizeDeptName(name) {
  if (!name) return '';
  return name
    .replace(/\s+/g, '')        // 공백 제거
    .replace(/[_\-·]/g, '')     // 특수문자 제거
    .replace(/학과$/, '')       // '학과' 접미사 제거
    .replace(/학부$/, '')       // '학부' 접미사 제거
    .replace(/전공$/, '')       // '전공' 접미사 제거
    .toLowerCase();
}

/**
 * DB 학과 목록에서 크롤링된 학과명과 매칭되는 학과 찾기
 */
function findMatchingDepartment(dbDepts, crawledName) {
  const normalizedCrawled = normalizeDeptName(crawledName);

  // 1. 정확한 매칭
  let match = dbDepts.find(d => d.name === crawledName);
  if (match) return match;

  // 2. 정규화 후 매칭
  match = dbDepts.find(d => normalizeDeptName(d.name) === normalizedCrawled);
  if (match) return match;

  // 3. 앞 10자 부분 매칭
  if (crawledName.length >= 5) {
    const prefix = normalizedCrawled.substring(0, Math.min(10, normalizedCrawled.length));
    match = dbDepts.find(d => normalizeDeptName(d.name).startsWith(prefix));
    if (match) return match;
  }

  // 4. 핵심 키워드 매칭 (예: "시각디자인" 포함)
  const keywords = extractKeywords(crawledName);
  for (const keyword of keywords) {
    match = dbDepts.find(d => normalizeDeptName(d.name).includes(keyword));
    if (match) return match;
  }

  return null;
}

/**
 * 학과명에서 핵심 키워드 추출
 */
function extractKeywords(name) {
  const keywords = [];
  const normalized = normalizeDeptName(name);

  // 주요 키워드 패턴
  const patterns = [
    '시각디자인', '산업디자인', '패션디자인', '공간디자인', '영상디자인',
    '회화', '조소', '판화', '한국화', '서양화',
    '미술', '조형', '공예', '도예', '금속',
    '애니메이션', '만화', '웹툰', '영상', '영화',
    '음악', '성악', '피아노', '관현악', '작곡',
    '무용', '발레', '한국무용', '현대무용',
    '체육', '태권도', '스포츠',
    '건축', '실내', '인테리어',
    '광고', '홍보', '미디어', '커뮤니케이션'
  ];

  for (const pattern of patterns) {
    if (normalized.includes(pattern.toLowerCase().replace(/\s/g, ''))) {
      keywords.push(pattern.toLowerCase().replace(/\s/g, ''));
    }
  }

  return keywords;
}

// ========================================
// 메인 업데이트 함수
// ========================================

async function updateDepartmentAdmissionTypes(dryRun = false) {
  console.log('===========================================');
  console.log('학과별 전형유형 정확 업데이트');
  if (dryRun) console.log('*** DRY-RUN 모드 (DB 변경 없음) ***');
  console.log('===========================================\n');

  // 1. JSON 파일 로드
  const jsonPath = path.resolve(__dirname, '../data/dept-admission-types.json');

  if (!fs.existsSync(jsonPath)) {
    console.error('데이터 파일이 없습니다.');
    console.log('먼저 node scripts/collect-dept-admission-types.js 실행하세요.');
    process.exit(1);
  }

  const deptTypeData = JSON.parse(fs.readFileSync(jsonPath, 'utf8'));
  console.log(`로드된 대학 수: ${Object.keys(deptTypeData).length}개\n`);

  // 2. DB에서 대학 목록 조회
  const universities = await prisma.university.findMany({
    include: { departments: true }
  });
  console.log(`DB 대학 수: ${universities.length}개\n`);

  // 통계
  let updatedCount = 0;
  let notFoundUnivs = [];
  let unmatchedDepts = [];

  // 3. 대학별 업데이트
  for (const [jsonUnivName, deptTypes] of Object.entries(deptTypeData)) {
    // 대학 찾기
    const university = findUniversity(universities, jsonUnivName);

    if (!university) {
      notFoundUnivs.push(jsonUnivName);
      continue;
    }

    console.log(`\n[${university.name}] 처리 중...`);
    const dbDepts = university.departments;

    for (const [crawledDept, types] of Object.entries(deptTypes)) {
      const matchedDept = findMatchingDepartment(dbDepts, crawledDept);

      if (matchedDept) {
        const admissionTypeStr = types.join(',');

        if (!dryRun) {
          await prisma.department.update({
            where: { id: matchedDept.id },
            data: { admissionType: admissionTypeStr }
          });
        }

        console.log(`  ✓ ${matchedDept.name}: ${admissionTypeStr}`);
        updatedCount++;
      } else {
        unmatchedDepts.push({
          university: university.name,
          crawledDept,
          types
        });
      }
    }
  }

  // 4. 결과 출력
  console.log('\n===========================================');
  console.log('업데이트 완료');
  console.log('===========================================');
  console.log(`업데이트된 학과: ${updatedCount}개`);
  console.log(`매칭 안 된 대학: ${notFoundUnivs.length}개`);
  console.log(`매칭 안 된 학과: ${unmatchedDepts.length}개`);

  // 5. 매칭 실패 로그 저장
  if (unmatchedDepts.length > 0) {
    const unmatchedPath = path.resolve(__dirname, '../data/unmatched-departments.json');
    fs.writeFileSync(unmatchedPath, JSON.stringify({
      notFoundUniversities: notFoundUnivs,
      unmatchedDepartments: unmatchedDepts
    }, null, 2), 'utf8');
    console.log(`\n매칭 실패 로그: ${unmatchedPath}`);
  }

  // 6. 샘플 확인
  if (!dryRun) {
    console.log('\n=== 업데이트된 샘플 데이터 ===');
    const samples = await prisma.department.findMany({
      take: 10,
      where: { admissionType: { not: null } },
      include: { university: { select: { name: true } } },
      orderBy: { updatedAt: 'desc' }
    });

    for (const d of samples) {
      console.log(`  ${d.university.name} > ${d.name}: ${d.admissionType}`);
    }
  }
}

/**
 * JSON 대학명으로 DB 대학 찾기
 */
function findUniversity(universities, jsonUnivName) {
  // 정확한 매칭
  let match = universities.find(u => u.name === jsonUnivName);
  if (match) return match;

  // "대학교" 붙여서 매칭
  if (!jsonUnivName.includes('대학교')) {
    match = universities.find(u => u.name === jsonUnivName + '대학교');
    if (match) return match;
  }

  // 부분 매칭 (앞부분)
  const baseName = jsonUnivName.replace(/대학교?$/, '');
  match = universities.find(u => u.name.startsWith(baseName));
  if (match) return match;

  // 포함 매칭
  match = universities.find(u => u.name.includes(baseName) || baseName.includes(u.name.replace(/대학교?$/, '')));

  return match;
}

// ========================================
// 메인
// ========================================

async function main() {
  const args = process.argv.slice(2);
  const dryRun = args.includes('--dry-run');

  try {
    await updateDepartmentAdmissionTypes(dryRun);
  } catch (error) {
    console.error('실행 오류:', error);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

main();
