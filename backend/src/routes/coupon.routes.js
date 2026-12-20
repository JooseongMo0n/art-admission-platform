/**
 * 쿠폰 라우트
 */
const express = require('express');
const router = express.Router();
const couponController = require('../controllers/coupon.controller');
const { authenticate } = require('../middleware/auth.middleware');

// 쿠폰 검증 (인증 필요)
router.post('/validate', authenticate, couponController.validateCoupon);

// 사용 가능한 쿠폰 목록 조회 (인증 필요)
router.get('/available', authenticate, couponController.getAvailableCoupons);

// 학원 쿠폰 등록 - 이용권 획득 (학생용)
router.post('/redeem', authenticate, couponController.redeemCoupon);

// 쿠폰 보관함 - 쿠폰 저장
router.post('/save', authenticate, couponController.saveCoupon);

// 쿠폰 보관함 - 내 쿠폰 목록 조회
router.get('/my', authenticate, couponController.getMyCoupons);

// 쿠폰 보관함 - 쿠폰 삭제
router.delete('/my/:id', authenticate, couponController.deleteMyCoupon);

// 이벤트 쿠폰 발급
router.post('/event/claim', authenticate, couponController.claimEventCoupon);

module.exports = router;
