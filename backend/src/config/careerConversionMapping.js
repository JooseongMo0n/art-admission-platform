/**
 * 진로선택과목 성취도(A/B/C) → 등급 변환 규칙
 * 대학별로 다른 변환 방식 적용
 *
 * 데이터 출처: ai/resources/학생부교과반영.csv
 */

/**
 * 대학별 진로선택과목 등급 변환 규칙
 * 키 형식: "대학명" 또는 "대학명_전형유형"
 * 값: { A: 등급, B: 등급, C: 등급 }
 */
const CAREER_GRADE_MAP = {
  // 기본값 (대부분의 대학) - A:1등급, B:2등급, C:4등급
  'default': { A: 1, B: 2, C: 4 },

  // === 특수 케이스 (대학별 상이한 규칙) ===

  // 국민대 - 학교전형은 A:1, B:3, C:5
  '국민대_학교': { A: 1, B: 3, C: 5 },
  '국민대_실기': { A: 1, B: 3, C: 5 }, // 점수 기반이지만 등급으로 환산

  // 서울과학기술대 - A:1, B:3, C:6
  '서울과학기술대': { A: 1, B: 3, C: 6 },
  '서울과기대': { A: 1, B: 3, C: 6 },

  // 숙명여대 - A:1, B:3, C:5
  '숙명여대': { A: 1, B: 3, C: 5 },

  // 삼육대 - 점수 기반 (100/99/98) → 등급 환산: A:1, B:1, C:2
  '삼육대': { A: 1, B: 1, C: 2 },

  // 상명대 - 점수 기반 (100/96/90) → 등급 환산: A:1, B:2, C:5
  '상명대': { A: 1, B: 2, C: 5 },

  // === 표준 규칙 사용 대학 (A:1, B:2, C:4) ===
  '경기대': { A: 1, B: 2, C: 4 },
  '명지대': { A: 1, B: 2, C: 4 },
  '성신여대': { A: 1, B: 2, C: 4 },

  // === 점수 기반 변환이 필요한 대학 ===
  // (별도 CAREER_SCORE_MAP 사용)
};

/**
 * 대학별 진로선택과목 점수 변환 규칙
 * 일부 대학은 등급이 아닌 점수로 직접 환산
 * 키 형식: "대학명" 또는 "대학명_전형유형"
 * 값: { A: 점수, B: 점수, C: 점수 }
 */
const CAREER_SCORE_MAP = {
  // 경희대 - 진로선택 점수 직접 반영
  '경희대_실기': { A: 100, B: 80, C: 60 },

  // 국민대 - 점수 기반
  '국민대_실기': { A: 100, B: 98, C: 90 },

  // 삼육대 - 높은 점수대
  '삼육대': { A: 100, B: 99, C: 98 },

  // 상명대 - 점수 기반
  '상명대': { A: 100, B: 96, C: 90 },

  // 서울여대 - 가산점 형태 (1.0/0.9/0.5)
  '서울여대': { A: 1.0, B: 0.9, C: 0.5, isBonus: true },

  // 연세대 - 특수 점수 체계 (20/15/10)
  '연세대': { A: 20, B: 15, C: 10, maxScore: 20 },

  // 홍익대 - 10점 만점
  '홍익대': { A: 10, B: 9, C: 7, maxScore: 10 },
};

/**
 * 진로선택과목 변환 방식 타입
 */
const CONVERSION_TYPES = {
  GRADE: 'grade',     // 등급으로 직접 변환 (A→1등급)
  SCORE: 'score',     // 점수로 변환 후 등급 환산
  BONUS: 'bonus',     // 가산점 방식
};

/**
 * 대학별 진로선택과목 변환규칙 조회
 * @param {string} universityName - 대학명
 * @param {string} admissionType - 전형유형 (optional)
 * @returns {object} { type, gradeMap, scoreMap }
 */
function getCareerConversion(universityName, admissionType = null) {
  if (!universityName) {
    return {
      type: CONVERSION_TYPES.GRADE,
      gradeMap: CAREER_GRADE_MAP['default']
    };
  }

  // 키 조합 시도 순서: 대학명_전형유형 > 대학명 > default
  const keys = [];

  if (admissionType) {
    // 전형유형에서 핵심 키워드 추출
    const typeKeyword = extractTypeKeyword(admissionType);
    if (typeKeyword) {
      keys.push(`${universityName}_${typeKeyword}`);
    }
    keys.push(`${universityName}_${admissionType}`);
  }
  keys.push(universityName);
  keys.push('default');

  // 점수 기반 매핑 먼저 확인
  for (const key of keys) {
    if (CAREER_SCORE_MAP[key]) {
      const scoreMap = CAREER_SCORE_MAP[key];
      return {
        type: scoreMap.isBonus ? CONVERSION_TYPES.BONUS : CONVERSION_TYPES.SCORE,
        scoreMap,
        gradeMap: CAREER_GRADE_MAP[key] || CAREER_GRADE_MAP['default']
      };
    }
  }

  // 등급 기반 매핑
  for (const key of keys) {
    if (CAREER_GRADE_MAP[key]) {
      return {
        type: CONVERSION_TYPES.GRADE,
        gradeMap: CAREER_GRADE_MAP[key]
      };
    }
  }

  return {
    type: CONVERSION_TYPES.GRADE,
    gradeMap: CAREER_GRADE_MAP['default']
  };
}

/**
 * 전형유형에서 핵심 키워드 추출
 * @param {string} admissionType - 전형유형
 * @returns {string|null}
 */
