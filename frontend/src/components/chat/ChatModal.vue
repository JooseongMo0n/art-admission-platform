<template>
  <Teleport to="body">
    <div v-if="modelValue" class="chat-modal-overlay" @click.self="handleClose">
      <div class="chat-modal" :class="{ 'chat-modal--minimized': isMinimized }">
        <!-- Header -->
        <div class="chat-modal__header">
          <div class="chat-modal__header-left">
            <img
              :src="avatarUrl || '/src/assets/placeholder.svg'"
              :alt="title"
              class="chat-modal__avatar"
            />
            <span class="chat-modal__title">{{ title }}</span>
          </div>
          <div class="chat-modal__header-center" v-if="subtitle">
            <span class="chat-modal__subtitle">{{ subtitle }}</span>
          </div>
          <div class="chat-modal__header-right">
            <button v-if="showMinimize" class="chat-modal__btn" @click="toggleMinimize">
              {{ isMinimized ? '펼치기' : '접어두기' }}
            </button>
            <button class="chat-modal__btn chat-modal__btn--close" @click="handleClose">
              닫기
            </button>
          </div>
        </div>

        <!-- Content (hidden when minimized) -->
        <template v-if="!isMinimized">
          <!-- Messages Area -->
          <div class="chat-modal__messages" ref="messagesContainer">
            <!-- Header content slot -->
            <slot name="header-content"></slot>

            <!-- Messages -->
            <div
              v-for="(message, index) in messages"
              :key="message.id || index"
              class="chat-message"
              :class="{
                'chat-message--mine': message.isMine,
                'chat-message--system': message.isSystem
              }"
            >
              <!-- Avatar for other's message -->
              <img
                v-if="!message.isMine && !message.isSystem && showAvatars"
                :src="message.avatarUrl || avatarUrl || '/src/assets/placeholder.svg'"
                :alt="message.senderName || title"
                class="chat-message__avatar"
              />

              <div class="chat-message__content">
                <p class="chat-message__text" v-html="message.content"></p>
                <span v-if="message.time" class="chat-message__time">{{ message.time }}</span>
              </div>
            </div>

            <!-- Loading indicator -->
            <div v-if="isLoading" class="chat-modal__loading">
              <slot name="loading">
                <span>로딩 중...</span>
              </slot>
            </div>
          </div>

          <!-- Input Area -->
          <div class="chat-modal__input-area">
            <div class="chat-modal__input-wrapper">
              <input
                v-model="inputMessage"
                type="text"
                class="chat-modal__input"
                :placeholder="placeholder"
                @keyup.enter="handleSend"
                :disabled="inputDisabled"
              />
              <button
                class="chat-modal__send-btn"
                :disabled="!inputMessage.trim() || inputDisabled"
                @click="handleSend"
              >
                전송
              </button>
            </div>
            <button v-if="showFileAttach" class="chat-modal__attach-btn" @click="handleAttach">
              <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                <path d="M17.5 9.58333L10.2083 16.875C9.16 17.9233 7.73917 18.5 6.25 18.5C4.76083 18.5 3.34 17.9233 2.29167 16.875C1.24333 15.8267 0.666667 14.4058 0.666667 12.9167C0.666667 11.4275 1.24333 10.0067 2.29167 8.95833L9.58333 1.66667C10.2917 0.958333 11.25 0.5 12.2917 0.5C13.3333 0.5 14.2917 0.958333 15 1.66667C15.7083 2.375 16.1667 3.33333 16.1667 4.375C16.1667 5.41667 15.7083 6.375 15 7.08333L7.70833 14.375C7.35417 14.7292 6.875 14.9583 6.35417 14.9583C5.83333 14.9583 5.35417 14.7292 5 14.375C4.64583 14.0208 4.41667 13.5417 4.41667 13.0208C4.41667 12.5 4.64583 12.0208 5 11.6667L11.6667 5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
              </svg>
              파일첨부
            </button>
          </div>
        </template>
      </div>
    </div>
  </Teleport>
</template>

<script setup>
import { ref, watch, nextTick } from 'vue'

const props = defineProps({
  modelValue: {
    type: Boolean,
    default: false
  },
  title: {
    type: String,
    default: ''
  },
  subtitle: {
    type: String,
    default: ''
  },
  avatarUrl: {
    type: String,
    default: ''
  },
  messages: {
    type: Array,
    default: () => []
  },
  isLoading: {
    type: Boolean,
    default: false
  },
  showFileAttach: {
    type: Boolean,
    default: true
  },
  showMinimize: {
    type: Boolean,
    default: true
  },
  showAvatars: {
    type: Boolean,
    default: true
  },
  placeholder: {
    type: String,
    default: '메시지를 입력해주세요.'
  },
  inputDisabled: {
    type: Boolean,
    default: false
  }
})

const emit = defineEmits(['update:modelValue', 'send', 'attach', 'close'])

const inputMessage = ref('')
const isMinimized = ref(false)
const messagesContainer = ref(null)

