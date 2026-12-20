<template>
  <!-- 페이지 타이틀 -->
  <PageTitle
    title="학생생활기록부 다운로드 안내"
    subtitle="나에게 맞는 방법을 누르고 학생생활기록부를 다운로드 받으세요."
  />
  <div class="guide-content">

    <!-- 사용자 유형 선택 카드 -->
    <div class="user-type-section">
      <div class="section-label">
        <h2>나에게 맞는 방법</h2>
      </div>
      <div class="user-type-cards">
        <div class="user-type-card" :class="{ active: activeUserType === 'student' }" @click="activeUserType = 'student'">
          <p class="card-title">재학생</p>
          <div class="card-icon">
            <img :src="studentIcon" alt="재학생" />
          </div>
        </div>
        <div class="user-type-card" :class="{ active: activeUserType === 'graduate' }" @click="activeUserType = 'graduate'">
          <p class="card-title">졸업생</p>
          <div class="card-icon">
            <img :src="graduateIcon" alt="졸업생" />
          </div>
        </div>
        <div class="user-type-card" :class="{ active: activeUserType === 'parent' }" @click="activeUserType = 'parent'">
          <p class="card-title">학부모</p>
          <div class="card-icon">
            <img :src="parentIcon" alt="학부모" />
          </div>
        </div>
      </div>
    </div>

    <!-- 탭 인디케이터 -->
    <div class="tab-indicator">
      <div class="tab-item" :class="{ active: activeTab === 'kakao' }" @click="activeTab = 'kakao'">
        <span>카카오톡 앱</span>
      </div>
      <div class="tab-item" :class="{ active: activeTab === 'naver' }" @click="activeTab = 'naver'">
        <span>네이버 앱</span>
      </div>
      <div class="tab-item" :class="{ active: activeTab === 'gov24' }" @click="activeTab = 'gov24'">
        <span>정부24 앱</span>
      </div>
    </div>

    <!-- STEP 01 섹션 -->
    <div class="step-section">
      <div class="step-indicator">
        <div class="step-badge">
          <span class="step-label">STEP</span>
          <span class="step-number">01</span>
        </div>
        <div class="step-line"></div>
      </div>

      <div class="step-content">
        <!-- 알림 배너 -->
        <div class="alert-banner">
          <div class="alert-left">
            <span class="step-badge-small">STEP 1</span>
            <span class="alert-title">학교생활기록부 발급하기</span>
          </div>
          <div class="alert-right">
            <img :src="alertIcon" alt="alert" />
            <span>본인 명의의 계좌가 없으신 경우, 카카오톡에서는 전자증명서 발급이 어렵습니다. 정부24 또는 나이스+를 이용해 주세요.</span>
          </div>
        </div>

        <!-- 가이드 카드 3개 (이미지) -->
        <div class="guide-cards">
          <div class="guide-card-image">
            <img :src="guideCardImage1" alt="guide card 1" />
          </div>
          <div class="guide-card-image">
            <img :src="guideCardImage2" alt="guide card 2" />
          </div>
          <div class="guide-card-image">
            <img :src="guideCardImage3" alt="guide card 3" />
          </div>
        </div>
      </div>
    </div>

    <!-- STEP 02 섹션 -->
    <div class="step-section">
      <div class="step-indicator">
        <div class="step-badge">
          <span class="step-label">STEP</span>
          <span class="step-number">02</span>
        </div>
        <div class="step-line"></div>
      </div>

      <div class="step-content">
        <!-- 알림 배너 -->
        <div class="alert-banner single">
          <div class="alert-left">
            <span class="step-badge-small">STEP 2</span>
            <span class="alert-title">서비스 운영사에 문서열람번호 입력하기</span>
          </div>
        </div>

        <!-- 가이드 카드 3개 (이미지) -->
        <div class="guide-cards">
          <div class="guide-card-image">
            <img :src="guideCardImage4" alt="guide card 4" />
          </div>
          <div class="guide-card-image">
            <img :src="guideCardImage5" alt="guide card 5" />
          </div>
          <div class="guide-card-image">
            <img :src="guideCardImage6" alt="guide card 6" />
          </div>
        </div>
      </div>
    </div>

    <!-- 안내 사항 -->
    <div class="notice-box">
      <ul>
        <li>나이스 4세대 개편으로 인해, 위 방법으로 생기부 업로드가 가능한 대상은 2022년 2월 이후 졸업생과 재학생에 한합니다.</li>
        <li>2022년 2월 이전 졸업생은 생기부를 직접 입력해 주세요.</li>
      </ul>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import PageTitle from '@/components/common/PageTitle.vue'

