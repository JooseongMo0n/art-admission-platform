/**
 * 사용자 역할 및 마이페이지 경로를 관리하는 Composable
 *
 * 여러 역할(student, instructor, teacher, academy)에서 공유하는 페이지에서 사용
 */
import { computed } from 'vue'

export function useUserRole() {
  // localStorage에서 사용자 역할 가져오기
  const userRole = computed(() => {
    const userStr = localStorage.getItem('user')
    if (userStr) {
      try {
        const user = JSON.parse(userStr)
        return user.role?.toLowerCase() || 'student'
      } catch {
        return 'student'
      }
    }
    return 'student'
  })

  // 마이페이지 기본 경로 (예: /student/mypage, /instructor/mypage)
  const myPageBasePath = computed(() => {
    return `/${userRole.value}/mypage`
  })

  // 마이페이지 라우트 생성 헬퍼
  const getMyPageRoute = (subPath) => {
    return `${myPageBasePath.value}/${subPath}`
  }

  // 역할별 라우트 맵
  const routes = computed(() => ({
    payment: getMyPageRoute('payment'),
    tickets: getMyPageRoute('tickets'),
    coupons: getMyPageRoute('coupons'),
    edit: getMyPageRoute('edit'),
    schedule: getMyPageRoute('schedule'),
    courses: getMyPageRoute('courses'),
  }))

  return {
    userRole,
    myPageBasePath,
    getMyPageRoute,
    routes
  }
}
