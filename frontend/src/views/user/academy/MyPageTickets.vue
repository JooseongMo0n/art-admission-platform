<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import Button from '@/components/common/Button.vue'
import Modal from '@/components/common/Modal.vue'
import api from '@/utils/api'

const router = useRouter()
const loading = ref(false)

// 통계 데이터
const totalTickets = ref(0)
const issuedTickets = ref(0)
const usedTickets = ref(0)
const unusedTickets = ref(0)  // 발행 가능 횟수

// 카테고리별 통계
const usedEarly = ref(0)
const usedRegular = ref(0)
const unusedEarly = ref(0)
const unusedRegular = ref(0)

// 이용권 데이터
const tickets = ref([])

// 발행 모달
const showIssueModal = ref(false)
const issueTargetTicket = ref(null)
const issueCount = ref(1)
const issueLoading = ref(false)

// 발행 완료 모달
const showSuccessModal = ref(false)
const issuedCoupons = ref([])

// 데이터 조회
const fetchTickets = async () => {
  loading.value = true
  try {
    const response = await api.get('/tickets/academy')
    if (response.data?.data) {
      const data = response.data.data
      totalTickets.value = data.total || 0
      issuedTickets.value = data.issued || 0
      usedTickets.value = data.used || 0
      unusedTickets.value = data.unused || 0  // 발행 가능 횟수
      usedEarly.value = data.usedEarly || 0
      usedRegular.value = data.usedRegular || 0
      unusedEarly.value = data.unusedEarly || 0
      unusedRegular.value = data.unusedRegular || 0
      tickets.value = data.tickets || []
    }
  } catch (err) {
    console.error('이용권 조회 실패:', err)
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  fetchTickets()
})

const handlePurchase = () => {
  router.push('/payment/membership')
}

// 발행 모달 열기
const openIssueModal = (ticket) => {
  issueTargetTicket.value = ticket
  issueCount.value = 1
  showIssueModal.value = true
}

// 발행 모달 닫기
const closeIssueModal = () => {
  showIssueModal.value = false
  issueTargetTicket.value = null
  issueCount.value = 1
}

// 쿠폰 발행
const handleIssue = async () => {
  if (!issueTargetTicket.value) return

  issueLoading.value = true
  try {
    const response = await api.post(`/tickets/${issueTargetTicket.value.id}/issue`, {
      count: issueCount.value,
      creditType: issueTargetTicket.value.creditType
    })

    if (response.data?.data?.coupons) {
      const coupons = response.data.data.coupons
      issuedCoupons.value = coupons
      // 클립보드에 복사
      const codes = coupons.map(c => c.code).join('\n')
      navigator.clipboard.writeText(codes)
    }
    closeIssueModal()
    showSuccessModal.value = true
    fetchTickets()
  } catch (err) {
    console.error('쿠폰 발행 실패:', err)
    alert(err.response?.data?.error?.message || err.response?.data?.message || '쿠폰 발행에 실패했습니다.')
  } finally {
    issueLoading.value = false
  }
}

// 성공 모달 닫기
const closeSuccessModal = () => {
  showSuccessModal.value = false
  issuedCoupons.value = []
}

const handleCopy = (code) => {
  navigator.clipboard.writeText(code).then(() => {
    alert(`코드가 복사되었습니다: ${code}`)
  })
}

const formatDate = (dateStr) => {
  if (!dateStr) return ''
  const date = new Date(dateStr)
  return `${date.getFullYear()}.${String(date.getMonth() + 1).padStart(2, '0')}.${String(date.getDate()).padStart(2, '0')}`
}

const getStatusText = (status) => {
  switch (status) {
    case 'issued': return '발행 완료'
    case 'used': return '사용 완료'
    default: return status
  }
}

</script>

