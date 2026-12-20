/**
 * 관리자 신고 관리 컨트롤러
 * 신고된 콘텐츠 관리
 */
const { success, error } = require('../utils/response');
const prisma = require('../utils/prisma');

class AdminReportController {
  /**
   * GET /api/v1/admin/reports
   * 신고 목록 조회
   */
  async getReports(req, res) {
    try {
      const {
        page = 1,
        limit = 20,
        status,
        contentType,
        search,
        boardSlug
      } = req.query;

      const where = {};

      // 상태 필터
      if (status) {
        where.status = status;
      }

      // 콘텐츠 유형 필터
      if (contentType) {
        where.contentType = contentType;
      }

      // 게시판 필터 - 해당 게시판의 게시글/댓글에 대한 신고만 필터링
      let boardId = null;
      if (boardSlug) {
        const board = await prisma.communityBoard.findUnique({
          where: { slug: boardSlug }
        });
        if (board) {
          boardId = board.id;
        }
      }

      const [reports, total, pendingCount] = await Promise.all([
        prisma.contentReport.findMany({
          where,
          include: {
            reporter: {
              select: {
                id: true,
                name: true,
                nickname: true,
                email: true
              }
            },
            reviewer: {
              select: {
                id: true,
                name: true
              }
            }
          },
          orderBy: { createdAt: 'desc' },
          skip: (parseInt(page) - 1) * parseInt(limit),
          take: parseInt(limit)
        }),
        prisma.contentReport.count({ where }),
        prisma.contentReport.count({ where: { status: 'pending' } })
      ]);

      // 콘텐츠 정보 추가
      const reportsWithContent = await Promise.all(
        reports.map(async (report) => {
          let content = null;
          let author = null;
          let contentBoardId = null;

          if (report.contentType === 'post') {
            const post = await prisma.communityPost.findUnique({
              where: { id: report.contentId },
              select: {
                id: true,
                title: true,
                content: true,
                isHidden: true,
                createdAt: true,
                boardId: true,
                board: {
                  select: { id: true, name: true, slug: true }
                },
                author: {
                  select: { id: true, name: true, nickname: true }
                }
              }
            });
            if (post) {
              content = {
                id: post.id,
                title: post.title,
                preview: post.content?.substring(0, 100),
                isHidden: post.isHidden,
                createdAt: post.createdAt,
                board: post.board
              };
              author = post.author;
              contentBoardId = post.boardId;
            }
          } else if (report.contentType === 'comment') {
            const comment = await prisma.communityComment.findUnique({
              where: { id: report.contentId },
              select: {
                id: true,
                content: true,
                isHidden: true,
                createdAt: true,
                post: {
                  select: {
                    boardId: true,
                    board: { select: { id: true, name: true, slug: true } }
                  }
                },
                author: {
                  select: { id: true, name: true, nickname: true }
                }
              }
            });
            if (comment) {
              content = {
                id: comment.id,
                preview: comment.content?.substring(0, 100),
                isHidden: comment.isHidden,
                createdAt: comment.createdAt,
                board: comment.post?.board
              };
              author = comment.author;
              contentBoardId = comment.post?.boardId;
            }
          }

          return {
            ...report,
            content,
            contentAuthor: author,
            contentBoardId
          };
        })
      );

      // 게시판 필터 적용
      let filteredReports = reportsWithContent;
      if (boardId) {
        filteredReports = reportsWithContent.filter(r => r.contentBoardId === boardId);
      }

      return success(res, {
        reports: filteredReports,
        stats: {
          pendingCount
        },
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          totalPages: Math.ceil(total / parseInt(limit))
        }
      }, '신고 목록 조회 성공');
    } catch (err) {
      console.error('Get reports error:', err);
      return error(res, '신고 목록 조회 중 오류가 발생했습니다.', 500);
    }
  }

  /**
   * GET /api/v1/admin/reports/:id
   * 신고 상세 조회
   */
  async getReportDetail(req, res) {
    try {
      const { id } = req.params;

      const report = await prisma.contentReport.findUnique({
        where: { id: parseInt(id) },
        include: {
          reporter: {
            select: {
              id: true,
              name: true,
              nickname: true,
              email: true
            }
          },
          reviewer: {
            select: {
              id: true,
              name: true
            }
          }
        }
      });

      if (!report) {
        return error(res, '신고를 찾을 수 없습니다.', 404);
      }

      // 콘텐츠 상세 정보
      let content = null;
      let author = null;

      if (report.contentType === 'post') {
        const post = await prisma.communityPost.findUnique({
          where: { id: report.contentId },
          include: {
            author: {
              select: { id: true, name: true, nickname: true, email: true }
            },
            board: {
              select: { id: true, name: true, slug: true }
            }
          }
        });
        content = post;
        author = post?.author;
      } else if (report.contentType === 'comment') {
        const comment = await prisma.communityComment.findUnique({
          where: { id: report.contentId },
          include: {
            author: {
              select: { id: true, name: true, nickname: true, email: true }
            },
            post: {
              select: { id: true, title: true }
            }
          }
        });
        content = comment;
        author = comment?.author;
      }

      // 해당 콘텐츠의 다른 신고들
      const relatedReports = await prisma.contentReport.findMany({
        where: {
          contentType: report.contentType,
          contentId: report.contentId,
          id: { not: report.id }
        },
        select: {
          id: true,
          reason: true,
          status: true,
          createdAt: true,
          reporter: {
            select: { nickname: true }
          }
        },
        orderBy: { createdAt: 'desc' }
      });

      return success(res, {
        report,
        content,
        contentAuthor: author,
        relatedReports
      }, '신고 상세 조회 성공');
    } catch (err) {
      console.error('Get report detail error:', err);
      return error(res, '신고 상세 조회 중 오류가 발생했습니다.', 500);
    }
  }

  /**
   * PUT /api/v1/admin/reports/:id/review
   * 신고 처리 (검토 완료)
   */
  async reviewReport(req, res) {
    try {
      const adminId = req.user.userId;
      const { id } = req.params;
      const { status, reviewNote, hideContent } = req.body;

      if (!status || !['reviewed', 'dismissed', 'actioned'].includes(status)) {
        return error(res, '유효한 처리 상태를 선택해주세요.', 400);
      }

      const report = await prisma.contentReport.findUnique({
        where: { id: parseInt(id) }
      });

      if (!report) {
        return error(res, '신고를 찾을 수 없습니다.', 404);
      }

      // 트랜잭션으로 처리
      const result = await prisma.$transaction(async (tx) => {
        // 신고 상태 업데이트
        const updatedReport = await tx.contentReport.update({
          where: { id: parseInt(id) },
          data: {
            status,
            reviewedBy: adminId,
            reviewedAt: new Date(),
            reviewNote: reviewNote || null
          }
        });

        // 조치 필요 시 콘텐츠 숨기기
        if (hideContent && status === 'actioned') {
          if (report.contentType === 'post') {
            await tx.communityPost.update({
              where: { id: report.contentId },
              data: { isHidden: true }
            });
          } else if (report.contentType === 'comment') {
            await tx.communityComment.update({
              where: { id: report.contentId },
              data: { isHidden: true }
            });
          }
        }

        // 관리자 로그 기록
        await tx.adminLog.create({
          data: {
            adminId,
            action: `신고 처리: ${status}`,
            targetType: 'ContentReport',
            targetId: String(id),
            description: `${report.contentType} ID ${report.contentId} 신고 처리`,
            details: { status, hideContent, reviewNote }
          }
        });

        return updatedReport;
      });

      return success(res, result, '신고가 처리되었습니다.');
    } catch (err) {
      console.error('Review report error:', err);
      return error(res, '신고 처리 중 오류가 발생했습니다.', 500);
    }
  }

  /**
   * PUT /api/v1/admin/reports/bulk-review
   * 신고 일괄 처리
   */
  async bulkReviewReports(req, res) {
    try {
      const adminId = req.user.userId;
      const { reportIds, status, reviewNote } = req.body;

      if (!reportIds || !Array.isArray(reportIds) || reportIds.length === 0) {
        return error(res, '처리할 신고를 선택해주세요.', 400);
      }

      if (!status || !['reviewed', 'dismissed', 'actioned'].includes(status)) {
        return error(res, '유효한 처리 상태를 선택해주세요.', 400);
      }

      const result = await prisma.$transaction(async (tx) => {
        // 신고 일괄 업데이트
        const updated = await tx.contentReport.updateMany({
          where: { id: { in: reportIds.map(id => parseInt(id)) } },
          data: {
            status,
            reviewedBy: adminId,
            reviewedAt: new Date(),
            reviewNote: reviewNote || null
          }
        });

        // 관리자 로그 기록
        await tx.adminLog.create({
          data: {
            adminId,
            action: `신고 일괄 처리: ${status}`,
            targetType: 'ContentReport',
            targetId: reportIds.join(','),
            description: `${reportIds.length}건의 신고 일괄 처리`
          }
        });

        return updated;
      });

      return success(res, { count: result.count }, `${result.count}건의 신고가 처리되었습니다.`);
    } catch (err) {
      console.error('Bulk review reports error:', err);
      return error(res, '신고 일괄 처리 중 오류가 발생했습니다.', 500);
    }
  }
}

module.exports = new AdminReportController();
