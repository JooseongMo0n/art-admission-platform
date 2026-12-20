/**
 * 학과별 전형유형 업데이트
 * - parsed_admission_types.json 기반으로 대학별 전형유형 추출
 * - Department.admissionType 컬럼 업데이트
 */
require('dotenv').config();
const prisma = require('../src/utils/prisma');
const fs = require('fs');
const path = require('path');

// 전형유형 간소화 매핑
function simplifyAdmissionType(rawType) {
  if (!rawType) return null;
  const t = rawType.trim();

  if (t.includes('학생부위주(교과)') || t.includes('교과성적')) return '교과';
  if (t.includes('학생부위주(종합)') || t.includes('종합평가')) return '학종';
  if (t.includes('실기위주') || t.includes('실기/실적')) return '실기';
  if (t.includes('논술위주') || t.includes('논술')) return '논술';
  if (t.includes('수능위주') || t === '기타') return null; // 수능/기타는 제외

  return null;
}

async function updateDeptAdmissionTypes() {
  console.log('=== 학과별 전형유형 업데이트 ===\n');

  // 1. JSON 파일 읽기
  const jsonPath = path.resolve(__dirname, '../../docs/fromsheet/parsed_admission_types.json');

  if (!fs.existsSync(jsonPath)) {
    console.error('parsed_admission_types.json 파일이 없습니다.');
    process.exit(1);
  }

  const admissionData = JSON.parse(fs.readFileSync(jsonPath, 'utf8'));
  console.log(`대학 수: ${Object.keys(admissionData).length}개\n`);

  // 2. 대학별 전형유형 집계
  const univAdmissionTypes = {};

  for (const [univName, data] of Object.entries(admissionData)) {
    const types = new Set();

    // 수시 전형에서 전형유형 추출
    data.수시?.forEach(item => {
      const simpleType = simplifyAdmissionType(item.전형유형);
      if (simpleType) types.add(simpleType);
    });

    // 정시 전형은 보통 수능위주이므로 제외

    univAdmissionTypes[univName] = [...types];
  }

  // 통계 출력
  console.log('=== 대학별 전형유형 현황 ===');
  const sampleUnivs = ['홍익대학교', '서울대학교', '국립목포대학교', '동국대학교', '한양대학교'];
  sampleUnivs.forEach(univ => {
    if (univAdmissionTypes[univ]) {
      console.log(`  ${univ}: ${univAdmissionTypes[univ].join(', ')}`);
    }
  });

  // 3. 전형유형별 대학 수 통계
  const typeStats = { '교과': 0, '학종': 0, '실기': 0, '논술': 0 };
  Object.values(univAdmissionTypes).forEach(types => {
    types.forEach(t => {
      if (typeStats[t] !== undefined) typeStats[t]++;
    });
  });
  console.log('\n=== 전형유형별 대학 수 ===');
  Object.entries(typeStats).forEach(([t, count]) => {
    console.log(`  ${t}: ${count}개 대학`);
  });

  // 4. Department 테이블 업데이트
  console.log('\n=== Department 테이블 업데이트 ===');

  // 모든 대학 조회
  const universities = await prisma.university.findMany({
    include: { departments: true }
  });

  console.log(`DB 대학 수: ${universities.length}개`);

  let updatedCount = 0;
  let notFoundCount = 0;

  for (const univ of universities) {
    // 대학명 매칭 (캠퍼스 구분 제거)
    let matchedTypes = univAdmissionTypes[univ.name];

    // 매칭 안되면 부분 매칭 시도
    if (!matchedTypes) {
      const baseName = univ.name.replace(/대학교?/, '').replace(/_.*/, '');
      for (const [jsonName, types] of Object.entries(univAdmissionTypes)) {
        if (jsonName.includes(baseName) || baseName.includes(jsonName.replace(/대학교?/, ''))) {
          matchedTypes = types;
          break;
        }
      }
    }

    if (matchedTypes && matchedTypes.length > 0) {
      const admissionTypeStr = matchedTypes.join(',');

      // 해당 대학의 모든 학과 업데이트
      for (const dept of univ.departments) {
        await prisma.department.update({
          where: { id: dept.id },
          data: { admissionType: admissionTypeStr }
        });
        updatedCount++;
      }
    } else {
      notFoundCount++;
      if (univ.departments.length > 0) {
        console.log(`  매칭 안됨: ${univ.name} (${univ.departments.length}개 학과)`);
      }
    }
  }

  console.log(`\n업데이트 완료: ${updatedCount}개 학과`);
  console.log(`매칭 안된 대학: ${notFoundCount}개`);

  // 5. 결과 확인
  const sample = await prisma.department.findMany({
    take: 10,
    where: { admissionType: { not: null } },
    include: { university: { select: { name: true } } }
  });

  console.log('\n=== 샘플 데이터 확인 ===');
  sample.forEach(d => {
    console.log(`  ${d.university.name} > ${d.name}: ${d.admissionType}`);
  });
}

updateDeptAdmissionTypes()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
