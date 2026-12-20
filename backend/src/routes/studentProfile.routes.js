/**
 * 학생 프로필 라우트
 */
const express = require('express');
const router = express.Router();
const studentProfileController = require('../controllers/studentProfile.controller');
const { authenticate } = require('../middleware/auth.middleware');

// 공개 프로필 조회 (인증 불필요)
router.get('/public/:userId', studentProfileController.getPublicProfile.bind(studentProfileController));

// 이 아래로는 인증 필요
router.use(authenticate);

// 프로필 조회/수정
router.get('/', studentProfileController.getProfile.bind(studentProfileController));
router.put('/', studentProfileController.updateProfile.bind(studentProfileController));

// 성적 관리
router.get('/grades', studentProfileController.getGrades.bind(studentProfileController));
router.put('/grades', studentProfileController.updateGrades.bind(studentProfileController));

// 모의고사 성적
router.post('/mock-exams', studentProfileController.addMockExamScore.bind(studentProfileController));

// 생활기록부 관리
router.get('/records', studentProfileController.getRecords.bind(studentProfileController));
router.put('/records', studentProfileController.updateRecords.bind(studentProfileController));
router.post('/bulk-save', studentProfileController.bulkSaveRecords.bind(studentProfileController));

// 창의적 체험활동
router.post('/activities', studentProfileController.addActivity.bind(studentProfileController));

// 스케줄 관리
router.get('/schedule', studentProfileController.getSchedule.bind(studentProfileController));
router.get('/schedule/classes', studentProfileController.getScheduleClasses.bind(studentProfileController));

// 생활기록부 AI 요약
router.get('/summary', studentProfileController.getSummary.bind(studentProfileController));
router.post('/summary/generate', studentProfileController.generateSummary.bind(studentProfileController));

module.exports = router;
