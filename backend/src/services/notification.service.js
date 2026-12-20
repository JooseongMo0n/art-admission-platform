/**
 * 알림 서비스
 * 알림 생성 및 웹 푸시 전송 통합
 */

const prisma = require('../utils/prisma');
const webPushService = require('./webPush.service');

/**
 * 알림 생성 및 푸시 전송
 * @param {object} params - 알림 파라미터
 * @param {string} params.userId - 사용자 ID
 * @param {string} params.type - 알림 유형 (NotificationType enum)
 * @param {string} params.title - 알림 제목
 * @param {string} params.content - 알림 내용 (선택)
 * @param {string} params.linkUrl - 이동 링크 (선택)
 * @param {boolean} params.sendPush - 푸시 알림 전송 여부 (기본: true)
 */
async function createNotification({
  userId,
  type,
  title,
  content = null,
  linkUrl = null,
  sendPush = true
}) {
  // 1. DB에 알림 저장
  const notification = await prisma.notification.create({
    data: {
      userId,
      type,
      title,
      content,
      linkUrl
    }
  });

  // 2. 웹 푸시 전송
  if (sendPush) {
    try {
      await webPushService.sendPushToUser(userId, {
        title,
        body: content || title,
        icon: '/icons/icon-192x192.png',
        url: linkUrl || '/my-admission/notifications',
        tag: `notification-${notification.id}`
      });
    } catch (error) {
      // 푸시 실패해도 알림은 저장됨
      console.error('[Notification] 푸시 전송 실패:', error.message);
    }
  }

  return notification;
}

/**
 * 여러 사용자에게 알림 생성 및 푸시 전송
 * @param {object} params
 * @param {string[]} params.userIds - 사용자 ID 배열
 * @param {string} params.type - 알림 유형
 * @param {string} params.title - 알림 제목
 * @param {string} params.content - 알림 내용
 * @param {string} params.linkUrl - 이동 링크
 */
async function createNotifications({
  userIds,
  type,
  title,
  content = null,
  linkUrl = null,
  sendPush = true
}) {
  // 1. DB에 알림 저장 (배치)
  const notifications = await prisma.notification.createMany({
    data: userIds.map(userId => ({
      userId,
      type,
      title,
      content,
      linkUrl
    }))
  });

  // 2. 웹 푸시 전송
  if (sendPush) {
    try {
      await webPushService.sendPushToUsers(userIds, {
        title,
        body: content || title,
        icon: '/icons/icon-192x192.png',
        url: linkUrl || '/my-admission/notifications'
      });
    } catch (error) {
      console.error('[Notification] 푸시 전송 실패:', error.message);
    }
  }

  return notifications;
}

/**
 * AI 리포트 완료 알림
 */
async function notifyReportComplete(userId, reportId, universityName, department) {
  return createNotification({
    userId,
    type: 'ai_report',
    title: 'AI 분석 리포트 생성 완료',
    content: `${universityName} ${department} 분석 리포트가 완료되었습니다.`,
    linkUrl: `/ai-analysis-report/overview/${reportId}`
  });
}

/**
 * AI 리포트 실패 알림
 */
async function notifyReportFailed(userId, universityName, department) {
  return createNotification({
    userId,
    type: 'ai_report',
    title: 'AI 분석 리포트 생성 실패',
    content: `${universityName} ${department} 분석 중 오류가 발생했습니다. 다시 시도해 주세요.`,
    linkUrl: '/my-admission/ai-report-history'
  });
}

/**
 * 결제 완료 알림
 */
async function notifyPaymentComplete(userId, orderId, productName) {
  return createNotification({
    userId,
    type: 'payment',
    title: '결제가 완료되었습니다',
    content: `${productName} 결제가 완료되었습니다.`,
    linkUrl: `/my-admission/payment-history/${orderId}`
  });
}

/**
 * 환불 완료 알림
 */
async function notifyRefundComplete(userId, productName) {
  return createNotification({
    userId,
    type: 'payment',
    title: '환불이 완료되었습니다',
    content: `${productName} 환불이 완료되었습니다.`,
    linkUrl: '/my-admission/payment-history'
  });
}

/**
 * 문의 답변 알림
 */
async function notifyInquiryAnswered(userId, inquiryId, inquiryTitle) {
  return createNotification({
    userId,
    type: 'inquiry',
    title: '문의에 답변이 등록되었습니다',
    content: `"${inquiryTitle}" 문의에 답변이 등록되었습니다.`,
    linkUrl: `/my-admission/inquiries/${inquiryId}`
  });
}

/**
 * 공지사항 알림 (전체 사용자)
 */
async function notifyNotice(noticeId, noticeTitle) {
  // 모든 활성 사용자에게 알림
  const users = await prisma.user.findMany({
    where: { isActive: true, deletedAt: null },
    select: { id: true }
  });

  const userIds = users.map(u => u.id);

  return createNotifications({
    userIds,
    type: 'notice',
    title: '새 공지사항',
    content: noticeTitle,
    linkUrl: `/community/notice/${noticeId}`
  });
}

module.exports = {
  createNotification,
  createNotifications,
  notifyReportComplete,
  notifyReportFailed,
  notifyPaymentComplete,
  notifyRefundComplete,
  notifyInquiryAnswered,
  notifyNotice
};
