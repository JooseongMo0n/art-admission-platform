/**
 * 분쟁 처리 컨트롤러
 * 환불 불가 상태(eligible 이상)에서 예외적 환불 처리
 */
const { success, error } = require('../utils/response');
const logger = require('../utils/logger');
const prisma = require('../utils/prisma');
const tossPayments = require('../utils/tossPayments');
const scheduleNotificationService = require('../services/schedule-notification.service');

// 리포트 가격 설정
const REPORT_PRICES = {
  '생기부': 30000,
  '실기': 30000
};

class DisputeController {
  /**
   * POST /api/v1/admin/disputes
   * 분쟁 생성 (관리자)
   */
  async createDispute(req, res) {
    try {
      const userId = req.user.userId;
      const { bookingId, reason, refundAmount, note } = req.body;

      if (!bookingId || !reason || refundAmount === undefined) {
        return error(res, '예약 ID, 사유, 환불 금액을 입력해주세요.', 400, 'MISSING_REQUIRED_FIELDS');
      }

      // 예약 확인
      const booking = await prisma.classBooking.findUnique({
        where: { id: parseInt(bookingId) },
        include: {
          class: true,
          student: {
            include: { user: { select: { name: true } } }
          },
          instructor: {
            include: { user: { select: { name: true } } }
          },
          order: {
            include: { payments: true }
          }
        }
      });

      if (!booking) {
        return error(res, '예약을 찾을 수 없습니다.', 404, 'BOOKING_NOT_FOUND');
      }

      // 이미 진행 중인 분쟁이 있는지 확인
      const existingDispute = await prisma.dispute.findFirst({
        where: {
          bookingId: parseInt(bookingId),
          status: 'pending'
        }
      });

      if (existingDispute) {
        return error(res, '이미 진행 중인 분쟁이 있습니다.', 409, 'DISPUTE_ALREADY_EXISTS');
      }

      // 회당 컨설팅 단가 계산
      const classInfo = booking.class;
      const perSessionPrice = classInfo.price / classInfo.totalSessions;

      // 강사 정산 차감액 계산: 환불금액 × (1 - 수수료율)
      // 즉, 환불금액에서 수수료 제외한 금액만큼 강사 정산에서 차감
      const instructor = booking.instructor;
      const commissionRate = parseFloat(instructor?.commissionRate) || 10;
      const instructorDeduction = Math.floor(
        parseInt(refundAmount) * (1 - commissionRate / 100)
      );

      // 분쟁 생성
      const dispute = await prisma.dispute.create({
        data: {
          bookingId: parseInt(bookingId),
          reason,
          refundAmount: parseInt(refundAmount),
          instructorDeduction,
          progressAtDispute: booking.progressCount,
          status: 'pending',
          note
        }
      });

      logger.info('[Dispute] 분쟁 생성됨', {
        disputeId: dispute.id,
        bookingId,
        refundAmount,
        instructorDeduction,
        progressCount: booking.progressCount
      });

      return success(res, {
        dispute,
        calculation: {
          perSessionPrice,
          progressCount: booking.progressCount,
          commissionRate,
          instructorDeduction
        }
      }, '분쟁이 생성되었습니다.', 201);
    } catch (err) {
      logger.error('Create dispute error:', { message: err.message, stack: err.stack });
      return error(res, '분쟁 생성 중 오류가 발생했습니다.', 500, 'CREATE_DISPUTE_ERROR');
    }
  }

