<template>
  <Layout>

      <!-- Section Header -->
      <div class="section-header">
        <h2 class="section-title">나의 대학 서랍</h2>
      </div>

      <!-- Tab & Filter -->
      <div class="tab-filter-container">
        <div class="tabs">
          <button 
            v-for="tab in tabs" 
            :key="tab.value"
            class="tab-item"
            :class="{ active: activeTab === tab.value }"
            @click="activeTab = tab.value"
          >
            {{ tab.label }}
          </button>
        </div>
        <div v-if="activeTab === 'regular'" class="filter-dropdown" @click="toggleFilter">
          <span class="filter-text">{{ selectedFilter }}</span>
          <img :src="dropdownIcon" alt="dropdown" class="dropdown-icon" />

          <!-- 드롭다운 메뉴 -->
          <div v-if="showFilterMenu" class="filter-menu">
            <button
              v-for="filter in filterOptions"
              :key="filter"
              class="filter-option"
              :class="{ active: selectedFilter === filter }"
              @click.stop="selectFilter(filter)"
            >
              {{ filter }}
            </button>
          </div>
        </div>
      </div>

      <!-- University Cards Grid -->
      <div v-if="loading" class="loading-state">
        <p>대학 목록을 불러오는 중...</p>
      </div>
      <div v-else-if="filteredUniversities.length === 0" class="empty-state">
        <p class="empty-title">저장된 대학이 없습니다.</p>
        <p class="empty-desc">목표 대학 선택 페이지에서 대학을 추가해주세요.</p>
      </div>
      <div v-else class="university-cards">
        <div
          v-for="university in filteredUniversities"
          :key="university.id"
          class="university-card"
        >
          <div class="card-header">
            <div class="university-info">
              <h3 class="university-name">{{ university.name }}</h3>
              <p class="department-name">{{ university.department }}</p>
            </div>
            <div class="header-actions">
              <span
                class="admission-badge"
                :class="university.type === 'early' ? 'early' : 'regular'"
              >
                {{ university.type === 'early' ? '수시' : '정시' }}
              </span>
              <button class="close-btn" @click="removeUniversity(university.id)">
                <img :src="closeIcon" alt="삭제" class="close-icon" />
              </button>
            </div>
          </div>
          <div class="card-details">
            <span class="detail-item">{{ university.admissionType }}</span>
            <div class="divider"></div>
            <span class="detail-item">{{ university.capacity }}명</span>
            <div class="divider"></div>
            <span class="detail-item">전년도 {{ university.competitionRate }}:1</span>
          </div>
          <button class="admission-link" @click="goToAdmission(university)">
            입학처 바로가기
          </button>
          <div class="card-actions">
            <button
              class="btn-analysis paid"
              :class="{
                disabled: isButtonDisabled(university.id, true),
                failed: isFailed(university.id, true)
              }"
              :disabled="isButtonDisabled(university.id, true)"
              @click="handlePaidAnalysis(university)"
            >
              <template v-if="!isAnalyzing(university.id, true) && !isFailed(university.id, true)">
                <img :src="crownIcon" alt="AI" class="crown-icon" />
              </template>
              {{ getButtonText(university.id, true) }}
            </button>
            <button
              class="btn-analysis free"
              :class="{
                disabled: isButtonDisabled(university.id, false),
                failed: isFailed(university.id, false)
              }"
              :disabled="isButtonDisabled(university.id, false)"
              @click="handleFreeAnalysis(university)"
            >
              {{ getButtonText(university.id, false) }}
            </button>
          </div>
        </div>
      </div>

      <!-- Navigation Buttons -->
      <div class="nav-btn-wrapper">
        <Button
          :padding="'10px 18px 10px 15px'"
          :fontSize="24"
          :fontWeight="600"
          backgroundColor="#FFFFFF"
          textColor="#1144FF"
          borderColor="#1144FF"
          borderStyle="solid"
          borderWidth="1px"
          borderRadius="6px"
          iconPosition="left"
          iconType="arrow"
          iconColor="blue"
          @click="goToPrevious"
        >
          이전으로
        </Button>
      </div>

      <!-- 생기부 필요 모달 -->
      <div v-if="showRecordRequiredModal" class="modal-overlay" @click.self="handleCloseModal">
        <div class="modal-content">
          <div class="modal-body">
            <p class="modal-text">
              선택하신 전형은 생활기록부 정보가 함께 필요합니다.<br /><br />
              현재 생활기록부가 등록되어 있지 않아<br />
              합격예측 분석을 진행할 수 없습니다.<br /><br />
              생활기록부 등록 후 다시 분석해 주세요.
            </p>
          </div>
          <div class="modal-actions">
            <button class="modal-btn modal-btn-secondary" @click="handleCloseModal">취소</button>
            <button class="modal-btn modal-btn-primary" @click="handleGoToRecordRegister">생기부 등록하기</button>
          </div>
        </div>
      </div>

      <!-- 기존 리포트 모달 (중복 검사) -->
      <div v-if="showExistingReportModal" class="modal-overlay" @click.self="closeExistingModal">
        <div class="modal-content">
          <div class="modal-body">
            <p class="modal-text">
              이미 분석된 리포트입니다.<br /><br />
              동일한 성적/생기부 데이터로 분석한<br />
              리포트가 있습니다.<br /><br />
              기존 리포트로 이동하시겠습니까?
            </p>
          </div>
          <div class="modal-actions">
            <button class="modal-btn modal-btn-secondary" @click="closeExistingModal">닫기</button>
            <button class="modal-btn modal-btn-primary" @click="goToExistingReport">리포트 보기</button>
          </div>
        </div>
      </div>
  </Layout>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'
