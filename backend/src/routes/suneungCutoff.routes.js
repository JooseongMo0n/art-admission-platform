const express = require('express');
const router = express.Router();
const suneungCutoffController = require('../controllers/suneungCutoff.controller');

/**
 * 수능 등급컷 API 라우트 (공개)
 */

// 등급컷 목록 조회
router.get('/', suneungCutoffController.getCutoffs);

// 표준점수로 등급/백분위 계산
router.get('/calculate', suneungCutoffController.calculateGrade);

// 연도별 등급컷 조회
router.get('/:year', suneungCutoffController.getCutoffsByYear);

module.exports = router;
