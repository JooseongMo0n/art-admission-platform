<template>
  <Modal :show="isOpen" :title="`수강 관리 - ${className}`" max-width="1000px" :show-footer="false" @close="isOpen = false">
    <div class="course-management-modal">
      <!-- 테이블 -->
      <div class="table-wrapper">
        <div class="table-container">
          <table class="management-table">
            <thead>
              <tr>
                <th>결제일</th>
                <th>학생명 (ID)</th>
                <th>진행 회차</th>
                <th>정산 대상 여부</th>
                <th>정산 대상 금액</th>
                <th>지급 상태</th>
                <th>수강 상태</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              <tr v-if="loading">
                <td colspan="8" class="loading-cell">로딩 중...</td>
              </tr>
              <tr v-else-if="bookings.length === 0">
                <td colspan="8" class="empty-cell">수강생이 없습니다.</td>
              </tr>
              <tr v-for="booking in bookings" :key="booking.id">
                <td>{{ formatDate(booking.paidAt) }}</td>
                <td>{{ booking.studentName }} ({{ booking.studentId || '-' }})</td>
                <td>{{ booking.attendedSessions }} / {{ booking.totalSessions }}</td>
                <td>{{ booking.settlementStatusLabel }}</td>
                <td>{{ formatAmount(booking.expectedAmount) }}원</td>
                <td>{{ getPaymentStatusLabel(booking.settlementStatus) }}</td>
                <td>{{ getCourseStatusLabel(booking) }}</td>
                <td>
                  <button class="copy-btn" @click="copyBookingInfo(booking)" title="복사">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <rect x="9" y="9" width="13" height="13" rx="2" stroke="#8A8A8A" stroke-width="2"/>
                      <path d="M5 15H4C2.89543 15 2 14.1046 2 13V4C2 2.89543 2.89543 2 4 2H13C14.1046 2 15 2.89543 15 4V5" stroke="#8A8A8A" stroke-width="2"/>
                    </svg>
                  </button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <!-- 합계 -->
      <div class="summary-row">
        <div class="summary-left">
          <span class="summary-label">합계</span>
          <span class="summary-value">총 인원수: <strong>{{ bookings.length }}명</strong></span>
        </div>
        <div class="summary-right">
          <span class="summary-label">정산대상 금액 합계:</span>
          <span class="summary-amount">{{ formatAmount(totalEligibleAmount) }}원</span>
        </div>
      </div>
    </div>
  </Modal>
</template>

<script setup>
import { ref, computed, watch } from 'vue'
import Modal from '@/components/common/Modal.vue'
import api from '@/utils/api'

const props = defineProps({
  modelValue: {
    type: Boolean,
    default: false
  },
  classId: {
    type: Number,
    default: null
  },
  className: {
    type: String,
    default: ''
  }
})

const emit = defineEmits(['update:modelValue'])

const isOpen = computed({
  get: () => props.modelValue,
  set: (val) => emit('update:modelValue', val)
})

const loading = ref(false)
const bookings = ref([])

// 정산대상 금액 합계
const totalEligibleAmount = computed(() => {
  return bookings.value
    .filter(b => ['eligible', 'confirmed', 'completed'].includes(b.settlementStatus))
    .reduce((sum, b) => sum + (b.expectedAmount || 0), 0)
})

// 데이터 조회
const fetchBookings = async () => {
  if (!props.classId) return

  loading.value = true
  try {
    const response = await api.get('/settlements/my/bookings', {
      params: { classId: props.classId }
    })
    if (response.data?.data?.bookings) {
      bookings.value = response.data.data.bookings.map(b => ({
        ...b,
        studentId: b.studentId || null
      }))
    }
  } catch (err) {
    console.error('수강생 목록 조회 실패:', err)
    bookings.value = []
  } finally {
    loading.value = false
  }
}

// 모달 열릴 때 데이터 조회
watch(() => props.modelValue, (newVal) => {
  if (newVal) {
    fetchBookings()
  }
})