<template>
  <div class="tickets-content">
    <!-- Page Header -->
    <div class="page-header">
      <h2 class="page-header__title">이용권 현황</h2>
    </div>

    <!-- Statistics Cards -->
    <div class="statistics-cards">
      <!-- 총 이용권 수 -->
      <div class="stat-card">
        <div class="stat-card__content">
          <p class="stat-card__label">총 구매 횟수</p>
          <p class="stat-card__value">{{ totalTickets }}</p>
          <p class="stat-card__detail">발행 가능: {{ unusedTickets }}회</p>
          <div class="stat-card__actions">
            <Button
              :padding="'10px 18px'"
              :fontSize="16"
              :fontWeight="600"
              :textColor="'#FFFFFF'"
              :backgroundColor="'#1144FF'"
              :borderRadius="'6px'"
              @click="handlePurchase"
            >
              이용권 구매
            </Button>
          </div>
        </div>
      </div>

      <!-- 발행된 쿠폰 -->
      <div class="stat-card">
        <div class="stat-card__content">
          <p class="stat-card__label">발행된 쿠폰</p>
          <p class="stat-card__value">{{ issuedTickets }}</p>
          <div class="stat-card__badges">
            <span class="badge badge--blue">미사용 {{ issuedTickets - usedTickets }}개</span>
          </div>
        </div>
      </div>

      <!-- 사용된 쿠폰 -->
      <div class="stat-card">
        <div class="stat-card__content">
          <p class="stat-card__label">사용된 쿠폰</p>
          <p class="stat-card__value">{{ usedTickets }}</p>
          <div class="stat-card__badges">
            <span class="badge">수시 {{ usedEarly }}개</span>
            <span class="badge">정시 {{ usedRegular }}개</span>
          </div>
        </div>
      </div>
    </div>

    <!-- Tickets List -->
    <div class="tickets-list">
      <div class="tickets-list-card">
        <div class="tickets-list-header">
          <p class="tickets-list-title">보유한 이용권</p>
        </div>

        <!-- Empty State -->
        <div v-if="tickets.length === 0 && !loading" class="empty-state">
          <p class="empty-state__message">보유한 이용권이 없습니다.</p>
        </div>

        <!-- Ticket Items -->
        <div
          v-for="ticket in tickets"
          :key="ticket.id"
          class="ticket-section"
        >
          <div class="ticket-section__header">
            <div class="ticket-section__title-wrapper">
              <p class="ticket-section__title">{{ ticket.type }}</p>
              <p class="ticket-section__detail">총 {{ ticket.total }}회 / 발행 가능 {{ ticket.remaining }}회</p>
            </div>
            <Button
              v-if="ticket.remaining > 0"
              :padding="'10px 18px'"
              :fontSize="16"
              :fontWeight="600"
              :textColor="'#FFFFFF'"
              :backgroundColor="'#1144FF'"
              :borderRadius="'6px'"
              @click="openIssueModal(ticket)"
            >
              쿠폰 발행
            </Button>
            <span v-else class="ticket-section__exhausted">발행 완료</span>
          </div>

          <!-- 발행된 쿠폰이 없을 때 -->
          <div v-if="ticket.items.length === 0" class="ticket-empty">
            <p class="ticket-empty__message">[쿠폰 발행] 버튼을 클릭하여 쿠폰을 발행해주세요.</p>
          </div>

          <!-- Ticket Codes (발행된 쿠폰만 표시) -->
          <div
            v-for="item in ticket.items"
            :key="item.id"
            class="ticket-item"
          >
            <div class="ticket-item__header">
              <p class="ticket-item__title">쿠폰 #{{ item.id }}</p>
              <p
                class="ticket-item__status"
                :class="{
                  'ticket-item__status--issued': item.status === 'issued',
                  'ticket-item__status--used': item.status === 'used'
                }"
              >
                {{ getStatusText(item.status) }}
              </p>
            </div>
            <div class="ticket-item__code-wrapper">
              <div class="ticket-item__code-input">
                <p class="ticket-item__code">{{ item.code }}</p>
              </div>
              <Button
                :padding="'17px 18px'"
                :fontSize="16"
                :fontWeight="600"
                :textColor="'#1144FF'"
                :backgroundColor="'#FFFFFF'"
                :borderStyle="'solid'"
                :borderWidth="'1px'"
                :borderColor="'#1144FF'"
                :borderRadius="'6px'"
                @click="handleCopy(item.code)"
              >
                복사하기
              </Button>
            </div>
            <!-- 사용자 정보 -->
            <div v-if="item.usedBy" class="ticket-item__used-info">
              <span class="ticket-item__used-label">사용:</span>
              <span class="ticket-item__used-value">{{ item.usedBy.studentName }} ({{ formatDate(item.usedBy.usedAt) }})</span>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 쿠폰 발행 모달 -->
    <Modal
      :show="showIssueModal"
      title="쿠폰 발행"
      :confirmText="issueLoading ? '발행 중...' : `${issueCount}개 발행`"
      :confirmDisabled="issueLoading || issueCount < 1 || issueCount > (issueTargetTicket?.remaining || 0)"
      :confirmLoading="issueLoading"
      @close="closeIssueModal"
      @cancel="closeIssueModal"
      @confirm="handleIssue"
    >
      <p class="issue-modal__description">
        {{ issueTargetTicket?.type }}<br>
        발행 가능: {{ issueTargetTicket?.remaining }}회
      </p>
      <div class="issue-modal__input-group">
        <label class="issue-modal__label">발행 개수</label>
        <input
          type="number"
          v-model.number="issueCount"
          class="issue-modal__input"
          min="1"
          :max="issueTargetTicket?.remaining || 1"
        />
      </div>
    </Modal>

    <!-- 발행 완료 모달 -->
    <Modal
      :show="showSuccessModal"
      title="이용권 발행이 완료되었습니다."
      description="발행된 코드를 통해 AI 분석을 시작해주세요."
      variant="success"
      :showHeader="false"
      @close="closeSuccessModal"
      @cancel="closeSuccessModal"
      @confirm="closeSuccessModal"
    />

  </div>
