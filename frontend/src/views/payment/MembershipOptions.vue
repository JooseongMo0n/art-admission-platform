<template>
  <PageTitle
    title="이용권"
    subtitle="나에게 맞는 이용권을 선택하세요."
  />

  <div class="membership-content">
    <!-- Plans Section -->
      <div class="plans-section">
        <!-- Notice Box -->
        <div class="notice-box">
          <img src="@/assets/icons/alert-circle-red.svg" alt="alert" class="notice-box__icon" />
          <p class="notice-box__text">
            미대입시 플랫폼의 모든 비교·순위·경쟁 분석은 <br class="mobile-only" />
            <span class="notice-box__text--bold">동일 학년, 동일 시험(같은 월의 모의고사 또는 수능) 성적을 기준으로만 이루어집니다.</span>
            <br />
            같은 시험 응시자 데이터만을 사용하여 불필요한 허수를 줄이고, <br class="mobile-only" />실제 경쟁 구조에 가까운 분석을 제공합니다.
          </p>
        </div>

        <!-- Step Indicator (Tab Navigation) -->
        <div class="step-indicator">
          <button
            class="step-indicator__item"
            :class="{ 'step-indicator__item--active': activeTab === 'student' }"
            @click="changeTab('student')"
          >
            학생
          </button>
          <button
            class="step-indicator__item"
            :class="{ 'step-indicator__item--active': activeTab === 'academy' }"
            @click="changeTab('academy')"
          >
            학원
          </button>
        </div>

        <!-- Loading -->
        <div v-if="loading" class="loading">
          <div class="spinner"></div>
          <span>이용권 불러오는 중...</span>
        </div>

        <!-- 학생용 이용권 -->
        <template v-if="!loading && activeTab === 'student'">
          <!-- 무제한 패스 이용권 -->
          <div v-if="filteredUnlimitedPlans.length > 0" class="plans-category">
            <h2 class="plans-category__title">무제한 패스 이용권</h2>
            <div class="plans-grid">
              <PlanCard
                v-for="plan in filteredUnlimitedPlans"
                :key="plan.id"
                :title="plan.name"
                :originalPrice="formatPrice(plan.originalPrice)"
                :currentPrice="formatPrice(plan.currentPrice)"
                :discount="plan.discountRate || 0"
                :period="formatPeriod(plan)"
                :features="plan.features"
                buttonText="구매하기"
                :isFeatured="plan.isFeatured"
                :showPopularBadge="plan.isPopular"
                :admissionType="plan.admissionTypes?.[0] || ''"
                @purchase="handlePurchase(plan)"
                @show-details="handleShowDetails(plan)"
                @preview-report="handlePreviewReport(plan)"
              />
            </div>
          </div>

          <!-- 1건 분석 이용권 -->
          <div v-if="filteredSinglePlans.length > 0" class="plans-category">
            <h2 class="plans-category__title">1건 분석 이용권</h2>
            <div class="plans-grid">
              <PlanCard
                v-for="plan in filteredSinglePlans"
                :key="plan.id"
                :title="plan.name"
                :originalPrice="formatPrice(plan.originalPrice)"
                :currentPrice="formatPrice(plan.currentPrice)"
                :discount="plan.discountRate || 0"
                :period="formatPeriod(plan)"
                :features="plan.features"
                buttonText="구매하기"
                :isFeatured="plan.isFeatured"
                :showPopularBadge="plan.isPopular"
                :admissionType="plan.admissionTypes?.[0] || ''"
                @purchase="handlePurchase(plan)"
                @show-details="handleShowDetails(plan)"
                @preview-report="handlePreviewReport(plan)"
              />
            </div>
          </div>

          <div v-if="filteredUnlimitedPlans.length === 0 && filteredSinglePlans.length === 0" class="empty-message">
            등록된 이용권이 없습니다.
          </div>
        </template>

        <!-- 학원용 이용권 -->
        <template v-if="!loading && activeTab === 'academy'">
          <div v-if="filteredAcademyPlans.length > 0" class="plans-category">
            <h2 class="plans-category__title">학원 프리패스 이용권</h2>
            <div class="plans-grid">
              <PlanCard
                v-for="plan in filteredAcademyPlans"
                :key="plan.id"
                :title="plan.name"
                :originalPrice="formatPrice(plan.originalPrice)"
                :currentPrice="formatPrice(plan.currentPrice)"
                :discount="plan.discountRate || 0"
                :period="formatPeriod(plan)"
                :features="plan.features"
                buttonText="구매하기"
                :isFeatured="plan.isFeatured"
                :showPopularBadge="plan.isPopular"
                :admissionType="plan.admissionTypes?.[0] || ''"
                @purchase="handlePurchase(plan)"
                @show-details="handleShowDetails(plan)"
                @preview-report="handlePreviewReport(plan)"
              />
            </div>
          </div>

          <div v-if="filteredAcademyPlans.length === 0" class="empty-message">
            등록된 이용권이 없습니다.
          </div>
        </template>
      </div>
  </div>

  <!-- 이용권 상세 모달 -->
  <Modal
    :show="showDetailModal"
    :title="selectedPlan?.name || ''"
    :showCancel="false"
    confirmText="닫기"
    maxWidth="560px"
    @close="closeDetailModal"
    @confirm="closeDetailModal"
  >
    <div class="plan-detail-content">
      <pre class="plan-description">{{ selectedPlan?.description }}</pre>
    </div>
  </Modal>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import PlanCard from '@/components/payment/PlanCard.vue'
