/**
 * 요소별 비율 파서
 * 교과/출석/봉사 반영 비율 파싱
 *
 * 패턴 예시:
 * - "100/-/-" → 교과 100%, 출석 0%, 봉사 0%
 * - "90/10/-" → 교과 90%, 출석 10%, 봉사 0%
 * - "70/15/15" → 교과 70%, 출석 15%, 봉사 15%
 * - "66.6/33.3/-" → 교과 66.6%, 출석 33.3%
 */

/**
 * 기본 요소별 비율 (교과만 100%)
 */
const DEFAULT_ELEMENT_RATIO = {
  academic: 100,
  attendance: 0,
  volunteer: 0
};

/**
 * 요소별 비율 파싱
 * @param {string} elementRatio - "100/-/-", "90/10/-", "70/15/15" 등
 * @returns {object} { academic: 비율, attendance: 비율, volunteer: 비율 }
 */
function parseElementRatio(elementRatio) {
  if (!elementRatio || elementRatio.trim() === '') {
    return { ...DEFAULT_ELEMENT_RATIO };
  }

  const trimmed = elementRatio.trim();

  // "/" 또는 ":" 로 분리
  const parts = trimmed.split(/[\/:]/).map(p => p.trim());

  if (parts.length !== 3) {
    // 3개가 아니면 기본값 반환
    return { ...DEFAULT_ELEMENT_RATIO };
  }

  const parseValue = (val) => {
    if (val === '-' || val === '' || val === null || val === undefined) {
      return 0;
    }
    // "감점" 같은 특수 값 처리
    if (val.includes('감점')) {
      return 0; // 감점은 별도 처리 필요
    }
    const num = parseFloat(val);
    return isNaN(num) ? 0 : num;
  };

  let academic = parseValue(parts[0]);
  let attendance = parseValue(parts[1]);
  let volunteer = parseValue(parts[2]);

  // 합계가 0이면 기본값 반환
  const total = academic + attendance + volunteer;
  if (total === 0) {
    return { ...DEFAULT_ELEMENT_RATIO };
  }

  // 합계가 100이 아니면 정규화 (100 기준)
  if (Math.abs(total - 100) > 0.01) {
    academic = (academic / total) * 100;
    attendance = (attendance / total) * 100;
    volunteer = (volunteer / total) * 100;
  }

  return {
    academic: Math.round(academic * 100) / 100,
    attendance: Math.round(attendance * 100) / 100,
    volunteer: Math.round(volunteer * 100) / 100
  };
}

/**
 * 학년별 비율 파싱
 * @param {string} gradeYearRatio - "100", "30:40:30", "20/40/40" 등
 * @returns {object} { year1: 비율, year2: 비율, year3: 비율 }
 */
function parseYearRatio(gradeYearRatio) {
  if (!gradeYearRatio || gradeYearRatio.trim() === '') {
    // 기본값: 동등 비율
    return { year1: 1, year2: 1, year3: 1 };
  }

  const trimmed = gradeYearRatio.trim();

  // "100"인 경우 전 학년 동등
  if (trimmed === '100' || trimmed === '전학년' || trimmed === '전 학년') {
    return { year1: 1, year2: 1, year3: 1 };
  }

  // "30:40:30", "30/40/30", "20/40/40" 형태 파싱
  const parts = trimmed.split(/[\/:]/).map(p => parseFloat(p.trim()));

  if (parts.length === 3 && parts.every(p => !isNaN(p))) {
    const total = parts[0] + parts[1] + parts[2];
    if (total === 0) {
      return { year1: 1, year2: 1, year3: 1 };
    }
    return {
      year1: parts[0] / total,
      year2: parts[1] / total,
      year3: parts[2] / total
    };
  }

  // "2단계 10" 같은 복잡한 형태는 전학년 동등으로 처리
  if (trimmed.includes('단계')) {
    return { year1: 1, year2: 1, year3: 1 };
  }

  // 파싱 실패 시 동등 비율
  return { year1: 1, year2: 1, year3: 1 };
}

/**
 * 공통/진로선택 비율 파싱
 * reflectionMethod 텍스트에서 비율 추출
 * @param {string} reflectionMethod - 반영방법 텍스트
 * @returns {object} { common: 비율, career: 비율 }
 */
