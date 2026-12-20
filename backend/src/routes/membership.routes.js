const express = require('express');
const router = express.Router();
const membershipController = require('../controllers/membership.controller');

/**
 * 이용권(멤버십) 공개 API 라우트
 * /api/v1/membership
 */

// 이용권 목록 조회 (활성화된 것만)
router.get('/plans', membershipController.getPlans);

// 이용권 상세 조회
router.get('/plans/:id', membershipController.getPlanById);

module.exports = router;
