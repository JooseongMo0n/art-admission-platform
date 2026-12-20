<template>
  <!-- Date Picker Modal -->
  <div v-if="modelValue" class="modal-overlay" @click="close">
    <div class="date-picker-modal" @click.stop>
      <div class="modal-header">
        <h3 class="modal-title">날짜 선택</h3>
        <button class="close-button" @click="close">×</button>
      </div>
      <div class="month-selector" @click="openMonthPicker">
        <span class="month-display">{{ currentYear }}년 {{ currentMonth }}월</span>
        <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
          <path d="M5 7.5L10 12.5L15 7.5" stroke="#0F0F0F" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
        </svg>
      </div>
      <div class="month-navigation">
        <button class="nav-button" @click="previousMonth">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
            <path d="M15 18L9 12L15 6" stroke="#1144FF" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
          </svg>
        </button>
        <button class="nav-button" @click="nextMonth">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
            <path d="M9 18L15 12L9 6" stroke="#1144FF" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
          </svg>
        </button>
      </div>
      <div class="calendar">
        <div class="weekdays">
          <div class="weekday">일</div>
          <div class="weekday">월</div>
          <div class="weekday">화</div>
          <div class="weekday">수</div>
          <div class="weekday">목</div>
          <div class="weekday">금</div>
          <div class="weekday">토</div>
        </div>
        <div class="dates">
          <div
            v-for="day in calendarDays"
            :key="day.id"
            class="date-cell"
            :class="{
              'selected': day.isSelected,
              'empty': !day.date,
              'disabled': day.isDisabled
            }"
            @click="selectDate(day)"
          >
            {{ day.date }}
          </div>
        </div>
      </div>
      <button class="confirm-button" @click="confirmDate">
        {{ selectedDate ? formatDateFull(selectedDate) : '날짜를 선택하세요' }}
      </button>
    </div>
  </div>

  <!-- Month Picker Modal -->
  <div v-if="showMonthPicker" class="modal-overlay" @click="closeMonthPicker">
    <div class="month-picker-modal" @click.stop>
      <div class="modal-header">
        <h3 class="modal-title">조회 월 선택</h3>
        <button class="close-button" @click="closeMonthPicker">×</button>
      </div>
      <p class="month-picker-subtitle">이번달부터 1년 이내로 조의 가능합니다.</p>
      <div class="year-selector">
        <button class="year-nav" @click="decreaseYear">
          <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
            <path d="M15 13L10 8L5 13" stroke="#0F0F0F" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
          </svg>
        </button>
        <span class="year-display">{{ selectedYear }}년</span>
        <button class="year-nav" @click="increaseYear">
          <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
            <path d="M5 7L10 12L15 7" stroke="#0F0F0F" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
          </svg>
        </button>
      </div>
      <div class="months-grid">
        <div
          v-for="month in 12"
          :key="month"
          class="month-cell"
          :class="{
            'selected': month === selectedMonthNumber,
            'disabled': isMonthDisabled(month)
          }"
          @click="selectMonth(month)"
        >
          {{ month }}월
        </div>
      </div>
      <button class="confirm-button" @click="confirmMonth">확인</button>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, watch } from 'vue'

const props = defineProps({
  modelValue: {
    type: Boolean,
    default: false
  },
  initialDate: {
    type: Date,
    default: null
  },
  monthOnly: {
    type: Boolean,
    default: false
  }
})

const emit = defineEmits(['update:modelValue', 'select', 'selectMonth'])

// Modal state
const showMonthPicker = ref(false)
const selectedDate = ref(null)

// Calendar state
const currentYear = ref(new Date().getFullYear())
const currentMonth = ref(new Date().getMonth() + 1)
const selectedYear = ref(new Date().getFullYear())
const selectedMonthNumber = ref(new Date().getMonth() + 1)

// Watch for initial date changes
watch(() => props.initialDate, (newDate) => {
  if (newDate) {
    currentYear.value = newDate.getFullYear()
    currentMonth.value = newDate.getMonth() + 1
    selectedDate.value = newDate
  }
}, { immediate: true })

