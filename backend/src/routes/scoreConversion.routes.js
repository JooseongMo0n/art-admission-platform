const express = require('express');
const router = express.Router();
const scoreConversionController = require('../controllers/scoreConversion.controller');

/**
 * 대학별 수능 환산설정 API 라우트 (공개)
 */

// 환산설정 목록 조회
router.get('/', scoreConversionController.getConversions);

// 대학별 환산설정 조회
router.get('/university/:universityId', scoreConversionController.getConversionByUniversity);

module.exports = router;
