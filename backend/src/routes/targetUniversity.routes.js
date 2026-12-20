/**
 * 목표대학 라우트
 */
const express = require('express');
const router = express.Router();
const targetUniversityController = require('../controllers/targetUniversity.controller');
const { authenticate } = require('../middleware/auth.middleware');

// 모든 라우트에 인증 필요
router.use(authenticate);

// 목표대학 목록 조회
router.get('/', targetUniversityController.getTargetUniversities.bind(targetUniversityController));

// 목표대학 추가
router.post('/', targetUniversityController.addTargetUniversity.bind(targetUniversityController));

// 목표대학 일괄 추가 (배치표에서 선택한 대학들)
router.post('/bulk', targetUniversityController.addBulkTargetUniversities.bind(targetUniversityController));

// 순서 변경
router.put('/reorder', targetUniversityController.reorderTargetUniversities.bind(targetUniversityController));

// 목표대학 수정
router.put('/:id', targetUniversityController.updateTargetUniversity.bind(targetUniversityController));

// 목표대학 삭제
router.delete('/:id', targetUniversityController.deleteTargetUniversity.bind(targetUniversityController));

module.exports = router;