function extractTypeKeyword(admissionType) {
  if (!admissionType) return null;

  const keywords = ['실기', '학교', '논술', '종합', '특기자', '농어촌'];
  for (const keyword of keywords) {
    if (admissionType.includes(keyword)) {
      return keyword;
    }
  }
  return null;
}

/**
 * 진로선택과목 성취도를 등급으로 변환
 * @param {string} achievementLevel - 성취도 (A, B, C)
 * @param {string} universityName - 대학명
 * @param {string} admissionType - 전형유형 (optional)
 * @returns {number} 등급 (1-9)
 */
function convertCareerGrade(achievementLevel, universityName, admissionType = null) {
  const conversion = getCareerConversion(universityName, admissionType);

  if (!achievementLevel) return null;

  const level = achievementLevel.toUpperCase();
  if (!['A', 'B', 'C'].includes(level)) return null;

  // 등급 기반 변환
  if (conversion.type === CONVERSION_TYPES.GRADE) {
    return conversion.gradeMap[level] || null;
  }

  // 점수 기반 변환 - 점수를 등급으로 환산
  if (conversion.type === CONVERSION_TYPES.SCORE) {
    const score = conversion.scoreMap[level];
    return scoreToApproxGrade(score, conversion.scoreMap.maxScore);
  }

  // 가산점 방식 - 기본 등급 반환 (가산점은 별도 처리)
  if (conversion.type === CONVERSION_TYPES.BONUS) {
    return conversion.gradeMap[level] || CAREER_GRADE_MAP['default'][level];
  }

  return CAREER_GRADE_MAP['default'][level];
}

/**
 * 진로선택과목 성취도를 점수로 변환
 * @param {string} achievementLevel - 성취도 (A, B, C)
 * @param {string} universityName - 대학명
 * @param {string} admissionType - 전형유형 (optional)
 * @returns {number|null} 점수
 */
function convertCareerScore(achievementLevel, universityName, admissionType = null) {
  const conversion = getCareerConversion(universityName, admissionType);

  if (!achievementLevel) return null;

  const level = achievementLevel.toUpperCase();
  if (!['A', 'B', 'C'].includes(level)) return null;

  if (conversion.scoreMap) {
    return conversion.scoreMap[level];
  }

  // 점수 매핑이 없으면 등급을 기본 점수로 변환
  const grade = conversion.gradeMap[level];
  return gradeToDefaultScore(grade);
}

/**
 * 점수를 대략적 등급으로 변환
 * @param {number} score - 점수
 * @param {number} maxScore - 최대 점수 (기본 100)
 * @returns {number} 등급 (1-9)
 */
function scoreToApproxGrade(score, maxScore = 100) {
  if (score === null || score === undefined) return null;

  // 최대 점수 기준 백분율 계산
  const ratio = (score / maxScore) * 100;

  if (ratio >= 99) return 1;
  if (ratio >= 96) return 2;
  if (ratio >= 93) return 3;
  if (ratio >= 88) return 4;
  if (ratio >= 80) return 5;
  if (ratio >= 70) return 6;
  if (ratio >= 55) return 7;
  if (ratio >= 40) return 8;
  return 9;
}

/**
 * 등급을 기본 점수로 변환
 * @param {number} grade - 등급 (1-9)
 * @returns {number} 점수
 */
function gradeToDefaultScore(grade) {
  const defaultScores = {
    1: 100, 2: 99, 3: 97, 4: 95,
    5: 90, 6: 85, 7: 60, 8: 20, 9: 0
  };
  return defaultScores[grade] || 0;
}

/**
 * reflectionMethod 텍스트에서 진로선택과목 변환규칙 추출
 * @param {string} text - 반영방법 텍스트
 * @returns {object|null} { A: 값, B: 값, C: 값, isScore: boolean }
 */
function parseCareerConversionFromText(text) {
  if (!text) return null;

  const result = { A: null, B: null, C: null, isScore: false };
  let matched = false;

  // 패턴1: "A:1등급, B:2등급, C:4등급" 또는 "A=1등급"
  const gradePattern = /([ABC])\s*[:=]\s*(\d+(?:\.\d+)?)\s*등급/gi;
  let gradeMatch;
  while ((gradeMatch = gradePattern.exec(text)) !== null) {
    const level = gradeMatch[1].toUpperCase();
    result[level] = parseFloat(gradeMatch[2]);
    matched = true;
  }

  if (matched) return result;

  // 패턴2: "A:100(1등급), B:98(3등급)" - 점수(등급) 형태
  const mixedPattern = /([ABC])\s*[:=]\s*(\d+(?:\.\d+)?)\s*\((\d+)\s*등급\)/gi;
  let mixedMatch;
  while ((mixedMatch = mixedPattern.exec(text)) !== null) {
    const level = mixedMatch[1].toUpperCase();
    result[level] = parseFloat(mixedMatch[3]); // 등급 사용
    matched = true;
  }

  if (matched) return result;

  // 패턴3: "A:100, B:80, C:60" - 점수만
  const scorePattern = /([ABC])\s*[:=]\s*(\d+(?:\.\d+)?)\s*(?:점)?(?:\s*,|\s*\/|\s*$|\))/gi;
  let scoreMatch;
  while ((scoreMatch = scorePattern.exec(text)) !== null) {
    const level = scoreMatch[1].toUpperCase();
    const value = parseFloat(scoreMatch[2]);
    result[level] = value;
    result.isScore = true;
    matched = true;
  }

  return matched ? result : null;
}

module.exports = {
  CAREER_GRADE_MAP,
  CAREER_SCORE_MAP,
  CONVERSION_TYPES,
  getCareerConversion,
  convertCareerGrade,
  convertCareerScore,
  scoreToApproxGrade,
  gradeToDefaultScore,
  parseCareerConversionFromText
};
