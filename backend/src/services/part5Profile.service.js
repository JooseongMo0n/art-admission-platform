/**
 * Part5 프로필 병합 서비스
 *
 * 모집요강(UniversityProfile)과 전공가이드북(DepartmentProfile)을 병합하여
 * Part5 지원학교별 맞춤 심화 분석 데이터를 생성합니다.
 *
 * 우선순위:
 * - 학과별 데이터(DepartmentProfile) > 대학 데이터(UniversityProfile)
 * - 학과별 데이터가 없으면 대학 데이터로 fallback
 */

const prisma = require('../utils/prisma');

/**
 * Part5용 통합 프로필 조회
 *
 * @param {string} universityName - 대학명
 * @param {string} departmentName - 학과명
 * @returns {Object} Part5에 필요한 schoolSpecificAnalysis 데이터
 */
async function getPart5Profile(universityName, departmentName) {
  // 1. 대학 프로필 조회 (모집요강에서 추출)
  const universityProfile = await prisma.universityProfile.findUnique({
    where: { universityName }
  });

  // 2. 대학 ID 조회
  const university = await prisma.university.findFirst({
    where: { name: universityName }
  });

  // 3. 학과 프로필 조회 (전공가이드북에서 추출)
  let departmentProfile = null;
  if (university) {
    departmentProfile = await prisma.departmentProfile.findUnique({
      where: {
        universityId_departmentName: {
          universityId: university.id,
          departmentName
        }
      }
    });

    // 정확한 학과명으로 못 찾으면 부분 매칭 시도
    if (!departmentProfile) {
      // 검색명이 DB명을 포함하거나, DB명이 검색명을 포함하는 경우 모두 매칭
      // 예: "시각디자인전공" ↔ "디자인학과" 매칭
      const normalizedSearch = departmentName.replace(/(학과|전공|학부|과)$/g, '');

      // 1. DB departmentName이 검색어를 포함하는지 확인
      departmentProfile = await prisma.departmentProfile.findFirst({
        where: {
          universityId: university.id,
          departmentName: { contains: departmentName }
        }
      });

      // 2. 못 찾으면 정규화된 이름으로 재시도
      if (!departmentProfile && normalizedSearch) {
        departmentProfile = await prisma.departmentProfile.findFirst({
          where: {
            universityId: university.id,
            departmentName: { contains: normalizedSearch }
          }
        });
      }

      // 3. 역방향 매칭: 검색어가 DB명을 포함하는지 확인
      // 예: "시각디자인" 검색 → "디자인학과" 매칭 (디자인이 시각디자인에 포함됨)
      if (!departmentProfile) {
        const allProfiles = await prisma.departmentProfile.findMany({
          where: { universityId: university.id }
        });

        // DB 학과명(정규화) 중에서 검색어에 포함되는 것 찾기
        departmentProfile = allProfiles.find(p => {
          const dbNormalized = p.departmentName.replace(/(학과|전공|학부|과)$/g, '');
          return normalizedSearch.includes(dbNormalized) || departmentName.includes(dbNormalized);
        }) || null;
      }
    }
  }

  // 4. 데이터 병합
  return mergeProfiles(universityProfile, departmentProfile);
}

/**
 * UniversityProfile과 DepartmentProfile 병합
 *
 * @param {Object} univProfile - 대학 프로필 (모집요강)
 * @param {Object} deptProfile - 학과 프로필 (전공가이드북)
 * @returns {Object} 병합된 schoolSpecificAnalysis 데이터
 */
