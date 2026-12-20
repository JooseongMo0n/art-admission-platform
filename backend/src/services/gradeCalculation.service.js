/**
 * 학생 성적 계산 서비스 (개선 버전)
 * 대학별 성적 반영 방법에 따라 학생의 내신 등급을 정확하게 계산
 *
 * 주요 개선사항:
 * 1. 교과-과목 매핑 적용 (curriculumMapping)
 * 2. 대학별 진로선택과목 변환규칙 적용 (careerConversionMapping)
 * 3. 요소별 비율(교과/출석/봉사) 적용 (elementRatioParser)
 * 4. 전형 매칭 정확도 개선
 */

const prisma = require('../utils/prisma');
const {
  findCurriculumBySubject,
  parseCurriculumsFromText,
  isCareerSubject
} = require('../config/curriculumMapping');
const {
  getCareerConversion,
  convertCareerGrade,
  convertCareerScore,
  CONVERSION_TYPES
} = require('../config/careerConversionMapping');
const {
  parseElementRatio,
  parseYearRatio,
  parseCommonCareerRatio,
  parseSubjectCounts,
  hasAttendanceReflection,
  hasVolunteerReflection
} = require('../utils/elementRatioParser');

// ============================================
// 기본 등급 계산 함수들
// ============================================

/**
 * 석차등급을 숫자로 변환 (classRank/totalStudents -> 등급)
 * @param {number} classRank - 석차
 * @param {number} totalStudents - 총 인원
 * @returns {number} 1-9 등급
 */
function calculateGradeFromRank(classRank, totalStudents) {
  if (!classRank || !totalStudents || totalStudents === 0) return null;

  const percentile = (classRank / totalStudents) * 100;

  // 9등급제 기준
  if (percentile <= 4) return 1;
  if (percentile <= 11) return 2;
  if (percentile <= 23) return 3;
  if (percentile <= 40) return 4;
  if (percentile <= 60) return 5;
  if (percentile <= 77) return 6;
  if (percentile <= 89) return 7;
  if (percentile <= 96) return 8;
  return 9;
}

/**
 * 기본 성취도(A-E)를 등급으로 변환 (일반과목용)
 * @param {string} achievementLevel - 성취도 (A, B, C, D, E)
 * @returns {number} 등급
 */
function achievementToGrade(achievementLevel) {
  const mapping = {
    'A': 1,
    'B': 2,
    'C': 4,
    'D': 6,
    'E': 8
  };
  return mapping[achievementLevel?.toUpperCase()] || null;
}

/**
 * 등급을 환산점수로 변환
 * @param {number} grade - 등급 (1-9)
 * @param {object} gradeScores - 등급별 환산점수 { grade1: 100, grade2: 99, ... }
 * @returns {number} 환산점수
 */
function gradeToScore(grade, gradeScores) {
  if (!grade || !gradeScores) return null;

  const key = `grade${Math.round(grade)}`;
  const score = gradeScores[key];

  return score !== undefined ? parseFloat(score) : null;
}

/**
 * 환산점수를 등급으로 역변환
 * @param {number} score - 환산점수
 * @param {object} gradeScores - 등급별 환산점수
 * @returns {number} 등급
 */
function scoreToGrade(score, gradeScores) {
  if (score === null || score === undefined || !gradeScores) return null;

  let closestGrade = 5;
  let minDiff = Infinity;

  for (let g = 1; g <= 9; g++) {
    const gradeScore = parseFloat(gradeScores[`grade${g}`] || 0);
    const diff = Math.abs(score - gradeScore);
    if (diff < minDiff) {
      minDiff = diff;
      closestGrade = g;
    }
  }

  return closestGrade;
}

/**
 * 정밀 등급 계산 (소수점 포함)
 * @param {number} score - 환산점수
 * @param {object} gradeScores - 등급별 환산점수
 * @returns {number} 소수점 등급
 */
