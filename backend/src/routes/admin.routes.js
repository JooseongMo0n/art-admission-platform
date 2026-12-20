const express = require('express');
const router = express.Router();
const multer = require('multer');
const adminController = require('../controllers/admin.controller');
const adminCutlineController = require('../controllers/adminCutline.controller');
const adminUniversityProfileController = require('../controllers/adminUniversityProfile.controller');
const adminDepartmentProfileController = require('../controllers/adminDepartmentProfile.controller');
const adminUniversityDataController = require('../controllers/adminUniversityData.controller');
const adminGradeReflectionController = require('../controllers/adminGradeReflection.controller');
const noticeController = require('../controllers/notice.controller');

// PDF/Excel 업로드용 multer 설정
const fileUpload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB
  fileFilter: (req, file, cb) => {
    const allowedTypes = [
      'application/pdf',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', // xlsx
      'application/vnd.ms-excel' // xls
    ];
    if (allowedTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('PDF 또는 Excel 파일만 업로드 가능합니다.'), false);
    }
  }
});

// PDF/이미지 업로드용 multer 설정 (대학 프로필 추출용)
const documentUpload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 12 * 1024 * 1024 }, // 12MB (Claude Vision 제한 고려)
  fileFilter: (req, file, cb) => {
    const allowedTypes = [
      'application/pdf',
      'image/jpeg',
      'image/png',
      'image/gif',
      'image/webp'
    ];
    if (allowedTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('PDF 또는 이미지 파일만 업로드 가능합니다.'), false);
    }
  }
});
const faqController = require('../controllers/faq.controller');
const membershipController = require('../controllers/membership.controller');
const notificationController = require('../controllers/notification.controller');
const communityController = require('../controllers/community.controller');
const inquiryController = require('../controllers/inquiry.controller');
const interviewController = require('../controllers/interview.controller');
const practicalExamController = require('../controllers/practicalExam.controller');
const refundController = require('../controllers/refund.controller');
const settlementController = require('../controllers/settlement.controller');
const bookingController = require('../controllers/booking.controller');
const universityController = require('../controllers/university.controller');
const classController = require('../controllers/class.controller');
const instructorController = require('../controllers/instructor.controller');
const userAdminController = require('../controllers/userAdmin.controller');
const statisticsController = require('../controllers/statistics.controller');
const auditLogController = require('../controllers/auditLog.controller');
const adminReportController = require('../controllers/adminReport.controller');
const academyAdminController = require('../controllers/academyAdmin.controller');
const adBannerController = require('../controllers/adBanner.controller');
const aboutPageController = require('../controllers/aboutPage.controller');
const couponAdminController = require('../controllers/couponAdmin.controller');
const classCategoryController = require('../controllers/classCategory.controller');
const consultingOrderAdminController = require('../controllers/consultingOrderAdmin.controller');
const adminAdmittedStudentController = require('../controllers/adminAdmittedStudent.controller');
const suneungCutoffController = require('../controllers/suneungCutoff.controller');
const scoreConversionController = require('../controllers/scoreConversion.controller');
const disputeController = require('../controllers/dispute.controller');
const { authenticate, adminOnly } = require('../middleware/auth.middleware');

/**
 * 관리자 API 라우트
 */

// === 인증 ===
router.post('/auth/register', adminController.register);
router.post('/auth/login', adminController.login);
router.post('/auth/logout', adminController.logout);
router.post('/auth/refresh-token', adminController.refreshToken);
router.get('/auth/me', authenticate, adminOnly, adminController.getMe);

// === 대시보드 ===
router.get('/dashboard', authenticate, adminOnly, adminController.getDashboardStats);

// === 회원 관리 ===
router.get('/users/stats', authenticate, adminOnly, userAdminController.getUserStats);
router.get('/users', authenticate, adminOnly, userAdminController.getUsers);
router.get('/users/:id', authenticate, adminOnly, userAdminController.getUserDetail);
router.put('/users/:id/status', authenticate, adminOnly, userAdminController.updateUserStatus);
router.put('/users/:id/role', authenticate, adminOnly, userAdminController.updateUserRole);

// === 공지사항 관리 ===
router.get('/notices', authenticate, adminOnly, noticeController.getAdminNotices);
router.post('/notices', authenticate, adminOnly, noticeController.createNotice);
router.put('/notices/:id', authenticate, adminOnly, noticeController.updateNotice);
router.delete('/notices/:id', authenticate, adminOnly, noticeController.deleteNotice);