// 메시지 전송
const handleSend = () => {
  if (!inputMessage.value.trim() || props.inputDisabled) return
  emit('send', inputMessage.value.trim())
  inputMessage.value = ''
}

// 파일 첨부
const handleAttach = () => {
  emit('attach')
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

// 메시지 변경 시 스크롤
watch(() => props.messages, () => {
  scrollToBottom()
}, { deep: true })

// 모달 열릴 때 스크롤
watch(() => props.modelValue, (newVal) => {
  if (newVal) {
    scrollToBottom()
  }
})

// 외부에서 사용할 수 있도록 노출
defineExpose({
  scrollToBottom
})
</script>

<style scoped>
.chat-modal-overlay {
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

.chat-modal {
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

.chat-modal--minimized {
  max-height: auto;
}

/* Header */
.chat-modal__header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16px 20px;
  background-color: #F7F8FB;
  border-bottom: 1px solid #E8E8E8;
  flex-shrink: 0;
}

.chat-modal__header-left {
  display: flex;
  align-items: center;
  gap: 12px;
}

.chat-modal__avatar {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  object-fit: cover;
}

.chat-modal__title {
  font-family: 'Pretendard', sans-serif;
  font-size: 18px;
  font-weight: 600;
  color: #0F0F0F;
}

.chat-modal__header-center {
  flex: 1;
  display: flex;
  justify-content: center;
}

.chat-modal__subtitle {
  font-family: 'Pretendard', sans-serif;
  font-size: 14px;
  font-weight: 500;
  color: #1144FF;
  background-color: #E8EDFF;
  padding: 6px 12px;
  border-radius: 20px;
}

.chat-modal__header-right {
  display: flex;
  align-items: center;
  gap: 8px;
}

.chat-modal__btn {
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

.chat-modal__btn:hover {
  background-color: #F7F8FB;
}

.chat-modal__btn--close {
  color: #0F0F0F;
}

/* Messages Area */
.chat-modal__messages {
  flex: 1;
  overflow-y: auto;
  padding: 20px;
  display: flex;
  flex-direction: column;
  gap: 16px;
  min-height: 300px;
  max-height: 400px;
}

/* Message */
.chat-message {
  display: flex;
  align-items: flex-start;
  gap: 8px;
  max-width: 85%;
}

.chat-message--mine {
  align-self: flex-end;
  flex-direction: row-reverse;
}

.chat-message--system {
  align-self: center;
  max-width: 100%;
}

.chat-message__avatar {
  width: 36px;
  height: 36px;
  border-radius: 50%;
  object-fit: cover;
  flex-shrink: 0;
}

.chat-message__content {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.chat-message__text {
  padding: 12px 16px;
  background-color: #F7F8FB;
  border-radius: 16px 16px 16px 4px;
  font-family: 'Pretendard', sans-serif;
  font-size: 15px;
  font-weight: 400;
  line-height: 1.5;
  color: #0F0F0F;
  margin: 0;
  word-break: break-word;
}

.chat-message--mine .chat-message__text {
  background-color: #FFE812;
  color: #0F0F0F;
  border-radius: 16px 16px 4px 16px;
}

.chat-message--system .chat-message__text {
  background-color: transparent;
  color: #8A8A8A;
  font-size: 13px;
  text-align: center;
}

.chat-message__time {
  font-family: 'Pretendard', sans-serif;
  font-size: 12px;
  color: #8A8A8A;
}

.chat-message--mine .chat-message__time {
  text-align: right;
}

/* Loading */
.chat-modal__loading {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
  color: #8A8A8A;
  font-family: 'Pretendard', sans-serif;
  font-size: 14px;
}

/* Input Area */
.chat-modal__input-area {
  padding: 16px 20px;
  border-top: 1px solid #E8E8E8;
  background-color: #FFFFFF;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.chat-modal__input-wrapper {
  display: flex;
  align-items: center;
  gap: 12px;
}

.chat-modal__input {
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

.chat-modal__input:focus {
  border-color: #1144FF;
}

.chat-modal__input::placeholder {
  color: #C2C2C2;
}

.chat-modal__input:disabled {
  background-color: #F7F8FB;
  cursor: not-allowed;
}

.chat-modal__send-btn {
  height: 48px;
  padding: 0 24px;
  background-color: #1144FF;
  color: #FFFFFF;
  border: none;
  border-radius: 8px;
  font-family: 'Pretendard', sans-serif;
  font-size: 16px;
  font-weight: 600;
  cursor: pointer;
  transition: background-color 0.2s;
}

.chat-modal__send-btn:hover:not(:disabled) {
  background-color: #0D35CC;
}

.chat-modal__send-btn:disabled {
  background-color: #C2C2C2;
  cursor: not-allowed;
}

.chat-modal__attach-btn {
  display: flex;
  align-items: center;
  gap: 6px;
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
  align-self: flex-start;
}

.chat-modal__attach-btn:hover {
  background-color: #F7F8FB;
}
</style>
