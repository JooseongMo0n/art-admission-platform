<template>
  <div class="payment-history-content">
    <!-- Page Header -->
    <div class="page-header">
      <h2 class="page-header__title">결제 내역</h2>
    </div>

    <!-- Tab Navigation (student, academy만 표시) -->
    <div v-if="showTabs" class="tab-navigation">
      <button class="tab-navigation__item" :class="{ 'tab-navigation__item--active': activeTab === 'analysis' }"
        @click="activeTab = 'analysis'">
        AI리포트 분석
      </button>
      <button class="tab-navigation__item" :class="{ 'tab-navigation__item--active': activeTab === 'consulting' }"
        @click="activeTab = 'consulting'">
        전문강사 컨설팅
      </button>
    </div>

    <!-- AI 리포트 분석 Tab Content -->
    <div v-if="activeTab === 'analysis'" class="payment-list">
      <!-- 결제 내역 없음 -->
      <div v-if="!loading && analysisPayments.length === 0" class="empty-state">
        <p class="empty-state__text">결제 내역이 없습니다.</p>
      </div>
      <PaymentItem
        v-for="payment in analysisPayments"
        :key="payment.id"
        :status="payment.status"
        :orderDate="payment.orderDate"
        :title="payment.title"
        :price="payment.amount"
        :paymentMethod="payment.paymentMethod"
        :paymentDate="payment.paymentDate"
        :usagePeriod="payment.usagePeriod"
        :refundable="payment.refundable"
        :refundStatus="payment.refundStatus"
        @view-receipt="handleViewReceipt(payment.paymentKey)"
        @refund-request="handleAnalysisRefundRequest(payment)"
      />
    </div>

    <!-- 전문강사 컨설팅 Tab Content (student, academy만 표시) -->
    <div v-if="showTabs && activeTab === 'consulting'" class="payment-list">
      <!-- 결제 내역 없음 -->
      <div v-if="!loading && consultingPayments.length === 0" class="empty-state">
        <p class="empty-state__text">결제 내역이 없습니다.</p>
      </div>
      <PaymentItem
        v-for="payment in consultingPayments"
        :key="payment.id"
        :status="payment.status"
        :thumbnail="payment.thumbnail"
        :orderDate="payment.orderDate"
        :title="payment.title"
        :price="payment.price"
        :paymentMethod="payment.paymentMethod"
        :paymentDate="payment.paymentDate"
        :usagePeriod="payment.usagePeriod"
        :refundable="payment.refundable"
        :refundStatus="payment.refundStatus"
        @view-receipt="handleViewReceipt(payment.paymentKey)"
        @refund-request="handleRefundRequest(payment.id)"
      />
    </div>

    <!-- Refund Modal (컨설팅용) -->
    <RefundModal
      v-if="showRefundModal && selectedPayment"
      :payment="selectedPayment"
      @close="handleCloseModal"
      @submit="handleRefundSubmit"
    />

    <!-- AI 리포트 환불 처리 안내 모달 -->
    <Modal
      :show="showRefundConfirmModal"
      title="AI 리포트 환불 처리 안내"
      variant="centered"
      :showHeader="false"
      confirmText="확인"
      cancelText="취소"
      @close="closeRefundConfirmModal"
      @confirm="confirmRefundProcess"
      @cancel="closeRefundConfirmModal"
    >
      <p class="refund-confirm-text">
        해당 이용권으로<br>
        [분석하기] 실행 이력이 확인되지 않아<br>
        환불이 가능합니다.<br><br>
        환불은 신청일 기준 3영업일 이내 처리됩니다.
      </p>
    </Modal>

    <!-- AI 리포트 환불 수단 선택 모달 -->
    <SimpleRefundModal
      :show="showAnalysisRefundModal"
      :payment="analysisRefundTarget"
      variant="simple"
      :loading="analysisRefundLoading"
      @close="closeAnalysisRefundModal"
      @submit="submitAnalysisRefund"
    />

    <!-- 환불 성공 모달 -->
    <Modal
      :show="showRefundSuccessModal"
      title="환불 요청이 완료되었습니다."
      description="환불은 영업일 기준 3~5일 이내 처리됩니다."
      variant="success"
      :showHeader="false"
      :showCancel="false"
      confirmText="확인"
      @close="closeRefundSuccessModal"
      @confirm="closeRefundSuccessModal"
    />

    <!-- 환불 거절 안내 모달 -->
    <Modal
      :show="showRefundRejectedModal"
      title="AI 리포트 환불 불가 안내"
      variant="centered"
      :showHeader="false"
      :showCancel="false"
      confirmText="확인"
      @close="closeRefundRejectedModal"
      @confirm="closeRefundRejectedModal"
    >
      <p class="refund-rejected-text">
        AI 리포트 이용권은<br>
        1회 이용권 및 무제한 이용권 모두,<br>
        결제일로부터 7일이 경과하거나<br>
        [분석하기]를 1회라도 실행한 경우<br>
        개인 맞춤형 AI 분석이 제공되는 서비스 특성상<br>
        환불이 불가합니다.
      </p>
    </Modal>

    <!-- 컨설팅 환불 불가 안내 모달 -->
    <Modal
      :show="showConsultingRefundRejectedModal"
      title="컨설팅 환불 불가 안내"
      variant="centered"
      :showHeader="false"
      :showCancel="false"
      confirmText="확인"
      @close="closeConsultingRefundRejectedModal"
      @confirm="closeConsultingRefundRejectedModal"
    >
      <p class="refund-rejected-text">
        컨설팅 클래스 진행률이<br>
        전체 수업의 1/3 이상으로<br>
        환불이 불가합니다.<br><br>
        특별한 사유가 있는 경우<br>
        고객센터로 문의해주세요.
      </p>
    </Modal>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import Button from '@/components/common/Button.vue'
