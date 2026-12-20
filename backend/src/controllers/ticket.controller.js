/**
 * 이용권 컨트롤러
 * 이용권 조회, 통계, 사용 이력 관리
 */
const { success, error } = require('../utils/response');
const logger = require('../utils/logger');
const prisma = require('../utils/prisma');

class TicketController {
  /**
   * GET /api/v1/tickets/my
   * 내 이용권 현황 및 목록 조회
   */
  async getMyTickets(req, res) {
    try {
      const userId = req.user.userId;

      // 모든 이용권 조회 (활성화된 것만)
      const tickets = await prisma.usageCredit.findMany({
        where: {
          userId,
          isActive: true // 무효화된 이용권 제외
        },
        include: {
          plan: true,
          usageLogs: {
            orderBy: { usedAt: 'desc' },
            take: 10
          }
        },
        orderBy: { createdAt: 'desc' }
      });

      // 통계 계산 (생기부/실기 분류)
      const stats = {
        total: 0,
        studentRecord: 0, // 생기부
        practical: 0, // 실기
        completed: 0
      };

      tickets.forEach(ticket => {
        // 이용권이 남아있으면 1개로 카운트 (무제한도 1개)
        if (ticket.remainingCount > 0) {
          stats.total += 1;

          // 카테고리별 분류 (생기부/실기) - 이용권 개수로 카운트
          const category = ticket.category;

          if (category === '생기부') {
            stats.studentRecord += 1;
          } else if (category === '실기') {
            stats.practical += 1;
          } else if (category === '통합') {
            // 통합권은 양쪽에 모두 카운트
            stats.studentRecord += 1;
            stats.practical += 1;
          } else if (ticket.ticketType === 'unlimited' && !category) {
            // 무제한권인데 카테고리 미지정 → 양쪽에 모두 카운트
            stats.studentRecord += 1;
            stats.practical += 1;
          }
        }
        stats.completed += ticket.usedCount;
      });

      // ticketType별 그룹화: 무제한 / 1건분석(카테고리별)
      const unlimitedTickets = {
        name: '무제한 이용권',
        remaining: 0,
        tickets: []
      };

      const singleTicketsByCategory = {}; // 1건 분석 이용권 (카테고리별)

      tickets.forEach(ticket => {
        const ticketData = {
          id: ticket.id,
          productName: ticket.productName || ticket.plan?.name || 'AI 분석 이용권',
          category: ticket.category,
          ticketType: ticket.ticketType,
          status: ticket.remainingCount > 0 ? '사용가능' : '사용완료',
          usedCount: ticket.usedCount,
          totalCount: ticket.totalCount,
          remainingCount: ticket.remainingCount,
          validMonths: ticket.validMonths,
          expiresAt: ticket.expiresAt,
          purchasedAt: ticket.purchasedAt,
          usageHistory: ticket.usageLogs.map(log => ({
            id: log.id,
            universityName: log.universityName,
            department: log.department,
            usedAt: log.usedAt
          }))
        };

        if (ticket.ticketType === 'unlimited') {
          // 무제한 이용권 - 이용권 개수로 카운트 (무제한도 1개)
          if (ticket.remainingCount > 0) {
            unlimitedTickets.remaining += 1;
          }
          unlimitedTickets.tickets.push(ticketData);
        } else {
          // 1건 분석 이용권 (카테고리별 분류)
          const category = ticket.category || '기타';
          if (!singleTicketsByCategory[category]) {
            singleTicketsByCategory[category] = {
              name: category,
              remaining: 0,
              tickets: []
            };
          }
          // 이용권 개수로 카운트
          if (ticket.remainingCount > 0) {
            singleTicketsByCategory[category].remaining += 1;
          }
          singleTicketsByCategory[category].tickets.push(ticketData);
        }
      });

      return success(res, {
        stats,
        unlimitedTickets,
        singleTickets: Object.values(singleTicketsByCategory)
      }, '이용권 현황 조회 성공');
    } catch (err) {
      logger.error('Get my tickets error:', { message: err.message });
      return error(res, '이용권 현황 조회 중 오류가 발생했습니다.', 500, 'GET_TICKETS_ERROR');
    }
  }

