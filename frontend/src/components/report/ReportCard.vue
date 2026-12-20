<template>
  <div class="report-card-wrapper">
    <div class="report-card" :class="{ 'is-processing': isProcessing }" :style="{ width: cardWidth }">
      <!-- 분석 중 오버레이 -->
      <div v-if="isProcessing" class="processing-overlay">
        <div class="processing-spinner"></div>
        <span class="processing-text">AI 분석 중...</span>
      </div>
      <div class="report-card__top">
        <div class="card-badge-group">
          <span class="card-badge" :class="reportType === 'paid' ? 'card-badge--paid' : 'card-badge--blue'">
            {{ badge }}
          </span>
          <img v-if="reportType === 'paid'" src="@/assets/icons/icon-crown-paid.svg" alt="paid" class="card-crown-icon" />
          <img v-if="isPinned" src="@/assets/icons/icon-crown.svg" alt="pin" class="card-pin-icon" />
        </div>
        <div class="card-date">
          <span class="date-label">분석 날짜</span>
          <span class="date-value">{{ analysisDate }}</span>
        </div>
      </div>

      <h3 class="card-title">{{ title }}</h3>
      <p class="card-type">{{ type }}</p>

      <div class="card-actions-wrapper">
        <!-- 툴팁 (구독 안 했을 때만) -->
        <div v-if="!isSubscribed" class="subscription-tooltip">
          <div class="tooltip-wrapper">
            <div class="tooltip-content">
              유료구독하고 PDF를 소장해보세요!
            </div>
            <div class="tooltip-arrow"></div>
          </div>
        </div>

        <div class="card-actions">
          <Button
            :padding="'5px 18px'"
            :fontSize="16"
            :fontWeight="600"
            :backgroundColor="isSubscribed && !isProcessing && !isPdfPreparing ? '#1144FF' : '#C2C2C2'"
            textColor="#FFFFFF"
            borderRadius="6px"
            :disabled="!isSubscribed || isProcessing || isPdfPreparing"
            @click="$emit('download')"
          >
            {{ pdfButtonText }}
          </Button>
          <Button
            :padding="'5px 15px 5px 18px'"
            :fontSize="18"
            :fontWeight="600"
            :borderColor="isProcessing ? '#C2C2C2' : '#1144FF'"
            borderStyle="solid"
            borderWidth="1px"
            :textColor="isProcessing ? '#C2C2C2' : '#1144FF'"
            backgroundColor="#FFFFFF"
            borderRadius="8px"
            iconPosition="right"
            iconType="chevron"
            :iconColor="isProcessing ? 'gray' : 'blue'"
            :disabled="isProcessing"
            @click="$emit('view')"
          >
            바로보기
          </Button>
        </div>
      </div>
    </div>
    <div class="card-bottom-info">
      <span class="bottom-label">{{ universityLabel }}</span>
      <div class="bottom-stat">
        <span>지원자 대비 내신성적</span>
        <span class="stat-highlight">{{ rank }}</span>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import Button from '@/components/common/Button.vue'

const props = defineProps({
  title: {
    type: String,
    required: true
  },
  type: {
    type: String,
    required: true
  },
  badge: {
    type: String,
    default: '수시'
  },
  isPinned: {
    type: Boolean,
    default: false
  },
  analysisDate: {
    type: String,
    required: true
  },
  universityLabel: {
    type: String,
    required: true
  },
  rank: {
    type: String,
    required: true
  },
  isSubscribed: {
    type: Boolean,
    default: true
  },
  reportType: {
    type: String,
    default: 'free' // free, paid
  },
  cardWidth: {
    type: String,
    default: 'auto'
  },
  status: {
    type: String,
    default: 'completed' // processing, completed, failed
  },
  pdfDownloading: {
    type: Boolean,
    default: false
  },
  pdfStatus: {
    type: String,
    default: null // null, 'generating', 'completed', 'failed'
  }
})

// 분석 중 상태 확인
const isProcessing = computed(() => props.status === 'processing')

// PDF 준비 중 상태 확인
const isPdfPreparing = computed(() => props.pdfDownloading || props.pdfStatus === 'generating')

