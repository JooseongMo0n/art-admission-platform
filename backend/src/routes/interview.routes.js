const express = require('express');
const router = express.Router();
const interviewController = require('../controllers/interview.controller');
const { authenticate } = require('../middleware/auth.middleware');

/**
 * 면접 기출 API 라우트
 */

// 대학 목록 조회 (필터용)
router.get('/universities', interviewController.getUniversities);

// 연도 목록 조회 (필터용)
router.get('/years', interviewController.getYears);

// 인기 태그 조회
router.get('/popular-tags', interviewController.getPopularTags);

// 면접 기출 목록 조회 (공개)
router.get('/', interviewController.getInterviews);

// 면접 기출 상세 조회 (공개)
router.get('/:id', interviewController.getInterview);

// 면접 기출 등록 (인증 선택)
router.post('/', interviewController.createInterview);

module.exports = router;
