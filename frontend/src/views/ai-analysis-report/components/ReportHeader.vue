<template>
  <div class="page-header">
    <div class="header-left">
      <div class="page-number-badge">
        <img :src="iconUrl" :alt="pageNumber || title" class="number-icon" />
      </div>
      <h1 class="page-title">{{ title }}</h1>
    </div>
    <div class="header-badge">
      <span class="badge-text">{{ badgeText }}</span>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import reportIndex1 from '@/assets/icons/report-index-1.svg'
import reportIndex2 from '@/assets/icons/report-index-2.svg'
import reportIndex3 from '@/assets/icons/report-index-3.svg'
import reportIndex4 from '@/assets/icons/report-index-4.svg'
import reportIndex5 from '@/assets/icons/report-index-5.svg'

const props = defineProps({
  icon: {
    type: String,
    required: true
  },
  pageNumber: {
    type: [String, Number],
    default: null
  },
  title: {
    type: String,
    required: true
  },
  badgeText: {
    type: String,
    default: '합격예측+생기부분석'
  }
})

const iconMap = {
  '@/assets/icons/report-index-1.svg': reportIndex1,
  '@/assets/icons/report-index-2.svg': reportIndex2,
  '@/assets/icons/report-index-3.svg': reportIndex3,
  '@/assets/icons/report-index-4.svg': reportIndex4,
  '@/assets/icons/report-index-5.svg': reportIndex5
}

const iconUrl = computed(() => iconMap[props.icon] || props.icon)
</script>

<style scoped>
.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 40px 0;
  border-bottom: 2px solid #e8e8e8;
}

.header-left {
  display: flex;
  align-items: center;
  gap: 32px;
}

.page-number-badge {
  display: flex;
  align-items: center;
}

.number-icon {
  width: 100px;
  height: 100px;
  object-fit: contain;
  flex-shrink: 0;
}

.page-number {
  font-family: 'Pretendard', sans-serif;
  font-weight: 700;
  font-size: 32px;
  line-height: 1;
  color: #ffffff;
}

.page-title {
  color: #504FFB;
font-family: Pretendard;
font-size: 48px;
font-style: normal;
font-weight: 600;
line-height: 120%; /* 57.6px */
letter-spacing: -1.92px;
  margin: 0;
}

.header-badge {
  padding: 16px 32px;
  background-color:#D6D6F8;
  border-radius: 100px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.badge-text {
  font-family: 'Pretendard', sans-serif;
  font-weight: 600;
  font-size: 20px;
  line-height: 1.2;
  letter-spacing: -0.4px;
  color: #504FFB;
  white-space: nowrap;
}

/* Mobile Responsive */
@media (max-width: 768px) {
  .page-header {
    padding: 10px 0 !important;
  }

  .header-left {
    gap: 3px;
  }

  .number-icon {
    width: 60px;
    height: 60px;
    flex-shrink: 0;
  }

  .page-title {
    font-family: 'Pretendard', sans-serif;
    font-weight: 600;
    font-size: 28px;
    line-height: 1.2;
    letter-spacing: -1.12px;
    color: #504FFB;
    margin: 0;
  }

  .header-badge {
    display: none;
  }

  .badge-text {
    font-family: 'Pretendard', sans-serif;
    font-weight: 600;
    font-size: 14px;
    line-height: 1;
    letter-spacing: -0.56px;
    color: #504FFB;
  }
}
</style>