import Layout from './Layout.vue'
import Button from '@/components/common/Button.vue'
import api from '@/utils/api'

const router = useRouter()

// 분석 처리 상태 (universityId → { free: {...}, paid: {...} })
const analysisStatus = ref({})

// 분석 상태 확인 (무료/유료 구분)
const getStatus = (universityId, isPaid) => {
  const key = isPaid ? 'paid' : 'free'
  return analysisStatus.value[universityId]?.[key]
}

const isAnalyzing = (universityId, isPaid) => getStatus(universityId, isPaid)?.status === 'processing'
const isCompleted = (universityId, isPaid) => getStatus(universityId, isPaid)?.status === 'completed'
const isFailed = (universityId, isPaid) => getStatus(universityId, isPaid)?.status === 'failed'

// 버튼 텍스트 계산
const getButtonText = (universityId, isPaid = false) => {
  const statusData = getStatus(universityId, isPaid)
  const status = statusData?.status
  if (status === 'processing') return '분석 중...'
  if (status === 'failed') return '분석 실패 (재시도)'
  // completed 상태여도 원래 텍스트 유지 (클릭 시 선택지 제공)
  return isPaid ? 'AI 유료 분석' : '무료 분석'
}

// 버튼 비활성화 여부
const isButtonDisabled = (universityId, isPaid) => {
  const status = getStatus(universityId, isPaid)?.status
  return status === 'processing'
}

// 아이콘
const dropdownIcon = new URL('@/assets/icons/dropdown.svg', import.meta.url).href
const closeIcon = new URL('@/assets/icons/icon-close-card.svg', import.meta.url).href
const crownIcon = new URL('@/assets/icons/icon-crown.svg', import.meta.url).href
const arrowLeftIcon = new URL('@/assets/icons/arrow-left.svg', import.meta.url).href
const arrowRightIcon = new URL('@/assets/icons/arrow-right.svg', import.meta.url).href

// 로딩 상태
const loading = ref(false)

// 탭
const activeTab = ref('all')
const tabs = ref([
  { value: 'all', label: '전체' },
  { value: 'regular', label: '정시' },
  { value: 'early', label: '수시' }
])

