<template>
  <div class="sales-management">
    <!-- Page Header -->
    <div class="page-header">
      <h2 class="page-header__title">판매 관리</h2>
    </div>

    <!-- Summary Card (Gradient) -->
    <div class="summary-card">
      <div class="summary-content">
        <div class="summary-item">
          <p class="summary-label">이번달 지급 예정 금액</p>
          <p class="summary-value">{{ formatAmount(summary.expectedPayment) }}원</p>
        </div>
        <div class="summary-item">
          <p class="summary-label">누적 지급액</p>
          <p class="summary-value">{{ formatAmount(summary.totalPaid) }}원</p>
        </div>
      </div>
      <div class="summary-info">
        <img src="@/assets/icons/alert-circle.svg" alt="info" class="info-icon-white" />
        <span class="info-text-white">매월 15일 지급됩니다.</span>
      </div>
    </div>

    <!-- Statistics Section -->
    <div class="stats-section">
      <!-- Statistics Cards -->
      <div class="stats-cards">
        <div class="stat-card stat-card--clickable" @click="handleStatClick('active')">
          <div class="stat-content">
            <div class="stat-icon">
              <img src="@/assets/icons/진행중인강의.svg" alt="진행 중인 강의" />
            </div>
            <div class="stat-info">
              <p class="stat-label">진행 중인 강의</p>
              <p class="stat-value">{{ stats.activeClasses }}</p>
            </div>
          </div>
        </div>
        <div class="stat-card stat-card--clickable" @click="handleStatClick('completed')">
          <div class="stat-content">
            <div class="stat-icon">
              <img src="@/assets/icons/종료된강의.svg" alt="종료된 강의" />
            </div>
            <div class="stat-info">
              <p class="stat-label">종료된 강의</p>
              <p class="stat-value">{{ stats.completedClasses }}</p>
            </div>
          </div>
        </div>
        <div class="stat-card stat-card--clickable" @click="handleStatClick('refund')">
          <div class="stat-content">
            <div class="stat-icon">
              <img src="@/assets/icons/환불내역.svg" alt="환불 내역" />
            </div>
            <div class="stat-info">
              <p class="stat-label">환불 내역</p>
              <p class="stat-value">{{ stats.refundCount }}</p>
            </div>
          </div>
        </div>
        <div class="stat-card stat-card--clickable" @click="handleStatClick('settlement')">
          <div class="stat-content">
            <div class="stat-icon">
              <img src="@/assets/icons/정산완료.svg" alt="정산 완료" />
            </div>
            <div class="stat-info">
              <p class="stat-label">정산 완료</p>
              <p class="stat-value">{{ stats.settledCount }}</p>
            </div>
          </div>
        </div>
      </div>

      <!-- Courses Section -->
      <div ref="coursesSection" class="courses-container">
        <div class="section-title-wrapper">
          <h3 class="section-title">{{ courseFilter === 'completed' ? '종료된 강의' : '진행 중인 강의' }}</h3>
        </div>

        <div class="courses-list">
          <!-- Empty State -->
          <div v-if="!loading && filteredCourses.length === 0" class="empty-state">
            <p class="empty-state__message">{{ courseFilter === 'completed' ? '종료된 강의가 없습니다.' : '진행 중인 강의가 없습니다.' }}</p>
          </div>

          <div
            v-for="course in filteredCourses"
            :key="course.id"
            class="course-card"
          >
            <img :src="course.thumbnail" alt="강의 썸네일" class="course-thumbnail" />
            <div class="course-details">
              <p class="course-name">{{ course.title }}</p>
              <div v-if="course.settlementInfo?.latestSettlement" class="course-settlement-info">
                <span class="settlement-badge settled">
                  {{ course.settlementInfo.latestSettlement.year }}년 {{ course.settlementInfo.latestSettlement.month }}월 정산
                  <span v-if="course.settlementInfo.latestSettlement.paidAt" class="settlement-date">
                    ({{ formatSettlementDate(course.settlementInfo.latestSettlement.paidAt) }} 지급)
                  </span>
                </span>
              </div>
            </div>
            <div class="course-actions">
              <Button
                :padding="'11px 41px'"
                :backgroundColor="'#1144FF'"
                :textColor="'#FFFFFF'"
                :borderStyle="'none'"
                :fontSize="16"
                :fontWeight="600"
                @click="handleCourseManagement(course)"
              >
                수강 관리
              </Button>
              <Button
                :padding="'11px 41px'"
                :backgroundColor="'#FFFFFF'"
                :textColor="'#1144FF'"
                :borderStyle="'solid'"
                :borderColor="'#1144FF'"
                :fontSize="16"
                :fontWeight="600"
                @click="handleRefundManagement(course)"
              >
                환불 관리
              </Button>
            </div>
          </div>
        </div>
      </div>

      <!-- Filter Section -->
      <div class="filter-section">
        <div class="filter-left">
          <select class="filter-select" v-model="periodFilter" @change="onPeriodFilterChange">
            <option value="all">전체</option>
            <option value="3months">3개월</option>
            <option value="custom">직접설정</option>
            <option value="monthly">월별</option>
          </select>
          <!-- 직접설정: 날짜 범위 선택 -->
          <template v-if="periodFilter === 'custom'">
            <div class="date-input" @click="openDatePicker('start')">
              <span class="date-placeholder">{{ startDate ? formatDateDisplay(startDate) : '시작일' }}</span>
              <img src="@/assets/icons/calendar.svg" alt="calendar" />
            </div>
            <span class="date-separator">~</span>
            <div class="date-input" @click="openDatePicker('end')">
              <span class="date-placeholder">{{ endDate ? formatDateDisplay(endDate) : '종료일' }}</span>
              <img src="@/assets/icons/calendar.svg" alt="calendar" />
            </div>
          </template>
          <!-- 월별: 월 선택 표시 -->
          <template v-if="periodFilter === 'monthly'">
            <div class="date-input" @click="openMonthPicker">
              <span class="date-placeholder">{{ selectedMonth ? `${selectedMonth.year}년 ${selectedMonth.month}월` : '월 선택' }}</span>
              <img src="@/assets/icons/calendar.svg" alt="calendar" />
            </div>
          </template>
        </div>
        <div class="filter-right">
          <input type="text" class="search-input" placeholder="검색어" v-model="searchKeyword" />
          <Button
            :padding="'14px 24px'"
            :fontSize="20"
            :fontWeight="500"
            :textColor="'#FFFFFF'"
            :backgroundColor="'#1E2124'"
            :borderRadius="'8px'"
            @click="handleSearch"
          >
            검색
          </Button>
        </div>
      </div>

      <!-- Settlement History Section -->
      <div ref="settlementSection" class="settlement-container">
        <div class="section-title-wrapper">
          <h3 class="section-title">정산 내역</h3>
        </div>

        <div class="settlement-table-wrapper">
          <div class="settlement-table-container">
            <div class="settlement-table">
              <div class="table-header-row">
                <div class="table-header-cell">정산월</div>
                <div class="table-header-cell">정산금액 <br class="mobile-only"> (세전)</div>
                <div class="table-header-cell">세금/공제</div>
                <div class="table-header-cell">최종 지급액</div>
                <div class="table-header-cell">지급 상태</div>
                <div class="table-header-cell table-header-cell--last">지급일자</div>
              </div>
              <div
                v-for="settlement in filteredSettlements"
                :key="settlement.id"
                class="table-body-row"
              >
                <div class="table-body-cell">{{ settlement.month }}</div>
                <div class="table-body-cell">{{ settlement.beforeTax }}원</div>
                <div class="table-body-cell">{{ settlement.tax }}원</div>
                <div class="table-body-cell">{{ settlement.finalAmount }}원</div>
                <div class="table-body-cell">{{ settlement.status }}</div>
                <div class="table-body-cell">{{ settlement.paymentDate }}</div>
              </div>
            </div>
          </div>
          <div class="settlement-notice">
            <ul class="settlement-notice__list">
              <li class="settlement-notice__item">
                <span class="settlement-notice__text">프리랜서 강사는 정산 시 3.3% 세금 (소득세 + 주민세)이 공제된 후 지급됩니다.</span>
              </li>
              <li class="settlement-notice__item">
                <span class="settlement-notice__text">사업자는 세금계산서 발행 후 전액 지급됩니다.</span>
              </li>
            </ul>
          </div>
        </div>
      </div>

      <!-- Account Management Section -->
      <div class="account-container">
        <div class="section-title-wrapper">
          <h3 class="section-title">계좌 관리</h3>
        </div>

        <div class="account-box">
          <div class="account-display">
            <div class="account-field-group">
              <div class="account-field">
                <label class="account-label">예금주</label>
                <p class="account-value">{{ instructorName || '-' }}</p>
              </div>
              <div class="account-field account-field--wide">
                <label class="account-label">등록된 계좌</label>
                <p class="account-value">{{ accountInfo.bank ? `${accountInfo.bank} ${accountInfo.number}` : '등록된 계좌가 없습니다' }}</p>
              </div>
            </div>
            <Button
              :padding="'11px 41px'"
              :backgroundColor="'#1144FF'"
              :textColor="'#FFFFFF'"
              :borderStyle="'none'"
              :fontSize="16"
              :fontWeight="600"
              @click="handleAccountChange"
            >
              계좌 변경
            </Button>
          </div>
        </div>

        <!-- Account Edit Form -->
        <div v-if="showAccountEditForm" class="account-edit-form">
          <select class="bank-select" v-model="selectedBank">
            <option value="국민은행">국민은행</option>
            <option value="우리은행">우리은행</option>
            <option value="신한은행">신한은행</option>
            <option value="하나은행">하나은행</option>
            <option value="NH농협은행">NH농협은행</option>
            <option value="IBK기업은행">IBK기업은행</option>
            <option value="카카오뱅크">카카오뱅크</option>
            <option value="토스뱅크">토스뱅크</option>
          </select>
          <input 
            type="text" 
            class="account-input" 
            placeholder="계좌번호 입력"
            v-model="accountNumber"
          />
          <Button
            :padding="'18px 41px'"
            :backgroundColor="'#1144FF'"
            :textColor="'#FFFFFF'"
            :borderStyle="'none'"
            :fontSize="16"
            :fontWeight="600"
            @click="handleAccountUpdate"
          >
            수정 완료
          </Button>
        </div>
      </div>
    </div>

    <!-- Refund History Section (Expandable) -->
    <div ref="refundSection" class="refund-history-section">
      <div class="refund-history-header" @click="toggleRefundHistory">
        <h3 class="section-title">내 컨설팅 환불내역 확인</h3>
        <svg 
          class="toggle-icon" 
          :class="{ 'toggle-icon--expanded': refundHistoryExpanded }"
          width="24" 
          height="24" 
          viewBox="0 0 24 24" 
          fill="none"
        >
          <path d="M15 12.5L10 7.5L5 12.5" stroke="#0F0F0F" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
        </svg>
      </div>

      <div v-if="refundHistoryExpanded" class="refund-history-content">
        <!-- Refund Statistics Card -->
        <div class="refund-stats-card">
          <div class="refund-stat-item">
            <p class="refund-stat-label">이번 달 환불 건수</p>
            <div class="refund-stat-value-wrapper">
              <span class="refund-stat-value">{{ refundStats.monthlyCount }}</span>
              <span class="refund-stat-unit">건</span>
            </div>
          </div>
          <div class="refund-stat-item">
            <p class="refund-stat-label">이번 달 환불 금액 합계</p>
            <div class="refund-stat-value-wrapper">
              <span class="refund-stat-value">{{ formatAmount(refundStats.monthlyAmount) }}</span>
              <span class="refund-stat-unit">원</span>
            </div>
          </div>
          <div class="refund-stat-item">
            <p class="refund-stat-label">전체 매출 대비 환불률</p>
            <div class="refund-stat-value-wrapper">
              <span class="refund-stat-value">{{ refundStats.refundRate }}%</span>
            </div>
          </div>
        </div>

        <!-- Refund Details Table -->
        <div class="refund-table-wrapper">
          <div class="refund-table-container">
            <div class="refund-table">
              <div class="refund-table-header">
                <div class="refund-table-cell refund-table-cell--date">환불 일자</div>
                <div class="refund-table-cell refund-table-cell--student">학생명</div>
                <div class="refund-table-cell refund-table-cell--progress">진행 횟수</div>
                <div class="refund-table-cell refund-table-cell--refund-count">환불 횟수</div>
                <div class="refund-table-cell refund-table-cell--class">수업명</div>
                <div class="refund-table-cell refund-table-cell--amount">환불 금액</div>
                <div class="refund-table-cell refund-table-cell--reason">환불 사유</div>
                <div class="refund-table-cell refund-table-cell--status">처리상태</div>
              </div>
              <div 
                v-for="refund in refundDetails" 
                :key="refund.id"
                class="refund-table-row"
              >
                <div class="refund-table-cell refund-table-cell--date">{{ refund.date }}</div>
                <div class="refund-table-cell refund-table-cell--student">{{ refund.student }}</div>
                <div class="refund-table-cell refund-table-cell--progress">{{ refund.progress }}/{{ refund.totalSessions }}</div>
                <div class="refund-table-cell refund-table-cell--refund-count">{{ refund.refundCount }}</div>
                <div class="refund-table-cell refund-table-cell--class">{{ refund.className }}</div>
                <div class="refund-table-cell refund-table-cell--amount">{{ refund.amount }}원</div>
                <div class="refund-table-cell refund-table-cell--reason refund-reason-text">{{ refund.reason }}</div>
                <div class="refund-table-cell refund-table-cell--status">{{ refund.status }}</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Date Pickers -->
    <DatePicker
      v-model="showStartDatePicker"
      :initial-date="startDate"
      @select="handleStartDateSelect"
    />
    <DatePicker
      v-model="showEndDatePicker"
      :initial-date="endDate"
      @select="handleEndDateSelect"
    />
    <!-- Month Picker -->
    <DatePicker
      v-model="showMonthPickerModal"
      :month-only="true"
      @selectMonth="handleMonthSelect"
    />

    <!-- Refund Detail Modal -->
    <RefundDetailModal
      v-model="showRefundModal"
      :refund-data="currentRefundData"
    />

    <!-- Class Refund List Modal -->
    <ClassRefundListModal
      v-model="showClassRefundModal"
      :class-name="selectedClassName"
      :refunds="selectedClassRefunds"
    />

    <!-- Course Management Modal -->
    <CourseManagementModal
      v-model="showCourseManagementModal"
      :class-id="selectedClassId"
      :class-name="selectedClassName"
    />
  </div>
