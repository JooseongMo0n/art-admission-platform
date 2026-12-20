import axios from 'axios'

// 개발 모드 확인 및 로그인 경로 헬퍼
const isDev = import.meta.env.DEV
const getLoginPath = (isAdmin = false) => {
  if (isAdmin) return '/admin/login'
  return isDev ? '/dev/login' : '/login'
}
const isLoginPage = () => {
  const path = window.location.pathname
  return path === '/login' || path === '/dev/login' || path === '/admin/login'
}

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || '/api/v1',
  timeout: 60000, // PDF 추출 등 시간이 오래 걸리는 작업을 위해 60초로 설정
  headers: {
    'Content-Type': 'application/json',
  },
  withCredentials: true, // 쿠키 전송을 위해 필요
})

// 토큰 갱신 중복 방지
let isRefreshing = false
let failedQueue = []

const processQueue = (error, token = null) => {
  failedQueue.forEach(prom => {
    if (error) {
      prom.reject(error)
    } else {
      prom.resolve(token)
    }
  })
  failedQueue = []
}

// Request interceptor
api.interceptors.request.use(
  (config) => {
    // 이미 Authorization 헤더가 설정되어 있으면 건드리지 않음
    if (config.headers.Authorization) {
      return config
    }

    // 어드민 페이지에서는 adminToken 사용
    const isAdminPage = window.location.pathname.startsWith('/admin')
    const token = isAdminPage
      ? localStorage.getItem('adminToken')
      : localStorage.getItem('accessToken')

    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  (error) => {
    return Promise.reject(error)
  }
)

// Response interceptor
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config

    // 네트워크 에러 (서버 연결 불가) - 세션 만료 처리 안함
    if (!error.response) {
      console.log('[Network] Server unreachable:', error.message)
      return Promise.reject(error)
    }

    // 인증 관련 에러 코드 확인
    const errorCode = error.response?.data?.error?.code
    const errorMessage = error.response?.data?.error?.message || ''
    const isAuthError = errorCode === 'AUTH_ERROR' ||
                        errorCode === 'AUTH_TOKEN_INVALID' ||
                        errorCode === 'AUTH_TOKEN_EXPIRED' ||
                        errorMessage.includes('만료') ||
                        errorMessage.includes('토큰')

    // AUTH_ERROR인 경우 즉시 로그아웃 처리 (토큰 갱신 시도 없이)
    if (errorCode === 'AUTH_ERROR') {
      const isAdminPage = window.location.pathname.startsWith('/admin')

      // 이미 로그인 페이지면 리다이렉트 하지 않음 (무한 루프 방지)
      if (isLoginPage()) {
        return Promise.reject(error)
      }

      console.log('[Auth] AUTH_ERROR detected, logging out...')

      if (isAdminPage) {
        // 어드민 토큰 삭제
        localStorage.removeItem('adminToken')
      } else {
        // 일반 사용자 토큰 삭제
        localStorage.removeItem('accessToken')
        localStorage.removeItem('refreshToken')
        localStorage.removeItem('user')
        window.dispatchEvent(new Event('auth-state-changed'))
      }

      alert('인증이 만료되었습니다. 다시 로그인해주세요.')
      window.location.href = getLoginPath(isAdminPage)
      return Promise.reject(error)
    }

    // 401 에러이고, 토큰 관련 에러이며, 재시도하지 않은 요청인 경우
    if (error.response?.status === 401 && isAuthError && !originalRequest._retry) {
      const isAdminPage = window.location.pathname.startsWith('/admin')

      // 이미 로그인 페이지면 리다이렉트 하지 않음 (무한 루프 방지)
      if (isLoginPage()) {
        return Promise.reject(error)
      }

      // 어드민 페이지는 토큰 갱신 시도 없이 바로 로그인 페이지로
      if (isAdminPage) {
        console.log('[Admin Auth] Token expired, redirecting to admin login')
        localStorage.removeItem('adminToken')
        alert('세션이 만료되었습니다. 다시 로그인해주세요.')
        window.location.href = getLoginPath(true)
        return Promise.reject(error)
      }

      // refresh-token 요청 자체가 실패한 경우는 재시도하지 않음
      if (originalRequest.url?.includes('/auth/refresh-token')) {
        console.log('[Auth] Refresh token failed, redirecting to login')
        localStorage.removeItem('accessToken')
        localStorage.removeItem('refreshToken')
        localStorage.removeItem('user')
        window.dispatchEvent(new Event('auth-state-changed'))
        alert('세션이 만료되었습니다. 다시 로그인해주세요.')
        window.location.href = getLoginPath()
        return Promise.reject(error)
      }

      if (isRefreshing) {
        // 이미 토큰 갱신 중이면 큐에 추가
        return new Promise((resolve, reject) => {
          failedQueue.push({ resolve, reject })
        }).then(token => {
          originalRequest.headers.Authorization = `Bearer ${token}`
          return api(originalRequest)
        }).catch(err => {
          return Promise.reject(err)
        })
      }

      originalRequest._retry = true
      isRefreshing = true

      console.log('[Auth] Access token expired, attempting refresh...')

      try {
        // 리프레시 토큰으로 새 액세스 토큰 요청
        const response = await api.post('/auth/refresh-token')

        if (response.data.success && response.data.data?.accessToken) {
          const newToken = response.data.data.accessToken
          localStorage.setItem('accessToken', newToken)
          console.log('[Auth] Token refreshed successfully')

          // 대기 중인 요청들 처리
          processQueue(null, newToken)

          // 원래 요청 재시도
          originalRequest.headers.Authorization = `Bearer ${newToken}`
          return api(originalRequest)
        } else {
          throw new Error('토큰 갱신 실패')
        }
      } catch (refreshError) {
        console.log('[Auth] Token refresh failed:', refreshError.message)
        processQueue(refreshError, null)
        localStorage.removeItem('accessToken')
        localStorage.removeItem('refreshToken')
        localStorage.removeItem('user')
        window.dispatchEvent(new Event('auth-state-changed'))

        // 로그인 페이지로 리다이렉트
        alert('세션이 만료되었습니다. 다시 로그인해주세요.')
        window.location.href = getLoginPath()

        return Promise.reject(refreshError)
      } finally {
        isRefreshing = false
      }
    }

    return Promise.reject(error)
  }
)

// AI 리포트 수정 상태 조회 (유료 리포트 수정 1회 제한)
export const getModifyStatus = () => api.get('/ai-reports/modify-status')

// AI 리포트 수정 횟수 사용
export const useModifyCount = () => api.post('/ai-reports/use-modify')

// AI 리포트 모의지원자 비교 데이터 조회
export const getReportComparison = (reportId) => api.get(`/ai-reports/${reportId}/comparison`)

// AI 리포트 전체 데이터 조회 (Part1-Part5용 통합 API)
export const getFullReportData = (reportId) => api.get(`/ai-reports/${reportId}/full-data`)

export default api
