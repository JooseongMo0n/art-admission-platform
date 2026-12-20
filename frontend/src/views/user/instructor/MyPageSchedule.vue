<script setup>
import { ref, onMounted, onUnmounted, computed, watch } from 'vue'
import AttendanceModal from '@/components/modal/AttendanceModal.vue'
import ScheduleRegisterModal from '@/components/modal/ScheduleRegisterModal.vue'
import DayDetailModal from '@/components/modal/DayDetailModal.vue'
import ScheduleItem from '@/components/common/ScheduleItem.vue'
import Button from '@/components/common/Button.vue'
import api from '@/utils/api'
import defaultAvatar from '@/assets/placeholder.svg'

const currentMonth = ref(new Date())
const loading = ref(false)

// 강의 목록
const classes = ref([])

// 선택된 강의
const selectedClassId = ref(null)

// 강의 필터 드롭다운 상태
const isClassFilterOpen = ref(false)

// 선택된 학생들 (bookingId 배열) - 다중 선택 지원
const selectedStudentIds = ref([])

// 모달용 강의 정보
const modalCourseInfo = ref({
  thumbnail: '',
  title: '',
  schedule: '',
  progress: '0/0',
  progressPercent: 0
})

// 모달 상태
const isModalOpen = ref(false)
const selectedSessionForModal = ref(null)

// 일정 추가 모달
const isAddModalOpen = ref(false)
const selectedDateForAdd = ref(null)
const newSessionTime = ref({ start: '10시', end: '11시' })

// 일정 더보기 모달
const isDayDetailModalOpen = ref(false)
const selectedDayForDetail = ref(null)

// 일정 등록 모달
const isScheduleRegisterModalOpen = ref(false)
const scheduleRegisterStudent = ref(null)

// 일정 데이터
const schedules = ref({})

// 하루에 표시할 최대 일정 수
const MAX_VISIBLE_SCHEDULES = 2

// 데이터 조회 - 강의별 학생 목록
const fetchClasses = async () => {
  loading.value = true
  try {
    const response = await api.get('/instructors/me/schedule/students')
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
  return classes.value.find(cls => cls.id === selectedClassId.value)
})

// 학생 정렬 함수 (일정 미등록 matched 학생 우선)
const sortStudents = (students) => {
  return [...students].sort((a, b) => {
    // 1순위: matched + 일정 미등록 (scheduleRegisteredAt이 없음)
    const aUrgent = a.status === 'matched' && !a.scheduleRegisteredAt
    const bUrgent = b.status === 'matched' && !b.scheduleRegisteredAt
    if (aUrgent && !bUrgent) return -1
    if (!aUrgent && bUrgent) return 1
    // 2순위: matched (일정 등록됨)
    if (a.status === 'matched' && b.status !== 'matched') return -1
    if (a.status !== 'matched' && b.status === 'matched') return 1
    return 0
  })
}

// 선택된 강의의 학생 목록
const studentsInClass = computed(() => {
  let students = []
  if (selectedClassId.value === 'all') {
    // 전체: 모든 클래스의 학생 합치기
    students = classes.value.flatMap(cls =>
      cls.students.map(s => ({ ...s, className: cls.title, classThumbnail: cls.thumbnail }))
    )
  } else {
    // 특정 클래스 선택 시에도 className, classThumbnail 추가
    students = (selectedClass.value?.students || []).map(s => ({
      ...s,
      className: selectedClass.value?.title,
      classThumbnail: selectedClass.value?.thumbnail
    }))
  }
  return sortStudents(students)
})

// 필터 라벨 (드롭다운에 표시)
const filterLabel = computed(() => {
  if (selectedClassId.value === 'all') return '전체'
  return selectedClass.value?.title || '강의 선택'
})

