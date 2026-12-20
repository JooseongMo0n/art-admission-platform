<template>
  <div class="page-wrapper">
    <div class="page-container">
      <!-- Success Icon -->
      <div class="success-icon">
        <img src="@/assets/icons/icon-payment-complete.svg" alt="결제 완료" />
      </div>

      <!-- Success Message - 컨설팅 -->
      <template v-if="isConsulting">
        <h1 class="success-title">컨설팅 신청이 완료되었습니다.</h1>

        <p class="success-description">
          신청하신 <strong>컨설팅 클래스</strong>는 마이페이지 > 내 수업에서 확인하실 수 있습니다.<br />
          담당 선생님 배정 후 개별 연락드리겠습니다.
        </p>

        <!-- Action Buttons - 컨설팅 -->
        <div class="action-buttons">
          <Button
            :padding="'12px 18px 12px 16px'"
            :fontSize="20"
            :fontWeight="600"
            borderStyle="solid"
            borderColor="#C2C2C2"
            textColor="#1E1E1E"
            backgroundColor="#FFFFFF"
            borderRadius="8px"
            @click="goHome"
          >
            홈으로
          </Button>
          <Button
            :padding="'12px 18px 12px 16px'"
            :fontSize="20"
            :fontWeight="600"
            backgroundColor="#1144FF"
            textColor="#FFFFFF"
            borderRadius="8px"
            @click="goToCourses"
          >
            내 수업 보기
          </Button>
        </div>
      </template>

      <!-- Success Message - 이용권 (기본) -->
      <template v-else>
        <h1 class="success-title">구매가 완료되었습니다.</h1>

        <p class="success-description">
          구매하신 <strong>AI 리포트 분석 이용권</strong>은 마이페이지 > 이용권 현황에서 사용 여부를 확인하실 수 있습니다.
        </p>

        <!-- Action Buttons - 이용권 -->
        <div class="action-buttons">
          <Button
            :padding="'12px 18px 12px 16px'"
            :fontSize="20"
            :fontWeight="600"
            borderStyle="solid"
            borderColor="#C2C2C2"
            textColor="#1E1E1E"
            backgroundColor="#FFFFFF"
            borderRadius="8px"
            @click="goHome"
          >
            홈으로
          </Button>
          <Button
            :padding="'12px 18px 12px 16px'"
            :fontSize="20"
            :fontWeight="600"
            backgroundColor="#1144FF"
            textColor="#FFFFFF"
            borderRadius="8px"
            @click="goToTickets"
          >
            이용권 현황
          </Button>
        </div>
      </template>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import Button from '@/components/common/Button.vue'
import api from '@/utils/api'

const router = useRouter()
const route = useRoute()

const orderType = ref('')

// 컨설팅 주문인지 확인
const isConsulting = computed(() => {
  return orderType.value === 'consulting' || route.query.type === 'consulting'
})

// 주문 정보 조회하여 타입 확인
const fetchOrderType = async () => {
  const orderNumber = route.query.orderNumber
  if (!orderNumber) return

  try {
    const token = localStorage.getItem('accessToken')
    if (!token) return

    const response = await api.get(`/payments/orders/${orderNumber}`, {
      headers: { Authorization: `Bearer ${token}` }
    })

    if (response.data.success && response.data.data) {
      orderType.value = response.data.data.orderType || ''
    }
  } catch (error) {
    console.error('주문 정보 조회 실패:', error)
  }
}

const goHome = () => {
  router.push('/')
}

const goToTickets = () => {
  const userStr = localStorage.getItem('user')
  const user = userStr ? JSON.parse(userStr) : {}
  const role = user.role?.toLowerCase()

  if (role === 'student') {
    router.push('/student/mypage/tickets')
  } else if (role === 'academy') {
    router.push('/academy/mypage/tickets')
  } else if (role === 'instructor') {
    router.push('/teacher/mypage/tickets')
  } else {
    router.push('/student/mypage/tickets')
  }
}

const goToCourses = () => {
  const userStr = localStorage.getItem('user')
  const user = userStr ? JSON.parse(userStr) : {}
  const role = user.role?.toLowerCase()

  if (role === 'student') {
    router.push('/student/mypage/courses')
  } else if (role === 'academy') {
    router.push('/academy/mypage/courses')
  } else {
    router.push('/student/mypage/courses')
  }
}

onMounted(() => {
  fetchOrderType()
})
</script>

<style scoped>
/* Page Wrapper */
.page-wrapper {
  width: 100%;
  background-color: #ffffff;
  display: flex;
  align-items: center;
  justify-content: center;
}

.page-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 20px;
  padding: 120px 96px;
  max-width: 1728px;
  margin: 0 auto;
}

/* Success Icon */
.success-icon {
  width: 120px;
  height: 120px;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 0;
}

.success-icon img {
  width: 100%;
  height: 100%;
  object-fit: contain;
}

/* Success Message */
.success-title {
  font-family: 'Pretendard', sans-serif;
  font-weight: 700;
  font-size: 24px;
  line-height: 1.3;
  letter-spacing: -0.96px;
  color: #0f0f0f;
  margin: 0;
  text-align: center;
}

.success-description {
  font-family: 'Pretendard', sans-serif;
  font-weight: 400;
  font-size: 18px;
  line-height: 1.3;
  letter-spacing: -0.72px;
  color: #0f0f0f;
  margin: 0;
  text-align: center;
}

.success-description strong {
  font-weight: 700;
}

/* Action Buttons */
.action-buttons {
  display: flex;
  gap: 20px;
  align-items: center;
  justify-content: center;
  margin-top: 0;
}
</style>

