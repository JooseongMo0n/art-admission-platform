<template>
  <div class="privacy-page">
    <div class="privacy-container">
      <h1 class="privacy-title">개인정보취급방침</h1>
      <div class="privacy-content" v-html="content"></div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import api from '@/utils/api'

const content = ref('<p>개인정보취급방침 내용을 불러오는 중...</p>')

onMounted(async () => {
  try {
    const res = await api.get('/site-settings/privacy')
    if (res.data.success && res.data.data?.content) {
      content.value = res.data.data.content
    } else {
      content.value = '<p>개인정보취급방침 내용이 등록되지 않았습니다.</p>'
    }
  } catch (error) {
    content.value = '<p>개인정보취급방침 내용을 불러올 수 없습니다.</p>'
  }
})
</script>

<style scoped>
.privacy-page {
  min-height: 100vh;
  background-color: #F8F9FA;
  padding: 4rem 1.5rem;
}

.privacy-container {
  max-width: 50rem;
  margin: 0 auto;
  background: #FFFFFF;
  border-radius: 1rem;
  padding: 3rem;
  box-shadow: 0 0.125rem 0.5rem rgba(0, 0, 0, 0.05);
}

.privacy-title {
  font-size: 2rem;
  font-weight: 700;
  color: #1A1A1A;
  margin-bottom: 2rem;
  padding-bottom: 1rem;
  border-bottom: 2px solid #1144FF;
}

.privacy-content {
  font-size: 1rem;
  line-height: 1.8;
  color: #3A3A3A;
}

.privacy-content :deep(h2) {
  font-size: 1.25rem;
  font-weight: 600;
  margin-top: 2rem;
  margin-bottom: 1rem;
  color: #1A1A1A;
}

.privacy-content :deep(p) {
  margin-bottom: 1rem;
}

.privacy-content :deep(ul),
.privacy-content :deep(ol) {
  margin-left: 1.5rem;
  margin-bottom: 1rem;
}

.privacy-content :deep(li) {
  margin-bottom: 0.5rem;
}
</style>
