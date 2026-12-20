<script setup>
import { ref, onMounted, onUnmounted, computed, watch } from 'vue'
import { useRouter } from 'vue-router'
import ScheduleItem from '@/components/common/ScheduleItem.vue'
import Modal from '@/components/common/Modal.vue'
import DayDetailModal from '@/components/modal/DayDetailModal.vue'
import api from '@/utils/api'
import defaultAvatar from '@/assets/placeholder.svg'

const router = useRouter()

const currentMonth = ref(new Date())
const loading = ref(false)

// 수강 중인 강의 목록
const classes = ref([])

// 선택된 강의
const selectedClassId = ref(null)

// 강의 필터 드롭다운 상태
const isClassFilterOpen = ref(false)

// 일정 데이터
const schedules = ref({})

// 일정 상세 모달
const isDetailModalOpen = ref(false)
const selectedSessionForModal = ref(null)

// 하루에 표시할 최대 일정 수
const MAX_VISIBLE_SCHEDULES = 2

// 일정 더보기 모달
const isDayDetailModalOpen = ref(false)
const selectedDayForDetail = ref(null)

// 데이터 조회 - 수강 중인 강의 목록
const fetchClasses = async () => {
  loading.value = true
  try {
    const response = await api.get('/student-profile/schedule/classes')
    if (response.data?.data) {
      classes.value = response.data.data
      // 기본값: 전체
      if (!selectedClassId.value) {
        selectedClassId.value = 'all'
      }
    }
  } catch (err) {
    console.error('강의 목록 조회 실패:', err)
    classes.value = []
  } finally {
    loading.value = false
  }
}

// 선택된 강의 정보
const selectedClass = computed(() => {
  if (!selectedClassId.value || selectedClassId.value === 'all') return null
  return classes.value.find(cls => cls.bookingId === selectedClassId.value)
})

// 필터 라벨 (드롭다운에 표시)
const filterLabel = computed(() => {
  if (selectedClassId.value === 'all') return '전체'
  return selectedClass.value?.title || '강의 선택'
})

// 스케줄 조회
const fetchSchedules = async () => {
  try {
    const response = await api.get('/student-profile/schedule')
    if (response.data?.data) {
      const sessions = response.data.data

      // 선택된 강의로 필터링
      let filteredSessions = sessions
      if (selectedClassId.value && selectedClassId.value !== 'all') {
        filteredSessions = sessions.filter(s => s.bookingId === selectedClassId.value)
      }

      // 일정을 날짜별로 그룹화
      const grouped = {}
      filteredSessions.forEach(session => {
        if (session.scheduledAt) {
          const dateStr = formatDateForSchedule(new Date(session.scheduledAt))
          if (!grouped[dateStr]) {
            grouped[dateStr] = []
          }
          grouped[dateStr].push({
            id: session.id,
            bookingId: session.bookingId,
            title: session.class?.title || '',
            time: session.startTime && session.endTime
              ? `${session.startTime}–${session.endTime}`
              : formatTimeFromDate(session.scheduledAt),
            status: getStatusLabel(session.attendanceStatus || session.status),
            attendanceStatus: session.attendanceStatus,
            sessionNumber: session.sessionNumber,
            instructor: session.instructor,
            discordLink: session.discordLink,
            thumbnail: session.class?.thumbnail
          })
        }
      })
      schedules.value = grouped
    }
  } catch (err) {
    console.error('일정 조회 실패:', err)
    schedules.value = {}
  }
}

const getStatusLabel = (status) => {
  const statusMap = {
    'scheduled': '예정',
    'completed': '출석',
    'attended': '출석',
    'cancelled': '결석',
    'absent': '결석',
    'late': '지각',
    'excused': '사유결석'
  }
  return statusMap[status] || '예정'
}

const formatTimeFromDate = (dateStr) => {
  const date = new Date(dateStr)
  const hours = String(date.getHours()).padStart(2, '0')
  const minutes = String(date.getMinutes()).padStart(2, '0')
  return `${hours}:${minutes}`
}

