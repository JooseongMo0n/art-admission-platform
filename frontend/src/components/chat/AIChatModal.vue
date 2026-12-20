<template>
  <Teleport to="body">
    <div v-if="modelValue" class="ai-chat-overlay" @click.self="handleClose">
      <div class="ai-chat-modal" :class="{ 'ai-chat-modal--minimized': isMinimized }">
        <!-- Header -->
        <div class="ai-chat-modal__header">
          <div class="ai-chat-modal__header-left">
            <div class="ai-chat-modal__avatar">
              <img src="@/assets/placeholder.svg" alt="AI" @error="handleAvatarError" />
            </div>
            <span class="ai-chat-modal__title">AI 멘토</span>
          </div>
          <div class="ai-chat-modal__header-center">
            <span class="ai-chat-modal__subtitle">질문횟수 {{ usedQuestions }}회 / 총{{ maxQuestions }}회</span>
          </div>
          <div class="ai-chat-modal__header-right">
            <button class="ai-chat-modal__btn" @click="toggleMinimize">
              {{ isMinimized ? '펼치기' : '접어두기' }}
            </button>
            <button class="ai-chat-modal__btn ai-chat-modal__btn--close" @click="handleClose">
              닫기
            </button>
          </div>
        </div>

        <!-- Content (hidden when minimized) -->
        <template v-if="!isMinimized">
          <!-- Messages Area -->
          <div class="ai-chat-modal__messages" ref="messagesContainer">
            <!-- Intro Message (shown when no messages) -->
            <div v-if="messages.length === 0" class="ai-chat-intro">
              <div class="ai-chat-intro__tip">
                <span class="ai-chat-intro__icon">💡</span>
                <span>AI멘토에게 이런 질문을 해보세요!</span>
              </div>

              <div class="ai-chat-intro__warning">
                <span class="ai-chat-intro__warning-icon">⚠️</span>
                <span>이 AI 분석은 현재 선택한 대학·전형의 리포트 데이터를 기반으로 합니다.</span>
              </div>

              <!-- Suggested Questions -->
              <div class="ai-chat-intro__suggestions">
                <button
                  v-for="(question, index) in suggestedQuestions"
                  :key="index"
                  class="ai-chat-intro__suggestion"
                  @click="handleSuggestedQuestion(question)"
                  :disabled="remainingQuestions === 0 || isLoading"
                >
                  "{{ question }}"
                </button>
              </div>

              <p class="ai-chat-intro__note">
                예시 질문을 클릭하면 AI에게 질문이 전송되며 잔여 질문 1회가 차감됩니다.
              </p>
            </div>

            <!-- Messages -->
            <template v-for="(message, index) in messages" :key="index">
              <!-- User Message -->
              <div v-if="message.type === 'user'" class="ai-chat-message ai-chat-message--user">
                <div class="ai-chat-message__content">
                  <p class="ai-chat-message__text">{{ message.content }}</p>
                  <span class="ai-chat-message__time">{{ message.time }}</span>
                </div>
              </div>

              <!-- AI Message -->
              <div v-else class="ai-chat-message ai-chat-message--ai">
                <div class="ai-chat-message__avatar">
                  <img src="@/assets/placeholder.svg" alt="AI" @error="handleAvatarError" />
                </div>
                <div class="ai-chat-message__content">
                  <p class="ai-chat-message__text">{{ message.content }}</p>
                  <span class="ai-chat-message__time">{{ message.time }}</span>
                </div>
              </div>
            </template>

            <!-- Loading indicator -->
            <div v-if="isLoading" class="ai-chat-loading">
              <div class="ai-chat-loading__spinner"></div>
              <span>AI 분석 로딩 중... 🚀</span>
            </div>

            <!-- Limit Reached Message -->
            <div v-if="remainingQuestions === 0 && messages.length > 0" class="ai-chat-limit">
              <p>질문 횟수를 모두 사용했습니다.</p>
            </div>
          </div>

          <!-- Input Area -->
          <div class="ai-chat-modal__input-area">
            <div class="ai-chat-modal__input-wrapper">
              <input
                v-model="inputMessage"
                type="text"
                class="ai-chat-modal__input"
                placeholder="AI멘토에게 질문해보세요."
                @keyup.enter="handleSend"
                :disabled="remainingQuestions === 0 || isLoading"
              />
              <button
                class="ai-chat-modal__send-btn"
                :disabled="!inputMessage.trim() || remainingQuestions === 0 || isLoading"
                @click="handleSend"
              >
                전송
              </button>
            </div>
            <div class="ai-chat-modal__remaining">
              <span>남은 질문: {{ remainingQuestions }}회</span>
            </div>
          </div>
        </template>
      </div>
    </div>
  </Teleport>
