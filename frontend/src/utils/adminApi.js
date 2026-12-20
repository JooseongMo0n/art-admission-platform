import axios from 'axios'

const adminApi = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || '/api/v1',
  timeout: 60000,
  headers: {
    'Content-Type': 'application/json',
  },
})

// Request interceptor - 관리자 토큰 자동 추가
adminApi.interceptors.request.use(
  (config) => {
    const adminToken = localStorage.getItem('adminToken')
    if (adminToken) {
      config.headers.Authorization = `Bearer ${adminToken}`
    }

    // FormData인 경우 Content-Type 삭제 (axios가 자동 설정)
    if (config.data instanceof FormData) {
      delete config.headers['Content-Type']
    }

    return config
  },
  (error) => {
    return Promise.reject(error)
  }
)

// Response interceptor
adminApi.interceptors.response.use(
  (response) => response,
  (error) => {
    const errorCode = error.response?.data?.error?.code
    const status = error.response?.status

    // 401 Unauthorized 또는 ADMIN_REQUIRED 에러 시 로그인 페이지로 리다이렉트
    if (status === 401 || errorCode === 'ADMIN_REQUIRED') {
      localStorage.removeItem('adminToken')
      // 관리자 로그인 페이지로 리다이렉트
      if (window.location.pathname.startsWith('/admin') && !window.location.pathname.includes('/login')) {
        window.location.href = '/admin/login'
      }
    }
    return Promise.reject(error)
  }
)

export default adminApi