function calculatePreciseGrade(score, gradeScores) {
  if (score === null || score === undefined || !gradeScores) return null;

  for (let g = 1; g <= 8; g++) {
    const upperScore = parseFloat(gradeScores[`grade${g}`] || 100);
    const lowerScore = parseFloat(gradeScores[`grade${g + 1}`] || 0);

    if (score >= lowerScore && score <= upperScore) {
      const range = upperScore - lowerScore;
      if (range === 0) return g;

      const position = (upperScore - score) / range;
      return g + position;
    }
  }

  return score >= parseFloat(gradeScores.grade1 || 100) ? 1 : 9;
}

/**
 * 기본 등급별 환산점수
 */
function getDefaultGradeScores() {
  return {
    grade1: 100, grade2: 99, grade3: 97, grade4: 95,
    grade5: 90, grade6: 85, grade7: 60, grade8: 20, grade9: 0
  };
}

// ============================================
// 학생 과목 성적에서 등급 추출
// ============================================

/**
 * 학생의 과목별 성적에서 등급 계산 (개선 버전)
 * @param {object} score - StudentSubjectScore 레코드
 * @param {string} universityName - 대학명 (진로선택 변환용)
 * @param {string} admissionType - 전형유형 (진로선택 변환용)
 * @returns {number|null} 계산된 등급
 */
function getGradeFromScore(score, universityName = null, admissionType = null) {
  // 진로선택과목인 경우 대학별 변환규칙 적용
  if (score.subjectCategory === 'career' || isCareerSubject(score.subjectName)) {
    if (score.achievementLevel) {
      // 대학별 변환규칙 적용
      if (universityName) {
        return convertCareerGrade(score.achievementLevel, universityName, admissionType);
      }
      // 기본 변환
      return achievementToGrade(score.achievementLevel);
    }
  }

  // 1. 이미 계산된 gradeLevel이 있으면 직접 사용 (PDF에서 석차등급이 제공된 경우)
  if (score.gradeLevel && score.gradeLevel >= 1 && score.gradeLevel <= 9) {
    return score.gradeLevel;
  }

  // 2. 석차(classRank)와 총인원이 있으면 백분위에서 등급 계산
  // 주의: classRank는 실제 석차(예: 50등)이며, 석차등급(1-9)이 아님
  if (score.classRank && score.classRank > 9 && score.totalStudents) {
    return calculateGradeFromRank(score.classRank, score.totalStudents);
  }

  // 3. 성취도(A-E)가 있으면 변환
  if (score.achievementLevel) {
    return achievementToGrade(score.achievementLevel);
  }

  return null;
}

// ============================================
// 출석/봉사 점수 계산
// ============================================

/**
 * 출석 점수 계산
 * @param {array} studentRecords - StudentRecord[] 배열
 * @param {number} maxScore - 출석 최대 점수 (elementRatio.attendance)
 * @returns {number} 출석 점수
 */
function calculateAttendanceScore(studentRecords, maxScore) {
  if (!studentRecords || studentRecords.length === 0 || maxScore === 0) {
    return 0;
  }

  // 전체 학년의 무단 결석/지각/조퇴/결과 합산
  let totalUnauthorizedDays = 0;

  for (const record of studentRecords) {
    // 무단결석
    const absenceDays = record.absenceDaysUnauthorized || 0;
    // 무단지각 3회 = 결석 1일
    const tardinessDays = Math.floor((record.tardinessUnauthorized || 0) / 3);
    // 무단조퇴 3회 = 결석 1일
    const earlyLeaveDays = Math.floor((record.earlyLeaveUnauthorized || 0) / 3);
    // 무단결과 3회 = 결석 1일
    const absenceDuringClassDays = Math.floor((record.absenceDuringClassUnauthorized || 0) / 3);

    totalUnauthorizedDays += absenceDays + tardinessDays + earlyLeaveDays + absenceDuringClassDays;
  }

  // 감점 계산 (무단결석 1일당 maxScore의 10% 감점, 최대 100% 감점)
  const deductionPerDay = maxScore / 10;
  const totalDeduction = Math.min(totalUnauthorizedDays * deductionPerDay, maxScore);

  return Math.max(0, maxScore - totalDeduction);
}