</template>

<script setup>
import { ref, computed, watch, nextTick, onMounted } from 'vue'
import api from '@/utils/api'

const props = defineProps({
  modelValue: {
    type: Boolean,
    default: false
  },
  reportId: {
    type: [Number, String],
    required: true
  },
  maxQuestions: {
    type: Number,
    default: 10
  }
})

const emit = defineEmits(['update:modelValue', 'close'])

// 상태
const inputMessage = ref('')
const isMinimized = ref(false)
const isLoading = ref(false)
const messagesContainer = ref(null)
const messages = ref([])
const usedQuestions = ref(0)

// 예시 질문들
const suggestedQuestions = [
  '영어 2등급에서 1등급으로 올리면 합격 확률이 얼마나 올라가나요?',
  '탐구 과목 반영비율은 몇 %야?',
  '현재 내 성적으로 이 학과에 합격할 수 있을까요?',
  '생기부에서 어떤 부분을 강조해야 할까요?'
]

// 남은 질문 횟수
const remainingQuestions = computed(() => {
  return props.maxQuestions - usedQuestions.value
})

// 아바타 이미지 에러 처리
const handleAvatarError = (e) => {
  e.target.src = '/src/assets/placeholder.svg'
}

// 채팅 히스토리 로드
const loadChatHistory = async () => {
  if (!props.reportId) return

  try {
    const response = await api.get(`/ai-reports/${props.reportId}/chat`)
    const data = response.data.data

    if (data.chatHistories && data.chatHistories.length > 0) {
      // 기존 대화 변환
      messages.value = []
      data.chatHistories.forEach(chat => {
        messages.value.push({
          type: 'user',
          content: chat.question,
          time: formatTime(chat.createdAt)
        })
        messages.value.push({
          type: 'ai',
          content: chat.answer,
          time: formatTime(chat.createdAt)
        })
      })
      usedQuestions.value = data.chatHistories.length
    }
  } catch (error) {
    console.error('채팅 히스토리 로드 실패:', error)
  }
}

// 메시지 전송
const handleSend = async () => {
  if (!inputMessage.value.trim() || remainingQuestions.value === 0 || isLoading.value) return

  const question = inputMessage.value.trim()
  inputMessage.value = ''

  // 사용자 메시지 추가
  messages.value.push({
    type: 'user',
    content: question,
    time: formatTime(new Date())
  })

  scrollToBottom()
  isLoading.value = true

  try {
    const response = await api.post(`/ai-reports/${props.reportId}/chat`, {
      question
    })
    const data = response.data.data

    // AI 응답 추가
    messages.value.push({
      type: 'ai',
      content: data.chat.answer,
      time: formatTime(data.chat.createdAt)
    })

    usedQuestions.value = props.maxQuestions - data.remainingQuestions
  } catch (error) {
    console.error('AI 질문 실패:', error)
    // 에러 메시지 표시
    messages.value.push({
      type: 'ai',
      content: error.response?.data?.message || '질문 처리 중 오류가 발생했습니다.',
      time: formatTime(new Date())
    })
  } finally {
    isLoading.value = false
    scrollToBottom()
  }
}

// 예시 질문 클릭
const handleSuggestedQuestion = (question) => {
  inputMessage.value = question
  handleSend()
}

// 모달 닫기
const handleClose = () => {
  emit('update:modelValue', false)
  emit('close')
}

// 최소화 토글
const toggleMinimize = () => {
  isMinimized.value = !isMinimized.value
}

