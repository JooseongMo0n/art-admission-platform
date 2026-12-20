/**
 * Cutline 시드 스크립트
 * CSV 파일에서 입시요강 데이터를 읽어서 cutlines 테이블에 저장
 */
require('dotenv').config();
const fs = require('fs');
const path = require('path');
const { parse } = require('csv-parse/sync');
const prisma = require('../../src/utils/prisma');

// 대학명 정규화 함수
function normalizeUniversityName(name) {
  const mappings = {
    '홍익대': '홍익대학교',
    '국민대': '국민대학교',
    '건국대': '건국대학교',
    '건국대(글로컬)': '건국대학교_글로컬',
    '서울대': '서울대학교',
    '이화여대': '이화여자대학교',
    '중앙대': '중앙대학교',
    '중앙대(다빈치)': '중앙대학교_안성',
    '한양대': '한양대학교',
    '한양대(에리카)': '한양대학교_에리카',
    '경기대': '경기대학교',
    '경기대(수원)': '경기대학교_수원',
    '서경대': '서경대학교',
    '동국대': '동국대학교',
    '동국대(경주)': '동국대학교_경주',
    '성균관대': '성균관대학교',
    '세종대': '세종대학교',
    '숙명여대': '숙명여자대학교',
    '숭실대': '숭실대학교',
    '연세대': '연세대학교',
    '연세대(미래)': '연세대학교_미래',
    '고려대': '고려대학교',
    '고려대(세종)': '고려대학교_세종',
    // 여대 매핑
    '광주여대': '광주여자대학교',
    '덕성여대': '덕성여자대학교',
    '동덕여대': '동덕여자대학교',
    '서울여대': '서울여자대학교',
    '성신여대': '성신여자대학교',
    // 캠퍼스 매핑
    '강원대(삼척)': '강원대학교_삼척',
    '경동대(양주)': '경동대학교',
    '경희대(국제)': '경희대학교_국제',
    '동양대(동두천)': '동양대학교',
    '명지대(용인)': '명지대학교_용인',
    '상명대(천안)': '상명대학교_천안',
    '예원예술대(드림)': '예원예술대학교',
    '예원예술대(희망)': '예원예술대학교',
    '중부대(고양)': '중부대학교',
    '홍익대(세종)': '홍익대학교_세종',
    // 특수 대학
    '국립경국대': '한경국립대학교',
    '한국예술종합학교': '한국예술종합학교',
  };

  if (mappings[name]) {
    return mappings[name];
  }

  // 이미 '대학교' 또는 '학교'로 끝나면 그대로 반환
  if (name.endsWith('대학교') || name.endsWith('학교')) {
    return name;
  }

  // '대'로 끝나면 '대학교' 추가
  if (name.endsWith('대')) {
    return name + '학교';
  }

  return name + '대학교';
}

const CSV_PATH = path.join(__dirname, '../../ai/resources/수시_학생부.csv');

async function seedCutlines() {
  console.log('Cutline 시드 시작...');

  try {
    // CSV 파일 읽기
    const csvContent = fs.readFileSync(CSV_PATH, 'utf-8');
    const records = parse(csvContent, {
      columns: true,
      skip_empty_lines: true,
      bom: true,
      relax_quotes: true,
      relax_column_count: true
    });

    console.log(`총 ${records.length}개 레코드 발견`);

    // 기존 데이터 삭제
    await prisma.cutline.deleteMany({});
    console.log('기존 cutline 데이터 삭제 완료');

    let created = 0;
    let skipped = 0;

    for (const row of records) {
      const rawUniversityName = row['대학']?.trim();
      const departmentName = row['모집단위']?.trim();
      const admissionCategory = row['전형명']?.trim();
      const region = row['지역']?.trim();

      if (!rawUniversityName || !departmentName) {
        skipped++;
        continue;
      }

      // CSV의 짧은 대학명을 정식 대학명으로 변환
      const universityName = normalizeUniversityName(rawUniversityName);

      // 대학 찾기 (seed-universities.js에서 생성된 대학만 사용)
      let university = await prisma.university.findFirst({
        where: { name: universityName }
      });

      if (!university) {
        // seed에 없는 대학은 스킵하거나, 필요시 생성
        console.log(`대학을 찾을 수 없음: ${rawUniversityName} → ${universityName}`);
        skipped++;
        continue;
      }

      // 학과 찾기 또는 생성
      let department = await prisma.department.findFirst({
        where: {
          name: departmentName,
          universityId: university.id
        }
      });

      if (!department) {
        department = await prisma.department.create({
          data: {
            name: departmentName,
            universityId: university.id
          }
        });
      }

      // Cutline 생성
      const prevQuota = parseInt(row['모집인원']) || null;
      const quota = parseInt(row['2026 모집인원']) || prevQuota;

      // 경쟁률, 합격선 파싱
      const parseDecimal = (val) => {
        if (!val || val.trim() === '') return null;
        const num = parseFloat(val.replace(/,/g, ''));
        return isNaN(num) ? null : num;
      };

      await prisma.cutline.create({
        data: {
          universityId: university.id,
          departmentId: department.id,
          year: 2026,
          admissionCategory: 'early',  // 수시_학생부.csv이므로 'early' (수시/정시 구분)
          admissionType: admissionCategory,  // 전형명 (학교장추천, 교과성적우수자 등)
          admissionQuota: quota,
          prevYearQuota: prevQuota,
          competitionRatio: parseDecimal(row['경쟁률']),
          maxScore: parseDecimal(row['합격선_최고']),
          avgScore: parseDecimal(row['합격선_평균']),
          minScore: parseDecimal(row['합격선_최저']),
          selectionCriteria: {
            ratio: row['전형요소 반영비율'] || '',
            minimumRequirement: ''  // 수능 최저학력 (별도 관리)
          },
          minimumAcademicRequirement: null,  // 수능 최저학력 (별도 관리)
          remarks: row['전형요소(최저학력기준)'] || null,  // 전형요소/평가방법 → 비고
          hasPracticalExam: false
        }
      });

      created++;
    }

    console.log(`Cutline 시드 완료: ${created}개 생성, ${skipped}개 스킵`);

  } catch (error) {
    console.error('Cutline 시드 오류:', error);
    throw error;
  } finally {
    await prisma.$disconnect();
  }
}

seedCutlines()
  .then(() => {
    console.log('시드 완료!');
    process.exit(0);
  })
  .catch((error) => {
    console.error('시드 실패:', error);
    process.exit(1);
  });
