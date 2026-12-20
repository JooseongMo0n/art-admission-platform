const express = require('express');
const router = express.Router();
const ticketController = require('../controllers/ticket.controller');
const { authenticate } = require('../middleware/auth.middleware');

/**
 * 이용권 API 라우트
 * 모든 엔드포인트는 인증 필요
 */

// 내 이용권 현황 조회
router.get('/my', authenticate, ticketController.getMyTickets);

// 학원용 이용권 현황 조회
router.get('/academy', authenticate, ticketController.getAcademyTickets);

// 사용 가능한 이용권 조회 (분석 시 선택용)
router.get('/available', authenticate, ticketController.getAvailableTickets);

// 전체 사용 이력 조회
router.get('/usage-history', authenticate, ticketController.getUsageHistory);

// 이용권 상세 조회
router.get('/:id', authenticate, ticketController.getTicketById);

// 이용권 사용
router.post('/:id/use', authenticate, ticketController.useTicket);

// 이용권 발행 (학원용)
router.post('/:id/issue', authenticate, ticketController.issueTicket);

module.exports = router;
