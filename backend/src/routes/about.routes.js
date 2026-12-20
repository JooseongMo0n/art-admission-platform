/**
 * 회사소개 API 라우트 (공개)
 */

const express = require('express');
const router = express.Router();
const aboutPageController = require('../controllers/aboutPage.controller');

// 활성화된 회사소개 이미지 목록 조회 (공개)
router.get('/images', aboutPageController.getActiveImages.bind(aboutPageController));

module.exports = router;
