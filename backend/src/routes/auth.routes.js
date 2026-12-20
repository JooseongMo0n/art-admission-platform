const express = require('express');
const router = express.Router();
const authController = require('../controllers/auth.controller');
const devAuthController = require('../controllers/devAuth.controller');
const { authMiddleware } = require('../middleware/auth.middleware');

/**
 * @route   GET /api/v1/auth/dev-login
 * @desc    개발용 빠른 로그인 (개발 환경에서만 작동)
 * @access  Public
 * @query   { email: string }
 */
router.get('/dev-login', devAuthController.devLogin.bind(devAuthController));

/**
 * @route   GET /api/v1/auth/dev-accounts
 * @desc    테스트 계정 목록 조회 (개발 환경에서만 작동)
 * @access  Public
 */
router.get('/dev-accounts', devAuthController.getDevAccounts.bind(devAuthController));

/**
 * @route   POST /api/v1/auth/sns-login/kakao
 * @desc    카카오 소셜 로그인
 * @access  Public
 * @body    { code: string }
 */
router.post('/sns-login/kakao', authController.kakaoLogin.bind(authController));

/**
 * @route   POST /api/v1/auth/sns-login/naver
 * @desc    네이버 소셜 로그인
 * @access  Public
 * @body    { code: string, state: string }
 */
router.post('/sns-login/naver', authController.naverLogin.bind(authController));

/**
 * @route   POST /api/v1/auth/sns-login/google
 * @desc    구글 소셜 로그인
 * @access  Public
 * @body    { code: string }
 */
router.post('/sns-login/google', authController.googleLogin.bind(authController));

/**
 * @route   POST /api/v1/auth/refresh-token
 * @desc    Access Token 갱신
 * @access  Public (쿠키에서 refreshToken 사용)
 */
router.post('/refresh-token', authController.refreshToken.bind(authController));

/**
 * @route   POST /api/v1/auth/logout
 * @desc    로그아웃 (쿠키 삭제)
 * @access  Public
 */
router.post('/logout', authController.logout.bind(authController));

/**
 * @route   GET /api/v1/auth/me
 * @desc    현재 로그인한 사용자 정보 조회
 * @access  Private (Bearer Token 필요)
 */
router.get('/me', authMiddleware, authController.getMe.bind(authController));

/**
 * @route   PUT /api/v1/auth/profile
 * @desc    사용자 프로필 업데이트 (회원가입 완료)
 * @access  Private (Bearer Token 필요)
 * @body    { role?: 'student' | 'teacher' | 'academy', nickname?: string }
 */
router.put('/profile', authMiddleware, authController.updateProfile.bind(authController));

/**
 * @route   GET /api/v1/auth/me/posts
 * @desc    내가 쓴 자유게시판 글 조회
 * @access  Private (Bearer Token 필요)
 */
router.get('/me/posts', authMiddleware, authController.getMyPosts.bind(authController));

/**
 * @route   GET /api/v1/auth/me/inquiries
 * @desc    내가 쓴 문의하기 글 조회
 * @access  Private (Bearer Token 필요)
 */
router.get('/me/inquiries', authMiddleware, authController.getMyInquiries.bind(authController));

/**
 * @route   GET /api/v1/auth/me/success-stories
 * @desc    내가 쓴 합격후기 글 조회
 * @access  Private (Bearer Token 필요)
 */
router.get('/me/success-stories', authMiddleware, authController.getMySuccessStories.bind(authController));

module.exports = router;