// 필터
const selectedFilter = ref('가군')
const showFilterMenu = ref(false)
const filterOptions = ref(['가군', '나군', '다군'])

// 대학 데이터
const universities = ref([])

// 생기부 등록 여부
const hasStudentRecord = ref(false)

// 생기부 필요 모달 상태
const showRecordRequiredModal = ref(false)
const pendingAnalysisUniversity = ref(null)
const pendingAnalysisType = ref(null) // 'paid' | 'free'

// 기존 리포트 모달 상태 (중복 검사용)
const showExistingReportModal = ref(false)
const existingReportId = ref(null)
const existingReportUniversity = ref(null)

// API: 생기부 등록 여부 확인
const fetchStudentRecordStatus = async () => {
  try {
    const response = await api.get('/student-profile/records')
    if (response.data?.success) {
      // records 배열이 있고 길이가 0보다 크면 등록된 것으로 간주
      hasStudentRecord.value = (response.data.data.records?.length > 0)
    }
  } catch (err) {
    console.error('생기부 등록 상태 조회 실패:', err)
    hasStudentRecord.value = false
  }
}

// API: 목표대학 목록 조회
const fetchTargetUniversities = async () => {
  loading.value = true
  try {
    const response = await api.get('/target-universities')
    if (response.data?.success) {
      // API 데이터를 화면 표시용으로 변환
      universities.value = response.data.data.universities.map(u => ({
        id: u.id,
        name: u.universityName,
        department: u.department || '-',
        admissionType: u.admissionType || '-',
        capacity: u.capacity || '-',
        competitionRate: u.competitionRate || '-',
        type: u.admissionCategory === 'regular' ? 'regular' : 'early',
        group: u.group || '가군',
        admissionUrl: u.admissionUrl || null,
        requiresRecord: u.requiresRecord || false,
        admissionSubType: u.admissionSubType || null
      }))

      // 리포트 상태 조회
      await fetchReportStatuses()
    }
  } catch (err) {
    console.error('목표대학 목록 조회 실패:', err)
  } finally {
    loading.value = false
  }
}

// API: 목표대학별 리포트 상태 조회
const fetchReportStatuses = async () => {
  try {
    const response = await api.get('/ai-reports/status-by-target')
    if (response.data?.success) {
      const serverStatuses = response.data.data.statuses

      // 서버 상태와 로컬 상태를 병합 (로컬 processing 상태 유지)
      for (const [univId, serverStatus] of Object.entries(serverStatuses)) {
        const localStatus = analysisStatus.value[univId]

        // 로컬에 processing 상태가 있으면 서버 상태와 비교
        if (localStatus) {
          // paid 상태 병합
          if (localStatus.paid?.status === 'processing') {
            // 서버가 completed/failed 반환하면 업데이트, 아니면 로컬 유지
            if (serverStatus.paid?.status === 'completed' || serverStatus.paid?.status === 'failed') {
              analysisStatus.value[univId].paid = serverStatus.paid
            }
            // 서버가 processing이 아니면 로컬 processing 유지
          } else {
            analysisStatus.value[univId].paid = serverStatus.paid
          }

          // free 상태 병합
          if (localStatus.free?.status === 'processing') {
            if (serverStatus.free?.status === 'completed' || serverStatus.free?.status === 'failed') {
              analysisStatus.value[univId].free = serverStatus.free
            }
          } else {
            analysisStatus.value[univId].free = serverStatus.free
          }
        } else {
          // 로컬에 없으면 서버 상태 그대로 사용
          analysisStatus.value[univId] = serverStatus
        }
      }

      // 분석 중인 리포트가 있으면 폴링 시작
      if (hasProcessingReports.value) {
        startPolling()
      }
    }
  } catch (err) {
    console.error('리포트 상태 조회 실패:', err)
  }
}

