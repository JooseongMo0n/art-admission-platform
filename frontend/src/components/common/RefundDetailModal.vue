<template>
  <div v-if="modelValue" class="modal-overlay" @click="close">
    <div class="refund-modal" @click.stop>
      <h2 class="modal-title">환불 상세 내역</h2>

      <div class="modal-content">
        <div class="info-row">
          <span class="info-label">학생 ID / 이름</span>
          <span class="info-value">{{ refundData.studentInfo }}</span>
        </div>

        <div class="info-row">
          <span class="info-label">수업명</span>
          <span class="info-value">{{ refundData.className }}</span>
        </div>

        <div class="info-row">
          <span class="info-label">결제 금액</span>
          <span class="info-value">{{ refundData.paymentAmount }}</span>
        </div>

        <div class="info-row">
          <span class="info-label">환불 금액</span>
          <span class="info-value">{{ refundData.refundAmount }}</span>
        </div>

        <div class="info-row">
          <span class="info-label">환불 신청일</span>
          <span class="info-value">{{ refundData.refundDate }}</span>
        </div>

        <div class="info-row">
          <span class="info-label">처리상태</span>
          <span class="info-value">{{ refundData.status }}</span>
        </div>

        <div class="info-row info-row--vertical">
          <span class="info-label">환불 사유</span>
          <div class="reason-box">
            {{ refundData.reason }}
          </div>
        </div>
      </div>

      <button class="close-button" @click="close">닫기</button>
    </div>
  </div>
</template>

<script setup>
const props = defineProps({
  modelValue: {
    type: Boolean,
    default: false
  },
  refundData: {
    type: Object,
    default: () => ({
      studentInfo: '',
      className: '',
      paymentAmount: '',
      refundAmount: '',
      refundDate: '',
      status: '',
      reason: ''
    })
  }
})

const emit = defineEmits(['update:modelValue'])

const close = () => {
  emit('update:modelValue', false)
}
</script>

<style scoped>
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: rgba(0, 0, 0, 0.5);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 1000;
}

.refund-modal {
  background-color: #FFFFFF;
  border-radius: 12px;
  padding: 30px;
  width: 496px;
  max-width: 90vw;
  box-shadow: 4px 4px 8px 0px rgba(0, 0, 0, 0.1);
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.modal-title {
  font-family: 'Pretendard', sans-serif;
  font-size: 18px;
  font-weight: 700;
  line-height: 1;
  letter-spacing: -0.72px;
  color: #0F0F0F;
  padding-bottom: 20px;
  margin: 0;
  border-bottom: 1px solid #E8E8E8;
}

.modal-content {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.info-row {
  display: flex;
  gap: 20px;
  align-items: center;
  padding: 10px 0;
}

.info-row--vertical {
  flex-direction: column;
  align-items: flex-start;
  gap: 10px;
}

.info-label {
  font-family: 'Pretendard', sans-serif;
  font-size: 16px;
  font-weight: 500;
  line-height: 1.4;
  letter-spacing: -0.64px;
  color: #8A8A8A;
  width: 100px;
  flex-shrink: 0;
}

.info-value {
  font-family: 'Pretendard', sans-serif;
  font-size: 18px;
  font-weight: 500;
  line-height: 1;
  letter-spacing: -0.72px;
  color: #0F0F0F;
  text-align: center;
}

.reason-box {
  width: 100%;
  padding: 12px;
  background-color: #F7F8FB;
  border: 1px solid #E1E3E9;
  border-radius: 4px;
  font-family: 'Pretendard', sans-serif;
  font-size: 15px;
  font-weight: 400;
  line-height: 1.5;
  letter-spacing: -0.6px;
  color: #585858;
  white-space: pre-wrap;
}

.close-button {
  width: 100%;
  padding: 16px 18px;
  background-color: #1144FF;
  color: #FFFFFF;
  border: none;
  border-radius: 6px;
  font-family: 'Pretendard', sans-serif;
  font-size: 16px;
  font-weight: 600;
  line-height: 1;
  letter-spacing: -0.64px;
  cursor: pointer;
  transition: background-color 0.2s;
}

.close-button:hover {
  background-color: #0033DD;
}

/* Mobile Responsive */
@media (max-width: 768px) {
  .refund-modal {
    padding: 30px 20px;
    width: 90vw;
  }
}
</style>
