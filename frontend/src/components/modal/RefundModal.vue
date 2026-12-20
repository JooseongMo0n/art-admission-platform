<script setup>
import { ref } from 'vue'
import Button from '@/components/common/Button.vue'
import RadioCheckbox from '@/components/common/RadioCheckbox.vue'
import SuccessModal from '@/components/modal/SuccessModal.vue'

const props = defineProps({
  payment: {
    type: Object,
    required: true
  }
})

const emit = defineEmits(['close', 'submit'])

const refundCount = ref(10)
const refundReason = ref('부득이한 사정')
const showConfirmModal = ref(false)

// 환불 수단 - 라디오 버튼처럼 동작하도록 개별 ref 사용
const refundMethods = ref({
  card: true,
  transfer: false,
  cash: false,
  other: false
})

const refundCountOptions = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20]

const handleClose = () => {
  emit('close')
}

const handleRefundMethodChange = (method) => {
  // 라디오 버튼처럼 하나만 선택되도록
  Object.keys(refundMethods.value).forEach(key => {
    refundMethods.value[key] = key === method
  })
}

const handleSubmit = () => {
  // 확인 모달 표시
  showConfirmModal.value = true
}

const handleConfirmRefund = () => {
  const selectedMethod = Object.keys(refundMethods.value).find(
    key => refundMethods.value[key]
  )

  emit('submit', {
    refundCount: refundCount.value,
    refundReason: refundReason.value,
    refundMethod: selectedMethod
  })

  showConfirmModal.value = false
  emit('close')
}

const handleCancelRefund = () => {
  showConfirmModal.value = false
}

// 예약 정보에서 데이터 추출
const booking = props.payment.booking || {}
const refundInfo = props.payment.refundInfo || {}

// 진행 횟수 계산
const progressCount = refundInfo.progressCount || booking.progressCount || 0
const totalSessions = refundInfo.totalSessions || booking.totalSessions || 0
const progressPercentage = totalSessions > 0 ? (progressCount / totalSessions) * 100 : 0

// 학생 이름
const studentName = booking.studentName || '학생'

// 컨설팅 기간
const formatDate = (dateStr) => {
  if (!dateStr) return ''
  const date = new Date(dateStr)
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
}
const consultingPeriod = booking.startDate && booking.endDate
  ? `${formatDate(booking.startDate)}~${formatDate(booking.endDate)}`
  : '협의 중'

// 강의 일정 (세션 정보에서 추출)
const getScheduleInfo = () => {
  if (!booking.sessions || booking.sessions.length === 0) return '일정 협의 중'

  // 첫 세션의 시간 정보 추출 (예시)
  const firstSession = booking.sessions[0]
  if (firstSession.scheduledAt) {
    const date = new Date(firstSession.scheduledAt)
    const hours = String(date.getHours()).padStart(2, '0')
    const minutes = String(date.getMinutes()).padStart(2, '0')
    return `${hours}:${minutes} ~ (협의)`
  }
  return '일정 협의 중'
}
const scheduleInfo = getScheduleInfo()

// 금액 포맷
const formatCurrency = (value) => {
  return new Intl.NumberFormat('ko-KR').format(value) + '원'
}
</script>

