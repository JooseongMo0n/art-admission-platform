/**
 * 컨설팅 주문 관리 컨트롤러 (관리자용)
 */
const { success, error } = require('../utils/response');
const logger = require('../utils/logger');
const prisma = require('../utils/prisma');
const scheduleNotificationService = require('../services/schedule-notification.service');

class ConsultingOrderAdminController {
  /**
   * GET /api/v1/admin/consulting-orders
   * 컨설팅 주문 목록 조회
   */
  async getConsultingOrders(req, res) {
    try {
      const {
        status,
        search,
        startDate,
        endDate,
        page = 1,
        limit = 20
      } = req.query;

      const where = {
        orderType: 'consulting',
        ...(status && status !== 'all' && { status }),
        ...(startDate && endDate && {
          createdAt: {
            gte: new Date(startDate),
            lte: new Date(endDate + 'T23:59:59')
          }
        }),
        ...(search && {
          OR: [
            { orderNumber: { contains: search, mode: 'insensitive' } },
            { user: { name: { contains: search, mode: 'insensitive' } } },
            { user: { email: { contains: search, mode: 'insensitive' } } },
            { consultingInfo: { studentName: { contains: search, mode: 'insensitive' } } },
            { consultingInfo: { studentPhone: { contains: search } } }
          ]
        })
      };

      const [orders, total] = await Promise.all([
        prisma.order.findMany({
          where,
          include: {
            user: {
              select: { id: true, name: true, email: true, phone: true }
            },
            class: {
              select: { id: true, title: true, price: true, category: true, totalSessions: true }
            },
            consultingInfo: true,
            payments: {
              select: {
                id: true,
                paymentKey: true,
                method: true,
                amount: true,
                status: true,
                cardCompany: true,
                cardLast4: true,
                approvedAt: true
              }
            },
            bookings: {
              include: {
                instructor: {
                  include: {
                    user: { select: { name: true, nickname: true } }
                  }
                },
                sessions: {
                  select: { id: true, status: true, attendanceStatus: true }
                }
              }
            },
            consultingRequest: {
              select: { id: true, status: true, name: true, phone: true }
            }
          },
          orderBy: { createdAt: 'desc' },
          skip: (parseInt(page) - 1) * parseInt(limit),
          take: parseInt(limit)
        }),
        prisma.order.count({ where })
      ]);

      // 통계 계산
      const allOrders = await prisma.order.groupBy({
        by: ['status'],
        where: { orderType: 'consulting' },
        _count: { id: true }
      });

      const stats = {
        total: 0,
        pending: 0,
        paid: 0,
        cancelled: 0,
        refunded: 0
      };

      allOrders.forEach(item => {
        stats.total += item._count.id;
        if (stats[item.status] !== undefined) {
          stats[item.status] = item._count.id;
        }
      });

      // 응답 데이터 가공
      const formattedOrders = orders.map(order => {
        const booking = order.bookings[0];
        const completedSessions = booking?.sessions?.filter(s => s.attendanceStatus === 'attended').length || 0;
        const totalSessions = booking?.totalSessions || 0;

        return {
          id: order.id,
          orderNumber: order.orderNumber,
          status: order.status,
          totalAmount: order.totalAmount,
          discountAmount: order.discountAmount,
          finalAmount: order.finalAmount,
          createdAt: order.createdAt,
          paidAt: order.paidAt,
          // 사용자 정보
          user: order.user,
          // 클래스 정보
          class: order.class,
          // 컨설팅 정보
          consultingInfo: order.consultingInfo ? {
            studentName: order.consultingInfo.studentName,
            studentPhone: order.consultingInfo.studentPhone,
            schoolName: order.consultingInfo.infoField1,
            grade: order.consultingInfo.infoField2,
            desiredMajor: order.consultingInfo.infoField3,
            targetUniversity: order.consultingInfo.infoField4,
            currentStatus: order.consultingInfo.infoField5,
            additionalInfo: order.consultingInfo.infoField6
          } : null,
          // 결제 정보
          payment: order.payments[0] || null,
          // 예약/수업 정보
          booking: booking ? {
            id: booking.id,
            status: booking.status,
            instructorName: booking.instructor?.displayName || booking.instructor?.user?.name || '-',
            completedSessions,
            totalSessions,
            matchedAt: booking.matchedAt,
            startedAt: booking.startedAt,
            completedAt: booking.completedAt
          } : null,
          // 상담 신청 연결 여부
          consultingRequest: order.consultingRequest
        };
      });

      return success(res, {
        orders: formattedOrders,
        stats,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          totalPages: Math.ceil(total / parseInt(limit))
        }
      }, '컨설팅 주문 목록 조회 성공');
    } catch (err) {
      logger.error('Get consulting orders error:', { message: err.message, stack: err.stack });
      return error(res, '컨설팅 주문 목록 조회 중 오류가 발생했습니다.', 500, 'GET_ORDERS_ERROR');
    }
  }

  /**
   * GET /api/v1/admin/consulting-orders/:id
   * 컨설팅 주문 상세 조회
   */
  async getConsultingOrderById(req, res) {
    try {
      const { id } = req.params;

      const order = await prisma.order.findFirst({
        where: {
          id: parseInt(id),
          orderType: 'consulting'
        },
        include: {
          user: {
            select: { id: true, name: true, email: true, phone: true, nickname: true }
          },
          class: {
            include: {
              instructors: {
                include: {
                  user: { select: { name: true, nickname: true, profileImageUrl: true } }
                }
              }
            }
          },
          consultingInfo: true,
          payments: true,
          bookings: {
            include: {
              instructor: {
                include: {
                  user: { select: { name: true, nickname: true, profileImageUrl: true } }
                }
              },
              sessions: {
                orderBy: { sessionNumber: 'asc' },
                include: {
                  attendanceRecords: true
                }
              },
              student: {
                include: {
                  user: { select: { name: true, email: true } }
                }
              }
            }
          },
          consultingRequest: true,
          refunds: {
            include: {
              requester: { select: { name: true, email: true } }
            }
          }
        }
      });

      if (!order) {
        return error(res, '주문을 찾을 수 없습니다.', 404, 'ORDER_NOT_FOUND');
      }

      return success(res, order, '주문 상세 조회 성공');
    } catch (err) {
      logger.error('Get consulting order by id error:', { message: err.message });
      return error(res, '주문 조회 중 오류가 발생했습니다.', 500, 'GET_ORDER_ERROR');
    }
  }

  /**
   * PUT /api/v1/admin/consulting-orders/:id/status
   * 주문 상태 변경
   */
  async updateOrderStatus(req, res) {
    try {
      const { id } = req.params;
      const { status, note } = req.body;

      const validStatuses = ['pending', 'paid', 'cancelled', 'refunded'];
      if (!validStatuses.includes(status)) {
        return error(res, '유효하지 않은 상태입니다.', 400, 'INVALID_STATUS');
      }

      const order = await prisma.order.findFirst({
        where: {
          id: parseInt(id),
          orderType: 'consulting'
        }
      });

      if (!order) {
        return error(res, '주문을 찾을 수 없습니다.', 404, 'ORDER_NOT_FOUND');
      }

      const updateData = { status };
      if (status === 'paid' && !order.paidAt) {
        updateData.paidAt = new Date();
      }

      const updated = await prisma.order.update({
        where: { id: parseInt(id) },
        data: updateData
      });

      // 관리자 로그 기록
      await prisma.adminLog.create({
        data: {
          adminId: req.user.userId,
          action: 'update_order_status',
          target: `Order #${id}`,
          details: JSON.stringify({ oldStatus: order.status, newStatus: status, note })
        }
      }).catch(err => logger.warn('Admin log creation failed:', err.message));

      return success(res, updated, '주문 상태가 변경되었습니다.');
    } catch (err) {
      logger.error('Update order status error:', { message: err.message });
      return error(res, '상태 변경 중 오류가 발생했습니다.', 500, 'UPDATE_STATUS_ERROR');
    }
  }

  /**
   * POST /api/v1/admin/consulting-orders/:id/assign-instructor
   * 강사 배정 (기존 booking 업데이트)
   */
  async assignInstructor(req, res) {
    try {
      const { id } = req.params;
      const { instructorId, totalSessions } = req.body;

      if (!instructorId) {
        return error(res, '강사 ID가 필요합니다.', 400, 'MISSING_INSTRUCTOR_ID');
      }

      const order = await prisma.order.findFirst({
        where: {
          id: parseInt(id),
          orderType: 'consulting',
          status: 'paid'
        },
        include: {
          user: true,
          class: true,
          bookings: true
        }
      });

      if (!order) {
        return error(res, '결제 완료된 주문을 찾을 수 없습니다.', 404, 'ORDER_NOT_FOUND');
      }

      // pending 상태의 booking 찾기
      const pendingBooking = order.bookings.find(b => b.status === 'pending');

      // 이미 강사가 배정된 booking이 있는지 확인
      const assignedBooking = order.bookings.find(b => b.status !== 'pending');
      if (assignedBooking) {
        return error(res, '이미 강사가 배정된 주문입니다.', 400, 'ALREADY_ASSIGNED');
      }

      if (!pendingBooking) {
        return error(res, '배정 대기중인 예약을 찾을 수 없습니다.', 404, 'BOOKING_NOT_FOUND');
      }

      // 강사 확인
      const instructor = await prisma.instructor.findUnique({
        where: { id: parseInt(instructorId) }
      });

      if (!instructor) {
        return error(res, '강사를 찾을 수 없습니다.', 404, 'INSTRUCTOR_NOT_FOUND');
      }

      // 세션 수 결정 (전달된 값 또는 기존 booking의 값 사용)
      const sessionCount = totalSessions || pendingBooking.totalSessions || 1;

      // 트랜잭션으로 booking 업데이트 (세션은 강사가 직접 등록)
      const result = await prisma.$transaction(async (tx) => {
        // 기존 booking 업데이트
        const booking = await tx.classBooking.update({
          where: { id: pendingBooking.id },
          data: {
            instructorId: parseInt(instructorId),
            status: 'matched',
            matchedAt: new Date(),
            totalSessions: sessionCount,
            remainingSessions: sessionCount
          }
        });

        return booking;
      });

      // 관리자 로그
      await prisma.adminLog.create({
        data: {
          adminId: req.user.userId,
          action: 'assign_instructor',
          target: `Order #${id}`,
          details: JSON.stringify({ instructorId, totalSessions: sessionCount, bookingId: result.id })
        }
      }).catch(err => logger.warn('Admin log creation failed:', err.message));

      // 매칭 완료 알림 발송
      try {
        logger.info('[Matching] 알림 발송 시작', {
          instructorUserId: instructor.userId,
          orderUserId: order.userId,
          instructorId: instructor.id
        });

        // 강사에게 알림
        if (instructor.userId) {
          const studentName = order.user?.name || order.user?.nickname || '학생';
          const instructorNotif = await scheduleNotificationService.sendNotification({
            userId: instructor.userId,
            type: 'class_notification',
            title: '[매칭 완료 안내]',
            content: `${studentName} 학생과의 컨설팅 매칭이 완료되었습니다.\n\n강사 마이페이지 > 캘린더에서\n고정 수업 일정 또는\n회차별 수업 일정(매 수업 전 입력)을 등록해 주세요.\n\n등록한 수업 일정은 학생 캘린더에도 반영됩니다.`,
            linkUrl: '/instructor/mypage/schedule'
          });
          logger.info('[Matching] 강사 알림 발송 결과', { success: !!instructorNotif, notifId: instructorNotif?.id });
        } else {
          logger.warn('[Matching] 강사 userId 없음 - 알림 발송 생략', { instructorId: instructor.id });
        }

        // 학생에게 알림
        if (order.userId) {
          const instructorName = instructor.displayName || '담당 강사';
          const studentNotif = await scheduleNotificationService.sendNotification({
            userId: order.userId,
            type: 'class_notification',
            title: '[매칭 완료 안내]',
            content: `${instructorName}강사와의 컨설팅 매칭이 완료되었습니다.\n\n강사가 수업 일정을 등록하면\n마이페이지 > 캘린더에서\n수업 일정을 확인하실 수 있습니다.`,
            linkUrl: '/student/mypage/courses'
          });
          logger.info('[Matching] 학생 알림 발송 결과', { success: !!studentNotif, notifId: studentNotif?.id });
        } else {
          logger.warn('[Matching] 학생 userId 없음 - 알림 발송 생략', { orderId: order.id });
        }

        logger.info('[Matching] 매칭 완료 알림 발송 완료', {
          bookingId: result.id,
          instructorId,
          studentId: pendingBooking.studentId,
          userId: order.userId
        });
      } catch (notifErr) {
        logger.error('Failed to send matching notification:', { message: notifErr.message, stack: notifErr.stack });
      }

      return success(res, result, '강사가 배정되었습니다.');
    } catch (err) {
      logger.error('Assign instructor error:', { message: err.message, stack: err.stack });
      return error(res, '강사 배정 중 오류가 발생했습니다.', 500, 'ASSIGN_INSTRUCTOR_ERROR');
    }
  }

  /**
   * GET /api/v1/admin/consulting-orders/stats
   * 컨설팅 주문 통계
   */
  async getOrderStats(req, res) {
    try {
      const { startDate, endDate } = req.query;

      const dateFilter = startDate && endDate ? {
        createdAt: {
          gte: new Date(startDate),
          lte: new Date(endDate + 'T23:59:59')
        }
      } : {};

      // 주문 상태별 통계
      const statusStats = await prisma.order.groupBy({
        by: ['status'],
        where: { orderType: 'consulting', ...dateFilter },
        _count: { id: true },
        _sum: { finalAmount: true }
      });

      // 일별 주문 수
      const dailyOrders = await prisma.$queryRaw`
        SELECT
          DATE(created_at) as date,
          COUNT(*) as count,
          SUM(final_amount) as total_amount
        FROM orders
        WHERE order_type = 'consulting'
        ${startDate && endDate ? prisma.$queryRaw`AND created_at >= ${new Date(startDate)} AND created_at <= ${new Date(endDate + 'T23:59:59')}` : prisma.$queryRaw``}
        GROUP BY DATE(created_at)
        ORDER BY date DESC
        LIMIT 30
      `;

      // 총 매출
      const totalRevenue = await prisma.order.aggregate({
        where: { orderType: 'consulting', status: 'paid', ...dateFilter },
        _sum: { finalAmount: true }
      });

      return success(res, {
        statusStats: statusStats.map(s => ({
          status: s.status,
          count: s._count.id,
          totalAmount: s._sum.finalAmount || 0
        })),
        dailyOrders,
        totalRevenue: totalRevenue._sum.finalAmount || 0
      }, '통계 조회 성공');
    } catch (err) {
      logger.error('Get order stats error:', { message: err.message });
      return error(res, '통계 조회 중 오류가 발생했습니다.', 500, 'GET_STATS_ERROR');
    }
  }
}

module.exports = new ConsultingOrderAdminController();
