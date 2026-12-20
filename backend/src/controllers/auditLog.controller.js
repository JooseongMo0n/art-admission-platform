/**
 * 감사 로그 컨트롤러
 * 관리자 활동 기록 조회
 */
const { success, error } = require('../utils/response');
const prisma = require('../utils/prisma');

class AuditLogController {
  /**
   * GET /api/v1/admin/audit-logs
   * 감사 로그 목록 조회
   */
  async getAuditLogs(req, res) {
    try {
      const {
        page = 1,
        limit = 20,
        search,
        actionType,
        level,
        adminId,
        startDate,
        endDate
      } = req.query;

      const where = {};

      // 검색 필터
      if (search) {
        where.OR = [
          { action: { contains: search, mode: 'insensitive' } },
          { description: { contains: search, mode: 'insensitive' } },
          { admin: { name: { contains: search, mode: 'insensitive' } } }
        ];
      }

      // 작업 유형 필터
      if (actionType) {
        where.action = { contains: actionType, mode: 'insensitive' };
      }

      // 관리자 필터
      if (adminId) {
        where.adminId = adminId;
      }

      // 날짜 필터
      if (startDate || endDate) {
        where.createdAt = {};
        if (startDate) where.createdAt.gte = new Date(startDate);
        if (endDate) where.createdAt.lte = new Date(endDate);
      }

      const [logs, total] = await Promise.all([
        prisma.adminLog.findMany({
          where,
          include: {
            admin: {
              select: {
                id: true,
                name: true,
                email: true
              }
            }
          },
          orderBy: { createdAt: 'desc' },
          skip: (parseInt(page) - 1) * parseInt(limit),
          take: parseInt(limit)
        }),
        prisma.adminLog.count({ where })
      ]);

      // 오늘 작업 수
      const todayStart = new Date();
      todayStart.setHours(0, 0, 0, 0);

      const todayCount = await prisma.adminLog.count({
        where: { createdAt: { gte: todayStart } }
      });

      // 이번 달 작업 수
      const monthStart = new Date();
      monthStart.setDate(1);
      monthStart.setHours(0, 0, 0, 0);

      const monthCount = await prisma.adminLog.count({
        where: { createdAt: { gte: monthStart } }
      });

      // 활동 관리자 수 (오늘)
      const activeAdmins = await prisma.adminLog.groupBy({
        by: ['adminId'],
        where: { createdAt: { gte: todayStart } }
      });

      // 주의 필요 로그 수 (삭제, 정지 등 중요 작업)
      const warningActions = ['delete', 'suspend', 'ban', 'reject', '삭제', '정지', '차단', '반려'];
      const warningCount = await prisma.adminLog.count({
        where: {
          createdAt: { gte: todayStart },
          OR: warningActions.map(action => ({
            action: { contains: action, mode: 'insensitive' }
          }))
        }
      });

      // 최근 주요 활동 (최근 10개)
      const recentActivities = await prisma.adminLog.findMany({
        include: {
          admin: {
            select: { name: true }
          }
        },
        orderBy: { createdAt: 'desc' },
        take: 10
      });

      // 로그 데이터 포맷팅
      const formattedLogs = logs.map(log => ({
        id: log.id,
        action: log.action,
        target: log.targetType ? `${log.targetType}: ${log.targetId}` : log.description,
        targetType: log.targetType,
        targetId: log.targetId,
        description: log.description,
        details: log.details,
        actionType: getActionType(log.action),
        level: getLogLevel(log.action),
        adminId: log.adminId,
        adminName: log.admin?.name || '알 수 없음',
        adminEmail: log.admin?.email,
        ipAddress: log.ipAddress,
        userAgent: log.userAgent,
        createdAt: log.createdAt
      }));

      return success(res, {
        logs: formattedLogs,
        stats: {
          todayCount,
          monthCount,
          activeAdminCount: activeAdmins.length,
          warningCount
        },
        recentActivities: recentActivities.map(a => ({
          id: a.id,
          adminName: a.admin?.name || '알 수 없음',
          action: a.action,
          target: a.targetType ? `${a.targetType}: ${a.targetId}` : a.description?.substring(0, 50),
          time: getRelativeTime(a.createdAt),
          level: getLogLevel(a.action)
        })),
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          totalPages: Math.ceil(total / parseInt(limit))
        }
      }, '감사 로그 조회 성공');
    } catch (err) {
      console.error('Audit logs error:', err);
      return error(res, '감사 로그 조회 중 오류가 발생했습니다.', 500);
    }
  }

  /**
   * POST /api/v1/admin/audit-logs
   * 감사 로그 기록 (내부용)
   */
  async createLog(req, res) {
    try {
      const adminId = req.user.userId;
      const { action, targetType, targetId, description, details } = req.body;

      const log = await prisma.adminLog.create({
        data: {
          adminId,
          action,
          targetType,
          targetId,
          description,
          details,
          ipAddress: req.ip || req.connection?.remoteAddress,
          userAgent: req.headers['user-agent']
        }
      });

      return success(res, log, '로그가 기록되었습니다.', 201);
    } catch (err) {
      console.error('Create audit log error:', err);
      return error(res, '로그 기록 중 오류가 발생했습니다.', 500);
    }
  }

  /**
   * GET /api/v1/admin/audit-logs/:id
   * 감사 로그 상세 조회
   */
  async getLogDetail(req, res) {
    try {
      const { id } = req.params;

      const log = await prisma.adminLog.findUnique({
        where: { id: parseInt(id) },
        include: {
          admin: {
            select: {
              id: true,
              name: true,
              email: true
            }
          }
        }
      });

      if (!log) {
        return error(res, '로그를 찾을 수 없습니다.', 404);
      }

      return success(res, {
        ...log,
        adminName: log.admin?.name,
        actionType: getActionType(log.action),
        level: getLogLevel(log.action)
      }, '로그 상세 조회 성공');
    } catch (err) {
      console.error('Get log detail error:', err);
      return error(res, '로그 조회 중 오류가 발생했습니다.', 500);
    }
  }
}

