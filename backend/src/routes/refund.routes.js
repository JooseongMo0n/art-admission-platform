/**
 * 환불 라우트
 */
const express = require('express');
const router = express.Router();
const refundController = require('../controllers/refund.controller');
const { authenticate } = require('../middleware/auth.middleware');

// 모든 라우트에 인증 필요
router.use(authenticate);

// 사용자 라우트
router.post('/', refundController.requestRefund.bind(refundController));
router.get('/my', refundController.getMyRefunds.bind(refundController));
router.get('/calculate/:orderId', refundController.calculateRefundPreview.bind(refundController)); // 환불 금액 미리보기
router.get('/:id', refundController.getRefundById.bind(refundController));

module.exports = router;
