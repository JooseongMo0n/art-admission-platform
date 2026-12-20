/**
 * 예약 라우트
 */
const express = require('express');
const router = express.Router();
const bookingController = require('../controllers/booking.controller');
const { authenticate } = require('../middleware/auth.middleware');

// 모든 라우트에 인증 필요
router.use(authenticate);

// 예약 생성
router.post('/', bookingController.createBooking.bind(bookingController));

// 상담 신청
router.post('/consult', bookingController.requestConsultation.bind(bookingController));

// 내 예약 목록 조회
router.get('/my', bookingController.getMyBookings.bind(bookingController));

// 내 수업 일정 조회 (학생)
router.get('/my/schedule', bookingController.getMySchedule.bind(bookingController));

// 예약 상세 조회
router.get('/:id', bookingController.getBookingById.bind(bookingController));

// 예약 상태 변경 (관리자/강사)
router.put('/:id/status', bookingController.updateBookingStatus.bind(bookingController));

// 전체 예약 목록 (관리자)
router.get('/admin/all', bookingController.getAllBookings.bind(bookingController));

module.exports = router;
