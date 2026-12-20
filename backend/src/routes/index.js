const express = require('express');
const router = express.Router();

const authRoutes = require('./auth.routes');
const recordRoutes = require('./record.routes');
const noticeRoutes = require('./notice.routes');
const faqRoutes = require('./faq.routes');
const membershipRoutes = require('./membership.routes');
const notificationRoutes = require('./notification.routes');
const pushRoutes = require('./push.routes');
const adminRoutes = require('./admin.routes');
const communityRoutes = require('./community.routes');
const inquiryRoutes = require('./inquiry.routes');
const interviewRoutes = require('./interview.routes');
const paymentRoutes = require('./payment.routes');
const couponRoutes = require('./coupon.routes');
const homeRoutes = require('./home.routes');
const practicalExamRoutes = require('./practicalExam.routes');

// Phase 1: AI 분석 시스템
const studentProfileRoutes = require('./studentProfile.routes');
const aiReportRoutes = require('./aiReport.routes');
const targetUniversityRoutes = require('./targetUniversity.routes');
const studentRecordRoutes = require('./studentRecord.routes');

// Phase 2: 컨설팅 클래스 시스템
const classRoutes = require('./class.routes');
const instructorRoutes = require('./instructor.routes');
const bookingRoutes = require('./booking.routes');

// Phase 3: 환불/정산 시스템
const refundRoutes = require('./refund.routes');
const settlementRoutes = require('./settlement.routes');

// Phase 4: 실시간 채팅 시스템
const chatRoutes = require('./chat.routes');

// 이용권 시스템
const ticketRoutes = require('./ticket.routes');

// 학원 시스템
const academyRoutes = require('./academy.routes');

// 사용자 라우트
const usersRoutes = require('./users.routes');

// 업로드 라우트
const uploadRoutes = require('./upload.routes');

// 사이트 설정 라우트
const siteSettingsRoutes = require('./siteSettings.routes');

// 광고 라우트
const adsRoutes = require('./ads.routes');

// 수능 등급컷 라우트
const suneungCutoffRoutes = require('./suneungCutoff.routes');

// 대학별 환산설정 라우트
const scoreConversionRoutes = require('./scoreConversion.routes');

// 회사소개 라우트
const aboutRoutes = require('./about.routes');

// 전공연계 권장과목 라우트
const recommendedSubjectsRoutes = require('./recommendedSubjects.routes');

// 대학교 컨트롤러
const universityController = require('../controllers/university.controller');
const { optionalAuth } = require('../middleware/auth.middleware');

// Auth 라우트
router.use('/auth', authRoutes);

// 생활기록부 라우트
router.use('/records', recordRoutes);

// 공지사항 라우트 (공개)
router.use('/notices', noticeRoutes);

// FAQ 라우트 (공개)
router.use('/faqs', faqRoutes);

// 이용권 라우트 (공개)
router.use('/membership', membershipRoutes);

// 알림 라우트 (인증 필요)
router.use('/notifications', notificationRoutes);

// 웹 푸시 라우트
router.use('/push', pushRoutes);

// 관리자 라우트
router.use('/admin', adminRoutes);

// 커뮤니티 라우트 (자유게시판, 합격후기 등)
router.use('/community', communityRoutes);

// 문의하기 라우트
router.use('/inquiries', inquiryRoutes);

// 면접 기출 라우트
router.use('/interviews', interviewRoutes);

// 결제 라우트
router.use('/payments', paymentRoutes);

// 쿠폰 라우트
router.use('/coupons', couponRoutes);

// 홈페이지 라우트
router.use('/home', homeRoutes);

// 실기 기출문제 라우트
router.use('/practical-exams', practicalExamRoutes);

// Phase 1: AI 분석 시스템 라우트
router.use('/student-profile', studentProfileRoutes);
router.use('/ai-reports', aiReportRoutes);
router.use('/target-universities', targetUniversityRoutes);
router.use('/student-record', studentRecordRoutes);

// Phase 2: 컨설팅 클래스 시스템 라우트
router.use('/classes', classRoutes);
router.use('/instructors', instructorRoutes);
router.use('/bookings', bookingRoutes);

// 클래스 카테고리 (공개)
const classCategoryController = require('../controllers/classCategory.controller');
router.get('/class-categories', classCategoryController.getPublicCategories.bind(classCategoryController));

// Phase 3: 환불/정산 시스템 라우트
router.use('/refunds', refundRoutes);
router.use('/settlements', settlementRoutes);

// Phase 4: 실시간 채팅 시스템 라우트
router.use('/chat', chatRoutes);

// 이용권 시스템 라우트
router.use('/tickets', ticketRoutes);

// 학원 시스템 라우트
router.use('/academy', academyRoutes);

// 사용자 라우트
router.use('/users', usersRoutes);

// 업로드 라우트
router.use('/uploads', uploadRoutes);

// 사이트 설정 라우트
router.use('/site-settings', siteSettingsRoutes);

// 광고 라우트 (공개)
router.use('/ads', adsRoutes);

// 회사소개 라우트 (공개)
router.use('/about', aboutRoutes);

// 수능 등급컷 라우트 (공개)
router.use('/suneung-cutoffs', suneungCutoffRoutes);

// 대학별 환산설정 라우트 (공개)
router.use('/score-conversions', scoreConversionRoutes);

// 전공연계 권장과목 라우트 (공개)
router.use('/recommended-subjects', recommendedSubjectsRoutes);

// 대학교 관련 라우트 (공개용)
router.get('/universities/regions', universityController.getRegions);
router.get('/universities/departments', universityController.getAllDepartments);
router.get('/universities/admission-types', universityController.getAdmissionTypes);
router.get('/universities/placement-table', optionalAuth, universityController.getPlacementTable);
router.get('/universities/:universityId/departments', universityController.getDepartments);
router.get('/universities/:universityId/departments/:departmentId/admission-types', universityController.getAdmissionTypesByDepartment);
router.get('/universities', universityController.getPublicUniversities);

module.exports = router;