// === FAQ 관리 ===
router.get('/faqs', authenticate, adminOnly, faqController.getAdminFaqs);
router.post('/faqs', authenticate, adminOnly, faqController.createFaq);
router.put('/faqs/reorder', authenticate, adminOnly, faqController.reorderFaqs);
router.put('/faqs/:id', authenticate, adminOnly, faqController.updateFaq);
router.delete('/faqs/:id', authenticate, adminOnly, faqController.deleteFaq);

// === 이용권(멤버십) 관리 ===
router.get('/membership/plans', authenticate, adminOnly, membershipController.getAdminPlans);
router.post('/membership/plans', authenticate, adminOnly, membershipController.createPlan);
router.put('/membership/plans/reorder', authenticate, adminOnly, membershipController.reorderPlans);
router.put('/membership/plans/:id/toggle', authenticate, adminOnly, membershipController.togglePlan);
router.put('/membership/plans/:id', authenticate, adminOnly, membershipController.updatePlan);
router.delete('/membership/plans/:id', authenticate, adminOnly, membershipController.deletePlan);

// === 알림 관리 ===
router.post('/notifications', authenticate, adminOnly, notificationController.sendNotification);
router.get('/notifications', authenticate, adminOnly, notificationController.getAdminNotifications);
router.get('/notifications/:id', authenticate, adminOnly, notificationController.getAdminNotificationDetail);

// === 커뮤니티 관리 ===
router.get('/community/boards', authenticate, adminOnly, communityController.getBoards);
router.get('/community/posts', authenticate, adminOnly, communityController.getAdminPosts);
router.put('/community/posts/:id/toggle-hide', authenticate, adminOnly, communityController.toggleHidePost);
router.put('/community/posts/:id/toggle-pin', authenticate, adminOnly, communityController.togglePinPost);
router.delete('/community/posts/:id', authenticate, adminOnly, communityController.adminDeletePost);

// === 커뮤니티 댓글 관리 ===
router.get('/community/comments', authenticate, adminOnly, communityController.getAdminComments);
router.put('/community/comments/:id/toggle-hide', authenticate, adminOnly, communityController.toggleHideComment);
router.delete('/community/comments/:id', authenticate, adminOnly, communityController.adminDeleteComment);

// === 커뮤니티 인기태그 관리 ===
router.get('/community/popular-tags', authenticate, adminOnly, communityController.getAllBoardsPopularTags);
router.get('/community/boards/:boardSlug/popular-tags', authenticate, adminOnly, communityController.getAdminPopularTags);
router.put('/community/boards/:boardSlug/popular-tags', authenticate, adminOnly, communityController.updatePopularTags);

// === 문의하기 관리 ===
router.get('/inquiries', authenticate, adminOnly, inquiryController.getAdminInquiries);
router.get('/inquiries/:id', authenticate, adminOnly, inquiryController.getAdminInquiry);
router.put('/inquiries/:id/answer', authenticate, adminOnly, inquiryController.answerInquiry);
router.delete('/inquiries/:id', authenticate, adminOnly, inquiryController.deleteInquiry);

// === 면접 기출 관리 ===
router.get('/interviews', authenticate, adminOnly, interviewController.getAdminInterviews);
router.put('/interviews/:id', authenticate, adminOnly, interviewController.updateInterview);
router.delete('/interviews/:id', authenticate, adminOnly, interviewController.deleteInterview);

// === 실기 기출 관리 ===
router.get('/practical-exams', authenticate, adminOnly, practicalExamController.getAdminPracticalExams);
router.post('/practical-exams', authenticate, adminOnly, practicalExamController.createPracticalExam);
router.put('/practical-exams/:id', authenticate, adminOnly, practicalExamController.updatePracticalExam);
router.delete('/practical-exams/:id', authenticate, adminOnly, practicalExamController.deletePracticalExam);

// === 환불 관리 ===
router.get('/refunds', authenticate, adminOnly, refundController.getAllRefunds.bind(refundController));
router.get('/refunds/:id', authenticate, adminOnly, refundController.getRefundByIdAdmin.bind(refundController));
router.put('/refunds/:id/approve', authenticate, adminOnly, refundController.approveRefund.bind(refundController));
router.put('/refunds/:id/reject', authenticate, adminOnly, refundController.rejectRefund.bind(refundController));

