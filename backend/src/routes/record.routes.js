const express = require('express');
const router = express.Router();
const recordController = require('../controllers/record.controller');
const { authenticate } = require('../middleware/auth.middleware');

/**
 * 생활기록부 API 라우트
 */

// 문서열람번호로 증명서 목록 조회
router.post('/verify-pin', authenticate, recordController.verifyPin);

// 증명서 다운로드 URL 요청
router.post('/download-url', authenticate, recordController.getDownloadUrl);

// 증명서 다운로드 및 서버 저장
router.post('/download', authenticate, recordController.downloadCertificate);

// 학생 생활기록부 데이터 조회
router.get('/:studentId', authenticate, recordController.getStudentRecords);

module.exports = router;