function mergeProfiles(univProfile, deptProfile) {
  const result = {
    // 1. 인재상 - 학과별 우선, 없으면 대학
    coreIdealCandidates: [],

    // 2. 가점 요소
    bonusFactors: [],

    // 3. 합격생 공통 패턴
    admittedPatterns: {
      setak: '',
      club: '',
      autonomous: '',
      commonPoint: ''
    },

    // 4. 멘토 코멘트 (AI 생성 - 여기서는 빈값)
    mentorComment: '',

    // 5. 핵심 평가 요소 비교
    coreEvaluationComparison: [],

    // 6. 비교과 요소
    extracurricularComparison: [],

    // 7. 합격생 공통 특징
    admittedCommonTraits: [],

    // 8. 교육과정
    curriculum: {
      departmentIntro: '',
      modules: {
        basic: '',
        advanced: '',
        relatedModules: '',
        setak: ''
      },
      careerPaths: [],
      evaluationPoints: ''
    },

    // 9. 추천 탐구 키워드
    recommendedKeywords: [],

    // 10. 평가 비율 (모집요강에서만)
    evaluationRatios: [],
    evaluationRatioHighlight: ''
  };

  // === 학과 프로필 데이터 우선 적용 ===
  if (deptProfile) {
    // 인재상
    if (deptProfile.idealCandidates && Array.isArray(deptProfile.idealCandidates)) {
      result.coreIdealCandidates = deptProfile.idealCandidates;
    }

    // 가점 요소
    if (deptProfile.bonusFactors && deptProfile.bonusFactors.length > 0) {
      result.bonusFactors = deptProfile.bonusFactors;
    }

    // 학생부 연결 팁 → 합격생 공통 패턴
    if (deptProfile.studyConnectionTips) {
      const tips = deptProfile.studyConnectionTips;
      result.admittedPatterns = {
        setak: tips.setak || '',
        club: tips.clubActivity || '',
        autonomous: tips.autonomous || '',
        commonPoint: tips.projectCollaboration || tips.selfStudy || ''
      };
    }

    // 교육과정
    if (deptProfile.curriculum || deptProfile.departmentIntro) {
      const curriculum = deptProfile.curriculum || {};
      result.curriculum = {
        departmentIntro: deptProfile.departmentIntro || '',
        modules: {
          basic: curriculum.basic || '',
          advanced: curriculum.advanced || '',
          relatedModules: curriculum.relatedModules || '',
          setak: deptProfile.studyConnectionTips?.setak || ''
        },
        careerPaths: deptProfile.careerPaths || [],
        evaluationPoints: deptProfile.evaluationPoints?.mainFocus || '',
        mentorSummary: curriculum.mentorSummary || ''
      };
    }

    // 평가 포인트 → 합격생 공통 특징
    if (deptProfile.evaluationPoints) {
      const ep = deptProfile.evaluationPoints;
      result.admittedCommonTraits = [
        {
          trait: '핵심 평가 요소',
          criteria: ep.mainFocus || '',
          admittedPattern: ep.admittedPattern || '',
          myAnalysis: '' // AI 분석에서 채움
        },
        {
          trait: '교수진 관점',
          criteria: ep.professorView || '',
          admittedPattern: ep.growthPotential || '',
          myAnalysis: ''
        }
      ].filter(t => t.criteria); // 빈 값 제거
    }

    // 추천 키워드
    if (deptProfile.recommendedKeywords && deptProfile.recommendedKeywords.length > 0) {
      result.recommendedKeywords = deptProfile.recommendedKeywords;
    }
  }

  // === 대학 프로필 fallback ===
  if (univProfile) {
    // 인재상 fallback
    if (result.coreIdealCandidates.length === 0 && univProfile.idealCandidate) {
      // 대학 인재상은 텍스트 → 구조화 변환 필요
      result.coreIdealCandidates = parseUniversityIdealCandidate(univProfile.idealCandidate);
    }

    // 평가요소 비율 (모집요강에서만 제공)
    if (univProfile.evaluationCriteria) {
      const parsed = parseEvaluationCriteria(univProfile.evaluationCriteria);
      result.evaluationRatios = parsed.ratios;
      result.evaluationRatioHighlight = parsed.highlight;

      // 핵심 평가 요소 비교에도 반영
      if (result.coreEvaluationComparison.length === 0) {
        result.coreEvaluationComparison = parsed.ratios.map(r => ({
          category: r.label,
          criteria: `${r.label} ${r.value}%`,
          admittedPattern: '',
          myAnalysis: ''
        }));
      }
    }
  }

  return result;
}

/**
 * 대학 인재상 텍스트를 구조화된 배열로 변환
 *
 * @param {string} text - 인재상 텍스트
 * @returns {Array} [{ title, description }]
 */
