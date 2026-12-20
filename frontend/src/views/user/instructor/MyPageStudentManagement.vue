<template>
  <div class="student-management">
    <!-- Page Header -->
    <div class="page-header">
      <h1 class="page-title">학생 관리</h1>
    </div>

    <!-- Statistics Cards -->
    <div class="stats-cards">
      <div class="stat-card">
        <div class="stat-card-content">
          <div class="stat-icon-wrapper">
            <img src="@/assets/icons/현재수강생.svg" alt="진행중인 수강생" />
          </div>
          <div class="stat-info">
            <p class="stat-label">진행중 수강생</p>
            <p class="stat-value">{{ stats.inProgress }}명</p>
          </div>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-card-content">
          <div class="stat-icon-wrapper">
            <img src="@/assets/icons/대기수강생.svg" alt="첫 수업 예정 수강생" />
          </div>
          <div class="stat-info">
            <p class="stat-label">첫 수업 예정 수강생</p>
            <p class="stat-value">{{ stats.matched }}명</p>
          </div>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-card-content">
          <div class="stat-icon-wrapper">
            <img src="@/assets/icons/종료수강생.svg" alt="종료 수강생" />
          </div>
          <div class="stat-info">
            <p class="stat-label">종료 수강생</p>
            <p class="stat-value">{{ stats.completed }}명</p>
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
            <span class="date-placeholder">{{ startDate ? formatDate(startDate) : '시작일' }}</span>
            <img src="@/assets/icons/calendar.svg" alt="calendar" />
          </div>
          <span class="date-separator">~</span>
          <div class="date-input" @click="openDatePicker('end')">
            <span class="date-placeholder">{{ endDate ? formatDate(endDate) : '종료일' }}</span>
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
        <input type="text" class="search-input" placeholder="검색어" v-model="searchQuery" />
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

    <!-- In Progress Students Section -->
    <div class="student-section">
      <h3 class="section-title">진행중인 수강생</h3>

      <!-- Empty State -->
      <div v-if="!loading && inProgressStudents.length === 0" class="empty-state">
        <p class="empty-state__message">진행중인 수강생이 없습니다.</p>
      </div>

      <!-- Student Cards -->
      <div
        v-for="student in inProgressStudents"
        :key="student.id"
        class="student-card"
      >
        <div class="student-header" @click="toggleStudent(student.id)">
          <div class="student-info-wrapper">
            <div class="student-name-group">
              <span class="student-badge">학생</span>
              <p class="student-name">{{ student.name }}</p>
              <p class="student-nickname">{{ student.nickname }}</p>
            </div>
            <div class="student-details">
              <span class="detail-text">{{ student.school }}</span>
              <span class="detail-dot"></span>
              <span class="detail-text">{{ student.schoolType }}</span>
              <span class="detail-dot"></span>
              <span class="detail-text">{{ student.enrollmentYear }}년 입학</span>
              <span class="detail-dot"></span>
              <span class="detail-text">{{ student.grade }}학년</span>
              <Button
                :padding="'10px 18px'"
                :fontSize="16"
                :fontWeight="600"
                :textColor="'#1144FF'"
                :backgroundColor="'#FFFFFF'"
                :borderStyle="'solid'"
                :borderColor="'#1144FF'"
                @click.stop="handleChat(student.id)"
                class="header-chat-button"
              >
                채팅하기
              </Button>
            </div>
          </div>
          <svg
            class="toggle-icon"
            :class="{ 'toggle-icon--expanded': expandedStudents[student.id] }"
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
          >
            <path d="M15 12.5L10 7.5L5 12.5" stroke="#0F0F0F" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
          </svg>
        </div>

        <div v-if="expandedStudents[student.id]" class="student-content">
          <!-- Course Card -->
          <div class="course-card-wrapper">
            <div class="course-card">
              <div class="course-thumbnail">
                <img :src="student.classThumbnail || '/src/assets/placeholder.svg'" alt="강의 썸네일" />
              </div>
              <div class="course-info">
                <p class="course-title">{{ student.className }}</p>
                <div class="course-schedule">
                  <span class="schedule-label">강의 일정</span>
                  <span class="schedule-time">{{ student.schedule }}</span>
                </div>
                <div class="progress-section">
                  <div class="progress-label-wrapper">
                    <span class="progress-label">진행 횟수</span>
                    <span class="progress-count">{{ student.completedSessions }}/{{ student.totalSessions }}</span>
                  </div>
                  <div class="progress-bar-wrapper">
                    <div class="progress-bar" :style="{ width: (student.totalSessions > 0 ? (student.completedSessions / student.totalSessions) * 100 : 0) + '%' }"></div>
                  </div>
                </div>
              </div>
              <div class="course-actions">
                <Button
                  :padding="'10px 42px'"
                  :fontSize="16"
                  :fontWeight="600"
                  :textColor="'#1144FF'"
                  :backgroundColor="'#FFFFFF'"
                  :borderStyle="'solid'"
                  :borderColor="'#1144FF'"
                  @click="handleChat(student.id)"
                >
                  채팅하기
                </Button>
              </div>
            </div>
          </div>

          <!-- Discord Link Section -->
          <div class="discord-section">
            <p class="discord-title">매칭된 수업 영상 링크</p>
            <div class="discord-input-wrapper">
              <input
                type="text"
                class="discord-input"
                v-model="student.discordLink"
              />
              <Button
                :padding="'18px 56px'"
                :fontSize="16"
                :fontWeight="600"
                :textColor="'#FFFFFF'"
                :backgroundColor="'#1144FF'"
                :borderRadius="'6px'"
                @click="handleSaveLink(student.id, student.discordLink)"
              >
                저장
              </Button>
            </div>
          </div>

          <!-- Action Buttons -->
          <div class="action-buttons">
            <Button
              :padding="'8px 18px'"
              :gap="4"
              :fontSize="18"
              :fontWeight="600"
              :textColor="'#1144FF'"
              :backgroundColor="'#E3E9FF'"
              :borderRadius="'6px'"
              :iconType="'chevron'"
              :iconPosition="'right'"
              :iconColor="'primary'"
              @click="handleViewGrades(student.studentId)"
            >
              성적보기
            </Button>
            <Button
              :padding="'8px 16px'"
              :gap="4"
              :fontSize="18"
              :fontWeight="600"
              :textColor="'#FFFFFF'"
              :backgroundColor="'#504FFB'"
              :borderRadius="'5px'"
              :iconType="'chevron'"
              :iconPosition="'right'"
              :iconColor="'white'"
              @click="handleAIReport(student.studentId)"
            >
              AI 분석 리포트
            </Button>
          </div>
        </div>
      </div>
    </div>

    <!-- Matched Students Section (첫 수업 예정) -->
    <div class="student-section">
      <h3 class="section-title">첫 수업 예정</h3>

      <!-- Empty State -->
      <div v-if="!loading && matchedStudents.length === 0" class="empty-state">
        <p class="empty-state__message">첫 수업 예정인 학생이 없습니다.</p>
      </div>

      <!-- Student Cards -->
      <div
        v-for="student in matchedStudents"
        :key="student.id"
        class="student-card"
      >
        <div class="student-header" @click="toggleStudent(student.id)">
          <div class="student-info-wrapper">
            <div class="student-name-group">
              <span class="student-badge">학생</span>
              <p class="student-name">{{ student.name }}</p>
              <p class="student-nickname">{{ student.nickname }}</p>
            </div>
            <div class="student-details">
              <span class="detail-text">{{ student.school }}</span>
              <span class="detail-dot"></span>
              <span class="detail-text">{{ student.schoolType }}</span>
              <span class="detail-dot"></span>
              <span class="detail-text">{{ student.enrollmentYear }}년 입학</span>
              <span class="detail-dot"></span>
              <span class="detail-text">{{ student.grade }}학년</span>
            </div>
          </div>
          <svg
            class="toggle-icon"
            :class="{ 'toggle-icon--expanded': expandedStudents[student.id] }"
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
          >
            <path d="M15 12.5L10 7.5L5 12.5" stroke="#0F0F0F" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
          </svg>
        </div>

        <div v-if="expandedStudents[student.id]" class="student-content">
          <!-- Course Card -->
          <div class="course-card-wrapper">
            <div class="course-card">
              <div class="course-thumbnail">
                <img :src="student.classThumbnail || '/src/assets/placeholder.svg'" alt="강의 썸네일" />
              </div>
              <div class="course-info">
                <p class="course-title">{{ student.className }}</p>
                <div class="course-schedule">
                  <span class="schedule-label">강의 일정</span>
                  <span class="schedule-time">{{ student.schedule }}</span>
                </div>
                <div class="progress-section">
                  <div class="progress-label-wrapper">
                    <span class="progress-label">진행 횟수</span>
                    <span class="progress-count">{{ student.completedSessions }}/{{ student.totalSessions }}</span>
                  </div>
                  <div class="progress-bar-wrapper">
                    <div class="progress-bar" :style="{ width: (student.totalSessions > 0 ? (student.completedSessions / student.totalSessions) * 100 : 0) + '%' }"></div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- Discord Link Section -->
          <div class="discord-section">
            <p class="discord-title">매칭된 수업 영상 링크</p>
            <div class="discord-input-wrapper">
              <input
                type="text"
                class="discord-input"
                placeholder="디스코드 링크를 입력해주세요."
                v-model="student.discordLink"
              />
              <Button
                :padding="'18px 56px'"
                :fontSize="16"
                :fontWeight="600"
                :textColor="'#FFFFFF'"
                :backgroundColor="'#1144FF'"
                :borderRadius="'6px'"
                @click="handleSaveLink(student.id, student.discordLink)"
              >
                저장
              </Button>
            </div>
          </div>

          <!-- Action Buttons -->
          <div class="action-buttons">
            <Button
              :padding="'7px 18px 7px 18px'"
              :fontSize="18"
              :fontWeight="600"
              :textColor="'#1144FF'"
              :backgroundColor="'#E3E9FF'"
              :borderRadius="'6px'"
              :iconType="'chevron'"
              :iconPosition="'right'"
              :iconColor="'primary'"
              @click="handleViewGrades(student.studentId)"
            >
              성적보기
            </Button>
            <Button
              :padding="'8px 18px 8px 18px'"
              :fontSize="18"
              :fontWeight="600"
              :textColor="'#FFFFFF'"
              :backgroundColor="'#504FFB'"
              :borderRadius="'5px'"
              :iconType="'chevron'"
              :iconPosition="'right'"
              :iconColor="'white'"
              @click="handleAIReport(student.studentId)"
            >
              AI 분석 리포트
            </Button>
          </div>
        </div>
      </div>
    </div>

    <!-- Completed Students Section -->
    <div class="student-section">
      <h3 class="section-title">종료된 수강생</h3>

      <!-- Empty State -->
      <div v-if="!loading && completedStudents.length === 0" class="empty-state">
        <p class="empty-state__message">종료된 수강생이 없습니다.</p>
      </div>

      <!-- Student Cards -->
      <div
        v-for="student in completedStudents"
        :key="student.id"
        class="student-card"
      >
        <div class="student-header" @click="toggleStudent(student.id)">
          <div class="student-info-wrapper">
            <div class="student-name-group">
              <span class="student-badge">학생</span>
              <p class="student-name">{{ student.name }}</p>
              <p class="student-nickname">{{ student.nickname }}</p>
            </div>
            <div class="student-details">
              <span class="detail-text">{{ student.school }}</span>
              <span class="detail-dot"></span>
              <span class="detail-text">{{ student.schoolType }}</span>
              <span class="detail-dot"></span>
              <span class="detail-text">{{ student.enrollmentYear }}년 입학</span>
              <span class="detail-dot"></span>
              <span class="detail-text">{{ student.grade }}학년</span>
            </div>
          </div>
          <svg
            class="toggle-icon"
            :class="{ 'toggle-icon--expanded': expandedStudents[student.id] }"
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
          >
            <path d="M15 12.5L10 7.5L5 12.5" stroke="#0F0F0F" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
          </svg>
        </div>

        <div v-if="expandedStudents[student.id]" class="student-content">
          <!-- Course Card -->
          <div class="course-card-wrapper">
            <div class="course-card">
              <div class="course-thumbnail">
                <img :src="student.classThumbnail || '/src/assets/placeholder.svg'" alt="강의 썸네일" />
              </div>
              <div class="course-info">
                <p class="course-title">{{ student.className }}</p>
                <div class="course-schedule">
                  <span class="schedule-label">강의 일정</span>
                  <span class="schedule-time">{{ student.schedule }}</span>
                </div>
                <div class="progress-section">
                  <div class="progress-label-wrapper">
                    <span class="progress-label">진행 횟수</span>
                    <span class="progress-count">{{ student.completedSessions }}/{{ student.totalSessions }}</span>
                  </div>
                  <div class="progress-bar-wrapper">
                    <div class="progress-bar progress-bar--complete" :style="{ width: (student.totalSessions > 0 ? (student.completedSessions / student.totalSessions) * 100 : 0) + '%' }"></div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>


    <!-- Date Pickers -->
    <DatePicker
      v-model="showStartDatePicker"
      @select="handleStartDateSelect"
    />
    <DatePicker
      v-model="showEndDatePicker"
      @select="handleEndDateSelect"
    />
    <!-- Month Picker -->
    <DatePicker
      v-model="showMonthPickerModal"
      :month-only="true"
      @selectMonth="handleMonthSelect"
    />
  </div>