/**
 * 봉사활동 점수 계산
 * @param {array} studentActivities - StudentActivity[] (activityType='volunteer')
 * @param {number} maxScore - 봉사 최대 점수 (elementRatio.volunteer)
 * @returns {number} 봉사 점수
 */
function calculateVolunteerScore(studentActivities, maxScore) {
  if (!studentActivities || studentActivities.length === 0 || maxScore === 0) {
    return 0;
  }

  // 봉사활동 시간 합산
  const totalHours = studentActivities
    .filter(a => a.activityType === 'volunteer')
    .reduce((sum, a) => sum + (a.activityHours || 0), 0);

  // 일반적 기준: 봉사 20시간 이상 만점
  const requiredHours = 20;
  const ratio = Math.min(totalHours / requiredHours, 1);

  return maxScore * ratio;
}

// ============================================
// GradeReflection 조회 (정확한 매칭)
// ============================================

/**
 * GradeReflection 정확 매칭 조회
 * @param {string} universityName - 대학명
 * @param {string} admissionType - 전형유형
 * @param {string} departmentName - 학과명
 * @returns {Promise<object|null>}
 */
async function findGradeReflection(universityName, admissionType = null, departmentName = null) {
  if (!universityName) return null;

  // 1차: 대학+전형+학과 완전 매칭
  if (departmentName && admissionType) {
    const exactMatch = await prisma.gradeReflection.findFirst({
      where: {
        universityName,
        admissionType: { contains: admissionType },
        departmentName: { contains: departmentName }
      },
      orderBy: { year: 'desc' }
    });
    if (exactMatch) return exactMatch;
  }

  // 2차: 대학+전형 매칭 (전형유형 키워드 기반)
  if (admissionType) {
    // 전형유형에서 핵심 키워드 추출
    const typeKeywords = ['실기', '학교', '논술', '종합', '특기자', '농어촌', '특성화'];
    for (const keyword of typeKeywords) {
      if (admissionType.includes(keyword)) {
        const typeMatch = await prisma.gradeReflection.findFirst({
          where: {
            universityName,
            admissionType: { contains: keyword }
          },
          orderBy: { year: 'desc' }
        });
        if (typeMatch) return typeMatch;
      }
    }

    // 전형유형 직접 매칭
    const directMatch = await prisma.gradeReflection.findFirst({
      where: {
        universityName,
        admissionType: { contains: admissionType }
      },
      orderBy: { year: 'desc' }
    });
    if (directMatch) return directMatch;
  }

  // 3차: 대학명만 매칭 (폴백)
  return prisma.gradeReflection.findFirst({
    where: { universityName },
    orderBy: { year: 'desc' }
  });
}

// ============================================
// 교과 점수 계산 (개선 버전)
// ============================================

/**
 * 교과 점수 계산 (개선 버전)
 * @param {array} studentScores - StudentSubjectScore[] 배열
 * @param {object} gradeReflection - GradeReflection 데이터
 * @param {object} gradeScores - 등급별 환산점수
 * @param {object} yearRatio - 학년별 가중치
 * @returns {object} { score, yearDetails }
 */