</template>

<style scoped>
.tickets-content {
  display: flex;
  flex-direction: column;
  gap: 20px;
  width: 100%;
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

/* Statistics Cards */
.statistics-cards {
  display: flex;
  gap: 20px;
}

.stat-card {
  flex: 1;
  min-width: 0;
  border: 1px solid #E8E8E8;
  border-radius: 12px;
  padding: 20px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.stat-card__content {
  display: flex;
  flex-direction: column;
  gap: 12px;
  align-items: center;
}

.stat-card__label {
  font-size: 20px;
  font-weight: 600;
  line-height: 1.3;
  letter-spacing: -0.8px;
  color: #8A8A8A;
  margin: 0;
}

.stat-card__value {
  font-size: 40px;
  font-weight: 700;
  line-height: 1.3;
  letter-spacing: -1.6px;
  color: #345EF8;
  margin: 0;
}

.stat-card__detail {
  font-size: 14px;
  font-weight: 600;
  line-height: 1.3;
  letter-spacing: -0.56px;
  color: #E85555;
  margin: 0;
}

.stat-card__actions {
  display: flex;
  gap: 4px;
}

.stat-card__badges {
  display: flex;
  gap: 4px;
}

.badge {
  background-color: rgba(232, 85, 85, 0.13);
  padding: 4px 10px;
  border-radius: 4px;
  font-size: 14px;
  font-weight: 600;
  line-height: 1.3;
  letter-spacing: -0.56px;
  color: #E85555;
}

.badge--blue {
  background-color: rgba(17, 68, 255, 0.1);
  color: #1144FF;
}

/* Tickets List */
.tickets-list {
  background-color: #FFFFFF;
}

.tickets-list-card {
  border: 1px solid #E8E8E8;
  border-radius: 20px;
  padding: 30px;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.tickets-list-header {
  padding: 10px 0;
}

.tickets-list-title {
  font-size: 24px;
  font-weight: 600;
  line-height: 1.3;
  letter-spacing: -0.96px;
  color: #0F0F0F;
  margin: 0;
}

/* Ticket Section */
.ticket-section {
  border: 1px solid #E8E8E8;
  border-radius: 12px;
  padding: 24px;
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.ticket-section__header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.ticket-section__title-wrapper {
  display: flex;
  gap: 8px;
  align-items: center;
  flex-wrap: wrap;
}

.ticket-section__title {
  font-size: 20px;
  font-weight: 600;
  line-height: 1.3;
  letter-spacing: -0.8px;
  color: #0F0F0F;
  margin: 0;
  white-space: nowrap;
}

.ticket-section__detail {
  font-size: 14px;
  font-weight: 600;
  line-height: 1.3;
  letter-spacing: -0.56px;
  color: #E85555;
  margin: 0;
  white-space: nowrap;
}

.ticket-section__exhausted {
  font-size: 14px;
  font-weight: 600;
  color: #8A8A8A;
}

/* Ticket Empty */
.ticket-empty {
  background-color: #F7F8FB;
  border: 1px dashed #E8E8E8;
  border-radius: 12px;
  padding: 40px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.ticket-empty__message {
  font-size: 16px;
  font-weight: 500;
  color: #8A8A8A;
  margin: 0;
}

/* Ticket Item */
.ticket-item {
  background-color: #F7F8FB;
  border: 1px solid #E8E8E8;
  border-radius: 12px;
  padding: 20px;
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.ticket-item__header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.ticket-item__title {
  font-size: 18px;
  font-weight: 600;
  line-height: 1;
  letter-spacing: -0.72px;
  color: #3A3A3A;
  margin: 0;
}

.ticket-item__status {
  font-size: 16px;
  font-weight: 600;
  line-height: 1;
  margin: 0;
}

.ticket-item__status--issued {
  color: #1144FF;
}

.ticket-item__status--used {
  color: #00AA55;
}

.ticket-item__code-wrapper {
  display: flex;
  gap: 20px;
  align-items: center;
}

.ticket-item__code-input {
  flex: 1;
  background-color: #FFFFFF;
  border: 1px solid #E0E0E0;
  border-radius: 6px;
  padding: 16px 20px;
  height: 52px;
  display: flex;
  align-items: center;
}

.ticket-item__code {
  font-size: 18px;
  font-weight: 600;
  line-height: 1;
  letter-spacing: 1px;
  color: #0F0F0F;
  margin: 0;
  font-family: 'SF Mono', 'Monaco', monospace;
}

.ticket-item__used-info {
  display: flex;
  gap: 8px;
  align-items: center;
  padding-top: 8px;
  border-top: 1px solid #E8E8E8;
}

.ticket-item__used-label {
  font-size: 14px;
  font-weight: 500;
  color: #8A8A8A;
}

.ticket-item__used-value {
  font-size: 14px;
  font-weight: 600;
  color: #0F0F0F;
}

/* Empty State */
.empty-state {
  background-color: #F7F8FB;
  border: 1px solid #E8E8E8;
  border-radius: 12px;
  padding: 40px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.empty-state__message {
  font-size: 16px;
  font-weight: 500;
  line-height: 1.5;
  letter-spacing: -0.64px;
  color: #8A8A8A;
  margin: 0;
}

/* Issue Modal Content */
.issue-modal__description {
  font-size: 16px;
  font-weight: 500;
  color: #3A3A3A;
  margin: 0;
  line-height: 1.5;
}

.issue-modal__input-group {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.issue-modal__label {
  font-size: 14px;
  font-weight: 600;
  color: #0F0F0F;
}

.issue-modal__input {
  width: 100%;
  height: 54px;
  padding: 0 16px;
  border: 1px solid #E8E8E8;
  border-radius: 8px;
  font-size: 18px;
  font-weight: 600;
  color: #0F0F0F;
  outline: none;
  text-align: center;
}

.issue-modal__input:focus {
  border-color: #1144FF;
}

/* Mobile Responsive */
@media (max-width: 768px) {
  .tickets-content {
    gap: 16px;
  }

  /* Page Header */
  .page-header {
    padding: 20px 0;
    border-bottom: none;
  }

  .page-header__title {
    font-size: 20px;
    letter-spacing: -0.8px;
  }

  /* Statistics Cards */
  .statistics-cards {
    gap: 4px;
  }

  .stat-card {
    padding: 10px;
    border-radius: 12px;
  }

  .stat-card__content {
    gap: 4px;
  }

  .stat-card__label {
    font-size: 13px;
    letter-spacing: -0.52px;
  }

  .stat-card__value {
    font-size: 24px;
    letter-spacing: -0.96px;
  }

  .stat-card__detail {
    font-size: 12px;
    letter-spacing: -0.48px;
  }

  .stat-card__actions {
    gap: 4px;
    flex-direction: column;
    width: 100%;
  }

  .stat-card__actions button {
    font-size: 13px !important;
    padding: 6px 8px !important;
  }

  .stat-card__badges {
    gap: 4px;
    flex-direction: column;
    width: 100%;
  }

  .badge {
    font-size: 13px;
    letter-spacing: -0.52px;
    padding: 4px 6px;
  }

  /* Tickets List */
  .tickets-list-card {
    padding: 0;
    border: none;
  }

  .tickets-list-header {
    padding: 10px 0;
  }

  .tickets-list-title {
    font-size: 20px;
    letter-spacing: -0.8px;
  }

  /* Ticket Section */
  .ticket-section {
    padding: 24px;
    gap: 20px;
    border-radius: 12px;
  }

  .ticket-section__header {
    align-items: flex-start;
    gap: 12px;
  }

  .ticket-section__title-wrapper {
    width: 100%;
    align-self: center;
    gap: 4px;
  }

  .ticket-section__title {
    font-size: 16px;
    letter-spacing: -0.64px;
  }

  .ticket-section__detail {
    font-size: 14px;
    letter-spacing: -0.56px;
  }

  .ticket-section__header button {
    width: auto;
    font-size: 16px !important;
    padding: 10px 18px !important;
  }

  /* Ticket Item */
  .ticket-item {
    padding: 20px;
    gap: 20px;
  }

  .ticket-item__header {
    flex-direction: row;
    justify-content: space-between;
  }

  .ticket-item__title {
    font-size: 16px;
    letter-spacing: -0.64px;
  }

  .ticket-item__status {
    font-size: 16px;
    letter-spacing: -0.64px;
  }

  .ticket-item__code-wrapper {
    gap: 4px;
    flex-direction: row;
  }

  .ticket-item__code-input {
    padding: 16px 20px;
    height: 52px;
  }

  .ticket-item__code {
    font-size: 18px;
    letter-spacing: -0.72px;
  }

  .ticket-item__code-wrapper button {
    font-size: 16px !important;
    padding: 17px 18px !important;
  }
}
</style>