import PageTitle from '@/components/common/PageTitle.vue'
import Modal from '@/components/common/Modal.vue'
import { useRouter } from 'vue-router'
import api from '@/utils/api'


const router = useRouter()

// 로그인한 사용자 역할에 따라 기본 탭 설정
const getDefaultTab = () => {
  const userStr = localStorage.getItem('user')
  if (userStr) {
    const user = JSON.parse(userStr)
    if (user.role === 'academy') return 'academy'
  }
  return 'student'
}

const activeTab = ref(getDefaultTab())
const plans = ref([])
const loading = ref(false)

// 모달 상태
const showDetailModal = ref(false)
const selectedPlan = ref(null)

// 무제한 패스 이용권 (학생용 - ticketType: unlimited)
const filteredUnlimitedPlans = computed(() => {
  return plans.value.filter(plan => plan.target === 'student' && plan.ticketType === 'unlimited')
})

// 1건 분석 이용권 (학생용 - ticketType: single)
const filteredSinglePlans = computed(() => {
  return plans.value.filter(plan => plan.target === 'student' && plan.ticketType === 'single')
})

// 학원용 이용권
const filteredAcademyPlans = computed(() => {
  return plans.value.filter(plan => plan.target === 'academy')
})

const fetchPlans = async () => {
  loading.value = true
  try {
    const response = await api.get(`/membership/plans`)
    if (response.data.success) {
      plans.value = response.data.data
    }
  } catch (error) {
    console.error('Failed to fetch plans:', error)
  } finally {
    loading.value = false
  }
}

const changeTab = (tab) => {
  activeTab.value = tab
}

const formatPrice = (price) => {
  if (!price) return '0'
  return price.toLocaleString()
}

const formatPeriod = (plan) => {
  const admissionType = plan.admissionTypes?.[0]
  const now = new Date()

  let expiresAt = null
  if (admissionType === '수시') {
    // 수시: 해당 연도 10월 31일까지
    expiresAt = new Date(now.getFullYear(), 9, 31) // 월은 0부터 시작 (9 = 10월)
  } else if (admissionType === '정시' || plan.target === 'academy') {
    // 정시 또는 학원용: 다음 해 1월 31일까지
    expiresAt = new Date(now.getFullYear() + 1, 0, 31) // 0 = 1월
  }

  let period = ''
  if (expiresAt) {
    const year = expiresAt.getFullYear()
    const month = expiresAt.getMonth() + 1
    const day = expiresAt.getDate()
    period = `~${year}.${month}.${day}`
  } else if (plan.validDays) {
    period = `${plan.validDays}일`
  } else {
    period = '무제한'
  }

  const count = plan.creditCount >= 999 ? '무제한' : `${plan.creditCount}건`
  return `${period} / ${count}`
}

const handlePurchase = (plan) => {
  router.push({
    path: '/payment/payment-form',
    query: { planId: plan.id }
  })
}

const handleShowDetails = (plan) => {
  selectedPlan.value = plan
  showDetailModal.value = true
}

const handlePreviewReport = (plan) => {
  // 리포트 미리보기 페이지로 이동
  // TODO: 실제 리포트 미리보기 경로 확인 후 수정
  router.push({
    path: '/report/preview',
    query: { planId: plan.id }
  })
}

const closeDetailModal = () => {
  showDetailModal.value = false
  selectedPlan.value = null
}

onMounted(() => {
  fetchPlans()
})
</script>

