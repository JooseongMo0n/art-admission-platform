<template>
  <PageContainer :gap="0" :mobileGap="0">
    <img src="@/assets/placeholder.svg" alt="">

    <!-- Bottom CTA Section -->
    <div class="cta-section">
      <div class="cta-title">
        AI가 읽어낸 나의 합격 가능성, 지금 확인하세요.
      </div>
      <div class="cta-buttons">
        <button class="cta-button" @click="goToFreeAnalysis">
          무료분석 시작하기
        </button>
        <button class="cta-button" @click="goToPaidAnalysis">
          유료 정밀 분석 시작하기
        </button>
        <button class="cta-button" @click="goToPricing">
          이용권 가격 보러가기
        </button>
      </div>
      <div class="cta-description">
        <p>AI 분석 리포트가 실제로 어떤 내용인지 궁금하다면?</p>
        <p>지금 바로 [샘플 리포트 보기] 페이지에서</p>
        <p>실제 분석 화면과 결과 예시를 확인해보세요.</p>
      </div>
    </div>
  </PageContainer>
</template>

<script setup>
import { useRouter } from 'vue-router'
import PageContainer from '@/views/ai-analysis-report/components/PageContainer.vue'

const router = useRouter()

const goToFreeAnalysis = () => {
  router.push('/analysis-report')
}

const goToPaidAnalysis = () => {
  router.push('/analysis-report')
}

const goToPricing = () => {
  router.push('/payment/membership')
}
</script>

<style scoped>
img {
  width: 100%;
  height: 100%;
}

/* CTA Section */
.cta-section {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 60px;
  padding: 80px 0;
  background-color: #345ef8;
  width: 100%;
}

.cta-title {
  font-family: 'Pretendard', sans-serif;
  font-weight: 600;
  font-size: 36px;
  line-height: 1.1;
  letter-spacing: -1.44px;
  text-align: center;
  color: #ffffff;
}

.cta-buttons {
  display: flex;
  align-items: center;
  gap: 40px;
}

.cta-button {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px 40px;
  background-color: #ffffff;
  border: none;
  border-radius: 99px;
  box-shadow: 0px 10px 30px 0px rgba(0, 0, 0, 0.25);
  cursor: pointer;
  font-family: 'Pretendard', sans-serif;
  font-weight: 600;
  font-size: 24px;
  line-height: 1.1;
  letter-spacing: -0.96px;
  text-align: center;
  color: #345ef8;
  transition: transform 0.2s, box-shadow 0.2s;
}

.cta-button:hover {
  transform: translateY(-2px);
  box-shadow: 0px 14px 36px 0px rgba(0, 0, 0, 0.3);
}

.cta-description {
  font-family: 'Pretendard', sans-serif;
  font-weight: 200;
  font-size: 24px;
  line-height: 1.3;
  letter-spacing: -0.96px;
  text-align: center;
  color: #ffffff;
}

.cta-description p {
  margin: 0;
}

/* Mobile Responsive */
@media (max-width: 768px) {
  .cta-section {
    gap: 40px;
    padding: 60px 20px;
  }

  .cta-title {
    font-size: 20px;
    letter-spacing: -0.8px;
  }

  .cta-buttons {
    flex-direction: column;
    gap: 16px;
    width: 100%;
  }

  .cta-button {
    width: 100%;
    padding: 16px 32px;
    font-size: 16px;
    letter-spacing: -0.64px;
  }

  .cta-description {
    font-size: 14px;
    letter-spacing: -0.56px;
  }
}
</style>