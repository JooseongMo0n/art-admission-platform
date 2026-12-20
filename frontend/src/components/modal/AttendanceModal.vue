<script setup>
import { ref, computed, watch } from 'vue'
import Modal from '@/components/common/Modal.vue'
import DatePicker from '@/components/common/DatePicker.vue'

const props = defineProps({
  isOpen: {
    type: Boolean,
    required: true
  },
  studentName: {
    type: String,
    required: true
  },
  courseInfo: {
    type: Object,
    required: true
  },
  attendanceStatus: {
    type: String,
    default: null
  }
})

const emit = defineEmits([
  'close',
  'attended',
  'absent',
  'makeup',
  'delete'
])

// Form data
const makeupDate = ref(null)
const startTime = ref('10시')
const endTime = ref('11시')

// Date picker state
const showDatePicker = ref(false)

// 삭제 확인 모달
const showDeleteConfirm = ref(false)

// Computed
const makeupDateDisplay = computed(() => {
  if (!makeupDate.value) return ''
  const date = makeupDate.value
  return `${date.getFullYear()}.${String(date.getMonth() + 1).padStart(2, '0')}.${String(date.getDate()).padStart(2, '0')}`
})

// 종료 시간 옵션 (시작 시간 이후만)
const endTimeOptions = computed(() => {
  const startHour = parseInt(startTime.value.replace('시', ''))
  const options = []
  for (let h = startHour + 1; h <= 24; h++) {
    options.push(h)
  }
  return options
})

// 모달 열릴 때 초기화
watch(() => props.isOpen, (newVal) => {
  if (newVal) {
    makeupDate.value = null
    startTime.value = '10시'
    endTime.value = '11시'
  }
})

// 시작 시간 변경 시 종료 시간 자동 조정
watch(startTime, (newStart) => {
  const startHour = parseInt(newStart.replace('시', ''))
  const endHour = parseInt(endTime.value.replace('시', ''))
  if (endHour <= startHour) {
    endTime.value = `${startHour + 1}시`
  }
})

// Handlers
const handleClose = () => {
  emit('close')
}

const openDatePicker = () => {
  showDatePicker.value = true
}

const handleDateSelect = (date) => {
  makeupDate.value = date
}

const handleAttended = () => {
  emit('attended')
  emit('close')
}

const handleAbsent = () => {
  emit('absent')
  emit('close')
}

const handleDelete = () => {
  showDeleteConfirm.value = true
}

const confirmDelete = () => {
  emit('delete')
  showDeleteConfirm.value = false
  emit('close')
}

const handleMakeup = () => {
  if (!makeupDate.value) {
    alert('보강 날짜를 선택해주세요.')
    return
  }
  // Date를 YYYY-MM-DD 형식 문자열로 변환
  const year = makeupDate.value.getFullYear()
  const month = String(makeupDate.value.getMonth() + 1).padStart(2, '0')
  const day = String(makeupDate.value.getDate()).padStart(2, '0')
  const dateStr = `${year}-${month}-${day}`

  emit('makeup', {
    makeupDate: dateStr,
    startTime: startTime.value,
    endTime: endTime.value
  })
  emit('close')
}
</script>

