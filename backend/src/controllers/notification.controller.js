const prisma = require('../utils/prisma');
const { success, error } = require('../utils/response');
const { emitToUser } = require('../socket');

/**
 * 알림 컨트롤러
 */
const notificationController = {
  // ========== 사용자용 API ==========

  /**
   * 내 알림 목록 조회
   * GET /api/v1/notifications
   */
  async getMyNotifications(req, res) {
    try {
      const userId = req.user.userId;
      const { page = 1, limit = 20, type, isRead } = req.query;
      const skip = (parseInt(page) - 1) * parseInt(limit);

      const where = { userId };

      // 타입 필터
      if (type) {
        where.type = type;
      }

      // 읽음 상태 필터
      if (isRead !== undefined) {
        where.isRead = isRead === 'true';
      }

      const [notifications, total] = await Promise.all([
        prisma.notification.findMany({
          where,
          orderBy: { createdAt: 'desc' },
          skip,
          take: parseInt(limit),
          select: {
            id: true,
            type: true,
            title: true,
            content: true,
            linkUrl: true,
            isRead: true,
            readAt: true,
            createdAt: true
          }
        }),
        prisma.notification.count({ where })
      ]);

      return success(res, {
        notifications,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          totalPages: Math.ceil(total / parseInt(limit))
        }
      });
    } catch (err) {
      console.error('getMyNotifications error:', err);
      return error(res, '서버 오류가 발생했습니다.', 500, 'SERVER_ERROR');
    }
  },

  /**
   * 읽지 않은 알림 개수 조회
   * GET /api/v1/notifications/unread-count
   */
  async getUnreadCount(req, res) {
    try {
      const userId = req.user.userId;

      const count = await prisma.notification.count({
        where: {
          userId,
          isRead: false
        }
      });

      return success(res, { unreadCount: count });
    } catch (err) {
      console.error('getUnreadCount error:', err);
      return error(res, '서버 오류가 발생했습니다.', 500, 'SERVER_ERROR');
    }
  },

  /**
   * 단일 알림 읽음 처리
   * PUT /api/v1/notifications/:id/read
   */
  async markAsRead(req, res) {
    try {
      const userId = req.user.userId;
      const { id } = req.params;

      // 본인 알림인지 확인
      const notification = await prisma.notification.findFirst({
        where: {
          id: parseInt(id),
          userId
        }
      });

      if (!notification) {
        return error(res, '알림을 찾을 수 없습니다.', 404, 'NOTIFICATION_NOT_FOUND');
      }

      if (notification.isRead) {
        return success(res, notification, '이미 읽은 알림입니다.');
      }

      const updated = await prisma.notification.update({
        where: { id: parseInt(id) },
        data: {
          isRead: true,
          readAt: new Date()
        }
      });

      return success(res, updated, '알림을 읽음 처리했습니다.');
    } catch (err) {
      console.error('markAsRead error:', err);
      return error(res, '서버 오류가 발생했습니다.', 500, 'SERVER_ERROR');
    }
  },

  /**
   * 전체 알림 읽음 처리
   * PUT /api/v1/notifications/mark-all-read
   */
  async markAllAsRead(req, res) {
    try {
      const userId = req.user.userId;

      const result = await prisma.notification.updateMany({
        where: {
          userId,
          isRead: false
        },
        data: {
          isRead: true,
          readAt: new Date()
        }
      });

      return success(res, { updatedCount: result.count }, '모든 알림을 읽음 처리했습니다.');
    } catch (err) {
      console.error('markAllAsRead error:', err);
      return error(res, '서버 오류가 발생했습니다.', 500, 'SERVER_ERROR');
    }
  },

  /**
   * 알림 삭제
   * DELETE /api/v1/notifications/:id
   */
  async deleteNotification(req, res) {
    try {
      const userId = req.user.userId;
      const { id } = req.params;

      // 본인 알림인지 확인
      const notification = await prisma.notification.findFirst({
        where: {
          id: parseInt(id),
          userId
        }
      });

      if (!notification) {
        return error(res, '알림을 찾을 수 없습니다.', 404, 'NOTIFICATION_NOT_FOUND');
      }

      await prisma.notification.delete({
        where: { id: parseInt(id) }
      });

      return success(res, null, '알림이 삭제되었습니다.');
    } catch (err) {
      console.error('deleteNotification error:', err);
      return error(res, '서버 오류가 발생했습니다.', 500, 'SERVER_ERROR');
    }
  },

  // ========== 관리자용 API ==========

  /**
   * 알림 발송 (관리자)
   * POST /api/v1/admin/notifications
   */
  async sendNotification(req, res) {
    try {
      const { targetType, targetUserIds, type, title, content, linkUrl } = req.body;

      // 유효성 검사
      if (!targetType || !type || !title) {
        return error(res, '발송 대상, 알림 유형, 제목은 필수입니다.', 400, 'VALIDATION_ERROR');
      }

      // 유효한 타입 확인 (백엔드 기본 타입 + 프론트엔드 관리자 타입)
      const validTypes = ['system', 'chat', 'class_notification', 'payment', 'report', 'info', 'event', 'promotion'];
      if (!validTypes.includes(type)) {
        return error(res, `유효하지 않은 알림 유형입니다. (${validTypes.join(', ')})`, 400, 'INVALID_TYPE');
      }

      // 대상 사용자 ID 목록 조회
      let userIds = [];

      if (targetType === 'all') {
        const users = await prisma.user.findMany({
          where: { isActive: true },
          select: { id: true }
        });
        userIds = users.map(u => u.id);
      } else if (targetType === 'students') {
        const users = await prisma.user.findMany({
          where: { role: 'student', isActive: true },
          select: { id: true }
        });
        userIds = users.map(u => u.id);
      } else if (targetType === 'instructors') {
        const users = await prisma.user.findMany({
          where: { role: 'instructor', isActive: true },
          select: { id: true }
        });
        userIds = users.map(u => u.id);
      } else if (targetType === 'teachers') {
        const users = await prisma.user.findMany({
          where: { role: 'teacher', isActive: true },
          select: { id: true }
        });
        userIds = users.map(u => u.id);
      } else if (targetType === 'academies') {
        const users = await prisma.user.findMany({
          where: { role: 'academy', isActive: true },
          select: { id: true }
        });
        userIds = users.map(u => u.id);
      } else if (targetType === 'specific') {
        if (!targetUserIds || !Array.isArray(targetUserIds) || targetUserIds.length === 0) {
          return error(res, '특정 회원 발송 시 대상 회원 ID가 필요합니다.', 400, 'VALIDATION_ERROR');
        }
        userIds = targetUserIds;
      } else {
        return error(res, '유효하지 않은 발송 대상입니다.', 400, 'INVALID_TARGET_TYPE');
      }

      if (userIds.length === 0) {
        return error(res, '발송 대상이 없습니다.', 400, 'NO_TARGET_USERS');
      }

      // 알림 일괄 생성
      const notifications = userIds.map(userId => ({
        userId,
        type,
        title,
        content: content || null,
        linkUrl: linkUrl || null
      }));

      const result = await prisma.notification.createMany({
        data: notifications
      });

      // 실시간 알림 발송 (소켓)
      userIds.forEach(userId => {
        emitToUser(userId, 'new_notification', {
          type,
          title,
          content: content || null,
          linkUrl: linkUrl || null,
          createdAt: new Date()
        });
      });

      // 관리자 로그 기록
      await prisma.adminLog.create({
        data: {
          adminId: req.user.userId,
          action: 'SEND_NOTIFICATION',
          targetType: 'notification',
          description: `알림 발송: ${title} (대상: ${targetType}, ${result.count}명)`,
          details: {
            targetType,
            type,
            title,
            content,
            sentCount: result.count
          },
          ipAddress: req.ip || req.connection?.remoteAddress
        }
      });

      return success(res, {
        sentCount: result.count,
        targetType,
        type,
        title
      }, `${result.count}명에게 알림을 발송했습니다.`, 201);
    } catch (err) {
      console.error('sendNotification error:', err);
      return error(res, '서버 오류가 발생했습니다.', 500, 'SERVER_ERROR');
    }
  },

  /**
   * 발송 내역 조회 (관리자)
   * GET /api/v1/admin/notifications
   */
  async getAdminNotifications(req, res) {
    try {
      const { page = 1, limit = 20, search } = req.query;
      const skip = (parseInt(page) - 1) * parseInt(limit);

      const where = {
        action: 'SEND_NOTIFICATION'
      };

      if (search) {
        where.description = { contains: search, mode: 'insensitive' };
      }

      const [logs, total] = await Promise.all([
        prisma.adminLog.findMany({
          where,
          orderBy: { createdAt: 'desc' },
          skip,
          take: parseInt(limit),
          include: {
            admin: {
              select: {
                id: true,
                name: true,
                nickname: true
              }
            }
          }
        }),
        prisma.adminLog.count({ where })
      ]);

      // 응답 포맷팅
      const formattedLogs = logs.map(log => ({
        id: log.id,
        title: log.details?.title || '',
        content: log.details?.content || '',
        targetType: log.details?.targetType || '',
        type: log.details?.type || '',
        sentCount: log.details?.sentCount || 0,
        admin: log.admin,
        createdAt: log.createdAt
      }));

      return success(res, {
        notifications: formattedLogs,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          totalPages: Math.ceil(total / parseInt(limit))
        }
      });
    } catch (err) {
      console.error('getAdminNotifications error:', err);
      return error(res, '서버 오류가 발생했습니다.', 500, 'SERVER_ERROR');
    }
  },

  /**
   * 발송 상세 조회 (관리자)
   * GET /api/v1/admin/notifications/:id
   */
  async getAdminNotificationDetail(req, res) {
    try {
      const { id } = req.params;

      const log = await prisma.adminLog.findFirst({
        where: {
          id: parseInt(id),
          action: 'SEND_NOTIFICATION'
        },
        include: {
          admin: {
            select: {
              id: true,
              name: true,
              nickname: true
            }
          }
        }
      });

      if (!log) {
        return error(res, '발송 내역을 찾을 수 없습니다.', 404, 'NOT_FOUND');
      }

      return success(res, {
        id: log.id,
        title: log.details?.title || '',
        content: log.details?.content || '',
        targetType: log.details?.targetType || '',
        type: log.details?.type || '',
        sentCount: log.details?.sentCount || 0,
        linkUrl: log.details?.linkUrl || null,
        admin: log.admin,
        createdAt: log.createdAt
      });
    } catch (err) {
      console.error('getAdminNotificationDetail error:', err);
      return error(res, '서버 오류가 발생했습니다.', 500, 'SERVER_ERROR');
    }
  }
};

module.exports = notificationController;
