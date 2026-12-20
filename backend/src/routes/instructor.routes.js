/**
 * 강사 라우트
 */
const express = require('express');
const router = express.Router();
const instructorController = require('../controllers/instructor.controller');
const { authenticate } = require('../middleware/auth.middleware');

// 강사 전용 라우트 (인증 필요) - /:id 보다 먼저 정의해야 함
router.get('/me', authenticate, instructorController.getMyProfile.bind(instructorController));
router.get('/me/profile', authenticate, instructorController.getMyProfile.bind(instructorController));
router.put('/me', authenticate, instructorController.updateMyProfile.bind(instructorController));
router.get('/me/students', authenticate, instructorController.getMyStudents.bind(instructorController));
router.get('/me/schedule', authenticate, instructorController.getMySchedule.bind(instructorController));
router.get('/me/schedule/students', authenticate, instructorController.getScheduleStudents.bind(instructorController));
router.get('/me/schedule/sessions', authenticate, instructorController.getScheduleSessions.bind(instructorController));
router.get('/me/classes', authenticate, instructorController.getMyClasses.bind(instructorController));
router.get('/me/classes/:classId/refunds', authenticate, instructorController.getClassRefunds.bind(instructorController));
router.get('/me/sales', authenticate, instructorController.getMySales.bind(instructorController));

// 담당 학생 리포트/성적 열람
router.get('/me/students/:studentId/reports', authenticate, instructorController.getStudentReports.bind(instructorController));
router.get('/me/students/:studentId/reports/:reportId', authenticate, instructorController.getStudentReportDetail.bind(instructorController));
router.get('/me/students/:studentId/records', authenticate, instructorController.getStudentRecords.bind(instructorController));

// 예약(booking) 디스코드 링크 업데이트
router.patch('/me/bookings/:bookingId/discord-link', authenticate, instructorController.updateBookingDiscordLink.bind(instructorController));

// 세션/출결 관리 라우트
router.get('/me/sessions', authenticate, instructorController.getMySessions.bind(instructorController));
router.put('/me/sessions/:sessionId', authenticate, instructorController.updateSession.bind(instructorController));
router.put('/me/sessions/:sessionId/attendance', authenticate, instructorController.updateSessionAttendance.bind(instructorController));
router.post('/me/sessions/:sessionId/makeup', authenticate, instructorController.createMakeupSession.bind(instructorController));
router.delete('/me/sessions/:sessionId', authenticate, instructorController.deleteSession.bind(instructorController));
router.post('/me/bookings/:bookingId/sessions', authenticate, instructorController.createSession.bind(instructorController));
router.delete('/me/bookings/:bookingId/sessions', authenticate, instructorController.deleteAllSessionsForBooking.bind(instructorController));

// 그룹 수업 참여자 관리
router.get('/me/sessions/:sessionId/participants', authenticate, instructorController.getSessionParticipants.bind(instructorController));
router.post('/me/sessions/:sessionId/participants', authenticate, instructorController.addSessionParticipant.bind(instructorController));
router.delete('/me/sessions/:sessionId/participants/:bookingId', authenticate, instructorController.removeSessionParticipant.bind(instructorController));
router.put('/me/sessions/:sessionId/participants/:bookingId/attendance', authenticate, instructorController.updateParticipantAttendance.bind(instructorController));

// 공개 라우트 - /:id는 마지막에 정의
router.get('/', instructorController.getInstructors.bind(instructorController));
router.get('/main', instructorController.getMainInstructors.bind(instructorController));
router.get('/:id', instructorController.getInstructorById.bind(instructorController));

module.exports = router;
