<template>
  <div class="consultant-comment-box">
    <div class="consultant-image-wrapper">
      <img :src="advisorImage" alt="컨설턴트" class="consultant-image" />
    </div>
    <div class="consultant-content">
      <div class="consultant-title">컨설턴트의 한 마디</div>
      <div class="consultant-text">
        <slot></slot>
      </div>
    </div>
  </div>
</template>

<script setup>
const advisorImage = new URL('@/assets/icons/advisor_character.svg', import.meta.url).href
</script>

<style scoped>
.consultant-comment-box {
  background-color: #f7f8fb;
  padding: 40px;
  display: flex;
  flex-direction: row;
  gap: 20px;
  align-items: center;
}

.consultant-image-wrapper {
  width: 160px;
  height: 184px;
  flex-shrink: 0;
}

.consultant-image {
  width: 100%;
  height: 100%;
  object-fit: contain;
}

.consultant-content {
  display: flex;
  flex-direction: column;
  gap: 20px;
  flex: 1;
  background-color: #ffffff;
  border: 1px solid #e1e7ec;
  border-radius: 20px;
  padding: 30px;
}

.consultant-title {
  font-family: 'Pretendard', sans-serif;
  font-weight: 600;
  font-size: 16px;
  line-height: 1.5;
  letter-spacing: -0.64px;
  color: #1144ff;
  text-align: left;
}

.consultant-text {
  font-family: 'Pretendard', sans-serif;
  font-weight: 400;
  font-size: 20px;
  line-height: 1.8;
  letter-spacing: -1.8px;
  color: #000000;
}

.consultant-text :deep(p) {
  margin: 0 0 8px 0;
}

.consultant-text :deep(p:last-child) {
  margin-bottom: 0;
}

.consultant-text :deep(strong) {
  font-weight: 700;
}

/* Mobile Responsive */
@media (max-width: 768px) {
  .consultant-comment-box {
    padding: 20px;
    flex-direction: column;
    gap: 20px;
    align-items: flex-start;
  }

  .consultant-image-wrapper {
    width: 93px;
    height: 107px;
  }

  .consultant-content {
    gap: 10px;
    padding: 20px;
    border-radius: 20px;
  }

  .consultant-title {
    font-size: 16px;
    line-height: 1.5;
    letter-spacing: -0.64px;
  }

  .consultant-text {
    font-size: 15px;
    line-height: 1.8;
    letter-spacing: -1.35px;
  }
}
</style>
