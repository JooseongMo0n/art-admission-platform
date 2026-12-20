/**
 * AI 분석 데이터 임시 저장 composable
 * 탭 이동 시 입력 중인 데이터를 localStorage에 보존
 */

const STORAGE_KEY = 'ai-analysis-draft'

export function useAnalysisState() {
  /**
   * 전체 상태 로드
   */
  const loadState = () => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY)
      return stored ? JSON.parse(stored) : {}
    } catch {
      return {}
    }
  }

  /**
   * 특정 섹션의 데이터 저장
   * @param {string} key - 섹션 키 (예: 'attendance', 'grades', 'activities')
   * @param {any} data - 저장할 데이터
   */
  const saveState = (key, data) => {
    try {
      const current = loadState()
      current[key] = data
      current.lastUpdated = Date.now()
      localStorage.setItem(STORAGE_KEY, JSON.stringify(current))
    } catch (e) {
      console.error('분석 데이터 저장 실패:', e)
    }
  }

  /**
   * 특정 섹션의 데이터 조회
   * @param {string} key - 섹션 키
   * @returns {any} 저장된 데이터 또는 null
   */
  const getState = (key) => {
    const state = loadState()
    return state[key] || null
  }

  /**
   * 전체 임시 저장 데이터 삭제
   */
  const clearState = () => {
    localStorage.removeItem(STORAGE_KEY)
  }

  /**
   * 특정 섹션 데이터만 삭제
   * @param {string} key - 삭제할 섹션 키
   */
  const clearSection = (key) => {
    try {
      const current = loadState()
      delete current[key]
      localStorage.setItem(STORAGE_KEY, JSON.stringify(current))
    } catch (e) {
      console.error('섹션 삭제 실패:', e)
    }
  }

  /**
   * 마지막 업데이트 시간 조회
   * @returns {number|null} 타임스탬프 또는 null
   */
  const getLastUpdated = () => {
    const state = loadState()
    return state.lastUpdated || null
  }

  return {
    loadState,
    saveState,
    getState,
    clearState,
    clearSection,
    getLastUpdated
  }
}