// 필터링된 대학 목록
const filteredUniversities = computed(() => {
  let filtered = universities.value

  // 탭 필터링
  if (activeTab.value !== 'all') {
    filtered = filtered.filter(u => u.type === activeTab.value)
  }

  // 군 필터링 (전체가 아닐 경우)
  // filtered = filtered.filter(u => u.group === selectedFilter.value)

  return filtered
})

// 필터 토글
const toggleFilter = () => {
  showFilterMenu.value = !showFilterMenu.value
}

// 필터 선택
const selectFilter = (filter) => {
  selectedFilter.value = filter
  showFilterMenu.value = false
}

// 대학 삭제
const removeUniversity = async (id) => {
  if (!confirm('이 대학을 목록에서 삭제하시겠습니까?')) return

  try {
    const response = await api.delete(`/target-universities/${id}`)
    if (response.data?.success) {
      universities.value = universities.value.filter(u => u.id !== id)
    }
  } catch (err) {
    console.error('대학 삭제 실패:', err)
    alert('삭제에 실패했습니다. 다시 시도해주세요.')
  }
}

// 입학처 이동
const goToAdmission = (university) => {
  if (university.admissionUrl) {
    window.open(university.admissionUrl, '_blank')
  } else {
    alert('입학처 URL이 등록되지 않았습니다.')
  }
}

// 분석 처리 중 상태
const analyzing = ref(false)

// 상태 업데이트 헬퍼
const updateStatus = (universityId, isPaid, statusData) => {
  const key = isPaid ? 'paid' : 'free'
  if (!analysisStatus.value[universityId]) {
    analysisStatus.value[universityId] = {}
  }
  analysisStatus.value[universityId][key] = statusData
}

// 유료 분석
const handlePaidAnalysis = async (university) => {
  const status = getStatus(university.id, true)

  // 이미 분석 중이면 무시
  if (status?.status === 'processing') return

  // 생기부 필요 전형인데 생기부가 등록되지 않은 경우 모달 표시
  if (university.requiresRecord && !hasStudentRecord.value) {
    pendingAnalysisUniversity.value = university
    pendingAnalysisType.value = 'paid'
    showRecordRequiredModal.value = true
    return
  }

  // 완료된 분석이 있으면 선택지 제공
  if (status?.status === 'completed' && status.reportId) {
    const reanalyze = confirm('이미 분석한 리포트가 있습니다.\n다시 분석하시겠습니까?\n\n[확인] 다시 분석\n[취소] 기존 리포트 보기')
    if (!reanalyze) {
      // 기존 리포트로 이동
      router.push(`/analysis-report/intro?reportId=${status.reportId}`)
      return
    }
    // 재분석 진행 (아래 코드로 계속)
  }

  try {
    // 리포트 생성 API 호출 (유료)
    const requestData = {
      universityId: university.id,
      isPaid: true
    }
    console.log('=== 유료 분석 요청 ===')
    console.log('요청 데이터:', requestData)
    console.log('대학 정보:', university)

    const response = await api.post('/ai-reports', requestData)

    if (response.data.success) {
      const data = response.data.data

      // 중복 검사: 기존 리포트가 있는 경우
      if (data.isExisting) {
        existingReportId.value = data.id
        existingReportUniversity.value = university
        showExistingReportModal.value = true
        return
      }

      // 새 분석 시작
      updateStatus(university.id, true, { status: 'processing', reportId: data.id })
      startPolling() // 상태 폴링 시작
      // 분석 완료 알림은 백엔드에서 비동기로 처리
      alert('AI 분석이 시작되었습니다. 약 3~4분 소요됩니다. 완료 시 알림으로 안내드립니다.')
      // 헤더 알림 배지 업데이트
      window.dispatchEvent(new CustomEvent('notification-created'))
    }
  } catch (error) {
    console.error('유료 분석 요청 실패:', error)
    updateStatus(university.id, true, { status: 'failed' })
    const errorMessage = error.response?.data?.error?.message || '분석 요청에 실패했습니다. 다시 시도해주세요.'
    alert(errorMessage)
  }
}

