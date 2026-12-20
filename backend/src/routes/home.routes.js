const express = require('express');
const router = express.Router();
const homeController = require('../controllers/home.controller');

/**
 * 홈페이지 라우트
 * 모든 엔드포인트는 공개 (인증 불필요)
 */

// 홈페이지 통계 데이터
router.get('/stats', homeController.getStats);

// 대학별 컨설팅 현황
router.get('/university-stats', homeController.getUniversityStats);

// 추천 강사 목록
router.get('/featured-instructors', homeController.getFeaturedInstructors);

// 최신 공지사항
router.get('/recent-notices', homeController.getRecentNotices);

// 최신 면접 기출
router.get('/recent-interviews', homeController.getRecentInterviews);

// 최신 실기 기출
router.get('/recent-practical-exams', homeController.getRecentPracticalExams);

module.exports = router;
