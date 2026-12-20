const express = require('express');
const router = express.Router();
const noticeController = require('../controllers/notice.controller');
const { authenticate, adminOnly } = require('../middleware/auth.middleware');

/**
 * 공지사항 API 라우트 (공개)
 */

// 공지사항 목록 조회
router.get('/', noticeController.getNotices);

// 공지사항 상세 조회
router.get('/:id', noticeController.getNotice);

module.exports = router;
