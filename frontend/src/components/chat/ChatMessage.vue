<template>
  <div
    class="chat-message"
    :class="{
      'chat-message--mine': isMine,
      'chat-message--system': isSystem
    }"
  >
    <!-- Avatar -->
    <img
      v-if="showAvatar && !isMine && !isSystem"
      :src="message.avatarUrl || '/src/assets/placeholder.svg'"
      :alt="message.senderName || ''"
      class="chat-message__avatar"
    />

    <!-- Content -->
    <div class="chat-message__content">
      <!-- Sender name (optional) -->
      <span v-if="showSenderName && !isMine && !isSystem" class="chat-message__sender">
        {{ message.senderName }}
      </span>

      <!-- Message bubble -->
      <div class="chat-message__bubble">
        <!-- Text message -->
        <p v-if="message.type === 'text' || !message.type" class="chat-message__text">
          {{ message.content }}
        </p>

        <!-- Image message -->
        <img
          v-else-if="message.type === 'image'"
          :src="message.fileUrl || message.content"
          :alt="message.fileName || '이미지'"
          class="chat-message__image"
          @click="$emit('imageClick', message)"
        />

        <!-- File message -->
        <a
          v-else-if="message.type === 'file'"
          :href="message.fileUrl"
          target="_blank"
          class="chat-message__file"
        >
          <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
            <path d="M11.6667 1.66667H5.00001C4.55798 1.66667 4.13406 1.84227 3.82149 2.15483C3.50893 2.46739 3.33334 2.89131 3.33334 3.33334V16.6667C3.33334 17.1087 3.50893 17.5326 3.82149 17.8452C4.13406 18.1577 4.55798 18.3333 5.00001 18.3333H15C15.442 18.3333 15.866 18.1577 16.1785 17.8452C16.4911 17.5326 16.6667 17.1087 16.6667 16.6667V6.66667L11.6667 1.66667Z" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
            <path d="M11.6667 1.66667V6.66667H16.6667" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
          </svg>
          <span>{{ message.fileName || '파일' }}</span>
        </a>
      </div>

      <!-- Time -->
      <span v-if="message.time" class="chat-message__time">
        {{ message.time }}
        <span v-if="isMine && message.isRead" class="chat-message__read">읽음</span>
      </span>
    </div>
  </div>
</template>

<script setup>
defineProps({
  message: {
    type: Object,
    required: true
  },
  isMine: {
    type: Boolean,
    default: false
  },
  isSystem: {
    type: Boolean,
    default: false
  },
  showAvatar: {
    type: Boolean,
    default: true
  },
  showSenderName: {
    type: Boolean,
    default: false
  }
})

defineEmits(['imageClick'])
</script>

<style scoped>
.chat-message {
  display: flex;
  align-items: flex-start;
  gap: 8px;
  max-width: 80%;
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

.chat-message--mine .chat-message__content {
  align-items: flex-end;
}

.chat-message__sender {
  font-family: 'Pretendard', sans-serif;
  font-size: 13px;
  font-weight: 500;
  color: #585858;
  margin-bottom: 2px;
}

.chat-message__bubble {
  display: inline-block;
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
  white-space: pre-wrap;
}

.chat-message--mine .chat-message__text {
  background-color: #FFE812;
  border-radius: 16px 16px 4px 16px;
}

.chat-message--system .chat-message__text {
  background-color: transparent;
  color: #8A8A8A;
  font-size: 13px;
  text-align: center;
  padding: 8px 16px;
}

.chat-message__image {
  max-width: 200px;
  max-height: 200px;
  border-radius: 12px;
  cursor: pointer;
  object-fit: cover;
}

.chat-message__file {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 12px 16px;
  background-color: #F7F8FB;
  border-radius: 12px;
  text-decoration: none;
  color: #1144FF;
  font-family: 'Pretendard', sans-serif;
  font-size: 14px;
  font-weight: 500;
  transition: background-color 0.2s;
}

.chat-message__file:hover {
  background-color: #E8E8E8;
}

.chat-message--mine .chat-message__file {
  background-color: #FFE812;
  color: #0F0F0F;
}

.chat-message__time {
  font-family: 'Pretendard', sans-serif;
  font-size: 12px;
  color: #8A8A8A;
  display: flex;
  align-items: center;
  gap: 4px;
}

.chat-message__read {
  color: #1144FF;
}
</style>