// 헬퍼 함수: 작업 유형 추출
function getActionType(action) {
  const actionLower = action.toLowerCase();
  if (actionLower.includes('생성') || actionLower.includes('create') || actionLower.includes('등록')) return 'create';
  if (actionLower.includes('수정') || actionLower.includes('update') || actionLower.includes('변경')) return 'update';
  if (actionLower.includes('삭제') || actionLower.includes('delete') || actionLower.includes('제거')) return 'delete';
  if (actionLower.includes('승인') || actionLower.includes('approve')) return 'approve';
  if (actionLower.includes('반려') || actionLower.includes('reject') || actionLower.includes('거절')) return 'reject';
  if (actionLower.includes('로그인') || actionLower.includes('login')) return 'login';
  return 'other';
}

// 헬퍼 함수: 로그 중요도 추출
function getLogLevel(action) {
  const actionLower = action.toLowerCase();
  const criticalActions = ['삭제', 'delete', '정지', 'suspend', '차단', 'ban'];
  const warningActions = ['반려', 'reject', '수정', 'update', '변경'];

  if (criticalActions.some(a => actionLower.includes(a))) return 'critical';
  if (warningActions.some(a => actionLower.includes(a))) return 'warning';
  return 'info';
}

// 헬퍼 함수: 상대 시간 계산
function getRelativeTime(date) {
  const now = new Date();
  const diff = now - new Date(date);
  const minutes = Math.floor(diff / 60000);
  const hours = Math.floor(diff / 3600000);
  const days = Math.floor(diff / 86400000);

  if (minutes < 1) return '방금 전';
  if (minutes < 60) return `${minutes}분 전`;
  if (hours < 24) return `${hours}시간 전`;
  if (days < 7) return `${days}일 전`;
  return new Date(date).toLocaleDateString('ko-KR');
}

module.exports = new AuditLogController();
