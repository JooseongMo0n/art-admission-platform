const express = require('express');
const router = express.Router();
const inquiryController = require('../controllers/inquiry.controller');
const { authenticate } = require('../middleware/auth.middleware');

/**
 * 문의하기 API 라우트
 */

// 전체 문의 목록 조회 (공개글 + 본인 비밀글)
router.get('/all', inquiryController.getAllInquiries);

// 내 문의 목록 조회 (인증 필요)
router.get('/', authenticate, inquiryController.getInquiries);

// 문의 상세 조회 (인증 필요)
router.get('/:id', authenticate, inquiryController.getInquiry);

// 비밀글 비밀번호 검증
router.post('/:id/verify', inquiryController.verifyPassword);

// 문의 작성 (인증 필요)
router.post('/', authenticate, inquiryController.createInquiry);

module.exports = router;
