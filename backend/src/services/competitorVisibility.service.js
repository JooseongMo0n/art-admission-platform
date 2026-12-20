/**
 * 경쟁자 정보 가시성 및 허수 판정 서비스
 *
 * 전형 유형에 따라 경쟁자 정보 공개 범위를 결정하고,
 * SINGLE_STAGE 전형에서 허수 지원자를 판정합니다.
 */

const STAGE_TYPES = {
  SINGLE_STAGE: 'SINGLE_STAGE',           // 일괄합산 (성적+실기 동시 반영)
  MULTI_STAGE_SCORE: 'MULTI_STAGE_SCORE'  // 단계별 선발 (1차 성적 배수 → 2차 실기)
};

/**
 * selectionRatio 텍스트에서 전형 단계 유형을 자동 감지
 * @param {string} selectionRatio - 전형요소 반영비율 텍스트 (예: "1단계(4배수):수능100")
 * @returns {{ stageType: string, multiplier: number|null }}
 */
function parseSelectionStageType(selectionRatio) {
  if (!selectionRatio) {
    return { stageType: STAGE_TYPES.SINGLE_STAGE, multiplier: null };
  }

  // "1단계", "배수", "2단계" 등의 패턴 감지
  const stagePattern = /(\d)단계|(\d+(\.\d+)?)\s*배수/gi;
  const matches = selectionRatio.match(stagePattern);

  if (matches && matches.length > 0) {
    // 배수 값 추출 (예: "4배수" → 4)
    const multiplierMatch = selectionRatio.match(/(\d+(\.\d+)?)\s*배수/i);
    const multiplier = multiplierMatch ? parseFloat(multiplierMatch[1]) : null;

    return {
      stageType: STAGE_TYPES.MULTI_STAGE_SCORE,
      multiplier
    };
  }

  return { stageType: STAGE_TYPES.SINGLE_STAGE, multiplier: null };
}

/**
 * 허수 지원자 여부 판정 (SINGLE_STAGE 전형만 적용)
 *
 * 공식:
 * - 허수 컷 차이값 = 40 + (실기 반영비율 × 25)
 * - 허수 기준선 = 전년도 합격자 평균(avgScore) - 허수 컷 차이값
 * - 이론상 최대 총점 = 학업점수(academicScore) + (실기 만점 × 실기 반영비율)
 * - if (이론상 최대 총점 < 허수 기준선) → isDummy = true
 *
 * @param {number} academicScore - 학업 역량 점수 (환산 후)
 * @param {number} practicalRatio - 실기 반영 비율 (0-100, 예: 60이면 60%)
 * @param {number} avgScore - 전년도 합격자 평균 점수
 * @param {number} maxPracticalScore - 실기 만점 (기본값: 100)
 * @returns {{ isDummy: boolean, theoreticalMaxScore: number, dummyThreshold: number }}
 */
function calculateDummyStatus(academicScore, practicalRatio, avgScore, maxPracticalScore = 100) {
  // 실기 비율을 0-1 범위로 변환
  const practicalRatioDecimal = practicalRatio / 100;

  // 허수 컷 차이값 = 40 + (실기 반영비율 × 25)
  // 실기 비율이 60%면: 40 + (0.6 × 25) = 55
  const dummyCutDifference = 40 + (practicalRatioDecimal * 25);

  // 허수 기준선 = 전년도 평균 - 허수 컷 차이값
  const dummyThreshold = avgScore - dummyCutDifference;

  // 이론상 최대 총점 = 학업점수 + (실기 만점 × 실기 반영비율)
  // 학업 점수가 이미 환산된 점수라고 가정
  const theoreticalMaxScore = academicScore + (maxPracticalScore * practicalRatioDecimal);

  // 허수 판정: 이론상 최대 총점 < 허수 기준선
  const isDummy = theoreticalMaxScore < dummyThreshold;

  return {
    isDummy,
    theoreticalMaxScore,
    dummyThreshold
  };
}