// 무료 분석
const handleFreeAnalysis = async (university) => {
  const status = getStatus(university.id, false)

  // 이미 분석 중이면 무시
  if (status?.status === 'processing') return

  // 생기부 필요 전형인데 생기부가 등록되지 않은 경우 모달 표시
  if (university.requiresRecord && !hasStudentRecord.value) {
    pendingAnalysisUniversity.value = university
    pendingAnalysisType.value = 'free'
    showRecordRequiredModal.value = true
    return
  }

  // 완료된 분석이 있으면 선택지 제공
  if (status?.status === 'completed' && status.reportId) {
    const reanalyze = confirm('이미 분석한 리포트가 있습니다.\n다시 분석하시겠습니까?\n\n[확인] 다시 분석\n[취소] 기존 리포트 보기')
    if (!reanalyze) {
      // 기존 리포트로 이동
      router.push(`/analysis-report/intro?reportId=${status.reportId}`)
      return
    }
    // 재분석 진행 (아래 코드로 계속)
  }

  try {
    // 리포트 생성 API 호출 (무료)
    const requestData = {
      universityId: university.id,
      isPaid: false
    }
    console.log('=== 무료 분석 요청 ===')
    console.log('요청 데이터:', requestData)
    console.log('대학 정보:', university)

    const response = await api.post('/ai-reports', requestData)

    if (response.data.success) {
      const data = response.data.data

      // 중복 검사: 기존 리포트가 있는 경우
      if (data.isExisting) {
        existingReportId.value = data.id
        existingReportUniversity.value = university
        showExistingReportModal.value = true
        return
      }

      // 새 분석 시작
      updateStatus(university.id, false, { status: 'processing', reportId: data.id })
      startPolling() // 상태 폴링 시작
      // 분석 완료 알림은 백엔드에서 비동기로 처리
      alert('무료 AI 분석이 시작되었습니다. 약 3~4분 소요됩니다. 완료 시 알림으로 안내드립니다.')
      // 헤더 알림 배지 업데이트
      window.dispatchEvent(new CustomEvent('notification-created'))
    }
  } catch (error) {
    console.error('무료 분석 요청 실패:', error)
    updateStatus(university.id, false, { status: 'failed' })
    const errorMessage = error.response?.data?.error?.message || '분석 요청에 실패했습니다. 다시 시도해주세요.'
    alert(errorMessage)
  }
}

// 이전/다음 버튼
const goToPrevious = () => {
  router.push('/ai/target-university-selection')
}

const goToNext = () => {
  router.push('/analysis-report/intro')
}

// 생기부 필요 모달 닫기
const handleCloseModal = () => {
  showRecordRequiredModal.value = false
  pendingAnalysisUniversity.value = null
  pendingAnalysisType.value = null
}

// 생기부 등록 페이지로 이동
const handleGoToRecordRegister = () => {
  // 모달 닫기
  showRecordRequiredModal.value = false
  // 생기부 등록이 필요하다는 플래그 저장
  localStorage.setItem('needsRecordTab', 'true')
  // 정시 실기전형의 경우 성적입력 페이지로 이동
  router.push('/ai/student-record-register?type=regular&subType=practical')
}

// 기존 리포트 모달 닫기
const closeExistingModal = () => {
  showExistingReportModal.value = false
  existingReportId.value = null
  existingReportUniversity.value = null
}

// 기존 리포트로 이동
const goToExistingReport = () => {
  router.push(`/analysis-report/intro?reportId=${existingReportId.value}`)
  closeExistingModal()
}

// 외부 클릭 감지
const handleClickOutside = (event) => {
  const filterDropdown = document.querySelector('.filter-dropdown')
  if (filterDropdown && !filterDropdown.contains(event.target)) {
    showFilterMenu.value = false
  }
}

// 분석 중인 리포트가 있는지 확인
const hasProcessingReports = computed(() => {
  return Object.values(analysisStatus.value).some(status =>
    status?.free?.status === 'processing' || status?.paid?.status === 'processing'
  )
})