// 스크롤을 맨 아래로
const scrollToBottom = () => {
  nextTick(() => {
    if (messagesContainer.value) {
      messagesContainer.value.scrollTop = messagesContainer.value.scrollHeight
    }
  })
}

// 시간 포맷
const formatTime = (dateStr) => {
  if (!dateStr) return ''
  const date = new Date(dateStr)
  return `${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`
}

// 모달 열릴 때 히스토리 로드
watch(() => props.modelValue, (newVal) => {
  if (newVal) {
    loadChatHistory()
  }
})
</script>

<style scoped>
.ai-chat-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
}

.ai-chat-modal {
  width: 100%;
  max-width: 500px;
  max-height: 80vh;
  background-color: #FFFFFF;
  border-radius: 16px;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  box-shadow: 0 4px 24px rgba(0, 0, 0, 0.15);
}

.ai-chat-modal--minimized {
  max-height: auto;
}

/* Header */
.ai-chat-modal__header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16px 20px;
  background-color: #F7F8FB;
  border-bottom: 1px solid #E8E8E8;
  flex-shrink: 0;
}

.ai-chat-modal__header-left {
  display: flex;
  align-items: center;
  gap: 12px;
}

.ai-chat-modal__avatar {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  overflow: hidden;
  background-color: #504FFB;
  display: flex;
  align-items: center;
  justify-content: center;
}

.ai-chat-modal__avatar img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.ai-chat-modal__title {
  font-family: 'Pretendard', sans-serif;
  font-size: 18px;
  font-weight: 600;
  color: #0F0F0F;
}

.ai-chat-modal__header-center {
  flex: 1;
  display: flex;
  justify-content: center;
}

.ai-chat-modal__subtitle {
  font-family: 'Pretendard', sans-serif;
  font-size: 14px;
  font-weight: 500;
  color: #1144FF;
  background-color: #E8EDFF;
  padding: 6px 12px;
  border-radius: 20px;
}

.ai-chat-modal__header-right {
  display: flex;
  align-items: center;
  gap: 8px;
}

.ai-chat-modal__btn {
  font-family: 'Pretendard', sans-serif;
  font-size: 14px;
  font-weight: 500;
  color: #585858;
  background: none;
  border: 1px solid #E8E8E8;
  border-radius: 8px;
  padding: 8px 16px;
  cursor: pointer;
  transition: all 0.2s;
}

.ai-chat-modal__btn:hover {
  background-color: #F7F8FB;
}

.ai-chat-modal__btn--close {
  color: #0F0F0F;
}

/* Messages Area */
.ai-chat-modal__messages {
  flex: 1;
  overflow-y: auto;
  padding: 20px;
  display: flex;
  flex-direction: column;
  gap: 16px;
  min-height: 300px;
  max-height: 400px;
}