// 아이콘 이미지 경로
const studentIcon = new URL('@/assets/icons/curr-stu.svg', import.meta.url).href
const graduateIcon = new URL('@/assets/icons/grad-stu.svg', import.meta.url).href
const parentIcon = new URL('@/assets/icons/parent.svg', import.meta.url).href
const alertIcon = new URL('@/assets/icons/icon-alert-circle.svg', import.meta.url).href

// 활성 사용자 유형
const activeUserType = ref('student')

// 활성 탭
const activeTab = ref('kakao')

// 각 탭별 이미지
const tabImages = {
  kakao: {
    image1: new URL('@/assets/placeholder.svg', import.meta.url).href,
    image2: new URL('@/assets/placeholder.svg', import.meta.url).href,
    image3: new URL('@/assets/placeholder.svg', import.meta.url).href,
    image4: new URL('@/assets/placeholder.svg', import.meta.url).href,
    image5: new URL('@/assets/placeholder.svg', import.meta.url).href,
    image6: new URL('@/assets/placeholder.svg', import.meta.url).href,
  },
  naver: {
    image1: new URL('@/assets/placeholder.svg', import.meta.url).href,
    image2: new URL('@/assets/placeholder.svg', import.meta.url).href,
    image3: new URL('@/assets/placeholder.svg', import.meta.url).href,
    image4: new URL('@/assets/placeholder.svg', import.meta.url).href,
    image5: new URL('@/assets/placeholder.svg', import.meta.url).href,
    image6: new URL('@/assets/placeholder.svg', import.meta.url).href,
  },
  gov24: {
    image1: new URL('@/assets/placeholder.svg', import.meta.url).href,
    image2: new URL('@/assets/placeholder.svg', import.meta.url).href,
    image3: new URL('@/assets/placeholder.svg', import.meta.url).href,
    image4: new URL('@/assets/placeholder.svg', import.meta.url).href,
    image5: new URL('@/assets/placeholder.svg', import.meta.url).href,
    image6: new URL('@/assets/placeholder.svg', import.meta.url).href,
  }
}

// 현재 활성 탭의 이미지
const guideCardImage1 = computed(() => tabImages[activeTab.value].image1)
const guideCardImage2 = computed(() => tabImages[activeTab.value].image2)
const guideCardImage3 = computed(() => tabImages[activeTab.value].image3)
const guideCardImage4 = computed(() => tabImages[activeTab.value].image4)
const guideCardImage5 = computed(() => tabImages[activeTab.value].image5)
const guideCardImage6 = computed(() => tabImages[activeTab.value].image6)
</script>

<style scoped>

/* 헤더 */ 
.guide-header {
  width: 100%;
  background-color: white;
  display: flex;
  flex-direction: column;
  align-items: center;
}

.header-top {
  width: 100%;
  border-bottom: 1px solid #eaeaea;
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 20px;
  padding: 10px 80px;
}

.header-top-right {
  display: flex;
  align-items: center;
  gap: 24px;
}

.customer-service {
  display: flex;
  align-items: center;
  gap: 4px;
  font-family: 'Pretendard', sans-serif;
  font-size: 14px;
  font-weight: 500;
  color: #585858;
  letter-spacing: -0.56px;
  cursor: pointer;
}