</template>

<script setup>
import Button from '@/components/common/Button.vue'
import DatePicker from '@/components/common/DatePicker.vue'
import RefundDetailModal from '@/components/common/RefundDetailModal.vue'
import ClassRefundListModal from '@/components/common/ClassRefundListModal.vue'
import CourseManagementModal from '@/components/modal/CourseManagementModal.vue'
import { ref, computed, onMounted } from 'vue'
import api from '@/utils/api'

const loading = ref(false)

// 요약 정보
const summary = ref({
  expectedPayment: 0,
  totalPaid: 0
})

// 통계
const stats = ref({
  activeClasses: 0,
  completedClasses: 0,
  refundCount: 0,
  settledCount: 0
})

// 기간 필터 상태
const periodFilter = ref('all') // 'all' | '3months' | 'custom' | 'monthly'
const searchKeyword = ref('')

// Date picker state
const showStartDatePicker = ref(false)
const showEndDatePicker = ref(false)
const startDate = ref(null)
const endDate = ref(null)

// Month picker state
const showMonthPickerModal = ref(false)
const selectedMonth = ref(null)

// Refund modal state
const showRefundModal = ref(false)
const currentRefundData = ref({
  studentInfo: '김학생(id124)',
  className: '입시 포트폴리오 점삼',
  paymentAmount: '990,000원',
  refundAmount: '550,000원',
  refundDate: '2025-01-01',
  status: '진행중',
  reason: '시간 조정이 불가하여 환불이 필요합니다.'
})

