/**
 * 웹 푸시 알림 Composable
 * 브라우저 푸시 알림 구독/해제 관리
 */

import { ref, computed } from 'vue'
import api from '@/utils/api'

// 상태 (싱글톤)
const isSupported = ref(false)
const permission = ref('default')
const isSubscribed = ref(false)
const isLoading = ref(false)
const swRegistration = ref(null)

// 초기화 여부
let initialized = false

/**
 * 웹 푸시 알림 훅
 */
export function usePushNotification() {
  // 브라우저 지원 여부
  const checkSupport = () => {
    isSupported.value = 'serviceWorker' in navigator && 'PushManager' in window
    return isSupported.value
  }

  // Service Worker 등록
  const registerServiceWorker = async () => {
    if (!checkSupport()) {
      console.warn('[Push] 브라우저가 푸시 알림을 지원하지 않습니다.')
      return null
    }

    try {
      const registration = await navigator.serviceWorker.register('/sw.js')
      swRegistration.value = registration
      console.log('[Push] Service Worker 등록 완료')

      // 기존 구독 확인
      const subscription = await registration.pushManager.getSubscription()
      isSubscribed.value = !!subscription

      return registration
    } catch (error) {
      console.error('[Push] Service Worker 등록 실패:', error)
      return null
    }
  }

  // 현재 권한 상태 확인
  const checkPermission = () => {
    if ('Notification' in window) {
      permission.value = Notification.permission
    }
    return permission.value
  }

  // 푸시 알림 구독
  const subscribe = async () => {
    if (!isSupported.value) {
      throw new Error('브라우저가 푸시 알림을 지원하지 않습니다.')
    }

    isLoading.value = true

    try {
      // 알림 권한 요청
      const permissionResult = await Notification.requestPermission()
      permission.value = permissionResult

      if (permissionResult !== 'granted') {
        throw new Error('알림 권한이 거부되었습니다.')
      }

      // Service Worker 등록 확인
      if (!swRegistration.value) {
        await registerServiceWorker()
      }

      // VAPID 공개키 가져오기
      const { data } = await api.get('/push/vapid-public-key')
      if (!data.success || !data.data.publicKey) {
        throw new Error('푸시 서비스가 설정되지 않았습니다.')
      }

      const vapidPublicKey = data.data.publicKey

      // 구독 생성
      const subscription = await swRegistration.value.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: urlBase64ToUint8Array(vapidPublicKey)
      })

      // 서버에 구독 정보 전송
      await api.post('/push/subscribe', {
        subscription: subscription.toJSON()
      })

      isSubscribed.value = true
      console.log('[Push] 구독 완료')

      return subscription
    } catch (error) {
      console.error('[Push] 구독 실패:', error)
      throw error
    } finally {
      isLoading.value = false
    }
  }

  // 푸시 알림 구독 해제
  const unsubscribe = async () => {
    if (!swRegistration.value) {
      return
    }

    isLoading.value = true

    try {
      const subscription = await swRegistration.value.pushManager.getSubscription()

      if (subscription) {
        // 서버에서 구독 해제
        await api.post('/push/unsubscribe', {
          endpoint: subscription.endpoint
        })

        // 브라우저에서 구독 해제
        await subscription.unsubscribe()
      }

      isSubscribed.value = false
      console.log('[Push] 구독 해제 완료')
    } catch (error) {
      console.error('[Push] 구독 해제 실패:', error)
      throw error
    } finally {
      isLoading.value = false
    }
  }

  // 테스트 푸시 전송
  const sendTestPush = async () => {
    try {
      const { data } = await api.post('/push/test')
      return data
    } catch (error) {
      console.error('[Push] 테스트 전송 실패:', error)
      throw error
    }
  }

  // 초기화 (앱 시작 시 한 번만)
  const init = async () => {
    if (initialized) return

    checkSupport()
    checkPermission()

    if (isSupported.value) {
      await registerServiceWorker()
    }

    initialized = true
  }

  // computed
  const canSubscribe = computed(() => {
    return isSupported.value && permission.value !== 'denied' && !isSubscribed.value
  })

  const statusText = computed(() => {
    if (!isSupported.value) return '미지원'
    if (permission.value === 'denied') return '차단됨'
    if (isSubscribed.value) return '활성화'
    return '비활성화'
  })

  return {
    // 상태
    isSupported,
    permission,
    isSubscribed,
    isLoading,
    canSubscribe,
    statusText,

    // 메서드
    init,
    subscribe,
    unsubscribe,
    sendTestPush,
    checkPermission
  }
}

/**
 * Base64 URL을 Uint8Array로 변환
 */
function urlBase64ToUint8Array(base64String) {
  const padding = '='.repeat((4 - base64String.length % 4) % 4)
  const base64 = (base64String + padding)
    .replace(/-/g, '+')
    .replace(/_/g, '/')

  const rawData = window.atob(base64)
  const outputArray = new Uint8Array(rawData.length)

  for (let i = 0; i < rawData.length; ++i) {
    outputArray[i] = rawData.charCodeAt(i)
  }

  return outputArray
}

export default usePushNotification