function parseCommonCareerRatio(reflectionMethod) {
  if (!reflectionMethod) {
    return { common: 100, career: 0 };
  }

  const result = { common: null, career: null };

  // 패턴1: "공통과목(80%)" 또는 "일반선택과목 90%"
  const commonPattern = /(?:공통|일반)\s*(?:과목|선택)?\s*(?:과목)?\s*[:(]?\s*(\d+(?:\.\d+)?)\s*%/i;
  const commonMatch = reflectionMethod.match(commonPattern);
  if (commonMatch) {
    result.common = parseFloat(commonMatch[1]);
  }

  // 패턴2: "진로선택(20%)" 또는 "진로선택과목 10%"
  const careerPattern = /진로\s*(?:선택)?\s*(?:과목)?\s*[:(]?\s*(\d+(?:\.\d+)?)\s*%/i;
  const careerMatch = reflectionMethod.match(careerPattern);
  if (careerMatch) {
    result.career = parseFloat(careerMatch[1]);
  }

  // 비율이 하나만 있으면 보완
  if (result.common !== null && result.career === null) {
    result.career = 100 - result.common;
  } else if (result.common === null && result.career !== null) {
    result.common = 100 - result.career;
  } else if (result.common === null && result.career === null) {
    result.common = 100;
    result.career = 0;
  }

  // 합이 100이 아니면 정규화
  const total = result.common + result.career;
  if (total !== 100 && total > 0) {
    result.common = (result.common / total) * 100;
    result.career = (result.career / total) * 100;
  }

  return {
    common: Math.round(result.common * 100) / 100,
    career: Math.round(result.career * 100) / 100
  };
}

/**
 * 반영방법 텍스트에서 반영 교과 수 추출
 * @param {string} reflectionMethod - 반영방법 텍스트
 * @returns {object} { perCurriculum: 교과당과목수, total: 총과목수, careerMax: 진로선택최대 }
 */
function parseSubjectCounts(reflectionMethod) {
  if (!reflectionMethod) {
    return { perCurriculum: null, total: null, careerMax: null };
  }

  const result = { perCurriculum: null, total: null, careerMax: null };

  // 교과별 상위 N과목: "교과별 상위 3과목", "교과별 전과목"
  const perCurriculumPattern = /교과\s*별?\s*(?:상위\s*)?(\d+)\s*과목/;
  const perMatch = reflectionMethod.match(perCurriculumPattern);
  if (perMatch) {
    result.perCurriculum = parseInt(perMatch[1]);
  }

  // 총 N과목: "상위 18개 과목", "총 12과목"
  const totalPattern = /(?:상위|총)\s*(\d+)\s*(?:개\s*)?과목/;
  const totalMatch = reflectionMethod.match(totalPattern);
  if (totalMatch) {
    result.total = parseInt(totalMatch[1]);
  }

  // 진로선택 최대 과목: "진로선택 상위 3과목", "진로선택 우수 최대 3과목"
  const careerMaxPattern = /진로\s*(?:선택)?\s*(?:과목)?\s*(?:우수\s*)?(?:최대\s*)?(?:상위\s*)?(\d+)\s*(?:개\s*)?과목/;
  const careerMaxMatch = reflectionMethod.match(careerMaxPattern);
  if (careerMaxMatch) {
    result.careerMax = parseInt(careerMaxMatch[1]);
  }

  return result;
}

/**
 * 요소별 비율 객체가 유효한지 확인
 * @param {object} ratio - parseElementRatio 결과
 * @returns {boolean}
 */
function isValidElementRatio(ratio) {
  if (!ratio) return false;

  const { academic, attendance, volunteer } = ratio;
  if (typeof academic !== 'number' || typeof attendance !== 'number' || typeof volunteer !== 'number') {
    return false;
  }

  const total = academic + attendance + volunteer;
  return Math.abs(total - 100) < 0.1;
}

/**
 * 출석 점수가 반영되는지 확인
 * @param {object} ratio - parseElementRatio 결과
 * @returns {boolean}
 */
function hasAttendanceReflection(ratio) {
  return ratio && ratio.attendance > 0;
}

/**
 * 봉사 점수가 반영되는지 확인
 * @param {object} ratio - parseElementRatio 결과
 * @returns {boolean}
 */
function hasVolunteerReflection(ratio) {
  return ratio && ratio.volunteer > 0;
}

module.exports = {
  DEFAULT_ELEMENT_RATIO,
  parseElementRatio,
  parseYearRatio,
  parseCommonCareerRatio,
  parseSubjectCounts,
  isValidElementRatio,
  hasAttendanceReflection,
  hasVolunteerReflection
};
