/**
 * 채팅 라우트
 */
const express = require('express');
const router = express.Router();
const chatController = require('../controllers/chat.controller');
const { authenticate } = require('../middleware/auth.middleware');

// 모든 라우트에 인증 필요
router.use(authenticate);

// 대화방 목록 조회
router.get('/conversations', chatController.getConversations.bind(chatController));

// 대화방 생성
router.post('/conversations', chatController.createConversation.bind(chatController));

// 대화방 메시지 조회
router.get('/conversations/:id', chatController.getMessages.bind(chatController));

// 메시지 전송 (REST fallback)
router.post('/conversations/:id/messages', chatController.sendMessage.bind(chatController));

// 읽지 않은 메시지 수
router.get('/unread-count', chatController.getUnreadCount.bind(chatController));

// 읽지 않은 메시지 목록
router.get('/unread-messages', chatController.getUnreadMessages.bind(chatController));

// 즐겨찾기 토글
router.put('/conversations/:id/favorite', chatController.toggleFavorite.bind(chatController));

module.exports = router;