function calculateAcademicScore(studentScores, gradeReflection, gradeScores, yearRatio) {
  if (!studentScores || studentScores.length === 0) {
    return { score: 0, yearDetails: {} };
  }

  const universityName = gradeReflection?.universityName;
  const admissionType = gradeReflection?.admissionType;

  // 반영 교과 추출
  const reflectionCurriculums = parseCurriculumsFromText(gradeReflection?.reflectionMethod);

  // 공통/진로선택 비율
  const commonCareerRatio = parseCommonCareerRatio(gradeReflection?.reflectionMethod);

  // 과목 수 제한
  const subjectCounts = parseSubjectCounts(gradeReflection?.reflectionMethod);

  // 학년별로 성적 그룹핑
  const scoresByYear = { 1: [], 2: [], 3: [] };
  const careerScoresByYear = { 1: [], 2: [], 3: [] };

  for (const score of studentScores) {
    // 등급 계산 (대학별 진로선택 변환규칙 적용)
    const grade = getGradeFromScore(score, universityName, admissionType);
    if (grade === null) continue;

    // 반영 교과 필터링 (개선된 로직)
    if (reflectionCurriculums !== null) {
      const curriculum = findCurriculumBySubject(score.subjectName);
      if (!curriculum || !reflectionCurriculums.includes(curriculum)) {
        continue;
      }
    }

    const credits = parseFloat(score.credits) || 1;
    const convertedScore = gradeToScore(grade, gradeScores);

    const scoreData = {
      subject: score.subjectName,
      grade,
      credits,
      score: convertedScore,
      isCareer: score.subjectCategory === 'career'
    };

    // 진로선택과목과 일반과목 분리
    if (score.subjectCategory === 'career') {
      if (careerScoresByYear[score.year]) {
        careerScoresByYear[score.year].push(scoreData);
      }
    } else {
      if (scoresByYear[score.year]) {
        scoresByYear[score.year].push(scoreData);
      }
    }
  }

  // 학년별 가중 평균 계산
  let totalWeightedScore = 0;
  let totalWeight = 0;
  const yearDetails = {};

  for (const year of [1, 2, 3]) {
    const commonScores = scoresByYear[year];
    const careerScores = careerScoresByYear[year];

    if (commonScores.length === 0 && careerScores.length === 0) continue;

    // 일반과목 평균 (상위 N과목 필터링)
    let commonAvgScore = 0;
    let commonCredits = 0;

    if (commonScores.length > 0) {
      // 성적순 정렬 (높은 점수 우선)
      const sortedCommon = [...commonScores].sort((a, b) => (b.score || 0) - (a.score || 0));

      // 교과당 과목 수 제한 적용
      let limitedScores = sortedCommon;
      if (subjectCounts.perCurriculum) {
        // 교과별 상위 N과목만 선택
        const byCurriculum = {};
        for (const s of sortedCommon) {
          const curriculum = findCurriculumBySubject(s.subject) || 'etc';
          if (!byCurriculum[curriculum]) byCurriculum[curriculum] = [];
          if (byCurriculum[curriculum].length < subjectCounts.perCurriculum) {
            byCurriculum[curriculum].push(s);
          }
        }
        limitedScores = Object.values(byCurriculum).flat();
      } else if (subjectCounts.total) {
        // 상위 N과목만 선택
        limitedScores = sortedCommon.slice(0, subjectCounts.total);
      }

      for (const s of limitedScores) {
        if (s.score !== null) {
          commonAvgScore += s.score * s.credits;
          commonCredits += s.credits;
        }
      }
      if (commonCredits > 0) {
        commonAvgScore = commonAvgScore / commonCredits;
      }
    }

    // 진로선택과목 평균 (상위 N과목 필터링)
    let careerAvgScore = 0;
    let careerCredits = 0;

    if (careerScores.length > 0) {
      // 성적순 정렬
      const sortedCareer = [...careerScores].sort((a, b) => (b.score || 0) - (a.score || 0));

      // 진로선택 최대 과목 수 제한
      let limitedCareer = sortedCareer;
      if (subjectCounts.careerMax) {
        limitedCareer = sortedCareer.slice(0, subjectCounts.careerMax);
      }

      for (const s of limitedCareer) {
        if (s.score !== null) {
          careerAvgScore += s.score * s.credits;
          careerCredits += s.credits;
        }
      }
      if (careerCredits > 0) {
        careerAvgScore = careerAvgScore / careerCredits;
      }
    }

    // 공통/진로선택 비율 적용한 학년 점수
    let yearAvgScore = 0;
    let yearTotalCredits = commonCredits + careerCredits;

    if (commonCareerRatio.career > 0 && careerCredits > 0) {
      // 공통/진로선택 비율 적용
      yearAvgScore = (commonAvgScore * commonCareerRatio.common / 100) +
                     (careerAvgScore * commonCareerRatio.career / 100);
    } else {
      // 전체 가중 평균
      if (yearTotalCredits > 0) {
        yearAvgScore = ((commonAvgScore * commonCredits) + (careerAvgScore * careerCredits)) / yearTotalCredits;
      }
    }

    if (yearTotalCredits > 0) {
      const yearWeight = yearRatio[`year${year}`];

      totalWeightedScore += yearAvgScore * yearWeight;
      totalWeight += yearWeight;

      // 학년별 평균 등급 계산 (gradeLevel 기반, 학점 가중)
      const allScores = [...commonScores, ...careerScores];
      let totalGradeWeighted = 0;
      let totalCreditsForGrade = 0;
      for (const s of allScores) {
        if (s.gradeLevel && s.credits) {
          totalGradeWeighted += s.gradeLevel * s.credits;
          totalCreditsForGrade += s.credits;
        }
      }
      const avgGradeLevel = totalCreditsForGrade > 0
        ? (totalGradeWeighted / totalCreditsForGrade).toFixed(2)
        : scoreToGrade(yearAvgScore, gradeScores);

      yearDetails[year] = {
        avgScore: yearAvgScore.toFixed(2),
        avgGrade: avgGradeLevel,
        commonSubjects: commonScores.length,
        careerSubjects: careerScores.length,
        totalCredits: yearTotalCredits
      };
    }
  }

  if (totalWeight === 0) {
    return { score: 0, yearDetails: {} };
  }

  const finalScore = totalWeightedScore / totalWeight;

  return {
    score: finalScore,
    yearDetails
  };
}

