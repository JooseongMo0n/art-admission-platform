<template>
  <div class="page-wrapper">
    <div class="page-container">
      <!-- Loading State -->
      <div v-if="isProcessing" class="loading-state">
        <div class="spinner"></div>
        <h2 class="loading-title">결제를 확인하고 있습니다</h2>
        <p class="loading-description">잠시만 기다려주세요...</p>
      </div>

      <!-- Error State -->
      <div v-else-if="error" class="error-state">
        <div class="error-icon">
          <svg width="64" height="64" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <circle cx="12" cy="12" r="10" stroke="#EF4444" stroke-width="2"/>
            <path d="M15 9L9 15M9 9L15 15" stroke="#EF4444" stroke-width="2" stroke-linecap="round"/>
          </svg>
        </div>
        <h2 class="error-title">결제 승인에 실패했습니다</h2>
        <p class="error-description">{{ error }}</p>
        <div class="action-buttons">
          <button class="btn-retry" @click="retryPayment">다시 시도</button>
          <button class="btn-home" @click="goHome">홈으로</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import api from '@/utils/api'


const router = useRouter()
const route = useRoute()

const isProcessing = ref(true)
const error = ref(null)

// 결제 승인 요청
const confirmPayment = async () => {
  const { paymentKey, orderId, amount } = route.query

  if (!paymentKey || !orderId || !amount) {
    error.value = '결제 정보가 올바르지 않습니다.'
    isProcessing.value = false
    return
  }

  try {
    const token = localStorage.getItem('accessToken')
    if (!token) {
      error.value = '로그인이 필요합니다.'
      isProcessing.value = false
      return
    }

    const response = await api.post(
      `/payments/confirm`,
      {
        paymentKey,
        orderId,
        amount: parseInt(amount),
      },
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    )

    if (response.data.success) {
      // 결제 성공 - 완료 페이지로 이동
      const queryParams = {
        orderNumber: response.data.data.orderNumber,
        amount: response.data.data.amount,
      }
      // 컨설팅 결제인 경우 type 파라미터 추가
      if (response.data.data.orderType === 'consulting') {
        queryParams.type = 'consulting'
      }
      router.replace({
        path: '/payment/complete',
        query: queryParams,
      })
    } else {
      error.value = response.data.message || '결제 승인에 실패했습니다.'
      isProcessing.value = false
    }
  } catch (err) {
    console.error('Payment confirm error:', err)
    error.value = err.response?.data?.message || err.message || '결제 승인 중 오류가 발생했습니다.'
    isProcessing.value = false
  }
}

const retryPayment = () => {
  router.push('/payment/membership')
}

const goHome = () => {
  router.push('/')
}

onMounted(() => {
  confirmPayment()
})
</script>

<style scoped>
.page-wrapper {
  width: 100%;
  min-height: 100vh;
  background-color: #ffffff;
  display: flex;
  align-items: center;
  justify-content: center;
}

.page-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 40px;
  max-width: 480px;
  text-align: center;
}

/* Loading State */
.loading-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 24px;
}

.spinner {
  width: 48px;
  height: 48px;
  border: 3px solid #e8e8e8;
  border-top-color: #1144ff;
  border-radius: 50%;
  animation: spin 1s linear infinite;
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}

.loading-title {
  font-family: 'Pretendard', sans-serif;
  font-weight: 600;
  font-size: 24px;
  color: #0f0f0f;
  margin: 0;
}

.loading-description {
  font-family: 'Pretendard', sans-serif;
  font-weight: 400;
  font-size: 16px;
  color: #8a8a8a;
  margin: 0;
}

/* Error State */
.error-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 20px;
}

.error-icon {
  margin-bottom: 8px;
}

.error-title {
  font-family: 'Pretendard', sans-serif;
  font-weight: 600;
  font-size: 24px;
  color: #0f0f0f;
  margin: 0;
}

.error-description {
  font-family: 'Pretendard', sans-serif;
  font-weight: 400;
  font-size: 16px;
  color: #8a8a8a;
  margin: 0;
  max-width: 320px;
}

/* Action Buttons */
.action-buttons {
  display: flex;
  gap: 12px;
  margin-top: 12px;
}

.btn-retry {
  padding: 12px 24px;
  background-color: #1144ff;
  color: #ffffff;
  border: none;
  border-radius: 8px;
  font-family: 'Pretendard', sans-serif;
  font-weight: 600;
  font-size: 16px;
  cursor: pointer;
  transition: background-color 0.2s;
}

.btn-retry:hover {
  background-color: #0033dd;
}

.btn-home {
  padding: 12px 24px;
  background-color: #ffffff;
  color: #3a3a3a;
  border: 1px solid #c2c2c2;
  border-radius: 8px;
  font-family: 'Pretendard', sans-serif;
  font-weight: 600;
  font-size: 16px;
  cursor: pointer;
  transition: background-color 0.2s;
}

.btn-home:hover {
  background-color: #f7f7f7;
}
</style>