// 드롭다운 외부 클릭 시 닫기
const handleClickOutside = (event) => {
  if (!event.target.closest('.filter-dropdown')) {
    isClassFilterOpen.value = false
  }
}

onMounted(async () => {
  await fetchClasses()
  fetchSchedules()
  document.addEventListener('click', handleClickOutside)
})

onUnmounted(() => {
  document.removeEventListener('click', handleClickOutside)
})

// 강의 변경 시 스케줄 재조회
watch(selectedClassId, () => {
  fetchSchedules()
})

// 강의 필터 토글
const toggleClassFilter = () => {
  isClassFilterOpen.value = !isClassFilterOpen.value
}

// 강의 선택
const selectClass = (bookingId) => {
  selectedClassId.value = bookingId
  isClassFilterOpen.value = false
}

const getCalendarDays = () => {
  const year = currentMonth.value.getFullYear()
  const month = currentMonth.value.getMonth()

  const firstDay = new Date(year, month, 1)
  const lastDay = new Date(year, month + 1, 0)

  const days = []

  // 이전 달의 날짜들 (빈 칸)
  const firstDayOfWeek = firstDay.getDay()
  for (let i = firstDayOfWeek - 1; i >= 0; i--) {
    const prevDate = new Date(year, month, -i)
    days.push({
      date: prevDate.getDate(),
      month: 'prev',
      fullDate: prevDate
    })
  }

  // 현재 달의 날짜들
  for (let i = 1; i <= lastDay.getDate(); i++) {
    const currentDate = new Date(year, month, i)
    days.push({
      date: i,
      month: 'current',
      fullDate: currentDate
    })
  }

  // 다음 달의 날짜들 (빈 칸)
  const remainingDays = 7 - (days.length % 7)
  if (remainingDays < 7) {
    for (let i = 1; i <= remainingDays; i++) {
      const nextDate = new Date(year, month + 1, i)
      days.push({
        date: i,
        month: 'next',
        fullDate: nextDate
      })
    }
  }

  return days
}

const getScheduleForDate = (fullDate) => {
  const dateStr = formatDateForSchedule(fullDate)
  return schedules.value[dateStr] || []
}

// 제한된 일정 반환 (최대 2개)
const getLimitedSchedules = (fullDate) => {
  const allSchedules = getScheduleForDate(fullDate)
  return allSchedules.slice(0, MAX_VISIBLE_SCHEDULES)
}

// 추가 일정 개수 반환
const getRemainingCount = (fullDate) => {
  const allSchedules = getScheduleForDate(fullDate)
  return Math.max(0, allSchedules.length - MAX_VISIBLE_SCHEDULES)
}

// 더보기 모달 열기
const openDayDetailModal = (day) => {
  selectedDayForDetail.value = day.fullDate
  isDayDetailModalOpen.value = true
}

// 더보기 모달 닫기
const closeDayDetailModal = () => {
  isDayDetailModalOpen.value = false
  selectedDayForDetail.value = null
}

