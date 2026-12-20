/**
 * Service Worker for Web Push Notifications
 * Art Admission 푸시 알림 서비스 워커
 */

// 캐시 버전
const CACHE_VERSION = 'v1';

// 푸시 알림 수신
self.addEventListener('push', (event) => {
  console.log('[SW] Push 수신:', event);

  let data = {
    title: 'Art Admission',
    body: '새로운 알림이 있습니다.',
    icon: '/placeholder.svg',
    badge: '/placeholder.svg',
    url: '/'
  };

  try {
    if (event.data) {
      data = { ...data, ...event.data.json() };
    }
  } catch (e) {
    console.error('[SW] Push 데이터 파싱 오류:', e);
  }

  const options = {
    body: data.body,
    icon: data.icon || '/placeholder.svg',
    badge: data.badge || '/placeholder.svg',
    vibrate: [100, 50, 100],
    data: {
      url: data.url || '/',
      dateOfArrival: Date.now()
    },
    tag: data.tag || 'art-admission-notification',
    renotify: true,
    requireInteraction: false,
    actions: data.actions || []
  };

  event.waitUntil(
    self.registration.showNotification(data.title, options)
  );
});

// 알림 클릭 처리
self.addEventListener('notificationclick', (event) => {
  console.log('[SW] 알림 클릭:', event);

  event.notification.close();

  const urlToOpen = event.notification.data?.url || '/';

  event.waitUntil(
    clients.matchAll({ type: 'window', includeUncontrolled: true })
      .then((clientList) => {
        // 이미 열린 창이 있으면 포커스
        for (const client of clientList) {
          if (client.url.includes(self.location.origin) && 'focus' in client) {
            client.navigate(urlToOpen);
            return client.focus();
          }
        }
        // 없으면 새 창 열기
        if (clients.openWindow) {
          return clients.openWindow(urlToOpen);
        }
      })
  );
});

// 알림 닫기 처리
self.addEventListener('notificationclose', (event) => {
  console.log('[SW] 알림 닫힘:', event);
});

// Service Worker 설치
self.addEventListener('install', (event) => {
  console.log('[SW] 설치됨');
  self.skipWaiting();
});

// Service Worker 활성화
self.addEventListener('activate', (event) => {
  console.log('[SW] 활성화됨');
  event.waitUntil(clients.claim());
});