import PaymentItem from '@/components/common/PaymentItem.vue'
import RefundModal from '@/components/modal/RefundModal.vue'
import SimpleRefundModal from '@/components/common/RefundModal.vue'
import Modal from '@/components/common/Modal.vue'
import api from '@/utils/api'
import { useUserRole } from '@/composables/useUserRole'

const { userRole } = useUserRole()

// instructor, teacher는 컨설팅 탭 미표시
const showTabs = computed(() => {
  return !['instructor', 'teacher'].includes(userRole.value)
})

const activeTab = ref('analysis') // 'analysis' or 'consulting'
const showRefundModal = ref(false)
const selectedPayment = ref(null)
const loading = ref(false)

// AI 리포트 환불 처리 안내 모달
const showRefundConfirmModal = ref(false)
const analysisRefundTarget = ref(null)

// AI 리포트 환불 수단 선택 모달
const showAnalysisRefundModal = ref(false)
const analysisRefundLoading = ref(false)

// 환불 성공/거절 모달
const showRefundSuccessModal = ref(false)
const showRefundRejectedModal = ref(false)

// 컨설팅 환불 불가 안내 모달
const showConsultingRefundRejectedModal = ref(false)

// 결제 내역 데이터
const analysisPayments = ref([])
const consultingPayments = ref([])

// 결제 내역 가져오기
const fetchPayments = async () => {
  loading.value = true
  try {
    const response = await api.get('/payments/my')
    const payments = response.data.data || []

    // AI 리포트 분석과 컨설팅으로 분류
    analysisPayments.value = payments
      .filter(p => p.productType === 'membership' || p.productType === 'ai_report')
      .map(formatAnalysisPayment)
      .sort((a, b) => {
        // 환불 완료는 맨 밑으로
        const aIsRefunded = a.status === '환불완료'
        const bIsRefunded = b.status === '환불완료'
        if (aIsRefunded && !bIsRefunded) return 1
        if (!aIsRefunded && bIsRefunded) return -1
        return 0
      })

    // 컨설팅은 탭이 표시되는 역할만 로드
    if (showTabs.value) {
      consultingPayments.value = payments
        .filter(p => p.productType === 'consulting_class' || p.productType === 'class')
        .filter(p => {
          // 결제 완료된 것만 표시 (pending, failed 제외)
          const paidStatuses = ['DONE', 'CANCELED', 'completed', 'canceled', 'cancelled']
          return paidStatuses.includes(p.status)
        })
        .map(formatConsultingPayment)
        .sort((a, b) => {
          // 환불 완료는 맨 밑으로
          const aIsRefunded = a.status === '환불완료'
          const bIsRefunded = b.status === '환불완료'
          if (aIsRefunded && !bIsRefunded) return 1
          if (!aIsRefunded && bIsRefunded) return -1
          return 0
        })
    }
  } catch (error) {
    console.error('결제 내역 로딩 실패:', error)
  } finally {
    loading.value = false
  }
}

// AI 분석 결제 포맷
const formatAnalysisPayment = (payment) => {
  // 결제 상태 한글 변환
  const getStatusLabel = (status) => {
    const labels = {
      'paid': '결제완료',
      'completed': '결제완료',
      'DONE': '결제완료',
      'canceled': '환불완료',
      'cancelled': '환불완료',
      'CANCELED': '환불완료',
      'pending': '결제대기',
      'failed': '결제실패'
    }
    return labels[status] || status
  }

  // 이용권 사용 여부 확인
  const credit = payment.usageCredits?.[0]

  return {
    id: payment.id,
    paymentKey: payment.paymentKey,
    orderId: payment.order?.id,
    status: getStatusLabel(payment.status),
    orderDate: formatDateTime(payment.createdAt) + ' 주문',
    title: credit?.productName || payment.order?.orderItems?.[0]?.name || '이용권',
    amount: formatCurrency(payment.amount),
    price: payment.amount,
    paymentMethod: `${payment.paymentMethod || '카드'} (${payment.cardInfo || '****'})`,
    paymentDate: formatDateTime(payment.paidAt || payment.createdAt),
    usagePeriod: payment.membership ? `${formatDate(payment.membership.startDate)} ~ ${formatDate(payment.membership.endDate)}` : '-',
    refundable: payment.refundable || false, // 백엔드에서 계산한 값 사용
    refundStatus: payment.refundStatus || ''
  }
}