// === 정산 관리 ===
router.get('/settlements', authenticate, adminOnly, settlementController.getAllSettlements.bind(settlementController));
router.get('/settlements/export', authenticate, adminOnly, settlementController.exportSettlements.bind(settlementController));
router.post('/settlements/calculate', authenticate, adminOnly, settlementController.calculateSettlements.bind(settlementController));
router.put('/settlements/:id/confirm', authenticate, adminOnly, settlementController.confirmSettlement.bind(settlementController));
router.put('/settlements/:id/pay', authenticate, adminOnly, settlementController.markAsPaid.bind(settlementController));
router.put('/settlements/:id/hold', authenticate, adminOnly, settlementController.holdSettlement.bind(settlementController));
router.put('/settlements/:id/release', authenticate, adminOnly, settlementController.releaseSettlement.bind(settlementController));

// === 분쟁 처리 ===
router.get('/disputes', authenticate, adminOnly, disputeController.getAllDisputes.bind(disputeController));
router.get('/disputes/calculate/:bookingId', authenticate, adminOnly, disputeController.calculateDisputeAmount.bind(disputeController));
router.get('/disputes/:id', authenticate, adminOnly, disputeController.getDisputeById.bind(disputeController));
router.post('/disputes', authenticate, adminOnly, disputeController.createDispute.bind(disputeController));
router.put('/disputes/:id/resolve', authenticate, adminOnly, disputeController.resolveDispute.bind(disputeController));
router.put('/disputes/:id/reject', authenticate, adminOnly, disputeController.rejectDispute.bind(disputeController));

// === 예약/매칭 관리 ===
router.get('/bookings', authenticate, adminOnly, bookingController.getAllBookings.bind(bookingController));
router.put('/bookings/:id/status', authenticate, adminOnly, bookingController.updateBookingStatus.bind(bookingController));

// === 대학 관리 ===
router.get('/universities', authenticate, adminOnly, universityController.getAdminUniversities);
router.post('/universities', authenticate, adminOnly, universityController.createUniversity);
router.put('/universities/bulk-consulting-count', authenticate, adminOnly, universityController.bulkUpdateConsultingCount);
router.get('/universities/:id', authenticate, adminOnly, universityController.getUniversity);
router.put('/universities/:id', authenticate, adminOnly, universityController.updateUniversity);

// === 클래스 관리 ===
router.get('/classes', authenticate, adminOnly, classController.getAdminClasses.bind(classController));
router.post('/classes', authenticate, adminOnly, classController.adminCreateClass.bind(classController));
router.put('/classes/:id', authenticate, adminOnly, classController.adminUpdateClass.bind(classController));
router.delete('/classes/:id', authenticate, adminOnly, classController.adminDeleteClass.bind(classController));

// === 클래스 상담 신청 관리 ===
router.get('/classes/consulting-requests', authenticate, adminOnly, classController.getAdminConsultingRequests.bind(classController));
router.get('/classes/consulting-requests/:requestId', authenticate, adminOnly, classController.getAdminConsultingRequestById.bind(classController));
router.put('/classes/consulting-requests/:requestId', authenticate, adminOnly, classController.updateConsultingRequestStatus.bind(classController));
router.post('/classes/consulting-requests/:requestId/match', authenticate, adminOnly, classController.matchInstructor.bind(classController));
router.post('/classes/consulting-requests/:requestId/link-order', authenticate, adminOnly, classController.linkOrderToConsultingRequest.bind(classController));
router.delete('/classes/consulting-requests/:requestId', authenticate, adminOnly, classController.deleteConsultingRequest.bind(classController));

// === 클래스 카테고리 관리 ===
router.get('/class-categories', authenticate, adminOnly, classCategoryController.getCategories.bind(classCategoryController));
router.post('/class-categories', authenticate, adminOnly, classCategoryController.createCategory.bind(classCategoryController));
router.put('/class-categories/reorder', authenticate, adminOnly, classCategoryController.reorderCategories.bind(classCategoryController));
router.put('/class-categories/:id', authenticate, adminOnly, classCategoryController.updateCategory.bind(classCategoryController));
router.delete('/class-categories/:id', authenticate, adminOnly, classCategoryController.deleteCategory.bind(classCategoryController));

// === 강사 관리 ===
router.get('/instructors', authenticate, adminOnly, instructorController.getAdminInstructors.bind(instructorController));
router.put('/instructors/main-display', authenticate, adminOnly, instructorController.updateMainDisplayInstructors.bind(instructorController));
router.put('/instructors/:id', authenticate, adminOnly, instructorController.adminUpdateInstructor.bind(instructorController));