// Class refund list modal state
const showClassRefundModal = ref(false)
const selectedClassName = ref('')
const selectedClassRefunds = ref([])

// Course management modal state
const showCourseManagementModal = ref(false)
const selectedClassId = ref(null)

// 강의 필터 상태
const courseFilter = ref('active') // 'active' | 'completed'

// 섹션 refs
const coursesSection = ref(null)
const settlementSection = ref(null)
const refundSection = ref(null)

// 진행 중인 강의
const activeCourses = ref([])

// 종료된 강의
const completedCourses = ref([])

// 필터된 강의 목록
const filteredCourses = computed(() => {
  let courses = courseFilter.value === 'completed' ? completedCourses.value : activeCourses.value

  // 날짜 필터가 있으면 해당 기간에 정산된 클래스만 필터링
  if (startDate.value || endDate.value) {
    courses = courses.filter(course => {
      const paidAt = course.settlementInfo?.latestSettlement?.paidAt
      if (!paidAt) return false

      const paidDate = new Date(paidAt)
      if (startDate.value && paidDate < startDate.value) return false
      if (endDate.value && paidDate > endDate.value) return false
      return true
    })
  }

  return courses
})

// 정산 내역
const settlements = ref([])

// 필터된 정산 내역
const filteredSettlements = computed(() => {
  let settlementList = settlements.value

  // 날짜 필터가 있으면 해당 기간에 지급된 정산만 필터링
  if (startDate.value || endDate.value) {
    settlementList = settlementList.filter(settlement => {
      const rawDate = settlement.rawPaymentDate
      if (!rawDate) return false

      const paymentDate = new Date(rawDate)
      if (startDate.value && paymentDate < startDate.value) return false
      if (endDate.value && paymentDate > endDate.value) return false
      return true
    })
  }

  return settlementList
})

// 환불내역 확장 상태
const refundHistoryExpanded = ref(false)

// 계좌 정보
const accountNumber = ref('')
const selectedBank = ref('국민은행')
const accountInfo = ref({
  holder: '',
  bank: '',
  number: ''
})
const showAccountEditForm = ref(false)
const instructorName = ref('')

// 환불 상세 내역
const refundDetails = ref([])

