/**
 * 정산 컨트롤러
 * 강사 정산 관리
 */
const { success, error } = require('../utils/response');
const logger = require('../utils/logger');
const prisma = require('../utils/prisma');
const { calculateSettlementDate } = require('../services/attendance-scheduler.service');

class SettlementController {
  /**
   * GET /api/v1/settlements/my
   * 내 정산 내역 조회 (강사)
   * 스펙: 강사에게는 지급 예정액만 표시, 총 매출/수수료율 미노출
   */
  async getMySettlements(req, res) {
    try {
      const userId = req.user.userId;
      const { year, month, status, page = 1, limit = 10 } = req.query;

      // 강사 프로필 조회
      const instructor = await prisma.instructor.findUnique({
        where: { userId }
      });

      if (!instructor) {
        return error(res, '강사 프로필이 없습니다.', 404, 'INSTRUCTOR_NOT_FOUND');
      }

      const where = {
        instructorId: instructor.id,
        ...(year && { year: parseInt(year) }),
        ...(month && { month: parseInt(month) }),
        ...(status && { status })
      };

      const [settlements, total] = await Promise.all([
        prisma.settlement.findMany({
          where,
          orderBy: [{ year: 'desc' }, { month: 'desc' }],
          skip: (parseInt(page) - 1) * parseInt(limit),
          take: parseInt(limit)
        }),
        prisma.settlement.count({ where })
      ]);

      // 총 정산 금액 통계 (누적 지급액)
      const totalStats = await prisma.settlement.aggregate({
        where: {
          instructorId: instructor.id,
          status: 'completed' // 지급 완료된 것만
        },
        _sum: {
          netAmount: true
        }
      });

      // 이번 달 지급 예정 금액
      const now = new Date();
      const currentYear = now.getFullYear();
      const currentMonth = now.getMonth() + 1;

      const thisMonthSettlement = await prisma.settlement.findFirst({
        where: {
          instructorId: instructor.id,
          year: currentYear,
          month: currentMonth,
          status: { in: ['pending', 'confirmed'] }
        }
      });

      // 강사용 응답 - 수수료/총매출 숨김
      const settlementsForInstructor = settlements.map(s => ({
        id: s.id,
        year: s.year,
        month: s.month,
        period: `${s.year}.${String(s.month).padStart(2, '0')}`,
        // 강사에게는 최종 지급액만 표시
        netAmount: s.netAmount,
        status: s.status,
        statusLabel: this.getStatusLabel(s.status),
        paidAt: s.paidAt,
        confirmedAt: s.confirmedAt
      }));

      return success(res, {
        settlements: settlementsForInstructor,
        summary: {
          expectedPayment: thisMonthSettlement?.netAmount || 0, // 이번 달 지급 예정
          totalPaid: totalStats._sum.netAmount || 0, // 누적 지급액
          paymentDay: 25 // 매월 25일 지급
        },
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          totalPages: Math.ceil(total / parseInt(limit))
        }
      }, '정산 내역 조회 성공');
    } catch (err) {
      logger.error('Get my settlements error:', { message: err.message });
      return error(res, '정산 내역 조회 중 오류가 발생했습니다.', 500, 'GET_SETTLEMENTS_ERROR');
    }
  }

  /**
   * GET /api/v1/admin/settlements
   * 전체 정산 목록 조회 (관리자)
   */
  async getAllSettlements(req, res) {
    try {
      const { year, month, status, instructorId, search, page = 1, limit = 20 } = req.query;

      const where = {
        ...(year && { year: parseInt(year) }),
        ...(month && { month: parseInt(month) }),
        ...(status && { status }),
        ...(instructorId && { instructorId: parseInt(instructorId) }),
        ...(search && {
          instructor: {
            OR: [
              { user: { name: { contains: search, mode: 'insensitive' } } },
              { displayName: { contains: search, mode: 'insensitive' } }
            ]
          }
        })
      };

      const [settlements, total] = await Promise.all([
        prisma.settlement.findMany({
          where,
          include: {
            instructor: {
              include: {
                user: {
                  select: { name: true, email: true, phone: true }
                }
              }
            },
            confirmer: {
              select: { name: true }
            }
          },
          orderBy: [{ year: 'desc' }, { month: 'desc' }],
          skip: (parseInt(page) - 1) * parseInt(limit),
          take: parseInt(limit)
        }),
        prisma.settlement.count({ where })
      ]);

      // 상태별 통계
      const stats = await prisma.settlement.groupBy({
        by: ['status'],
        _count: { id: true },
        _sum: { netAmount: true, totalRevenue: true, platformCommission: true }
      });

      // 관리자용 응답 - 전체 정보 표시
      const settlementsForAdmin = settlements.map(s => ({
        id: s.id,
        instructorId: s.instructorId,
        instructorName: s.instructor?.user?.name || s.instructor?.displayName || '알 수 없음',
        instructorEmail: s.instructor?.user?.email || '',
        year: s.year,
        month: s.month,
        period: `${s.year}.${String(s.month).padStart(2, '0')}.01 ~ ${s.year}.${String(s.month).padStart(2, '0')}.${new Date(s.year, s.month, 0).getDate()}`,
        // 관리자용 - 전체 정보
        totalRevenue: s.totalRevenue,
        platformCommission: s.platformCommission,
        refundAmount: s.refundAmount,
        netAmount: s.netAmount,
        bookingCount: s.bookingCount,
        status: s.status,
        statusLabel: this.getStatusLabel(s.status),
        holdReason: s.holdReason,
        confirmedAt: s.confirmedAt,
        confirmedByName: s.confirmer?.name,
        paidAt: s.paidAt,
        note: s.note
      }));

      return success(res, {
        settlements: settlementsForAdmin,
        stats,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          totalPages: Math.ceil(total / parseInt(limit))
        }
      }, '정산 목록 조회 성공');
    } catch (err) {
      logger.error('Get all settlements error:', { message: err.message });
      return error(res, '정산 목록 조회 중 오류가 발생했습니다.', 500, 'GET_SETTLEMENTS_ERROR');
    }
  }

  /**
   * POST /api/v1/admin/settlements/calculate
   * 월별 정산 계산 (관리자)
   * 예약(Booking) 단위로 담당 강사에게 정산
   *
   * 정산금 계산 공식:
   * - 정상 완료 (환불 없음): 총 컨설팅 금액 × (1 - 수수료율)
   * - 환불/분쟁 발생: (실제 진행 횟수 × 회당 단가) × (1 - 수수료율)
   */
  async calculateSettlements(req, res) {
    try {
      const { year, month, commissionRate = 10 } = req.body;

      if (!year || !month) {
        return error(res, '연도와 월을 입력해주세요.', 400, 'MISSING_REQUIRED_FIELDS');
      }

      // 정산대상(eligible) 또는 수강완료(completed) 상태인 예약
      const bookings = await prisma.classBooking.findMany({
        where: {
          settlementStatus: { in: ['eligible', 'confirmed'] }, // 정산대상 또는 확정된 것
          instructorId: { not: null },
          settlementId: null, // 아직 정산에 포함되지 않은 예약
          order: {
            status: 'paid'
          }
        },
        include: {
          order: true,
          class: true,
          instructor: true,
          disputes: {
            where: { status: 'resolved' }
          }
        }
      });

      // 강사별로 그룹화 및 정산금 계산
      const instructorSales = {};

      for (const booking of bookings) {
        const instructorId = booking.instructorId;
        const classInfo = booking.class;

        if (!classInfo || !classInfo.price || !classInfo.totalSessions) {
          logger.warn(`[Settlement] 클래스 정보 없음 - bookingId: ${booking.id}`);
          continue;
        }

        // 회당 컨설팅 단가
        const perSessionPrice = classInfo.price / classInfo.totalSessions;

        // 분쟁 처리 여부 확인
        const hasDispute = booking.disputes && booking.disputes.length > 0;

        let consultingRevenue;

        if (hasDispute) {
          // 분쟁 발생: 클래스 가격 - 환불금액
          // 환불금액은 관리자가 직접 입력한 금액
          const totalRefundAmount = booking.disputes.reduce((acc, d) => acc + d.refundAmount, 0);
          consultingRevenue = classInfo.price - totalRefundAmount;
          // 음수 방지
          if (consultingRevenue < 0) consultingRevenue = 0;
        } else if (booking.status === 'completed') {
          // 정상 완료: 총 컨설팅 금액
          consultingRevenue = classInfo.price;
        } else {
          // 진행 중 (eligible): 전체 금액으로 예상
          consultingRevenue = classInfo.price;
        }

        if (!instructorSales[instructorId]) {
          instructorSales[instructorId] = {
            totalRevenue: 0,
            totalRefund: 0, // 총 환불금액 (학생에게 환불한 금액)
            bookingCount: 0,
            bookingDetails: []
          };
        }

        // 분쟁 환불금액 합산 (정산 내역에 표시용)
        const refundForBooking = hasDispute
          ? booking.disputes.reduce((acc, d) => acc + d.refundAmount, 0)
          : 0;

        instructorSales[instructorId].totalRevenue += consultingRevenue;
        instructorSales[instructorId].totalRefund += refundForBooking;
        instructorSales[instructorId].bookingCount += 1;
        instructorSales[instructorId].bookingDetails.push({
          bookingId: booking.id,
          className: classInfo.title,
          originalPrice: classInfo.price,
          refundAmount: refundForBooking,
          revenue: consultingRevenue,
          hasDispute,
          progressCount: booking.progressCount,
          totalSessions: classInfo.totalSessions
        });
      }

      // 정산 데이터 생성/업데이트
      const settlements = [];
      for (const [instructorId, sales] of Object.entries(instructorSales)) {
        const instructor = await prisma.instructor.findUnique({
          where: { id: parseInt(instructorId) }
        });

        // 강사별 수수료율 적용 (없으면 기본값 사용)
        const rate = parseFloat(instructor?.commissionRate) || commissionRate;
        const platformCommission = Math.floor(sales.totalRevenue * (rate / 100));

        // 최종 정산금 = 총 수익(이미 환불금액 차감됨) - 수수료
        // 공식: (클래스가격 - 환불금액) × (1 - 수수료율)
        const netAmount = sales.totalRevenue - platformCommission;

        const settlement = await prisma.settlement.upsert({
          where: {
            instructorId_year_month: {
              instructorId: parseInt(instructorId),
              year: parseInt(year),
              month: parseInt(month)
            }
          },
          update: {
            totalRevenue: sales.totalRevenue,
            platformCommission,
            refundAmount: sales.totalRefund, // 학생에게 환불한 총 금액 (참고용)
            netAmount: netAmount > 0 ? netAmount : 0,
            bookingCount: sales.bookingCount,
            calculatedAt: new Date()
          },
          create: {
            instructorId: parseInt(instructorId),
            year: parseInt(year),
            month: parseInt(month),
            totalRevenue: sales.totalRevenue,
            platformCommission,
            refundAmount: sales.totalRefund,
            netAmount: netAmount > 0 ? netAmount : 0,
            bookingCount: sales.bookingCount,
            status: 'pending'
          }
        });
        settlements.push({
          ...settlement,
          details: sales.bookingDetails
        });
      }

      return success(res, {
        settlements,
        summary: {
          instructorCount: settlements.length,
          totalAmount: settlements.reduce((acc, s) => acc + s.netAmount, 0),
          totalRevenue: settlements.reduce((acc, s) => acc + s.totalRevenue, 0),
          totalCommission: settlements.reduce((acc, s) => acc + s.platformCommission, 0),
          totalDeduction: settlements.reduce((acc, s) => acc + s.refundAmount, 0)
        }
      }, `${year}년 ${month}월 정산이 계산되었습니다.`);
    } catch (err) {
      logger.error('Calculate settlements error:', { message: err.message, stack: err.stack });
      return error(res, '정산 계산 중 오류가 발생했습니다.', 500, 'CALCULATE_ERROR');
    }
  }

  /**
   * PUT /api/v1/admin/settlements/:id/confirm
   * 정산 확정 (관리자)
   */
  async confirmSettlement(req, res) {
    try {
      const userId = req.user.userId;
      const { id } = req.params;

      const settlement = await prisma.settlement.findUnique({
        where: { id: parseInt(id) }
      });

      if (!settlement) {
        return error(res, '정산 내역을 찾을 수 없습니다.', 404, 'SETTLEMENT_NOT_FOUND');
      }

      if (!['pending', 'eligible'].includes(settlement.status)) {
        return error(res, '정산대기 또는 정산대상 상태의 정산만 확정할 수 있습니다.', 400, 'INVALID_STATUS');
      }

      const updated = await prisma.settlement.update({
        where: { id: parseInt(id) },
        data: {
          status: 'confirmed',
          confirmedBy: userId,
          confirmedAt: new Date()
        }
      });

      return success(res, updated, '정산이 확정되었습니다. (지급대기 상태로 전환)');
    } catch (err) {
      logger.error('Confirm settlement error:', { message: err.message });
      return error(res, '정산 확정 중 오류가 발생했습니다.', 500, 'CONFIRM_ERROR');
    }
  }

  /**
   * PUT /api/v1/admin/settlements/:id/pay
   * 정산 지급 완료 (관리자)
   */
  async markAsPaid(req, res) {
    try {
      const { id } = req.params;

      const settlement = await prisma.settlement.findUnique({
        where: { id: parseInt(id) }
      });

      if (!settlement) {
        return error(res, '정산 내역을 찾을 수 없습니다.', 404, 'SETTLEMENT_NOT_FOUND');
      }

      if (settlement.status !== 'confirmed') {
        return error(res, '지급대기 상태의 정산만 지급 완료 처리할 수 있습니다.', 400, 'INVALID_STATUS');
      }

      const updated = await prisma.settlement.update({
        where: { id: parseInt(id) },
        data: {
          status: 'completed',
          paidAt: new Date()
        }
      });

      return success(res, updated, '지급 완료 처리되었습니다.');
    } catch (err) {
      logger.error('Mark as paid error:', { message: err.message });
      return error(res, '지급 완료 처리 중 오류가 발생했습니다.', 500, 'MARK_PAID_ERROR');
    }
  }

  /**
   * PUT /api/v1/admin/settlements/:id/hold
   * 정산 보류 (관리자)
   */
  async holdSettlement(req, res) {
    try {
      const { id } = req.params;
      const { reason } = req.body;

      if (!reason) {
        return error(res, '보류 사유를 입력해주세요.', 400, 'MISSING_REASON');
      }

      const settlement = await prisma.settlement.findUnique({
        where: { id: parseInt(id) }
      });

      if (!settlement) {
        return error(res, '정산 내역을 찾을 수 없습니다.', 404, 'SETTLEMENT_NOT_FOUND');
      }

      if (!['pending', 'confirmed'].includes(settlement.status)) {
        return error(res, '대기 또는 확정 상태의 정산만 보류할 수 있습니다.', 400, 'INVALID_STATUS');
      }

      const updated = await prisma.settlement.update({
        where: { id: parseInt(id) },
        data: {
          status: 'hold',
          holdReason: reason
        }
      });

      return success(res, updated, '정산이 보류 처리되었습니다.');
    } catch (err) {
      logger.error('Hold settlement error:', { message: err.message });
      return error(res, '정산 보류 처리 중 오류가 발생했습니다.', 500, 'HOLD_ERROR');
    }
  }

  /**
   * PUT /api/v1/admin/settlements/:id/release
   * 정산 보류 해제 (관리자)
   */
  async releaseSettlement(req, res) {
    try {
      const { id } = req.params;

      const settlement = await prisma.settlement.findUnique({
        where: { id: parseInt(id) }
      });

      if (!settlement) {
        return error(res, '정산 내역을 찾을 수 없습니다.', 404, 'SETTLEMENT_NOT_FOUND');
      }

      if (settlement.status !== 'hold') {
        return error(res, '보류 상태의 정산만 해제할 수 있습니다.', 400, 'INVALID_STATUS');
      }

      const updated = await prisma.settlement.update({
        where: { id: parseInt(id) },
        data: {
          status: 'eligible', // 보류 해제 시 정산대상으로 복원
          holdReason: null
        }
      });

      return success(res, updated, '정산 보류가 해제되었습니다. (정산대상 상태로 복원)');
    } catch (err) {
      logger.error('Release settlement error:', { message: err.message });
      return error(res, '보류 해제 중 오류가 발생했습니다.', 500, 'RELEASE_ERROR');
    }
  }

  /**
   * GET /api/v1/admin/settlements/export
   * 정산 내역 CSV 다운로드 (관리자)
   */
  async exportSettlements(req, res) {
    try {
      const { year, month, status } = req.query;

      const where = {
        ...(year && { year: parseInt(year) }),
        ...(month && { month: parseInt(month) }),
        ...(status && { status })
      };

      const settlements = await prisma.settlement.findMany({
        where,
        include: {
          instructor: {
            include: {
              user: {
                select: { name: true, email: true, phone: true }
              }
            }
          }
        },
        orderBy: [{ year: 'desc' }, { month: 'desc' }]
      });

      // CSV 헤더
      const headers = [
        '정산ID',
        '강사명',
        '이메일',
        '연락처',
        '연도',
        '월',
        '예약건수',
        '총매출',
        '플랫폼수수료',
        '환불차감',
        '정산금액',
        '상태',
        '보류사유',
        '확정일',
        '지급일'
      ];

      // CSV 데이터 행
      const rows = settlements.map(s => [
        s.id,
        s.instructor?.user?.name || '',
        s.instructor?.user?.email || '',
        s.instructor?.user?.phone || '',
        s.year,
        s.month,
        s.bookingCount || 0,
        s.totalRevenue,
        s.platformCommission,
        s.refundAmount || 0,
        s.netAmount,
        this.getStatusLabel(s.status),
        s.holdReason || '',
        s.confirmedAt ? new Date(s.confirmedAt).toLocaleDateString('ko-KR') : '',
        s.paidAt ? new Date(s.paidAt).toLocaleDateString('ko-KR') : ''
      ]);

      // CSV 문자열 생성
      const csvContent = [headers, ...rows]
        .map(row => row.map(cell => `"${String(cell).replace(/"/g, '""')}"`).join(','))
        .join('\n');

      // 파일명 생성
      const filename = year && month
        ? `settlements_${year}_${month}.csv`
        : `settlements_${new Date().toISOString().slice(0, 10)}.csv`;

      res.setHeader('Content-Type', 'text/csv; charset=utf-8');
      res.setHeader('Content-Disposition', `attachment; filename=${filename}`);
      // BOM for Excel 한글 호환
      return res.send('\uFEFF' + csvContent);
    } catch (err) {
      logger.error('Export settlements error:', { message: err.message });
      return error(res, '정산 내역 다운로드 중 오류가 발생했습니다.', 500, 'EXPORT_ERROR');
    }
  }

  /**
   * GET /api/v1/settlements/my/bookings
   * 내 학생별 정산 상태 조회 (강사)
   * 개별 booking의 정산 상태를 보여줌
   */
  async getMyBookingSettlements(req, res) {
    try {
      const userId = req.user.userId;
      const { status, classId, page = 1, limit = 20 } = req.query;

      // 강사 프로필 조회
      const instructor = await prisma.instructor.findUnique({
        where: { userId }
      });

      if (!instructor) {
        return error(res, '강사 프로필이 없습니다.', 404, 'INSTRUCTOR_NOT_FOUND');
      }

      const where = {
        instructorId: instructor.id,
        order: { status: 'paid' }, // 결제 완료된 것만
        ...(status && { settlementStatus: status }),
        ...(classId && { classId: parseInt(classId) })
      };

      const [bookings, total] = await Promise.all([
        prisma.classBooking.findMany({
          where,
          include: {
            student: {
              include: {
                user: {
                  select: { name: true, nickname: true }
                }
              }
            },
            class: {
              select: { title: true }
            },
            order: {
              select: { totalAmount: true, paidAt: true }
            },
            sessions: {
              select: { attendanceStatus: true }
            }
          },
          orderBy: { createdAt: 'desc' },
          skip: (parseInt(page) - 1) * parseInt(limit),
          take: parseInt(limit)
        }),
        prisma.classBooking.count({ where })
      ]);

      // 수수료율
      const commissionRate = parseFloat(instructor.commissionRate) || 10;

      // 강사용 응답 - 수수료 제외 금액만 표시
      const bookingsForInstructor = bookings.map(b => {
        const totalAmount = b.order?.totalAmount || 0;
        const netAmount = Math.floor(totalAmount * (1 - commissionRate / 100));
        const progressCount = b.progressCount || 0;

        // 정산일 계산 (eligibleAt 기준 익월 15일)
        let settlementDate = null;
        if (b.eligibleAt) {
          settlementDate = calculateSettlementDate(b.eligibleAt);
        }

        return {
          id: b.id,
          studentName: b.student?.user?.nickname || b.student?.user?.name || '학생',
          className: b.class?.title || '-',
          totalSessions: b.totalSessions,
          attendedSessions: progressCount,
          progressRate: Math.round((progressCount / b.totalSessions) * 100),
          // 강사에게는 수수료 제외 후 금액만 표시
          expectedAmount: netAmount,
          settlementStatus: b.settlementStatus,
          settlementStatusLabel: this.getSettlementStatusLabel(b.settlementStatus),
          // 정산 관련 날짜
          eligibleAt: b.eligibleAt,            // 정산대상 전환일
          settlementDate: settlementDate,       // 정산일 (익월 15일)
          paidAt: b.order?.paidAt,
          matchedAt: b.matchedAt
        };
      });

      // 상태별 통계
      const stats = await prisma.classBooking.groupBy({
        by: ['settlementStatus'],
        where: {
          instructorId: instructor.id,
          order: { status: 'paid' }
        },
        _count: { id: true }
      });

      return success(res, {
        bookings: bookingsForInstructor,
        stats: stats.reduce((acc, s) => {
          acc[s.settlementStatus] = s._count.id;
          return acc;
        }, {}),
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          totalPages: Math.ceil(total / parseInt(limit))
        }
      }, '학생별 정산 상태 조회 성공');
    } catch (err) {
      logger.error('Get my booking settlements error:', { message: err.message });
      return error(res, '정산 상태 조회 중 오류가 발생했습니다.', 500, 'GET_BOOKING_SETTLEMENTS_ERROR');
    }
  }

  /**
   * 정산 상태 레이블 반환 (booking용)
   */
  getSettlementStatusLabel(status) {
    const labels = {
      pending: '정산대기',    // 환불 가능 기간
      eligible: '정산대상',   // 1/3 이상 진행, 환불 불가
      confirmed: '지급대기',  // 정산 확정
      completed: '지급완료',
      hold: '보류'
    };
    return labels[status] || status;
  }

  /**
   * 상태 레이블 반환
   */
  getStatusLabel(status) {
    const labels = {
      pending: '정산대기',    // 환불 가능 기간
      eligible: '정산대상',   // 1/3 이상 진행, 환불 불가
      confirmed: '지급대기',  // 정산 확정
      completed: '지급완료',
      hold: '보류'
    };
    return labels[status] || status;
  }

  /**
   * 정산 확정 기한 확인 (정산일 5~7일 전까지)
   * @param {Date} settlementDate - 정산일
   * @returns {Object} - { canConfirm, deadline, daysUntilDeadline }
   */
  getConfirmationDeadline(settlementDate) {
    const now = new Date();
    const deadline = new Date(settlementDate);
    deadline.setDate(deadline.getDate() - 5); // 정산일 5일 전까지

    const startConfirmation = new Date(settlementDate);
    startConfirmation.setDate(startConfirmation.getDate() - 7); // 정산일 7일 전부터

    const daysUntilDeadline = Math.ceil((deadline - now) / (1000 * 60 * 60 * 24));
    const canConfirm = now >= startConfirmation && now <= deadline;

    return {
      canConfirm,
      deadline,
      daysUntilDeadline: Math.max(0, daysUntilDeadline)
    };
  }
}

module.exports = new SettlementController();
