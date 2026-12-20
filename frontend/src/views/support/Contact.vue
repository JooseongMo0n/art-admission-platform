<template>
  <div class="page-wrapper">
    <div class="page-container">
      <!-- Page Header -->
      <div class="page-header">
        <h1 class="page-header__title">1:1문의</h1>
        <p class="page-header__description">설명을 입력해 주세요.</p>
      </div>

      <!-- Contact Info Box -->
      <div class="contact-box">
        <!-- Info Section -->
        <div class="contact-box__info">
          <div class="contact-box__text-section">
            <p class="contact-box__title">1:1문의가 필요하신가요?</p>
            <p class="contact-box__time">09:30 ~ 18:00 (점심시간 13:00 ~ 14:00)</p>
            <p class="contact-box__holiday">주말, 공휴일 휴무</p>
          </div>
          <div class="contact-box__email-section">
            <p class="contact-box__email">이메일 상담 help@example.com</p>
          </div>
        </div>

        <!-- Contact Button -->
        <Button
          :padding="'16px 0'"
          :fontSize="18"
          backgroundColor="#345EF8"
          @click="handleContactClick"
          class="contact-box__button"
        >
          1:1 문의하기
        </Button>
      </div>
    </div>
  </div>
</template>

<script setup>
import Button from '@/components/common/Button.vue'

// 채널톡 채팅창 열기 (App.vue에서 전역 초기화됨)
const handleContactClick = () => {
  if (window.ChannelIO) {
    window.ChannelIO('showMessenger')
  } else {
    // 채널톡이 로드되지 않은 경우 이메일로 대체
    window.location.href = 'mailto:help@example.com?subject=[1:1문의]'
  }
}
</script>

<style scoped>
/* Page Wrapper */
.page-wrapper {
  width: 100%;
  background-color: #ffffff;
}

.page-container {
  display: flex;
  flex-direction: column;
  gap: 40px;
  max-width: 1728px;
  margin: 0 auto;
  padding: 72px 0 120px 0;
}

/* Page Header */
.page-header {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.page-header__title {
  font-family: 'Pretendard', sans-serif;
  font-weight: 600;
  font-size: 56px;
  line-height: 1.3;
  letter-spacing: -2.24px;
  color: #0f0f0f;
  margin: 0;
}

.page-header__description {
  font-family: 'Pretendard', sans-serif;
  font-weight: 400;
  font-size: 20px;
  line-height: 1.8;
  letter-spacing: -0.8px;
  color: #3a3a3a;
  margin: 0;
}

/* Contact Box */
.contact-box {
  display: flex;
  flex-direction: column;
  gap: 20px;
  padding: 40px 60px;
  background-color: #f7f8fb;
  border: 1px solid #e8e8e8;
  border-radius: 12px;
  width: 100%;
  align-items: flex-start;
}

.contact-box__info {
  display: flex;
  flex-direction: column;
  gap: 20px;
  width: 100%;
}

.contact-box__text-section {
  display: flex;
  flex-direction: column;
  gap: 10px;
  line-height: 1.8;
  color: #3a3a3a;
}

.contact-box__title {
  font-family: 'Pretendard', sans-serif;
  font-weight: 600;
  font-size: 24px;
  letter-spacing: -0.96px;
  margin: 0;
}

.contact-box__time {
  font-family: 'Pretendard', sans-serif;
  font-weight: 400;
  font-size: 20px;
  letter-spacing: -0.8px;
  margin: 0;
}

.contact-box__holiday {
  font-family: 'Pretendard', sans-serif;
  font-weight: 600;
  font-size: 18px;
  letter-spacing: -0.72px;
  margin: 0;
}

.contact-box__email-section {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.contact-box__email {
  font-family: 'Pretendard', sans-serif;
  font-weight: 600;
  font-size: 18px;
  line-height: 1.8;
  letter-spacing: -0.72px;
  color: #3a3a3a;
  margin: 0;
}

.contact-box__button {
  width: 100%;
  max-width: 420px;
  height: 54px;
}
</style>

