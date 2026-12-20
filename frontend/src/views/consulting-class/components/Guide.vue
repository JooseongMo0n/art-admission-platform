<template>
  <section class="guide-section">
    <!-- 이미지가 있으면 이미지 표시 -->
    <div v-if="hasGuideImage" class="guide-image-container">
      <img :src="currentGuideImage" alt="이용안내" class="guide-image" />
    </div>

    <!-- 이미지가 없으면 기본 텍스트 표시 -->
    <div v-else class="guide-container">
      <div class="guide-item">
        <h3 class="guide-item__title">수강 안내</h3>
        <ul class="guide-item__list">
          <li class="guide-item__list-item">• &nbsp;결제 완료 후 담당 강사가 배정되며, 1~2일 내 개별 연락을 드립니다.</li>
          <li class="guide-item__list-item">• &nbsp;수업은 Discord를 통해 진행되며, 수업 시작 전 링크가 제공됩니다.</li>
          <li class="guide-item__list-item">• &nbsp;수업 일정은 강사와 협의하여 조정 가능합니다.</li>
        </ul>
      </div>

      <div class="guide-item">
        <h3 class="guide-item__title">환불 안내</h3>
        <ul class="guide-item__list">
          <li class="guide-item__list-item">• &nbsp;수업 시작 전: 전액 환불 가능</li>
          <li class="guide-item__list-item">• &nbsp;수업 시작 후: 잔여 수업 횟수에 따라 환불 금액이 산정됩니다.</li>
          <li class="guide-item__list-item">• &nbsp;환불 문의는 마이페이지 또는 고객센터를 통해 신청해 주세요.</li>
        </ul>
      </div>
    </div>
  </section>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'

const props = defineProps({
  classDetail: {
    type: Object,
    default: null
  }
})

const isMobile = ref(window.innerWidth <= 768)

const updateIsMobile = () => {
  isMobile.value = window.innerWidth <= 768
}

onMounted(() => {
  window.addEventListener('resize', updateIsMobile)
})

onUnmounted(() => {
  window.removeEventListener('resize', updateIsMobile)
})

const hasGuideImage = computed(() => {
  return props.classDetail?.usageGuideImageUrl || props.classDetail?.usageGuideImageMobileUrl
})

const currentGuideImage = computed(() => {
  if (isMobile.value) {
    return props.classDetail?.usageGuideImageMobileUrl || props.classDetail?.usageGuideImageUrl
  }
  return props.classDetail?.usageGuideImageUrl || props.classDetail?.usageGuideImageMobileUrl
})
</script>

<style scoped>
.guide-section {
  width: 100%;
  padding: 40px 0 0 0;
}

.guide-container {
  width: 100%;
  background-color: #F7F8FB;
  border: 1px solid #E8E8E8;
  border-radius: 12px;
  padding: 20px;
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.guide-item {
  display: flex;
  flex-direction: column;
  gap: 4px;
  width: 100%;
}

.guide-item__title {
  font-family: 'Pretendard', sans-serif;
  font-size: 18px;
  font-weight: 600;
  line-height: 1.8;
  letter-spacing: -0.72px;
  color: #3A3A3A;
  margin: 0;
  white-space: pre;
}

.guide-item__list {
  margin: 0;
  padding: 0;
  list-style-position: inside;
}

.guide-item__list-item {
  font-family: 'Pretendard', sans-serif;
  font-size: 16px;
  font-weight: 400;
  line-height: 1.8;
  letter-spacing: -0.64px;
  color: #3A3A3A;
  margin-left: 7px;
}

.guide-item__list-item::marker {
  font-size: 16px;
}

.guide-image-container {
  width: 100%;
}

.guide-image {
  width: 100%;
  height: auto;
  border-radius: 12px;
  object-fit: contain;
}
</style>