// ============================================
// 통합 성적 계산 함수 (메인)
// ============================================

/**
 * 특정 학생의 대학별 내신 환산 등급 계산 (개선 버전)
 * @param {number} studentId - 학생 ID
 * @param {string} universityName - 대학명
 * @param {string} admissionType - 전형유형 (optional)
 * @param {string} departmentName - 학과명 (optional)
 * @returns {Promise<{grade: number, score: number, details: object}|null>}
 */
async function calculateStudentGradeForUniversity(studentId, universityName, admissionType = null, departmentName = null) {
  try {
    // 1. 학생 데이터 병렬 조회
    const [studentScores, studentRecords, studentActivities] = await Promise.all([
      prisma.studentSubjectScore.findMany({
        where: { studentId },
        orderBy: [{ year: 'asc' }, { semester: 'asc' }]
      }),
      prisma.studentRecord.findMany({
        where: { studentId }
      }),
      prisma.studentActivity.findMany({
        where: { studentId, activityType: 'volunteer' }
      })
    ]);

    if (studentScores.length === 0) {
      return null;
    }

    // 2. 대학의 성적 반영 방법 조회 (정확한 매칭)
    const gradeReflection = await findGradeReflection(universityName, admissionType, departmentName);

    // 3. 각종 파서 적용
    const elementRatio = parseElementRatio(gradeReflection?.elementRatio);
    const yearRatio = parseYearRatio(gradeReflection?.gradeYearRatio);
    const gradeScores = gradeReflection?.gradeScores || getDefaultGradeScores();

    // 4. 교과 점수 계산 (개선된 로직)
    const academicResult = calculateAcademicScore(
      studentScores,
      gradeReflection,
      gradeScores,
      yearRatio
    );

    // 5. 출석 점수 계산
    const attendanceScore = hasAttendanceReflection(elementRatio)
      ? calculateAttendanceScore(studentRecords, elementRatio.attendance)
      : 0;

    // 6. 봉사 점수 계산
    const volunteerScore = hasVolunteerReflection(elementRatio)
      ? calculateVolunteerScore(studentActivities, elementRatio.volunteer)
      : 0;

    // 7. 요소별 가중합
    const totalScore =
      (academicResult.score * elementRatio.academic / 100) +
      attendanceScore +
      volunteerScore;

    // 8. 최종 등급 변환
    const finalGrade = scoreToGrade(totalScore, gradeScores);
    const preciseGrade = calculatePreciseGrade(totalScore, gradeScores);

    return {
      grade: finalGrade,
      preciseGrade: preciseGrade?.toFixed(2) || null,
      score: totalScore.toFixed(2),
      academicScore: academicResult.score.toFixed(2),
      attendanceScore: attendanceScore.toFixed(2),
      volunteerScore: volunteerScore.toFixed(2),
      yearDetails: academicResult.yearDetails,
      reflectionInfo: {
        universityName,
        admissionType: gradeReflection?.admissionType || '기본',
        elementRatio: gradeReflection?.elementRatio || '100/-/-',
        yearRatio: gradeReflection?.gradeYearRatio || '전학년동등',
        method: gradeReflection?.reflectionMethod?.substring(0, 100) || '전과목반영'
      }
    };
  } catch (error) {
    console.error('Grade calculation error:', error);
    return null;
  }
}