// 환불 통계
const refundStats = ref({
  monthlyCount: 0,
  monthlyAmount: 0,
  refundRate: 0
})

// 데이터 조회
const fetchSalesData = async () => {
  loading.value = true
  try {
    const response = await api.get('/instructors/me/sales')
    if (response.data?.data) {
      const data = response.data.data

      summary.value = {
        expectedPayment: data.summary?.expectedPayment || 0,
        totalPaid: data.summary?.totalPaid || 0
      }

      stats.value = {
        activeClasses: data.stats?.activeClasses || 0,
        completedClasses: data.stats?.completedClasses || 0,
        refundCount: data.stats?.refundCount || 0,
        settledCount: data.stats?.settledCount || 0
      }

      settlements.value = (data.settlements || []).map(s => ({
        id: s.id,
        month: s.month,
        beforeTax: formatAmount(s.beforeTax),
        tax: formatAmount(s.tax),
        finalAmount: formatAmount(s.finalAmount),
        status: s.status,
        paymentDate: formatDate(s.paymentDate),
        rawPaymentDate: s.paymentDate // 원본 날짜 저장 (필터링용)
      }))

      refundDetails.value = (data.refunds || []).map(r => ({
        id: r.id,
        date: formatDate(r.date),
        student: r.student,
        progress: r.completedSessions || 0,
        totalSessions: r.totalSessions || 0,
        refundCount: 1,
        className: r.className,
        amount: formatAmount(r.amount),
        reason: r.reason,
        status: { requested: '환불요청', approved: '승인됨', rejected: '거절됨', completed: '처리완료' }[r.status] || r.status
      }))

      // 환불 통계 (백엔드에서 계산된 값 사용)
      if (data.refundStats) {
        refundStats.value = {
          monthlyCount: data.refundStats.monthlyCount || 0,
          monthlyAmount: data.refundStats.monthlyAmount || 0,
          refundRate: data.refundStats.refundRate || 0
        }
      }

      if (data.account) {
        accountInfo.value = data.account
      }
    }

    // 강사 프로필에서 이름 가져오기
    const profileResponse = await api.get('/instructors/me')
    if (profileResponse.data?.data) {
      const profile = profileResponse.data.data
      instructorName.value = profile.instructor?.user?.name || profile.instructor?.displayName || ''
    }

    // 강의 목록도 별도로 가져오기
    const classResponse = await api.get('/instructors/me/classes')
    if (classResponse.data?.data) {
      activeCourses.value = (classResponse.data.data.activeCourses || []).map(course => ({
        id: course.id,
        thumbnail: course.thumbnail || '/src/assets/placeholder.svg',
        title: course.title,
        settlementInfo: course.settlementInfo
      }))
      completedCourses.value = (classResponse.data.data.completedCourses || []).map(course => ({
        id: course.id,
        thumbnail: course.thumbnail || '/src/assets/placeholder.svg',
        title: course.title,
        settlementInfo: course.settlementInfo
      }))
    }
  } catch (err) {
    console.error('판매 정보 조회 실패:', err)
  } finally {
    loading.value = false
  }
}

const formatAmount = (amount) => {
  if (!amount) return '0'
  return Number(amount).toLocaleString('ko-KR')
}

const formatDate = (dateStr) => {
  if (!dateStr) return ''
  const date = new Date(dateStr)
  return date.toLocaleDateString('ko-KR')
}

const formatSettlementDate = (dateStr) => {
  if (!dateStr) return ''
  const date = new Date(dateStr)
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}.${month}.${day}`
}

onMounted(() => {
  fetchSalesData()
})

// Date picker functions
const openDatePicker = (type) => {
  if (type === 'start') {
    showStartDatePicker.value = true
  } else {
    showEndDatePicker.value = true
  }
}

const handleStartDateSelect = (date) => {
  startDate.value = date
  console.log('시작 날짜 선택:', date)
}

const handleEndDateSelect = (date) => {
  endDate.value = date
  console.log('종료 날짜 선택:', date)
}

// Period filter functions
const onPeriodFilterChange = () => {
  const filter = periodFilter.value

  // 필터에 따른 날짜 설정
  if (filter === 'all') {
    startDate.value = null
    endDate.value = null
    selectedMonth.value = null
  } else if (filter === '3months') {
    const now = new Date()
    endDate.value = now
    startDate.value = new Date(now.getFullYear(), now.getMonth() - 3, now.getDate())
    selectedMonth.value = null
  } else if (filter === 'custom') {
    selectedMonth.value = null
  } else if (filter === 'monthly') {
    startDate.value = null
    endDate.value = null
  }
}

// Month picker functions
const openMonthPicker = () => {
  showMonthPickerModal.value = true
}

const handleMonthSelect = ({ year, month }) => {
  selectedMonth.value = { year, month }
  // 해당 월의 시작일과 종료일 설정
  startDate.value = new Date(year, month - 1, 1)
  endDate.value = new Date(year, month, 0) // 해당 월의 마지막 날
  console.log('월 선택:', year, month)
}

// Format date for display
const formatDateDisplay = (date) => {
  if (!date) return ''
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}.${month}.${day}`
}