</template>

<script setup>
import Button from '@/components/common/Button.vue'
import DatePicker from '@/components/common/DatePicker.vue'
import { ref, onMounted, computed } from 'vue'
import { useRouter } from 'vue-router'
import api from '@/utils/api'

const router = useRouter()

const loading = ref(false)

// Search query
const searchQuery = ref('')

// Discord links
const discordLink = ref('')
const discordLinkWaiting = ref('')

// 학생 데이터
const students = ref([])

// 통계
const stats = ref({
  inProgress: 0,
  matched: 0,
  completed: 0
})

// Expanded students state
const expandedStudents = ref({})

// 학생 목록 조회
const fetchStudents = async () => {
  loading.value = true
  try {
    // 날짜 필터 파라미터 구성
    const params = {}
    if (startDate.value) {
      params.startDate = startDate.value.toISOString()
    }
    if (endDate.value) {
      params.endDate = endDate.value.toISOString()
    }

    const response = await api.get('/instructors/me/students', { params })
    if (response.data?.data) {
      const data = response.data.data
      students.value = (data.students || []).map((s) => ({
        id: s.id,
        studentId: s.student?.id,
        name: s.student?.name || '',
        nickname: s.student?.nickname || '',
        profileImage: s.student?.profileImage || '',
        school: s.student?.school || '',
        schoolType: s.student?.schoolType || '',
        enrollmentYear: s.student?.enrollmentYear || '',
        grade: s.student?.grade || '',
        status: s.status,
        className: s.class?.title || '',
        classThumbnail: s.class?.thumbnail || '',
        schedule: s.schedule || '',
        completedSessions: s.completedSessions || 0,
        totalSessions: s.totalSessions || 0,
        discordLink: s.discordLink || ''
      }))

      // 통계 계산
      stats.value = {
        inProgress: students.value.filter(s => s.status === 'in_progress').length,
        matched: students.value.filter(s => s.status === 'matched').length,
        completed: students.value.filter(s => s.status === 'completed').length
      }

    }
  } catch (err) {
    console.error('학생 목록 조회 실패:', err)
  } finally {
    loading.value = false
  }
}