/**
 * 학생의 기본 평균 등급 계산 (대학 무관)
 * @param {number} studentId - 학생 ID
 * @returns {Promise<{avgGrade: number, details: object}|null>}
 */
async function calculateStudentAverageGrade(studentId) {
  try {
    const studentScores = await prisma.studentSubjectScore.findMany({
      where: { studentId }
    });

    if (studentScores.length === 0) return null;

    let totalGrade = 0;
    let totalCredits = 0;

    for (const score of studentScores) {
      const grade = getGradeFromScore(score);
      if (grade === null) continue;

      const credits = parseFloat(score.credits) || 1;
      totalGrade += grade * credits;
      totalCredits += credits;
    }

    if (totalCredits === 0) return null;

    const avgGrade = totalGrade / totalCredits;

    return {
      avgGrade: avgGrade.toFixed(2),
      totalSubjects: studentScores.length,
      totalCredits
    };
  } catch (error) {
    console.error('Average grade calculation error:', error);
    return null;
  }
}

/**
 * 여러 대학에 대한 학생 성적 일괄 계산
 * @param {number} studentId - 학생 ID
 * @param {Array<{universityName: string, admissionType: string, departmentName: string}>} universities - 대학 목록
 * @returns {Promise<Map<string, object>>}
 */
async function calculateGradesForUniversities(studentId, universities) {
  const results = new Map();

  for (const uni of universities) {
    const key = `${uni.universityName}_${uni.admissionType || ''}`;
    const result = await calculateStudentGradeForUniversity(
      studentId,
      uni.universityName,
      uni.admissionType,
      uni.departmentName
    );
    results.set(key, result);
  }

  return results;
}

// ============================================
// 수능 등급 계산 (SuneungCutoff 기반)
// ============================================

/**
 * 수능 표준점수로 등급 계산
 * @param {number} year - 수능 연도
 * @param {string} subject - 과목 (korean, math, english, inquiry)
 * @param {number} standardScore - 표준점수
 * @param {string} subjectDetail - 세부과목 (탐구과목용)
 * @returns {Promise<{grade: number, percentile: number, cutoffData: object}|null>}
 */
