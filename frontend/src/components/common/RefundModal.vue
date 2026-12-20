<script setup>
import { ref, computed, watch } from 'vue'

const props = defineProps({
  show: {
    type: Boolean,
    default: false
  },
  payment: {
    type: Object,
    default: null
  },
  // 'simple' for AI report (refund method only), 'full' for consulting
  variant: {
    type: String,
    default: 'simple',
    validator: (value) => ['simple', 'full'].includes(value)
  },
  loading: {
    type: Boolean,
    default: false
  }
})

const emit = defineEmits(['close', 'submit'])

// Form data
const refundReason = ref('')
const refundMethod = ref('card')

// Refund method options
const refundMethods = [
  { value: 'card', label: '카드 환불' },
  { value: 'cash', label: '현금 환불' },
  { value: 'point', label: '포인트 환불' }
]

// Reset form when modal opens
watch(() => props.show, (newVal) => {
  if (newVal) {
    refundReason.value = ''
    refundMethod.value = 'card'
  }
})

// Body scroll lock
watch(() => props.show, (newVal) => {
  if (newVal) {
    document.body.style.overflow = 'hidden'
  } else {
    document.body.style.overflow = ''
  }
})

const isValid = computed(() => {
  if (props.variant === 'full') {
    return refundReason.value.trim() !== '' && refundMethod.value
  }
  return refundMethod.value
})

const handleClose = () => {
  emit('close')
}

const handleSubmit = () => {
  if (!isValid.value) return

  emit('submit', {
    refundReason: refundReason.value || '환불 요청',
    refundMethod: refundMethod.value
  })
}

const formatPrice = (price) => {
  if (!price) return '0'
  return price.toLocaleString()
}
</script>

<template>
  <Teleport to="body">
    <Transition name="modal">
      <div v-if="show" class="refund-modal-overlay" @click.self="handleClose">
        <div class="refund-modal">
          <!-- Header -->
          <div class="refund-modal__header">
            <h3 class="refund-modal__title">환불 처리</h3>
          </div>

          <!-- Payment Info -->
          <div v-if="payment" class="refund-modal__payment-info">
            <p class="refund-modal__payment-title">{{ payment.title }}</p>
            <div class="refund-modal__payment-detail">
              <span class="refund-modal__payment-label">결제금액</span>
              <span class="refund-modal__payment-value">{{ formatPrice(payment.price) }}원</span>
            </div>
            <div v-if="payment.paymentDate" class="refund-modal__payment-detail">
              <span class="refund-modal__payment-label">결제일</span>
              <span class="refund-modal__payment-value">{{ payment.paymentDate }}</span>
            </div>
          </div>

          <!-- Refund Reason (full variant only) -->
          <div v-if="variant === 'full'" class="refund-modal__field">
            <label class="refund-modal__label">환불 사유</label>
            <textarea
              v-model="refundReason"
              class="refund-modal__textarea"
              placeholder="환불 사유를 입력해주세요."
              rows="4"
            ></textarea>
          </div>

          <!-- Refund Method -->
          <div class="refund-modal__field">
            <label class="refund-modal__label">환불 수단</label>
            <div class="refund-modal__methods">
              <label
                v-for="method in refundMethods"
                :key="method.value"
                class="refund-modal__method"
              >
                <input
                  type="radio"
                  :value="method.value"
                  v-model="refundMethod"
                  class="refund-modal__radio"
                />
                <span
                  class="refund-modal__checkbox"
                  :class="{ 'refund-modal__checkbox--active': refundMethod === method.value }"
                >
                  <svg v-if="refundMethod === method.value" width="12" height="10" viewBox="0 0 12 10" fill="none">
                    <path d="M1 5L4.5 8.5L11 1.5" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                  </svg>
                </span>
                <span class="refund-modal__method-label">{{ method.label }}</span>
              </label>
            </div>
          </div>

          <!-- Notice -->
          <div class="refund-modal__notice">
            <p class="refund-modal__notice-text">
              * 환불은 영업일 기준 3~5일 이내 처리됩니다.
            </p>
            <p class="refund-modal__notice-text">
              * 이용권을 1회 이상 사용한 경우 환불이 불가합니다.
            </p>
          </div>

          <!-- Footer -->
          <div class="refund-modal__footer">
            <button
              class="refund-modal__btn refund-modal__btn--cancel"
              @click="handleClose"
              :disabled="loading"
            >
              취소
            </button>
            <button
              class="refund-modal__btn refund-modal__btn--submit"
              @click="handleSubmit"
              :disabled="!isValid || loading"
            >
              {{ loading ? '처리 중...' : '환불 신청' }}
            </button>
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped>
.refund-modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.20);
  backdrop-filter: blur(10px);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
}