// 상태별 학생 목록
const inProgressStudents = computed(() =>
  students.value.filter(s => s.status === 'in_progress')
)

const matchedStudents = computed(() =>
  students.value.filter(s => s.status === 'matched')
)

const completedStudents = computed(() =>
  students.value.filter(s => s.status === 'completed')
)

onMounted(() => {
  fetchStudents()
})

// 기간 필터 상태
const periodFilter = ref('all')

// Date picker state
const showStartDatePicker = ref(false)
const showEndDatePicker = ref(false)
const startDate = ref(null)
const endDate = ref(null)

// Month picker state
const showMonthPickerModal = ref(false)
const selectedMonth = ref(null)

// Toggle student card
const toggleStudent = (id) => {
  expandedStudents.value[id] = !expandedStudents.value[id]
}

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
}

const handleEndDateSelect = (date) => {
  endDate.value = date
}

// Period filter change handler
const onPeriodFilterChange = () => {
  const filter = periodFilter.value

  if (filter === 'all') {
    startDate.value = null
    endDate.value = null
    selectedMonth.value = null
    fetchStudents()
  } else if (filter === '3months') {
    const now = new Date()
    endDate.value = now
    startDate.value = new Date(now.getFullYear(), now.getMonth() - 3, now.getDate())
    selectedMonth.value = null
    fetchStudents()
  } else if (filter === 'custom') {
    selectedMonth.value = null
    // 직접설정은 날짜 선택 후 검색 버튼 클릭 시 조회
  } else if (filter === 'monthly') {
    startDate.value = null
    endDate.value = null
    // 월별은 월 선택 후 조회
  }
}