// PDF 버튼 텍스트
const pdfButtonText = computed(() => {
  if (props.pdfDownloading) return '준비 중...'
  if (props.pdfStatus === 'generating') return '준비 중...'
  return 'PDF 다운로드'
})

defineEmits(['download', 'view'])
</script>

<style scoped>
.report-card-wrapper {
  display: flex;
  align-items: flex-start;
  flex-direction: column;
  gap: 10px;
}

.report-card {
  background-color: #ffffff;
  border: 1px solid #e8e8e8;
  border-radius: 12px;
  padding: 16px;
  display: flex;
  flex-direction: column;
  gap: 10px;
  position: relative;
  flex: 1;
}

/* 분석 중 상태 */
.report-card.is-processing {
  pointer-events: none;
}

.report-card.is-processing > *:not(.processing-overlay) {
  filter: blur(4px);
  opacity: 0.5;
}

.processing-overlay {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 12px;
  z-index: 10;
  background-color: rgba(255, 255, 255, 0.3);
  border-radius: 12px;
}

.processing-spinner {
  width: 32px;
  height: 32px;
  border: 3px solid #e8e8e8;
  border-top-color: #1144ff;
  border-radius: 50%;
  animation: spin 1s linear infinite;
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}

.processing-text {
  font-family: 'Pretendard', sans-serif;
  font-weight: 600;
  font-size: 16px;
  color: #1144ff;
  letter-spacing: -0.64px;
}