// 날짜 포맷
const formatDate = (dateStr) => {
  if (!dateStr) return '-'
  const date = new Date(dateStr)
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

// 금액 포맷
const formatAmount = (amount) => {
  if (!amount) return '0'
  return Number(amount).toLocaleString('ko-KR')
}

// 정산 대상 여부 스타일
const getSettlementStatusClass = (status) => {
  switch (status) {
    case 'eligible':
    case 'confirmed':
    case 'completed':
      return 'status-eligible'
    case 'pending':
      return 'status-pending'
    default:
      return ''
  }
}

// 지급 상태 라벨
const getPaymentStatusLabel = (status) => {
  switch (status) {
    case 'completed':
      return '지급완료'
    case 'confirmed':
      return '지급대기'
    case 'eligible':
    case 'pending':
      return '지급대기'
    default:
      return '-'
  }
}

// 지급 상태 스타일
const getPaymentStatusClass = (status) => {
  switch (status) {
    case 'completed':
      return 'status-completed'
    case 'confirmed':
    case 'eligible':
    case 'pending':
      return 'status-waiting'
    default:
      return ''
  }
}

// 수강 상태 라벨
const getCourseStatusLabel = (booking) => {
  if (booking.status === 'completed') {
    return '수강완료'
  }
  if (booking.refundStatus === 'partial') {
    return '환불완료(부분)'
  }
  if (booking.refundStatus === 'full') {
    return '환불완료'
  }
  return '수강중'
}

// 수강 상태 스타일
const getCourseStatusClass = (booking) => {
  if (booking.status === 'completed') {
    return 'status-completed'
  }
  if (booking.refundStatus) {
    return 'status-refund'
  }
  return 'status-ongoing'
}

// 복사 기능
const copyBookingInfo = (booking) => {
  const info = `${booking.studentName} | ${booking.attendedSessions}/${booking.totalSessions}회 | ${formatAmount(booking.expectedAmount)}원`
  navigator.clipboard.writeText(info)
  alert('복사되었습니다.')
}
</script>

<style scoped>
.course-management-modal {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.table-wrapper {
  overflow-x: auto;
}

.table-container {
  min-width: 900px;
}

.management-table {
  width: 100%;
  border-collapse: collapse;
  font-size: 14px;
}

.management-table th,
.management-table td {
  padding: 16px 12px;
  text-align: center;
  border-bottom: 1px solid #E8E8E8;
  white-space: nowrap;
}

.management-table th {
  background-color: #F9F9F9;
  font-weight: 600;
  color: #0F0F0F;
  border-top: 2px solid #B1B5BE;
}

.management-table td {
  color: #0F0F0F;
}

.loading-cell,
.empty-cell {
  text-align: center;
  color: #8A8A8A;
  padding: 40px !important;
}

.status-badge {
  display: inline-block;
  padding: 4px 10px;
  border-radius: 4px;
  font-size: 13px;
  font-weight: 500;
}

.status-eligible {
  background-color: #E8F5E9;
  color: #2E7D32;
}

.status-pending {
  background-color: #FFF3E0;
  color: #E65100;
}

.status-completed {
  background-color: #E3F2FD;
  color: #1565C0;
}

.status-waiting {
  background-color: #F5F5F5;
  color: #616161;
}

.status-ongoing {
  background-color: #E8F5E9;
  color: #2E7D32;
}

.status-refund {
  background-color: #FFEBEE;
  color: #C62828;
}

.copy-btn {
  background: none;
  border: none;
  cursor: pointer;
  padding: 4px;
  display: flex;
  align-items: center;
  justify-content: center;
  opacity: 0.6;
  transition: opacity 0.2s;
}

.copy-btn:hover {
  opacity: 1;
}

.summary-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20px;
  background-color: #F7F8FB;
  border-radius: 8px;
}

.summary-left {
  display: flex;
  gap: 20px;
  align-items: center;
}

.summary-label {
  font-size: 16px;
  font-weight: 600;
  color: #0F0F0F;
}

.summary-value {
  font-size: 16px;
  color: #0F0F0F;
}

.summary-value strong {
  font-weight: 600;
}

.summary-right {
  display: flex;
  gap: 10px;
  align-items: center;
}

.summary-amount {
  font-size: 20px;
  font-weight: 700;
  color: #1144FF;
}

@media (max-width: 768px) {
  .table-container {
    min-width: 800px;
  }

  .management-table th,
  .management-table td {
    padding: 12px 8px;
    font-size: 13px;
  }

  .summary-row {
    flex-direction: column;
    gap: 16px;
    align-items: flex-start;
  }
}
</style>