// Month picker functions
const openMonthPicker = () => {
  showMonthPickerModal.value = true
}

const handleMonthSelect = ({ year, month }) => {
  selectedMonth.value = { year, month }
  startDate.value = new Date(year, month - 1, 1)
  endDate.value = new Date(year, month, 0)
  fetchStudents()
}

// Format date
const formatDate = (date) => {
  if (!date) return ''
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}.${month}.${day}`
}

// Handler functions
const handleSearch = () => {
  fetchStudents()
}

const handleChat = async (bookingId) => {
  if (!bookingId) return

  try {
    // 대화방 목록 조회
    const response = await api.get('/chat/conversations')
    const conversations = response.data.data || []

    // 해당 booking의 대화방 찾기
    const conversation = conversations.find(c => c.bookingId === bookingId)

    if (conversation) {
      // 대화방이 존재하면 해당 대화방으로 이동
      router.push(`/chat/${conversation.id}`)
    } else {
      // 대화방이 없으면 채팅 목록 페이지로 이동 (빈 목록 표시)
      router.push('/chat')
    }
  } catch (error) {
    console.error('채팅방 열기 실패:', error)
    // 에러 발생 시에도 채팅 페이지로 이동
    router.push('/chat')
  }
}

const handleSaveLink = async (bookingId, link) => {
  try {
    await api.patch(`/instructors/me/bookings/${bookingId}/discord-link`, { discordLink: link })
    alert('디스코드 링크가 저장되었습니다.')
    await fetchStudents() // 데이터 새로고침
  } catch (err) {
    console.error('디스코드 링크 저장 실패:', err)
    alert('디스코드 링크 저장에 실패했습니다.')
  }
}

const handleViewGrades = (studentId) => {
  router.push(`/instructor/mypage/students/${studentId}/records`)
}

const handleAIReport = (studentId) => {
  router.push(`/instructor/mypage/students/${studentId}/reports`)
}
</script>

<style scoped>
.student-management {
  display: flex;
  flex-direction: column;
  gap: 40px;
  width: 100%;
}

/* Page Header */
.page-header {
  padding: 20px 0;
  border-bottom: 1px solid #E8E8E8;
}

.page-title {
  font-size: 36px;
  font-weight: 700;
  line-height: 1.3;
  letter-spacing: -1.44px;
  color: #0F0F0F;
  margin: 0;
  text-transform: uppercase;
}

/* Statistics Cards */
.stats-cards {
  display: flex;
  gap: 20px;
  width: 100%;
}

.stat-card {
  flex: 1;
  border: 1px solid #E8E8E8;
  border-radius: 2px;
  padding: 30px;
}

.stat-card-content {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.stat-icon-wrapper {
  width: 80px;
  height: 80px;
  background-color: #FFFFFF;
  overflow: hidden;
  flex-shrink: 0;
}

.stat-icon {
  width: 100%;
  height: 100%;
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
  white-space: nowrap;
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
  flex-wrap: wrap;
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
  background-color: #FFFFFF;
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
  background-color: #FFFFFF;
  box-shadow: 0 2px 2px 0 rgba(134, 134, 150, 0.10);
}

.search-input::placeholder {
  color: #8A8A8A;
}

/* Student Section */
.student-section {
  display: flex;
  flex-direction: column;
  gap: 10px;
  width: 100%;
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

/* Student Card */
.student-card {
  border: 1px solid #E8E8E8;
  border-radius: 12px;
  padding: 20px;
  display: flex;
  flex-direction: column;
  gap: 30px;
}

.student-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  cursor: pointer;
  width: 100%;
}

.student-info-wrapper {
  display: flex;
  gap: 20px;
  align-items: center;
  flex: 1;
}

.student-name-group {
  display: flex;
  gap: 4px;
  align-items: center;
}

.student-badge {
  background-color: #E3E9FF;
  color: #1144FF;
  padding: 5px 14px;
  border-radius: 26px;
  font-size: 13px;
  font-weight: 600;
  letter-spacing: -0.52px;
  white-space: nowrap;
}

.student-name {
  font-size: 20px;
  font-weight: 700;
  line-height: 1.3;
  letter-spacing: -0.8px;
  color: #0F0F0F;
  margin: 0;
  text-transform: uppercase;
}

.student-nickname {
  font-size: 14px;
  font-weight: 500;
  line-height: 1.3;
  letter-spacing: -0.56px;
  color: #8A8A8A;
  margin: 0;
  text-transform: uppercase;
}

.student-details {
  display: flex;
  gap: 10px;
  align-items: center;
}

.detail-text {
  font-size: 15px;
  font-weight: 600;
  line-height: 1.3;
  letter-spacing: -0.6px;
  color: #0F0F0F;
  text-transform: uppercase;
}

.detail-dot {
  width: 6px;
  height: 6px;
  background-color: #E8E8E8;
  border-radius: 50%;
}

.toggle-icon {
  width: 24px;
  height: 24px;
  flex-shrink: 0;
  transition: transform 0.3s;
}

.toggle-icon--expanded {
  transform: rotate(180deg);
}

/* Student Content */
.student-content {
  display: flex;
  flex-direction: column;
  gap: 20px;
  width: 100%;
}

/* Course Card */
.course-card-wrapper {
  display: flex;
  gap: 20px;
  width: 100%;
}

.course-card {
  flex: 1;
  background-color: #FFFFFF;
  border: 1px solid #E8E8E8;
  border-radius: 8px;
  padding: 24px;
  display: flex;
  gap: 20px;
  align-items: stretch;
}

.course-thumbnail {
  width: 150px;
  height: 114px;
  border-radius: 4px;
  flex-shrink: 0;
  overflow: hidden;
}

.course-thumbnail img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.course-info {
  flex: 1;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  min-width: 0;
}

.course-title {
  font-size: 16px;
  font-weight: 500;
  line-height: 1.3;
  letter-spacing: -0.64px;
  color: #0F0F0F;
  margin: 0;
  text-transform: uppercase;
}

.course-schedule {
  display: flex;
  gap: 10px;
  align-items: center;
}

.schedule-label {
  font-size: 18px;
  font-weight: 500;
  letter-spacing: -0.72px;
  color: #1144FF;
}

.schedule-time {
  font-size: 18px;
  font-weight: 400;
  letter-spacing: -0.72px;
  color: #8A8A8A;
}

.progress-section {
  display: flex;
  flex-direction: column;
  gap: 4px;
  width: 100%;
}

.progress-label-wrapper {
  display: flex;
  justify-content: space-between;
  align-items: center;
  width: 100%;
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

.progress-bar-wrapper {
  width: 100%;
  height: 10px;
  background-color: #DFE3F4;
  border-radius: 4px;
  overflow: hidden;
}

.progress-bar {
  height: 100%;
  background-color: #345EF8;
  border-radius: 4px;
  transition: width 0.3s ease;
}

.progress-bar--complete {
  background-color: #345EF8;
}

.course-actions {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

/* Discord Section */
.discord-section {
  background-color: #F7F8FB;
  border: 1px solid #E8E8E8;
  border-radius: 12px;
  padding: 20px;
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.discord-title {
  font-size: 18px;
  font-weight: 600;
  letter-spacing: -0.72px;
  color: #3A3A3A;
  margin: 0;
}

.discord-input-wrapper {
  display: flex;
  gap: 4px;
  align-items: center;
  width: 100%;
}

.discord-input {
  flex: 1;
  height: 52px;
  background-color: #FFFFFF;
  border: 1px solid #E0E0E0;
  border-radius: 6px;
  padding: 16px 20px;
  font-size: 18px;
  font-weight: 500;
  letter-spacing: -0.72px;
  color: #8A8A8A;
  min-width: 0;
}

.discord-input::placeholder {
  color: #8A8A8A;
}

/* Action Buttons */
.action-buttons {
  display: flex;
  gap: 4px;
  align-items: center;
  width: 100%;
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
  .student-management {
    gap: 20px;
  }

  .page-title {
    font-size: 20px;
    font-weight: 700;
    line-height: 130%;
    letter-spacing: -0.8px;
  }

  /* Statistics Cards */
  .stats-cards {
    gap: 10px;
  }

  .stat-card {
    padding: 10px 0;
  }

  .stat-card-content {
    flex-direction: column;
    justify-content: center;
    align-items: center;
    gap: 4px;
  }

  .stat-icon-wrapper {
    display: none;
  }

  .stat-info {
    align-items: center;
    gap: 4px;
  }

  .stat-label {
    font-size: 15px;
font-style: normal;
font-weight: 600;
line-height: 130%; /* 19.5px */
letter-spacing: -0.6px;
  }

  .stat-value {
    font-size: 32px;
font-style: normal;
font-weight: 700;
line-height: 130%; /* 41.6px */
letter-spacing: -1.28px;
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
    flex: 1;
    min-width: 100px;
    padding: 10px 34px 10px 16px;
  }

  .date-input {
    width: 100%;
  }

  .date-separator {
    font-size: 18px;
    font-style: normal;
    font-weight: 500;
    line-height: 100%;
    letter-spacing: -0.72px;
  }

  .filter-right {
    width: 100%;
  }

  .search-input {
    width: 100%;
  }

  /* Student Section */
  .section-title {
    font-size: 20px;
    font-weight: 600;
    line-height: 130%;
    letter-spacing: -0.8px;
  }

  /* Student Card */
  .student-card {
    padding: 20px;
    gap: 20px;
  }

  .student-header {
    align-items: stretch;
    gap: 20px;
    align-items: center;
  }

  .student-badge{
    font-size: 13px;
font-style: normal;
font-weight: 600;
line-height: 100%; /* 13px */
letter-spacing: -0.52px;
  }

  .student-info-wrapper {
    flex-direction: column;
    align-items: flex-start;
    gap: 10px;
  }

  .header-chat-button {
    display: none;
  }

  .student-name-group {
    flex-wrap: wrap;
  }

  .student-details {
    flex-wrap: wrap;
  }

  /* Student Content */
  .student-content {
    gap: 20px;
  }

  /* Course Card */
  .course-card-wrapper {
    width: 100%;
  }

  .course-card {
    flex-direction: column;
    border: none;
    padding: 0;
    gap: 20px;
  }

  .course-thumbnail {
    width: 100%;
    height: auto;
    aspect-ratio: 16 / 9;
  }

  .course-info {
    gap: 10px;
  }

  .course-title {
    font-size: 16px;
    font-weight: 500;
    line-height: 130%;
    letter-spacing: -0.64px;
  }

  .course-schedule {
    gap: 4px;
  }

  .schedule-label {
    font-size: 16px;
    font-weight: 600;
    line-height: 130%;
    letter-spacing: -0.64px;
  }

  .schedule-time {
    font-size: 16px;
    font-weight: 400;
    line-height: 130%;
    letter-spacing: -0.64px;
  }

  .progress-label {
    font-size: 14px;
    font-weight: 600;
    line-height: 130%;
    letter-spacing: -0.56px;
  }

  .progress-count {
    font-size: 13px;
font-style: normal;
font-weight: 500;
line-height: 130%; /* 16.9px */
letter-spacing: -0.52px;
  }

  .course-actions {
    width: 100%;
  }

  /* Discord Section */
  .discord-section {
    padding: 20px;
    gap: 20px;
  }

  .discord-title {
    font-size: 16px;
    font-weight: 600;
    line-height: 130%;
    letter-spacing: -0.64px;
  }

  .discord-input-wrapper {
    flex-direction: column;
    gap: 10px;
  }

  .discord-input-wrapper button{
    width: 100%;
  }

  .discord-input {
    width: 100%;
  }

  /* Action Buttons */
  .action-buttons {
    gap: 10px;
    width: 100%;
  }


}
</style>

