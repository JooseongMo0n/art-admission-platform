/**
 * WebSocket 관리 Composable
 */
import { ref, onUnmounted } from 'vue'
import { io } from 'socket.io-client'

// 싱글톤 소켓 인스턴스
let socket = null
let connectionAttempted = false // 연결 시도 여부 추적
const isConnected = ref(false)
const connectionError = ref(null)

/**
 * Socket.io 연결 및 관리
 */
export function useSocket() {
  // 소켓 연결
  const connect = () => {
    if (socket?.connected) return socket

    const token = localStorage.getItem('accessToken')
    if (!token) {
      connectionError.value = '인증 토큰이 없습니다.'
      return null
    }

    // 이미 연결 시도 중이거나 소켓이 존재하면 기존 소켓 반환
    if (socket && connectionAttempted) {
      return socket
    }

    const socketUrl = import.meta.env.VITE_SOCKET_URL || import.meta.env.VITE_API_BASE_URL?.replace('/api/v1', '') || 'http://localhost:3000'
    connectionAttempted = true

    socket = io(socketUrl, {
      auth: { token },
      transports: ['websocket', 'polling'],
      reconnection: true,
      reconnectionAttempts: 3, // 재연결 시도 횟수 줄임
      reconnectionDelay: 2000,
      timeout: 10000 // 10초 타임아웃
    })

    socket.on('connect', () => {
      isConnected.value = true
      connectionError.value = null
      console.log('Socket connected:', socket.id)
    })

    socket.on('disconnect', (reason) => {
      isConnected.value = false
      if (reason !== 'io client disconnect') {
        console.log('Socket disconnected:', reason)
      }
    })

    socket.on('connect_error', (error) => {
      connectionError.value = error.message
      // 첫 번째 에러만 로그에 표시
      if (connectionAttempted && !isConnected.value) {
        console.warn('[Socket] 실시간 알림 연결 실패 - 백엔드 서버 확인 필요')
        // 연결 실패 시 더 이상 시도하지 않음
        socket.disconnect()
      }
    })

    return socket
  }

  // 소켓 연결 해제
  const disconnect = () => {
    if (socket) {
      socket.disconnect()
      socket = null
      isConnected.value = false
      connectionAttempted = false // 리셋하여 다음 로그인 시 재연결 가능
    }
  }

  // 소켓 인스턴스 반환
  const getSocket = () => {
    if (!socket) {
      return connect()
    }
    return socket
  }

  // 이벤트 발송
  const emit = (event, data) => {
    const s = getSocket()
    if (s) {
      s.emit(event, data)
    }
  }

  // 이벤트 리스너 등록
  const on = (event, callback) => {
    const s = getSocket()
    if (s) {
      s.on(event, callback)
    }
  }

  // 이벤트 리스너 해제
  const off = (event, callback) => {
    if (socket) {
      if (callback) {
        socket.off(event, callback)
      } else {
        socket.off(event)
      }
    }
  }

  return {
    socket,
    isConnected,
    connectionError,
    connect,
    disconnect,
    getSocket,
    emit,
    on,
    off
  }
}

/**
 * 채팅 기능 Composable
 */
export function useChat() {
  const { emit, on, off, connect, isConnected } = useSocket()

  const messages = ref([])
  const isTyping = ref(false)
  const typingUser = ref(null)

  // 대화방 입장
  const joinRoom = (conversationId) => {
    connect()
    emit('join_room', { conversationId })
  }

  // 대화방 퇴장
  const leaveRoom = (conversationId) => {
    emit('leave_room', { conversationId })
  }

  // 메시지 전송
  const sendMessage = (conversationId, content, messageType = 'text') => {
    emit('send_message', { conversationId, content, messageType })
  }

  // 읽음 처리
  const markAsRead = (conversationId) => {
    emit('mark_as_read', { conversationId })
  }

  // 타이핑 표시
  const setTyping = (conversationId, typing) => {
    emit('typing', { conversationId, isTyping: typing })
  }

  // 이벤트 리스너 설정
  const setupListeners = (callbacks = {}) => {
    // 메시지 수신
    on('message_received', (data) => {
      if (callbacks.onMessage) {
        callbacks.onMessage(data.message)
      }
    })

    // 새 메시지 알림
    on('new_message_notification', (data) => {
      if (callbacks.onNotification) {
        callbacks.onNotification(data)
      }
    })

    // 읽음 처리 알림
    on('messages_read', (data) => {
      if (callbacks.onRead) {
        callbacks.onRead(data)
      }
    })

    // 타이핑 표시
    on('user_typing', (data) => {
      typingUser.value = data.isTyping ? data.userId : null
      isTyping.value = data.isTyping
      if (callbacks.onTyping) {
        callbacks.onTyping(data)
      }
    })

    // 대화방 입장 성공
    on('joined_room', (data) => {
      if (callbacks.onJoined) {
        callbacks.onJoined(data)
      }
    })

    // 에러 처리
    on('error', (data) => {
      console.error('Chat error:', data.message)
      if (callbacks.onError) {
        callbacks.onError(data)
      }
    })
  }

  // 리스너 정리
  const cleanupListeners = () => {
    off('message_received')
    off('new_message_notification')
    off('messages_read')
    off('user_typing')
    off('joined_room')
    off('error')
  }

  // 컴포넌트 언마운트시 정리
  onUnmounted(() => {
    cleanupListeners()
  })

  return {
    messages,
    isTyping,
    typingUser,
    isConnected,
    connect,
    joinRoom,
    leaveRoom,
    sendMessage,
    markAsRead,
    setTyping,
    setupListeners,
    cleanupListeners
  }
}

export default useSocket
