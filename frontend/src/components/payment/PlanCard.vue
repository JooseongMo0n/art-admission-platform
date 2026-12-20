<template>
  <div class="plan-wrapper">
    <div class="plan-card" :class="{ 'plan-card--featured': isFeatured }">
      <!-- 수시/정시 배지 -->
      <div v-if="admissionType" class="admission-badge" :class="admissionBadgeClass">
        {{ admissionType }}
      </div>
      <div class="plan-card__header">
        <div class="plan-card__title">
          <p v-for="(line, index) in titleLines" :key="index">{{ line }}</p>
        </div>
        <div class="plan-card__pricing">
          <div class="pricing-top">
            <span class="price-original">{{ originalPrice }}원</span>
            <span class="discount-badge">{{ discount }}%</span>
          </div>
          <div class="pricing-bottom">
            <span class="price-current">{{ currentPrice }}</span>
            <span class="price-unit">원</span>
          </div>
        </div>
        <div class="plan-card__action">
          <Button
            :padding="'10px 18px'"
            :fontSize="16"
            :fontWeight="600"
            backgroundColor="#1144FF"
            textColor="#FFFFFF"
            borderRadius="6px"
            @click="$emit('purchase')"
          >
            {{ buttonText }}
          </Button>
          <button class="preview-report-btn" @click="$emit('preview-report')">
            리포트 미리보기
          </button>
        </div>
      </div>
      <div class="plan-card__details">
        <div class="detail-row">
          <span class="detail-label">이용기간/횟수</span>
          <span class="detail-value">{{ period }}</span>
        </div>
        <div class="detail-section">
          <div class="detail-section-header">
            <span class="detail-section-label">AI분석 서비스</span>
            <button class="detail-button" @click="$emit('show-details')">
              <span>자세히보기</span>
              <img src="@/assets/icons/chevron-right-grey.svg" alt="arrow" class="detail-arrow" />
            </button>
          </div>
          <div class="detail-features">
            <div class="feature-item" v-for="(feature, index) in features" :key="index">
              <img src="@/assets/icons/icon-check-primary.svg" alt="check" class="feature-icon" />
              <span class="feature-text">{{ feature }}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
    <!-- Popular Badge with Speech Bubble -->
    <div v-if="showPopularBadge" class="popular-badge">
      <img src="@/assets/icons/popular-plan.svg" alt="speech bubble" class="popular-badge__icon popular-badge__icon--desktop" />
      <img src="@/assets/icons/popular-plan-mob.svg" alt="speech bubble" class="popular-badge__icon popular-badge__icon--mobile" />
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import Button from '@/components/common/Button.vue'

const props = defineProps({
  title: {
    type: [String, Array],
    required: true
  },
  originalPrice: {
    type: String,
    required: true
  },
  currentPrice: {
    type: String,
    required: true
  },
  discount: {
    type: [String, Number],
    required: true
  },
  period: {
    type: String,
    required: true
  },
  features: {
    type: Array,
    required: true
  },
  buttonText: {
    type: String,
    default: '구매하기'
  },
  isFeatured: {
    type: Boolean,
    default: false
  },
  showPopularBadge: {
    type: Boolean,
    default: false
  },
  admissionType: {
    type: String,
    default: ''
  }
})

defineEmits(['purchase', 'show-details', 'preview-report'])

const admissionBadgeClass = computed(() => {
  if (props.admissionType === '수시') return 'admission-badge--early'
  if (props.admissionType === '정시') return 'admission-badge--regular'
  return ''
})

const titleLines = computed(() => {
  if (Array.isArray(props.title)) {
    return props.title
  }
  return props.title.split('\n')
})
</script>

<style scoped>
/* Plan Wrapper */
.plan-wrapper {
  width: 360px;
  flex-shrink: 0;
  display: flex;
  flex-direction: column;
  position: relative;
}

/* Plan Card */
.plan-card {
  position: relative;
  display: flex;
  flex-direction: column;
  gap: 20px;
  padding: 40px 20px 20px 20px;
  background-color: #ffffff;
  border: 2px solid #e8e8e8;
  border-radius: 12px;
  width: 100%;
  flex: 1;
  box-sizing: border-box;
}

.plan-card--featured {
  border-color: #c0ccff;
}

/* Admission Badge */
.admission-badge {
  position: absolute;
  top: 12px;
  left: 12px;
  padding: 4px 10px;
  border-radius: 4px;
  font-family: 'Pretendard', sans-serif;
  font-weight: 600;
  font-size: 12px;
  line-height: 1;
  letter-spacing: -0.48px;
}

.admission-badge--early {
  background-color: #E8F4FF;
  color: #1144FF;
}

.admission-badge--regular {
  background-color: #E85555;
  color: #FFFFFF;
}

/* Plan Card Header */
.plan-card__header {
  display: flex;
  flex-direction: column;
  gap: 32px;
  align-items: center;
}

.plan-card__title {
  font-family: 'Pretendard', sans-serif;
  font-weight: 700;
  font-size: 24px;
  line-height: 1.4;
  letter-spacing: -0.96px;
  text-align: center;
  color: #0f0f0f;
  height: 101px;
  display: flex;
  flex-direction: column;
  justify-content: center;
  word-break: keep-all;
}

.plan-card__title p {
  margin: 0;
}

/* Pricing */
.plan-card__pricing {
  display: flex;
  flex-direction: column;
  gap: 10px;
  align-items: center;
  height: 70px;
  justify-content: center;
}

.pricing-top {
  display: flex;
  gap: 10px;
  align-items: center;
}