<template>
  <Teleport to="body">
    <div class="modal-overlay" @click="handleClose">
      <div class="refund-modal" @click.stop>
        <div class="modal-content">
          <!-- Header -->
          <div class="modal-header">
            <h3 class="modal-header__title">환불 처리</h3>
          </div>

          <!-- Course Info Card -->
          <div class="course-info-card">
            <div class="course-info-card__content">
              <p class="course-info-card__title">{{ payment.title }}</p>
              <div class="course-info-card__schedule">
                <span class="course-info-card__schedule-label">강의 일정</span>
                <span class="course-info-card__schedule-value">{{ scheduleInfo }}</span>
              </div>
              <div class="course-info-card__progress">
                <div class="course-info-card__progress-text">
                  <span class="course-info-card__progress-label">진행 횟수</span>
                  <span class="course-info-card__progress-value">{{ progressCount }}/{{ totalSessions }}</span>
                </div>
                <div class="course-info-card__progress-bar">
                  <div 
                    class="course-info-card__progress-fill" 
                    :style="{ width: progressPercentage + '%' }"
                  ></div>
                </div>
              </div>
            </div>
          </div>

          <!-- Form Fields -->
          <div class="form-fields">
            <!-- 학생 이름 -->
            <div class="form-field">
              <label class="form-field__label">학생 이름</label>
              <p class="form-field__value">{{ studentName }}</p>
            </div>

            <!-- 컨설팅 기간 -->
            <div class="form-field">
              <label class="form-field__label">컨설팅 기간</label>
              <p class="form-field__value">{{ consultingPeriod }}</p>
            </div>

            <!-- 환불 금액 -->
            <div class="form-field">
              <label class="form-field__label">환불 예상금액</label>
              <p class="form-field__value form-field__value--highlight">{{ formatCurrency(refundInfo.refundAmount || 0) }}</p>
            </div>

            <!-- 환불 사유 -->
            <div class="form-field form-field--textarea">
              <label class="form-field__label">환불 사유</label>
              <div class="form-field__input-wrapper">
                <textarea 
                  v-model="refundReason" 
                  class="form-field__textarea"
                  placeholder="환불 사유를 입력해주세요"
                ></textarea>
              </div>
            </div>

            <!-- 환불 수단 -->
            <div class="form-field">
              <label class="form-field__label">환불 수단</label>
              <div class="form-field__checkbox-group">
                <RadioCheckbox
                  :model-value="refundMethods.card"
                  @update:model-value="handleRefundMethodChange('card')"
                  label="카드 환불"
                />
                <RadioCheckbox
                  :model-value="refundMethods.transfer"
                  @update:model-value="handleRefundMethodChange('transfer')"
                  label="환불 수단"
                />
                <RadioCheckbox
                  :model-value="refundMethods.cash"
                  @update:model-value="handleRefundMethodChange('cash')"
                  label="환불 수단"
                />
                <RadioCheckbox
                  :model-value="refundMethods.other"
                  @update:model-value="handleRefundMethodChange('other')"
                  label="환불 수단"
                />
              </div>
            </div>
          </div>

          <!-- Action Buttons -->
          <div class="modal-actions">
            <Button
              :padding="'12px 18px'"
              :fontSize="16"
              :fontWeight="600"
              :textColor="'#FFFFFF'"
              :backgroundColor="'#1144FF'"
              :borderRadius="'6px'"
              class="modal-actions__button"
              @click="handleClose"
            >
              취소
            </Button>
            <Button
              :padding="'12px 18px'"
              :fontSize="16"
              :fontWeight="600"
              :textColor="'#FFFFFF'"
              :backgroundColor="'#E85555'"
              :borderRadius="'6px'"
              class="modal-actions__button"
              @click="handleSubmit"
            >
              환불 신청
            </Button>
          </div>
        </div>
      </div>
    </div>
  </Teleport>

  <!-- Confirmation Modal -->
  <SuccessModal
    v-model="showConfirmModal"
    title="계속 환불을 진행하시겠습니까?"
    message="이로 인해 할인 적용 시 결제금액과는 환불 금액이 다르게 계산될 수 있습니다. 또한, 전문강사 컨설팅 이용의 경우 전체 수업의 과반수 이상을 수강한 경우에는 환불이 불가하며, 환불 요청이 반려될 수 있습니다."
    @confirm="handleConfirmRefund"
    @cancel="handleCancelRefund"
  />
</template>

<style scoped>
.modal-overlay {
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
  background-color: #FFFFFF;
  border-radius: 12px;
  box-shadow: 4px 4px 8px 0px rgba(0, 0, 0, 0.1);
  max-width: 408px;
  width: 100%;
  max-height: 90vh;
  overflow-y: auto;
}