// 컨설팅 결제 포맷
const formatConsultingPayment = (payment) => {
  // 결제 상태 한글 변환
  const getStatusLabel = (status) => {
    const labels = {
      'paid': '결제완료',
      'completed': '결제완료',
      'DONE': '결제완료',
      'canceled': '환불완료',
      'cancelled': '환불완료',
      'CANCELED': '환불완료',
      'pending': '결제대기',
      'failed': '결제실패'
    }
    return labels[status] || status
  }

  return {
    id: payment.id,
    paymentKey: payment.paymentKey,
    orderId: payment.order?.id,
    status: getStatusLabel(payment.status),
    orderDate: formatDateTime(payment.createdAt),
    title: payment.class?.title || payment.usageCredits?.[0]?.productName || '컨설팅 클래스',
    price: payment.amount,
    paymentMethod: `${payment.paymentMethod || '카드'} (${payment.cardInfo || '****'})`,
    paymentDate: formatDateTime(payment.paidAt || payment.createdAt),
    usagePeriod: '-',
    thumbnail: payment.class?.thumbnailUrl || '/src/assets/placeholder.svg',
    refundStatus: payment.refundStatus || '',
    refundable: payment.refundable || false // 백엔드에서 계산한 값 사용
  }
}

// 날짜 포맷
const formatDate = (dateStr) => {
  if (!dateStr) return '-'
  const date = new Date(dateStr)
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
}

const formatDateTime = (dateStr) => {
  if (!dateStr) return '-'
  const date = new Date(dateStr)
  return `${date.getFullYear()}. ${String(date.getMonth() + 1).padStart(2, '0')}. ${String(date.getDate()).padStart(2, '0')} ${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}:${String(date.getSeconds()).padStart(2, '0')}`
}

const formatCurrency = (value) => {
  return new Intl.NumberFormat('ko-KR').format(value) + '원'
}

const handleViewReceipt = async (paymentKey) => {
  if (!paymentKey) {
    alert('영수증 정보가 없습니다.')
    return
  }

  try {
    const response = await api.get(`/payments/${paymentKey}/receipt`)
    if (response.data.success && response.data.data.receiptUrl) {
      window.open(response.data.data.receiptUrl, '_blank')
    } else if (response.data.data.cashReceiptUrl) {
      window.open(response.data.data.cashReceiptUrl, '_blank')
    } else {
      alert('영수증 URL을 찾을 수 없습니다.')
    }
  } catch (error) {
    console.error('영수증 조회 실패:', error)
    alert('영수증을 불러올 수 없습니다.')
  }
}

const handleRefundRequest = async (paymentId) => {
  const payment = consultingPayments.value.find(p => p.id === paymentId)
  if (!payment) return

  // 환불 불가능한 경우 바로 안내 모달 표시
  if (!payment.refundable) {
    showConsultingRefundRejectedModal.value = true
    return
  }

  try {
    // 환불 금액 미리보기 API 호출 (예약 정보 포함)
    const response = await api.get(`/refunds/calculate/${payment.orderId}`)
    if (response.data.success) {
      const refundInfo = response.data.data

      selectedPayment.value = {
        ...payment,
        refundInfo,
        booking: refundInfo.booking
      }
      showRefundModal.value = true
      document.body.style.overflow = 'hidden'
    }
  } catch (error) {
    console.error('환불 정보 조회 실패:', error)
    const message = error.response?.data?.message || '환불 정보를 불러올 수 없습니다.'
    alert(message)
  }
}

const handleCloseModal = () => {
  showRefundModal.value = false
  selectedPayment.value = null
  document.body.style.overflow = 'auto'
}

const handleRefundSubmit = async (refundData) => {
  try {
    const orderId = selectedPayment.value.orderId
    console.log('환불 요청 - selectedPayment:', selectedPayment.value)
    console.log('환불 요청 - orderId:', orderId)
    console.log('환불 요청 - refundData:', refundData)

    if (!orderId) {
      alert('주문 정보를 찾을 수 없습니다.')
      return
    }

    // RefundModal은 refundReason으로 emit함
    await api.post('/refunds', {
      orderId,
      reason: refundData.refundReason,
      refundMethod: refundData.refundMethod
    })
    alert('환불 신청이 완료되었습니다.')
    handleCloseModal()
    fetchPayments() // 새로고침
  } catch (error) {
    console.error('환불 신청 실패:', error)
    const errorMessage = error.response?.data?.message || '환불 신청에 실패했습니다.'
    alert(errorMessage)
  }
}

