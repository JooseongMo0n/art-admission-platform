/**
 * Web Push 서비스
 * 브라우저 푸시 알림 전송
 */

const webpush = require('web-push');
const prisma = require('../utils/prisma');

// VAPID 키 설정
const VAPID_PUBLIC_KEY = process.env.VAPID_PUBLIC_KEY;
const VAPID_PRIVATE_KEY = process.env.VAPID_PRIVATE_KEY;
const VAPID_SUBJECT = process.env.VAPID_SUBJECT || 'mailto:admin@example.com';

// VAPID 설정 초기화
if (VAPID_PUBLIC_KEY && VAPID_PRIVATE_KEY) {
  webpush.setVapidDetails(VAPID_SUBJECT, VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY);
  console.log('[WebPush] VAPID 설정 완료');
} else {
  console.warn('[WebPush] VAPID 키가 설정되지 않았습니다. 푸시 알림이 비활성화됩니다.');
}

/**
 * VAPID 공개키 반환 (프론트엔드에서 사용)
 */
function getVapidPublicKey() {
  return VAPID_PUBLIC_KEY;
}

/**
 * 푸시 구독 저장
 * @param {string} userId - 사용자 ID
 * @param {object} subscription - 푸시 구독 정보 {endpoint, keys: {p256dh, auth}}
 * @param {string} userAgent - 브라우저 User-Agent
 */
async function saveSubscription(userId, subscription, userAgent = null) {
  const { endpoint, keys } = subscription;

  // 기존 구독이 있으면 업데이트, 없으면 생성
  const existing = await prisma.pushSubscription.findUnique({
    where: { endpoint }
  });

  if (existing) {
    // 다른 사용자의 구독이면 삭제 후 재생성
    if (existing.userId !== userId) {
      await prisma.pushSubscription.delete({ where: { endpoint } });
      return prisma.pushSubscription.create({
        data: {
          userId,
          endpoint,
          p256dh: keys.p256dh,
          auth: keys.auth,
          userAgent
        }
      });
    }
    // 같은 사용자면 업데이트
    return prisma.pushSubscription.update({
      where: { endpoint },
      data: {
        p256dh: keys.p256dh,
        auth: keys.auth,
        userAgent,
        updatedAt: new Date()
      }
    });
  }

  return prisma.pushSubscription.create({
    data: {
      userId,
      endpoint,
      p256dh: keys.p256dh,
      auth: keys.auth,
      userAgent
    }
  });
}

/**
 * 푸시 구독 삭제
 * @param {string} userId - 사용자 ID
 * @param {string} endpoint - 구독 endpoint
 */
async function removeSubscription(userId, endpoint) {
  return prisma.pushSubscription.deleteMany({
    where: {
      userId,
      endpoint
    }
  });
}

/**
 * 사용자의 모든 구독 삭제
 * @param {string} userId - 사용자 ID
 */
async function removeAllSubscriptions(userId) {
  return prisma.pushSubscription.deleteMany({
    where: { userId }
  });
}

/**
 * 단일 사용자에게 푸시 알림 전송
 * @param {string} userId - 사용자 ID
 * @param {object} payload - 알림 데이터 {title, body, icon, url, tag}
 */
async function sendPushToUser(userId, payload) {
  if (!VAPID_PUBLIC_KEY || !VAPID_PRIVATE_KEY) {
    console.warn('[WebPush] VAPID 키 없음 - 푸시 전송 건너뜀');
    return { success: 0, failed: 0 };
  }

  const subscriptions = await prisma.pushSubscription.findMany({
    where: { userId }
  });

  if (subscriptions.length === 0) {
    return { success: 0, failed: 0 };
  }

  const payloadString = JSON.stringify(payload);
  let success = 0;
  let failed = 0;

  for (const sub of subscriptions) {
    const pushSubscription = {
      endpoint: sub.endpoint,
      keys: {
        p256dh: sub.p256dh,
        auth: sub.auth
      }
    };

    try {
      await webpush.sendNotification(pushSubscription, payloadString);
      success++;
      console.log(`[WebPush] 전송 성공: ${userId}`);
    } catch (error) {
      failed++;
      console.error(`[WebPush] 전송 실패: ${error.message}`);

      // 구독이 만료되었거나 유효하지 않으면 삭제
      if (error.statusCode === 404 || error.statusCode === 410) {
        await prisma.pushSubscription.delete({
          where: { id: sub.id }
        });
        console.log(`[WebPush] 만료된 구독 삭제: ${sub.endpoint.slice(0, 50)}...`);
      }
    }
  }

  return { success, failed };
}

/**
 * 여러 사용자에게 푸시 알림 전송
 * @param {string[]} userIds - 사용자 ID 배열
 * @param {object} payload - 알림 데이터
 */
async function sendPushToUsers(userIds, payload) {
  const results = await Promise.all(
    userIds.map(userId => sendPushToUser(userId, payload))
  );

  return results.reduce(
    (acc, r) => ({
      success: acc.success + r.success,
      failed: acc.failed + r.failed
    }),
    { success: 0, failed: 0 }
  );
}

/**
 * 모든 사용자에게 푸시 알림 전송 (공지사항 등)
 * @param {object} payload - 알림 데이터
 */
async function sendPushToAll(payload) {
  if (!VAPID_PUBLIC_KEY || !VAPID_PRIVATE_KEY) {
    console.warn('[WebPush] VAPID 키 없음 - 푸시 전송 건너뜀');
    return { success: 0, failed: 0 };
  }

  const subscriptions = await prisma.pushSubscription.findMany();
  const payloadString = JSON.stringify(payload);
  let success = 0;
  let failed = 0;

  for (const sub of subscriptions) {
    const pushSubscription = {
      endpoint: sub.endpoint,
      keys: {
        p256dh: sub.p256dh,
        auth: sub.auth
      }
    };

    try {
      await webpush.sendNotification(pushSubscription, payloadString);
      success++;
    } catch (error) {
      failed++;
      if (error.statusCode === 404 || error.statusCode === 410) {
        await prisma.pushSubscription.delete({
          where: { id: sub.id }
        });
      }
    }
  }

  console.log(`[WebPush] 전체 전송 완료: 성공 ${success}, 실패 ${failed}`);
  return { success, failed };
}

module.exports = {
  getVapidPublicKey,
  saveSubscription,
  removeSubscription,
  removeAllSubscriptions,
  sendPushToUser,
  sendPushToUsers,
  sendPushToAll
};