.modal-content {
  padding: 30px;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

/* Modal Header */
.modal-header {
  padding-bottom: 20px;
  border-bottom: 1px solid #E8E8E8;
}

.modal-header__title {
  font-size: 18px;
  font-weight: 700;
  line-height: 1;
  letter-spacing: -0.72px;
  color: #0F0F0F;
  margin: 0;
}

/* Course Info Card */
.course-info-card {
  border: 1px solid #E8E8E8;
  border-radius: 8px;
  padding: 16px;
  background-color: #FFFFFF;
}

.course-info-card__content {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.course-info-card__title {
  font-size: 16px;
  font-weight: 600;
  line-height: 1.3;
  letter-spacing: -0.64px;
  color: #0F0F0F;
  margin: 0;
}

.course-info-card__schedule {
  display: flex;
  gap: 10px;
  align-items: center;
  font-size: 16px;
  line-height: 1;
  letter-spacing: -0.64px;
}

.course-info-card__schedule-label {
  font-weight: 600;
  color: #1144FF;
}

.course-info-card__schedule-value {
  font-weight: 500;
  color: #8A8A8A;
}

.course-info-card__progress {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.course-info-card__progress-text {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.course-info-card__progress-label {
  font-size: 14px;
  font-weight: 500;
  line-height: 1.3;
  letter-spacing: -0.56px;
  color: #0F0F0F;
}

.course-info-card__progress-value {
  font-size: 13px;
  font-weight: 500;
  line-height: 1.3;
  letter-spacing: -0.52px;
  color: #8A8A8A;
}

.course-info-card__progress-bar {
  height: 10px;
  background-color: #DFE3F4;
  border-radius: 4px;
  overflow: hidden;
}

.course-info-card__progress-fill {
  height: 100%;
  background-color: #345EF8;
  border-radius: 4px;
  transition: width 0.3s ease;
}

/* Form Fields */
.form-fields {
  display: flex;
  flex-direction: column;
  gap: 0;
}

.form-field {
  display: flex;
  align-items: center;
  padding: 10px 0;
}

.form-field--textarea {
  flex-direction: column;
  align-items: flex-start;
  gap: 10px;
}


.form-field__label {
  font-size: 16px;
  font-weight: 500;
  line-height: 1.4;
  letter-spacing: -0.64px;
  color: #8A8A8A;
  width: 100px;
  flex-shrink: 0;
}

.form-field--textarea .form-field__label {
  width: 100%;
}

.form-field__value {
  font-size: 18px;
  font-weight: 500;
  line-height: 1;
  letter-spacing: -0.72px;
  color: #0F0F0F;
  margin: 0;
}

.form-field__value--highlight {
  color: #E85555;
  font-weight: 700;
  font-size: 20px;
}

.form-field__input-wrapper {
  width: 100%;
  display: flex;
  gap: 10px;
}

.form-field__select {
  width: 100%;
  height: 48px;
  padding: 14px 20px;
  border: 1px solid #E0E0E0;
  border-radius: 6px;
  font-size: 18px;
  font-weight: 500;
  line-height: 1;
  letter-spacing: -0.72px;
  color: #0F0F0F;
  background-color: #FFFFFF;
  appearance: none;
  background-image: url("data:image/svg+xml,%3Csvg width='20' height='20' viewBox='0 0 20 20' fill='none' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M5 7.5L10 12.5L15 7.5' stroke='%238A8A8A' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E");
  background-repeat: no-repeat;
  background-position: right 20px center;
  cursor: pointer;
}

.form-field__select:focus {
  outline: none;
  border-color: #1144FF;
}

.form-field__textarea {
  width: 100%;
  height: 100px;
  padding: 16px 20px;
  border: 1px solid #E0E0E0;
  border-radius: 6px;
  font-size: 18px;
  font-weight: 500;
  line-height: 1;
  letter-spacing: -0.72px;
  color: #0F0F0F;
  background-color: #FFFFFF;
  resize: none;
  font-family: 'Pretendard', sans-serif;
}

.form-field__textarea:focus {
  outline: none;
  border-color: #1144FF;
}

.form-field__textarea::placeholder {
  color: #8A8A8A;
}

/* Checkbox Group */
.form-field__checkbox-group {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 10px;
  flex: 1;
}

/* Modal Actions */
.modal-actions {
  display: flex;
  gap: 10px;
  width: 100%;
}

.modal-actions__button {
  flex: 1;
}
</style>