.customer-service img {
  width: 18px;
  height: 18px;
}

.ticket-badge {
  background-color: #f7f8fb;
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 5px 14px;
  border-radius: 40px;
  cursor: pointer;
}

.ticket-badge img {
  width: 18px;
  height: 18px;
}

.ticket-badge span {
  font-family: 'Pretendard', sans-serif;
  font-size: 14px;
  font-weight: 600;
  color: #345ef8;
  letter-spacing: -0.56px;
}

.divider {
  font-family: 'Pretendard', sans-serif;
  font-size: 14px;
  color: #c2c2c2;
  letter-spacing: -0.56px;
}

.header-link {
  font-family: 'Pretendard', sans-serif;
  font-size: 14px;
  font-weight: 500;
  color: #585858;
  letter-spacing: -0.56px;
  cursor: pointer;
}

.header-main {
  width: 1760px;
  height: 82px;
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.logo {
  width: 243px;
  height: 42px;
}

.logo img {
  width: 100%;
  height: 100%;
  object-fit: contain;
}

.main-nav {
  display: flex;
  align-items: center;
  gap: 40px;
}

.nav-item {
  display: flex;
  align-items: center;
  gap: 6px;
  cursor: pointer;
}

.nav-item span {
  font-family: 'Pretendard', sans-serif;
  font-size: 18px;
  font-weight: 500;
  color: #0f0f0f;
  letter-spacing: -0.72px;
  white-space: nowrap;
}

.nav-item img {
  width: 18px;
  height: 18px;
}

.header-actions {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 16px;
  width: 243px;
}

.icon-btn {
  width: 30px;
  height: 30px;
  cursor: pointer;
}

.my-button {
  border: 1px solid #1144ff;
  background-color: transparent;
  padding: 7px 18px;
  border-radius: 6px;
  font-family: 'Pretendard', sans-serif;
  font-size: 20px;
  font-weight: 600;
  color: #1144ff;
  letter-spacing: -0.8px;
  cursor: pointer;
}

/* 메인 컨텐츠 */
.guide-content {
  width: 100%;
  display: flex;
  flex-direction: column;
  gap: 52px;
}
/* 사용자 유형 선택 */
.user-type-section {
  display: flex;
  align-items: center;
  justify-content: space-between;
  width: 100%;
}

.section-label h2 {
  font-family: 'Pretendard', sans-serif;
  font-size: 40px;
  font-weight: 700;
  color: #0f0f0f;
  line-height: 1.3;
  letter-spacing: -1.6px;
  text-transform: uppercase;
  margin: 0;
}

.user-type-cards {
  display: flex;
  gap: 40px;
}

.user-type-card {
  width: 280px;
  border: 1px solid #e8e8e8;
  border-radius: 12px;
  padding: 24px;
  display: flex;
  flex-direction: column;
  gap: 30px;
  align-items: flex-end;
  cursor: pointer;
  transition: all 0.3s ease;
}

.user-type-card.active {
  background-color: #e6ebff;
  border-color: rgba(17, 68, 255, 0.3);
}

.user-type-card .card-title {
  font-family: 'Pretendard', sans-serif;
  font-size: 24px;
  font-weight: 600;
  color: #1144ff;
  line-height: 1.3;
  letter-spacing: -0.96px;
  text-transform: uppercase;
  margin: 0;
  width: 100%;
  text-align: left;
}

.user-type-card .card-icon {
  width: 60px;
  height: 60px;
  overflow: hidden;
}

.user-type-card .card-icon img {
  width: 100%;
  height: 100%;
  object-fit: contain;
}

/* 탭 인디케이터 */
.tab-indicator {
  display: flex;
  gap: 48px;
  border-bottom: 1px solid #e8e8e8;
  width: 100%;
  justify-content: center;
}

.tab-item {
  width: 240px;
  display: flex;
  flex-direction: column;
  align-items: center;
  padding-bottom: 20px;
  cursor: pointer;
  position: relative;
}

.tab-item span {
  font-family: 'Pretendard', sans-serif;
  font-size: 20px;
  font-weight: 600;
  color: #8a8a8a;
  letter-spacing: -0.8px;
}

.tab-item.active span {
  color: #1144ff;
}

.tab-item.active::after {
  content: '';
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  height: 2px;
  background-color: #345ef8;
}

/* STEP 섹션 */
.step-section {
  display: flex;
  gap: 40px;
  align-items: stretch;
  width: 100%;
}

.step-indicator {
  display: flex;
  flex-direction: column;
  align-items: center;
}

.step-badge {
  width: 80px;
  height: 80px;
  background-color: #5352e8;
  border-radius: 50%;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 10px;
}

.step-label {
  font-family: 'Pretendard', sans-serif;
  font-size: 16px;
  font-weight: 300;
  color: white;
  line-height: 1.2;
  letter-spacing: -0.96px;
}

.step-number {
  font-family: 'Pretendard', sans-serif;
  font-size: 24px;
  font-weight: 700;
  color: white;
  line-height: 1.2;
  letter-spacing: -0.96px;
}

.step-line {
  flex: 1;
  width: 1px;
  background: linear-gradient(180deg, #ddd 0%, #ddd 80%, transparent 100%);
  min-height: 100px;
}

.step-content {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 20px;
}

/* 알림 배너 */
.alert-banner {
  background-color: #f4f4fe;
  border-radius: 20px;
  padding: 30px 40px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  width: 100%;
}

.alert-banner.single {
  justify-content: flex-start;
}

.alert-left {
  display: flex;
  align-items: center;
  gap: 10px;
}

.step-badge-small {
  background-color: #d6d6f8;
  color: #5352e8;
  padding: 4px 10px;
  border-radius: 99px;
  font-family: 'Pretendard', sans-serif;
  font-size: 15px;
  font-weight: 600;
  line-height: 1;
  letter-spacing: -0.6px;
}

.alert-title {
  font-family: 'Pretendard', sans-serif;
  font-size: 20px;
  font-weight: 600;
  color: #0f0f0f;
  letter-spacing: -0.8px;
}

.alert-right {
  display: flex;
  align-items: center;
  gap: 10px;
}

.alert-right img {
  width: 18px;
  height: 18px;
}

.alert-right span {
  font-family: 'Pretendard', sans-serif;
  font-size: 15px;
  font-weight: 500;
  color: #e85555;
  line-height: 1.5;
  letter-spacing: -0.6px;
}

/* 가이드 카드 */
.guide-cards {
  display: flex;
  gap: 40px;
  width: 100%;
}

/* 가이드 카드 이미지 */
.guide-card-image {
  flex: 1;
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
}

.guide-card-image img {
  width: 100%;
  height: auto;
  object-fit: contain;
  display: block;
}

/* 안내 사항 */
.notice-box {
  background-color: #f7f8fb;
  border: 1px solid #e1e3e9;
  border-radius: 4px;
  padding: 20px;
  width: 100%;
}

.notice-box ul {
  list-style-position: outside;
  padding-left: 20px;
  margin: 0;
}

.notice-box li {
  font-family: 'Pretendard', sans-serif;
  font-size: 15px;
  font-weight: 300;
  color: #585858;
  line-height: 1.5;
  letter-spacing: -0.6px;
}

/* 푸터 */
.footer {
  width: 100%;
  background-color: white;
  padding: 60px;
  display: flex;
  flex-direction: column;
  gap: 40px;
}

.footer-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  width: 100%;
}

.footer-logo {
  width: 256px;
  height: 44px;
}

.footer-logo img {
  width: 100%;
  height: 100%;
  object-fit: contain;
}

.footer-social {
  display: flex;
  align-items: center;
  gap: 20px;
}

.footer-social img {
  width: 42.667px;
  height: 42.667px;
  cursor: pointer;
}

.footer-bottom {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  width: 100%;
}

.footer-left {
  display: flex;
  gap: 160px;
  align-items: flex-end;
}

.footer-info p {
  font-family: 'Pretendard', sans-serif;
  font-size: 14px;
  font-weight: 500;
  color: #3a3a3a;
  line-height: 2;
  margin: 0;
}

.footer-terms {
  display: flex;
  flex-direction: column;
  gap: 12px;
  width: 221px;
}

.footer-terms p {
  font-family: 'Noto Sans', sans-serif;
  font-size: 14px;
  font-weight: 500;
  color: #3a3a3a;
  line-height: 1.3;
  margin: 0;
}

.footer-right {
  display: flex;
  flex-direction: column;
  gap: 18px;
  align-items: flex-end;
}

.footer-right p {
  font-family: 'Noto Sans', sans-serif;
  font-size: 14px;
  font-weight: 500;
  color: #3a3a3a;
  line-height: 1.3;
  margin: 0;
  cursor: pointer;
}

/* Mobile Responsive */
@media (max-width: 768px) {
  .guide-content {
    margin-top: 40px;
    gap: 52px;
  }

  /* 사용자 유형 선택 */
  .user-type-section {
    flex-direction: column;
    align-items: flex-start;
    gap: 20px;
  }

  .section-label h2 {
    font-size: 20px;
    line-height: 1.3;
    letter-spacing: -0.8px;
  }

  .user-type-cards {
    width: 100%;
    gap: 10px;
  }

  .user-type-card {
    flex: 1;
    min-width: 0;
    width: auto;
    padding: 24px;
    gap: 10px;
    align-items: center;
  }

  .user-type-card .card-title {
    font-size: 16px;
    line-height: 1.3;
    letter-spacing: -0.64px;
    text-align: center;
    width: 100%;
  }

  .user-type-card .card-icon {
    width: 60px;
    height: 60px;
  }

  /* 탭 인디케이터 */
  .tab-indicator {
    gap: 48px;
  }

  .tab-item {
    flex: 1;
    width: auto;
    padding-bottom: 20px;
  }

  .tab-item span {
    font-size: 20px;
    line-height: 1;
    letter-spacing: -0.8px;
  }

  /* STEP 섹션 */
  .step-section {
    flex-direction: column;
    gap: 0;
  }

  .step-indicator {
    display: none;
  }

  .step-content {
    width: 100%;
    gap: 20px;
  }

  /* 알림 배너 */
  .alert-banner {
    flex-direction: column;
    align-items: flex-start;
    gap: 10px;
    padding: 24px;
  }

  .alert-left {
    width: 100%;
    flex-wrap: wrap;
  }

  .step-badge-small {
    font-size: 15px;
    line-height: 1;
    letter-spacing: -0.6px;
  }

  .alert-title {
    font-size: 20px;
    line-height: 1;
    letter-spacing: -0.8px;
    flex: 1;
  }

  .alert-right {
    width: 100%;
    align-items: center;
  }

  .alert-right img {
    width: 18px;
    height: 18px;
    flex-shrink: 0;
  }

  .alert-right span {
    font-size: 15px;
    line-height: 1.5;
    letter-spacing: -0.6px;
    flex: 1;
  }

  /* 가이드 카드 */
  .guide-cards {
    flex-direction: column;
    gap: 40px;
  }

  .guide-card-image {
    width: 100%;
  }

  /* 안내 사항 */
  .notice-box {
    padding: 20px;
  }

  .notice-box ul {
    padding-left: 20px;
  }

  .notice-box li {
    font-size: 15px;
    line-height: 1.5;
    letter-spacing: -0.6px;
  }
}
</style>