// 상태 폴링 (분석 중인 리포트가 있을 때만)
let pollingInterval = null

const startPolling = () => {
  if (pollingInterval) return
  pollingInterval = setInterval(async () => {
    if (hasProcessingReports.value) {
      await fetchReportStatuses()
    } else {
      stopPolling()
    }
  }, 5000) // 5초마다 상태 확인
}

const stopPolling = () => {
  if (pollingInterval) {
    clearInterval(pollingInterval)
    pollingInterval = null
  }
}

onMounted(() => {
  document.addEventListener('click', handleClickOutside)
  fetchTargetUniversities()
  fetchStudentRecordStatus()
})

onUnmounted(() => {
  document.removeEventListener('click', handleClickOutside)
  stopPolling()
})
</script>

<style scoped>
/* Section Header */
.section-header {
  border-bottom: 1px solid #e8e8e8;
  padding: 10px 0;
}

.section-title {
  font-family: 'Pretendard', sans-serif;
  font-weight: 600;
  font-size: 20px;
  line-height: 1;
  letter-spacing: -0.8px;
  color: #0f0f0f;
  margin: 0;
}

/* Tab & Filter */
.tab-filter-container {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.tabs {
  display: flex;
  gap: 10px;
}

.tab-item {
  background-color: #f9f9f9;
  border: none;
  border-radius: 99px;
  padding: 0 24px;
  height: 40px;
  min-width: 56px;
  font-family: 'Pretendard', sans-serif;
  font-weight: 500;
  font-size: 18px;
  line-height: 1;
  letter-spacing: -0.72px;
  color: #1e2124;
  cursor: pointer;
  transition: all 0.2s;
}

.tab-item.active {
  background-color: #1144ff;
  color: #ffffff;
  font-weight: 600;
}

.filter-dropdown {
  position: relative;
  background-color: #ffffff;
  border: 1px solid #c2c2c2;
  border-radius: 6px;
  box-shadow: 0px 2px 2px 0px rgba(134, 134, 150, 0.1);
  padding: 16px 20px;
  height: 48px;
  width: 120px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  cursor: pointer;
}

.filter-text {
  font-family: 'Pretendard', sans-serif;
  font-weight: 600;
  font-size: 16px;
  line-height: 1;
  letter-spacing: -0.64px;
  color: #0f0f0f;
  white-space: nowrap;
}

.dropdown-icon {
  width: 24px;
  height: 24px;
}

.filter-menu {
  position: absolute;
  top: calc(100% + 8px);
  left: 0;
  right: 0;
  background-color: #ffffff;
  border: 1px solid #e8e8e8;
  border-radius: 12px;
  padding: 8px;
  box-shadow: 0px 8px 16px rgba(0, 0, 0, 0.1);
  z-index: 10;
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.filter-option {
  background: none;
  border: none;
  padding: 10px 12px;
  font-family: 'Pretendard', sans-serif;
  font-weight: 500;
  font-size: 15px;
  line-height: 1;
  letter-spacing: -0.6px;
  color: #585858;
  text-align: left;
  cursor: pointer;
  border-radius: 8px;
  transition: background-color 0.2s, color 0.2s;
}

.filter-option:hover {
  background-color: #f7f8fb;
  color: #1144ff;
}

.filter-option.active {
  color: #1144ff;
  font-weight: 600;
}

/* University Cards */
.university-cards {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 40px;
}

.university-card {
  background-color: #f7f8fb;
  border: 1px solid #ececff;
  border-radius: 12px;
  padding: 24px;
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.card-header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
}

.university-info {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.university-name {
  font-family: 'Pretendard', sans-serif;
  font-weight: 500;
  font-size: 20px;
  line-height: 1;
  letter-spacing: -0.8px;
  color: #000000;
  margin: 0;
}

.department-name {
  font-family: 'Pretendard', sans-serif;
  font-weight: 500;
  font-size: 16px;
  line-height: 1;
  letter-spacing: -0.64px;
  color: #8a8a8a;
  margin: 0;
}

.close-btn {
  background: none;
  border: none;
  padding: 0;
  cursor: pointer;
}

.close-icon {
  width: 40px;
  height: 40px;
}

.header-actions {
  display: flex;
  align-items: center;
  gap: 8px;
}

.admission-badge {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 8px 16px;
  border-radius: 4px;
  font-family: 'Inter', 'Pretendard', sans-serif;
  font-weight: 500;
  font-size: 20px;
  line-height: 1;
  letter-spacing: -0.8px;
}

.admission-badge.early {
  background-color: #BEC3FC;
  color: #504FFB;
}

.admission-badge.regular {
  background-color: #FF6B6B;
  color: #FFFFFF;
}

.card-details {
  display: flex;
  align-items: center;
  gap: 10px;
}

.detail-item {
  font-family: 'Pretendard', sans-serif;
  font-weight: 400;
  font-size: 16px;
  line-height: 1;
  letter-spacing: -0.64px;
  color: #8a8a8a;
  white-space: nowrap;
}

.divider {
  width: 0;
  height: 14px;
  border-left: 1px solid #e8e8e8;
}

.admission-link {
  background: none;
  border: none;
  padding: 0;
  font-family: 'Pretendard', sans-serif;
  font-weight: 500;
  font-size: 14px;
  line-height: 1;
  letter-spacing: -0.56px;
  color: #8a8a8a;
  text-decoration: underline;
  cursor: pointer;
  text-align: left;
  transition: color 0.2s;
}

.admission-link:hover {
  color: #1144ff;
}

.card-actions {
  display: flex;
  gap: 4px;
}

.btn-analysis {
  flex: 1;
  height: 48px;
  border-radius: 4px;
  padding: 10px 20px;
  font-family: 'Pretendard', sans-serif;
  font-weight: 500;
  font-size: 16px;
  line-height: 1;
  letter-spacing: -0.64px;
  text-align: center;
  cursor: pointer;
  transition: all 0.2s;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  border: none;
  outline: none;
}

.btn-analysis.paid {
  background-color: #5352e8;
  border: none;
  color: #ffffff;
}

.btn-analysis.paid:hover {
  background-color: #4342d7;
}

.btn-analysis.free {
  background-color: transparent;
  border: none;
  box-shadow: inset 0 0 0 1px #5352e8;
  color: #5352e8;
}

.btn-analysis.free:hover {
  background-color: #f7f8fb;
}

.btn-analysis.disabled,
.btn-analysis:disabled {
  background-color: #c2c2c2;
  color: #ffffff;
  cursor: not-allowed;
  box-shadow: none;
}

.btn-analysis.disabled:hover,
.btn-analysis:disabled:hover {
  background-color: #c2c2c2;
}

.btn-analysis.completed {
  background-color: #10b981;
  color: #ffffff;
  box-shadow: none;
  cursor: pointer;
}

.btn-analysis.completed:hover {
  background-color: #059669;
}

.btn-analysis.failed {
  background-color: #ef4444;
  color: #ffffff;
  box-shadow: none;
  cursor: pointer;
}

.btn-analysis.failed:hover {
  background-color: #dc2626;
}

.crown-icon {
  width: 20px;
  height: 20px;
}

/* Navigation Buttons */
.nav-btn-wrapper {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.navigation-btn {
  background-color: #FFFFFF !important;
}

/* Loading & Empty State */
.loading-state,
.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 80px 20px;
  background-color: #f7f8fb;
  border-radius: 12px;
}

.loading-state p {
  font-family: 'Pretendard', sans-serif;
  font-weight: 500;
  font-size: 18px;
  color: #8a8a8a;
  margin: 0;
}

.empty-title {
  font-family: 'Pretendard', sans-serif;
  font-weight: 600;
  font-size: 20px;
  color: #585858;
  margin: 0 0 10px 0;
}

.empty-desc {
  font-family: 'Pretendard', sans-serif;
  font-weight: 400;
  font-size: 16px;
  color: #8a8a8a;
  margin: 0;
}

/* Mobile Responsive */
@media (max-width: 768px) {
  /* Page Top Margin */
  .section-header {
    padding: 10px 0;
  }

  .university-cards {
    grid-template-columns: 1fr;
    gap: 20px;
  }

  .section-title {
    font-size: 24px;
    font-style: normal;
    font-weight: 600;
    line-height: 130%; /* 31.2px */
    letter-spacing: -0.96px;
  }

  /* Tab & Filter */
  .tab-filter-container {
    align-items: flex-start;
    gap: 12px;
  }

  .tabs {
    width: 100%;
    gap: 8px;
  }

  .tab-item {
    min-width: 0;
    padding: 0 24px;
    height: 36px;
    font-size: 16px;
    letter-spacing: -0.64px;
  }

  .filter-dropdown {
    padding: 12px 16px;
    height: 44px;
  }

  .filter-text {
    font-size: 15px;
    letter-spacing: -0.6px;
  }

  .dropdown-icon {
    width: 20px;
    height: 20px;
  }

  /* University Cards */
  .university-cards {
    gap: 20px;
  }

  .university-card {
    width: 100%;
    padding: 24px;
    gap: 24px;
  }

  .university-name {
    font-size: 20px;
    letter-spacing: -0.8px;
  }

  .department-name {
    font-size: 16px;
    letter-spacing: -0.64px;
  }

  .close-icon {
    width: 32px;
    height: 32px;
  }

  .admission-badge {
    padding: 6px 12px;
    font-size: 16px;
  }

  .detail-item {
    font-size: 16px;
    letter-spacing: -0.64px;
  }

  .divider {
    height: 14px;
  }

  .admission-link {
    font-size: 14px;
    letter-spacing: -0.56px;
  }

  .card-actions {
    gap: 4px;
  }

  .btn-analysis {
    height: 48px;
    font-size: 16px;
    letter-spacing: -0.64px;
    padding: 10px 20px;
  }

  .crown-icon {
    width: 18px;
    height: 18px;
  }

  /* Navigation Buttons */
  .nav-btn-wrapper {
    gap: 12px;
  }
}

/* Modal Styles */
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
}

.modal-content {
  background-color: #ffffff;
  border-radius: 16px;
  padding: 40px;
  max-width: 480px;
  width: 90%;
  box-shadow: 0 20px 40px rgba(0, 0, 0, 0.2);
}

.modal-body {
  margin-bottom: 32px;
}

.modal-text {
  font-family: 'Pretendard', sans-serif;
  font-weight: 500;
  font-size: 18px;
  line-height: 1.6;
  letter-spacing: -0.72px;
  color: #1e2124;
  text-align: center;
  margin: 0;
}

.modal-actions {
  display: flex;
  gap: 12px;
  justify-content: center;
}

.modal-btn {
  flex: 1;
  height: 52px;
  border-radius: 8px;
  font-family: 'Pretendard', sans-serif;
  font-weight: 600;
  font-size: 16px;
  letter-spacing: -0.64px;
  cursor: pointer;
  transition: all 0.2s;
}

.modal-btn-secondary {
  background-color: #f5f5f5;
  border: none;
  color: #585858;
}

.modal-btn-secondary:hover {
  background-color: #e8e8e8;
}

.modal-btn-primary {
  background-color: #1144ff;
  border: none;
  color: #ffffff;
}

.modal-btn-primary:hover {
  background-color: #0033dd;
}

@media (max-width: 768px) {
  .modal-content {
    padding: 24px;
    margin: 20px;
  }

  .modal-text {
    font-size: 16px;
  }

  .modal-btn {
    height: 48px;
    font-size: 15px;
  }
}
</style>