// Watch for modal open
watch(() => props.modelValue, (isOpen) => {
  if (isOpen && props.monthOnly) {
    // 월만 선택 모드일 경우 바로 월 선택 표시
    const now = new Date()
    selectedYear.value = props.initialDate ? props.initialDate.getFullYear() : now.getFullYear()
    selectedMonthNumber.value = props.initialDate ? props.initialDate.getMonth() + 1 : now.getMonth() + 1
    showMonthPicker.value = true
  } else if (isOpen && props.initialDate) {
    currentYear.value = props.initialDate.getFullYear()
    currentMonth.value = props.initialDate.getMonth() + 1
    selectedDate.value = props.initialDate
  } else if (isOpen && !props.initialDate) {
    const now = new Date()
    currentYear.value = now.getFullYear()
    currentMonth.value = now.getMonth() + 1
    selectedDate.value = null
  }
})

// Generate calendar days
const calendarDays = computed(() => {
  const year = currentYear.value
  const month = currentMonth.value
  const firstDay = new Date(year, month - 1, 1).getDay()
  const daysInMonth = new Date(year, month, 0).getDate()

  const days = []

  // Empty cells before first day
  for (let i = 0; i < firstDay; i++) {
    days.push({ id: `empty-${i}`, date: null, isSelected: false, isDisabled: true })
  }

  // Actual days
  for (let i = 1; i <= daysInMonth; i++) {
    const date = new Date(year, month - 1, i)
    const isSelected = selectedDate.value &&
      selectedDate.value.getDate() === i &&
      selectedDate.value.getMonth() === month - 1 &&
      selectedDate.value.getFullYear() === year

    days.push({
      id: `day-${i}`,
      date: i,
      fullDate: date,
      isSelected,
      isDisabled: false
    })
  }

  return days
})

// Date picker functions
const close = () => {
  emit('update:modelValue', false)
  selectedDate.value = null
}

const selectDate = (day) => {
  if (!day.date || day.isDisabled) return
  selectedDate.value = day.fullDate
}

const confirmDate = () => {
  if (!selectedDate.value) return
  emit('select', selectedDate.value)
  close()
}

const previousMonth = () => {
  if (currentMonth.value === 1) {
    currentMonth.value = 12
    currentYear.value--
  } else {
    currentMonth.value--
  }
}

const nextMonth = () => {
  if (currentMonth.value === 12) {
    currentMonth.value = 1
    currentYear.value++
  } else {
    currentMonth.value++
  }
}

// Month picker functions
const openMonthPicker = () => {
  selectedYear.value = currentYear.value
  selectedMonthNumber.value = currentMonth.value
  showMonthPicker.value = true
}

const closeMonthPicker = () => {
  showMonthPicker.value = false
  if (props.monthOnly) {
    emit('update:modelValue', false)
  }
}

const selectMonth = (month) => {
  if (isMonthDisabled(month)) return
  selectedMonthNumber.value = month
}

const confirmMonth = () => {
  if (props.monthOnly) {
    // 월만 선택 모드일 경우 선택된 월 emit하고 닫기
    emit('selectMonth', { year: selectedYear.value, month: selectedMonthNumber.value })
    closeMonthPicker()
    emit('update:modelValue', false)
  } else {
    currentYear.value = selectedYear.value
    currentMonth.value = selectedMonthNumber.value
    closeMonthPicker()
  }
}

const decreaseYear = () => {
  selectedYear.value--
}

const increaseYear = () => {
  selectedYear.value++
}

const isMonthDisabled = (month) => {
  return false
}

// Format functions
const formatDateFull = (date) => {
  if (!date) return ''
  const year = date.getFullYear()
  const month = date.getMonth() + 1
  const day = date.getDate()
  return `${year}년 ${month}월 ${day}일 선택`
}
</script>

<style scoped>
/* Date Picker Modal Styles */
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: rgba(0, 0, 0, 0.5);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 1500;
}

.date-picker-modal,
.month-picker-modal {
  background-color: #FFFFFF;
  border-radius: 16px;
  padding: 24px;
  width: 400px;
  max-width: 90vw;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.15);
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.modal-title {
  font-size: 20px;
  font-weight: 700;
  line-height: 1.3;
  letter-spacing: -0.8px;
  color: #0F0F0F;
  margin: 0;
}

