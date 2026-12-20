<script setup>
import { ref, watch } from 'vue'
import Modal from '@/components/common/Modal.vue'
import Checkbox from '@/components/common/Checkbox.vue'
import DatePicker from '@/components/common/DatePicker.vue'

const props = defineProps({
  show: {
    type: Boolean,
    default: false
  },
  student: {
    type: Object,
    default: null
  }
})

const emit = defineEmits(['close', 'register', 'manual-register'])

// 수동 등록 여부
const isManualSchedule = ref(false)

// 시작 날짜
const scheduleStartDate = ref(null)
const showStartDatePicker = ref(false)

// 요일별 설정
const weekDays = ref([
  { value: 0, label: '일', selected: false, startTime: 10, endTime: 11 },
  { value: 1, label: '월', selected: false, startTime: 10, endTime: 11 },
  { value: 2, label: '화', selected: false, startTime: 10, endTime: 11 },
  { value: 3, label: '수', selected: false, startTime: 10, endTime: 11 },
  { value: 4, label: '목', selected: false, startTime: 10, endTime: 11 },
  { value: 5, label: '금', selected: false, startTime: 10, endTime: 11 },
  { value: 6, label: '토', selected: false, startTime: 10, endTime: 11 }
])

// 확인 모달
const isConfirmModalOpen = ref(false)
const pendingSessions = ref([])

// 모달 열릴 때 초기화
watch(() => props.show, (newVal) => {
  if (newVal) {
    isManualSchedule.value = false
    scheduleStartDate.value = null
    weekDays.value.forEach(day => {
      day.selected = false
      day.startTime = 10
      day.endTime = 11
    })
  }
})

// 요일별 시작 시간 변경 시 종료 시간 자동 조정
watch(weekDays, (days) => {
  days.forEach(day => {
    if (day.endTime <= day.startTime) {
      day.endTime = day.startTime + 1
    }
  })
}, { deep: true })

// 시작 날짜 표시 포맷
const formatStartDateDisplay = (date) => {
  if (!date) return ''
  return `${date.getFullYear()}.${String(date.getMonth() + 1).padStart(2, '0')}.${String(date.getDate()).padStart(2, '0')}`
}

// 시작 날짜 선택 핸들러
const handleStartDateSelect = (date) => {
  scheduleStartDate.value = date
}

// 등록 버튼 클릭
const handleRegister = () => {
  if (!props.student) return

  const totalSessions = props.student.totalSessions

  // 수동 등록인 경우
  if (isManualSchedule.value) {
    emit('manual-register')
    emit('close')
    return
  }

  // 유효성 검사
  const selectedDays = weekDays.value.filter(d => d.selected)
  if (selectedDays.length === 0) {
    alert('최소 하나의 요일을 선택해주세요.')
    return
  }
  if (!scheduleStartDate.value) {
    alert('시작 날짜를 선택해주세요.')
    return
  }

  // 일정 생성 로직
  const sessions = []
  const startDate = new Date(scheduleStartDate.value)
  let currentDate = new Date(startDate)
  let sessionCount = 0

  // 총 횟수만큼 세션 생성
  while (sessionCount < totalSessions) {
    const dayOfWeek = currentDate.getDay()
    const matchingDay = selectedDays.find(d => d.value === dayOfWeek)

    if (matchingDay) {
      const scheduledAt = new Date(currentDate)
      scheduledAt.setHours(matchingDay.startTime, 0, 0, 0)

      sessions.push({
        scheduledAt: scheduledAt.toISOString(),
        startTime: `${String(matchingDay.startTime).padStart(2, '0')}:00`,
        endTime: `${String(matchingDay.endTime).padStart(2, '0')}:00`
      })
      sessionCount++
    }

    currentDate.setDate(currentDate.getDate() + 1)

    // 무한 루프 방지 (최대 1년)
    if (currentDate - startDate > 365 * 24 * 60 * 60 * 1000) {
      break
    }
  }

  // 확인 모달 표시
  pendingSessions.value = sessions
  isConfirmModalOpen.value = true
}

// 등록 확정
const confirmRegister = () => {
  emit('register', {
    bookingId: props.student.bookingId,
    sessions: pendingSessions.value
  })
  isConfirmModalOpen.value = false
  pendingSessions.value = []
}

// 확인 취소
const cancelConfirm = () => {
  isConfirmModalOpen.value = false
  pendingSessions.value = []
}

// 모달 닫기
const handleClose = () => {
  emit('close')
}
</script>