  /**
   * PUT /api/v1/admin/disputes/:id/resolve
   * 분쟁 처리 완료 (환불 + 정산 반영)
   */
  async resolveDispute(req, res) {
    try {
      const userId = req.user.userId;
      const { id } = req.params;
      const { testMode } = req.body;

      const dispute = await prisma.dispute.findUnique({
        where: { id: parseInt(id) },
        include: {
          booking: {
            include: {
              class: true,
              student: {
                include: { user: { select: { id: true, name: true } } }
              },
              instructor: {
                include: { user: { select: { id: true, name: true } } }
              },
              order: {
                include: { payments: true }
              }
            }
          }
        }
      });

      if (!dispute) {
        return error(res, '분쟁을 찾을 수 없습니다.', 404, 'DISPUTE_NOT_FOUND');
      }

      if (dispute.status !== 'pending') {
        return error(res, '대기 상태의 분쟁만 처리할 수 있습니다.', 400, 'INVALID_STATUS');
      }

      const booking = dispute.booking;
      const payment = booking.order?.payments?.[0];

      // 트랜잭션으로 처리
      const result = await prisma.$transaction(async (tx) => {
        // 1. 토스페이먼츠 환불 (testMode가 아닐 때)
        if (payment?.paymentKey && !testMode) {
          try {
            await tossPayments.cancelPayment({
              paymentKey: payment.paymentKey,
              cancelReason: `분쟁 처리: ${dispute.reason}`,
              cancelAmount: dispute.refundAmount
            });
          } catch (tossError) {
            logger.error('Toss refund error in dispute:', { message: tossError.message });
            throw new Error('토스페이먼츠 환불 처리에 실패했습니다.');
          }
        } else if (testMode && payment) {
          // 테스트 모드: 결제 상태만 변경
          await tx.payment.update({
            where: { id: payment.id },
            data: { status: 'canceled' }
          });
        }

        // 2. 분쟁 상태 업데이트
        const updatedDispute = await tx.dispute.update({
          where: { id: parseInt(id) },
          data: {
            status: 'resolved',
            processedBy: userId,
            processedAt: new Date()
          }
        });

        // 3. 예약 상태 변경
        await tx.classBooking.update({
          where: { id: booking.id },
          data: {
            status: 'refunded',
            settlementStatus: 'hold' // 분쟁 처리로 보류
          }
        });

        // 4. 주문 상태 변경
        if (booking.orderId) {
          await tx.order.update({
            where: { id: booking.orderId },
            data: { status: 'refunded' }
          });
        }

        // 5. Discord 링크 비활성화
        await tx.classSession.updateMany({
          where: { bookingId: booking.id },
          data: { discordLink: null, linkActiveFrom: null }
        });

        // 6. 채팅 비활성화
        await tx.chatConversation.updateMany({
          where: { bookingId: booking.id },
          data: { isActive: false }
        });

        // 7. 해당 월 정산이 있으면 환불금액 반영
        // 정산금 = (클래스가격 - 환불금액) × (1 - 수수료율)
        // 기존 정산에서 환불금액만큼 차감 필요
        const now = new Date();
        const currentYear = now.getFullYear();
        const currentMonth = now.getMonth() + 1;

        if (booking.instructorId) {
          const existingSettlement = await tx.settlement.findUnique({
            where: {
              instructorId_year_month: {
                instructorId: booking.instructorId,
                year: currentYear,
                month: currentMonth
              }
            }
          });

          if (existingSettlement && ['pending', 'eligible'].includes(existingSettlement.status)) {
            // 새로운 총수익 = 기존 총수익 - 환불금액
            const newTotalRevenue = existingSettlement.totalRevenue - dispute.refundAmount;

            // 강사 수수료율 조회
            const instructor = await tx.instructor.findUnique({
              where: { id: booking.instructorId }
            });
            const commissionRate = parseFloat(instructor?.commissionRate) || 10;

            // 새로운 수수료 계산
            const newCommission = Math.floor(Math.max(0, newTotalRevenue) * (commissionRate / 100));
            const newNetAmount = Math.max(0, newTotalRevenue - newCommission);

            await tx.settlement.update({
              where: { id: existingSettlement.id },
              data: {
                totalRevenue: Math.max(0, newTotalRevenue),
                platformCommission: newCommission,
                refundAmount: existingSettlement.refundAmount + dispute.refundAmount,
                netAmount: newNetAmount
              }
            });
            logger.info('[Dispute] 정산에서 환불금액 반영', {
              settlementId: existingSettlement.id,
              refundAmount: dispute.refundAmount,
              newTotalRevenue,
              newNetAmount
            });
          }
        }

        return updatedDispute;
      });

      // 알림 발송 (트랜잭션 외부)
      try {
        // 학생에게 알림
        if (booking.student?.user?.id) {
          await scheduleNotificationService.sendNotification({
            userId: booking.student.user.id,
            type: 'payment',
            title: '분쟁 처리 완료',
            content: `${booking.class?.title || '수업'} 환불이 처리되었습니다. 환불 금액: ${dispute.refundAmount.toLocaleString()}원`,
            linkUrl: '/student/mypage/payment'
          });
        }

        // 강사에게 알림
        if (booking.instructor?.user?.id) {
          await scheduleNotificationService.sendNotification({
            userId: booking.instructor.user.id,
            type: 'payment',
            title: '분쟁 처리 알림',
            content: `${booking.class?.title || '수업'} 수업에 대한 분쟁이 처리되었습니다. 정산 차감액: ${dispute.instructorDeduction.toLocaleString()}원`,
            linkUrl: '/instructor/mypage/sales'
          });
        }
      } catch (notifErr) {
        logger.warn('Failed to send dispute notification:', { message: notifErr.message });
      }

      logger.info('[Dispute] 분쟁 처리 완료', {
        disputeId: dispute.id,
        bookingId: booking.id,
        refundAmount: dispute.refundAmount,
        instructorDeduction: dispute.instructorDeduction
      });

      return success(res, result, '분쟁이 처리되었습니다. 환불 및 정산 차감이 완료되었습니다.');
    } catch (err) {
      logger.error('Resolve dispute error:', { message: err.message, stack: err.stack });
      return error(res, err.message || '분쟁 처리 중 오류가 발생했습니다.', 500, 'RESOLVE_DISPUTE_ERROR');
    }
  }

