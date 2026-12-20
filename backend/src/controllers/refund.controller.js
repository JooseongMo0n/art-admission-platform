/**
 * 환불 컨트롤러
 * 환불 요청, 승인, 처리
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

class RefundController {
  /**
   * 리포트 비용 조회
   */
  getReportCost(reportType) {
    if (!reportType) return 0;
    return REPORT_PRICES[reportType] || 0;
  }

  /**
   * 일반 환불 금액 계산
   * 환불금액 = 총금액 - (수강횟수 × 회당가격) - 리포트비용
   */
  calculateRefundAmount(booking, classInfo, reportCost = 0) {
    const totalPrice = classInfo.price;
    const totalSessions = classInfo.totalSessions;
    const progressCount = booking.progressCount || 0;

    // 회당 가격
    const perSessionPrice = totalPrice / totalSessions;

    // 사용한 금액 = 수강횟수 × 회당가격
    const usedAmount = progressCount * perSessionPrice;

    // 환불 금액 = 총금액 - 사용금액 - 리포트비용
    const refundAmount = Math.floor(totalPrice - usedAmount - reportCost);

    return {
      totalPrice,
      perSessionPrice: Math.floor(perSessionPrice),
      progressCount,
      usedAmount: Math.floor(usedAmount),
      reportCost,
      refundAmount: Math.max(0, refundAmount) // 음수 방지
    };
  }

  /**
   * POST /api/v1/refunds
   * 환불 요청
   */
  async requestRefund(req, res) {
    try {
      const userId = req.user.userId;
      const { orderId, reason, refundMethod } = req.body;

      if (!orderId || !reason) {
        return error(res, '주문 ID와 환불 사유가 필요합니다.', 400, 'MISSING_REQUIRED_FIELDS');
      }

      // 디버그: 주문 상태 확인
      const debugOrder = await prisma.order.findFirst({
        where: { id: orderId, userId }
      });
      logger.info('Refund debug - Order info:', {
        orderId,
        userId,
        orderExists: !!debugOrder,
        orderStatus: debugOrder?.status
      });

      // 주문 확인
      const order = await prisma.order.findFirst({
        where: {
          id: orderId,
          userId,
          status: 'paid'
        },
        include: {
          payments: true,
          usageCredits: true
        }
      });

      if (!order) {
        // 더 구체적인 에러 메시지 제공
        if (debugOrder) {
          if (debugOrder.status === 'cancelled') {
            return error(res, '이미 취소된 주문입니다.', 400, 'ORDER_ALREADY_CANCELLED');
          } else if (debugOrder.status === 'refunded') {
            return error(res, '이미 환불 처리된 주문입니다.', 400, 'ORDER_ALREADY_REFUNDED');
          } else {
            return error(res, `환불 가능한 주문이 아닙니다. (현재 상태: ${debugOrder.status})`, 400, 'ORDER_NOT_REFUNDABLE');
          }
        }
        return error(res, '환불 가능한 주문을 찾을 수 없습니다.', 404, 'ORDER_NOT_FOUND');
      }

      // 이용권 사용 여부 확인 (1회라도 분석 실행 시 환불 불가)
      const usedCredits = order.usageCredits?.filter(credit => credit.usedCount > 0);
      if (usedCredits && usedCredits.length > 0) {
        return error(res, '이용권을 1회 이상 사용한 경우 환불이 불가합니다.', 400, 'CREDIT_ALREADY_USED');
      }

      // 컨설팅 예약 확인 및 환불 금액 계산
      const booking = await prisma.classBooking.findFirst({
        where: { orderId },
        include: {
          class: true
        }
      });

      let calculatedRefundAmount = order.finalAmount; // 기본값: 전액

      if (booking) {
        // eligible, confirmed, completed 상태면 일반 환불 불가
        if (['eligible', 'confirmed', 'completed'].includes(booking.settlementStatus)) {
          return error(
            res,
            '컨설팅 진행률이 1/3 이상으로 환불이 불가합니다. 분쟁 처리가 필요한 경우 고객센터에 문의해주세요.',
            400,
            'SETTLEMENT_STATUS_NOT_REFUNDABLE'
          );
        }

        // 컨설팅 환불 금액 계산: 총금액 - (수강횟수 × 회당가격) - 리포트비용
        if (booking.class) {
          // 리포트 비용: DB에 저장된 값 또는 타입 기준 계산
          const reportCost = booking.reportCost || this.getReportCost(booking.reportType);
          const calculation = this.calculateRefundAmount(booking, booking.class, reportCost);
          calculatedRefundAmount = calculation.refundAmount;

          logger.info('[Refund] 환불 금액 계산', {
            bookingId: booking.id,
            ...calculation
          });
        }
      }

      // 이미 환불 요청이 있는지 확인
      const existingRefund = await prisma.refund.findFirst({
        where: {
          orderId,
          status: { in: ['requested', 'approved'] }
        }
      });

      if (existingRefund) {
        return error(res, '이미 환불 요청이 진행 중입니다.', 409, 'REFUND_ALREADY_EXISTS');
      }

      // 결제 정보 확인
      const payment = order.payments?.[0];
      if (!payment) {
        return error(res, '결제 정보를 찾을 수 없습니다.', 404, 'PAYMENT_NOT_FOUND');
      }

      // 환불 요청 생성 (자동 계산된 금액 사용)
      const refund = await prisma.refund.create({
        data: {
          orderId,
          paymentId: payment.id,
          requesterId: userId,
          refundAmount: calculatedRefundAmount,
          refundReason: reason,
          status: 'requested'
        }
      });

      return success(res, {
        ...refund,
        calculatedAmount: calculatedRefundAmount
      }, '환불 요청이 접수되었습니다.', 201);
    } catch (err) {
      logger.error('Request refund error:', { message: err.message });
      return error(res, '환불 요청 중 오류가 발생했습니다.', 500, 'REFUND_REQUEST_ERROR');
    }
  }

  /**
   * GET /api/v1/refunds/calculate/:orderId
   * 환불 금액 미리보기 (학생용)
   * 환불 요청 전 예상 환불 금액 확인
   */
  async calculateRefundPreview(req, res) {
    try {
      const userId = req.user.userId;
      const { orderId } = req.params;

      // 주문 확인
      const order = await prisma.order.findFirst({
        where: {
          id: parseInt(orderId),
          userId,
          status: 'paid'
        }
      });

      if (!order) {
        return error(res, '환불 가능한 주문을 찾을 수 없습니다.', 404, 'ORDER_NOT_FOUND');
      }

      // 컨설팅 예약 확인
      const booking = await prisma.classBooking.findFirst({
        where: { orderId: parseInt(orderId) },
        include: {
          class: true,
          student: {
            include: {
              user: { select: { name: true } }
            }
          },
          instructor: {
            include: {
              user: { select: { name: true } }
            }
          },
          sessions: {
            select: {
              id: true,
              sessionNumber: true,
              scheduledAt: true,
              attendanceStatus: true
            },
            orderBy: { sessionNumber: 'asc' }
          }
        }
      });

      // 이용권 주문인 경우 전액 환불
      if (!booking) {
        return success(res, {
          orderId: parseInt(orderId),
          orderType: order.orderType,
          totalPrice: order.finalAmount,
          refundAmount: order.finalAmount,
          message: '이용권은 미사용 시 전액 환불됩니다.'
        }, '환불 금액 계산 완료');
      }

      // 정산 상태 확인 (1/3 이상 진행 시 환불 불가)
      if (['eligible', 'confirmed', 'completed'].includes(booking.settlementStatus)) {
        return error(
          res,
          '컨설팅 진행률이 1/3 이상으로 환불이 불가합니다. 분쟁 처리가 필요한 경우 고객센터에 문의해주세요.',
          400,
          'SETTLEMENT_STATUS_NOT_REFUNDABLE'
        );
      }

      // 환불 금액 계산
      const reportCost = booking.reportCost || this.getReportCost(booking.reportType);
      const calculation = this.calculateRefundAmount(booking, booking.class, reportCost);

      return success(res, {
        orderId: parseInt(orderId),
        orderType: order.orderType,
        className: booking.class?.title,
        reportType: booking.reportType,
        ...calculation,
        formula: '환불금액 = 총금액 - (수강횟수 × 회당가격) - 리포트비용',
        canRefund: calculation.refundAmount > 0,
        booking: {
          id: booking.id,
          studentName: booking.student?.user?.name,
          instructorName: booking.instructor?.user?.name,
          startDate: booking.startDate,
          endDate: booking.endDate,
          totalSessions: booking.class?.totalSessions,
          progressCount: booking.progressCount,
          sessions: booking.sessions
        }
      }, '환불 금액 계산 완료');
    } catch (err) {
      logger.error('Calculate refund preview error:', { message: err.message });
      return error(res, '환불 금액 계산 중 오류가 발생했습니다.', 500, 'CALCULATE_ERROR');
    }
  }

  /**
   * GET /api/v1/refunds/my
   * 내 환불 목록 조회
   */
  async getMyRefunds(req, res) {
    try {
      const userId = req.user.userId;
      const { status, page = 1, limit = 10 } = req.query;

      const where = {
        requesterId: userId,
        ...(status && { status })
      };

      const [refunds, total] = await Promise.all([
        prisma.refund.findMany({
          where,
          include: {
            order: {
              include: {
                membershipPlan: true
              }
            }
          },
          orderBy: { createdAt: 'desc' },
          skip: (parseInt(page) - 1) * parseInt(limit),
          take: parseInt(limit)
        }),
        prisma.refund.count({ where })
      ]);

      return success(res, {
        refunds,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          totalPages: Math.ceil(total / parseInt(limit))
        }
      }, '환불 목록 조회 성공');
    } catch (err) {
      logger.error('Get my refunds error:', { message: err.message });
      return error(res, '환불 목록 조회 중 오류가 발생했습니다.', 500, 'GET_REFUNDS_ERROR');
    }
  }

  /**
   * GET /api/v1/refunds/:id
   * 환불 상세 조회
   */
  async getRefundById(req, res) {
    try {
      const userId = req.user.userId;
      const { id } = req.params;

      const refund = await prisma.refund.findFirst({
        where: {
          id: parseInt(id),
          requestedById: userId
        },
        include: {
          order: {
            include: {
              payment: true,
              membershipPlan: true
            }
          },
          processedBy: {
            select: { name: true }
          }
        }
      });

      if (!refund) {
        return error(res, '환불 내역을 찾을 수 없습니다.', 404, 'REFUND_NOT_FOUND');
      }

      return success(res, refund, '환불 상세 조회 성공');
    } catch (err) {
      logger.error('Get refund by id error:', { message: err.message });
      return error(res, '환불 조회 중 오류가 발생했습니다.', 500, 'GET_REFUND_ERROR');
    }
  }

  /**
   * GET /api/v1/admin/refunds/:id
   * 환불 상세 조회 (관리자)
   */
  async getRefundByIdAdmin(req, res) {
    try {
      const { id } = req.params;

      const refund = await prisma.refund.findUnique({
        where: { id: parseInt(id) },
        include: {
          order: {
            include: {
              user: {
                select: { name: true, email: true, phone: true }
              },
              payments: true,
              usageCredits: {
                select: { productName: true, totalCount: true, usedCount: true }
              }
            }
          },
          requester: {
            select: { name: true, email: true, phone: true }
          },
          processor: {
            select: { name: true, email: true }
          }
        }
      });

      if (!refund) {
        return error(res, '환불 내역을 찾을 수 없습니다.', 404, 'REFUND_NOT_FOUND');
      }

      // 컨설팅 정보 추가
      const booking = await prisma.classBooking.findFirst({
        where: { orderId: refund.orderId },
        include: {
          class: {
            select: { title: true, price: true, totalSessions: true }
          },
          student: {
            include: { user: { select: { name: true } } }
          },
          instructor: {
            include: { user: { select: { name: true } } }
          }
        }
      });

      return success(res, {
        ...refund,
        booking
      }, '환불 상세 조회 성공');
    } catch (err) {
      logger.error('Get refund by id (admin) error:', { message: err.message });
      return error(res, '환불 조회 중 오류가 발생했습니다.', 500, 'GET_REFUND_ERROR');
    }
  }

  /**
   * GET /api/v1/admin/refunds
   * 전체 환불 목록 조회 (관리자)
   */
  async getAllRefunds(req, res) {
    try {
      const { status, type, page = 1, limit = 20 } = req.query;

      // 프론트엔드에서 'pending'으로 보내면 'requested'로 변환
      const mappedStatus = status === 'pending' ? 'requested' : status;

      // type 필터: ai_report, consulting_class -> order.orderType 기준
      // ai_report -> 'ai_report', 'credit_pack'
      // consulting_class -> 'consulting'
      let orderTypeFilter = undefined;
      if (type === 'ai_report') {
        orderTypeFilter = { in: ['ai_report', 'credit_pack'] };
      } else if (type === 'consulting_class') {
        orderTypeFilter = 'consulting';
      }

      const where = {
        ...(mappedStatus && { status: mappedStatus }),
        ...(orderTypeFilter && { order: { orderType: orderTypeFilter } })
      };

      const [refunds, total] = await Promise.all([
        prisma.refund.findMany({
          where,
          include: {
            order: {
              include: {
                user: {
                  select: { name: true, email: true }
                },
                usageCredits: {
                  select: { productName: true }
                }
              }
            },
            requester: {
              select: { name: true, email: true }
            },
            processor: {
              select: { name: true }
            }
          },
          orderBy: { requestedAt: 'desc' },
          skip: (parseInt(page) - 1) * parseInt(limit),
          take: parseInt(limit)
        }),
        prisma.refund.count({ where })
      ]);

      // 상태별 통계
      const stats = await prisma.refund.groupBy({
        by: ['status'],
        _count: { id: true }
      });

      const statsMap = {
        requested: 0,
        approved: 0,
        rejected: 0,
        completed: 0
      };
      stats.forEach(s => {
        statsMap[s.status] = s._count.id;
      });

      return success(res, {
        refunds,
        stats: statsMap,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          totalPages: Math.ceil(total / parseInt(limit))
        }
      }, '환불 목록 조회 성공');
    } catch (err) {
      logger.error('Get all refunds error:', { message: err.message });
      return error(res, '환불 목록 조회 중 오류가 발생했습니다.', 500, 'GET_REFUNDS_ERROR');
    }
  }

  /**
   * PUT /api/v1/admin/refunds/:id/approve
   * 환불 승인 (관리자)
   */
  async approveRefund(req, res) {
    try {
      const userId = req.user.userId;
      const { id } = req.params;
      const { testMode } = req.body; // 테스트 모드 (토스 연동 스킵)

      const refund = await prisma.refund.findUnique({
        where: { id: parseInt(id) },
        include: {
          order: {
            include: { payments: true }
          }
        }
      });

      if (!refund) {
        return error(res, '환불 내역을 찾을 수 없습니다.', 404, 'REFUND_NOT_FOUND');
      }

      if (refund.status !== 'requested') {
        return error(res, '승인 대기 상태의 환불만 승인할 수 있습니다.', 400, 'INVALID_STATUS');
      }

      // 환불 승인 전 재검증: 학원 쿠폰을 통해 학생이 사용했는지 확인
      const orderCredits = await prisma.usageCredit.findMany({
        where: { orderId: refund.orderId },
        include: {
          issuedCoupons: {
            include: {
              usages: true // 학생 쿠폰 사용 내역
            }
          }
        }
      });

      // 학원 본인이 직접 사용했는지 확인
      const academyUsed = orderCredits.some(c => c.usedCount > 0);
      if (academyUsed) {
        return error(res, '이미 이용권이 사용되어 환불이 불가합니다.', 400, 'CREDIT_ALREADY_USED');
      }

      // 학생이 쿠폰을 사용했는지 확인 (쿠폰 등록 후 분석 실행)
      for (const credit of orderCredits) {
        for (const coupon of credit.issuedCoupons) {
          // 학생이 쿠폰을 등록하고 분석을 실행했는지 확인
          const studentCredit = await prisma.usageCredit.findFirst({
            where: {
              academyCouponId: coupon.id,
              usedCount: { gt: 0 }
            }
          });

          if (studentCredit) {
            return error(
              res,
              '학생이 이미 이용권을 사용하여 환불이 불가합니다.',
              400,
              'STUDENT_ALREADY_USED'
            );
          }
        }
      }

      // 환불 승인 처리
      const updated = await prisma.refund.update({
        where: { id: parseInt(id) },
        data: {
          status: 'approved',
          processedBy: userId,
          processedAt: new Date()
        }
      });

      // 토스페이먼츠 환불 API 호출 (테스트 모드가 아닐 때만)
      const payment = refund.order?.payments?.[0];
      if (payment?.paymentKey && !testMode) {
        try {
          await tossPayments.cancelPayment({
            paymentKey: payment.paymentKey,
            cancelReason: refund.refundReason,
            cancelAmount: refund.refundAmount
          });
        } catch (tossError) {
          logger.error('Toss refund error:', { message: tossError.message });
          // 토스 환불 실패 시 롤백
          await prisma.refund.update({
            where: { id: parseInt(id) },
            data: { status: 'requested', processedBy: null, processedAt: null }
          });
          return error(res, '토스페이먼츠 환불 처리에 실패했습니다.', 500, 'TOSS_REFUND_ERROR');
        }
      } else if (testMode) {
        logger.info('Test mode: skipping Toss payment cancellation', { refundId: id });
        // 테스트 모드에서도 payment.status를 canceled로 변경
        if (payment) {
          await prisma.payment.update({
            where: { id: payment.id },
            data: { status: 'canceled' }
          });
        }
      }

      // 주문 상태 변경
      await prisma.order.update({
        where: { id: refund.orderId },
        data: { status: 'refunded' }
      });

      // 학원 환불 시 발행된 쿠폰 및 학생 이용권 무효화
      // 1. 해당 주문의 이용권(UsageCredit) 조회
      const creditsToInvalidate = await prisma.usageCredit.findMany({
        where: { orderId: refund.orderId },
        include: {
          issuedCoupons: true // 이 이용권에서 발행된 쿠폰들
        }
      });

      if (creditsToInvalidate.length > 0) {
        const creditIds = creditsToInvalidate.map(c => c.id);
        const couponIds = creditsToInvalidate.flatMap(c => c.issuedCoupons.map(coupon => coupon.id));

        // 2. 학원의 이용권 무효화
        await prisma.usageCredit.updateMany({
          where: { id: { in: creditIds } },
          data: { isActive: false }
        });

        if (couponIds.length > 0) {
          // 3. 발행된 쿠폰 무효화
          await prisma.academyCoupon.updateMany({
            where: { id: { in: couponIds } },
            data: { isActive: false }
          });

          // 4. 학생들이 받은 이용권 무효화 (해당 쿠폰으로 받은 이용권)
          await prisma.usageCredit.updateMany({
            where: { academyCouponId: { in: couponIds } },
            data: { isActive: false }
          });

          logger.info('Academy refund: invalidated coupons and student credits', {
            orderId: refund.orderId,
            creditCount: creditIds.length,
            couponCount: couponIds.length
          });
        }
      }

      // 환불 시 Discord 링크 및 채팅 비활성화
      const booking = await prisma.classBooking.findFirst({
        where: { orderId: refund.orderId },
        include: {
          student: {
            include: { user: { select: { id: true } } }
          },
          instructor: {
            include: { user: { select: { id: true } } }
          },
          class: { select: { title: true } }
        }
      });

      if (booking) {
        // Discord 링크 비활성화
        await prisma.classSession.updateMany({
          where: { bookingId: booking.id },
          data: { discordLink: null, linkActiveFrom: null }
        });

        // 채팅 비활성화
        await prisma.chatConversation.updateMany({
          where: { bookingId: booking.id },
          data: { isActive: false }
        });

        // 예약 상태 변경
        const updatedBooking = await prisma.classBooking.update({
          where: { id: booking.id },
          data: { status: 'refunded' }
        });
        logger.info(`[Refund] Booking ${booking.id} status updated to 'refunded'`, {
          bookingId: booking.id,
          previousStatus: booking.status,
          newStatus: updatedBooking.status
        });

        // 학생에게 환불 처리 알림 발송
        if (booking.student?.userId) {
          try {
            await scheduleNotificationService.sendNotification({
              userId: booking.student.userId,
              type: 'payment',
              title: '환불이 완료되었습니다',
              content: `${booking.class?.title || '수업'} 환불이 처리되었습니다. 더 이상 수업을 수강하실 수 없습니다.`,
              linkUrl: '/student/mypage/payment'
            });
          } catch (notifErr) {
            logger.warn('Failed to send refund notification:', { message: notifErr.message });
          }
        }

        // 강사에게도 알림 발송
        if (booking.instructor?.userId) {
          try {
            await scheduleNotificationService.sendNotification({
              userId: booking.instructor.userId,
              type: 'payment',
              title: '학생 환불 처리 알림',
              content: `${booking.class?.title || '수업'} 수업의 환불이 처리되어 학생이 수강을 중단합니다.`,
              linkUrl: '/instructor/mypage/students'
            });
          } catch (notifErr) {
            logger.warn('Failed to send refund notification to instructor:', { message: notifErr.message });
          }
        }
      }

      // 환불 완료 처리
      await prisma.refund.update({
        where: { id: parseInt(id) },
        data: {
          status: 'completed'
        }
      });

      return success(res, updated, '환불이 승인되었습니다.');
    } catch (err) {
      logger.error('Approve refund error:', { message: err.message });
      return error(res, '환불 승인 중 오류가 발생했습니다.', 500, 'APPROVE_REFUND_ERROR');
    }
  }

  /**
   * PUT /api/v1/admin/refunds/:id/reject
   * 환불 거절 (관리자)
   */
  async rejectRefund(req, res) {
    try {
      const userId = req.user.userId;
      const { id } = req.params;
      const { rejectionReason } = req.body;

      if (!rejectionReason) {
        return error(res, '거절 사유를 입력해주세요.', 400, 'REASON_REQUIRED');
      }

      const refund = await prisma.refund.findUnique({
        where: { id: parseInt(id) }
      });

      if (!refund) {
        return error(res, '환불 내역을 찾을 수 없습니다.', 404, 'REFUND_NOT_FOUND');
      }

      if (refund.status !== 'requested') {
        return error(res, '승인 대기 상태의 환불만 거절할 수 있습니다.', 400, 'INVALID_STATUS');
      }

      const updated = await prisma.refund.update({
        where: { id: parseInt(id) },
        data: {
          status: 'rejected',
          processedBy: userId,
          processedAt: new Date(),
          rawData: { rejectionReason }
        }
      });

      return success(res, updated, '환불이 거절되었습니다.');
    } catch (err) {
      logger.error('Reject refund error:', { message: err.message });
      return error(res, '환불 거절 중 오류가 발생했습니다.', 500, 'REJECT_REFUND_ERROR');
    }
  }
}

module.exports = new RefundController();
