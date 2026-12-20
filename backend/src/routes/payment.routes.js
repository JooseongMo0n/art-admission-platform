/**
 * 결제 라우트
 */
const express = require('express');
const router = express.Router();
const paymentController = require('../controllers/payment.controller');
const { authenticate } = require('../middleware/auth.middleware');

// 주문 생성 (인증 필요)
router.post('/orders', authenticate, paymentController.createOrder);

// 내 주문 목록 조회 (인증 필요)
router.get('/orders/my', authenticate, paymentController.getMyOrders);

// 내 결제 내역 조회 (인증 필요) - 마이페이지용
router.get('/my', authenticate, paymentController.getMyPayments);

// 주문 상세 조회 (인증 필요)
router.get('/orders/:id', authenticate, paymentController.getOrderDetail);

// 결제 승인 (인증 필요)
router.post('/confirm', authenticate, paymentController.confirmPayment);

// 테스트 결제 승인 (개발 환경 전용, 인증 필요)
router.post('/test-confirm', authenticate, paymentController.testConfirmPayment);

// 웹훅 처리 (인증 불필요 - Toss에서 호출)
router.post('/webhook', paymentController.handleWebhook);

// 내 이용권 조회 (인증 필요)
router.get('/credits', authenticate, paymentController.getMyCredits);

// 결제 영수증 조회 (인증 필요)
router.get('/:paymentKey/receipt', authenticate, paymentController.getReceipt);

module.exports = router;
