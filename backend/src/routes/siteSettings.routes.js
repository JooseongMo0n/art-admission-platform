/**
 * 사이트 설정 라우트
 */
const express = require('express');
const router = express.Router();
const siteSettingsController = require('../controllers/siteSettings.controller');
const { authenticate, adminOnly } = require('../middleware/auth.middleware');

// 공개 API (인증 불필요)
router.get('/company-info', siteSettingsController.getCompanyInfo);
router.get('/social-links', siteSettingsController.getSocialLinks);
router.get('/homepage-sections', siteSettingsController.getHomepageSections);
router.get('/search-keywords', siteSettingsController.getSearchKeywords);
router.get('/:key', siteSettingsController.getSetting);

// 관리자 API
router.get('/', authenticate, adminOnly, siteSettingsController.getAllSettings);
router.get('/search-stats', authenticate, adminOnly, siteSettingsController.getSearchStats);
router.put('/company-info', authenticate, adminOnly, siteSettingsController.updateCompanyInfo);
router.put('/social-links', authenticate, adminOnly, siteSettingsController.updateSocialLinks);
router.put('/homepage-sections', authenticate, adminOnly, siteSettingsController.updateHomepageSections);
router.put('/search-keywords', authenticate, adminOnly, siteSettingsController.updateSearchKeywords);
router.put('/:key', authenticate, adminOnly, siteSettingsController.updateSetting);

module.exports = router;