// AI 리포트 환불 요청 클릭 → 사용 여부에 따라 다른 모달 표시
const handleAnalysisRefundRequest = (payment) => {
  if (!payment?.orderId) {
    alert('주문 정보가 없습니다.')
    return
  }
  analysisRefundTarget.value = payment

  // 사용 여부에 따라 다른 모달 표시
  if (payment.refundable) {
    // 미사용 → 바로 환불 수단 선택 모달
    showAnalysisRefundModal.value = true
  } else {
    // 사용함 → 환불 불가 모달
    showRefundRejectedModal.value = true
  }
}

// 환불 처리 안내 모달 닫기
const closeRefundConfirmModal = () => {
  showRefundConfirmModal.value = false
  analysisRefundTarget.value = null
}

// 환불 처리 안내 모달에서 확인 → 환불 수단 선택 모달 열기
const confirmRefundProcess = () => {
  showRefundConfirmModal.value = false
  showAnalysisRefundModal.value = true
}

// AI 리포트 환불 수단 선택 모달 닫기
const closeAnalysisRefundModal = () => {
  showAnalysisRefundModal.value = false
  analysisRefundTarget.value = null
}

// AI 리포트 환불 요청 제출
const submitAnalysisRefund = async ({ refundReason, refundMethod }) => {
  if (!analysisRefundTarget.value?.orderId) return

  analysisRefundLoading.value = true
  try {
    await api.post('/refunds', {
      orderId: analysisRefundTarget.value.orderId,
      reason: refundReason,
      refundMethod
    })
    closeAnalysisRefundModal()
    showRefundSuccessModal.value = true
    fetchPayments()
  } catch (err) {
    console.error('환불 요청 실패:', err)
    alert(err.response?.data?.error?.message || err.response?.data?.message || '환불 요청에 실패했습니다.')
  } finally {
    analysisRefundLoading.value = false
  }
}

// 환불 거절 안내 모달 열기
const handleRefundRejected = () => {
  showRefundRejectedModal.value = true
}

// 환불 성공 모달 닫기
const closeRefundSuccessModal = () => {
  showRefundSuccessModal.value = false
}

// 환불 거절 안내 모달 닫기
const closeRefundRejectedModal = () => {
  showRefundRejectedModal.value = false
}

// 컨설팅 환불 불가 안내 모달 닫기
const closeConsultingRefundRejectedModal = () => {
  showConsultingRefundRejectedModal.value = false
}

onMounted(() => {
  fetchPayments()
})
</script>

<style scoped>
.payment-history-content {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

/* Page Header */
.page-header {
  padding: 20px 0;
  border-bottom: 1px solid #E8E8E8;
}

.page-header__title {
  font-size: 36px;
  font-weight: 700;
  line-height: 1.3;
  letter-spacing: -1.44px;
  color: #0F0F0F;
  margin: 0;
}

/* Tab Navigation */
.tab-navigation {
  display: flex;
  justify-content: center;
  gap: 48px;
  border-bottom: 1px solid #E8E8E8;
}

.tab-navigation__item {
  padding: 0 0 20px 0;
  font-size: 20px;
  font-weight: 600;
  line-height: 1;
  letter-spacing: -0.8px;
  color: #8A8A8A;
  background: none;
  border: none;
  border-bottom: 2px solid transparent;
  cursor: pointer;
  width: 240px;
  text-align: center;
  transition: all 0.3s ease;
}

.tab-navigation__item--active {
  color: #1144FF;
  border-bottom-color: #345EF8;
}

/* Payment List */
.payment-list {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

/* Empty State */
.empty-state {
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 80px 20px;
  background-color: #F7F8FB;
  border-radius: 12px;
}

.empty-state__text {
  font-size: 18px;
  font-weight: 500;
  color: #8A8A8A;
  margin: 0;
}

/* Refund Confirm Modal */
.refund-confirm-text {
  font-size: 16px;
  font-weight: 500;
  line-height: 1.6;
  letter-spacing: -0.64px;
  color: #0F0F0F;
  text-align: center;
  margin: 0;
}

/* Refund Rejected Modal */
.refund-rejected-text {
  font-size: 16px;
  font-weight: 500;
  line-height: 1.6;
  letter-spacing: -0.64px;
  color: #0F0F0F;
  text-align: center;
  margin: 0;
}

/* Mobile Responsive */
@media (max-width: 768px) {
  .page-header__title {
    font-size: 20px;
    font-style: normal;
    font-weight: 700;
    line-height: 130%;
    letter-spacing: -0.8px;
  }

  .tab-navigation {
    gap: 0;
  }
}
</style>
