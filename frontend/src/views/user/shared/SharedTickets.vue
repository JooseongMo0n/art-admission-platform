<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import Button from '@/components/common/Button.vue'
import api from '@/utils/api'
import { useUserRole } from '@/composables/useUserRole'

const router = useRouter()
const { routes } = useUserRole()

const loading = ref(false)
const showCouponModal = ref(false)
const couponCode = ref('')
const couponLoading = ref(false)

const stats = ref({
  total: 0,
  studentRecord: 0, // 생기부
  practical: 0, // 실기
  completed: 0
})

// 무제한 이용권
const unlimitedTickets = ref({
  name: '무제한 이용권',
  remaining: 0,
  tickets: []
})

// 1건 분석 이용권 (카테고리별)
const singleTickets = ref([])

const expandedSections = ref({})

// 이용권 현황 가져오기
const fetchTickets = async () => {
  loading.value = true
  try {
    const response = await api.get('/tickets/my')
    const data = response.data.data

    stats.value = data.stats || {
      total: 0,
      studentRecord: 0,
      practical: 0,
      completed: 0
    }

    // 무제한 이용권
    unlimitedTickets.value = data.unlimitedTickets || {
      name: '무제한 이용권',
      remaining: 0,
      tickets: []
    }

    // 1건 분석 이용권 (카테고리별)
    singleTickets.value = data.singleTickets || []

    // 기본 펼침 설정
    expandedSections.value['unlimited'] = true
    expandedSections.value['single'] = true
  } catch (error) {
    console.error('이용권 현황 로딩 실패:', error)
  } finally {
    loading.value = false
  }
}

const toggleSection = (sectionName) => {
  expandedSections.value[sectionName] = !expandedSections.value[sectionName]
}

const handlePurchaseTicket = () => {
  router.push('/payment/membership')
}

const handlePaymentHistory = () => {
  router.push(routes.value.payment)
}

const handleAnalysisResult = () => {
  router.push('/my-admission/ai-report-history')
}

const handleUseTicket = (ticket) => {
  // 생기부 등록 페이지로 이동 (ticketId 전달)
  router.push({ path: '/ai/student-record-register', query: { ticketId: ticket.id } })
}

// 카테고리 이름 포맷팅
const formatCategoryName = (name) => {
  if (name === '실기') {
    return '실기전형(합격예측 분석) 이용권'
  } else if (name === '생기부') {
    return '학종·교과전형(생기부 분석) 이용권'
  }
  return name
}

// 이용기간/횟수 포맷팅 (MembershipOptions.vue와 동일)
const formatTicketPeriod = (ticket) => {
  let period = '무제한'

  if (ticket.expiresAt) {
    const expiresAt = new Date(ticket.expiresAt)
    const year = expiresAt.getFullYear()
    const month = expiresAt.getMonth() + 1
    const day = expiresAt.getDate()
    period = `~${year}.${month}.${day}`
  } else if (ticket.validMonths) {
    period = `${ticket.validMonths}개월`
  }

  const count = ticket.totalCount >= 999 ? '무제한' : `${ticket.totalCount}건`
  return `${period} / ${count}`
}

// 이용권 등록 (쿠폰 코드 입력)
const handleRegisterTicket = () => {
  showCouponModal.value = true
}

const handleCloseCouponModal = () => {
  showCouponModal.value = false
  couponCode.value = ''
}

const handleSubmitCoupon = async () => {
  if (!couponCode.value.trim()) {
    alert('쿠폰 코드를 입력해주세요.')
    return
  }

  couponLoading.value = true
  try {
    const response = await api.post('/coupons/redeem', {
      code: couponCode.value.trim()
    })

    if (response.data.success) {
      alert('이용권이 등록되었습니다!')
      handleCloseCouponModal()
      fetchTickets() // 목록 새로고침
    }
  } catch (error) {
    console.error('쿠폰 등록 실패:', error)
    alert(error.response?.data?.message || '쿠폰 등록에 실패했습니다.')
  } finally {
    couponLoading.value = false
  }
}

