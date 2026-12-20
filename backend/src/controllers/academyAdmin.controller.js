/**
 * 관리자용 학원 관리 컨트롤러
 * 학원 승인/거절, 목록 조회 등
 */
const { success, error } = require('../utils/response');
const logger = require('../utils/logger');
const prisma = require('../utils/prisma');

class AcademyAdminController {
  /**
   * GET /api/v1/admin/academies
   * 학원 목록 조회 (승인 대기, 승인됨, 거절됨 필터)
   */
  async getAcademies(req, res) {
    try {
      const {
        page = 1,
        limit = 20,
        status, // pending, approved, rejected
        search,
        hasPurchased // true, false
      } = req.query;

      const where = {};

      if (status) {
        where.approvalStatus = status;
      }

      if (hasPurchased === 'true') {
        where.hasPurchasedPlan = true;
      } else if (hasPurchased === 'false') {
        where.hasPurchasedPlan = false;
      }

      if (search) {
        where.OR = [
          { name: { contains: search, mode: 'insensitive' } },
          { user: { name: { contains: search, mode: 'insensitive' } } },
          { user: { email: { contains: search, mode: 'insensitive' } } }
        ];
      }

      const [academies, total] = await Promise.all([
        prisma.academy.findMany({
          where,
          include: {
            user: {
              select: {
                id: true,
                name: true,
                email: true,
                phone: true,
                createdAt: true
              }
            },
            _count: {
              select: {
                students: true,
                coupons: true
              }
            }
          },
          orderBy: { createdAt: 'desc' },
          skip: (parseInt(page) - 1) * parseInt(limit),
          take: parseInt(limit)
        }),
        prisma.academy.count({ where })
      ]);

      // 승인 대기 건수
      const pendingCount = await prisma.academy.count({
        where: { approvalStatus: 'pending', hasPurchasedPlan: true }
      });

      return success(res, {
        academies: academies.map(academy => ({
          id: academy.id,
          userId: academy.userId,
          name: academy.name,
          businessNumber: academy.businessNumber,
          address: academy.address,
          contactPhone: academy.contactPhone,
          approvalStatus: academy.approvalStatus,
          hasPurchasedPlan: academy.hasPurchasedPlan,
          isDetailPublic: academy.isDetailPublic,
          approvedAt: academy.approvedAt,
          rejectedReason: academy.rejectedReason,
          createdAt: academy.createdAt,
          user: academy.user,
          studentCount: academy._count.students,
          couponCount: academy._count.coupons
        })),
        stats: {
          pendingCount
        },
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          totalPages: Math.ceil(total / parseInt(limit))
        }
      }, '학원 목록 조회 성공');
    } catch (err) {
      logger.error('Get academies error:', { message: err.message });
      return error(res, '학원 목록 조회 중 오류가 발생했습니다.', 500);
    }
  }

  /**
   * GET /api/v1/admin/academies/:id
   * 학원 상세 조회
   */
  async getAcademyDetail(req, res) {
    try {
      const { id } = req.params;

      const academy = await prisma.academy.findUnique({
        where: { id: parseInt(id) },
        include: {
          user: {
            select: {
              id: true,
              name: true,
              email: true,
              phone: true,
              profileImageUrl: true,
              createdAt: true,
              orders: {
                where: { status: 'paid' },
                take: 10,
                orderBy: { createdAt: 'desc' },
                select: {
                  id: true,
                  totalAmount: true,
                  finalAmount: true,
                  status: true,
                  createdAt: true
                }
              },
              usageCredits: {
                take: 10,
                orderBy: { createdAt: 'desc' },
                select: {
                  id: true,
                  productName: true,
                  totalCount: true,
                  remainingCount: true,
                  expiresAt: true
                }
              }
            }
          },
          students: {
            take: 20,
            include: {
              student: {
                select: {
                  id: true,
                  user: {
                    select: {
                      name: true,
                      email: true
                    }
                  }
                }
              }
            }
          },
          coupons: {
            take: 10,
            orderBy: { createdAt: 'desc' }
          }
        }
      });

      if (!academy) {
        return error(res, '학원을 찾을 수 없습니다.', 404);
      }

      return success(res, academy, '학원 상세 조회 성공');
    } catch (err) {
      logger.error('Get academy detail error:', { message: err.message });
      return error(res, '학원 상세 조회 중 오류가 발생했습니다.', 500);
    }
  }

  /**
   * PUT /api/v1/admin/academies/:id/approve
   * 학원 승인
   */
  async approveAcademy(req, res) {
    try {
      const { id } = req.params;
      const adminId = req.user.userId;

      const academy = await prisma.academy.findUnique({
        where: { id: parseInt(id) },
        include: { user: true }
      });

      if (!academy) {
        return error(res, '학원을 찾을 수 없습니다.', 404);
      }

      if (!academy.hasPurchasedPlan) {
        return error(res, '이용권을 구매한 학원만 승인할 수 있습니다.', 400);
      }

      if (academy.approvalStatus === 'approved') {
        return error(res, '이미 승인된 학원입니다.', 400);
      }

      const updatedAcademy = await prisma.academy.update({
        where: { id: parseInt(id) },
        data: {
          approvalStatus: 'approved',
          approvedAt: new Date(),
          approvedBy: adminId,
          rejectedReason: null
        }
      });

      // 관리자 로그 기록
      await prisma.adminLog.create({
        data: {
          adminId,
          action: 'ACADEMY_APPROVED',
          targetType: 'Academy',
          targetId: id.toString(),
          details: { academyName: academy.name, userId: academy.userId }
        }
      });

      // 알림 발송 (선택적)
      try {
        await prisma.notification.create({
          data: {
            userId: academy.userId,
            type: 'system',
            title: '학원 승인 완료',
            content: `${academy.name} 학원이 승인되었습니다. 이제 상세페이지를 등록할 수 있습니다.`
          }
        });
      } catch (notifErr) {
        logger.warn('Failed to send approval notification:', notifErr.message);
      }

      logger.info(`Academy approved: ${academy.name} (ID: ${id}) by admin ${adminId}`);

      return success(res, {
        id: updatedAcademy.id,
        name: updatedAcademy.name,
        approvalStatus: updatedAcademy.approvalStatus,
        approvedAt: updatedAcademy.approvedAt
      }, '학원이 승인되었습니다.');
    } catch (err) {
      logger.error('Approve academy error:', { message: err.message });
      return error(res, '학원 승인 중 오류가 발생했습니다.', 500);
    }
  }

  /**
   * PUT /api/v1/admin/academies/:id/reject
   * 학원 거절
   */
  async rejectAcademy(req, res) {
    try {
      const { id } = req.params;
      const { reason } = req.body;
      const adminId = req.user.userId;

      if (!reason || reason.trim().length === 0) {
        return error(res, '거절 사유를 입력해주세요.', 400);
      }

      const academy = await prisma.academy.findUnique({
        where: { id: parseInt(id) },
        include: { user: true }
      });

      if (!academy) {
        return error(res, '학원을 찾을 수 없습니다.', 404);
      }

      const updatedAcademy = await prisma.academy.update({
        where: { id: parseInt(id) },
        data: {
          approvalStatus: 'rejected',
          rejectedReason: reason,
          approvedAt: null,
          approvedBy: null,
          isDetailPublic: false // 거절 시 상세페이지 비공개
        }
      });

      // 관리자 로그 기록
      await prisma.adminLog.create({
        data: {
          adminId,
          action: 'ACADEMY_REJECTED',
          targetType: 'Academy',
          targetId: id.toString(),
          details: { academyName: academy.name, reason }
        }
      });

      // 알림 발송
      try {
        await prisma.notification.create({
          data: {
            userId: academy.userId,
            type: 'system',
            title: '학원 승인 거절',
            content: `${academy.name} 학원 승인이 거절되었습니다. 사유: ${reason}`
          }
        });
      } catch (notifErr) {
        logger.warn('Failed to send rejection notification:', notifErr.message);
      }

      logger.info(`Academy rejected: ${academy.name} (ID: ${id}) by admin ${adminId}`);

      return success(res, {
        id: updatedAcademy.id,
        name: updatedAcademy.name,
        approvalStatus: updatedAcademy.approvalStatus,
        rejectedReason: updatedAcademy.rejectedReason
      }, '학원 승인이 거절되었습니다.');
    } catch (err) {
      logger.error('Reject academy error:', { message: err.message });
      return error(res, '학원 거절 중 오류가 발생했습니다.', 500);
    }
  }

  /**
   * PUT /api/v1/admin/academies/:id/toggle-visibility
   * 학원 상세페이지 공개/비공개 토글
   */
  async toggleVisibility(req, res) {
    try {
      const { id } = req.params;
      const adminId = req.user.userId;

      const academy = await prisma.academy.findUnique({
        where: { id: parseInt(id) }
      });

      if (!academy) {
        return error(res, '학원을 찾을 수 없습니다.', 404);
      }

      if (academy.approvalStatus !== 'approved') {
        return error(res, '승인된 학원만 공개 설정을 변경할 수 있습니다.', 400);
      }

      const updatedAcademy = await prisma.academy.update({
        where: { id: parseInt(id) },
        data: {
          isDetailPublic: !academy.isDetailPublic
        }
      });

      // 관리자 로그 기록
      await prisma.adminLog.create({
        data: {
          adminId,
          action: updatedAcademy.isDetailPublic ? 'ACADEMY_PUBLISHED' : 'ACADEMY_UNPUBLISHED',
          targetType: 'Academy',
          targetId: id.toString(),
          details: { academyName: academy.name }
        }
      });

      return success(res, {
        id: updatedAcademy.id,
        isDetailPublic: updatedAcademy.isDetailPublic
      }, `학원 상세페이지가 ${updatedAcademy.isDetailPublic ? '공개' : '비공개'}되었습니다.`);
    } catch (err) {
      logger.error('Toggle academy visibility error:', { message: err.message });
      return error(res, '공개 설정 변경 중 오류가 발생했습니다.', 500);
    }
  }
}

module.exports = new AcademyAdminController();
