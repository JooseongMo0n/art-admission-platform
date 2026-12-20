<template>
  <PageTitle
    title="문의하기"
    subtitle="설명을 입력해 주세요."
  />

  <!-- Inquiry Content -->
  <div class="inquiry-content">
  <!-- Header with Write Button -->
  <div class="inquiry-header">
    <h2 class="inquiry-header__title">문의하실 내용을 남겨주세요.</h2>
    <Button
      class="inquiry-header__button"
      :padding="'10px 22px'"
      :fontSize="18"
      :textColor="'#FFFFFF'"
      :backgroundColor="'#1144FF'"
      :borderRadius="'6px'"
      @click="handleWrite"
    >
      문의 작성
    </Button>
  </div>

  <!-- Inquiry List -->
  <div class="inquiry-list">
    <!-- Loading State -->
    <div v-if="loading" class="inquiry-loading">
      <p>로딩 중...</p>
    </div>

    <!-- Empty State -->
    <div v-else-if="inquiries.length === 0" class="inquiry-empty">
      <p>등록된 문의가 없습니다.</p>
    </div>

    <div
      v-else
      v-for="(inquiry, index) in inquiries"
      :key="inquiry.id"
      class="inquiry-item"
    >
      <!-- Collapsed View -->
      <div
        class="inquiry-item__header"
        @click="toggleInquiry(index)"
      >
        <div class="inquiry-item__left">
          <div class="inquiry-item__category-wrapper">
            <div class="inquiry-item__category">{{ inquiry.category }}</div>
          </div>
          <div class="inquiry-item__title-wrapper">
            <img v-if="inquiry.isSecret" src="@/assets/icons/icon-secret.svg" alt="lock" class="inquiry-item__lock-icon" />
            <p class="inquiry-item__title">{{ inquiry.title }}</p>
          </div>
        </div>
        <div class="inquiry-item__right">
          <p class="inquiry-item__author">{{ inquiry.author }}</p>
          <p class="inquiry-item__date">{{ formatDate(inquiry.date) }}</p>
        </div>
      </div>

      <!-- Password Input (for secret posts) -->
      <div
        v-if="inquiry.isSecret && !inquiry.isUnlocked && inquiry.showPasswordInput"
        class="inquiry-item__password"
      >
        <p class="inquiry-item__password-label">비밀글 보기</p>
        <input 
          type="password" 
          class="inquiry-item__password-input" 
          placeholder="비밀번호 입력"
          v-model="inquiry.passwordInput"
          @keyup.enter="unlockInquiry(index)"
        />
      </div>

      <!-- Expanded View (unlocked) -->
      <transition name="inquiry-expand">
        <div v-if="inquiry.isOpen && inquiry.isUnlocked" class="inquiry-item__content">
          <div class="inquiry-item__content-header">
            <div class="inquiry-item__content-title-wrapper">
              <p class="inquiry-item__content-label">제목</p>
              <p class="inquiry-item__content-title">{{ inquiry.title }}</p>
            </div>
            <div class="inquiry-item__content-meta">
              <p class="inquiry-item__content-author">{{ inquiry.author }}</p>
              <p class="inquiry-item__content-date">{{ formatDate(inquiry.date) }}</p>
            </div>
          </div>
          <p class="inquiry-item__content-body">{{ inquiry.content }}</p>
          <div v-if="inquiry.answer" class="inquiry-item__answer">
            <p class="inquiry-item__answer-text">{{ inquiry.answer }}</p>
          </div>
          <div v-else class="inquiry-item__no-answer">
            <p class="inquiry-item__no-answer-text">아직 답변이 등록되지 않았습니다.</p>
          </div>
        </div>
      </transition>
    </div>
  </div>

  <!-- Pagination -->
  <Pagination
    v-model:currentPage="pagination.page"
    :totalPages="pagination.totalPages"
    @update:currentPage="handlePageChange"
  />
</div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import api from '@/utils/api'
import { useRouter } from 'vue-router'
import Button from '@/components/common/Button.vue'
import Pagination from '@/components/common/Pagination.vue'
import PageTitle from '@/components/common/PageTitle.vue'


const router = useRouter()

// State
const inquiries = ref([])
const loading = ref(false)

const pagination = reactive({
  page: 1,
  limit: 10,
  total: 0,
  totalPages: 0
})

