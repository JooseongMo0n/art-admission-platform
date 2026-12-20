const express = require('express');
const router = express.Router();
const communityController = require('../controllers/community.controller');
const reportController = require('../controllers/report.controller');
const { authenticate, optionalAuth } = require('../middleware/auth.middleware');
const { communityUpload } = require('../config/s3.config');

/**
 * 커뮤니티 API 라우트
 *
 * 게시판 슬러그:
 * - free-board: 자유게시판
 * - success-stories: 합격후기
 */

// === 게시판 정보 ===
// 게시판 목록 조회 (공개)
router.get('/boards', communityController.getBoards);

// === 댓글 (와일드카드 라우트보다 먼저 정의해야 함) ===
// 댓글 좋아요 토글 (인증 필요)
router.post('/comments/:id/like', authenticate, communityController.toggleCommentLike);

// 댓글 삭제 (인증 필요)
router.delete('/comments/:commentId', authenticate, communityController.deleteComment);

// 댓글 신고 (인증 필요)
router.post('/comments/:id/report', authenticate, reportController.reportComment);

// === 게시글 ===
// 인기 태그 조회 (공개) - 게시글 목록 조회보다 먼저 정의해야 함
router.get('/:boardSlug/popular-tags', communityController.getPopularTags);

// 게시글 목록 조회 (공개, 로그인 시 좋아요 여부 포함)
router.get('/:boardSlug', optionalAuth, communityController.getPosts);

// 게시글 상세 조회 (공개, 로그인 시 좋아요 여부 포함)
router.get('/:boardSlug/:id', optionalAuth, communityController.getPost);

// 게시글 작성 (인증 필요)
router.post('/:boardSlug', authenticate, communityUpload.single('file'), communityController.createPost);

// 게시글 수정 (인증 필요)
router.put('/:boardSlug/:id', authenticate, communityUpload.single('file'), communityController.updatePost);

// 게시글 삭제 (인증 필요)
router.delete('/:boardSlug/:id', authenticate, communityController.deletePost);

// === 좋아요 ===
// 게시글 좋아요 토글 (인증 필요)
router.post('/:boardSlug/:id/like', authenticate, communityController.toggleLike);

// === 댓글 ===
// 댓글 목록 조회 (공개, 로그인 시 좋아요 여부 포함)
router.get('/:boardSlug/:id/comments', optionalAuth, communityController.getComments);

// 댓글 작성 (인증 필요)
router.post('/:boardSlug/:id/comments', authenticate, communityController.createComment);

// === 신고 ===
// 게시글 신고 (인증 필요)
router.post('/posts/:id/report', authenticate, reportController.reportPost);

// 내 신고 내역 조회 (인증 필요)
router.get('/reports/my', authenticate, reportController.getMyReports);

module.exports = router;
