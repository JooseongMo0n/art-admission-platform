/**
 * 클래스 라우트
 */
const express = require('express');
const router = express.Router();
const classController = require('../controllers/class.controller');
const { authenticate, optionalAuth } = require('../middleware/auth.middleware');

// 공개 라우트
router.get('/categories', classController.getCategories.bind(classController));
router.get('/main', optionalAuth, classController.getMainClasses.bind(classController));
router.get('/my-likes', authenticate, classController.getMyLikedClasses.bind(classController));
router.get('/', optionalAuth, classController.getClasses.bind(classController));
router.get('/:id', classController.getClassById.bind(classController));
router.get('/:id/instructors', classController.getClassInstructors.bind(classController));

// 찜하기 (인증 필요)
router.post('/:id/like', authenticate, classController.likeClass.bind(classController));
router.delete('/:id/like', authenticate, classController.unlikeClass.bind(classController));

// 상담 신청 (인증 선택적)
router.post('/:id/consulting-request', optionalAuth, classController.createConsultingRequest.bind(classController));

// 인증 필요 라우트 (강사)
router.post('/', authenticate, classController.createClass.bind(classController));
router.put('/:id', authenticate, classController.updateClass.bind(classController));
router.delete('/:id', authenticate, classController.deleteClass.bind(classController));

module.exports = router;