.refund-modal {
  background: #FFFFFF;
  border-radius: 12px;
  box-shadow: 4px 4px 8px 0px rgba(0, 0, 0, 0.1);
  width: 100%;
  max-width: 420px;
  padding: 30px;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.refund-modal__header {
  border-bottom: 1px solid #E8E8E8;
  padding-bottom: 20px;
}

.refund-modal__title {
  font-size: 18px;
  font-weight: 700;
  line-height: 1;
  letter-spacing: -0.72px;
  color: #0F0F0F;
  margin: 0;
}

/* Payment Info */
.refund-modal__payment-info {
  background: #FFFFFF;
  border: 1px solid #E8E8E8;
  border-radius: 8px;
  padding: 16px;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.refund-modal__payment-title {
  font-size: 16px;
  font-weight: 600;
  line-height: 1.3;
  letter-spacing: -0.64px;
  color: #0F0F0F;
  margin: 0;
}

.refund-modal__payment-detail {
  display: flex;
  gap: 10px;
  align-items: center;
}

.refund-modal__payment-label {
  font-size: 14px;
  font-weight: 600;
  line-height: 1;
  letter-spacing: -0.56px;
  color: #1144FF;
}

.refund-modal__payment-value {
  font-size: 14px;
  font-weight: 500;
  line-height: 1;
  letter-spacing: -0.56px;
  color: #8A8A8A;
}

/* Field */
.refund-modal__field {
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding: 10px 0;
}

.refund-modal__label {
  font-size: 16px;
  font-weight: 500;
  line-height: 1.4;
  letter-spacing: -0.64px;
  color: #8A8A8A;
}

.refund-modal__textarea {
  width: 100%;
  min-height: 100px;
  padding: 16px 20px;
  border: 1px solid #E0E0E0;
  border-radius: 6px;
  font-size: 18px;
  font-weight: 500;
  line-height: 1.4;
  letter-spacing: -0.72px;
  color: #0F0F0F;
  resize: vertical;
  outline: none;
  font-family: inherit;
  box-shadow: 0px 2px 2px 0px rgba(134, 134, 150, 0.1);
}

.refund-modal__textarea:focus {
  border-color: #1144FF;
}

.refund-modal__textarea::placeholder {
  color: #C2C2C2;
}

/* Refund Methods */
.refund-modal__methods {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}

.refund-modal__method {
  display: flex;
  align-items: center;
  gap: 8px;
  cursor: pointer;
}

.refund-modal__radio {
  display: none;
}

.refund-modal__checkbox {
  width: 24px;
  height: 24px;
  border-radius: 3px;
  background: #D9D9D9;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: background-color 0.2s;
}

.refund-modal__checkbox--active {
  background: #1144FF;
}

.refund-modal__method-label {
  font-size: 16px;
  font-weight: 500;
  line-height: 1;
  letter-spacing: -0.64px;
  color: #0F0F0F;
}

/* Notice */
.refund-modal__notice {
  padding: 10px 0;
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.refund-modal__notice-text {
  font-size: 13px;
  font-weight: 500;
  line-height: 1.4;
  letter-spacing: -0.52px;
  color: #E85555;
  margin: 0;
}

/* Footer */
.refund-modal__footer {
  display: flex;
  gap: 10px;
  margin-top: 10px;
}

.refund-modal__btn {
  flex: 1;
  padding: 16px 18px;
  border-radius: 6px;
  font-size: 16px;
  font-weight: 600;
  line-height: 1;
  letter-spacing: -0.64px;
  cursor: pointer;
  border: none;
  transition: opacity 0.2s;
}

.refund-modal__btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.refund-modal__btn--cancel {
  background: #1144FF;
  color: #FFFFFF;
}

.refund-modal__btn--cancel:hover:not(:disabled) {
  opacity: 0.9;
}

.refund-modal__btn--submit {
  background: #E85555;
  color: #FFFFFF;
}

.refund-modal__btn--submit:hover:not(:disabled) {
  opacity: 0.9;
}

/* Transition */
.modal-enter-active,
.modal-leave-active {
  transition: opacity 0.2s ease;
}

.modal-enter-active .refund-modal,
.modal-leave-active .refund-modal {
  transition: transform 0.2s ease;
}

.modal-enter-from,
.modal-leave-to {
  opacity: 0;
}

.modal-enter-from .refund-modal,
.modal-leave-to .refund-modal {
  transform: scale(0.95);
}
</style>