const formatDateForSchedule = (date) => {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

const previousMonth = () => {
  const newDate = new Date(currentMonth.value)
  newDate.setMonth(newDate.getMonth() - 1)
  currentMonth.value = newDate
}

const nextMonth = () => {
  const newDate = new Date(currentMonth.value)
  newDate.setMonth(newDate.getMonth() + 1)
  currentMonth.value = newDate
}

const formatMonthYear = () => {
  const year = currentMonth.value.getFullYear()
  const month = currentMonth.value.getMonth() + 1
  return `${year}년 ${month}월`
}

// 일정 클릭 핸들러 (상세 모달 열기)
const handleScheduleClick = (schedule) => {
  selectedSessionForModal.value = schedule
  isDetailModalOpen.value = true
}

const handleDetailModalClose = () => {
  isDetailModalOpen.value = false
  selectedSessionForModal.value = null
}

const formatDateKorean = (date) => {
  if (!date) return ''
  const year = date.getFullYear()
  const month = date.getMonth() + 1
  const day = date.getDate()
  return `${year}년 ${month}월 ${day}일`
}

// 채팅 가능 여부 확인 (첫 수업 완료 후)
const canChat = (session) => {
  if (!session) return false
  // 출석 상태가 '출석'인 경우 채팅 가능
  return session.attendanceStatus === 'attended' || session.attendanceStatus === 'completed' || session.status === '출석'
}

// 채팅창 열기
const openChat = async (session) => {
  if (!session || !session.bookingId) return

  try {
    // 대화방 목록 조회
    const response = await api.get('/chat/conversations')
    const conversations = response.data.data || []

    // 해당 booking의 대화방 찾기
    const conversation = conversations.find(c => c.bookingId === session.bookingId)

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

// 선택된 강의의 진행률
const progressPercentage = computed(() => {
  if (!selectedClass.value) return 0
  const total = selectedClass.value.totalSessions
  const completed = selectedClass.value.completedSessions
  return total > 0 ? (completed / total) * 100 : 0
})
</script>

<template>
  <div class="schedule-content">
    <!-- Page Header -->
    <div class="page-header">
      <h2 class="page-header__title">캘린더 일정/출결관리</h2>
    </div>

    <!-- Class Filter -->
    <div class="class-filter-section">
      <div class="filter-dropdown" @click="toggleClassFilter">
        <span class="filter-label">{{ filterLabel }}</span>
        <img
          src="@/assets/icons/icon-dropdown-gray.svg"
          alt=""
          class="dropdown-icon"
        />
        <div v-if="isClassFilterOpen" class="filter-menu">
          <div
            class="filter-option"
            :class="{ 'filter-option--active': selectedClassId === 'all' }"
            @click.stop="selectClass('all')"
          >
            전체
          </div>
          <div
            v-for="cls in classes"
            :key="cls.bookingId"
            class="filter-option"
            :class="{ 'filter-option--active': selectedClassId === cls.bookingId }"
            @click.stop="selectClass(cls.bookingId)"
          >
            {{ cls.title }}
          </div>
        </div>
      </div>
    </div>

    <!-- Course Info Card (강의 선택 시) -->
    <div v-if="selectedClass" class="course-info-card">
      <div class="course-info-card__thumbnail">
        <img :src="selectedClass.thumbnail || '/placeholder-class.jpg'" alt="강의 썸네일" />
      </div>
      <div class="course-info-card__details">
        <p class="course-info-card__title">{{ selectedClass.title }}</p>
        <div class="course-info-card__instructor">
          <img :src="selectedClass.instructor?.profileImage || defaultAvatar" alt="강사" class="instructor-avatar" />
          <span class="instructor-name">{{ selectedClass.instructor?.name }}</span>
          <span class="instructor-title">선생님</span>
        </div>
        <div class="course-info-card__progress">
          <div class="course-info-card__progress-text">
            <span class="course-info-card__progress-label">진행 상태</span>
            <span class="course-info-card__progress-value">{{ selectedClass.completedSessions }}/{{ selectedClass.totalSessions }}</span>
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

    <!-- Empty State -->
    <div v-else-if="!loading && classes.length === 0" class="empty-state">
      <p class="empty-state__text">등록된 수업 일정이 없습니다.</p>
    </div>

    <!-- Calendar Title -->
    <p class="calendar-title">강의 일정</p>

    <!-- Calendar Header -->
    <div class="calendar-header">
      <button class="calendar-header__arrow" @click="previousMonth">
        <img src="@/assets/icons/icon-arrow-left-black.svg" alt="이전" />
      </button>
      <p class="calendar-header__month">{{ formatMonthYear() }}</p>
      <button class="calendar-header__arrow" @click="nextMonth">
        <img src="@/assets/icons/icon-arrow-right-black.svg" alt="다음" />
      </button>
    </div>

    <!-- Calendar -->
    <div class="calendar">
      <!-- Weekday Headers -->
      <div class="calendar__weekdays">
        <div class="calendar__weekday calendar__weekday--sun">Sun</div>
        <div class="calendar__weekday">Mon</div>
        <div class="calendar__weekday">Tue</div>
        <div class="calendar__weekday">Wed</div>
        <div class="calendar__weekday">Thu</div>
        <div class="calendar__weekday">Fri</div>
        <div class="calendar__weekday calendar__weekday--sat">Sat</div>
      </div>

      <!-- Calendar Days -->
      <div class="calendar__days">
        <div
          v-for="(day, index) in getCalendarDays()"
          :key="index"
          class="calendar__day"
          :class="{ 'calendar__day--other-month': day.month !== 'current' }"
        >
          <span class="calendar__day-number">{{ day.date }}</span>

          <!-- Schedule Items Container -->
          <div class="calendar__schedule-container">
            <ScheduleItem
              v-for="(schedule, scheduleIndex) in getLimitedSchedules(day.fullDate)"
              :key="scheduleIndex"
              :schedule="schedule"
              :compact="true"
              @click="handleScheduleClick(schedule)"
            />
            <!-- 더보기 버튼 -->
            <button
              v-if="getRemainingCount(day.fullDate) > 0"
              class="calendar__more-btn"
              @click.stop="openDayDetailModal(day)"
            >
              +{{ getRemainingCount(day.fullDate) }}<span class="more-text"> 더보기</span>
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- Session Detail Modal (조회 전용) - AttendanceModal 스타일 -->
    <Teleport to="body">
      <div v-if="isDetailModalOpen" class="modal-overlay" @click="handleDetailModalClose">
        <div class="modal-content" @click.stop>
          <div class="modal-container">
            <!-- Header -->
            <div class="modal-header">
              <h3 class="modal-title">수업 상세</h3>
            </div>

            <!-- Course Info Card -->
            <div class="course-card">
              <div class="course-thumbnail">
                <img :src="selectedSessionForModal?.thumbnail || '/placeholder-class.jpg'" alt="강의 썸네일" />
              </div>
              <div class="course-details">
                <p class="course-title">{{ selectedSessionForModal?.title }}</p>
              </div>
            </div>

            <!-- Form Fields -->
            <div class="form-section">
              <div class="form-row">
                <label class="form-label">수업 시간</label>
                <p class="form-value">{{ selectedSessionForModal?.time }}</p>
              </div>
              <div class="form-row">
                <label class="form-label">출결 상태</label>
                <span
                  class="status-badge"
                  :class="{
                    'status-badge--attended': selectedSessionForModal?.status === '출석',
                    'status-badge--absent': selectedSessionForModal?.status === '결석',
                    'status-badge--pending': selectedSessionForModal?.status === '예정'
                  }"
                >
                  {{ selectedSessionForModal?.status }}
                </span>
              </div>
              <div v-if="canChat(selectedSessionForModal)" class="form-row">
                <label class="form-label">강사와 대화</label>
                <button class="btn-chat" @click="openChat(selectedSessionForModal)">
                  채팅하기
                </button>
              </div>
            </div>

            <!-- Close Button -->
            <button class="btn-close-modal" @click="handleDetailModalClose">
              닫기
            </button>
          </div>
        </div>
      </div>
    </Teleport>

    <!-- Day Detail Modal (더보기) -->
    <DayDetailModal
      :show="isDayDetailModalOpen"
      :date="selectedDayForDetail"
      :schedules="selectedDayForDetail ? getScheduleForDate(selectedDayForDetail) : []"
      @close="closeDayDetailModal"
      @schedule-click="handleScheduleClick"
    />
  </div>
</template>

<style scoped>
.schedule-content {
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

/* Class Filter Section */
.class-filter-section {
  display: flex;
  justify-content: flex-end;
}

/* Filter Dropdown */
.filter-dropdown {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: space-between;
  width: 200px;
  height: 48px;
  padding: 16px 20px;
  border: 1px solid #C2C2C2;
  border-radius: 6px;
  background-color: #FFFFFF;
  box-shadow: 0px 2px 2px 0px rgba(134, 134, 150, 0.1);
  cursor: pointer;
  flex-shrink: 0;
}

.filter-label {
  font-size: 16px;
  font-weight: 600;
  line-height: 1;
  letter-spacing: -0.64px;
  color: #0F0F0F;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.dropdown-icon {
  width: 24px;
  height: 24px;
  flex-shrink: 0;
}

.filter-menu {
  position: absolute;
  top: 100%;
  left: 0;
  right: 0;
  margin-top: 4px;
  background-color: #FFFFFF;
  border: 1px solid #F1F1F1;
  border-radius: 8px;
  box-shadow: 0px 4px 10px 0px rgba(110, 117, 131, 0.15);
  z-index: 10;
  max-height: 240px;
  overflow-y: auto;
}

.filter-option {
  padding: 13px 16px;
  font-size: 16px;
  font-weight: 500;
  line-height: 1;
  letter-spacing: -0.64px;
  color: #0F0F0F;
  cursor: pointer;
  transition: background-color 0.2s;
}

.filter-option:hover {
  background-color: #F9F9F9;
}

.filter-option--active {
  font-weight: 700;
  color: #1144FF;
}

/* Course Info Card */
.course-info-card {
  display: flex;
  gap: 20px;
  padding: 24px;
  background-color: #FFFFFF;
  border: 1px solid #E8E8E8;
  border-radius: 12px;
}

.course-info-card__thumbnail {
  width: 150px;
  height: 114px;
  border-radius: 8px;
  overflow: hidden;
  flex-shrink: 0;
}

.course-info-card__thumbnail img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.course-info-card__details {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.course-info-card__title {
  font-size: 18px;
  font-weight: 600;
  line-height: 1.3;
  letter-spacing: -0.72px;
  color: #0F0F0F;
  margin: 0;
}

.course-info-card__instructor {
  display: flex;
  gap: 8px;
  align-items: center;
  font-size: 14px;
  color: #666;
}

.instructor-avatar {
  width: 28px;
  height: 28px;
  border-radius: 50%;
  object-fit: cover;
}

.instructor-name {
  font-weight: 500;
  color: #0F0F0F;
}

.instructor-title {
  font-weight: 400;
  color: #8A8A8A;
}

.course-info-card__progress {
  display: flex;
  flex-direction: column;
  gap: 6px;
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
  font-weight: 600;
  line-height: 1.3;
  letter-spacing: -0.52px;
  color: #345EF8;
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

/* Empty State */
.empty-state {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 60px 20px;
  background-color: #F9F9F9;
  border-radius: 12px;
}

.empty-state__text {
  font-size: 16px;
  font-weight: 400;
  color: #8A8A8A;
  margin: 0;
}

/* Calendar Title */
.calendar-title {
  font-size: 16px;
  font-weight: 500;
  line-height: 1.3;
  letter-spacing: -0.64px;
  color: #0F0F0F;
  margin: 0;
}

/* Calendar Header */
.calendar-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.calendar-header__arrow {
  width: 24px;
  height: 24px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: none;
  border: none;
  cursor: pointer;
  padding: 0;
}

.calendar-header__arrow img {
  width: 100%;
  height: 100%;
}

.calendar-header__month {
  flex: 1;
  font-size: 24px;
  font-weight: 600;
  line-height: 1.3;
  letter-spacing: -0.96px;
  color: #0F0F0F;
  text-align: center;
  margin: 0;
}

/* Calendar */
.calendar {
  display: flex;
  flex-direction: column;
  border: 1px solid #E8E8E8;
  box-shadow: 0px 1px 1px 0px rgba(0, 0, 0, 0.12);
}

.calendar__weekdays {
  display: grid;
  grid-template-columns: repeat(7, minmax(0, 1fr));
  background-color: #FAFAFA;
}

.calendar__weekday {
  padding: 12px;
  font-size: 16px;
  font-weight: 500;
  line-height: normal;
  color: #8A8A8A;
  text-align: left;
  border-right: 1px solid #E8E8E8;
  border-bottom: 1px solid #E8E8E8;
  background-color: #FFFFFF;
}

.calendar__days {
  display: grid;
  grid-template-columns: repeat(7, minmax(0, 1fr));
}

.calendar__day {
  height: 219px;
  padding: 12px;
  border-right: 1px solid #E8E8E8;
  border-bottom: 1px solid #E8E8E8;
  background-color: #FFFFFF;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  min-width: 0;
  overflow: hidden;
}

.calendar__day--other-month {
  background-color: #F8F8F8;
}

.calendar__day--other-month .calendar__day-number {
  opacity: 0.4;
}

.calendar__day-number {
  font-size: 21px;
  font-weight: 500;
  line-height: normal;
  color: #000000;
  font-family: 'Inter', sans-serif;
}

/* Schedule Container */
.calendar__schedule-container {
  display: flex;
  flex-direction: column;
  gap: 4px;
  min-width: 0;
  overflow: hidden;
}

/* More Button */
.calendar__more-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 4px 8px;
  background-color: #F5F5F5;
  border: none;
  border-radius: 20px;
  font-size: 11px;
  font-weight: 600;
  color: #666;
  cursor: pointer;
}

.calendar__more-btn:hover {
  background-color: #EBEBEB;
  color: #333;
}

/* Modal Overlay */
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
  z-index: 1100;
}

.modal-content {
  width: 100%;
  max-width: 488px;
  max-height: 90vh;
  overflow-y: auto;
}

.modal-container {
  background-color: #FFFFFF;
  border-radius: 12px;
  box-shadow: 4px 4px 8px 0px rgba(0, 0, 0, 0.1);
  padding: 30px;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

/* Header */
.modal-header {
  padding-bottom: 20px;
  border-bottom: 1px solid #E8E8E8;
}

.modal-title {
  font-size: 18px;
  font-weight: 700;
  line-height: 1;
  letter-spacing: -0.72px;
  color: #0F0F0F;
  margin: 0;
}

/* Course Card */
.course-card {
  background-color: #FFFFFF;
  border: 1px solid #E8E8E8;
  border-radius: 8px;
  padding: 24px;
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.course-thumbnail {
  width: 100%;
  height: 176px;
  border-radius: 4px;
  overflow: hidden;
}

.course-thumbnail img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.course-details {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.course-title {
  font-size: 16px;
  font-weight: 600;
  line-height: 1.3;
  letter-spacing: -0.64px;
  color: #0F0F0F;
  margin: 0;
}

.course-instructor {
  display: flex;
  gap: 8px;
  align-items: center;
}

.instructor-avatar-modal {
  width: 28px;
  height: 28px;
  border-radius: 50%;
  object-fit: cover;
}

.instructor-name-modal {
  font-size: 16px;
  font-weight: 500;
  letter-spacing: -0.64px;
  color: #0F0F0F;
}

.instructor-label {
  font-size: 16px;
  font-weight: 200;
  letter-spacing: -0.64px;
  color: #0F0F0F;
}

/* Form Section */
.form-section {
  display: flex;
  flex-direction: column;
}

.form-row {
  display: flex;
  align-items: center;
  padding: 10px 0;
}

.form-label {
  width: 100px;
  font-size: 16px;
  font-weight: 500;
  line-height: 1.4;
  letter-spacing: -0.64px;
  color: #8A8A8A;
  flex-shrink: 0;
}

.form-value {
  font-size: 18px;
  font-weight: 500;
  line-height: 1;
  letter-spacing: -0.72px;
  color: #0F0F0F;
  margin: 0;
}

/* Status Badge */
.status-badge {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 6px 12px;
  border-radius: 4px;
  font-size: 14px;
  font-weight: 600;
  line-height: 1;
  letter-spacing: -0.56px;
}

.status-badge--attended {
  background-color: #E6F3FF;
  color: #0085FF;
}

.status-badge--absent {
  background-color: #FFEEEB;
  color: #E85555;
}

.status-badge--pending {
  background-color: #FFFAEC;
  color: #FFAF02;
}

/* Discord Link */
.discord-link {
  font-size: 16px;
  font-weight: 500;
  letter-spacing: -0.64px;
  color: #1144FF;
  text-decoration: none;
}

.discord-link:hover {
  text-decoration: underline;
}

/* Chat Button */
.btn-chat {
  padding: 8px 16px;
  background-color: #1144FF;
  border: none;
  border-radius: 6px;
  font-family: 'Pretendard', sans-serif;
  font-size: 14px;
  font-weight: 500;
  line-height: 1;
  letter-spacing: -0.56px;
  color: #FFFFFF;
  cursor: pointer;
  transition: background-color 0.2s;
}

.btn-chat:hover {
  background-color: #0D35CC;
}

/* Close Button */
.btn-close-modal {
  width: 100%;
  padding: 14px 12px;
  background-color: #FFFFFF;
  border: 1px solid #1144FF;
  border-radius: 6px;
  font-size: 14px;
  font-weight: 500;
  line-height: 1;
  letter-spacing: -0.56px;
  color: #1144FF;
  cursor: pointer;
}

.btn-close-modal:hover {
  background-color: #F7F8FB;
}

/* Mobile Responsive */
@media (max-width: 768px) {
  .schedule-content {
    gap: 20px;
  }

  /* Page Header */
  .page-header {
    padding: 20px 0;
    border-bottom: 1px solid #E8E8E8;
  }

  .page-header__title {
    font-family: 'Pretendard', sans-serif;
    font-size: 20px;
    font-weight: 700;
    line-height: 1.3;
    letter-spacing: -0.8px;
    color: #0F0F0F;
  }

  /* Class Filter */
  .class-filter-section {
    justify-content: stretch;
  }

  .filter-dropdown {
    width: 100%;
  }

  /* Course Info Card */
  .course-info-card {
    flex-direction: column;
    gap: 16px;
  }

  .course-info-card__thumbnail {
    width: 100%;
    height: 160px;
  }

  .course-info-card__title {
    font-size: 16px;
  }

  /* Calendar Title */
  .calendar-title {
    font-family: 'Pretendard', sans-serif;
    font-size: 16px;
    font-weight: 500;
    line-height: 1.3;
    letter-spacing: -0.64px;
    color: #0F0F0F;
  }

  /* Calendar Header */
  .calendar-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
  }

  .calendar-header__arrow {
    width: 24px;
    height: 24px;
  }

  .calendar-header__month {
    flex: 1;
    font-family: 'Pretendard', sans-serif;
    font-size: 24px;
    font-weight: 600;
    line-height: 1.3;
    letter-spacing: -0.96px;
    color: #0F0F0F;
    text-align: center;
  }

  /* Calendar */
  .calendar {
    border: none;
    box-shadow: none;
  }

  .calendar__weekdays {
    display: grid;
    grid-template-columns: repeat(7, minmax(0, 1fr));
    background-color: transparent;
  }

  .calendar__weekday {
    height: 30px;
    padding: 10px;
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    justify-content: center;
    font-family: 'Lato', sans-serif;
    font-size: 10px;
    font-weight: 700;
    line-height: normal;
    color: #8A8A8A;
    border: none;
    background-color: transparent;
  }

  .calendar__weekday--sun {
    color: #E85555;
  }

  .calendar__weekday--sat {
    color: #1144FF;
  }

  .calendar__days {
    display: grid;
    grid-template-columns: repeat(7, minmax(0, 1fr));
  }

  .calendar__day {
    height: 100px;
    padding: 10px;
    border-right: 1px solid #E8E8E8;
    border-bottom: 1px solid #E8E8E8;
    background-color: #FFFFFF;
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    justify-content: flex-start;
    gap: 10px;
    min-width: 0;
    overflow: hidden;
  }

  .calendar__day--other-month {
    background-color: #FFFFFF;
  }

  .calendar__day--other-month .calendar__day-number {
    color: #8A8A8A;
  }

  .calendar__day-number {
    font-family: 'Lato', sans-serif;
    font-size: 12px;
    font-weight: 700;
    line-height: normal;
    color: #262729;
  }

  /* More Button - 모바일 */
  .calendar__more-btn {
    padding: 2px 6px;
    font-size: 10px;
  }

  .calendar__more-btn .more-text {
    display: none;
  }

  /* Detail Modal - 모바일 */
  .detail-modal {
    max-width: calc(100% - 32px);
    margin: 16px;
  }

  .detail-card {
    flex-direction: column;
  }

  .detail-card__thumbnail {
    width: 100%;
    height: 120px;
  }
}
</style>