// Format date for date picker display
const formatDateForPicker = (date) => {
  if (!date) return ''
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}.${month}.${day}`
}

// 버튼 핸들러 함수들
const handleSearch = () => {
  console.log('검색 클릭')
  console.log('시작 날짜:', startDate.value)
  console.log('종료 날짜:', endDate.value)
}

const handleCourseManagement = (course) => {
  selectedClassId.value = course.id
  selectedClassName.value = course.title
  showCourseManagementModal.value = true
}

// 스탯 카드 클릭 핸들러
const handleStatClick = (type) => {
  if (type === 'active') {
    courseFilter.value = 'active'
  } else if (type === 'completed') {
    courseFilter.value = 'completed'
  } else if (type === 'refund') {
    refundHistoryExpanded.value = true
    setTimeout(() => {
      refundSection.value?.scrollIntoView({ behavior: 'smooth' })
    }, 100)
  } else if (type === 'settlement') {
    settlementSection.value?.scrollIntoView({ behavior: 'smooth' })
  }
}

const handleRefundManagement = async (course) => {
  console.log('환불 관리 클릭:', course)
  selectedClassName.value = course.title

  try {
    // 해당 클래스의 환불 내역 조회
    const response = await api.get(`/instructors/me/classes/${course.id}/refunds`)
    if (response.data?.data) {
      selectedClassRefunds.value = (response.data.data.refunds || []).map(r => ({
        id: r.id,
        date: formatDate(r.requestedAt),
        studentName: r.studentName || '-',
        progress: r.completedSessions || 0,
        totalSessions: r.totalSessions || 0,
        refundCount: r.refundCount || 1,
        amount: r.refundAmount,
        reason: r.refundReason || '-',
        status: { requested: '환불요청', approved: '승인됨', rejected: '거절됨', completed: '처리완료' }[r.status] || r.status
      }))
    } else {
      selectedClassRefunds.value = []
    }
  } catch (err) {
    console.error('환불 내역 조회 실패:', err)
    selectedClassRefunds.value = []
  }

  showClassRefundModal.value = true
}

const handleAccountChange = () => {
  showAccountEditForm.value = true
  // 기존 계좌 정보가 있으면 미리 채우기
  if (accountInfo.value.bank) {
    selectedBank.value = accountInfo.value.bank
  }
  if (accountInfo.value.number) {
    accountNumber.value = accountInfo.value.number
  }
}

const handleAccountUpdate = async () => {
  if (!accountNumber.value) {
    alert('계좌번호를 입력해주세요.')
    return
  }
  try {
    await api.put('/instructors/me', {
      bankAccount: {
        holder: instructorName.value,
        bank: selectedBank.value,
        number: accountNumber.value
      }
    })
    alert('계좌 정보가 수정되었습니다.')
    showAccountEditForm.value = false
    fetchSalesData()
  } catch (err) {
    console.error('계좌 수정 실패:', err)
    alert('계좌 수정에 실패했습니다.')
  }
}

const toggleRefundHistory = () => {
  refundHistoryExpanded.value = !refundHistoryExpanded.value
}
</script>

<style scoped>
.sales-management {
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

/* Summary Card (Gradient) */
.summary-card {
  background: linear-gradient(90deg, #504FFB 0%, #3A64FF 100%);
  border-radius: 12px;
  padding: 30px;
  display: flex;
  gap: 80px;
  align-items: flex-start;
}

.summary-content {
  flex: 1;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.summary-item {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.summary-label {
  font-size: 20px;
  font-weight: 600;
  line-height: 1.3;
  letter-spacing: -0.8px;
  color: #FFFFFF;
  margin: 0;
  text-transform: uppercase;
}

.summary-value {
  font-size: 40px;
  font-weight: 700;
  line-height: 1.3;
  letter-spacing: -1.6px;
  color: #FFFFFF;
  margin: 0;
  text-transform: uppercase;
}

.summary-info {
  display: flex;
  gap: 4px;
  align-items: center;
}

.info-icon-white {
  width: 18px;
  height: 18px;
  filter: brightness(0) invert(1);
}

.info-text-white {
  font-size: 15px;
  font-weight: 400;
  line-height: 1.3;
  letter-spacing: -0.6px;
  color: #FFFFFF;
}

/* Statistics Section */
.stats-section {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.stats-cards {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 20px;
}

.stat-card {
  border: 1px solid #E8E8E8;
  border-radius: 2px;
  padding: 30px;
}

.stat-card--clickable {
  cursor: pointer;
  transition: background-color 0.2s ease;
}

.stat-card--clickable:hover {
  background-color: #F7F8FB;
}

.stat-content {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.stat-icon {
  width: 80px;
  height: 80px;
  background-color: #FFFFFF;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
}

.stat-icon img {
  max-width: 100%;
  max-height: 100%;
  object-fit: contain;
}

.stat-info {
  display: flex;
  flex-direction: column;
  gap: 12px;
  align-items: flex-end;
}

.stat-label {
  font-size: 20px;
  font-weight: 600;
  line-height: 1.3;
  letter-spacing: -0.8px;
  color: #8A8A8A;
  margin: 0;
  text-transform: uppercase;
}

.stat-value {
  font-size: 40px;
  font-weight: 700;
  line-height: 1.3;
  letter-spacing: -1.6px;
  color: #345EF8;
  margin: 0;
  text-transform: uppercase;
}

/* Filter Section */
.filter-section {
  display: flex;
  justify-content: space-between;
  align-items: center;
  background-color: #FFFFFF;
  margin-top: 10px;
}

.filter-left {
  display: flex;
  gap: 10px;
  align-items: center;
}

.filter-right {
  display: flex;
  gap: 10px;
  align-items: center;
}

.filter-select {
  width: 160px;
  height: 48px;
  padding: 0 20px;
  padding-right: 40px;
  border: 1px solid #E0E0E0;
  border-radius: 6px;
  font-size: 18px;
  font-weight: 500;
  letter-spacing: -0.72px;
  color: #0F0F0F;
  background-color: #FFFFFF;
  background-image: url('@/assets/icons/dropdown.svg');
  background-repeat: no-repeat;
  background-position: right 12px center;
  background-size: 20px 20px;
  cursor: pointer;
  box-shadow: 0 2px 2px 0 rgba(134, 134, 150, 0.10);
  appearance: none;
  -webkit-appearance: none;
  -moz-appearance: none;
}

.date-input {
  width: 240px;
  height: 48px;
  padding: 16px 20px;
  border: 1px solid #E0E0E0;
  box-shadow: 0 2px 2px 0 rgba(134, 134, 150, 0.10);
  border-radius: 6px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  cursor: pointer;
}

.date-placeholder {
  font-size: 18px;
  font-weight: 500;
  letter-spacing: -0.72px;
  color: #8C8C8C;
}

.date-separator {
  font-size: 18px;
  font-weight: 500;
  color: #0F0F0F;
}

.search-input {
  width: 326px;
  height: 48px;
  padding: 16px 20px;
  border: 1px solid #E0E0E0;
  border-radius: 6px;
  font-size: 18px;
  font-weight: 500;
  letter-spacing: -0.72px;
  color: #0F0F0F;
  box-shadow: 0 2px 2px 0 rgba(134, 134, 150, 0.10);
}

.search-input::placeholder {
  color: #8A8A8A;
}

/* Courses Container */
.courses-container {
  border: 1px solid #E8E8E8;
  border-radius: 12px;
  padding: 30px;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.section-title-wrapper {
  padding: 10px 0;
}

.section-title {
  font-size: 24px;
  font-weight: 600;
  line-height: 1.3;
  letter-spacing: -0.96px;
  color: #0F0F0F;
  margin: 0;
  text-transform: uppercase;
}

.courses-list {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.course-card {
  background-color: #FFFFFF;
  border: 1px solid #E8E8E8;
  border-radius: 8px;
  padding: 24px;
  display: flex;
  gap: 20px;
  align-items: flex-start;
}

.course-thumbnail {
  width: 150px;
  height: 114px;
  border-radius: 4px;
  object-fit: cover;
  flex-shrink: 0;
}

.course-details {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.course-settlement-info {
  display: flex;
  align-items: center;
}

.settlement-badge {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 4px 10px;
  border-radius: 4px;
  font-size: 13px;
  font-weight: 500;
  line-height: 1.3;
}

.settlement-badge.settled {
  background-color: #E8F5E9;
  color: #2E7D32;
}

.settlement-badge.pending {
  background-color: #FFF3E0;
  color: #E65100;
}

.settlement-date {
  color: #666;
  font-weight: 400;
}

.course-name {
  font-size: 16px;
  font-weight: 500;
  line-height: 1.3;
  letter-spacing: -0.64px;
  color: #0F0F0F;
  margin: 0;
  text-transform: uppercase;
}

.course-teacher {
  display: flex;
  gap: 4px;
  align-items: center;
}

.teacher-name {
  font-size: 16px;
  font-weight: 500;
  line-height: 1.3;
  letter-spacing: -0.64px;
  color: #0F0F0F;
  text-transform: uppercase;
}

.teacher-suffix {
  font-size: 16px;
  font-weight: 200;
  line-height: 1.3;
  letter-spacing: -0.64px;
  color: #0F0F0F;
  text-transform: uppercase;
}

.progress-section {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.progress-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.progress-label {
  font-size: 14px;
  font-weight: 500;
  line-height: 1.3;
  letter-spacing: -0.56px;
  color: #0F0F0F;
  text-transform: uppercase;
}

.progress-count {
  font-size: 13px;
  font-weight: 500;
  line-height: 1.3;
  letter-spacing: -0.52px;
  color: #8A8A8A;
  text-transform: uppercase;
}

.progress-bar {
  width: 100%;
  height: 10px;
  background-color: #DFE3F4;
  border-radius: 4px;
  overflow: hidden;
}

.progress-bar__fill {
  height: 100%;
  background-color: #345EF8;
  border-radius: 4px;
  transition: width 0.3s ease;
}

.course-actions {
  display: flex;
  flex-direction: column;
  gap: 4px;
  flex-shrink: 0;
}


/* Settlement Container */
.settlement-container {
  border: 1px solid #E8E8E8;
  border-radius: 12px;
  padding: 30px;
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.settlement-table-wrapper {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.settlement-table-container {
  border-top: 2px solid #B1B5BE;
  overflow: hidden;
  border-radius: inherit;
}

.settlement-table {
  width: 100%;
  display: flex;
  flex-direction: column;
}

.table-header-row {
  display: flex;
  background-color: #F9F9F9;
  height: 60px;
}

.table-header-cell {
  flex: 1;
  min-width: 0;
  padding: 16px 20px;
  font-size: 18px;
  font-weight: 600;
  line-height: 1;
  letter-spacing: -0.72px;
  color: #0F0F0F;
  text-align: center;
  display: flex;
  align-items: center;
  justify-content: center;
  border-right: 1px solid #E8E8E8;
  border-bottom: 1px solid #E8E8E8;
  box-sizing: border-box;
}

.table-header-cell--last {
  border-right: none;
}

.table-body-row {
  display: flex;
  border-bottom: 1px solid #E8E8E8;
  box-sizing: border-box;
}

.table-body-row:last-child {
  border-bottom: 1px solid #E8E8E8;
}

.table-body-cell {
  flex: 1;
  min-width: 0;
  padding: 20px 10px;
  font-size: 18px;
  font-weight: 400;
  line-height: 1;
  letter-spacing: -0.72px;
  color: #0F0F0F;
  text-align: center;
  display: flex;
  align-items: center;
  justify-content: center;
  box-sizing: border-box;
}

.settlement-notice {
  background-color: #F7F8FB;
  border: 1px solid #E1E3E9;
  border-radius: 4px;
  padding: 20px;
  display: flex;
  align-items: center;
}

.settlement-notice__list {
  margin: 0;
  padding: 0;
  list-style-type: disc;
  list-style-position: outside;
  display: block;
  line-height: 0;
  font-size: 15px;
  font-weight: 300;
  letter-spacing: -0.6px;
  color: #585858;
}

.settlement-notice__item {
  margin-bottom: 0;
  margin-left: 22.5px;
}

.settlement-notice__item::marker {
  font-size: 10px;
}

.settlement-notice__text {
  line-height: 1.5;
}

/* Account Container */
.account-container {
  border: 1px solid #E8E8E8;
  border-radius: 12px;
  padding: 30px;
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.account-box {
  background-color: #F7F8FB;
  border-radius: 8px;
  padding: 24px;
}

.account-display {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.account-field-group {
  display: flex;
  gap: 10px;
  align-items: center;
}

.account-field {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.account-field {
  display: flex;
  flex-direction: column;
  gap: 4px;
  width: 160px;
}

.account-field--wide {
  width: 600px;
}

.account-label {
  font-size: 15px;
  font-weight: 500;
  line-height: 1.3;
  letter-spacing: -0.6px;
  color: #8A8A8A;
  text-transform: uppercase;
}

.account-value {
  font-size: 20px;
  font-weight: 500;
  line-height: 1.3;
  letter-spacing: -0.8px;
  color: #0F0F0F;
  margin: 0;
  text-transform: uppercase;
}

/* Account Edit Form */
.account-edit-form {
  display: flex;
  gap: 10px;
  align-items: center;
  height: 52px;
}

.bank-select {
  width: 160px;
  height: 52px;
  padding: 0 20px;
  padding-right: 40px;
  border: 1px solid #E0E0E0;
  border-radius: 6px;
  font-size: 18px;
  font-weight: 500;
  letter-spacing: -0.72px;
  color: #0F0F0F;
  background-color: #FFFFFF;
  background-image: url('@/assets/icons/dropdown.svg');
  background-repeat: no-repeat;
  background-position: right 12px center;
  background-size: 20px 20px;
  cursor: pointer;
  box-shadow: 0 2px 2px 0 rgba(134, 134, 150, 0.10);
  appearance: none;
  -webkit-appearance: none;
  -moz-appearance: none;
}

.account-input {
  width: 325.6px;
  height: 52px;
  padding: 16px 20px;
  border: 1px solid #E0E0E0;
  border-radius: 6px;
  font-size: 18px;
  font-weight: 500;
  letter-spacing: -0.72px;
  color: #0F0F0F;
  background-color: #FFFFFF;
  box-shadow: 0 2px 2px 0 rgba(134, 134, 150, 0.10);
}

.account-input::placeholder {
  color: #8A8A8A;
}

/* Refund History Section */
.refund-history-section {
  background-color: #FFFFFF;
  border: 1px solid #E8E8E8;
  border-radius: 12px;
  padding: 30px;
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.refund-history-header {
  padding: 10px 0;
  display: flex;
  justify-content: space-between;
  align-items: center;
  cursor: pointer;
}

.toggle-icon {
  flex-shrink: 0;
  transition: transform 0.3s ease;
}

.toggle-icon--expanded {
  transform: rotate(180deg);
}

.refund-history-content {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

/* Refund Statistics Card */
.refund-stats-card {
  border: 1px solid #E8E8E8;
  border-radius: 2px;
  padding: 30px;
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
}

.refund-stat-item {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 12px;
  min-width: 0;
}

.refund-stat-label {
  font-size: 20px;
  font-weight: 600;
  line-height: 1.3;
  letter-spacing: -0.8px;
  color: #8A8A8A;
  margin: 0;
  text-transform: uppercase;
  white-space: nowrap;
}

.refund-stat-value-wrapper {
  display: flex;
  gap: 4px;
  align-items: center;
}

.refund-stat-value {
  font-size: 40px;
  font-weight: 700;
  line-height: 1.3;
  letter-spacing: -1.6px;
  color: #345EF8;
  text-transform: uppercase;
}

.refund-stat-unit {
  font-size: 20px;
  font-weight: 700;
  line-height: 1.3;
  letter-spacing: -0.8px;
  color: #8A8A8A;
  text-transform: uppercase;
}

/* Refund Table */
.refund-table-wrapper {
  display: flex;
  flex-direction: column;
  gap: 0;
}

.refund-table-container {
  border-top: 2px solid #B1B5BE;
  border-radius: inherit;
}

.refund-table {
  width: 100%;
  display: flex;
  flex-direction: column;
}

.refund-table-header {
  width: 100%;
  display: flex;
  background-color: #F9F9F9;
  height: 60px;
}

.refund-table-cell {
  padding: 16px 20px;
  font-size: 18px;
  font-weight: 600;
  line-height: 1;
  letter-spacing: -0.72px;
  color: #0F0F0F;
  text-align: center;
  display: flex;
  align-items: center;
  justify-content: center;
  box-sizing: border-box;
  white-space: nowrap;
}

.refund-table-header .refund-table-cell {
  border-right: 1px solid #E8E8E8;
  border-bottom: 1px solid #E8E8E8;
}

.refund-table-header .refund-table-cell:last-child {
  border-right: none;
}

.refund-table-row {
  width: 100%;
  display: flex;
  border-bottom: 1px solid #E8E8E8;
  box-sizing: border-box;
}

.refund-table-row:last-child {
  border-bottom: 1px solid #E8E8E8;
}

.refund-table-row .refund-table-cell {
  font-weight: 400;
  padding: 20px 10px;
}

/* Fixed width columns */
.refund-table-cell--date {
  flex: 0 1 126px;
  min-width: 80px;
}

.refund-table-cell--student {
  flex: 0 1 126px;
  min-width: 80px;
}

.refund-table-cell--progress {
  flex: 0 1 96px;
  min-width: 70px;
}

.refund-table-cell--refund-count {
  flex: 0 1 96px;
  min-width: 70px;
}

.refund-table-cell--amount {
  flex: 0 1 149px;
  min-width: 100px;
}

.refund-table-cell--status {
  flex: 0 1 135px;
  min-width: 90px;
}

/* Flexible width columns */
.refund-table-cell--class{
  flex: 1 1 270px;
  min-width: 150px;
}
.refund-table-cell--reason {
  flex: 1 1 270px;
  min-width: 150px;
}

.refund-reason-text {
  font-weight: 500;
  color: #E85555;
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

/* Mobile Responsive */
@media (max-width: 768px) {
  /* Page Header */
  .page-header__title {
    font-size: 20px;
    letter-spacing: -0.8px;
  }

  /* Summary Card (Gradient) */
  .summary-card {
    flex-direction: column;
    gap: 40px;
    padding: 30px;
  }

  .summary-content {
    flex-direction: column;
    align-items: flex-start;
    gap: 16px;
  }

  .summary-label {
    font-size: 16px;
    letter-spacing: -0.64px;
  }

  .summary-value {
    font-size: 32px;
    letter-spacing: -1.28px;
  }

  .info-text-white {
    font-size: 13px;
    letter-spacing: -0.52px;
  }

  /* Statistics Cards */
  .stats-cards {
    gap: 10px;
  }

  .stat-card {
    padding: 10px 0;
  }

  .stat-content {
    justify-content: center;
    flex-direction: column;
    gap: 4px;
  }

  .stat-icon {
    width: 30px;
    height: 30px;

  }

  .stat-info {
    align-items: center;
    gap: 4px;
  }

  .stat-label {
    font-size: 14px;
font-style: normal;
font-weight: 600;
line-height: 130%; /* 18.2px */
letter-spacing: -0.56px;
  }

  .stat-value {
    font-size: 24px;
font-style: normal;
font-weight: 700;
line-height: 130%; /* 31.2px */
letter-spacing: -0.96px;
  }

  /* Filter Section */
  .filter-section {
    flex-direction: column;
    gap: 10px;
    margin: 0;
  }

  .filter-left {
    width: 100%;
    flex-wrap: wrap;
  }

  .filter-select {
    padding: 10px 34px 10px 16px;
  }

  .date-input {
    width: 100%;
  }

  .date-separator {
    font-size: 18px;
font-style: normal;
font-weight: 500;
line-height: 100%; /* 18px */
letter-spacing: -0.72px;
  }

  .filter-right {
    width: 100%;
  }

  .search-input {
    width: 100%;
  }

  /* Courses Container */
  .courses-container {
    padding: 0;
    border: none;
  }

  .section-title {
    font-size: 18px;
    letter-spacing: -0.72px;
  }

  .course-card {
    flex-direction: column;
    padding: 24px;
    gap: 20px;
  }

  .course-thumbnail {
    width: 100%;
    height: 150px;
    border-radius: 4px;
  }

  .course-details {
    gap: 10px;
    width: 100%;
  }

  .course-actions {
    width: 100%;
    flex-direction: row;
    gap: 4px;
  }

  .course-actions button {
    flex: 1 0 0;
    min-width: 0;
    padding: 11px 18px;
    font-size: 16px;
    font-weight: 600;
    line-height: 1;
    letter-spacing: -0.64px;
    border-radius: 6px;
  }

  /* Settlement Container */
  .settlement-container {
    padding: 0;
    border: none;
    gap: 10px;
  }

  .section-title {
    font-size: 20px;
font-style: normal;
font-weight: 600;
line-height: 130%; /* 26px */
letter-spacing: -0.8px;
  }

  .settlement-table-container {
    overflow-x: auto;
  }

  .table-header-cell {
    font-size: 10px;
    font-weight: 600;
    line-height: 1;
    letter-spacing: -0.56px;
    padding: 16px 0;
  }

  .table-body-cell {
    font-size: 10px;
    font-weight: 400;
    line-height: 1;
    letter-spacing: -0.56px;
    padding: 20px 0;
  }

  .settlement-notice{
    padding: 12px;
  }

  .settlement-notice__text {
    white-space: normal;
  }

  /* Account Container */
  .account-container {
    padding: 24px;
    border: 1px solid #E8E8E8;
    border-radius: 12px;
    gap: 20px;
  }

  .section-title {
    font-size: 20px;
    font-weight: 600;
    line-height: 1.3;
    letter-spacing: -0.8px;
  }

  .account-box {
    padding: 24px;
    gap: 20px;
    border-radius: 8px;
  }

  .account-display {
    flex-direction: column;
    align-items: stretch;
    gap: 20px;
  }

  .account-field-group {
    flex-direction: column;
    gap: 10px;
  }

  .account-field {
    width: 100%;
  }

  .account-field--wide {
    width: 100%;
  }

  .account-label {
    font-size: 15px;
    font-weight: 500;
    line-height: 1.3;
    letter-spacing: -0.6px;
    color: #8A8A8A;
  }

  .account-value {
    font-size: 20px;
    font-weight: 500;
    line-height: 1.3;
    letter-spacing: -0.8px;
    color: #0F0F0F;
  }

  .account-display button {
    width: 100%;
    padding: 11px 18px;
    font-size: 16px;
    font-weight: 600;
    line-height: 1;
    letter-spacing: -0.64px;
    border-radius: 6px;
  }

  .account-edit-form {
    flex-wrap: wrap;
    height: auto;
    gap: 10px;
  }

  .bank-select {
    width: 125px;
    height: 52px;
    padding: 16px 20px;
    font-size: 18px;
    font-weight: 500;
    line-height: 1;
    letter-spacing: -0.72px;
    border-radius: 6px;
  }

  .account-input {
    flex: 1 0 0;
    min-width: 0;
    height: 52px;
    padding: 16px 20px;
    font-size: 18px;
    font-weight: 500;
    line-height: 1;
    letter-spacing: -0.72px;
    border-radius: 6px;
  }

  .account-input::placeholder {
    color: #8A8A8A;
  }

  .account-edit-form button {
    width: 100%;
    height: 52px;
    padding: 11px 18px;
    font-size: 16px;
    font-weight: 600;
    line-height: 1;
    letter-spacing: -0.64px;
    border-radius: 6px;
  }

  /* Refund History Section */
  .refund-history-section {
    padding: 30px;
    gap: 20px;
  }

  .refund-history-header .section-title {
    font-size: 24px;
    font-weight: 600;
    line-height: 1.3;
    letter-spacing: -0.96px;
  }

  .refund-history-content {
    gap: 20px;
  }

  .refund-stats-card {
    flex-direction: column;
    gap: 20px;
    padding: 30px;
  }

  .refund-stat-item {
    gap: 12px;
  }

  .refund-stat-label {
    font-size: 15px;
    font-weight: 600;
    line-height: 1.3;
    letter-spacing: -0.6px;
  }

  .refund-stat-value {
    font-size: 24px;
    font-weight: 700;
    line-height: 1.3;
    letter-spacing: -0.96px;
  }

  .refund-stat-unit {
    font-size: 14px;
    font-weight: 500;
    line-height: 1.3;
    letter-spacing: -0.56px;
  }

  .refund-table-wrapper {
    overflow-x: auto;
    -webkit-overflow-scrolling: touch;
  }

  .refund-table-container {
    min-width: 1268px;
  }

  .refund-table {
    min-width: 1268px;
  }

  .refund-table-header {
    min-width: 1268px;
  }

  .refund-table-row {
    min-width: 1268px;
  }

  .refund-table-cell {
    font-size: 14px;
    padding: 12px 8px;
    letter-spacing: -0.56px;
  }

  .refund-table-row .refund-table-cell {
    padding: 16px 8px;
  }

  .refund-table-cell--class {
    min-width: 150px;
  }

  .refund-table-cell--reason {
    min-width: 150px;
  }

}
</style>