.price-original {
  font-family: 'Pretendard', sans-serif;
  font-weight: 400;
  font-size: 16px;
  line-height: 1;
  letter-spacing: -0.64px;
  color: #8a8a8a;
  text-decoration: line-through;
  text-decoration-skip-ink: none;
  text-underline-position: from-font;
}

.discount-badge {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 2px 6px 3px 6px;
  background-color: #ff6b6b;
  border-radius: 40px;
  font-family: 'Pretendard', sans-serif;
  font-weight: 600;
  font-size: 10px;
  line-height: 1;
  letter-spacing: -0.4px;
  color: #ffffff;
}

.pricing-bottom {
  display: flex;
  align-items: flex-end;
  gap: 0;
  text-align: center;
  color: #0f0f0f;
}

.price-current {
  font-family: 'Pretendard', sans-serif;
  font-weight: 700;
  font-size: 40px;
  line-height: 1;
  letter-spacing: -1.6px;
}

.price-unit {
  font-family: 'Pretendard', sans-serif;
  font-weight: 600;
  font-size: 20px;
  line-height: 1.4;
  letter-spacing: -0.8px;
}

/* Plan Card Action */
.plan-card__action {
  display: flex;
  flex-direction: column;
  gap: 10px;
  width: 100%;
}

/* Preview Report Button */
.preview-report-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  padding: 10px 18px;
  background-color: #FFFFFF;
  border: 1px solid #bec3fc;
  border-radius: 6px;
  font-family: 'Pretendard', sans-serif;
  font-weight: 600;
  font-size: 16px;
  line-height: 1;
  letter-spacing: -0.64px;
  color: #393939;
  cursor: pointer;
  transition: all 0.2s ease;
}

.preview-report-btn:hover {
  background-color: #f5f7ff;
}

/* Plan Card Details */
.plan-card__details {
  display: flex;
  flex-direction: column;
  gap: 16px;
  padding: 14px;
  background-color: #f7f7f7;
  border-radius: 7px;
  flex: 1;
}

.detail-row {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  width: 100%;
}

.detail-label {
  font-family: 'Pretendard', sans-serif;
  font-weight: 400;
  font-size: 14px;
  line-height: 1;
  letter-spacing: -0.56px;
  color: #8a8a8a;
}

.detail-value {
  font-family: 'Pretendard', sans-serif;
  font-weight: 600;
  font-size: 14px;
  line-height: 1;
  letter-spacing: -0.56px;
  color: #0f0f0f;
}

/* Detail Section */
.detail-section {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.detail-section-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.detail-section-label {
  font-family: 'Pretendard', sans-serif;
  font-weight: 400;
  font-size: 14px;
  line-height: 1;
  letter-spacing: -0.56px;
  color: #8a8a8a;
}

.detail-button {
  display: flex;
  align-items: center;
  gap: 0;
  background: none;
  border: none;
  border-bottom: 0.99px solid #8a8a8a;
  padding: 0;
  cursor: pointer;
}

.detail-button span {
  font-weight: 500;
  font-size: 11.88px;
  line-height: 15.837px;
  letter-spacing: -0.4752px;
  color: #8a8a8a;
  position: relative;
  top: 1px;
}

.detail-arrow {
  width: 15.837px;
  height: 15.837px;
}

/* Detail Features */
.detail-features {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.feature-item {
  display: flex;
  gap: 6px;
  align-items: center;
}

.feature-icon {
  width: 14px;
  height: 14px;
  flex-shrink: 0;
}

.feature-text {
  font-family: 'Pretendard', sans-serif;
  font-weight: 600;
  font-size: 12px;
  line-height: 1.3;
  letter-spacing: -0.48px;
  color: #1144ff;
}

/* Popular Badge */
.popular-badge {
  position: absolute;
  bottom: -50px;
  left: 0;
  right: 0;
  display: flex;
  justify-content: center;
  width: 100%;
}

.popular-badge__icon--mobile {
  display: none;
}

/* 모바일 반응형 */
@media (max-width: 768px) {
  .plan-wrapper {
    width: 100%;
  }

  .plan-card {
    padding: 24px 16px 16px 16px;
    gap: 16px;
  }

  .admission-badge {
    position: static;
    align-self: center;
    margin-bottom: -8px;
    padding: 3px 10px;
    font-size: 10px;
    letter-spacing: -0.4px;
  }

  .plan-card__header {
    gap: 20px;
  }

  .plan-card__title {
    font-size: 20px;
    letter-spacing: -0.8px;
    height: 84px;
  }

  .plan-card__pricing {
    gap: 8px;
    height: 58px;
  }

  .price-original {
    font-size: 14px;
    letter-spacing: -0.56px;
  }

  .discount-badge {
    font-size: 10px;
    padding: 2px 6px;
  }

  .price-current {
    font-size: 32px;
    letter-spacing: -1.28px;
  }

  .price-unit {
    font-size: 16px;
    letter-spacing: -0.64px;
  }

  .plan-card__details {
    gap: 12px;
    padding: 12px;
  }

  .detail-row {
    justify-content: center;
  }

  .detail-label {
    display: none;
  }

  .detail-value {
    font-size: 13px;
    letter-spacing: -0.52px;
  }

  .detail-section {
    gap: 10px;
  }

  .detail-section-label {
    font-size: 13px;
    letter-spacing: -0.52px;
  }

  .detail-button {
    border-bottom: none;
  }

  .detail-arrow {
    display: none;
  }

  .detail-features {
    gap: 8px;
  }

  .feature-text {
    font-size: 11px;
    letter-spacing: -0.44px;
  }

  .popular-badge {
    bottom: -40px;
  }

  .popular-badge__icon--desktop {
    display: none;
  }

  .popular-badge__icon--mobile {
    display: block;
    max-width: 100%;
  }
}
</style>
