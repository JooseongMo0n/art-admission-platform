<script setup lang="ts">
import { ref, onMounted } from 'vue'
import Header from '@/components/layout/Header.vue'
import Footer from '@/components/layout/Footer.vue'
import api from '@/utils/api'

interface AboutImage {
  id: number
  title: string | null
  imageUrl: string
  order: number
}

const images = ref<AboutImage[]>([])
const loading = ref(true)

const fetchImages = async () => {
  try {
    const response = await api.get('/about/images')
    if (response.data?.data) {
      images.value = response.data.data
    }
  } catch (error) {
    console.error('Failed to fetch about images:', error)
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  fetchImages()
})
</script>

<template>
  <div class="about-page">
    <Header />

    <main class="about-content">
      <!-- 로딩 상태 -->
      <div v-if="loading" class="about-loading">
        <div class="loading-spinner"></div>
      </div>

      <!-- 이미지가 없을 때 -->
      <div v-else-if="images.length === 0" class="about-empty">
        <p>회사소개 내용이 준비중입니다.</p>
      </div>

      <!-- 이미지 목록 -->
      <div v-else class="about-images">
        <img
          v-for="image in images"
          :key="image.id"
          :src="image.imageUrl"
          :alt="image.title || '회사소개'"
          class="about-image"
        />
      </div>
    </main>

    <Footer />
  </div>
</template>

<style scoped>
.about-page {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
}

.about-content {
  flex: 1;
  width: 100%;
  max-width: 1200px;
  margin: 0 auto;
  padding: 40px 20px;
}

.about-loading {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 400px;
}

.loading-spinner {
  width: 40px;
  height: 40px;
  border: 3px solid #f3f3f3;
  border-top: 3px solid #3498db;
  border-radius: 50%;
  animation: spin 1s linear infinite;
}

@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}

.about-empty {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 400px;
  color: #666;
  font-size: 16px;
}

.about-images {
  display: flex;
  flex-direction: column;
  gap: 0;
}

.about-image {
  width: 100%;
  height: auto;
  display: block;
}

@media (max-width: 768px) {
  .about-content {
    padding: 20px 16px;
  }
}
</style>
