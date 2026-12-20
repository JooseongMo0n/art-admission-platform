<template>
  <ChatModal
    v-model="isOpen"
    :title="otherUser?.name || ''"
    :subtitle="sessionInfo"
    :avatar-url="otherUser?.profileImageUrl"
    :messages="formattedMessages"
    :is-loading="isLoading"
    :show-file-attach="true"
    :show-minimize="true"
    placeholder="메시지를 입력해주세요."
    @send="handleSend"
    @attach="handleAttach"
    @close="handleClose"
  />
</template>

<script setup>
import { ref, computed, watch, onMounted, onUnmounted } from 'vue'
import ChatModal from './ChatModal.vue'
import { useChat } from '@/composables/useSocket'
import api from '@/utils/api'

const props = defineProps({
  modelValue: {
    type: Boolean,
    default: false
  },
  bookingId: {
    type: [Number, String],
    default: null
  },
  conversationId: {
    type: [Number, String],
    default: null
  }
})

const emit = defineEmits(['update:modelValue', 'close'])

const {
  isTyping,
  joinRoom,
  leaveRoom,
  sendMessage,
  markAsRead,
  setTyping,
  setupListeners,
  cleanupListeners
} = useChat()

const isOpen = computed({
  get: () => props.modelValue,
  set: (val) => emit('update:modelValue', val)
})

const messages = ref([])
const isLoading = ref(false)
const otherUser = ref(null)
const currentUserId = ref(null)
const currentConversationId = ref(null)
const totalSessions = ref(0)
const completedSessions = ref(0)

// 세션 정보 표시
const sessionInfo = computed(() => {
  if (totalSessions.value > 0) {
    return `수업 ${completedSessions.value}회 / 총${totalSessions.value}회`
  }
  return ''
})

// 메시지 포맷팅
const formattedMessages = computed(() => {
  return messages.value.map(msg => ({
    id: msg.id,
    content: msg.content,
    isMine: msg.senderId === currentUserId.value,
    avatarUrl: msg.senderId === currentUserId.value ? null : otherUser.value?.profileImageUrl,
    senderName: msg.senderName,
    time: formatTime(msg.createdAt),
    type: msg.messageType || 'text',
    fileUrl: msg.fileUrl,
    fileName: msg.fileName,
    isRead: msg.isRead
  }))
})

// 시간 포맷
const formatTime = (dateStr) => {
  if (!dateStr) return ''
  const date = new Date(dateStr)
  return `${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`
}

// 대화방 초기화
const initConversation = async () => {
  isLoading.value = true

  try {
    // 현재 사용자 정보
    const meResponse = await api.get('/users/me')
    currentUserId.value = meResponse.data.data?.id

    let convId = props.conversationId

    // conversationId가 없으면 bookingId로 대화방 생성/조회
    if (!convId && props.bookingId) {
      const createResponse = await api.post('/chat/conversations', {
        type: 'student_instructor',
        bookingId: props.bookingId
      })
      convId = createResponse.data.data?.id
    }

    if (!convId) {
      console.error('대화방 ID를 찾을 수 없습니다.')
      return
    }

    currentConversationId.value = convId

    // 메시지 조회
    const response = await api.get(`/chat/conversations/${convId}`)
    const data = response.data.data

    messages.value = data.messages || []
    otherUser.value = data.otherUser

    // 세션 정보
    if (data.booking) {
      totalSessions.value = data.booking.totalSessions || 0
      completedSessions.value = data.booking.completedSessions || 0
    }

    // 소켓 연결
    joinRoom(convId)
    markAsRead(convId)

  } catch (error) {
    console.error('대화방 초기화 실패:', error)
  } finally {
    isLoading.value = false
  }
}

// 메시지 전송
const handleSend = (content) => {
  if (!currentConversationId.value) return
  sendMessage(currentConversationId.value, content)
}

// 파일 첨부
const handleAttach = () => {
  // TODO: 파일 업로드 구현
  console.log('파일 첨부 클릭')
}

// 모달 닫기
const handleClose = () => {
  if (currentConversationId.value) {
    leaveRoom(currentConversationId.value)
  }
  emit('close')
}

// 소켓 이벤트 리스너 설정
setupListeners({
  onMessage: (message) => {
    if (message.conversationId === currentConversationId.value) {
      messages.value.push(message)

      // 상대방 메시지면 읽음 처리
      if (message.senderId !== currentUserId.value) {
        markAsRead(currentConversationId.value)
      }
    }
  },
  onRead: (data) => {
    if (data.conversationId === currentConversationId.value) {
      // 읽음 상태 업데이트
      messages.value.forEach(msg => {
        if (msg.senderId === currentUserId.value) {
          msg.isRead = true
        }
      })
    }
  },
  onJoined: (data) => {
    console.log('대화방 입장:', data)
  },
  onError: (data) => {
    console.error('소켓 에러:', data)
  }
})

// 모달 열릴 때 초기화
watch(isOpen, (newVal) => {
  if (newVal) {
    initConversation()
  } else {
    if (currentConversationId.value) {
      leaveRoom(currentConversationId.value)
    }
  }
})

onUnmounted(() => {
  cleanupListeners()
  if (currentConversationId.value) {
    leaveRoom(currentConversationId.value)
  }
})
</script>
