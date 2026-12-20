<script setup>
defineProps({
  schedule: {
    type: Object,
    required: true
  },
  compact: {
    type: Boolean,
    default: false
  }
})

const emit = defineEmits(['click'])

const handleClick = () => {
  emit('click')
}
</script>

<template>
  <div
    class="schedule-item"
    :class="{
      'schedule-item--attended': schedule.status === '출석',
      'schedule-item--waiting': schedule.status === '예정',
      'schedule-item--absent': schedule.status === '결석',
      'schedule-item--compact': compact
    }"
    @click.stop="handleClick"
  >
    <div class="schedule-item__info">
      <p class="schedule-item__title">{{ schedule.title }}</p>
      <p class="schedule-item__time">{{ schedule.time }}</p>
    </div>
    <span
      class="schedule-item__status"
      :class="{
        'schedule-item__status--attended': schedule.status === '출석',
        'schedule-item__status--waiting': schedule.status === '예정',
        'schedule-item__status--absent': schedule.status === '결석'
      }"
    >
      {{ schedule.status }}
    </span>
  </div>
</template>

<style scoped>
.schedule-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  width: 100%;
  min-width: 0;
  gap: 10px;
  padding: 9px;
  border-radius: 4px;
  cursor: pointer;
  overflow: hidden;
}

.schedule-item--attended {
  background-color: #F7F8FB;
  border: 1px solid #E6EBFF;
}

.schedule-item--attended .schedule-item__title,
.schedule-item--attended .schedule-item__time {
  color: #0085FF;
}

.schedule-item--waiting {
  background-color: #FFFAEC;
  border: 1px solid #FFF3C5;
}

.schedule-item--waiting .schedule-item__title,
.schedule-item--waiting .schedule-item__time {
  color: #FFAF02;
}

.schedule-item--absent {
  background-color: #FFEEEB;
  border: 1px solid #FFD6CA;
}

.schedule-item--absent .schedule-item__title,
.schedule-item--absent .schedule-item__time {
  color: #E85555;
}

.schedule-item__info {
  display: flex;
  flex-direction: column;
  gap: 4px;
  min-width: 0;
  flex: 1;
  overflow: hidden;
}

.schedule-item__title {
  font-size: 14px;
  font-weight: 500;
  line-height: 1;
  letter-spacing: -0.56px;
  margin: 0;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.schedule-item__time {
  font-size: 12px;
  font-weight: 500;
  line-height: 1;
  letter-spacing: -0.48px;
  margin: 0;
  white-space: nowrap;
}

.schedule-item__status {
  flex-shrink: 0;
  padding: 3px 6px;
  border-radius: 4px;
  font-size: 14px;
  font-weight: 600;
  line-height: 1;
  letter-spacing: -0.56px;
  white-space: nowrap;
}

.schedule-item__status--attended {
  background-color: #E6F3FF;
  color: #0085FF;
}

.schedule-item__status--waiting {
  background-color: #FFEEBE;
  color: #FFAF02;
}

.schedule-item__status--absent {
  background-color: #FFBDB2;
  color: #E85555;
}

/* Mobile - compact 모드일 때만 점으로 표시 */
@media (max-width: 768px) {
  .schedule-item--compact {
    width: 10px;
    height: 10px;
    padding: 0;
    border: none;
    border-radius: 50%;
    background-color: #FFA500;
    display: block;
    flex-shrink: 0;
  }

  .schedule-item--compact .schedule-item__info {
    display: none;
  }

  .schedule-item--compact .schedule-item__status {
    display: none;
  }

  .schedule-item--compact.schedule-item--attended {
    background-color: #1144FF;
  }

  .schedule-item--compact.schedule-item--waiting {
    background-color: #FFA500;
  }

  .schedule-item--compact.schedule-item--absent {
    background-color: #E85555;
  }
}
</style>
