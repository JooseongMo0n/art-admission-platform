<template>
  <div class="pdf-cover">
    <!-- 배경 레이어들 -->
    <div class="cover-bg-base"></div>
    <div class="cover-bg-gradient-1"></div>
    <div class="cover-bg-gradient-2"></div>

    <!-- 장식 원형들 (4개 큰 타원) -->
    <div class="decoration-ellipse ellipse-1"></div>
    <div class="decoration-ellipse ellipse-2"></div>
    <div class="decoration-ellipse ellipse-3"></div>
    <div class="decoration-ellipse ellipse-4"></div>

    <!-- 작은 점 장식들 (4개) -->
    <div class="dot-decoration dot-1"></div>
    <div class="dot-decoration dot-2"></div>
    <div class="dot-decoration dot-3"></div>
    <div class="dot-decoration dot-4"></div>

    <!-- 로고 (왼쪽 상단) -->
    <div class="logo-container">
      <img :src="logoIcon" alt="Art Admission Platform" class="logo-image" />
    </div>

    <!-- 제목 영역 -->
    <div class="title-section">
      <p class="admission-type">{{ reportData.admissionType || '수시전형' }}</p>
      <h1 class="main-title">합격예측 리포트 +생기부 분석</h1>
    </div>

    <!-- 하단 정보 카드 -->
    <div class="bottom-card">
      <div class="card-content">
        <h2 class="university-name">
          {{ reportData.universityName || '홍익대학교' }} {{ reportData.department || '디자인학부' }}
        </h2>
        <div class="student-info">
          <span class="info-item">{{ reportData.schoolName || '샘플고등학교' }}</span>
          <span class="info-item">{{ reportData.grade || '3' }}학년</span>
          <div class="info-dot"></div>
          <span class="info-item light">{{ reportData.admissionType || '수시전형' }}</span>
        </div>
      </div>
      <div class="symbol-logo">
        <img :src="symbolIcon" alt="심볼" class="symbol-image" />
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { formatAdmissionType } from '@/utils/format'

const props = defineProps({
  reportData: {
    type: Object,
    default: () => ({
      universityName: '홍익대학교',
      department: '디자인학부',
      schoolName: '샘플고등학교',
      grade: '3',
      admissionType: '수시전형'
    })
  }
})

const logoIcon = new URL('@/assets/placeholder.svg', import.meta.url).href
const symbolIcon = new URL('@/assets/placeholder.svg', import.meta.url).href
</script>

<style scoped>
.pdf-cover {
  position: relative;
  width: 1920px;
  height: 2714px; /* A4 비율 유지 (297mm * 9.14) */
  overflow: hidden;
  background: #f2f2f2;
}

/* 배경 레이어들 */
.cover-bg-base {
  position: absolute;
  inset: 0;
  background: #f2f2f2;
}

.cover-bg-gradient-1 {
  position: absolute;
  inset: 0;
  background: linear-gradient(to bottom,
    rgba(255, 255, 255, 1) 0%,
    rgba(255, 255, 255, 0) 100%
  );
  height: 1729px;
  top: -75px;
}

.cover-bg-gradient-2 {
  position: absolute;
  inset: 0;
  background: linear-gradient(to bottom,
    rgba(255, 255, 255, 0) 0%,
    rgba(163, 151, 255, 0.3) 35%,
    rgba(131, 118, 255, 0.5) 60%,
    rgba(110, 95, 255, 0.7) 100%
  );
}

/* 장식 원형들 (큰 타원 4개) */
.decoration-ellipse {
  position: absolute;
  border-radius: 50%;
  border: 1px solid rgba(255, 255, 255, 0.3);
  transform: rotate(-28.52deg) skewX(-18.4deg) scaleY(0.95);
}

.ellipse-1 {
  width: 1267px;
  height: 499px;
  left: 1044px;
  top: 343px;
}

.ellipse-2 {
  width: 1267px;
  height: 499px;
  left: 974px;
  top: 687px;
}

.ellipse-3 {
  width: 1267px;
  height: 499px;
  left: 904px;
  top: 1031px;
}

.ellipse-4 {
  width: 1267px;
  height: 499px;
  left: 834px;
  top: 1375px;
}

/* 작은 점 장식들 (4개) */
.dot-decoration {
  position: absolute;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.4);
}

.dot-1 {
  width: 18px;
  height: 18px;
  left: 1016px;
  top: 1676px;
}

.dot-2 {
  width: 18px;
  height: 18px;
  left: 1797px;
  top: 1193px;
}

.dot-3 {
  width: 46px;
  height: 46px;
  left: 1748px;
  top: 1656px;
}

.dot-4 {
  width: 31px;
  height: 31px;
  left: 1007px;
  top: 2297px;
}

/* 로고 */
.logo-container {
  position: absolute;
  left: 211px;
  top: 285px;
  z-index: 10;
}

.logo-image {
  height: 110px;
  width: 636px;
}

/* 제목 영역 */
.title-section {
  position: absolute;
  left: 216px;
  top: 830px;
  z-index: 10;
}

.admission-type {
  font-family: 'Pretendard', sans-serif;
  font-weight: 500;
  font-size: 64px;
  line-height: 1.2;
  letter-spacing: -5.76px;
  color: #5352e8;
  margin: 0 0 20px 0;
}

.main-title {
  font-family: 'Pretendard', sans-serif;
  font-weight: 800;
  font-size: 96px;
  line-height: 1.2;
  letter-spacing: -8.64px;
  color: #191919;
  margin: 0;
  max-width: 1000px;
}

/* 하단 정보 카드 */
.bottom-card {
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 80px 200px;
  backdrop-filter: blur(150px);
  background: rgba(255, 255, 255, 0.2);
  box-shadow: 0px -80px 100px 0px rgba(87, 87, 166, 0.18);
  z-index: 10;
}

.card-content {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 40px;
}

.university-name {
  font-family: 'SUIT', 'Pretendard', sans-serif;
  font-weight: 600;
  font-size: 64px;
  line-height: 1.2;
  letter-spacing: -5.76px;
  color: #3331ff;
  margin: 0;
}

.student-info {
  display: flex;
  align-items: center;
  gap: 15px;
}

.info-item {
  font-family: 'SUIT', 'Pretendard', sans-serif;
  font-weight: 700;
  font-size: 40px;
  line-height: 1.2;
  letter-spacing: -3.6px;
  color: #2f2f2f;
}

.info-item.light {
  font-weight: 300;
}

.info-dot {
  width: 15px;
  height: 15px;
  background-color: #504FFB;
  border-radius: 50%;
}

.symbol-logo {
  width: 92px;
  height: 102px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.symbol-image {
  width: 100%;
  height: 100%;
  object-fit: contain;
}

/* PDF 출력 최적화 */
@media print {
  .pdf-cover {
    page-break-after: always;
  }
}
</style>
