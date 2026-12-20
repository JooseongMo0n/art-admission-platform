<template>
  <div class="premium-promo">
    <!-- 메인 섹션 -->
    <div class="promo-main">
      <!-- 타이틀 섹션 -->
      <div class="promo-title-section">
        <div class="title-content">
          <p class="title-badge">AI 리포트 유료 버전</p>
          <p class="title-sub">지원 대학별 평가 기준에 맞춰 내 생기부</p>
          <h1 class="title-main">성적을 수치화한 AI 합격예측 리포트</h1>
        </div>
        <p class="title-desc">합격생 데이터와 직접 비교해, 나의 강점과 보완점을 정밀하게 분석합니다.</p>
      </div>

      <!-- 파트 카드 + 목업 슬라이더 -->
      <div
        ref="partCardsWrapper"
        class="part-cards-wrapper"
        @mouseenter="stopAutoScroll"
        @mouseleave="startAutoScroll"
      >
        <div class="part-cards">
          <div
            v-for="(part, index) in partCards"
            :key="index"
            class="part-slide"
          >
            <!-- 파트 카드 -->
            <div
              class="part-card"
              :class="{ 'part-card--active': index === currentCardIndex }"
            >
              <div class="part-card__content">
                <span class="part-card__label">{{ part.label }}</span>
                <span class="part-card__title">{{ part.title }}</span>
              </div>
              <div class="part-card__icon">
                <img :src="part.icon" :alt="part.title" />
              </div>
            </div>

            <!-- 폰 목업 (활성화된 카드만 표시) -->
            <div
              class="phone-mockup"
              :class="{ 'phone-mockup--visible': index === currentCardIndex }"
            >
              <div class="phone-frame">
                <div class="phone-screen">
                  <div class="phone-content-placeholder">
                    <span class="placeholder-label">{{ part.label }}</span>
                    <span class="placeholder-text">{{ part.title }}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 하단 CTA 바 -->
    <div class="promo-bottom">
      <div class="bottom-wrapper">
        <p class="bottom-text">
          <span class="bottom-text--light">미대 전문 강사진과 AI의 합작! </span>
          <span class="bottom-text--bold">전문성에 객관적 체계를 더하다.</span>
        </p>
        <button class="cta-button" @click="handlePurchase">
          <span class="cta-text">유료파트분석 </span>
          <span class="cta-text--highlight">이용권 구매하기</span>
        </button>

      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'
import promo1 from '@/assets/icons/promo-1.svg'
import promo2 from '@/assets/icons/promo-2.svg'
import promo3 from '@/assets/icons/promo-3.svg'
import promo4 from '@/assets/icons/promo-4.svg'
import promo5 from '@/assets/icons/promo-5.svg'
import promo6 from '@/assets/icons/promo-6.svg'
import promo7 from '@/assets/icons/promo-7.svg'

const router = useRouter()

const partCards = [
  { label: 'part 1', title: '통합평가', icon: promo1 },
  { label: 'part 2', title: '교과 성적 세부분석', icon: promo2 },
  { label: 'part 3', title: '생활기록부 진단 · 보완 자율활동', icon: promo3 },
  { label: 'part 3', title: '진로활동', icon: promo4 },
  { label: 'part 3', title: '동아리활동', icon: promo5 },
  { label: 'part 4', title: '교과 · 세부능력 분석', icon: promo6 },
  { label: 'part 5', title: '지원학교별 맞춤 심화분석', icon: promo7 }
]

const currentCardIndex = ref(0)
const partCardsWrapper = ref(null)
let autoScrollInterval = null

const nextCard = () => {
  currentCardIndex.value = (currentCardIndex.value + 1) % partCards.length
  scrollToCard(currentCardIndex.value)
}

const scrollToCard = (index) => {
  if (!partCardsWrapper.value) return

  const slides = partCardsWrapper.value.querySelectorAll('.part-slide')
  if (slides[index]) {
    slides[index].scrollIntoView({
      behavior: 'smooth',
      inline: 'center',
      block: 'nearest'
    })
  }
}

const startAutoScroll = () => {
  stopAutoScroll()
  autoScrollInterval = setInterval(nextCard, 3000)
}

const stopAutoScroll = () => {
  if (autoScrollInterval) {
    clearInterval(autoScrollInterval)
    autoScrollInterval = null
  }
}

