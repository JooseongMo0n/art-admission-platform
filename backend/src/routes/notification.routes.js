const express = require('express');
const router = express.Router();
const notificationController = require('../controllers/notification.controller');
const { authenticate } = require('../middleware/auth.middleware');

/**
 * 사용자 알림 API 라우트
 * 모든 라우트는 인증 필요
 */

// 알림 목록 조회
router.get('/', authenticate, notificationController.getMyNotifications);

// 읽지 않은 알림 개수
router.get('/unread-count', authenticate, notificationController.getUnreadCount);

// 전체 읽음 처리 (순서 중요: /:id보다 먼저 정의)
router.put('/mark-all-read', authenticate, notificationController.markAllAsRead);

// 단일 읽음 처리
router.put('/:id/read', authenticate, notificationController.markAsRead);

// 알림 삭제
router.delete('/:id', authenticate, notificationController.deleteNotification);

module.exports = router;
