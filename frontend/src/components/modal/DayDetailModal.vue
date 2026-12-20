<script setup>
import { computed } from 'vue'
import Modal from '@/components/common/Modal.vue'
import ScheduleItem from '@/components/common/ScheduleItem.vue'

const props = defineProps({
  show: {
    type: Boolean,
    default: false
  },
  date: {
    type: Date,
    default: null
  },
  schedules: {
    type: Array,
    default: () => []
  }
})

const emit = defineEmits(['close', 'schedule-click'])

// 모달 타이틀
const modalTitle = computed(() => {
  if (!props.date) return '일정'
  const year = props.date.getFullYear()
  const month = props.date.getMonth() + 1
  const day = props.date.getDate()
  return `${year}년 ${month}월 ${day}일 일정`
})

// 모달 닫기
const handleClose = () => {
  emit('close')
}

// 일정 클릭
const handleScheduleClick = (schedule) => {
  emit('schedule-click', schedule)
}
</script>

<template>
  <Modal
    :show="show"
    :title="modalTitle"
    max-width="400px"
    :show-footer="false"
    @close="handleClose"
  >
    <div class="day-detail-content">
      <ScheduleItem
        v-for="(schedule, index) in schedules"
        :key="index"
        :schedule="schedule"
        @click="handleScheduleClick(schedule)"
      />
      <div v-if="schedules.length === 0" class="empty-state">
        <p>등록된 일정이 없습니다.</p>
      </div>
    </div>
  </Modal>
</template>

<style scoped>
.day-detail-content {
  display: flex;
  flex-direction: column;
  gap: 12px;
  max-height: 400px;
  overflow-y: auto;
  scrollbar-width: thin;
  scrollbar-color: #D9D9D9 #F5F5F5;
}

/* 스크롤바 스타일 */
.day-detail-content::-webkit-scrollbar {
  width: 6px;
}

.day-detail-content::-webkit-scrollbar-track {
  background: #F5F5F5;
  border-radius: 3px;
}

.day-detail-content::-webkit-scrollbar-thumb {
  background-color: #D9D9D9;
  border-radius: 3px;
}

.day-detail-content::-webkit-scrollbar-thumb:hover {
  background-color: #BFBFBF;
}

/* ScheduleItem 스타일 오버라이드 - 모달 내에서 일관된 스타일 유지 */
.day-detail-content :deep(.schedule-item) {
  padding: 12px;
  min-height: 60px;
}

.day-detail-content :deep(.schedule-item__info) {
  gap: 6px;
}

.day-detail-content :deep(.schedule-item__title) {
  font-size: 14px;
  font-weight: 600;
  max-width: 180px;
}

.day-detail-content :deep(.schedule-item__time) {
  font-size: 13px;
}

.day-detail-content :deep(.schedule-item__status) {
  padding: 6px 10px;
  font-size: 13px;
}

.empty-state {
  padding: 40px 20px;
  text-align: center;
}

.empty-state p {
  font-size: 14px;
  font-weight: 400;
  color: #8A8A8A;
  margin: 0;
}
</style>
