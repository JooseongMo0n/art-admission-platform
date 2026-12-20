/**
 * 실기 전형 Cutline 시드 스크립트
 * 수시_실기.csv 파일에서 실기 전형 데이터를 읽어서 cutlines 테이블에 저장
 */
require('dotenv').config();
const fs = require('fs');
const path = require('path');
const { parse } = require('csv-parse/sync');
const prisma = require('../../src/utils/prisma');
const { normalizeUniversityName } = require('../../src/utils/universityNameMapping');

const CSV_PATH = path.join(__dirname, '../../ai/resources/수시_실기.csv');

/**
 * 전형요소 반영비율에서 실기 비율 추출
 * 예: "학생부교과30+실기70 or 학생부교과40+실기60" → 70
 * 예: "실기100" → 100
 * 예: "1단계:학생부60+실기40 2단계:1단계70+면접30" → 40
 */
function extractPracticalRatio(ratioString) {
  if (!ratioString) return null;

  // "실기" 다음에 오는 숫자를 찾음
  const match = ratioString.match(/실기\s*(\d+)/);
  if (match) {
    return parseInt(match[1], 10);
  }
  return null;
}

/**
 * 모집단위에서 학과명과 세부전공 분리
 * 예: "애니메이션학과_상상과표현" → { department: "애니메이션학과", specialty: "상상과표현" }
 */
function parseDepartment(rawDepartment) {
  if (!rawDepartment) return { department: null, specialty: null };

  const parts = rawDepartment.split('_');
  return {
    department: parts[0]?.trim(),
    specialty: parts.slice(1).join('_').trim() || null
  };
}

async function seedPracticalCutlines() {
  console.log('실기 전형 Cutline 시드 시작...');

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

    console.log(`총 ${records.length}개 실기 전형 레코드 발견`);

    let created = 0;
    let updated = 0;
    let skipped = 0;

    for (const row of records) {
      const rawUniversityName = row['대학']?.trim();
      const rawDepartment = row['모집단위 (대학/학부/학과/전공)']?.trim();
      const admissionType = row['전형명']?.trim();
      const region = row['지역']?.trim();
      const ratioString = row['전형요소 반영비율']?.trim();
      const practicalSubject = row[' 실기과목']?.trim() || row['실기과목']?.trim();

      if (!rawUniversityName || !rawDepartment) {
        skipped++;
        continue;
      }

      // CSV의 짧은 대학명을 정식 대학명으로 변환
      const universityName = normalizeUniversityName(rawUniversityName);

      // 대학 찾기
      const university = await prisma.university.findFirst({
        where: { name: universityName }
      });

      if (!university) {
        console.log(`대학을 찾을 수 없음: ${rawUniversityName} → ${universityName}`);
        skipped++;
        continue;
      }

      // 모집단위 파싱
      const { department: deptName, specialty } = parseDepartment(rawDepartment);

      // 학과 찾기 또는 생성
      let department = await prisma.department.findFirst({
        where: {
          name: deptName,
          universityId: university.id
        }
      });

      if (!department) {
        department = await prisma.department.create({
          data: {
            name: deptName,
            universityId: university.id
          }
        });
      }

      // 실기 비율 추출
      const practicalRatio = extractPracticalRatio(ratioString);

      // 모집인원 파싱
      const prevQuota = parseInt(row['모집 인원']) || null;
      const quota = parseInt(row['2026 모집 인원']) || prevQuota;

      // 기존 cutline 확인 (대학 + 학과 + 전형명 + 연도 기준)
      const existingCutline = await prisma.cutline.findFirst({
        where: {
          universityId: university.id,
          departmentId: department.id,
          admissionType: admissionType,
          year: 2026
        }
      });

      // selectionCriteria 구성
      const selectionCriteria = {
        ratio: ratioString || '',
        practicalSubject: practicalSubject || '',
        specialty: specialty || ''
      };

      if (existingCutline) {
        // 기존 데이터 업데이트 (실기 정보 추가)
        await prisma.cutline.update({
          where: { id: existingCutline.id },
          data: {
            hasPracticalExam: true,
            practicalExamRatio: practicalRatio,
            selectionCriteria: selectionCriteria,
            admissionQuota: quota,
            prevYearQuota: prevQuota
          }
        });
        updated++;
      } else {
        // 새로 생성
        await prisma.cutline.create({
          data: {
            universityId: university.id,
            departmentId: department.id,
            year: 2026,
            admissionType: admissionType,
            admissionQuota: quota,
            prevYearQuota: prevQuota,
            selectionCriteria: selectionCriteria,
            hasPracticalExam: true,
            practicalExamRatio: practicalRatio
          }
        });
        created++;
      }
    }

    console.log(`실기 전형 Cutline 시드 완료: ${created}개 생성, ${updated}개 업데이트, ${skipped}개 스킵`);

  } catch (error) {
    console.error('실기 전형 Cutline 시드 오류:', error);
    throw error;
  } finally {
    await prisma.$disconnect();
  }
}

seedPracticalCutlines()
  .then(() => {
    console.log('시드 완료!');
    process.exit(0);
  })
  .catch((error) => {
    console.error('시드 실패:', error);
    process.exit(1);
  });