// Fetch inquiries from API
const fetchInquiries = async () => {
  loading.value = true
  try {
    const params = new URLSearchParams({
      page: pagination.page,
      limit: pagination.limit
    })

    const response = await api.get(`/inquiries/all?${params}`)

    if (response.data.success) {
      inquiries.value = response.data.data.map(inquiry => ({
        id: inquiry.id,
        title: inquiry.title,
        author: inquiry.author,
        category: inquiry.category || '문의',
        date: inquiry.date,
        isSecret: inquiry.isSecret,
        isOwner: inquiry.isOwner,
        hasAnswer: inquiry.hasAnswer,
        // UI state
        isUnlocked: inquiry.isOwner || !inquiry.isSecret,
        showPasswordInput: false,
        passwordInput: '',
        isOpen: false,
        content: '',
        answer: ''
      }))
      pagination.total = response.data.pagination.total
      pagination.totalPages = response.data.pagination.totalPages
    }
  } catch (error) {
    console.error('Fetch inquiries error:', error)
    inquiries.value = []
  } finally {
    loading.value = false
  }
}

// Toggle inquiry expansion
const toggleInquiry = async (index) => {
  const inquiry = inquiries.value[index]

  // If secret and not unlocked, show password input
  if (inquiry.isSecret && !inquiry.isUnlocked) {
    inquiry.showPasswordInput = !inquiry.showPasswordInput
    return
  }

  // If not open yet, fetch the content first
  if (!inquiry.isOpen && !inquiry.content) {
    try {
      const response = await api.get(`/inquiries/${inquiry.id}`)
      if (response.data.success) {
        inquiry.content = response.data.data.content
        inquiry.answer = response.data.data.answer || ''
      }
    } catch (error) {
      console.error('Fetch inquiry detail error:', error)
    }
  }

  inquiry.isOpen = !inquiry.isOpen
}

// Unlock secret inquiry with password
const unlockInquiry = async (index) => {
  const inquiry = inquiries.value[index]

  if (!inquiry.passwordInput) {
    return
  }

  try {
    const response = await api.post(`/inquiries/${inquiry.id}/verify`, {
      password: inquiry.passwordInput
    })

    if (response.data.success) {
      inquiry.isUnlocked = true
      inquiry.showPasswordInput = false
      inquiry.content = response.data.data.content
      inquiry.answer = response.data.data.answer || ''
      inquiry.title = response.data.data.title
      inquiry.isOpen = true
    }
  } catch (error) {
    console.error('Verify password error:', error)
    alert(error.response?.data?.message || '비밀번호가 일치하지 않습니다.')
    inquiry.passwordInput = ''
  }
}

// Handle page change
const handlePageChange = (newPage) => {
  pagination.page = newPage
  fetchInquiries()
}

const handleWrite = () => {
  router.push('/support/inquiry/write')
}

// Format date
const formatDate = (dateString) => {
  if (!dateString) return ''
  const date = new Date(dateString)
  return date.toLocaleDateString('ko-KR', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit'
  }).replace(/\. /g, '.').replace(/\.$/, '')
}

onMounted(() => {
  fetchInquiries()
})
</script>

<style scoped>
/* Inquiry Content */
.inquiry-content {
  display: flex;
  flex-direction: column;
  gap: 20px;
  width: 100%;
}

/* Inquiry Header */
.inquiry-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 10px 0;
  border-bottom: 1px solid #e8e8e8;
}

.inquiry-header__title {
  font-family: 'Pretendard', sans-serif;
  font-weight: 600;
  font-size: 24px;
  line-height: 1.3;
  letter-spacing: -0.96px;
  color: #0f0f0f;
  margin: 0;
}

/* Inquiry List */
.inquiry-list {
  display: flex;
  flex-direction: column;
  border-top: 2px solid #585858;
}

.inquiry-item {
  display: flex;
  flex-direction: column;
  border-bottom: 1px solid #e8e8e8;
}

.inquiry-item__header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 30px 40px;
  cursor: pointer;
}

.inquiry-item__left {
  display: flex;
  align-items: center;
  gap: 50px;
}

.inquiry-item__category-wrapper {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 50px;
  flex-shrink: 0;
}

.inquiry-item__category {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 5px 14px;
  background-color: #e3e9ff;
  border-radius: 26px;
  font-family: 'Pretendard', sans-serif;
  font-weight: 600;
  font-size: 13px;
  line-height: 1;
  letter-spacing: -0.52px;
  color: #1144ff;
  white-space: nowrap;
}

.inquiry-item__title-wrapper {
  display: flex;
  align-items: center;
  gap: 10px;
}

.inquiry-item__lock-icon {
  flex-shrink: 0;
  width: 20px;
  height: 20px;
}

.inquiry-item__title {
  font-family: 'Pretendard', sans-serif;
  font-weight: 500;
  font-size: 18px;
  line-height: 1;
  letter-spacing: -0.72px;
  color: #0f0f0f;
  width: 420px;
  margin: 0;
}