  /**
   * PUT /api/v1/admin/disputes/:id/reject
   * 분쟁 거절 (관리자)
   */
  async rejectDispute(req, res) {
    try {
      const userId = req.user.userId;
      const { id } = req.params;
      const { rejectionReason } = req.body;

      if (!rejectionReason) {
        return error(res, '거절 사유를 입력해주세요.', 400, 'REASON_REQUIRED');
      }

      const dispute = await prisma.dispute.findUnique({
        where: { id: parseInt(id) }
      });

      if (!dispute) {
        return error(res, '분쟁을 찾을 수 없습니다.', 404, 'DISPUTE_NOT_FOUND');
      }

      if (dispute.status !== 'pending') {
        return error(res, '대기 상태의 분쟁만 거절할 수 있습니다.', 400, 'INVALID_STATUS');
      }

      const updated = await prisma.dispute.update({
        where: { id: parseInt(id) },
        data: {
          status: 'rejected',
          processedBy: userId,
          processedAt: new Date(),
          note: rejectionReason
        }
      });

      return success(res, updated, '분쟁이 거절되었습니다.');
    } catch (err) {
      logger.error('Reject dispute error:', { message: err.message });
      return error(res, '분쟁 거절 중 오류가 발생했습니다.', 500, 'REJECT_DISPUTE_ERROR');
    }
  }