/* Intro Section */
.ai-chat-intro {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.ai-chat-intro__tip {
  display: flex;
  align-items: center;
  gap: 8px;
  font-family: 'Pretendard', sans-serif;
  font-size: 16px;
  font-weight: 600;
  color: #0F0F0F;
}

.ai-chat-intro__icon {
  font-size: 20px;
}

.ai-chat-intro__warning {
  display: flex;
  align-items: flex-start;
  gap: 8px;
  padding: 12px 16px;
  background-color: #FFF9E6;
  border-radius: 8px;
  font-family: 'Pretendard', sans-serif;
  font-size: 14px;
  color: #856404;
}

.ai-chat-intro__warning-icon {
  font-size: 16px;
  flex-shrink: 0;
}

.ai-chat-intro__suggestions {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.ai-chat-intro__suggestion {
  padding: 14px 16px;
  background-color: #F7F8FB;
  border: 1px solid #E8E8E8;
  border-radius: 12px;
  font-family: 'Pretendard', sans-serif;
  font-size: 15px;
  color: #0F0F0F;
  text-align: left;
  cursor: pointer;
  transition: all 0.2s;
}

.ai-chat-intro__suggestion:hover:not(:disabled) {
  background-color: #E8EDFF;
  border-color: #1144FF;
}

.ai-chat-intro__suggestion:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.ai-chat-intro__note {
  font-family: 'Pretendard', sans-serif;
  font-size: 13px;
  color: #8A8A8A;
  text-align: center;
  margin: 0;
}

/* Message Styles */
.ai-chat-message {
  display: flex;
  align-items: flex-start;
  gap: 8px;
  max-width: 85%;
}

.ai-chat-message--user {
  align-self: flex-end;
  flex-direction: row-reverse;
}

.ai-chat-message--ai {
  align-self: flex-start;
}

.ai-chat-message__avatar {
  width: 36px;
  height: 36px;
  border-radius: 50%;
  overflow: hidden;
  flex-shrink: 0;
  background-color: #504FFB;
}

.ai-chat-message__avatar img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.ai-chat-message__content {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.ai-chat-message--user .ai-chat-message__content {
  align-items: flex-end;
}

.ai-chat-message__text {
  padding: 12px 16px;
  border-radius: 16px;
  font-family: 'Pretendard', sans-serif;
  font-size: 15px;
  font-weight: 400;
  line-height: 1.5;
  margin: 0;
  word-break: break-word;
  white-space: pre-wrap;
}

.ai-chat-message--user .ai-chat-message__text {
  background-color: #FFE812;
  color: #0F0F0F;
  border-radius: 16px 16px 4px 16px;
}

.ai-chat-message--ai .ai-chat-message__text {
  background-color: #F7F8FB;
  color: #0F0F0F;
  border-radius: 16px 16px 16px 4px;
}

.ai-chat-message__time {
  font-family: 'Pretendard', sans-serif;
  font-size: 12px;
  color: #8A8A8A;
}

/* Loading */
.ai-chat-loading {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 12px;
  padding: 20px;
  font-family: 'Pretendard', sans-serif;
  font-size: 14px;
  color: #504FFB;
}

.ai-chat-loading__spinner {
  width: 20px;
  height: 20px;
  border: 2px solid #E8E8E8;
  border-top-color: #504FFB;
  border-radius: 50%;
  animation: spin 1s linear infinite;
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}

/* Limit Reached */
.ai-chat-limit {
  text-align: center;
  padding: 16px;
  background-color: #FFF9E6;
  border-radius: 8px;
}

.ai-chat-limit p {
  font-family: 'Pretendard', sans-serif;
  font-size: 14px;
  color: #856404;
  margin: 0;
}

/* Input Area */
.ai-chat-modal__input-area {
  padding: 16px 20px;
  border-top: 1px solid #E8E8E8;
  background-color: #FFFFFF;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.ai-chat-modal__input-wrapper {
  display: flex;
  align-items: center;
  gap: 12px;
}

.ai-chat-modal__input {
  flex: 1;
  height: 48px;
  padding: 0 16px;
  border: 1px solid #E8E8E8;
  border-radius: 8px;
  font-family: 'Pretendard', sans-serif;
  font-size: 15px;
  color: #0F0F0F;
  outline: none;
  transition: border-color 0.2s;
}

.ai-chat-modal__input:focus {
  border-color: #504FFB;
}

.ai-chat-modal__input::placeholder {
  color: #C2C2C2;
}

.ai-chat-modal__input:disabled {
  background-color: #F7F8FB;
  cursor: not-allowed;
}

.ai-chat-modal__send-btn {
  height: 48px;
  padding: 0 24px;
  background-color: #504FFB;
  color: #FFFFFF;
  border: none;
  border-radius: 8px;
  font-family: 'Pretendard', sans-serif;
  font-size: 16px;
  font-weight: 600;
  cursor: pointer;
  transition: background-color 0.2s;
}

.ai-chat-modal__send-btn:hover:not(:disabled) {
  background-color: #3D3BC9;
}

.ai-chat-modal__send-btn:disabled {
  background-color: #C2C2C2;
  cursor: not-allowed;
}

.ai-chat-modal__remaining {
  text-align: right;
}

.ai-chat-modal__remaining span {
  font-family: 'Pretendard', sans-serif;
  font-size: 13px;
  color: #8A8A8A;
}
</style>
