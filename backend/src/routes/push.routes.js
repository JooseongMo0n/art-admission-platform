/**
 * 웹 푸시 라우트
 */

const express = require('express');
const router = express.Router();
const pushController = require('../controllers/push.controller');
const { authMiddleware } = require('../middleware/auth.middleware');

// VAPID 공개키 조회 (인증 불필요)
router.get('/vapid-public-key', pushController.getVapidPublicKey);

// 푸시 구독 등록 (인증 필요)
router.post('/subscribe', authMiddleware, pushController.subscribe);

// 푸시 구독 해제 (인증 필요)
router.post('/unsubscribe', authMiddleware, pushController.unsubscribe);

// 모든 푸시 구독 해제 (인증 필요)
router.delete('/subscriptions', authMiddleware, pushController.unsubscribeAll);

// 테스트 푸시 전송 (인증 필요)
router.post('/test', authMiddleware, pushController.sendTestPush);

module.exports = router;
