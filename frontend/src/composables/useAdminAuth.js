import { ref, computed } from 'vue'
import api from '@/utils/api'

const adminUser = ref(null)
const adminToken = ref(localStorage.getItem('adminToken') || null)
const loading = ref(false)

export function useAdminAuth() {
  const isAuthenticated = computed(() => !!adminToken.value)

  const login = async (username, password) => {
    loading.value = true
    try {
      const response = await api.post('/admin/auth/login', {
        username,
        password
      }, {
        withCredentials: true
      })

      if (response.data.success) {
        adminToken.value = response.data.data.accessToken
        adminUser.value = response.data.data.user
        localStorage.setItem('adminToken', adminToken.value)
        return { success: true }
      } else {
        return { success: false, message: response.data.message }
      }
    } catch (error) {
      const message = error.response?.data?.message || '로그인에 실패했습니다.'
      return { success: false, message }
    } finally {
      loading.value = false
    }
  }

  const logout = async () => {
    try {
      await api.post('/admin/auth/logout', {}, {
        withCredentials: true,
        headers: {
          Authorization: `Bearer ${adminToken.value}`
        }
      })
    } catch (error) {
      console.error('Logout error:', error)
    } finally {
      adminToken.value = null
      adminUser.value = null
      localStorage.removeItem('adminToken')
    }
  }

  const getMe = async () => {
    if (!adminToken.value) return null

    try {
      const response = await api.get('/admin/auth/me', {
        headers: {
          Authorization: `Bearer ${adminToken.value}`
        }
      })

      if (response.data.success) {
        adminUser.value = response.data.data
        return adminUser.value
      }
    } catch (error) {
      console.error('Get me error:', error)
      if (error.response?.status === 401) {
        adminToken.value = null
        adminUser.value = null
        localStorage.removeItem('adminToken')
      }
    }
    return null
  }

  const refreshToken = async () => {
    try {
      const response = await api.post('/admin/auth/refresh-token', {}, {
        withCredentials: true
      })

      if (response.data.success) {
        adminToken.value = response.data.data.accessToken
        localStorage.setItem('adminToken', adminToken.value)
        return true
      }
    } catch (error) {
      console.error('Refresh token error:', error)
      adminToken.value = null
      adminUser.value = null
      localStorage.removeItem('adminToken')
    }
    return false
  }

  const getAuthHeader = () => {
    return adminToken.value ? { Authorization: `Bearer ${adminToken.value}` } : {}
  }

  return {
    adminUser,
    adminToken,
    loading,
    isAuthenticated,
    login,
    logout,
    getMe,
    refreshToken,
    getAuthHeader
  }
}