<style scoped>
/* Membership Content */
.membership-content {
  display: flex;
  flex-direction: column;
  gap: 40px;
}

/* Plans Section */
.plans-section {
  display: flex;
  flex-direction: column;
  gap: 40px;
}

/* Notice Box */
.notice-box {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 21px 24px;
  background-color: #FFF5F5;
  border-radius: 8px;
}

.notice-box__icon {
  width: 18px;
  height: 18px;
  flex-shrink: 0;
  margin-top: 2px;
}

.notice-box__text {
  font-family: 'Pretendard', sans-serif;
  font-weight: 500;
  font-size: 16px;
  line-height: 1.6;
  letter-spacing: -0.64px;
  color: #E85555;
  margin: 0;
}

.notice-box__text--bold {
  font-weight: 700;
}

/* Step Indicator (Tab Navigation) */
.step-indicator {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 48px;
  border-bottom: 1px solid #e8e8e8;
}

.step-indicator__item {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 16px;
  width: 240px;
  padding: 0 0 20px 0;
  background: none;
  border: none;
  border-bottom: 2px solid transparent;
  font-family: 'Pretendard', sans-serif;
  font-weight: 600;
  font-size: 20px;
  line-height: 1;
  letter-spacing: -0.8px;
  color: #8a8a8a;
  cursor: pointer;
  transition: all 0.3s ease;
}

.step-indicator__item--active {
  color: #1144ff;
  border-bottom-color: #345ef8;
}

/* Plans Category */
.plans-category {
  display: flex;
  flex-direction: column;
  gap: 40px;
}

.plans-category__title {
  font-family: 'Pretendard', sans-serif;
  font-weight: 600;
  font-size: 24px;
  line-height: 1;
  letter-spacing: -0.96px;
  color: #0f0f0f;
  margin: 0;
}

/* Plans Grid */
.plans-grid {
  display: flex;
  gap: 20px;
  align-items: stretch;
  justify-content: center;
  flex-wrap: wrap;
  padding-bottom: 60px;
}

/* Loading */
.loading {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 12px;
  padding: 80px;
  color: #8a8a8a;
}

.spinner {
  width: 24px;
  height: 24px;
  border: 2px solid #e8e8e8;
  border-top-color: #1144ff;
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

/* Empty Message */
.empty-message {
  width: 100%;
  text-align: center;
  padding: 80px;
  color: #8a8a8a;
  font-size: 16px;
}

/* 모바일 반응형 */
@media (max-width: 768px) {
  .membership-content {
    margin-top: 40px;
    gap: 24px;
  }

  .plans-section {
    gap: 24px;
  }

  .notice-box {
    padding: 16px;
    gap: 10px;
  }

  .notice-box__icon {
    width: 16px;
    height: 16px;
  }

  .notice-box__text {
    font-size: 12px;
    letter-spacing: -0.48px;
    line-height: 1.5;
  }

  .step-indicator {
    gap: 0;
  }

  .step-indicator__item {
    width: 50%;
    font-size: 16px;
    padding: 0 0 16px 0;
    letter-spacing: -0.64px;
  }

  .plans-category {
    gap: 20px;
  }

  .plans-category__title {
    font-size: 18px;
    letter-spacing: -0.72px;
  }

  .plans-grid {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: 50px 12px;
    padding-bottom: 40px;
  }

  .loading {
    padding: 40px;
  }

  .empty-message {
    padding: 40px;
    font-size: 14px;
  }
}

/* Plan Detail Modal */
.plan-detail-content {
  max-height: 60vh;
  overflow-y: auto;
}

.plan-description {
  font-family: 'Pretendard', sans-serif;
  font-weight: 500;
  font-size: 14px;
  line-height: 1.8;
  letter-spacing: -0.56px;
  color: #3a3a3a;
  margin: 0;
  white-space: pre-wrap;
  word-break: keep-all;
}

/* 모바일 모달 스타일 */
@media (max-width: 768px) {
  .plan-detail-content {
    max-height: 50vh;
    padding: 0 4px;
  }

  .plan-description {
    font-size: 13px;
    line-height: 1.7;
  }

  :deep(.modal) {
    margin: 16px;
    max-width: calc(100% - 32px) !important;
  }

  :deep(.modal__header) {
    padding: 16px 16px 0 16px;
  }

  :deep(.modal__content) {
    padding: 0 16px;
    gap: 16px;
  }

  :deep(.modal__footer) {
    padding: 16px;
  }

  :deep(.modal__title) {
    font-size: 18px;
  }
}
</style>