// === 통계 ===
router.get('/statistics', authenticate, adminOnly, statisticsController.getStatistics.bind(statisticsController));

// === 감사 로그 ===
router.get('/audit-logs', authenticate, adminOnly, auditLogController.getAuditLogs.bind(auditLogController));
router.get('/audit-logs/:id', authenticate, adminOnly, auditLogController.getLogDetail.bind(auditLogController));
router.post('/audit-logs', authenticate, adminOnly, auditLogController.createLog.bind(auditLogController));

// === 신고 관리 ===
router.get('/reports', authenticate, adminOnly, adminReportController.getReports.bind(adminReportController));
router.get('/reports/:id', authenticate, adminOnly, adminReportController.getReportDetail.bind(adminReportController));
router.put('/reports/:id/review', authenticate, adminOnly, adminReportController.reviewReport.bind(adminReportController));
router.put('/reports/bulk-review', authenticate, adminOnly, adminReportController.bulkReviewReports.bind(adminReportController));

// === 학원 관리 ===
router.get('/academies', authenticate, adminOnly, academyAdminController.getAcademies.bind(academyAdminController));
router.get('/academies/:id', authenticate, adminOnly, academyAdminController.getAcademyDetail.bind(academyAdminController));
router.put('/academies/:id/approve', authenticate, adminOnly, academyAdminController.approveAcademy.bind(academyAdminController));
router.put('/academies/:id/reject', authenticate, adminOnly, academyAdminController.rejectAcademy.bind(academyAdminController));
router.put('/academies/:id/toggle-visibility', authenticate, adminOnly, academyAdminController.toggleVisibility.bind(academyAdminController));

// === 광고 배너 관리 ===
router.get('/ads/banners', authenticate, adminOnly, adBannerController.getAllBanners.bind(adBannerController));
router.post('/ads/banners', authenticate, adminOnly, adBannerController.createBanner.bind(adBannerController));
router.put('/ads/banners/reorder', authenticate, adminOnly, adBannerController.reorderBanners.bind(adBannerController));
router.put('/ads/banners/:id', authenticate, adminOnly, adBannerController.updateBanner.bind(adBannerController));
router.put('/ads/banners/:id/toggle', authenticate, adminOnly, adBannerController.toggleBanner.bind(adBannerController));
router.delete('/ads/banners/:id', authenticate, adminOnly, adBannerController.deleteBanner.bind(adBannerController));

// === 회사소개 페이지 이미지 관리 ===
router.get('/about/images', authenticate, adminOnly, aboutPageController.getAllImages.bind(aboutPageController));
router.post('/about/images', authenticate, adminOnly, aboutPageController.createImage.bind(aboutPageController));
router.put('/about/images/reorder', authenticate, adminOnly, aboutPageController.reorderImages.bind(aboutPageController));
router.put('/about/images/:id', authenticate, adminOnly, aboutPageController.updateImage.bind(aboutPageController));
router.put('/about/images/:id/toggle', authenticate, adminOnly, aboutPageController.toggleImage.bind(aboutPageController));
router.delete('/about/images/:id', authenticate, adminOnly, aboutPageController.deleteImage.bind(aboutPageController));

// === 쿠폰 관리 ===
router.get('/coupons/stats', authenticate, adminOnly, couponAdminController.getCouponStats.bind(couponAdminController));
router.get('/coupons', authenticate, adminOnly, couponAdminController.getCoupons.bind(couponAdminController));
router.get('/coupons/:id', authenticate, adminOnly, couponAdminController.getCouponDetail.bind(couponAdminController));
router.post('/coupons', authenticate, adminOnly, couponAdminController.createCoupon.bind(couponAdminController));
router.put('/coupons/:id', authenticate, adminOnly, couponAdminController.updateCoupon.bind(couponAdminController));
router.put('/coupons/:id/toggle', authenticate, adminOnly, couponAdminController.toggleCoupon.bind(couponAdminController));
router.delete('/coupons/:id', authenticate, adminOnly, couponAdminController.deleteCoupon.bind(couponAdminController));