async function calculateSuneungGrade(year, subject, standardScore, subjectDetail = null) {
  try {
    const where = {
      year: parseInt(year),
      subject
    };

    if (subjectDetail) {
      where.subjectDetail = subjectDetail;
    } else {
      where.subjectDetail = null;
    }

    const cutoff = await prisma.suneungCutoff.findFirst({ where });

    if (!cutoff) {
      return null;
    }

    const score = parseInt(standardScore);
    let grade = 9;

    // 등급 계산 (1등급부터 확인)
    if (cutoff.grade1Min && score >= cutoff.grade1Min) {
      grade = 1;
    } else if (cutoff.grade2Min && score >= cutoff.grade2Min) {
      grade = 2;
    } else if (cutoff.grade3Min && score >= cutoff.grade3Min) {
      grade = 3;
    } else if (cutoff.grade4Min && score >= cutoff.grade4Min) {
      grade = 4;
    } else if (cutoff.grade5Min && score >= cutoff.grade5Min) {
      grade = 5;
    } else if (cutoff.grade6Min && score >= cutoff.grade6Min) {
      grade = 6;
    } else if (cutoff.grade7Min && score >= cutoff.grade7Min) {
      grade = 7;
    } else if (cutoff.grade8Min && score >= cutoff.grade8Min) {
      grade = 8;
    }

    // 백분위 추정 (등급별 기준 백분위)
    const gradePercentiles = {
      1: 96, 2: 89, 3: 77, 4: 60, 5: 40, 6: 23, 7: 11, 8: 4, 9: 0
    };

    return {
      standardScore: score,
      grade,
      percentile: gradePercentiles[grade],
      cutoffData: {
        grade1Min: cutoff.grade1Min,
        grade2Min: cutoff.grade2Min,
        grade3Min: cutoff.grade3Min,
        grade4Min: cutoff.grade4Min,
        grade5Min: cutoff.grade5Min,
        maxStandardScore: cutoff.maxStandardScore
      }
    };
  } catch (error) {
    console.error('calculateSuneungGrade error:', error);
    return null;
  }
}

/**
 * 여러 과목의 수능 등급 일괄 계산
 * @param {number} year - 수능 연도
 * @param {object} scores - { korean: 130, math: 135, inquiry1: { subject: '화학', score: 67 }, ... }
 * @returns {Promise<object>}
 */
async function calculateSuneungGrades(year, scores) {
  const results = {};

  // 국어
  if (scores.korean) {
    results.korean = await calculateSuneungGrade(year, 'korean', scores.korean);
  }

  // 수학
  if (scores.math) {
    results.math = await calculateSuneungGrade(year, 'math', scores.math);
  }

  // 탐구1
  if (scores.inquiry1) {
    results.inquiry1 = await calculateSuneungGrade(
      year, 'inquiry', scores.inquiry1.score, scores.inquiry1.subject
    );
  }

  // 탐구2
  if (scores.inquiry2) {
    results.inquiry2 = await calculateSuneungGrade(
      year, 'inquiry', scores.inquiry2.score, scores.inquiry2.subject
    );
  }

  return results;
}

/**
 * 수능 전체 등급컷 조회 (연도별)
 * @param {number} year - 수능 연도
 * @returns {Promise<object>}
 */
async function getSuneungCutoffs(year) {
  try {
    const cutoffs = await prisma.suneungCutoff.findMany({
      where: { year: parseInt(year) },
      orderBy: [
        { subject: 'asc' },
        { subjectDetail: 'asc' }
      ]
    });

    // 과목별로 그룹화
    const grouped = {};
    for (const cutoff of cutoffs) {
      if (!grouped[cutoff.subject]) {
        grouped[cutoff.subject] = [];
      }
      grouped[cutoff.subject].push(cutoff);
    }

    return grouped;
  } catch (error) {
    console.error('getSuneungCutoffs error:', error);
    return {};
  }
}

module.exports = {
  // 메인 함수
  calculateStudentGradeForUniversity,
  calculateStudentAverageGrade,
  calculateGradesForUniversities,

  // 기본 계산 함수
  calculateGradeFromRank,
  achievementToGrade,
  gradeToScore,
  scoreToGrade,
  calculatePreciseGrade,
  getDefaultGradeScores,

  // 내부 함수 (테스트용)
  getGradeFromScore,
  calculateAttendanceScore,
  calculateVolunteerScore,
  calculateAcademicScore,
  findGradeReflection,

  // 수능 등급 계산
  calculateSuneungGrade,
  calculateSuneungGrades,
  getSuneungCutoffs
};