<template>
  <!-- Schedule Register Modal -->
  <Modal
    :show="show"
    title="일정 등록"
    max-width="480px"
    confirm-text="등록"
    cancel-text="취소"
    @close="handleClose"
    @confirm="handleRegister"
    @cancel="handleClose"
  >
    <div class="register-content">
      <!-- 학생 정보 -->
      <div class="register-info-row">
        <span class="register-label">학생</span>
        <span class="register-value">{{ student?.name }}</span>
      </div>
      <div class="register-info-row">
        <span class="register-label">총 횟수</span>
        <span class="register-value">{{ student?.totalSessions }}회</span>
      </div>

      <!-- 수동 등록 체크박스 -->
      <div class="manual-checkbox">
        <Checkbox v-model="isManualSchedule" label="날짜별 수업일정 등록 (고정 요일 미설정)" />
      </div>

      <!-- 고정 요일 설정 (수동 아닐 때만) -->
      <div v-if="!isManualSchedule" class="fixed-schedule-section">
        <p class="section-label">고정 요일 및 시간</p>

        <div class="day-schedule-list">
          <div v-for="day in weekDays" :key="day.value" class="day-schedule-item">
            <div class="day-checkbox">
              <Checkbox v-model="day.selected" :label="day.label" />
            </div>
            <div v-if="day.selected" class="day-time-select">
              <select v-model="day.startTime" class="time-select-sm">
                <option v-for="h in 24" :key="h - 1" :value="h - 1">{{ h - 1 }}시</option>
              </select>
              <span>~</span>
              <select v-model="day.endTime" class="time-select-sm">
                <option v-for="h in (24 - day.startTime)" :key="day.startTime + h" :value="day.startTime + h">{{ day.startTime + h }}시</option>
              </select>
            </div>
          </div>
        </div>

        <!-- 시작 날짜 -->
        <div class="start-date-section">
          <p class="section-label">시작 날짜</p>
          <div class="date-input-wrapper" @click="showStartDatePicker = true">
            <span class="date-placeholder" :class="{ 'date-selected': scheduleStartDate }">
              {{ scheduleStartDate ? formatStartDateDisplay(scheduleStartDate) : '날짜 선택' }}
            </span>
            <img src="@/assets/icons/calendar.svg" alt="calendar" />
          </div>
        </div>
      </div>
    </div>
  </Modal>

  <!-- Start Date Picker -->
  <DatePicker
    v-model="showStartDatePicker"
    :initial-date="scheduleStartDate"
    @select="handleStartDateSelect"
  />

  <!-- Schedule Confirm Modal -->
  <Modal
    :show="isConfirmModalOpen"
    title="일정을 등록하시겠습니까?"
    description="일정 등록 시 기존에 등록된 모든 일정이 삭제되고 새로운 일정으로 대체됩니다."
    variant="centered"
    :show-header="false"
    confirm-text="등록"
    cancel-text="취소"
    @close="cancelConfirm"
    @confirm="confirmRegister"
    @cancel="cancelConfirm"
  >
    <div class="confirm-info">
      <p><span class="confirm-info__label">학생</span>{{ student?.name }}</p>
      <p><span class="confirm-info__label">등록 일정</span>{{ pendingSessions.length }}개</p>
    </div>
  </Modal>
</template>

<style scoped>
.register-content {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.register-info-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.register-label {
  font-size: 14px;
  font-weight: 500;
  color: #8A8A8A;
}

.register-value {
  font-size: 14px;
  font-weight: 600;
  color: #0F0F0F;
}

.manual-checkbox {
  padding: 12px 16px;
  background-color: #F7F8FB;
  border-radius: 8px;
}

.fixed-schedule-section {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.section-label {
  font-size: 14px;
  font-weight: 600;
  color: #0F0F0F;
  margin: 0;
}

.day-schedule-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.day-schedule-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 8px 12px;
  background-color: #FAFAFA;
  border-radius: 6px;
}

.day-checkbox {
  min-width: 60px;
}

.day-time-select {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-left: auto;
}

.day-time-select span {
  font-size: 16px;
  font-weight: 500;
  line-height: 1.4;
  letter-spacing: -0.64px;
  color: #8A8A8A;
}

.time-select-sm {
  width: 110px;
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

.start-date-section {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.date-input-wrapper {
  display: flex;
  justify-content: space-between;
  align-items: center;
  height: 48px;
  padding: 12px 16px;
  border: 1px solid #E0E0E0;
  border-radius: 6px;
  background-color: #FFFFFF;
  cursor: pointer;
  box-shadow: 0 2px 2px 0 rgba(134, 134, 150, 0.10);
}

.date-input-wrapper img {
  width: 20px;
  height: 20px;
}

.date-placeholder {
  font-size: 16px;
  font-weight: 500;
  color: #8C8C8C;
}

.date-placeholder.date-selected {
  color: #0F0F0F;
}

/* Confirm Info */
.confirm-info {
  background-color: #F7F8FB;
  border-radius: 8px;
  padding: 16px 20px;
  width: 100%;
}

.confirm-info p {
  display: flex;
  justify-content: space-between;
  font-size: 14px;
  font-weight: 500;
  color: #0F0F0F;
  margin: 0;
}

.confirm-info p + p {
  margin-top: 10px;
}

.confirm-info__label {
  color: #8A8A8A;
}
</style>