.report-card__top {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.card-badge-group {
  display: flex;
  align-items: center;
  gap: 4px;
}

.card-badge {
  padding: 5px 14px;
  border-radius: 4px;
  font-family: 'Pretendard', sans-serif;
  font-weight: 600;
  font-size: 16px;
  line-height: 1;
  letter-spacing: -0.64px;
}

.card-badge--blue {
  background-color: #e6ebff;
  color: #345ef8;
}

.card-badge--paid {
  display: flex;
  padding: 5px 14px;
  justify-content: center;
  align-items: center;
  gap: 10px;
  border-radius: 4px;
  background: #E6EBFF;
  color: #345EF8;
  font-family: 'Pretendard', sans-serif;
  font-size: 16px;
  font-weight: 600;
  line-height: 100%;
  letter-spacing: -0.64px;
}

.card-crown-icon {
  width: 20px;
  height: 20px;
  flex-shrink: 0;
}

.card-pin-icon {
  width: 20px;
  height: 20px;
}

.card-date {
  display: flex;
  gap: 4px;
  align-items: flex-start;
  font-family: 'Pretendard', sans-serif;
  font-size: 14px;
  line-height: 1.2;
  letter-spacing: -0.56px;
  color: #8a8a8a;
}

.date-label {
  font-weight: 600;
}

.date-value {
  font-weight: 300;
}

.card-title {
  font-family: 'Pretendard', sans-serif;
  font-weight: 600;
  font-size: 24px;
  line-height: 1.5;
  letter-spacing: -0.96px;
  color: #1e2124;
  margin: 0;
}

.card-type {
  font-family: 'Pretendard', sans-serif;
  font-weight: 400;
  font-size: 18px;
  line-height: 1.5;
  letter-spacing: -0.72px;
  color: #585858;
  margin: 0;
  flex-grow: 1;
}

.card-actions-wrapper {
  display: flex;
  flex-direction: column;
  gap: 10px;
  width: fit-content;
  align-self: flex-end;
}

.subscription-tooltip {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
}

.tooltip-wrapper {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  filter: drop-shadow(0px 4px 8px rgba(0, 0, 0, 0.25));
}

.tooltip-content {
  background-color: #ffffff;
  padding: 10px;
  border-radius: 12px;
  font-family: 'Pretendard', sans-serif;
  font-weight: 400;
  font-size: 13px;
  line-height: 1;
  letter-spacing: -0.52px;
  color: #8a8a8a;
  text-align: center;
  width: fit-content;
}

.tooltip-arrow {
  width: 0;
  height: 0;
  border-left: 8px solid transparent;
  border-right: 8px solid transparent;
  border-top: 12px solid #ffffff;
  z-index: 1;
}

.card-actions {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
}

.card-bottom-info {
  display: flex;
  gap: 4px;
  align-items: center;
  font-family: 'Pretendard', sans-serif;
  font-size: 18px;
  line-height: 1.5;
  letter-spacing: -0.72px;

}

.bottom-label {
  padding: 5px 14px;
  background-color: #e6ebff;
  border-radius: 4px;
  font-weight: 600;
  font-size: 14px;
  line-height: 1;
  letter-spacing: -0.56px;
  color: #345ef8;
  flex-shrink: 0;
}

.bottom-stat {
  display: flex;
  gap: 4px;
  color: #1e2124;
  font-weight: 400;
}

.stat-highlight {
  font-weight: 700;
  color: #1144ff;
}

/* 모바일 반응형 */
@media (max-width: 768px) {
  .report-card-wrapper {
    width: 100%;
  }

  .report-card {
    font-family: 'Pretendard', sans-serif;
    width: 100% !important;
    max-width: 100%;
    padding: 16px;
    gap: 10px;
    border-radius: 12px;
    box-shadow: 0px 4px 10px 0px rgba(110, 117, 131, 0.15);
  }

  .card-badge {
    font-family: 'Pretendard', sans-serif;
    padding: 5px 14px;
    border-radius: 4px;
    font-size: 16px;
    font-weight: 600;
    line-height: 1;
    letter-spacing: -0.64px;
  }

  .card-pin-icon {
    width: 20px;
    height: 20px;
  }

  .card-date {
    font-family: 'Pretendard', sans-serif;
    gap: 4px;
    font-size: 14px;
    line-height: 1.2;
    letter-spacing: -0.56px;
  }

  .date-label {
    font-weight: 600;
  }

  .date-value {
    font-weight: 300;
  }

  .card-title {
    font-family: 'Pretendard', sans-serif;
    font-size: 20px;
    font-weight: 600;
    line-height: 1.5;
    letter-spacing: -0.8px;
    color: #1E2124;
  }

  .card-type {
    font-family: 'Pretendard', sans-serif;
    font-size: 14px;
    font-weight: 400;
    line-height: 1.5;
    letter-spacing: -0.56px;
    color: #585858;
  }

  .card-actions-wrapper {
    gap: 10px;
  }

  .subscription-tooltip {
    width: 191px;
  }

  .tooltip-content {
    font-family: 'Pretendard', sans-serif;
    padding: 10px;
    border-radius: 12px;
    font-size: 13px;
    font-weight: 400;
    line-height: 1;
    letter-spacing: -0.52px;
    color: #8A8A8A;
  }

  .tooltip-arrow {
    width: 0;
    height: 0;
    border-left: 8px solid transparent;
    border-right: 8px solid transparent;
    border-top: 12px solid #ffffff;
  }

  .card-actions {
    gap: 10px;
    width: 100%;
  }

  /* PDF 다운로드 버튼 */
  .card-actions :deep(button:first-child) {
    font-family: 'Pretendard', sans-serif;
    padding: 8px 18px !important;
    font-size: 16px !important;
    font-weight: 600 !important;
    line-height: 1 !important;
    letter-spacing: -0.64px !important;
    border-radius: 6px !important;
  }

  /* 바로보기 버튼 */
  .card-actions :deep(button:last-child) {
    font-family: 'Pretendard', sans-serif;
    padding: 5px 15px 5px 18px !important;
    font-size: 18px !important;
    font-weight: 600 !important;
    line-height: 1 !important;
    letter-spacing: -0.72px !important;
    border-radius: 8px !important;
    gap: 8px !important;
  }

  .bottom-label {
    font-family: 'Pretendard', sans-serif;
    padding: 5px 14px;
    background-color: #E6EBFF;
    border-radius: 4px;
    font-size: 14px;
    font-weight: 600;
    line-height: 1;
    letter-spacing: -0.56px;
    color: #345EF8;
  }

  .card-bottom-info {
    font-family: 'Pretendard', sans-serif;
    flex-direction: column;
    align-items: flex-start;
    gap: 4px;
    font-size: 18px;
    line-height: 1.5;
    letter-spacing: -0.72px;
  }

  .bottom-stat {
    font-weight: 400;
    color: #1E2124;
  }

  .stat-highlight {
    font-weight: 700;
    color: #1144FF;
  }
}
</style>
