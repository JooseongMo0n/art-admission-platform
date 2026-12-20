const express = require('express');
const router = express.Router();
const academyProfileController = require('../controllers/academyProfile.controller');
const { authenticate, academyOnly } = require('../middleware/auth.middleware');

/**
 * 학원 프로필 API 라우트
 */

// 공개 API (인증 불필요)
// 공개된 학원 목록 조회
router.get('/list', academyProfileController.getPublicAcademies);

// 특정 학원 공개 프로필 조회 (userId로)
router.get('/profile/public/:userId', academyProfileController.getPublicProfile);

// 학원 상세페이지 조회
router.get('/detail/:id', academyProfileController.getAcademyDetail);

// 인증 필요 API (학원 회원용)
// 내 학원 프로필 조회
router.get('/profile', authenticate, academyProfileController.getMyProfile);

// 내 승인 상태 확인
router.get('/approval-status', authenticate, academyProfileController.getApprovalStatus);

// 내 학원 기본 프로필 수정
router.put('/profile', authenticate, academyProfileController.updateProfile);

// 내 학원 상세페이지 수정 (승인된 학원만)
router.put('/profile/detail', authenticate, academyProfileController.updateDetailPage);

// 상세페이지 공개/비공개 설정
router.put('/profile/publish', authenticate, academyProfileController.publishDetailPage);

// 학원 학생 관리
router.get('/students', authenticate, academyProfileController.getMyStudents);
router.get('/students/:studentId/reports', authenticate, academyProfileController.getStudentReports);
router.get('/students/:studentId/reports/:reportId', authenticate, academyProfileController.getStudentReportDetail);
router.get('/students/:studentId/records', authenticate, academyProfileController.getStudentRecords);

module.exports = router;
