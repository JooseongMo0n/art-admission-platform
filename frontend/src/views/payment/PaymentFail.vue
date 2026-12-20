<template>
  <div class="page-wrapper">
    <div class="page-container">
      <div class="fail-state">
        <!-- Fail Icon -->
        <div class="fail-icon">
          <svg width="64" height="64" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <circle cx="12" cy="12" r="10" stroke="#EF4444" stroke-width="2"/>
            <path d="M15 9L9 15M9 9L15 15" stroke="#EF4444" stroke-width="2" stroke-linecap="round"/>
          </svg>
        </div>

        <!-- Fail Message -->
        <h2 class="fail-title">결제에 실패했습니다</h2>
        <p class="fail-description">{{ errorMessage }}</p>

        <!-- Error Details -->
        <div v-if="errorCode" class="error-details">
          <span class="error-code">오류 코드: {{ errorCode }}</span>
        </div>

        <!-- Action Buttons -->
        <div class="action-buttons">
          <button class="btn-retry" @click="retryPayment">다시 시도</button>
          <button class="btn-home" @click="goHome">홈으로</button>
        </div>

        <!-- Help Text -->
        <p class="help-text">
          문제가 계속되면 고객센터로 문의해주세요.<br />
          <a href="/support/inquiry" class="help-link">고객센터 문의하기</a>
        </p>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { useRouter, useRoute } from 'vue-router'

const router = useRouter()
const route = useRoute()

const errorCode = computed(() => route.query.code || '')
const errorMessage = computed(() => {
  const message = route.query.message
  if (message) {
    return decodeURIComponent(message)
  }

  // 에러 코드별 기본 메시지
  const errorMessages = {
    'PAY_PROCESS_CANCELED': '결제가 취소되었습니다.',
    'PAY_PROCESS_ABORTED': '결제가 중단되었습니다.',
    'REJECT_CARD_COMPANY': '카드사에서 결제를 거부했습니다.',
    'INVALID_CARD_NUMBER': '잘못된 카드번호입니다.',
    'INVALID_CARD_EXPIRATION': '카드 유효기간이 올바르지 않습니다.',
    'EXCEED_MAX_DAILY_PAYMENT_COUNT': '일일 결제 한도를 초과했습니다.',
    'EXCEED_MAX_PAYMENT_AMOUNT': '결제 한도를 초과했습니다.',
    'NOT_SUPPORTED_INSTALLMENT_PLAN_CARD': '할부가 지원되지 않는 카드입니다.',
    'INVALID_STOPPED_CARD': '정지된 카드입니다.',
    'EXCEED_MAX_AMOUNT': '최대 결제 금액을 초과했습니다.',
    'NOT_ALLOWED_POINT_USE': '포인트 사용이 불가합니다.',
  }

  return errorMessages[errorCode.value] || '결제 처리 중 오류가 발생했습니다. 다시 시도해주세요.'
})

const retryPayment = () => {
  router.push('/payment/membership')
}

const goHome = () => {
  router.push('/')
}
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

/* Fail State */
.fail-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 20px;
}

.fail-icon {
  margin-bottom: 8px;
}

.fail-title {
  font-family: 'Pretendard', sans-serif;
  font-weight: 600;
  font-size: 28px;
  color: #0f0f0f;
  margin: 0;
}

.fail-description {
  font-family: 'Pretendard', sans-serif;
  font-weight: 400;
  font-size: 16px;
  color: #8a8a8a;
  margin: 0;
  max-width: 320px;
  line-height: 1.6;
}

/* Error Details */
.error-details {
  padding: 12px 20px;
  background-color: #f7f8fb;
  border-radius: 8px;
}

.error-code {
  font-family: 'Pretendard', sans-serif;
  font-weight: 500;
  font-size: 14px;
  color: #8a8a8a;
}

/* Action Buttons */
.action-buttons {
  display: flex;
  gap: 12px;
  margin-top: 12px;
}

.btn-retry {
  padding: 14px 28px;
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
  padding: 14px 28px;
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

/* Help Text */
.help-text {
  font-family: 'Pretendard', sans-serif;
  font-weight: 400;
  font-size: 14px;
  color: #8a8a8a;
  margin: 0;
  margin-top: 20px;
  line-height: 1.8;
}

.help-link {
  color: #1144ff;
  text-decoration: none;
  font-weight: 500;
}

.help-link:hover {
  text-decoration: underline;
}
</style>