// === 입시결과(Cutline) 관리 ===
router.get('/cutlines/stats', authenticate, adminOnly, adminCutlineController.getStats.bind(adminCutlineController));
router.get('/cutlines/universities', authenticate, adminOnly, adminCutlineController.getUniversitiesFromCsv.bind(adminCutlineController));
router.get('/cutlines/targets', authenticate, adminOnly, adminCutlineController.getTargets.bind(adminCutlineController));
router.get('/cutlines', authenticate, adminOnly, adminCutlineController.getCutlines.bind(adminCutlineController));
router.post('/cutlines/extract', authenticate, adminOnly, fileUpload.single('file'), adminCutlineController.extractFromFile.bind(adminCutlineController));
router.post('/cutlines/extract-vision', authenticate, adminOnly, fileUpload.single('file'), adminCutlineController.extractWithVision.bind(adminCutlineController));
router.post('/cutlines/extract-and-update', authenticate, adminOnly, fileUpload.single('file'), adminCutlineController.extractAndUpdateCsv.bind(adminCutlineController));
router.post('/cutlines/save', authenticate, adminOnly, adminCutlineController.saveResults.bind(adminCutlineController));
router.post('/cutlines/upload', authenticate, adminOnly, fileUpload.single('file'), adminCutlineController.uploadAndSave.bind(adminCutlineController));
router.put('/cutlines/:id', authenticate, adminOnly, adminCutlineController.updateCutline.bind(adminCutlineController));
router.delete('/cutlines/:id', authenticate, adminOnly, adminCutlineController.deleteCutline.bind(adminCutlineController));

// === 대학 프로필(인재상/평가요소) 관리 ===
router.get('/university-profiles/stats', authenticate, adminOnly, adminUniversityProfileController.getStats.bind(adminUniversityProfileController));
router.get('/university-profiles', authenticate, adminOnly, adminUniversityProfileController.getList.bind(adminUniversityProfileController));
router.get('/university-profiles/:id', authenticate, adminOnly, adminUniversityProfileController.getOne.bind(adminUniversityProfileController));
router.post('/university-profiles', authenticate, adminOnly, adminUniversityProfileController.create.bind(adminUniversityProfileController));
router.put('/university-profiles/:id', authenticate, adminOnly, adminUniversityProfileController.update.bind(adminUniversityProfileController));
router.delete('/university-profiles/:id', authenticate, adminOnly, adminUniversityProfileController.delete.bind(adminUniversityProfileController));
router.post('/university-profiles/extract', authenticate, adminOnly, documentUpload.single('file'), adminUniversityProfileController.extract.bind(adminUniversityProfileController));
router.post('/university-profiles/extract-and-save', authenticate, adminOnly, documentUpload.single('file'), adminUniversityProfileController.extractAndSave.bind(adminUniversityProfileController));
router.post('/university-profiles/save-extracted', authenticate, adminOnly, adminUniversityProfileController.saveExtracted.bind(adminUniversityProfileController));

// === 대학 데이터 통합 관리 ===
router.get('/university-data/stats', authenticate, adminOnly, adminUniversityDataController.getStats.bind(adminUniversityDataController));
router.get('/university-data', authenticate, adminOnly, adminUniversityDataController.getList.bind(adminUniversityDataController));
router.get('/university-data/:universityId', authenticate, adminOnly, adminUniversityDataController.getDetail.bind(adminUniversityDataController));

// === 학과 프로필 관리 (전공가이드북) ===
router.get('/department-profiles/stats', authenticate, adminOnly, adminDepartmentProfileController.getStats.bind(adminDepartmentProfileController));
router.get('/department-profiles/universities', authenticate, adminOnly, adminDepartmentProfileController.getUniversities.bind(adminDepartmentProfileController));
router.get('/department-profiles', authenticate, adminOnly, adminDepartmentProfileController.getList.bind(adminDepartmentProfileController));
router.get('/department-profiles/:id', authenticate, adminOnly, adminDepartmentProfileController.getOne.bind(adminDepartmentProfileController));
router.get('/department-profiles/university/:universityId', authenticate, adminOnly, adminDepartmentProfileController.getByUniversity.bind(adminDepartmentProfileController));
router.post('/department-profiles', authenticate, adminOnly, adminDepartmentProfileController.create.bind(adminDepartmentProfileController));
router.post('/department-profiles/bulk-save', authenticate, adminOnly, adminDepartmentProfileController.bulkSave.bind(adminDepartmentProfileController));
router.post('/department-profiles/extract', authenticate, adminOnly, documentUpload.single('file'), adminDepartmentProfileController.extract.bind(adminDepartmentProfileController));
router.post('/department-profiles/save-extracted', authenticate, adminOnly, adminDepartmentProfileController.saveExtracted.bind(adminDepartmentProfileController));
router.put('/department-profiles/:id', authenticate, adminOnly, adminDepartmentProfileController.update.bind(adminDepartmentProfileController));
router.delete('/department-profiles/:id', authenticate, adminOnly, adminDepartmentProfileController.delete.bind(adminDepartmentProfileController));

