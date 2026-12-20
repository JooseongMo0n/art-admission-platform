<template>
  <PageTitle
    title="FAQ"
    subtitle="설명을 입력해 주세요."
  />

  <!-- FAQ Content -->
  <div class="faq-content">
    <!-- Left Section: Category -->
    <div class="faq-category">
      <h2 class="faq-category__title">자주 묻는 질문</h2>
      <div class="faq-tabs">
        <button 
          v-for="(tab, index) in tabs" 
          :key="index"
          class="faq-tab"
          :class="{ 'faq-tab--active': activeTab === index }"
          @click="activeTab = index"
        >
          {{ tab }}
        </button>
      </div>
    </div>

    <!-- Right Section: FAQ List -->
    <div class="faq-list">
      <!-- Loading -->
      <div v-if="loading" class="faq-loading">
        <p>로딩 중...</p>
      </div>

      <!-- Empty -->
      <div v-else-if="faqs.length === 0" class="faq-empty">
        <p>등록된 FAQ가 없습니다.</p>
      </div>

      <div
        v-else
        v-for="(faq, index) in faqs"
        :key="faq.id || index"
        class="faq-item"
      >
        <div 
          class="faq-item__question"
          @click="toggleFaq(index)"
        >
          <p class="faq-item__question-text">
            <span class="faq-item__q-mark">Q.</span>
            {{ faq.question }}
          </p>
          <div 
            class="faq-item__toggle-icon"
            :class="{ 'faq-item__toggle-icon--open': faq.isOpen }"
          >
            <div class="toggle-icon">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M7 10L12 15L17 10" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
              </svg>
            </div>
          </div>
        </div>

        <transition name="faq-answer">
          <div v-if="faq.isOpen" class="faq-item__answer">
            <p class="faq-item__answer-text">{{ faq.answer }}</p>
          </div>
        </transition>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, watch, onMounted } from 'vue'
import api from '@/utils/api'
import PageTitle from '@/components/common/PageTitle.vue'


const activeTab = ref(0)
const tabs = ref(['전체'])
const faqs = ref([])
const loading = ref(false)

const fetchFaqs = async () => {
  loading.value = true
  try {
    const category = tabs.value[activeTab.value]
    const params = category !== '전체' ? `?category=${encodeURIComponent(category)}` : ''

    const response = await api.get(`/faqs${params}`)

    if (response.data.success) {
      faqs.value = response.data.data.faqs.map(faq => ({
        ...faq,
        isOpen: false
      }))
      tabs.value = response.data.data.categories || ['전체']
    }
  } catch (error) {
    console.error('Fetch FAQs error:', error)
    faqs.value = []
  } finally {
    loading.value = false
  }
}

const toggleFaq = (index) => {
  faqs.value[index].isOpen = !faqs.value[index].isOpen
}

watch(activeTab, () => {
  fetchFaqs()
})

onMounted(() => {
  fetchFaqs()
})
</script>

<style scoped>
/* FAQ Content */
.faq-content {
  display: flex;
  gap: 0;
  width: 100%;
}

/* Left Section: Category */
.faq-category {
  display: flex;
  flex-direction: column;
  gap: 20px;
  flex: 1;
  min-width: 0;
}

.faq-category__title {
  font-family: 'Pretendard', sans-serif;
  font-weight: 700;
  font-size: 40px;
  line-height: 1.3;
  letter-spacing: -1.6px;
  text-transform: uppercase;
  color: #0f0f0f;
  margin: 0;
}

.faq-tabs {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  max-width: 1200px;
  overflow: hidden;
}

.faq-tab {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 40px;
  min-width: 56px;
  padding: 0 24px;
  border: none;
  border-radius: 99px;
  cursor: pointer;
  transition: all 0.2s;
  font-family: 'Pretendard', sans-serif;
  font-weight: 500;
  font-size: 18px;
  line-height: 1;
  letter-spacing: -0.72px;
  text-align: center;
  background-color: #f7f8fb;
  color: #1e2124;
}

.faq-tab--active {
  background-color: #1144ff;
  color: #ffffff;
  font-weight: 600;
}

/* Right Section: FAQ List */
.faq-list {
  display: flex;
  flex-direction: column;
  width: 1120px;
  flex-shrink: 0;
}

.faq-item {
  display: flex;
  flex-direction: column;
  width: 100%;
}

.faq-item__question {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 36px 0;
  cursor: pointer;
  border-bottom: 1px solid #e8e8e8;
}

.faq-item__question-text {
  font-family: 'Pretendard', sans-serif;
  font-weight: 600;
  font-size: 20px;
  line-height: 1;
  letter-spacing: -0.8px;
  color: #0f0f0f;
  width: 520px;
  margin: 0;
}

.faq-item__q-mark {
  color: #1144ff;
}

.faq-item__toggle-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 36px;
  height: 36px;
  background-color: #1144ff;
  border-radius: 50%;
  flex-shrink: 0;
  transition: transform 0.3s;
}

.faq-item__toggle-icon--open {
  transform: rotate(180deg);
}

.toggle-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 24px;
  height: 24px;
}

.faq-item__answer {
  display: flex;
  padding: 20px 0;
  gap: 10px;
}

.faq-item__answer-text {
  font-family: 'Pretendard', sans-serif;
  font-weight: 400;
  font-size: 18px;
  line-height: 1.6;
  letter-spacing: -0.72px;
  color: #0f0f0f;
  margin: 0;
  flex: 1;
}

/* Transition */
.faq-answer-enter-active,
.faq-answer-leave-active {
  transition: all 0.3s ease;
  max-height: 500px;
  overflow: hidden;
}

.faq-answer-enter-from,
.faq-answer-leave-to {
  max-height: 0;
  opacity: 0;
  padding-top: 0;
  padding-bottom: 0;
}

/* Loading & Empty States */
.faq-loading,
.faq-empty {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 60px 0;
}

.faq-loading p,
.faq-empty p {
  font-family: 'Pretendard', sans-serif;
  font-weight: 500;
  font-size: 16px;
  color: #8a8a8a;
  margin: 0;
}

/* Mobile Responsive */
@media (max-width: 768px) {
  /* FAQ Content */
  .faq-content {
    flex-direction: column;
    gap: 40px;
    margin-top: 40px;
  }

  /* Left Section: Category */
  .faq-category {
    gap: 20px;
    width: 100%;
  }

  .faq-category__title {
    font-size: 24px;
    font-weight: 700;
    line-height: 1.3;
    letter-spacing: -0.96px;
  }

  .faq-tabs {
    gap: 8px;
    flex-wrap: wrap;
  }

  .faq-tab {
    height: 40px;
    min-width: 56px;
    padding: 0 24px;
    font-size: 18px;
    line-height: 1;
    letter-spacing: -0.72px;
  }

  /* Right Section: FAQ List */
  .faq-list {
    width: 100%;
  }

  .faq-item__question {
    padding: 36px 0;
  }

  .faq-item__question-text {
    font-size: 18px;
    font-weight: 500;
    line-height: 1.6;
    letter-spacing: -0.72px;
    width: 304px;
  }

  .faq-item__toggle-icon {
    width: 36px;
    height: 36px;
  }

  .toggle-icon {
    width: 24px;
    height: 24px;
  }

  .faq-item__answer {
    padding: 20px 0;
  }

  .faq-item__answer-text {
    font-size: 16px;
    font-weight: 400;
    line-height: 1.6;
    letter-spacing: -0.64px;
  }
}
</style>