.inquiry-item__right {
  display: flex;
  align-items: center;
  gap: 30px;
  width: 180px;
  flex-shrink: 0;
  justify-content: flex-end;
}

.inquiry-item__author {
  font-family: 'Pretendard', sans-serif;
  font-weight: 500;
  font-size: 16px;
  line-height: 1;
  letter-spacing: -0.64px;
  color: #8a8a8a;
  margin: 0;
}

.inquiry-item__date {
  font-family: 'Pretendard', sans-serif;
  font-weight: 500;
  font-size: 16px;
  line-height: 1;
  letter-spacing: -0.64px;
  color: #8a8a8a;
  margin: 0;
}

/* Password Input */
.inquiry-item__password {
  display: flex;
  align-items: center;
  gap: 20px;
  padding: 30px 40px;
}

.inquiry-item__password-label {
  font-family: 'Pretendard', sans-serif;
  font-weight: 500;
  font-size: 18px;
  line-height: 1;
  letter-spacing: -0.72px;
  color: #0f0f0f;
  margin: 0;
  white-space: nowrap;
}

.inquiry-item__password-input {
  display: flex;
  align-items: center;
  height: 52px;
  flex: 1;
  padding: 16px 20px;
  background-color: #ffffff;
  border: 1px solid #e0e0e0;
  border-radius: 6px;
  font-family: 'Pretendard', sans-serif;
  font-weight: 500;
  font-size: 18px;
  line-height: 1;
  letter-spacing: -0.72px;
  text-align: left;
  color: #0f0f0f;
  box-shadow: 0 2px 2px 0 rgba(134, 134, 150, 0.10);
}

.inquiry-item__password-input::placeholder {
  color: #8a8a8a;
}

/* Inquiry Content (expanded) */
.inquiry-item__content {
  display: flex;
  flex-direction: column;
  gap: 24px;
  padding: 30px 40px;
  border-top: 1px solid #E8E8E8;
}

.inquiry-item__content-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 50px;
  width: 100%;
}

.inquiry-item__content-title-wrapper {
  display: flex;
  align-items: center;
  gap: 50px;
  flex: 1;
  min-width: 0;
}

.inquiry-item__content-label {
  font-family: 'Pretendard', sans-serif;
  font-weight: 600;
  font-size: 18px;
  line-height: 1.5;
  letter-spacing: -0.72px;
  color: #0f0f0f;
  margin: 0;
  white-space: nowrap;
  flex-shrink: 0;
}

.inquiry-item__content-title {
  font-family: 'Pretendard', sans-serif;
  font-weight: 500;
  font-size: 18px;
  line-height: 1.5;
  letter-spacing: -0.72px;
  color: #0f0f0f;
  margin: 0;
  flex: 1;
  min-width: 0;
}

.inquiry-item__content-meta {
  display: flex;
  align-items: center;
  gap: 30px;
  flex-shrink: 0;
}

.inquiry-item__content-author,
.inquiry-item__content-date {
  font-family: 'Pretendard', sans-serif;
  font-weight: 500;
  font-size: 16px;
  line-height: 1;
  letter-spacing: -0.64px;
  color: #8a8a8a;
  margin: 0;
  white-space: nowrap;
}

.inquiry-item__content-body {
  font-family: 'Pretendard', sans-serif;
  font-weight: 400;
  font-size: 15px;
  line-height: 1.5;
  letter-spacing: -0.6px;
  color: #0f0f0f;
  margin: 0;
}

.inquiry-item__answer {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
  background-color: #f9f9f9;
  border-radius: 12px;
}

.inquiry-item__answer-text {
  font-family: 'Pretendard', sans-serif;
  font-weight: 400;
  font-size: 15px;
  line-height: 1.5;
  letter-spacing: -0.6px;
  color: #0f0f0f;
  margin: 0;
  flex: 1;
}

.inquiry-item__no-answer {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
  background-color: #f9f9f9;
  border-radius: 12px;
}

.inquiry-item__no-answer-text {
  font-family: 'Pretendard', sans-serif;
  font-weight: 400;
  font-size: 15px;
  line-height: 1.5;
  letter-spacing: -0.6px;
  color: #8a8a8a;
  margin: 0;
}

/* Transition */
.inquiry-expand-enter-active,
.inquiry-expand-leave-active {
  transition: all 0.3s ease;
  max-height: 500px;
  overflow: hidden;
}

.inquiry-expand-enter-from,
.inquiry-expand-leave-to {
  max-height: 0;
  opacity: 0;
  padding-top: 0;
  padding-bottom: 0;
}