  /**
   * GET /api/v1/admin/disputes
   * 분쟁 목록 조회 (관리자)
   */
  async getAllDisputes(req, res) {
    try {
      const { status, search, page = 1, limit = 20 } = req.query;

      const where = {
        ...(status && { status }),
        ...(search && {
          OR: [
            { booking: { student: { user: { name: { contains: search, mode: 'insensitive' } } } } },
            { booking: { class: { title: { contains: search, mode: 'insensitive' } } } },
            { reason: { contains: search, mode: 'insensitive' } }
          ]
        })
      };

      const [disputes, total] = await Promise.all([
        prisma.dispute.findMany({
          where,
          include: {
            booking: {
              include: {
                class: { select: { title: true, price: true, totalSessions: true } },
                student: { include: { user: { select: { name: true, email: true } } } },
                instructor: { include: { user: { select: { name: true } } } }
              }
            },
            processor: { select: { name: true } }
          },
          orderBy: { createdAt: 'desc' },
          skip: (parseInt(page) - 1) * parseInt(limit),
          take: parseInt(limit)
        }),
        prisma.dispute.count({ where })
      ]);

      // 상태별 통계
      const stats = await prisma.dispute.groupBy({
        by: ['status'],
        _count: { id: true },
        _sum: { refundAmount: true, instructorDeduction: true }
      });

      const formattedDisputes = disputes.map(d => ({
        id: d.id,
        bookingId: d.bookingId,
        className: d.booking?.class?.title || '-',
        studentName: d.booking?.student?.user?.name || '알 수 없음',
        studentEmail: d.booking?.student?.user?.email || '',
        instructorName: d.booking?.instructor?.user?.name || '알 수 없음',
        reason: d.reason,
        refundAmount: d.refundAmount,
        instructorDeduction: d.instructorDeduction,
        progressAtDispute: d.progressAtDispute,
        totalSessions: d.booking?.class?.totalSessions || 0,
        status: d.status,
        statusLabel: this.getStatusLabel(d.status),
        processedByName: d.processor?.name,
        processedAt: d.processedAt,
        createdAt: d.createdAt,
        note: d.note
      }));

      return success(res, {
        disputes: formattedDisputes,
        stats: stats.reduce((acc, s) => {
          acc[s.status] = {
            count: s._count.id,
            totalRefund: s._sum.refundAmount || 0,
            totalDeduction: s._sum.instructorDeduction || 0
          };
          return acc;
        }, {}),
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          totalPages: Math.ceil(total / parseInt(limit))
        }
      }, '분쟁 목록 조회 성공');
    } catch (err) {
      logger.error('Get all disputes error:', { message: err.message });
      return error(res, '분쟁 목록 조회 중 오류가 발생했습니다.', 500, 'GET_DISPUTES_ERROR');
    }
  }

  /**
   * GET /api/v1/admin/disputes/:id
   * 분쟁 상세 조회 (관리자)
   */
  async getDisputeById(req, res) {
    try {
      const { id } = req.params;

      const dispute = await prisma.dispute.findUnique({
        where: { id: parseInt(id) },
        include: {
          booking: {
            include: {
              class: true,
              student: { include: { user: { select: { name: true, email: true, phone: true } } } },
              instructor: { include: { user: { select: { name: true, email: true } } } },
              order: { include: { payments: true } },
              sessions: {
                select: { sessionNumber: true, attendanceStatus: true, scheduledAt: true }
              }
            }
          },
          processor: { select: { name: true, email: true } }
        }
      });

      if (!dispute) {
        return error(res, '분쟁을 찾을 수 없습니다.', 404, 'DISPUTE_NOT_FOUND');
      }

      // 회당 단가 계산
      const classInfo = dispute.booking?.class;
      const perSessionPrice = classInfo ? classInfo.price / classInfo.totalSessions : 0;

      return success(res, {
        ...dispute,
        calculation: {
          perSessionPrice,
          totalPrice: classInfo?.price || 0,
          totalSessions: classInfo?.totalSessions || 0
        }
      }, '분쟁 상세 조회 성공');
    } catch (err) {
      logger.error('Get dispute by id error:', { message: err.message });
      return error(res, '분쟁 조회 중 오류가 발생했습니다.', 500, 'GET_DISPUTE_ERROR');
    }
  }

  /**
   * GET /api/v1/admin/disputes/calculate/:bookingId
   * 분쟁 처리 시 금액 계산 (미리보기)
   */
  async calculateDisputeAmount(req, res) {
    try {
      const { bookingId } = req.params;

      const booking = await prisma.classBooking.findUnique({
        where: { id: parseInt(bookingId) },
        include: {
          class: true,
          instructor: true,
          order: true
        }
      });

      if (!booking) {
        return error(res, '예약을 찾을 수 없습니다.', 404, 'BOOKING_NOT_FOUND');
      }

      const classInfo = booking.class;
      const perSessionPrice = classInfo.price / classInfo.totalSessions;
      const commissionRate = parseFloat(booking.instructor?.commissionRate) || 10;

      // 리포트 비용
      const reportType = booking.reportType;
      const reportCost = booking.reportCost || (reportType ? REPORT_PRICES[reportType] || 0 : 0);

      // 학생 환불 가능 금액 (남은 횟수 기준, 리포트 비용은 환불 불가)
      const remainingSessions = classInfo.totalSessions - booking.progressCount;
      const maxRefundAmount = remainingSessions * perSessionPrice;

      // 정산 계산 미리보기 함수
      const calculateSettlement = (refundAmount) => {
        // 강사 정산금 = (클래스가격 - 환불금액) × (1 - 수수료율)
        const netRevenue = classInfo.price - refundAmount;
        const commission = Math.floor(netRevenue * (commissionRate / 100));
        const instructorPayment = Math.floor(netRevenue - commission);
        return {
          netRevenue: Math.max(0, netRevenue),
          commission: Math.max(0, commission),
          instructorPayment: Math.max(0, instructorPayment)
        };
      };

      // 환불 없는 경우 정상 정산
      const normalSettlement = calculateSettlement(0);
      // 남은 횟수 기준 환불 시 정산
      const suggestedSettlement = calculateSettlement(maxRefundAmount);

      return success(res, {
        bookingId: booking.id,
        className: classInfo.title,
        totalPrice: classInfo.price,
        totalSessions: classInfo.totalSessions,
        perSessionPrice: Math.floor(perSessionPrice),
        progressCount: booking.progressCount,
        remainingSessions,
        commissionRate,
        // 리포트 정보
        reportType,
        reportCost,
        // 권장 환불 금액 (남은 횟수 기준, 리포트 비용은 환불 안됨)
        suggestedRefundAmount: Math.floor(maxRefundAmount),
        // 정상 정산 시 (환불 없음)
        normalSettlement,
        // 권장 환불금액으로 환불 시 정산
        suggestedSettlement,
        // 정산 계산 공식 설명
        formula: '강사 정산금 = (클래스가격 - 환불금액) × (1 - 수수료율)',
        note: reportCost > 0 ? `리포트 비용(${reportCost.toLocaleString()}원)은 이미 사용되어 환불 불가` : null,
        // 정산 상태
        settlementStatus: booking.settlementStatus
      }, '분쟁 금액 계산 완료');
    } catch (err) {
      logger.error('Calculate dispute amount error:', { message: err.message });
      return error(res, '금액 계산 중 오류가 발생했습니다.', 500, 'CALCULATE_ERROR');
    }
  }

  /**
   * 상태 레이블 반환
   */
  getStatusLabel(status) {
    const labels = {
      pending: '처리대기',
      resolved: '처리완료',
      rejected: '거절됨'
    };
    return labels[status] || status;
  }
}

module.exports = new DisputeController();