function parseUniversityIdealCandidate(text) {
  if (!text) return [];

  // 쉼표나 줄바꿈으로 분리된 경우
  const items = text.split(/[,\n]/).map(s => s.trim()).filter(s => s);

  if (items.length <= 1) {
    // 분리 안 되면 하나로
    return [{ title: '인재상', description: text }];
  }

  return items.slice(0, 3).map((item, idx) => ({
    title: `핵심 가치 ${idx + 1}`,
    description: item
  }));
}

/**
 * 평가요소 텍스트를 비율 배열로 파싱
 *
 * 예: "학업역량 35%, 진로역량 45%, 공동체역량 20%"
 * → [{ label: "학업역량", value: 35 }, ...]
 *
 * @param {string} text - 평가요소 텍스트
 * @returns {Object} { ratios: [], highlight: string }
 */
function parseEvaluationCriteria(text) {
  const result = { ratios: [], highlight: '' };
  if (!text) return result;

  // 비율 패턴 매칭: "학업역량 35%" 또는 "학업역량(35%)"
  const pattern = /([\uAC00-\uD7AF]+)\s*[\(\[]?(\d+)%?[\)\]]?/g;
  let match;

  while ((match = pattern.exec(text)) !== null) {
    result.ratios.push({
      label: match[1],
      value: parseInt(match[2], 10)
    });
  }

  // 하이라이트: 가장 높은 비율 항목
  if (result.ratios.length > 0) {
    const max = result.ratios.reduce((a, b) => (a.value > b.value ? a : b));
    result.highlight = `${max.label}(${max.value}%)을 가장 중요하게 평가합니다.`;
  }

  return result;
}

/**
 * 특정 대학의 모든 학과 프로필 목록 조회 (어드민용)
 *
 * @param {string} universityName - 대학명
 * @returns {Array} 학과 프로필 목록
 */
async function getDepartmentProfiles(universityName) {
  const university = await prisma.university.findFirst({
    where: { name: universityName }
  });

  if (!university) return [];

  return prisma.departmentProfile.findMany({
    where: { universityId: university.id },
    orderBy: { departmentName: 'asc' }
  });
}

/**
 * 학과 프로필 저장/업데이트 (추출 스크립트 또는 어드민에서 사용)
 *
 * @param {string} universityName - 대학명
 * @param {Object} profileData - 학과 프로필 데이터
 * @returns {Object} 저장된 프로필
 */
async function upsertDepartmentProfile(universityName, profileData) {
  const university = await prisma.university.findFirst({
    where: { name: universityName }
  });

  if (!university) {
    throw new Error(`대학을 찾을 수 없습니다: ${universityName}`);
  }

  return prisma.departmentProfile.upsert({
    where: {
      universityId_departmentName: {
        universityId: university.id,
        departmentName: profileData.departmentName
      }
    },
    update: {
      collegeName: profileData.collegeName,
      departmentIntro: profileData.departmentIntro,
      idealCandidates: profileData.idealCandidates,
      curriculum: profileData.curriculum,
      studyConnectionTips: profileData.studyConnectionTips,
      careerPaths: profileData.careerPaths,
      evaluationPoints: profileData.evaluationPoints,
      recommendedKeywords: profileData.recommendedKeywords || [],
      bonusFactors: profileData.bonusFactors || [],
      source: profileData.source || '전공가이드북',
      updatedAt: new Date()
    },
    create: {
      universityId: university.id,
      departmentName: profileData.departmentName,
      collegeName: profileData.collegeName,
      departmentIntro: profileData.departmentIntro,
      idealCandidates: profileData.idealCandidates,
      curriculum: profileData.curriculum,
      studyConnectionTips: profileData.studyConnectionTips,
      careerPaths: profileData.careerPaths,
      evaluationPoints: profileData.evaluationPoints,
      recommendedKeywords: profileData.recommendedKeywords || [],
      bonusFactors: profileData.bonusFactors || [],
      source: profileData.source || '전공가이드북'
    }
  });
}

module.exports = {
  getPart5Profile,
  mergeProfiles,
  getDepartmentProfiles,
  upsertDepartmentProfile,
  parseEvaluationCriteria,
  parseUniversityIdealCandidate
};