.close-button {
  background: none;
  border: none;
  font-size: 28px;
  color: #8A8A8A;
  cursor: pointer;
  padding: 0;
  width: 28px;
  height: 28px;
  display: flex;
  align-items: center;
  justify-content: center;
  line-height: 1;
}

.close-button:hover {
  color: #0F0F0F;
}

/* Month Selector */
.month-selector {
  display: flex;
  align-items: center;
  gap: 8px;
  cursor: pointer;
  margin-bottom: 16px;
  justify-content: center;
}

.month-display {
  font-size: 20px;
  font-weight: 700;
  line-height: 1.3;
  letter-spacing: -0.8px;
  color: #0F0F0F;
}

.month-navigation {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.nav-button {
  background: none;
  border: none;
  cursor: pointer;
  padding: 4px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.nav-button:hover {
  opacity: 0.7;
}

/* Calendar */
.calendar {
  margin-bottom: 20px;
}

.weekdays {
  display: grid;
  grid-template-columns: repeat(7, 1fr);
  gap: 8px;
  margin-bottom: 12px;
}

.weekday {
  text-align: center;
  font-size: 14px;
  font-weight: 500;
  line-height: 1.3;
  letter-spacing: -0.56px;
  color: #8A8A8A;
  padding: 8px 0;
}

.dates {
  display: grid;
  grid-template-columns: repeat(7, 1fr);
  gap: 8px;
}

.date-cell {
  aspect-ratio: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 16px;
  font-weight: 500;
  line-height: 1.3;
  letter-spacing: -0.64px;
  color: #0F0F0F;
  border-radius: 50%;
  cursor: pointer;
  transition: background-color 0s, color 0s;
}

.date-cell:not(.empty):not(.disabled):not(.selected):hover {
  background-color: #F0F0F0;
}

.date-cell.selected {
  background-color: #1144FF !important;
  color: #FFFFFF !important;
}

.date-cell.empty {
  cursor: default;
}

.date-cell.disabled {
  color: #CCCCCC;
  cursor: not-allowed;
}

/* Confirm Button */
.confirm-button {
  width: 100%;
  padding: 16px;
  background-color: #1144FF;
  color: #FFFFFF;
  border: none;
  border-radius: 8px;
  font-size: 16px;
  font-weight: 600;
  line-height: 1.3;
  letter-spacing: -0.64px;
  cursor: pointer;
  transition: background-color 0.2s;
}

.confirm-button:hover {
  background-color: #0033DD;
}

.confirm-button:disabled {
  background-color: #CCCCCC;
  cursor: not-allowed;
}

/* Month Picker Specific Styles */
.month-picker-subtitle {
  font-size: 14px;
  font-weight: 400;
  line-height: 1.3;
  letter-spacing: -0.56px;
  color: #8A8A8A;
  margin: 0 0 20px 0;
  text-align: center;
}

.year-selector {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 20px;
  margin-bottom: 24px;
}

.year-nav {
  background: none;
  border: none;
  cursor: pointer;
  padding: 4px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.year-nav:hover {
  opacity: 0.7;
}

.year-display {
  font-size: 20px;
  font-weight: 700;
  line-height: 1.3;
  letter-spacing: -0.8px;
  color: #0F0F0F;
  min-width: 80px;
  text-align: center;
}

.months-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 12px;
  margin-bottom: 24px;
}

.month-cell {
  padding: 16px;
  text-align: center;
  font-size: 16px;
  font-weight: 500;
  line-height: 1.3;
  letter-spacing: -0.64px;
  color: #0F0F0F;
  border-radius: 8px;
  cursor: pointer;
  transition: background-color 0s, color 0s;
}

.month-cell:not(.disabled):not(.selected):hover {
  background-color: #F0F0F0;
}

.month-cell.selected {
  background-color: #1144FF !important;
  color: #FFFFFF !important;
}

.month-cell.disabled {
  color: #CCCCCC;
  cursor: not-allowed;
  pointer-events: none;
}

/* Mobile Responsive for Modals */
@media (max-width: 768px) {
  .date-picker-modal,
  .month-picker-modal {
    width: 90vw;
    padding: 20px;
  }

  .modal-title {
    font-size: 18px;
  }

  .month-display,
  .year-display {
    font-size: 18px;
  }

  .date-cell {
    font-size: 14px;
  }

  .weekday {
    font-size: 12px;
  }
}
</style>