<template>
  <!-- Main Modal -->
  <Modal
    :show="isOpen"
    title="보강 및 결석처리"
    max-width="488px"
    :show-footer="false"
    :z-index="1100"
    @close="handleClose"
  >
    <div class="attendance-content">
      <!-- Course Info Card -->
      <div class="course-card">
        <div class="course-thumbnail">
          <img :src="courseInfo.thumbnail" alt="강의 썸네일" />
        </div>
        <div class="course-details">
          <p class="course-title">{{ courseInfo.title }}</p>
          <div class="course-schedule">
            <span class="schedule-label">강의 일정</span>
            <span class="schedule-time">{{ courseInfo.schedule }}</span>
          </div>
          <div class="progress-section">
            <div class="progress-label-wrapper">
              <span class="progress-label">진행 횟수</span>
              <span class="progress-count">{{ courseInfo.progress }}</span>
            </div>
            <div class="progress-bar-wrapper">
              <div class="progress-bar" :style="{ width: courseInfo.progressPercent + '%' }"></div>
            </div>
          </div>
        </div>
      </div>

      <!-- Form Fields -->
      <div class="form-section">
        <!-- 학생 이름 -->
        <div class="form-row">
          <label class="form-label">학생 이름</label>
          <p class="form-value">{{ studentName }}</p>
        </div>

        <!-- 보강 관련 UI (출석 상태에서만 표시) -->
        <template v-if="attendanceStatus === 'attended'">
          <!-- Makeup Date -->
          <div class="form-row">
            <label class="form-label">보강 날짜</label>
            <div class="date-input-wrapper" @click="openDatePicker">
              <span class="date-placeholder" :class="{ 'date-selected': makeupDate }">{{ makeupDateDisplay || '기간 선택' }}</span>
              <img src="@/assets/icons/calendar.svg" alt="calendar" />
            </div>
          </div>

          <!-- Makeup Time -->
          <div class="form-row">
            <label class="form-label">보강 시간</label>
            <div class="time-select-wrapper">
              <select class="time-select" v-model="startTime">
                <option v-for="h in 24" :key="h - 1">{{ h - 1 }}시</option>
              </select>
              <span class="time-separator">~</span>
              <select class="time-select" v-model="endTime">
                <option v-for="h in endTimeOptions" :key="h">{{ h }}시</option>
              </select>
            </div>
          </div>

          <!-- Notice -->
          <div class="notice-box">
            <p>보강은 반드시 학생과 채팅을 통해 시간 조율 후 설정해주세요.</p>
            <p>보강 처리를 완료하면, 기존 강의는 '결석'으로 표시/보강 예정일은 '보강'으로 변경됩니다</p>
          </div>
        </template>
      </div>

      <!-- Action Buttons -->
      <div v-if="attendanceStatus === 'attended'" class="action-buttons">
        <button class="btn-absent" @click="handleAbsent">
          결석 처리
        </button>
        <button class="btn-makeup" @click="handleMakeup">
          보강 설정
        </button>
      </div>
      <div v-else-if="attendanceStatus === 'absent'" class="action-buttons">
        <button class="btn-attended" @click="handleAttended">
          출석
        </button>
      </div>
      <!-- 예정(null)인 경우 버튼 없음 -->
      <button class="btn-delete" @click="handleDelete">
        일정 삭제
      </button>
    </div>
  </Modal>

  <!-- Date Picker -->
  <DatePicker
    v-model="showDatePicker"
    :initial-date="makeupDate"
    @select="handleDateSelect"
  />

  <!-- Delete Confirm Modal -->
  <Modal
    :show="showDeleteConfirm"
    title="일정을 삭제하시겠습니까?"
    description="삭제된 일정은 복구할 수 없습니다."
    variant="centered"
    :show-header="false"
    :z-index="1200"
    confirm-text="삭제"
    cancel-text="취소"
    @close="showDeleteConfirm = false"
    @confirm="confirmDelete"
    @cancel="showDeleteConfirm = false"
  />
</template>

<style scoped>
.attendance-content {
  display: flex;
  flex-direction: column;
  gap: 10px;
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
  text-transform: uppercase;
}

.course-schedule {
  display: flex;
  gap: 10px;
  align-items: center;
}

.schedule-label {
  font-size: 16px;
  font-weight: 600;
  letter-spacing: -0.64px;
  color: #1144FF;
}

.schedule-time {
  font-size: 16px;
  font-weight: 500;
  letter-spacing: -0.64px;
  color: #8A8A8A;
}

.progress-section {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.progress-label-wrapper {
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

/* Date Input */
.date-input-wrapper {
  flex: 1;
  height: 48px;
  padding: 12px 16px;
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
  font-size: 16px;
  font-weight: 500;
  letter-spacing: -0.64px;
  color: #8C8C8C;
}

.date-placeholder.date-selected {
  color: #0F0F0F;
}

.date-input-wrapper img {
  width: 20px;
  height: 20px;
}

/* Time Select */
.time-select-wrapper {
  flex: 1;
  display: flex;
  gap: 10px;
  align-items: center;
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

/* Notice Box */
.notice-box {
  background-color: #F7F8FB;
  border: 1px solid #E1E3E9;
  border-radius: 4px;
  padding: 20px;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.notice-box p {
  font-size: 14px;
  font-weight: 500;
  line-height: 1.5;
  letter-spacing: -0.56px;
  color: #1144FF;
  margin: 0;
}

/* Action Buttons */
.action-buttons {
  display: flex;
  gap: 10px;
  width: 100%;
}

.btn-attended,
.btn-absent,
.btn-makeup {
  flex: 1;
  padding: 16px 12px;
  border: none;
  border-radius: 6px;
  font-size: 15px;
  font-weight: 600;
  line-height: 1;
  letter-spacing: -0.6px;
  color: #FFFFFF;
  cursor: pointer;
  transition: opacity 0.2s ease;
}

.btn-attended {
  background-color: #1144FF;
}

.btn-attended:hover {
  opacity: 0.9;
}

.btn-absent {
  background-color: #E85555;
}

.btn-absent:hover {
  opacity: 0.9;
}

.btn-makeup {
  background-color: #FFAF02;
}

.btn-makeup:hover {
  opacity: 0.9;
}

.btn-delete {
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

.btn-delete:hover {
  background-color: #F7F8FB;
}
</style>