/**
 * 경쟁자 정보를 필터링하여 공개 범위 결정
 *
 * 공개 규칙:
 * | 구분 | 등수 | 환산점수 | 다른 지원 대학 |
 * |------|------|----------|---------------|
 * | 허수 (isDummy=true) | O | X | X |
 * | 유효 지원자 | O | O | O |
 * | MULTI_STAGE 전형 | 전원 공개 | 전원 공개 | 전원 공개 |
 *
 * @param {Array} competitors - 경쟁자 목록
 * @param {string} stageType - 전형 단계 유형
 * @param {string} currentUserId - 현재 요청한 사용자 ID (본인 정보는 항상 표시)
 * @returns {Array} 필터링된 경쟁자 목록
 */
function filterCompetitorInfo(competitors, stageType, currentUserId = null) {
  return competitors.map((competitor, index) => {
    // 등수는 항상 표시
    const rank = index + 1;

    // 본인 정보는 항상 표시
    const isSelf = currentUserId && competitor.studentId === currentUserId;
    if (isSelf) {
      return {
        ...competitor,
        rank,
        isInfoHidden: false,
        isSelf: true
      };
    }

    // MULTI_STAGE 전형은 전원 공개
    if (stageType === STAGE_TYPES.MULTI_STAGE_SCORE) {
      return {
        ...competitor,
        rank,
        isInfoHidden: false,
        isSelf: false
      };
    }

    // SINGLE_STAGE 전형에서 허수 판정
    if (competitor.isDummy) {
      return {
        rank,
        studentId: competitor.studentId,
        nickname: competitor.nickname || `지원자 ${rank}`,
        convertedScore: null,      // 환산점수 비공개
        otherApplications: null,   // 다른 지원 대학 비공개
        isDummy: true,
        isInfoHidden: true,
        isSelf: false
      };
    }

    // 유효 지원자: 모든 정보 공개
    return {
      ...competitor,
      rank,
      isInfoHidden: false,
      isSelf: false
    };
  });
}

/**
 * Cutline의 selectionStageType을 결정 (자동 감지 또는 관리자 설정값 사용)
 * @param {object} cutline - Cutline 레코드
 * @returns {string} 전형 단계 유형
 */
function getEffectiveStageType(cutline) {
  if (!cutline) return STAGE_TYPES.SINGLE_STAGE;

  // 관리자가 수동 설정한 경우 (isAutoDetected = false)
  if (cutline.isAutoDetected === false && cutline.selectionStageType) {
    return cutline.selectionStageType;
  }

  // 자동 감지
  const { stageType } = parseSelectionStageType(cutline.selectionRatio);
  return stageType;
}

/**
 * AiReport에 허수 정보 계산 및 업데이트
 * @param {object} aiReport - AiReport 레코드 (evaluationScores 포함)
 * @param {object} cutline - 관련 Cutline 레코드
 * @returns {{ isDummy: boolean, theoreticalMaxScore: number }|null}
 */
function calculateDummyForReport(aiReport, cutline) {
  if (!aiReport || !cutline) return null;

  const stageType = getEffectiveStageType(cutline);

  // MULTI_STAGE는 허수 로직 미적용
  if (stageType === STAGE_TYPES.MULTI_STAGE_SCORE) {
    return { isDummy: false, theoreticalMaxScore: null };
  }

  // 학업 점수 가져오기 (evaluationScores에서)
  const evaluationScore = aiReport.evaluationScores?.[0];
  if (!evaluationScore) return null;

  const academicScore = parseFloat(evaluationScore.academicScore || 0);
  const practicalRatio = parseFloat(cutline.practicalExamRatio || 0);
  const avgScore = parseFloat(cutline.avgScore || 0);

  // avgScore가 없으면 허수 판정 불가
  if (!avgScore) return { isDummy: false, theoreticalMaxScore: null };

  return calculateDummyStatus(academicScore, practicalRatio, avgScore);
}

module.exports = {
  STAGE_TYPES,
  parseSelectionStageType,
  calculateDummyStatus,
  filterCompetitorInfo,
  getEffectiveStageType,
  calculateDummyForReport
};