  /**
   * GET /api/v1/tickets/:id
   * 이용권 상세 조회
   */
  async getTicketById(req, res) {
    try {
      const userId = req.user.userId;
      const { id } = req.params;

      const ticket = await prisma.usageCredit.findFirst({
        where: {
          id: parseInt(id),
          userId
        },
        include: {
          plan: true,
          usageLogs: {
            orderBy: { usedAt: 'desc' }
          }
        }
      });

      if (!ticket) {
        return error(res, '이용권을 찾을 수 없습니다.', 404, 'TICKET_NOT_FOUND');
      }

      return success(res, {
        id: ticket.id,
        productName: ticket.productName || ticket.plan?.name || 'AI 분석 이용권',
        category: ticket.category,
        status: ticket.remainingCount > 0 ? '사용가능' : '사용완료',
        usedCount: ticket.usedCount,
        totalCount: ticket.totalCount,
        remainingCount: ticket.remainingCount,
        validMonths: ticket.validMonths,
        expiresAt: ticket.expiresAt,
        purchasedAt: ticket.purchasedAt,
        usageHistory: ticket.usageLogs.map(log => ({
          id: log.id,
          universityName: log.universityName,
          department: log.department,
          usageType: log.usageType,
          usedAt: log.usedAt
        }))
      }, '이용권 상세 조회 성공');
    } catch (err) {
      logger.error('Get ticket by id error:', { message: err.message });
      return error(res, '이용권 조회 중 오류가 발생했습니다.', 500, 'GET_TICKET_ERROR');
    }
  }

  /**
   * POST /api/v1/tickets/:id/use
   * 이용권 사용 (AI 분석 시 호출)
   */
  async useTicket(req, res) {
    try {
      const userId = req.user.userId;
      const { id } = req.params;
      const { universityName, department, usageType, reportId } = req.body;

      const ticket = await prisma.usageCredit.findFirst({
        where: {
          id: parseInt(id),
          userId,
          remainingCount: { gt: 0 },
          isActive: true // 무효화된 이용권 제외
        }
      });

      if (!ticket) {
        return error(res, '사용 가능한 이용권이 없습니다.', 400, 'NO_AVAILABLE_TICKET');
      }

      // 유효기간 확인
      if (ticket.expiresAt && new Date(ticket.expiresAt) < new Date()) {
        return error(res, '이용권이 만료되었습니다.', 400, 'TICKET_EXPIRED');
      }

      // 트랜잭션으로 사용 처리
      const [updatedTicket, usageLog] = await prisma.$transaction([
        prisma.usageCredit.update({
          where: { id: parseInt(id) },
          data: {
            usedCount: { increment: 1 },
            remainingCount: { decrement: 1 }
          }
        }),
        prisma.ticketUsageLog.create({
          data: {
            usageCreditId: parseInt(id),
            reportId,
            universityName,
            department,
            usageType: usageType || 'ai_analysis'
          }
        })
      ]);

      return success(res, {
        ticket: {
          id: updatedTicket.id,
          remainingCount: updatedTicket.remainingCount,
          usedCount: updatedTicket.usedCount
        },
        usageLog: {
          id: usageLog.id,
          usedAt: usageLog.usedAt
        }
      }, '이용권이 사용되었습니다.', 200);
    } catch (err) {
      logger.error('Use ticket error:', { message: err.message });
      return error(res, '이용권 사용 중 오류가 발생했습니다.', 500, 'USE_TICKET_ERROR');
    }
  }

