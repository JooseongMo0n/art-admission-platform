/**
 * 전형명 처리 유틸리티
 * 크롤러에서 수집한 전형명을 정리하여 저장
 */

/**
 * 전형명 정규화 (공백/특수문자 정리)
 * @param {string} rawType - 크롤러에서 수집한 원본 전형명
 * @returns {string|null} - 정규화된 전형명
 */
function normalizeType(rawType) {
  if (!rawType) return null;

  // 앞뒤 공백 제거, 연속 공백을 하나로
  return rawType.trim().replace(/\s+/g, ' ');
}

/**
 * 여러 전형명에서 고유한 전형명 목록 추출
 * @param {string[]} rawTypes - 전형명 배열
 * @returns {string[]} - 중복 제거된 전형명 배열
 */
function extractUniqueTypes(rawTypes) {
  const types = new Set();

  for (const rawType of rawTypes) {
    const normalized = normalizeType(rawType);
    if (normalized) {
      types.add(normalized);
    }
  }

  return [...types].sort();
}

/**
 * 전형명이 수능/정시 관련인지 체크 (필터링용)
 * @param {string} typeName - 전형명
 * @returns {boolean}
 */
function isRegularAdmission(typeName) {
  if (!typeName) return false;
  const t = typeName.toLowerCase();
  return t.includes('수능') || t.includes('정시') || t.includes('일반전형');
}

module.exports = {
  normalizeType,
  extractUniqueTypes,
  isRegularAdmission
};
