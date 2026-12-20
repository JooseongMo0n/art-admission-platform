/**
 * 콘텐츠 신고 컨트롤러
 * 사용자가 게시글/댓글을 신고하는 API
 */
const { success, error } = require('../utils/response');
const prisma = require('../utils/prisma');

class ReportController {
  /**
   * POST /api/v1/community/posts/:id/report
   * 게시글 신고
   */
  async reportPost(req, res) {
    try {
      const userId = req.user.userId;
      const postId = parseInt(req.params.id);
      const { reason, description } = req.body;

      if (!reason) {
        return error(res, '신고 사유를 선택해주세요.', 400);
      }

      // 게시글 존재 확인
      const post = await prisma.communityPost.findUnique({
        where: { id: postId }
      });

      if (!post) {
        return error(res, '게시글을 찾을 수 없습니다.', 404);
      }

      // 자신의 게시글은 신고 불가
      if (post.authorId === userId) {
        return error(res, '자신의 게시글은 신고할 수 없습니다.', 400);
      }

      // 중복 신고 확인
      const existingReport = await prisma.contentReport.findFirst({
        where: {
          reporterId: userId,
          contentType: 'post',
          contentId: postId,
          status: 'pending'
        }
      });

      if (existingReport) {
        return error(res, '이미 신고한 게시글입니다.', 400);
      }

      // 신고 생성
      const report = await prisma.contentReport.create({
        data: {
          reporterId: userId,
          contentType: 'post',
          contentId: postId,
          reason,
          description: description || null
        }
      });

      return success(res, { reportId: report.id }, '신고가 접수되었습니다.', 201);
    } catch (err) {
      console.error('Report post error:', err);
      return error(res, '신고 처리 중 오류가 발생했습니다.', 500);
    }
  }

  /**
   * POST /api/v1/community/comments/:id/report
   * 댓글 신고
   */
  async reportComment(req, res) {
    try {
      const userId = req.user.userId;
      const commentId = parseInt(req.params.id);
      const { reason, description } = req.body;

      if (!reason) {
        return error(res, '신고 사유를 선택해주세요.', 400);
      }

      // 댓글 존재 확인
      const comment = await prisma.communityComment.findUnique({
        where: { id: commentId }
      });

      if (!comment) {
        return error(res, '댓글을 찾을 수 없습니다.', 404);
      }

      // 자신의 댓글은 신고 불가
      if (comment.authorId === userId) {
        return error(res, '자신의 댓글은 신고할 수 없습니다.', 400);
      }

      // 중복 신고 확인
      const existingReport = await prisma.contentReport.findFirst({
        where: {
          reporterId: userId,
          contentType: 'comment',
          contentId: commentId,
          status: 'pending'
        }
      });

      if (existingReport) {
        return error(res, '이미 신고한 댓글입니다.', 400);
      }

      // 신고 생성
      const report = await prisma.contentReport.create({
        data: {
          reporterId: userId,
          contentType: 'comment',
          contentId: commentId,
          reason,
          description: description || null
        }
      });

      return success(res, { reportId: report.id }, '신고가 접수되었습니다.', 201);
    } catch (err) {
      console.error('Report comment error:', err);
      return error(res, '신고 처리 중 오류가 발생했습니다.', 500);
    }
  }

  /**
   * GET /api/v1/community/reports/my
   * 내 신고 내역 조회
   */
  async getMyReports(req, res) {
    try {
      const userId = req.user.userId;
      const { page = 1, limit = 10 } = req.query;

      const [reports, total] = await Promise.all([
        prisma.contentReport.findMany({
          where: { reporterId: userId },
          orderBy: { createdAt: 'desc' },
          skip: (parseInt(page) - 1) * parseInt(limit),
          take: parseInt(limit)
        }),
        prisma.contentReport.count({
          where: { reporterId: userId }
        })
      ]);

      // 콘텐츠 정보 추가
      const reportsWithContent = await Promise.all(
        reports.map(async (report) => {
          let content = null;
          if (report.contentType === 'post') {
            const post = await prisma.communityPost.findUnique({
              where: { id: report.contentId },
              select: { id: true, title: true, isHidden: true }
            });
            content = post;
          } else if (report.contentType === 'comment') {
            const comment = await prisma.communityComment.findUnique({
              where: { id: report.contentId },
              select: { id: true, content: true, isHidden: true }
            });
            content = comment;
          }
          return { ...report, content };
        })
      );

      return success(res, {
        reports: reportsWithContent,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          totalPages: Math.ceil(total / parseInt(limit))
        }
      }, '신고 내역 조회 성공');
    } catch (err) {
      console.error('Get my reports error:', err);
      return error(res, '신고 내역 조회 중 오류가 발생했습니다.', 500);
    }
  }
}

module.exports = new ReportController();
