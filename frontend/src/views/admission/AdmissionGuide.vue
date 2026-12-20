<script setup>
import Header from '@/components/layout/Header.vue'
import Footer from '@/components/layout/Footer.vue'
</script>

<template>
  <div class="admission-guide-page">
    <Header />

    <main class="admission-guide-content">
      <div class="preparing-container">
        <div class="preparing-icon">
          <svg xmlns="http://www.w3.org/2000/svg" width="80" height="80" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
            <circle cx="12" cy="12" r="10"></circle>
            <polyline points="12 6 12 12 16 14"></polyline>
          </svg>
        </div>
        <h1 class="preparing-title">입시요강</h1>
        <p class="preparing-message">서비스 준비중입니다</p>
        <p class="preparing-sub">빠른 시일 내에 서비스를 제공해 드리겠습니다.</p>
      </div>
    </main>

    <Footer />
  </div>
</template>

<style scoped>
.admission-guide-page {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
}

.admission-guide-content {
  flex: 1;
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 40px 20px;
}

.preparing-container {
  text-align: center;
  padding: 60px 40px;
}

.preparing-icon {
  color: #9ca3af;
  margin-bottom: 24px;
}

.preparing-title {
  font-size: 28px;
  font-weight: 700;
  color: #1f2937;
  margin-bottom: 16px;
}

.preparing-message {
  font-size: 20px;
  font-weight: 600;
  color: #4b5563;
  margin-bottom: 8px;
}

.preparing-sub {
  font-size: 14px;
  color: #9ca3af;
}

@media (max-width: 768px) {
  .preparing-container {
    padding: 40px 20px;
  }

  .preparing-title {
    font-size: 24px;
  }

  .preparing-message {
    font-size: 18px;
  }
}
</style>
