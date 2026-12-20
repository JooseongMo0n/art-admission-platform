/**
 * 전공연계 권장과목 API Routes
 */
const express = require('express');
const router = express.Router();
const controller = require('../controllers/recommendedSubjects.controller');
const { authMiddleware, adminOnly } = require('../middleware/auth.middleware');

// Public routes (로그인 필요 없음)
router.get('/', controller.list);                                    // 목록 조회
router.get('/stats', controller.getStats);                           // 통계
router.get('/match', controller.matchWithStudent);                   // 이수현황 비교
router.get('/university/:universityId', controller.getByUniversity); // 대학별 조회
router.get('/:id', controller.get);                                  // 상세 조회

// Admin routes (관리자 전용)
router.post('/', authMiddleware, adminOnly, controller.create);        // 생성
router.post('/bulk', authMiddleware, adminOnly, controller.bulkCreate); // 일괄 업로드
router.put('/:id', authMiddleware, adminOnly, controller.update);      // 수정
router.delete('/:id', authMiddleware, adminOnly, controller.delete);   // 삭제

module.exports = router;