// === 컨설팅 주문 관리 ===
router.get('/consulting-orders/stats', authenticate, adminOnly, consultingOrderAdminController.getOrderStats.bind(consultingOrderAdminController));
router.get('/consulting-orders', authenticate, adminOnly, consultingOrderAdminController.getConsultingOrders.bind(consultingOrderAdminController));
router.get('/consulting-orders/:id', authenticate, adminOnly, consultingOrderAdminController.getConsultingOrderById.bind(consultingOrderAdminController));
router.put('/consulting-orders/:id/status', authenticate, adminOnly, consultingOrderAdminController.updateOrderStatus.bind(consultingOrderAdminController));
router.post('/consulting-orders/:id/assign-instructor', authenticate, adminOnly, consultingOrderAdminController.assignInstructor.bind(consultingOrderAdminController));

// === 합격생 생기부 데이터 관리 ===
router.get('/admitted-students/stats', authenticate, adminOnly, adminAdmittedStudentController.getStats.bind(adminAdmittedStudentController));
router.get('/admitted-students/average', authenticate, adminOnly, adminAdmittedStudentController.getAverage.bind(adminAdmittedStudentController));
router.get('/admitted-students', authenticate, adminOnly, adminAdmittedStudentController.getList.bind(adminAdmittedStudentController));
router.get('/admitted-students/:id', authenticate, adminOnly, adminAdmittedStudentController.getOne.bind(adminAdmittedStudentController));
router.post('/admitted-students', authenticate, adminOnly, adminAdmittedStudentController.create.bind(adminAdmittedStudentController));
router.put('/admitted-students/:id', authenticate, adminOnly, adminAdmittedStudentController.update.bind(adminAdmittedStudentController));
router.delete('/admitted-students/:id', authenticate, adminOnly, adminAdmittedStudentController.delete.bind(adminAdmittedStudentController));

// === 수능 등급컷 관리 ===
router.get('/suneung-cutoffs', authenticate, adminOnly, suneungCutoffController.getAdminCutoffs);
router.post('/suneung-cutoffs', authenticate, adminOnly, suneungCutoffController.createCutoff);
router.post('/suneung-cutoffs/bulk', authenticate, adminOnly, suneungCutoffController.bulkCreateCutoffs);
router.put('/suneung-cutoffs/:id', authenticate, adminOnly, suneungCutoffController.updateCutoff);
router.delete('/suneung-cutoffs/:id', authenticate, adminOnly, suneungCutoffController.deleteCutoff);

// === 대학별 환산설정 관리 ===
router.get('/score-conversions', authenticate, adminOnly, scoreConversionController.getAdminConversions);
router.post('/score-conversions', authenticate, adminOnly, scoreConversionController.createConversion);
router.post('/score-conversions/init', authenticate, adminOnly, scoreConversionController.initConversionTypes);
router.post('/score-conversions/extract', authenticate, adminOnly, documentUpload.single('file'), scoreConversionController.extractConversion);
router.post('/score-conversions/extract-and-save', authenticate, adminOnly, documentUpload.single('file'), scoreConversionController.extractAndSave);
router.post('/score-conversions/save-extracted', authenticate, adminOnly, scoreConversionController.saveExtracted);
router.put('/score-conversions/:id', authenticate, adminOnly, scoreConversionController.updateConversion);
router.delete('/score-conversions/:id', authenticate, adminOnly, scoreConversionController.deleteConversion);

// === 수시 성적 반영 방법 관리 (GradeReflection) ===
router.get('/grade-reflections/stats', authenticate, adminOnly, adminGradeReflectionController.getStats);
router.get('/grade-reflections/universities', authenticate, adminOnly, adminGradeReflectionController.getUniversities);
router.get('/grade-reflections/years', authenticate, adminOnly, adminGradeReflectionController.getYears);
router.get('/grade-reflections', authenticate, adminOnly, adminGradeReflectionController.getList);
router.get('/grade-reflections/:id', authenticate, adminOnly, adminGradeReflectionController.getOne);
router.post('/grade-reflections', authenticate, adminOnly, adminGradeReflectionController.create);
router.put('/grade-reflections/:id', authenticate, adminOnly, adminGradeReflectionController.update);
router.delete('/grade-reflections/:id', authenticate, adminOnly, adminGradeReflectionController.delete);

module.exports = router;
