/**
 * 광고 API 라우트 (공개)
 */

const express = require('express');
const router = express.Router();
const adBannerController = require('../controllers/adBanner.controller');

// 활성화된 광고 배너 목록 조회 (공개)
router.get('/banners', adBannerController.getActiveBanners.bind(adBannerController));

module.exports = router;
