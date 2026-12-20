/**
 * Cutline 통합 시드 스크립트
 * 수시(학생부/실기) + 정시(가군/나군/다군) CSV 파일에서 입시결과 데이터를 읽어서 cutlines 테이블에 저장
 */
require('dotenv').config();
const fs = require('fs');
const path = require('path');
const { parse } = require('csv-parse/sync');
const prisma = require('../../src/utils/prisma');

const RESOURCES_DIR = path.join(__dirname, '../../ai/resources');

// CSV 파일 설정
const CSV_FILES = [
  { path: path.join(RESOURCES_DIR, '수시_학생부.csv'), type: 'susi', subType: '학생부' },
  { path: path.join(RESOURCES_DIR, '수시_실기.csv'), type: 'susi', subType: '실기' },
  { path: path.join(RESOURCES_DIR, '정시_가군.csv'), type: 'jungsi', subType: '가군' },
  { path: path.join(RESOURCES_DIR, '정시_나군.csv'), type: 'jungsi', subType: '나군' },
  { path: path.join(RESOURCES_DIR, '정시_다군.csv'), type: 'jungsi', subType: '다군' },
];

// 대학명 정규화 (shortName → fullName)
function normalizeUniversityName(name) {
  if (!name) return null;
  // 이미 '대학교'로 끝나면 그대로
  if (name.endsWith('대학교')) return name;
  // '대'로 끝나면 '대학교'로 변환
  if (name.endsWith('대')) return name + '학교';
  // 괄호가 있는 경우 처리: 홍익대(세종) → 홍익대학교(세종)
  const match = name.match(/^(.+대)\((.+)\)$/);
  if (match) {
    return match[1] + '학교(' + match[2] + ')';
  }
  return name + '학교';
}

// 숫자 파싱 (빈값, 쉼표 처리)
function parseDecimal(val) {
  if (!val || val.trim() === '') return null;
  // "3.5(70%)" 형식에서 숫자만 추출
  const numMatch = val.match(/^([\d.]+)/);
  if (!numMatch) return null;
  const num = parseFloat(numMatch[1].replace(/,/g, ''));
  return isNaN(num) ? null : num;
}

// 정수 파싱
function parseInt2(val) {
  if (!val || val.trim() === '') return null;
  const num = parseInt(val.replace(/,/g, ''));
  return isNaN(num) ? null : num;
}

async function seedCutlines() {
  console.log('=== Cutline 통합 시드 시작 ===\n');

  try {
    // 기존 데이터 삭제
    const deleted = await prisma.cutline.deleteMany({});
    console.log(`기존 cutline 데이터 ${deleted.count}개 삭제\n`);

    let totalCreated = 0;
    let totalSkipped = 0;

    for (const csvFile of CSV_FILES) {
      if (!fs.existsSync(csvFile.path)) {
        console.log(`파일 없음: ${csvFile.path}`);
        continue;
      }

      console.log(`\n=== ${csvFile.subType} (${csvFile.type}) 처리 중... ===`);

      const csvContent = fs.readFileSync(csvFile.path, 'utf-8');
      const records = parse(csvContent, {
        columns: true,
        skip_empty_lines: true,
        bom: true,
        relax_quotes: true,
        relax_column_count: true
      });

      console.log(`${records.length}개 레코드 발견`);

      let created = 0;
      let skipped = 0;

      for (const row of records) {
        // 수시 vs 정시 컬럼명 차이 처리
        const isSusi = csvFile.type === 'susi';

        const rawUniversityName = row['대학']?.trim();
        const departmentName = isSusi
          ? (row['모집단위'] || row['모집단위 (대학/학부/학과/전공)'])?.trim()
          : row['학과']?.trim();
        const admissionType = isSusi
          ? row['전형명']?.trim()
          : row['학교별 전형명']?.trim();

        if (!rawUniversityName || !departmentName) {
          skipped++;
          continue;
        }

        // 대학명 정규화
        const universityName = normalizeUniversityName(rawUniversityName);

        // 대학 찾기 (name 또는 shortName으로)
        let university = await prisma.university.findFirst({
          where: {
            OR: [
              { name: universityName },
              { shortName: rawUniversityName }
            ]
          }
        });

        if (!university) {
          // 대학이 없으면 스킵 (또는 필요시 생성)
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

        // examType 결정 (프론트엔드 메뉴 구분용)
        // 수시_생기부, 수시_실기, 정시_생기부, 정시_실기
        let examType;
        if (isSusi) {
          examType = csvFile.subType === '실기' ? 'susi_silgi' : 'susi_saenggibu';
        } else {
          // 정시: 전형유형으로 구분
          const jeonhyungType = row['전형유형']?.trim() || '';
          if (jeonhyungType.startsWith('실기')) {
            examType = 'jungsi_silgi';
          } else {
            examType = 'jungsi_saenggibu';  // 수능_, 학교_ 등
          }
        }

        // Cutline 데이터 준비
        const cutlineData = {
          universityId: university.id,
          departmentId: department.id,
          year: 2025,  // 2025학년도 입시결과
          admissionCategory: isSusi ? 'early' : 'regular',  // 수시: early, 정시: regular
          examType: examType,  // susi_saenggibu, susi_silgi, jungsi_saenggibu, jungsi_silgi
          admissionType: admissionType || '',  // 전형명
          admissionQuota: isSusi
            ? parseInt2(row['2026 모집인원']) || parseInt2(row['모집인원'])
            : parseInt2(row['모집인원']),
          prevYearQuota: isSusi
            ? parseInt2(row['모집인원'])
            : parseInt2(row['전모집인원']),
          competitionRatio: isSusi
            ? parseDecimal(row['경쟁률'])
            : parseDecimal(row['경쟁률']) || parseDecimal(row['전경쟁률']),
          maxScore: parseDecimal(row['합격선_최고']),
          avgScore: parseDecimal(row['합격선_평균']),
          minScore: parseDecimal(row['합격선_최저']),
          selectionCriteria: {
            ratio: row['전형요소 반영비율'] || row['전형요소비율'] || '',
            minimumRequirement: '',  // 수능 최저학력 (별도 관리)
            practicalSubject: row['실기과목'] || ''
          },
          minimumAcademicRequirement: null,  // 수능 최저학력 (별도 관리)
          remarks: row['전형요소(최저학력기준)'] || null,  // 전형요소/평가방법 → 비고
          hasPracticalExam: examType.includes('silgi')
        };

        // 정시인 경우 군 정보와 영어등급 추가
        if (!isSusi) {
          cutlineData.selectionCriteria.group = csvFile.subType;  // 가군/나군/다군
          cutlineData.selectionCriteria.englishGrade = {
            max: parseInt2(row['영어_최고']),
            avg: parseDecimal(row['영어_평균']),
            min: parseInt2(row['영어_최저'])
          };
        }

        // Cutline 생성
        await prisma.cutline.create({ data: cutlineData });
        created++;
      }

      console.log(`  생성: ${created}개, 스킵: ${skipped}개`);
      totalCreated += created;
      totalSkipped += skipped;
    }

    console.log(`\n=== 완료 ===`);
    console.log(`총 생성: ${totalCreated}개`);
    console.log(`총 스킵: ${totalSkipped}개`);

  } catch (error) {
    console.error('Cutline 시드 오류:', error);
    throw error;
  } finally {
    await prisma.$disconnect();
  }
}

seedCutlines()
  .then(() => {
    console.log('\n시드 완료!');
    process.exit(0);
  })
  .catch((error) => {
    console.error('\n시드 실패:', error);
    process.exit(1);
  });