onMounted(() => {
  startAutoScroll()
})

onUnmounted(() => {
  stopAutoScroll()
})

const handlePurchase = () => {
  router.push('/payment')
}
</script>

<style scoped>
.premium-promo {
  width: 100%;
  min-height: 100vh;
  display: flex;
  flex-direction: column;
}

/* 메인 섹션 */
.promo-main {
  flex: 1;
  background: linear-gradient(180deg, #F7F7FB 0%, #EEEEF8 100%);
  position: relative;
  overflow: hidden;
  padding: 120px 0 0 0;
  display: flex;
  flex-direction: column;
  align-items: center;
}

/* 타이틀 섹션 */
.promo-title-section {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 40px;
  text-align: center;
  max-width: 1220px;
  padding: 0 20px;
}

.title-content {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10px;
}

.title-badge {
  font-family: 'Pretendard', sans-serif;
  font-weight: 700;
  font-size: 24px;
  line-height: 1.1;
  letter-spacing: -1.28px;
  color: #504FFB;
}

.title-sub {
  font-family: 'Pretendard', sans-serif;
  font-weight: 300;
  font-size: 32px;
  line-height: 1.1;
  letter-spacing: -1.28px;
  color: #000000;
}

.title-main {
  font-family: 'Pretendard', sans-serif;
  font-weight: 600;
  font-size: 64px;
  line-height: 1.1;
  letter-spacing: -2.56px;
  background: linear-gradient(90deg, #345EF8 0%, #9F51FF 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
  margin: 0;
}

.title-desc {
  font-family: 'Pretendard', sans-serif;
  font-weight: 200;
  font-size: 20px;
  line-height: 1;
  letter-spacing: -0.8px;
  color: #000000;
  margin: 0;
}

/* 파트 카드 슬라이더 */
.part-cards-wrapper {
  width: 100%;
  overflow-x: auto;
  overflow-y: hidden;
  margin-top: 46px;
  padding: 0 0 20px 0;
  -ms-overflow-style: none;
  scrollbar-width: none;
}

.part-cards-wrapper::-webkit-scrollbar {
  display: none;
}

.part-cards {
  display: flex;
  gap: 20px;
  padding: 0 calc((100% - 480px) / 2);
  width: max-content;
}

.part-slide {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 30px;
  flex-shrink: 0;
}

.part-card {
  width: 480px;
  height: 97px;
  background-color: #FFFFFF;
  border-radius: 8px;
  padding: 20px 32px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-shrink: 0;
}

.part-card--active {
  background-color: #504FFB;
  box-shadow: 0px 20px 40px 0px rgba(124, 123, 170, 0.31);
}

.part-card__content {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.part-card__label {
  font-family: 'Pretendard', sans-serif;
  font-weight: 700;
  font-size: 20px;
  line-height: 1.2;
  letter-spacing: -0.8px;
  color: #504FFB;
}

.part-card--active .part-card__label {
  color: #FFFFFF;
}

.part-card__title {
  font-family: 'Pretendard', sans-serif;
  font-weight: 500;
  font-size: 24px;
  line-height: 1.2;
  letter-spacing: -0.96px;
  color: #0F0F0F;
}

.part-card--active .part-card__title {
  color: #FFFFFF;
}

.part-card__icon {
  width: 53px;
  height: 53px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.part-card__icon img {
  max-width: 100%;
  max-height: 100%;
}

/* 폰 목업 */
.phone-mockup {
  width: 460px;
  height: 620px;
  overflow: hidden;
  display: flex;
  justify-content: center;
  position: relative;
  z-index: 1;
  flex-shrink: 0;
  opacity: 0;
  transition: opacity 0.5s ease;
}

.phone-mockup--visible {
  opacity: 1;
}

.phone-frame {
  width: 100%;
  height: 100%;
  padding: 5px;

}

.phone-screen {
  width: 100%;
  height: 100%;
  background: #ffffff;
  border: 3px solid #000000;
  border-radius: 30px;
  overflow: hidden;
}

.phone-content-placeholder {
  width: 100%;
  height: 100%;
  background: linear-gradient(180deg, #f8f9ff 0%, #ffffff 100%);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 40px;
  gap: 12px;
}

.placeholder-label {
  font-family: 'Pretendard', sans-serif;
  font-weight: 700;
  font-size: 18px;
  color: #504FFB;
}

.placeholder-text {
  font-family: 'Pretendard', sans-serif;
  font-weight: 500;
  font-size: 20px;
  color: #8a8a8a;
  text-align: center;
}

.phone-image {
  width: 100%;
  height: auto;
  object-fit: cover;
  object-position: top;
  border-radius: 30px;
  box-shadow: 0px 40px 80px rgba(0, 0, 0, 0.15);
}

/* 하단 CTA 바 */
.promo-bottom {
  width: 100%;
  height: 151px;
  background: linear-gradient(90deg, #6160FF 0%, #7B7BFF 100%);
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 80px;
}

.bottom-wrapper {
  display: flex;
  align-items: center;
  justify-content: space-between;
  width: 100%;
  max-width: 1728px;
  min-width: 1728px;
  margin: 0 auto;
}

@media (min-width: 769px) and (max-width: 1600px) {
  .bottom-wrapper {
    min-width: 1828px;
  }
}

.bottom-text {
  font-family: 'Pretendard', sans-serif;
  font-size: 32px;
  line-height: 1;
  letter-spacing: -1.28px;
  color: #FFFFFF;
  margin: 0;
}

.bottom-text--light {
  font-weight: 200;
}

.bottom-text--bold {
  font-weight: 700;
}

.cta-button {
  background-color: #FFFFFF;
  border: none;
  border-radius: 99px;
  padding: 20px 40px;
  box-shadow: 0px 20px 40px 0px rgba(0, 0, 0, 0.15);
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 4px;
  transition: transform 0.2s, box-shadow 0.2s;
}

.cta-button:hover {
  transform: translateY(-2px);
  box-shadow: 0px 24px 48px 0px rgba(0, 0, 0, 0.2);
}

.cta-text {
  font-family: 'Pretendard', sans-serif;
  font-weight: 300;
  font-size: 24px;
  line-height: 1.3;
  letter-spacing: -2.16px;
  color: #0F0F0F;
}

.cta-text--highlight {
  font-family: 'Pretendard', sans-serif;
  font-weight: 700;
  font-size: 24px;
  line-height: 1.3;
  letter-spacing: -2.16px;
  color: #504FFB;
}

/* 모바일 반응형 */
@media (max-width: 768px) {
  .promo-main {
    padding: 60px 0 0 0;
  }

  .promo-title-section {
    gap: 24px;
    padding: 0 20px;
  }

  .title-badge {
    font-size: 16px;
    letter-spacing: -0.64px;
  }

  .title-sub {
    font-size: 18px;
    letter-spacing: -0.72px;
  }

  .title-main {
    font-size: 28px;
    letter-spacing: -1.12px;
  }

  .title-desc {
    font-size: 14px;
    letter-spacing: -0.56px;
  }

  .part-cards-wrapper {
    margin-top: 24px;
  }

  .part-cards {
    padding: 0 calc((100% - 280px) / 2);
    gap: 20px;
  }

  .part-slide {
    gap: 20px;
  }

  .part-card {
    width: 280px;
    height: 80px;
    padding: 16px 20px;
  }

  .part-card__label {
    font-size: 14px;
    letter-spacing: -0.56px;
  }

  .part-card__title {
    font-size: 16px;
    letter-spacing: -0.64px;
  }

  .part-card__icon {
    width: 40px;
    height: 40px;
  }

  .phone-mockup {
    width: 280px;
    height: 380px;
  }

  .phone-frame {
    border-radius: 28px;
    padding: 8px;
  }

  .phone-screen {
    border-radius: 22px;
  }

  .placeholder-text {
    font-size: 14px;
  }

  .phone-image {
    border-radius: 20px;
  }

  .promo-bottom {
    height: auto;
    padding: 0;
  }

  .bottom-wrapper {
    min-width: 100%;
    max-width: 100%;
    height: auto;
    flex-direction: column;
    gap: 20px;
    padding: 30px 20px;
  }

  .bottom-text {
    font-size: 18px;
    letter-spacing: -0.72px;
    text-align: center;
  }

  .cta-button {
    padding: 16px 32px;
  }

  .cta-text,
  .cta-text--highlight {
    font-size: 16px;
    letter-spacing: -1.28px;
  }
}
</style>