  /**
   * GET /api/v1/tickets/usage-history
   * 전체 사용 이력 조회
   */
  async getUsageHistory(req, res) {
    try {
      const userId = req.user.userId;
      const { page = 1, limit = 20 } = req.query;

      // 먼저 사용자의 이용권 ID들을 조회
      const userTickets = await prisma.usageCredit.findMany({
        where: { userId },
        select: { id: true }
      });

      const ticketIds = userTickets.map(t => t.id);

      const [logs, total] = await Promise.all([
        prisma.ticketUsageLog.findMany({
          where: {
            usageCreditId: { in: ticketIds }
          },
          include: {
            usageCredit: {
              select: {
                productName: true,
                category: true
              }
            }
          },
          orderBy: { usedAt: 'desc' },
          skip: (parseInt(page) - 1) * parseInt(limit),
          take: parseInt(limit)
        }),
        prisma.ticketUsageLog.count({
          where: {
            usageCreditId: { in: ticketIds }
          }
        })
      ]);

      return success(res, {
        logs: logs.map(log => ({
          id: log.id,
          productName: log.usageCredit?.productName || 'AI 분석 이용권',
          category: log.usageCredit?.category,
          universityName: log.universityName,
          department: log.department,
          usageType: log.usageType,
          usedAt: log.usedAt
        })),
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          totalPages: Math.ceil(total / parseInt(limit))
        }
      }, '사용 이력 조회 성공');
    } catch (err) {
      logger.error('Get usage history error:', { message: err.message });
      return error(res, '사용 이력 조회 중 오류가 발생했습니다.', 500, 'GET_HISTORY_ERROR');
    }
  }

  /**
   * GET /api/v1/tickets/academy
   * 학원용 이용권 현황 조회
   * 문서 기준: 발행 버튼을 눌러야 쿠폰이 생성됨 (구매 즉시 X)
   */
  async getAcademyTickets(req, res) {
    try {
      const userId = req.user.userId;

      // 학원 정보 조회
      const user = await prisma.user.findUnique({
        where: { id: userId },
        include: { academy: true }
      });

      if (!user || !user.academy) {
        return error(res, '학원 계정이 아닙니다.', 403, 'NOT_ACADEMY');
      }

      const academyId = user.academy.id;

      // 1. 보유한 이용권(UsageCredit) 조회 - 발행 가능 횟수 (활성화된 것만)
      const usageCredits = await prisma.usageCredit.findMany({
        where: {
          userId,
          isActive: true // 무효화된 이용권 제외
        },
        include: { plan: true },
        orderBy: { createdAt: 'desc' }
      });

      // 2. 발행된 쿠폰(AcademyCoupon) 조회 (활성화된 것만)
      const issuedCoupons = await prisma.academyCoupon.findMany({
        where: {
          academyId,
          isActive: true // 무효화된 쿠폰 제외
        },
        include: {
          usages: {
            include: {
              student: {
                include: { user: true }
              }
            }
          }
        },
        orderBy: { createdAt: 'desc' }
      });

      // 통계 계산
      let totalPurchased = 0;  // 총 구매한 횟수
      let totalIssued = 0;     // 발행된 쿠폰 수
      let totalUsed = 0;       // 사용된 쿠폰 수
      let remainingToIssue = 0; // 발행 가능 횟수

      // 카테고리별 통계
      let usedEarly = 0;
      let usedRegular = 0;
      let unusedEarly = 0;
      let unusedRegular = 0;

      // UsageCredit 기반 통계
      usageCredits.forEach(credit => {
        totalPurchased += credit.totalCount;
        remainingToIssue += credit.remainingCount;

        const isEarly = credit.creditType === 'ai_report' || credit.creditType === 'early_admission';
        if (isEarly) {
          unusedEarly += credit.remainingCount;
        } else {
          unusedRegular += credit.remainingCount;
        }
      });

      // 발행된 쿠폰 기반 통계
      issuedCoupons.forEach(coupon => {
        totalIssued += 1;
        if (coupon.usedCount > 0) {
          totalUsed += 1;
          const isEarly = coupon.creditType === 'ai_report' || coupon.creditType === 'early_admission';
          if (isEarly) usedEarly += 1;
          else usedRegular += 1;
        }
      });

      // 프론트엔드 기대 구조로 변환
      // 이용권 타입별로 그룹화
      const ticketsByType = {};

      usageCredits.forEach(credit => {
        const typeName = credit.productName || credit.plan?.name || 'AI 분석 이용권';
        if (!ticketsByType[typeName]) {
          ticketsByType[typeName] = {
            id: credit.id,
            type: typeName,
            creditType: credit.creditType,
            total: 0,
            remaining: 0,  // 발행 가능 횟수
            items: []      // 발행된 쿠폰들
          };
        }
        ticketsByType[typeName].total += credit.totalCount;
        ticketsByType[typeName].remaining += credit.remainingCount;
      });

      // 발행된 쿠폰을 items에 추가
      issuedCoupons.forEach(coupon => {
        // creditType에 맞는 ticket 찾기
        const ticket = Object.values(ticketsByType).find(t => t.creditType === coupon.creditType);
        if (ticket) {
          const usage = coupon.usages[0];
          ticket.items.push({
            id: coupon.id,
            code: coupon.couponCode,
            status: coupon.usedCount > 0 ? 'used' : 'issued',
            usedBy: usage ? {
              studentId: usage.student?.id,
              studentName: usage.student?.user?.name || usage.student?.user?.nickname,
              usedAt: usage.usedAt
            } : null,
            createdAt: coupon.createdAt
          });
        }
      });

      const formattedTickets = Object.values(ticketsByType);

      return success(res, {
        total: totalPurchased,
        issued: totalIssued,
        used: totalUsed,
        unused: remainingToIssue,  // 발행 가능 횟수
        usedEarly,
        usedRegular,
        unusedEarly,
        unusedRegular,
        tickets: formattedTickets
      }, '학원 이용권 현황 조회 성공');
    } catch (err) {
      logger.error('Get academy tickets error:', { message: err.message });
      return error(res, '이용권 현황 조회 중 오류가 발생했습니다.', 500, 'GET_ACADEMY_TICKETS_ERROR');
    }
  }

  /**
   * POST /api/v1/tickets/:id/issue
   * 이용권 발행 (쿠폰 코드 생성)
   * body: { count: 발행 개수 (기본 1), creditType: 이용권 타입 (선택) }
   */
  async issueTicket(req, res) {
    try {
      const userId = req.user.userId;
      const { id } = req.params;
      const { count = 1, creditType } = req.body;

      const issueCount = Math.max(1, Math.min(parseInt(count) || 1, 100)); // 1~100개 제한

      // 학원 정보 조회
      const user = await prisma.user.findUnique({
        where: { id: userId },
        include: { academy: true }
      });

      if (!user || !user.academy) {
        return error(res, '학원 계정만 쿠폰을 발행할 수 있습니다.', 403, 'NOT_ACADEMY');
      }

      const academyId = user.academy.id;

      // 이용권 조회 - 먼저 특정 ID로 조회, 없으면 creditType으로 조회
      let ticket = await prisma.usageCredit.findFirst({
        where: {
          id: parseInt(id),
          userId,
          remainingCount: { gte: issueCount },
          isActive: true // 무효화된 이용권 제외
        }
      });

      // ID로 조회 실패 시, creditType으로 다시 조회 (동일 타입의 다른 이용권 사용)
      if (!ticket && creditType) {
        ticket = await prisma.usageCredit.findFirst({
          where: {
            userId,
            creditType,
            remainingCount: { gte: issueCount },
            isActive: true
          },
          orderBy: { expiresAt: 'asc' } // 만료일이 가까운 것부터 사용
        });
      }

      // 그래도 없으면, 해당 유저의 아무 이용권이나 찾기
      if (!ticket) {
        ticket = await prisma.usageCredit.findFirst({
          where: {
            userId,
            remainingCount: { gte: issueCount },
            isActive: true
          },
          orderBy: { expiresAt: 'asc' }
        });
      }

      if (!ticket) {
        return error(res, `발행 가능한 이용권이 부족합니다. (요청: ${issueCount}개)`, 400, 'NO_AVAILABLE_TICKET');
      }

      // 쿠폰 코드 생성 함수
      const generateCouponCode = () => {
        const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; // 혼동 문자 제외
        let code = 'ATD-';
        for (let i = 0; i < 6; i++) {
          code += chars.charAt(Math.floor(Math.random() * chars.length));
        }
        return code;
      };

      // 트랜잭션으로 처리
      const result = await prisma.$transaction(async (tx) => {
        // 1. 이용권 remainingCount 감소 (찾은 ticket의 ID 사용)
        const updatedTicket = await tx.usageCredit.update({
          where: { id: ticket.id },
          data: {
            remainingCount: { decrement: issueCount }
          }
        });

        // 2. 쿠폰 생성
        const coupons = [];
        for (let i = 0; i < issueCount; i++) {
          let couponCode;
          let attempts = 0;
          // 중복 코드 방지
          do {
            couponCode = generateCouponCode();
            attempts++;
          } while (attempts < 10 && await tx.academyCoupon.findUnique({ where: { couponCode } }));

          const coupon = await tx.academyCoupon.create({
            data: {
              academyId,
              usageCreditId: ticket.id, // 어떤 이용권에서 발행되었는지 추적
              couponCode,
              creditType: ticket.creditType,
              quantity: 1,
              expiresAt: ticket.expiresAt
            }
          });
          coupons.push(coupon);
        }

        return { updatedTicket, coupons };
      });

      return success(res, {
        issuedCount: result.coupons.length,
        coupons: result.coupons.map(c => ({
          id: c.id,
          code: c.couponCode,
          creditType: c.creditType
        })),
        remainingCount: result.updatedTicket.remainingCount
      }, `${result.coupons.length}개의 쿠폰이 발행되었습니다.`, 201);
    } catch (err) {
      logger.error('Issue ticket error:', { message: err.message });
      return error(res, '이용권 발행 중 오류가 발생했습니다.', 500, 'ISSUE_TICKET_ERROR');
    }
  }

  /**
   * GET /api/v1/tickets/available
   * 사용 가능한 이용권 조회 (분석 시 선택용)
   */
  async getAvailableTickets(req, res) {
    try {
      const userId = req.user.userId;
      const { category } = req.query; // 수시, 정시 필터

      const where = {
        userId,
        remainingCount: { gt: 0 },
        isActive: true, // 무효화된 이용권 제외
        OR: [
          { expiresAt: null },
          { expiresAt: { gt: new Date() } }
        ]
      };

      if (category) {
        where.category = category;
      }

      const tickets = await prisma.usageCredit.findMany({
        where,
        include: {
          plan: true
        },
        orderBy: [
          { expiresAt: 'asc' }, // 만료 임박 순
          { createdAt: 'asc' }
        ]
      });

      return success(res, tickets.map(ticket => ({
        id: ticket.id,
        productName: ticket.productName || ticket.plan?.name || 'AI 분석 이용권',
        category: ticket.category,
        remainingCount: ticket.remainingCount,
        expiresAt: ticket.expiresAt
      })), '사용 가능한 이용권 조회 성공');
    } catch (err) {
      logger.error('Get available tickets error:', { message: err.message });
      return error(res, '이용권 조회 중 오류가 발생했습니다.', 500, 'GET_AVAILABLE_ERROR');
    }
  }
}

module.exports = new TicketController();