/* Loading & Empty States */
.inquiry-loading,
.inquiry-empty {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 60px 0;
}

.inquiry-loading p,
.inquiry-empty p {
  font-family: 'Pretendard', sans-serif;
  font-weight: 500;
  font-size: 16px;
  color: #8a8a8a;
  margin: 0;
}

/* Pagination */
.inquiry-content :deep(.pagination) {
  margin-top: 60px;
}

/* Mobile Responsive */
@media (max-width: 768px) {
  /* Inquiry Content */
  .inquiry-content {
    margin-top: 40px;
    gap: 20px;
  }

  /* Inquiry Header */
  .inquiry-header {
    padding: 10px 0;
  }

  .inquiry-header__title {
    font-size: 18px;
    font-weight: 600;
    line-height: 1.3;
    letter-spacing: -0.72px;
  }

  .inquiry-header__button {
    padding: 14px 24px !important;
    font-size: 14px !important;
    font-weight: 500 !important;
    line-height: 1 !important;
    letter-spacing: -0.56px !important;
  }

  /* Inquiry List */
  .inquiry-list {
    border-top: 2px solid #585858;
  }

  .inquiry-item__header {
    flex-direction: column;
    align-items: flex-start;
    gap: 20px;
    padding: 30px 0;
  }

  .inquiry-item__left {
    flex-direction: column;
    align-items: flex-start;
    gap: 10px;
    width: 100%;
  }

  .inquiry-item__category-wrapper {
    width: auto;
  }

  .inquiry-item__category {
    padding: 5px 14px;
    font-size: 13px;
    font-weight: 600;
    line-height: 1;
    letter-spacing: -0.52px;
  }

  .inquiry-item__title-wrapper {
    gap: 10px;
    width: 100%;
  }

  .inquiry-item__lock-icon {
    width: 20px;
    height: 20px;
  }

  .inquiry-item__title {
    font-size: 16px;
    font-weight: 500;
    line-height: 1.6;
    letter-spacing: -0.64px;
    width: 100%;
  }

  .inquiry-item__right {
    flex-direction: row;
    align-items: center;
    gap: 10px;
    width: 100%;
    justify-content: flex-start;
  }

  .inquiry-item__author {
    font-size: 14px;
    font-weight: 500;
    line-height: 1;
    letter-spacing: -0.56px;
  }

  .inquiry-item__date {
    font-size: 14px;
    font-weight: 500;
    line-height: 1;
    letter-spacing: -0.56px;
  }

  /* Password Input */
  .inquiry-item__password {
    flex-direction: column;
    align-items: flex-start;
    gap: 10px;
    padding: 30px 0;
  }

  .inquiry-item__password-label {
    font-size: 16px;
    font-weight: 500;
    line-height: 1;
    letter-spacing: -0.64px;
  }

  .inquiry-item__password-input {
    width: 100%;
    height: 52px;
    padding: 16px 20px;
    font-size: 16px;
    font-weight: 500;
    line-height: 1;
    letter-spacing: -0.64px;
  }

  /* Inquiry Content (expanded) */
  .inquiry-item__content {
    gap: 20px;
    padding: 30px 0;
  }

  .inquiry-item__content-header {
    flex-direction: column;
    align-items: flex-start;
  }

  .inquiry-item__content-title-wrapper {
    flex-direction: column;
    align-items: flex-start;
    gap: 10px;
    width: 100%;
  }

  .inquiry-item__content-label {
    font-size: 16px;
    font-weight: 600;
    line-height: 1.5;
    letter-spacing: -0.64px;
  }

  .inquiry-item__content-title {
    font-size: 16px;
    font-weight: 500;
    line-height: 1.5;
    letter-spacing: -0.64px;
    width: 100%;
  }

  .inquiry-item__content-body {
    font-size: 14px;
    font-weight: 400;
    line-height: 1.6;
    letter-spacing: -0.56px;
  }

  .inquiry-item__answer {
    padding: 20px;
    border-radius: 12px;
  }

  .inquiry-item__answer-text {
    font-size: 14px;
    font-weight: 400;
    line-height: 1.6;
    letter-spacing: -0.56px;
  }

  .inquiry-item__no-answer {
    padding: 20px;
    border-radius: 12px;
  }

  .inquiry-item__no-answer-text {
    font-size: 14px;
    font-weight: 400;
    line-height: 1.6;
    letter-spacing: -0.56px;
  }

  /* Pagination */
  .inquiry-content :deep(.pagination) {
    margin-top: 40px;
  }
}
</style>

