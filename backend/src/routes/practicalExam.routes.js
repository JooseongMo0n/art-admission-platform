const express = require('express');
const router = express.Router();
const practicalExamController = require('../controllers/practicalExam.controller');

/**
 * 실기 기출문제 라우트
 * 공개 엔드포인트 (인증 불필요)
 */

// 실기 기출문제 목록
router.get('/', practicalExamController.getPracticalExams);

// 인기 실기 기출문제 (캐러셀용)
router.get('/popular', practicalExamController.getPopularPracticalExams);

// 대학 목록 (필터용)
router.get('/universities', practicalExamController.getUniversities);

// 연도 목록 (필터용)
router.get('/years', practicalExamController.getYears);

// 실기 기출문제 상세
router.get('/:id', practicalExamController.getPracticalExam);

module.exports = router;