// 날짜 포맷
const formatDate = (dateStr) => {
  if (!dateStr) return ''
  const date = new Date(dateStr)
  return `${date.getFullYear()}.${String(date.getMonth() + 1).padStart(2, '0')}.${String(date.getDate()).padStart(2, '0')}`
}

onMounted(() => {
  fetchTickets()
})
</script>

<template>
  <div class="my-tickets-content">
    <!-- Page Header -->
    <div class="page-header">
      <h2 class="page-header__title">이용권 현황</h2>
    </div>

    <!-- Ticket Statistics -->
    <div class="ticket-stats">
      <div class="ticket-stat-card">
        <div class="ticket-stat-card__content">
          <div class="ticket-stat-card__content-header">
            <p class="ticket-stat-card__label">총 이용권 수</p>
            <p class="ticket-stat-card__value">{{ stats.total }}</p>
          </div>
          <div class="ticket-stat-card__buttons">
            <Button padding="10px 18px" :fontSize="16" :fontWeight="600" :textColor="'#FFFFFF'"
              :backgroundColor="'#1144FF'" :borderRadius="'6px'" class="action-button" @click="handlePurchaseTicket">
              이용권 구매
            </Button>
            <Button
              padding="10px 18px"
              :fontSize="16"
              :fontWeight="600"
              :textColor="'#1144FF'"
              :backgroundColor="'#FFFFFF'"
              :borderStyle="'solid'"
              :borderWidth="'1px'"
              :borderColor="'#1144FF'"
              :borderRadius="'6px'"
              class="action-button"
              @click="handleRegisterTicket"
            >
              이용권 등록
            </Button>
            <Button
              padding="10px 18px"
              :fontSize="16"
              :fontWeight="600"
              :textColor="'#1144FF'"
              :backgroundColor="'#FFFFFF'"
              :borderStyle="'solid'"
              :borderWidth="'1px'"
              :borderColor="'#1144FF'"
              :borderRadius="'6px'"
              class="action-button"
              @click="handlePaymentHistory"
            >
              결제내역
            </Button>
          </div>
        </div>
      </div>

      <div class="ticket-stat-card">
        <div class="ticket-stat-card__content">
          <div class="ticket-stat-card__content-header">
            <p class="ticket-stat-card__label">학종ㆍ교과전형<br>(생기부 분석) <br class="mobile-break">이용권</p>
            <p class="ticket-stat-card__value">{{ stats.studentRecord }}</p>
          </div>
          <div class="ticket-stat-card__buttons">
            <Button padding="10px 18px" :fontSize="16" :fontWeight="600" :textColor="'#FFFFFF'"
              :backgroundColor="'#1144FF'" :borderRadius="'6px'" class="action-button" @click="handlePurchaseTicket">
              이용권 구매
            </Button>
            <Button padding="9px 18px" :fontSize="16" :fontWeight="600" :textColor="'#1144FF'"
              :backgroundColor="'#FFFFFF'" :borderStyle="'solid'" :borderWidth="'1px'" :borderColor="'#1144FF'"
              :borderRadius="'6px'" class="action-button" @click="handleAnalysisResult">
              분석 결과보기
            </Button>
          </div>
        </div>
      </div>

      <div class="ticket-stat-card">
        <div class="ticket-stat-card__content">
          <div class="ticket-stat-card__content-header">
            <p class="ticket-stat-card__label">실기전형<br>(합격예측 분석) <br class="mobile-break">이용권</p>
            <p class="ticket-stat-card__value">{{ stats.practical }}</p>
          </div>
          <div class="ticket-stat-card__buttons">
            <Button padding="10px 18px" :fontSize="16" :fontWeight="600" :textColor="'#FFFFFF'"
              :backgroundColor="'#1144FF'" :borderRadius="'6px'" class="action-button" @click="handlePurchaseTicket">
              이용권 구매
            </Button>
            <Button padding="9px 18px" :fontSize="16" :fontWeight="600" :textColor="'#1144FF'"
              :backgroundColor="'#FFFFFF'" :borderStyle="'solid'" :borderWidth="'1px'" :borderColor="'#1144FF'"
              :borderRadius="'6px'" class="action-button" @click="handleAnalysisResult">
              분석 결과보기
            </Button>
          </div>
        </div>
      </div>

      <div class="ticket-stat-card">
        <div class="ticket-stat-card__content">
          <div class="ticket-stat-card__content-header">
            <p class="ticket-stat-card__label">분석 완료</p>
            <p class="ticket-stat-card__value">{{ stats.completed }}</p>
          </div>
          <div class="ticket-stat-card__buttons">
            <Button padding="10px 18px" :fontSize="16" :fontWeight="600" :textColor="'#FFFFFF'"
              :backgroundColor="'#1144FF'" :borderRadius="'6px'" class="action-button" @click="handleAnalysisResult">
              분석 결과보기
            </Button>
          </div>
        </div>
      </div>
    </div>

    <!-- Purchase List Section Title -->
    <div class="section-title">
      <h3 class="section-title__text">구매 목록</h3>
    </div>

    <!-- Empty State -->
    <div v-if="unlimitedTickets.tickets.length === 0 && singleTickets.length === 0 && !loading" class="empty-state">
      <p>구매한 이용권이 없습니다.</p>
      <Button
        padding="10px 18px"
        :fontSize="16"
        :fontWeight="600"
        :textColor="'#FFFFFF'"
        :backgroundColor="'#1144FF'"
        :borderRadius="'6px'"
        @click="handlePurchaseTicket"
      >
        이용권 구매하기
      </Button>
    </div>

    <!-- 무제한 이용권 섹션 -->
    <div v-if="unlimitedTickets.tickets.length > 0" class="purchase-list-section">
      <div class="section-header" @click="toggleSection('unlimited')">
        <h4 class="section-header__title">무제한 리포트 분석</h4>
        <svg
          class="section-header__icon"
          :class="{ 'section-header__icon--rotated': expandedSections['unlimited'] }"
          width="24"
          height="24"
          viewBox="0 0 24 24"
          fill="none"
        >
          <path d="M15 12.5L10 7.5L5 12.5" stroke="#0F0F0F" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
        </svg>
      </div>

      <div v-if="expandedSections['unlimited']" class="section-content">
        <div class="ticket-category">
          <div class="ticket-category__header">
            <div class="ticket-category__info">
              <span class="ticket-category__remaining">(사용 가능한 분석 : {{ unlimitedTickets.remaining }}개)</span>
            </div>
            <Button padding="10px 18px" :fontSize="16" :fontWeight="600" :textColor="'#FFFFFF'"
              :backgroundColor="'#1144FF'" :borderRadius="'6px'" class="purchase-button" @click="handlePurchaseTicket">
              구매하기
            </Button>
          </div>
        </div>

        <!-- Ticket Cards -->
        <div class="ticket-cards">
          <div v-for="ticket in unlimitedTickets.tickets" :key="ticket.id" class="ticket-card">
            <div class="ticket-card__status">
              <span class="ticket-card__status-badge">{{ ticket.status }}</span>
              <span class="ticket-card__status-text">{{ ticket.usedCount }}회 사용 / 총 {{ ticket.totalCount >= 999 ? '무제한' : ticket.totalCount + '회' }}</span>
            </div>
            <div class="ticket-card__header">
              <h5 class="ticket-card__title">{{ ticket.productName }}</h5>
              <Button
                v-if="ticket.remainingCount > 0"
                class="ticket-card__button"
                :padding="'10px 18px'"
                :fontSize="18"
                :fontWeight="600"
                :textColor="'#1144FF'"
                :backgroundColor="'#FFFFFF'"
                :borderStyle="'solid'"
                :borderWidth="'1px'"
                :borderColor="'#1144FF'"
                :borderRadius="'6px'"
                @click="handleUseTicket(ticket)"
              >
                사용하기
              </Button>
            </div>
            <div class="ticket-card__details">
              <div class="ticket-card__detail-row">
                <span class="ticket-card__detail-label">이용기간/횟수</span>
                <span class="ticket-card__detail-value">
                  {{ formatTicketPeriod(ticket) }}
                </span>
              </div>
              <div v-if="ticket.usageHistory && ticket.usageHistory.length > 0" class="ticket-card__detail-history">
                <p class="ticket-card__detail-label">사용이력</p>
                <p v-for="history in ticket.usageHistory" :key="history.id" class="ticket-card__history-item">
                  {{ history.universityName }} {{ history.department }} 분석 ({{ formatDate(history.usedAt) }} 사용)
                </p>
              </div>
              <div v-else class="ticket-card__detail-history">
                <p class="ticket-card__detail-label">사용이력</p>
                <p class="ticket-card__history-item">사용 이력이 없습니다.</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 1건 분석 이용권 섹션 (카테고리별) -->
    <div v-if="singleTickets.length > 0" class="purchase-list-section">
      <div class="section-header" @click="toggleSection('single')">
        <h4 class="section-header__title">1회 분석 이용권</h4>
        <svg
          class="section-header__icon"
          :class="{ 'section-header__icon--rotated': expandedSections['single'] }"
          width="24"
          height="24"
          viewBox="0 0 24 24"
          fill="none"
        >
          <path d="M15 12.5L10 7.5L5 12.5" stroke="#0F0F0F" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
        </svg>
      </div>

      <div v-if="expandedSections['single']" class="section-content">
        <!-- 카테고리별 그룹 -->
        <div v-for="category in singleTickets" :key="category.name" class="single-category-group">
          <div class="ticket-category">
            <div class="ticket-category__header">
              <div class="ticket-category__info">
                <span class="ticket-category__name">{{ formatCategoryName(category.name) }}</span>
                <span class="ticket-category__remaining">(사용 가능한 분석 : {{ category.remaining }}개)</span>
              </div>
              <Button padding="10px 18px" :fontSize="16" :fontWeight="600" :textColor="'#FFFFFF'"
                :backgroundColor="'#1144FF'" :borderRadius="'6px'" class="purchase-button" @click="handlePurchaseTicket">
                구매하기
              </Button>
            </div>
          </div>

          <!-- Ticket Cards -->
          <div class="ticket-cards">
            <div v-for="ticket in category.tickets" :key="ticket.id" class="ticket-card">
              <div class="ticket-card__status">
                <span class="ticket-card__status-badge">{{ ticket.status }}</span>
                <span class="ticket-card__status-text">{{ ticket.usedCount }}회 사용 / 총 {{ ticket.totalCount }}회</span>
              </div>
              <div class="ticket-card__header">
                <h5 class="ticket-card__title">{{ ticket.productName }}</h5>
                <Button
                  v-if="ticket.remainingCount > 0"
                  class="ticket-card__button"
                  :padding="'10px 18px'"
                  :fontSize="18"
                  :fontWeight="600"
                  :textColor="'#1144FF'"
                  :backgroundColor="'#FFFFFF'"
                  :borderStyle="'solid'"
                  :borderWidth="'1px'"
                  :borderColor="'#1144FF'"
                  :borderRadius="'6px'"
                  @click="handleUseTicket(ticket)"
                >
                  사용하기
                </Button>
              </div>
              <div class="ticket-card__details">
                <div class="ticket-card__detail-row">
                  <span class="ticket-card__detail-label">이용기간/횟수</span>
                  <span class="ticket-card__detail-value">
                    {{ formatTicketPeriod(ticket) }}
                  </span>
                </div>
                <div v-if="ticket.usageHistory && ticket.usageHistory.length > 0" class="ticket-card__detail-history">
                  <p class="ticket-card__detail-label">사용이력</p>
                  <p v-for="history in ticket.usageHistory" :key="history.id" class="ticket-card__history-item">
                    {{ history.universityName }} {{ history.department }} 분석 ({{ formatDate(history.usedAt) }} 사용)
                  </p>
                </div>
                <div v-else class="ticket-card__detail-history">
                  <p class="ticket-card__detail-label">사용이력</p>
                  <p class="ticket-card__history-item">사용 이력이 없습니다.</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 쿠폰 등록 모달 -->
    <div v-if="showCouponModal" class="coupon-modal-overlay" @click.self="handleCloseCouponModal">
      <div class="coupon-modal">
        <div class="coupon-modal__header">
          <h3 class="coupon-modal__title">이용권 등록</h3>
          <button class="coupon-modal__close" @click="handleCloseCouponModal">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
              <path d="M18 6L6 18M6 6L18 18" stroke="#0F0F0F" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
            </svg>
          </button>
        </div>
        <div class="coupon-modal__content">
          <p class="coupon-modal__description">학원에서 받은 쿠폰 코드를 입력해주세요.</p>
          <input
            type="text"
            v-model="couponCode"
            class="coupon-modal__input"
            placeholder="예: ATD-9F3X2P"
            @keyup.enter="handleSubmitCoupon"
          />
        </div>
        <div class="coupon-modal__footer">
          <Button
            :padding="'14px 24px'"
            :fontSize="16"
            :fontWeight="600"
            :textColor="'#8A8A8A'"
            :backgroundColor="'#F5F5F5'"
            :borderRadius="'8px'"
            @click="handleCloseCouponModal"
          >
            취소
          </Button>
          <Button
            :padding="'14px 24px'"
            :fontSize="16"
            :fontWeight="600"
            :textColor="'#FFFFFF'"
            :backgroundColor="'#1144FF'"
            :borderRadius="'8px'"
            :disabled="couponLoading"
            @click="handleSubmitCoupon"
          >
            {{ couponLoading ? '등록 중...' : '등록하기' }}
          </Button>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.my-tickets-content {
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

/* Ticket Statistics */
.ticket-stats {
  display: flex;
  gap: 20px;
  width: 100%;
}

.ticket-stat-card {
  flex: 1;
  border: 1px solid #E8E8E8;
  border-radius: 12px;
  padding: 20px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.ticket-stat-card__content {
  height: 100%;
  display: flex;
  flex-direction: column;
  gap: 12px;
  justify-content: space-between;
}

.ticket-stat-card__content-header {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
}

.ticket-stat-card__label {
  font-size: 20px;
  font-weight: 600;
  line-height: 1.3;
  letter-spacing: -0.8px;
  color: #8A8A8A;
  text-align: center;
  text-transform: uppercase;
  margin: 0;
  min-height: 52px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.mobile-break {
  display: none;
}

.ticket-stat-card__value {
  font-size: 40px;
  font-weight: 700;
  line-height: 1.3;
  letter-spacing: -1.6px;
  color: #345EF8;
  margin: 0;
}

.ticket-stat-card__buttons {
  display: flex;
  gap: 4px;
  align-items: center;
  justify-content: center;
  min-height: 44px;
}

/* Section Title */
.section-title {
  padding: 10px 0;
}

.section-title__text {
  font-size: 24px;
  font-weight: 600;
  line-height: 1.3;
  letter-spacing: -0.96px;
  color: #0F0F0F;
  margin: 0;
}

/* Purchase List Section */
.purchase-list-section {
  border: 1px solid #E8E8E8;
  border-radius: 12px;
  padding: 30px;
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.section-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 10px 0;
  cursor: pointer;
}

.section-header__title {
  font-size: 24px;
  font-weight: 600;
  line-height: 1.3;
  letter-spacing: -0.96px;
  color: #0F0F0F;
  margin: 0;
}

.section-header__icon {
  width: 24px;
  height: 24px;
  flex-shrink: 0;
  transition: transform 0.3s ease;
}

.section-header__icon--rotated {
  transform: rotate(180deg);
}

.section-content {
  border: 1px solid #E8E8E8;
  border-radius: 12px;
  padding: 24px;
  display: flex;
  flex-direction: column;
  gap: 20px;
}

/* Single Category Group (1건 분석 카테고리별 그룹) */
.single-category-group {
  display: flex;
  flex-direction: column;
  gap: 20px;
  padding-bottom: 24px;
  border-bottom: 1px solid #E8E8E8;
}

.single-category-group:last-child {
  padding-bottom: 0;
  border-bottom: none;
}

/* Ticket Category */
.ticket-category__header {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.ticket-category__info {
  display: flex;
  gap: 4px;
  align-items: center;
}

.ticket-category__name {
  font-size: 20px;
  font-weight: 600;
  line-height: 1.3;
  letter-spacing: -0.8px;
  color: #0F0F0F;
}

.ticket-category__remaining {
  font-size: 20px;
  font-weight: 600;
  line-height: 1.3;
  letter-spacing: -0.8px;
  color: #FF5B02;
}

/* Ticket Cards */
.ticket-cards {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.ticket-card {
  border: 2px solid #E8E8E8;
  border-radius: 12px;
  padding: 20px;
  display: flex;
  flex-direction: column;
  gap: 10px;
  background-color: #FFFFFF;
}

.ticket-card__status {
  display: flex;
  gap: 4px;
  align-items: center;
}

.ticket-card__status-badge {
  font-size: 16px;
  font-weight: 600;
  line-height: 1.4;
  letter-spacing: -0.64px;
  color: #E85555;
}

.ticket-card__status-text {
  font-size: 16px;
  font-weight: 400;
  line-height: 1.4;
  letter-spacing: -0.64px;
  color: #8A8A8A;
}

.ticket-card__header {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.ticket-card__title {
  font-size: 20px;
  font-weight: 700;
  line-height: 1.4;
  letter-spacing: -0.8px;
  color: #0F0F0F;
  margin: 0;
}


.ticket-card__details {
  background-color: #F7F7F7;
  border-radius: 7px;
  padding: 14px;
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.ticket-card__detail-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.ticket-card__detail-label {
  font-size: 14px;
  font-weight: 500;
  line-height: 1;
  letter-spacing: -0.56px;
  color: #0F0F0F;
}

.ticket-card__detail-value {
  font-size: 14px;
  font-weight: 600;
  line-height: 1;
  letter-spacing: -0.56px;
  color: #0F0F0F;
}

.ticket-card__detail-history {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.ticket-card__history-item {
  font-size: 13px;
  font-weight: 400;
  line-height: 1;
  letter-spacing: -0.52px;
  color: #8A8A8A;
  margin: 0;
}

/* Empty State */
.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 60px 0;
  gap: 20px;
}

.empty-state p {
  font-size: 16px;
  font-weight: 500;
  color: #8A8A8A;
  margin: 0;
}

/* Coupon Modal */
.coupon-modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
}

.coupon-modal {
  background: #FFFFFF;
  border-radius: 16px;
  width: 100%;
  max-width: 480px;
  padding: 24px;
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.coupon-modal__header {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.coupon-modal__title {
  font-size: 24px;
  font-weight: 700;
  color: #0F0F0F;
  margin: 0;
}

.coupon-modal__close {
  background: none;
  border: none;
  padding: 0;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
}

.coupon-modal__content {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.coupon-modal__description {
  font-size: 16px;
  font-weight: 400;
  color: #8A8A8A;
  margin: 0;
}

.coupon-modal__input {
  width: 100%;
  height: 54px;
  padding: 0 16px;
  border: 1px solid #E8E8E8;
  border-radius: 8px;
  font-size: 18px;
  font-weight: 500;
  color: #0F0F0F;
  outline: none;
  transition: border-color 0.2s ease;
}

.coupon-modal__input:focus {
  border-color: #1144FF;
}

.coupon-modal__input::placeholder {
  color: #8A8A8A;
}

.coupon-modal__footer {
  display: flex;
  gap: 12px;
  justify-content: flex-end;
}

/* Mobile Responsive */
@media (max-width: 768px) {

  .my-tickets-content {
    gap: 0;
  }
  .page-header__title {
    font-size: 20px;
    font-style: normal;
    font-weight: 700;
    line-height: 130%;
    letter-spacing: -0.8px;
  }


  .ticket-stats {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: 0 10px;
    margin-bottom: 20px;
  }

  .ticket-stat-card {
    display: contents;
  }

  .ticket-stat-card__content {
    display: contents;
  }

  .ticket-stat-card__content-header {
    display: contents;
  }

  .ticket-stat-card__buttons {
    display: contents;
  }

  .ticket-stat-card__label {
    grid-row: 1;
    font-size: 14px;
    font-style: normal;
    align-self: center;
    font-weight: 600;
    line-height: 130%;
    letter-spacing: -0.56px;
    text-transform: uppercase;
    text-align: center;
    color: #8A8A8A;
    margin: 20px 0 12px 0;

  }

  .mobile-break {
    display: inline;
  }

  .ticket-stat-card__value {
    grid-row: 2;
    font-size: 32px;
    font-weight: 700;
    line-height: 130%;
    letter-spacing: -1.28px;
    text-transform: uppercase;
    text-align: center;
    color: #345EF8;
    margin: 0 0 12px 0;
  }

  .action-button {
    margin-bottom: 4px;
    font-size: 14px !important;
    padding: 7px 2px !important;
    grid-row: 3;
  }

  /* 카드 1: 총 이용권 수 (column 1) */
  .ticket-stat-card:nth-child(1) .ticket-stat-card__label,
  .ticket-stat-card:nth-child(1) .ticket-stat-card__value,
  .ticket-stat-card:nth-child(1) .action-button {
    grid-column: 1;
  }
  .ticket-stat-card:nth-child(1) .action-button:nth-of-type(2) {
    grid-row: 4;
  }
  .ticket-stat-card:nth-child(1) .action-button:nth-of-type(3) {
    grid-row: 5;
  }

  /* 카드 2: 학종ㆍ교과전형 (column 2) */
  .ticket-stat-card:nth-child(2) .ticket-stat-card__label,
  .ticket-stat-card:nth-child(2) .ticket-stat-card__value,
  .ticket-stat-card:nth-child(2) .action-button {
    grid-column: 2;
  }
  .ticket-stat-card:nth-child(2) .action-button:nth-of-type(2) {
    grid-row: 4;
  }

  /* 카드 3: 실기전형 (column 3) */
  .ticket-stat-card:nth-child(3) .ticket-stat-card__label,
  .ticket-stat-card:nth-child(3) .ticket-stat-card__value,
  .ticket-stat-card:nth-child(3) .action-button {
    grid-column: 3;
  }
  .ticket-stat-card:nth-child(3) .action-button:nth-of-type(2) {
    grid-row: 4;
  }

  /* 카드 4: 분석 완료 (column 4) */
  .ticket-stat-card:nth-child(4) .ticket-stat-card__label,
  .ticket-stat-card:nth-child(4) .ticket-stat-card__value,
  .ticket-stat-card:nth-child(4) .action-button {
    grid-column: 4;
  }

  .purchase-list-section {
    padding: 0;
    border: none;
  }

  .section-content {
    border: none;
    padding: 0;
  }

  .ticket-category__info {
    flex-direction: column;
    align-items: flex-start;
    gap: 4px;
  }

  .section-title__text {
    font-size: 20px;
font-style: normal;
font-weight: 600;
line-height: 130%; /* 26px */
letter-spacing: -0.8px;
  }

  .section-header__title {
    font-size: 20px;
font-style: normal;
font-weight: 600;
line-height: 130%; /* 26px */
letter-spacing: -0.8px;
  }

  .ticket-category__name {
    font-size: 16px;
font-style: normal;
font-weight: 600;
line-height: 130%; /* 20.8px */
letter-spacing: -0.64px;
}

  .ticket-category__remaining {
    font-size: 14px;
font-style: normal;
font-weight: 600;
line-height: 130%; /* 18.2px */
letter-spacing: -0.56px;
  }

  .ticket-card__title {
    font-size: 16px;
font-style: normal;
font-weight: 700;
line-height: 140%; /* 22.4px */
letter-spacing: -0.64px;
  }

  .ticket-card__header{
    align-items: flex-start;
    gap: 10px;
  }

  .ticket-card__button {
    padding: 8px 32px !important;
    font-size: 16px !important;
  }
}

@media (max-width: 375px) {
  .action-button{
    font-size: 12px !important;
  }
}
</style>