// 스케줄 조회 - 클래스 및 학생별 필터 적용
const fetchSchedules = async () => {
  try {
    const params = {}

    // 1. 학생 선택됨 → 해당 학생들의 세션만
    if (selectedStudentIds.value.length > 0) {
      params.bookingIds = selectedStudentIds.value.join(',')
    }
    // 2. 클래스만 선택됨 (전체가 아닌 경우) → 해당 클래스의 모든 학생 세션
    else if (selectedClassId.value && selectedClassId.value !== 'all') {
      params.classId = selectedClassId.value
    }
    // 3. 전체 → 파라미터 없이 모든 세션 조회

    const response = await api.get(`/instructors/me/schedule/sessions`, { params })
    if (response.data?.data) {
      const sessions = response.data.data

      // 일정을 날짜별로 그룹화
      const grouped = {}
      sessions.forEach(session => {
        if (session.scheduledAt) {
          const dateStr = formatDateForSchedule(new Date(session.scheduledAt))
          if (!grouped[dateStr]) {
            grouped[dateStr] = []
          }
          grouped[dateStr].push({
            id: session.id,
            bookingId: session.bookingId,
            title: session.studentName || '',
            time: session.startTime && session.endTime
              ? `${session.startTime}–${session.endTime}`
              : formatTimeFromDate(session.scheduledAt),
            status: getStatusLabel(session.attendanceStatus || session.status),
            attendanceStatus: session.attendanceStatus,
            sessionNumber: session.sessionNumber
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

// 강의 변경 시 학생 선택 초기화 및 스케줄 재조회
watch(selectedClassId, () => {
  selectedStudentIds.value = []
  fetchSchedules()
})

// 학생 선택 변경 시 스케줄 재조회
watch(selectedStudentIds, () => {
  fetchSchedules()
}, { deep: true })

// 시작 시간 변경 시 종료 시간 자동 조정
watch(() => newSessionTime.value.start, (newStart) => {
  const startHour = parseInt(newStart.replace('시', ''))
  const endHour = parseInt(newSessionTime.value.end.replace('시', ''))
  if (endHour <= startHour) {
    newSessionTime.value.end = `${startHour + 1}시`
  }
})


// 강의 필터 토글
const toggleClassFilter = () => {
  isClassFilterOpen.value = !isClassFilterOpen.value
}

// 강의 선택
const selectClass = (classId) => {
  selectedClassId.value = classId
  isClassFilterOpen.value = false
}

// 학생 선택 (클래스 선택 시에만 다중 선택 가능)
const selectStudent = (bookingId) => {
  // 전체 모드에서는 학생 선택 불가
  if (selectedClassId.value === 'all') return

  const index = selectedStudentIds.value.indexOf(bookingId)
  if (index > -1) {
    // 이미 선택된 경우 제거
    selectedStudentIds.value.splice(index, 1)
  } else {
    // 선택되지 않은 경우 추가
    selectedStudentIds.value.push(bookingId)
  }
}

// 학생 선택 여부 확인
const isStudentSelected = (bookingId) => {
  return selectedStudentIds.value.includes(bookingId)
}

// 선택된 학생들 정보
const selectedStudents = computed(() => {
  if (selectedStudentIds.value.length === 0) return []
  return selectedStudentIds.value.map(bookingId => {
    const student = studentsInClass.value.find(s => s.bookingId === bookingId)
    if (student) {
      return selectedClassId.value === 'all'
        ? student
        : { ...student, className: selectedClass.value?.title }
    }
    return null
  }).filter(Boolean)
})

// 첫 번째 선택된 학생 (호환성 유지)
const selectedStudent = computed(() => {
  return selectedStudents.value[0] || null
})

// 종료 시간 옵션 (시작 시간 이후만)
const endTimeOptions = computed(() => {
  const startHour = parseInt(newSessionTime.value.start.replace('시', ''))
  const options = []
  for (let h = startHour + 1; h <= 24; h++) {
    options.push(h)
  }
  return options
})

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

// 출결 모달 핸들러
const handleScheduleClick = (schedule) => {
  selectedSessionForModal.value = schedule

  // 일정에서 bookingId로 학생 정보 찾기
  const student = studentsInClass.value.find(s => s.bookingId === schedule.bookingId)

  modalCourseInfo.value = {
    thumbnail: student?.classThumbnail || '',
    title: student?.className || '',
    schedule: schedule.time,
    progress: `${student?.completedSessions || 0}/${student?.totalSessions || 0}`,
    progressPercent: student?.totalSessions
      ? (student.completedSessions / student.totalSessions) * 100
      : 0
  }

  isModalOpen.value = true
}

const handleModalClose = () => {
  isModalOpen.value = false
  selectedSessionForModal.value = null
}

// 에러 메시지 추출 헬퍼
const getErrorMessage = (err, defaultMsg) => {
  return err.response?.data?.error?.message || err.response?.data?.message || defaultMsg
}

// 출석 처리
const handleAttended = async () => {
  if (!selectedSessionForModal.value) return
  try {
    await api.put(`/instructors/me/sessions/${selectedSessionForModal.value.id}/attendance`, {
      attendanceStatus: 'attended'
    })
    await fetchSchedules()
    handleModalClose()
  } catch (err) {
    console.error('출석 처리 실패:', err)
    alert(getErrorMessage(err, '출석 처리에 실패했습니다.'))
  }
}

// 결석 처리 (보강 없이)
const handleAbsent = async () => {
  if (!selectedSessionForModal.value) return
  try {
    await api.put(`/instructors/me/sessions/${selectedSessionForModal.value.id}/attendance`, {
      attendanceStatus: 'absent'
    })
    await fetchSchedules()
    handleModalClose()
  } catch (err) {
    console.error('결석 처리 실패:', err)
    alert(getErrorMessage(err, '결석 처리에 실패했습니다.'))
  }
}

// 보강 설정
const handleMakeup = async (data) => {
  if (!selectedSessionForModal.value) return
  try {
    // 보강 일정 생성
    const scheduledAt = new Date(data.makeupDate)
    const startHour = parseInt(data.startTime.replace('시', ''))
    scheduledAt.setHours(startHour, 0, 0, 0)

    await api.post(`/instructors/me/sessions/${selectedSessionForModal.value.id}/makeup`, {
      scheduledAt: scheduledAt.toISOString(),
      startTime: `${String(startHour).padStart(2, '0')}:00`,
      endTime: `${String(parseInt(data.endTime.replace('시', ''))).padStart(2, '0')}:00`
    })
    await fetchSchedules()
    handleModalClose()
  } catch (err) {
    console.error('보강 설정 실패:', err)
    alert(getErrorMessage(err, '보강 설정에 실패했습니다.'))
  }
}

// 일정 삭제
const handleDelete = async () => {
  if (!selectedSessionForModal.value) return
  try {
    await api.delete(`/instructors/me/sessions/${selectedSessionForModal.value.id}`)
    await fetchSchedules()
    handleModalClose()
  } catch (err) {
    console.error('일정 삭제 실패:', err)
    alert(getErrorMessage(err, '일정 삭제에 실패했습니다.'))
  }
}

// 일정 추가 핸들러
const handleDayClick = (day) => {
  if (selectedClassId.value === 'all') {
    alert('클래스를 먼저 선택해주세요.')
    return
  }
  if (selectedStudentIds.value.length === 0) {
    alert('학생을 선택해주세요.')
    return
  }
  if (day.month !== 'current') return

  selectedDateForAdd.value = day.fullDate
  isAddModalOpen.value = true
}

const handleAddSession = async () => {
  if (selectedStudentIds.value.length === 0 || !selectedDateForAdd.value) return

  try {
    const scheduledAt = new Date(selectedDateForAdd.value)
    const startHour = parseInt(newSessionTime.value.start.replace('시', ''))
    const endHour = parseInt(newSessionTime.value.end.replace('시', ''))
    scheduledAt.setHours(startHour, 0, 0, 0)

    const startTime = `${String(startHour).padStart(2, '0')}:00`
    const endTime = `${String(endHour).padStart(2, '0')}:00`

    // 선택된 각 학생에 대해 개별 세션 생성
    const promises = selectedStudentIds.value.map(bookingId =>
      api.post(`/instructors/me/bookings/${bookingId}/sessions`, {
        scheduledAt: scheduledAt.toISOString(),
        startTime,
        endTime
      })
    )
    await Promise.all(promises)

    await fetchSchedules()
    await fetchClasses() // 학생 수업 카운트 갱신
    isAddModalOpen.value = false
    newSessionTime.value = { start: '10시', end: '11시' }
  } catch (err) {
    console.error('일정 추가 실패:', err)
    alert(getErrorMessage(err, '일정 추가에 실패했습니다.'))
  }
}

const formatDateKorean = (date) => {
  if (!date) return ''
  const year = date.getFullYear()
  const month = date.getMonth() + 1
  const day = date.getDate()
  return `${year}년 ${month}월 ${day}일`
}

// 일정 등록 모달 열기
const openScheduleRegisterModal = (student) => {
  scheduleRegisterStudent.value = student
  isScheduleRegisterModalOpen.value = true
}

// 일정 등록 처리
const handleScheduleRegister = async ({ bookingId, sessions }) => {
  try {
    // 1. 기존 세션 모두 삭제
    await api.delete(`/instructors/me/bookings/${bookingId}/sessions`)

    // 2. 새 세션 생성
    const promises = sessions.map(session =>
      api.post(`/instructors/me/bookings/${bookingId}/sessions`, session)
    )
    await Promise.all(promises)

    await fetchSchedules()
    await fetchClasses()
    isScheduleRegisterModalOpen.value = false
    alert(`${sessions.length}개의 일정이 등록되었습니다.`)
  } catch (err) {
    console.error('일정 등록 실패:', err)
    alert(getErrorMessage(err, '일정 등록에 실패했습니다.'))
  }
}

// 수동 등록 처리
const handleManualRegister = () => {
  alert('수동 등록 모드입니다. 캘린더에서 날짜를 클릭하여 일정을 추가하세요.')
}
</script>

<template>
  <div class="schedule-content">
    <!-- Page Header -->
    <div class="page-header">
      <h2 class="page-header__title">캘린더 일정/출결관리</h2>
    </div>

    <!-- Student Selection Section -->
    <div class="student-selection">
      <!-- Section Header -->
      <div class="selection-header">
        <h3 class="selection-title">학생 선택</h3>
        <!-- Class Filter Dropdown -->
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
              :key="cls.id"
              class="filter-option"
              :class="{ 'filter-option--active': selectedClassId === cls.id }"
              @click.stop="selectClass(cls.id)"
            >
              {{ cls.title }}
            </div>
          </div>
        </div>
      </div>

      <!-- 클래스 미선택 시 안내 -->
      <div v-if="selectedClassId === 'all'" class="empty-state">
        <p class="empty-state__text">클래스를 선택하면 학생 목록이 표시됩니다.</p>
      </div>

      <!-- Empty State -->
      <div v-else-if="!loading && classes.length === 0" class="empty-state">
        <p class="empty-state__text">배정된 학생이 없습니다.</p>
      </div>

      <!-- Students Grid -->
      <div v-else-if="studentsInClass.length > 0" class="students-grid">
        <div
          v-for="student in studentsInClass"
          :key="student.bookingId"
          class="student-card"
          :class="{ 'student-card--selected': isStudentSelected(student.bookingId) }"
          @click="selectStudent(student.bookingId)"
        >
          <div class="student-card__check" v-if="isStudentSelected(student.bookingId)">
            <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
              <circle cx="10" cy="10" r="10" fill="#1144FF"/>
              <path d="M6 10L9 13L14 7" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
            </svg>
          </div>
          <div class="student-card__header">
            <img :src="student.profileImage || defaultAvatar" alt="프로필" class="student-card__avatar" />
            <div class="student-card__title">
              <div class="student-card__badge" :class="student.status === 'matched' ? 'student-card__badge--waiting' : 'student-card__badge--active'">
                {{ student.status === 'matched' ? '수업 예정' : '진행중' }}
              </div>
              <p class="student-card__name">{{ student.name }}</p>
            </div>
          </div>
          <div class="student-card__progress-section">
            <div class="student-card__progress-header">
              <span class="student-card__progress-label">진행 상태</span>
              <span class="student-card__progress-count">{{ student.completedSessions || 0 }}/{{ student.totalSessions || 0 }}</span>
            </div>
            <div class="student-card__progress-bar">
              <div
                class="student-card__progress-fill"
                :style="{ width: `${student.totalSessions ? (student.completedSessions / student.totalSessions) * 100 : 0}%` }"
              ></div>
            </div>
            <p class="student-card__progress-detail">예정 {{ student.scheduledSessions || 0 }}회</p>
          </div>
          <!-- 일정 등록/수정 버튼 (matched 상태일 때만) -->
          <Button
            v-if="student.status === 'matched'"
            class="btn-schedule-register"
            background-color="#1144FF"
            border-radius="20px"
            text-color="#FFFFFF"
            padding="10px 16px"
            :font-size="13"
            @click.stop="openScheduleRegisterModal(student)"
          >
            {{ student.scheduleRegisteredAt ? '일정 수정' : '일정 등록!!' }}
          </Button>
        </div>
      </div>

      <!-- No Students in Class -->
      <div v-else class="empty-state">
        <p class="empty-state__text">선택한 강의에 배정된 학생이 없습니다.</p>
      </div>
    </div>

    <!-- Selected Students Info (클래스 선택 시에만 표시) -->
    <div v-if="selectedClassId !== 'all' && selectedStudents.length > 0" class="selected-student-bar">
      <div class="selected-student-bar__left">
        <div class="selected-student-bar__info">
          <p class="selected-student-bar__name">
            {{ selectedStudents.map(s => s.name).join(', ') }}
          </p>
          <p class="selected-student-bar__class">{{ selectedStudent?.className }}</p>
        </div>
      </div>
      <div class="selected-student-bar__right">
        <span class="selected-count">{{ selectedStudents.length }}명 선택</span>
        <button class="btn-clear-selection" @click="selectedStudentIds = []">선택 해제</button>
      </div>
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
          :class="{
            'calendar__day--other-month': day.month !== 'current',
            'calendar__day--clickable': selectedClassId !== 'all' && selectedStudentIds.length > 0 && day.month === 'current'
          }"
          @click="handleDayClick(day)"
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

    <!-- Attendance Modal -->
    <AttendanceModal
      :is-open="isModalOpen"
      :student-name="selectedSessionForModal?.title || ''"
      :course-info="modalCourseInfo"
      :attendance-status="selectedSessionForModal?.attendanceStatus"
      @close="handleModalClose"
      @attended="handleAttended"
      @absent="handleAbsent"
      @makeup="handleMakeup"
      @delete="handleDelete"
    />

    <!-- Add Session Modal -->
    <div v-if="isAddModalOpen" class="modal-overlay" @click="isAddModalOpen = false">
      <div class="add-session-modal" @click.stop>
        <h3 class="add-session-modal__title">수업 일정 추가</h3>
        <div class="add-session-modal__content">
          <div class="add-session-modal__info">
            <p class="add-session-modal__label">학생</p>
            <p class="add-session-modal__value">
              {{ selectedStudents.map(s => s.name).join(', ') }}
              <span v-if="selectedStudents.length > 1" class="student-count">({{ selectedStudents.length }}명)</span>
            </p>
          </div>
          <div class="add-session-modal__info">
            <p class="add-session-modal__label">날짜</p>
            <p class="add-session-modal__value">{{ formatDateKorean(selectedDateForAdd) }}</p>
          </div>
          <div class="add-session-modal__time">
            <p class="add-session-modal__label">시간</p>
            <div class="add-session-modal__time-inputs">
              <select class="time-select" v-model="newSessionTime.start">
                <option v-for="h in 24" :key="h - 1">{{ h - 1 }}시</option>
              </select>
              <span class="time-separator">~</span>
              <select class="time-select" v-model="newSessionTime.end">
                <option v-for="h in endTimeOptions" :key="h">{{ h }}시</option>
              </select>
            </div>
          </div>
        </div>
        <div class="add-session-modal__actions">
          <button class="btn-cancel" @click="isAddModalOpen = false">취소</button>
          <button class="btn-confirm" @click="handleAddSession">추가</button>
        </div>
      </div>
    </div>

    <!-- Day Detail Modal (더보기) -->
    <DayDetailModal
      :show="isDayDetailModalOpen"
      :date="selectedDayForDetail"
      :schedules="selectedDayForDetail ? getScheduleForDate(selectedDayForDetail) : []"
      @close="closeDayDetailModal"
      @schedule-click="handleScheduleClick"
    />

    <!-- Schedule Register Modal -->
    <ScheduleRegisterModal
      :show="isScheduleRegisterModalOpen"
      :student="scheduleRegisterStudent"
      @close="isScheduleRegisterModalOpen = false"
      @register="handleScheduleRegister"
      @manual-register="handleManualRegister"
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

/* Student Selection Section */
.student-selection {
  display: flex;
  flex-direction: column;
  gap: 20px;
  padding: 24px;
  border: 1px solid #E8E8E8;
  border-radius: 12px;
  background-color: #FFFFFF;
}

.selection-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 20px;
}

.selection-title {
  font-size: 24px;
  font-weight: 600;
  line-height: 1.3;
  letter-spacing: -0.96px;
  color: #0F0F0F;
  margin: 0;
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

/* Students Grid */
.students-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  gap: 16px;
}

/* Student Card */
.student-card {
  position: relative;
  display: flex;
  flex-direction: column;
  gap: 16px;
  padding: 20px;
  background-color: #FFFFFF;
  border: 1px solid #E8E8E8;
  border-radius: 12px;
  cursor: pointer;
}

.student-card:hover {
  border-color: #1144FF;
  box-shadow: 0 2px 8px rgba(17, 68, 255, 0.1);
}

.student-card--selected {
  border-color: #1144FF;
  background-color: #F7F9FF;
}

.student-card__header {
  display: flex;
  align-items: center;
  gap: 12px;
}

.student-card__avatar {
  width: 48px;
  height: 48px;
  border-radius: 50%;
  object-fit: cover;
  flex-shrink: 0;
}

.student-card__title {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.student-card__badge {
  display: inline-flex;
  align-self: flex-start;
  padding: 4px 10px;
  border-radius: 4px;
  font-size: 12px;
  font-weight: 600;
  line-height: 1;
}

.student-card__badge--waiting {
  background-color: #FFF8E6;
  color: #E59E00;
}

.student-card__badge--active {
  background-color: #E6EBFF;
  color: #345EF8;
}

.student-card__name {
  font-size: 18px;
  font-weight: 600;
  line-height: 1.3;
  letter-spacing: -0.72px;
  color: #0F0F0F;
  margin: 0;
}

.student-card__check {
  position: absolute;
  top: 12px;
  right: 12px;
}

/* Progress Section */
.student-card__progress-section {
  display: flex;
  flex-direction: column;
  gap: 6px;
  padding-top: 12px;
  border-top: 1px solid #F0F0F0;
}

.student-card__progress-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.student-card__progress-label {
  font-size: 13px;
  font-weight: 500;
  color: #8A8A8A;
}

.student-card__progress-count {
  font-size: 13px;
  font-weight: 600;
  color: #345EF8;
}

.student-card__progress-bar {
  width: 100%;
  height: 8px;
  background-color: #DFE3F4;
  border-radius: 4px;
  overflow: hidden;
}

.student-card__progress-fill {
  height: 100%;
  background-color: #345EF8;
  border-radius: 4px;
  transition: width 0.3s ease;
}

.student-card__progress-detail {
  font-size: 12px;
  font-weight: 500;
  color: #8A8A8A;
  margin: 0;
}

/* Schedule Register Button */
.btn-schedule-register {
  width: 100%;
}

/* Selected Student Bar */
.selected-student-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16px 24px;
  background-color: #F7F9FF;
  border: 1px solid #E6EBFF;
  border-radius: 12px;
}

.selected-student-bar__left {
  display: flex;
  align-items: center;
}

.selected-student-bar__info {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.selected-student-bar__name {
  font-size: 18px;
  font-weight: 600;
  line-height: 1.3;
  letter-spacing: -0.72px;
  color: #0F0F0F;
  margin: 0;
}

.selected-student-bar__class {
  font-size: 14px;
  font-weight: 400;
  color: #8A8A8A;
  margin: 0;
}

.selected-student-bar__right {
  display: flex;
  align-items: center;
}

.selected-student-bar__progress {
  display: flex;
  align-items: center;
  gap: 8px;
}

.selected-student-bar__progress .progress-label {
  font-size: 14px;
  font-weight: 500;
  color: #8A8A8A;
}

.selected-student-bar__progress .progress-value {
  font-size: 16px;
  font-weight: 700;
  color: #1144FF;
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
  grid-template-columns: repeat(7, 1fr);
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
  grid-template-columns: repeat(7, 1fr);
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
}

.calendar__day--clickable {
  cursor: pointer;
}

.calendar__day--clickable:hover {
  background-color: #F7F8FB;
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
  z-index: 1000;
}

/* Add Session Modal */
.add-session-modal {
  background-color: #FFFFFF;
  border-radius: 12px;
  padding: 24px;
  width: 400px;
  max-width: 90%;
}

.add-session-modal__title {
  font-size: 20px;
  font-weight: 600;
  color: #0F0F0F;
  margin: 0 0 20px 0;
}

.add-session-modal__content {
  display: flex;
  flex-direction: column;
  gap: 16px;
  margin-bottom: 24px;
}

.add-session-modal__info {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.add-session-modal__label {
  font-size: 14px;
  font-weight: 500;
  color: #8A8A8A;
  margin: 0;
}

.add-session-modal__value {
  font-size: 14px;
  font-weight: 500;
  color: #0F0F0F;
  margin: 0;
}

.add-session-modal__time {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.add-session-modal__time-inputs {
  display: flex;
  align-items: center;
  gap: 10px;
}

.time-select {
  flex: 1;
  height: 48px;
  background-color: #FFFFFF;
  border: 1px solid #E0E0E0;
  border-radius: 6px;
  padding: 10px 13px;
  padding-right: 36px;
  font-size: 18px;
  font-weight: 500;
  letter-spacing: -0.72px;
  color: #0F0F0F;
  background-image: url('@/assets/icons/dropdown.svg');
  background-repeat: no-repeat;
  background-position: right 12px center;
  background-size: 20px 20px;
  cursor: pointer;
  appearance: none;
  -webkit-appearance: none;
  -moz-appearance: none;
  box-shadow: 0 2px 2px 0 rgba(134, 134, 150, 0.10);
}

.time-separator {
  font-size: 16px;
  font-weight: 500;
  line-height: 1.4;
  letter-spacing: -0.64px;
  color: #8A8A8A;
}

.add-session-modal__actions {
  display: flex;
  gap: 10px;
}

.btn-cancel {
  flex: 1;
  padding: 12px;
  background-color: #F7F8FB;
  border: 1px solid #E8E8E8;
  border-radius: 6px;
  font-size: 14px;
  font-weight: 500;
  color: #585858;
  cursor: pointer;
}

.btn-confirm {
  flex: 1;
  padding: 12px;
  background-color: #1144FF;
  border: none;
  border-radius: 6px;
  font-size: 14px;
  font-weight: 500;
  color: #FFFFFF;
  cursor: pointer;
}

.selected-count {
  font-size: 14px;
  font-weight: 600;
  color: #1144FF;
}

.btn-clear-selection {
  padding: 8px 12px;
  background-color: #F5F5F5;
  border: 1px solid #E8E8E8;
  border-radius: 6px;
  font-size: 13px;
  font-weight: 500;
  color: #666;
  cursor: pointer;
  margin-left: 12px;
}

.btn-clear-selection:hover {
  background-color: #E8E8E8;
}

.student-count {
  font-size: 13px;
  color: #8A8A8A;
  margin-left: 4px;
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

  /* Student Selection Section */
  .student-selection {
    gap: 16px;
  }

  .selection-header {
    flex-direction: column;
    align-items: stretch;
    gap: 12px;
  }

  .selection-title {
    font-size: 20px;
  }

  .filter-dropdown {
    width: 100%;
    min-width: unset;
  }

  .students-grid {
    grid-template-columns: 1fr;
    gap: 12px;
  }

  .student-card {
    padding: 16px;
    gap: 12px;
  }

  .student-card__header {
    gap: 10px;
  }

  .student-card__avatar {
    width: 40px;
    height: 40px;
  }

  .student-card__badge {
    font-size: 11px;
    padding: 3px 8px;
  }

  .student-card__name {
    font-size: 16px;
  }

  .student-card__check svg {
    width: 18px;
    height: 18px;
  }

  .student-card__progress-section {
    padding-top: 10px;
    gap: 4px;
  }

  .student-card__progress-label,
  .student-card__progress-count {
    font-size: 12px;
  }

  .student-card__progress-bar {
    height: 6px;
  }

  .student-card__progress-detail {
    font-size: 11px;
  }

  .selected-student-bar {
    flex-direction: column;
    align-items: stretch;
    gap: 12px;
    padding: 16px;
  }

  .selected-student-bar__name {
    font-size: 16px;
  }

  .selected-student-bar__class {
    font-size: 13px;
  }

  .selected-student-bar__right {
    justify-content: space-between;
    padding-top: 12px;
    border-top: 1px solid #E6EBFF;
  }

  .selected-student-bar__progress .progress-label {
    font-size: 13px;
  }

  .selected-student-bar__progress .progress-value {
    font-size: 14px;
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
    grid-template-columns: repeat(7, 1fr);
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
    grid-template-columns: repeat(7, 1fr);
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
}
</style>
