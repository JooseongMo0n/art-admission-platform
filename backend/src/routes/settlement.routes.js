/**
 * 정산 라우트
 */
const express = require('express');
const router = express.Router();
const settlementController = require('../controllers/settlement.controller');
const { authenticate } = require('../middleware/auth.middleware');

// 모든 라우트에 인증 필요
router.use(authenticate);

// 강사용 라우트
router.get('/my', settlementController.getMySettlements.bind(settlementController));
router.get('/my/bookings', settlementController.getMyBookingSettlements.bind(settlementController));

module.exports = router;
