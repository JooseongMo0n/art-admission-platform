/**
 * 포맷팅 유틸리티 함수 모음
 * 날짜, 숫자, 입시유형 등의 포맷팅을 담당합니다.
 */

/**
 * 날짜 포맷팅 (YYYY.MM.DD)
 * @param {string|Date} dateStr - 날짜 문자열 또는 Date 객체
 * @returns {string} 포맷팅된 날짜 문자열
 */
export const formatDate = (dateStr) => {
  if (!dateStr) return ''
  const date = new Date(dateStr)
  return `${date.getFullYear()}.${String(date.getMonth() + 1).padStart(2, '0')}.${String(date.getDate()).padStart(2, '0')}`
}

/**
 * 숫자 포맷팅 (천 단위 콤마)
 * @param {number} num - 숫자
 * @returns {string} 포맷팅된 숫자 문자열
 */
export const formatNumber = (num) => {
  if (num === null || num === undefined) return '0'
  return num.toLocaleString()
}

/**
 * 입시 유형 포맷팅 (early -> 수시, regular -> 정시)
 * @param {string} type - 입시 유형 (early, regular)
 * @returns {string} 한글 입시 유형
 */
export const formatAdmissionType = (type) => {
  const typeMap = {
    early: '수시',
    regular: '정시'
  }
  return typeMap[type] || type
}

/**
 * 상대 시간 포맷팅 (n분 전, n시간 전, n일 전)
 * @param {string|Date} dateStr - 날짜 문자열 또는 Date 객체
 * @returns {string} 상대 시간 문자열
 */
export const formatRelativeTime = (dateStr) => {
  if (!dateStr) return ''
  const date = new Date(dateStr)
  const now = new Date()
  const diffMs = now - date
  const diffMins = Math.floor(diffMs / (1000 * 60))
  const diffHours = Math.floor(diffMs / (1000 * 60 * 60))
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24))

  if (diffMins < 1) return '방금 전'
  if (diffMins < 60) return `${diffMins}분 전`
  if (diffHours < 24) return `${diffHours}시간 전`
  if (diffDays < 7) return `${diffDays}일 전`
  return formatDate(dateStr)
}

/**
 * 파일 크기 포맷팅
 * @param {number} bytes - 바이트 수
 * @returns {string} 포맷팅된 파일 크기
 */
export const formatFileSize = (bytes) => {
  if (!bytes || bytes === 0) return '0 B'
  const k = 1024
  const sizes = ['B', 'KB', 'MB', 'GB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(1))} ${sizes[i]}`
}

/**
 * 전화번호 포맷팅
 * @param {string} phone - 전화번호
 * @returns {string} 포맷팅된 전화번호
 */
export const formatPhoneNumber = (phone) => {
  if (!phone) return ''
  const cleaned = phone.replace(/\D/g, '')
  if (cleaned.length === 11) {
    return cleaned.replace(/(\d{3})(\d{4})(\d{4})/, '$1-$2-$3')
  }
  if (cleaned.length === 10) {
    return cleaned.replace(/(\d{3})(\d{3})(\d{4})/, '$1-$2-$3')
  }
  return phone
}

/**
 * 사용자 역할 포맷팅
 * @param {string} role - 역할 코드 (student, teacher, instructor, academy)
 * @returns {string} 한글 역할명
 */
export const formatRole = (role) => {
  const roleMap = {
    student: '학생',
    teacher: '강사',
    instructor: '강사',
    academy: '학원'
  }
  return roleMap[role] || '회원'
}

/**
 * 가격 포맷팅 (원 단위)
 * @param {number|string} price - 가격
 * @returns {string} 포맷팅된 가격 (예: "100,000원")
 */
export const formatWon = (price) => {
  if (price === null || price === undefined || price === '') return ''
  const num = typeof price === 'string' ? parseInt(price.replace(/,/g, ''), 10) : price
  if (isNaN(num)) return ''
  return `${num.toLocaleString()}원`
}

/**
 * 숫자만 추출 (콤마 등 제거)
 * @param {string} value - 입력값
 * @returns {number|null} 숫자 또는 null
 */
export const parseNumber = (value) => {
  if (!value) return null
  const num = parseInt(String(value).replace(/[^\d]/g, ''), 10)
  return isNaN(num) ? null : num
}

/**
 * 입력값을 천 단위 콤마가 포함된 문자열로 변환
 * @param {string|number} value - 입력값
 * @returns {string} 포맷팅된 숫자 문자열
 */
export const formatNumberInput = (value) => {
  if (value === null || value === undefined || value === '') return ''
  const num = parseNumber(value)
  if (num === null) return ''
  return num.toLocaleString()
}
