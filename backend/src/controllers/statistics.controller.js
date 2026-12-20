/**
 * 통계 컨트롤러
 * 관리자용 통계 데이터 제공
 */
const { success, error } = require('../utils/response');
const prisma = require('../utils/prisma');

class StatisticsController {
  /**
   * GET /api/v1/admin/statistics
   * 통계 대시보드 데이터
   */
  async getStatistics(req, res) {
    try {
      const { range = 'month', startDate, endDate } = req.query;

      // 날짜 범위 계산
      let dateFrom = new Date();
      let dateTo = new Date();

      switch (range) {
        case 'today':
          dateFrom.setHours(0, 0, 0, 0);
          break;
        case 'week':
          dateFrom.setDate(dateFrom.getDate() - 7);
          break;
        case 'month':
          dateFrom.setMonth(dateFrom.getMonth() - 1);
          break;
        case 'quarter':
          dateFrom.setMonth(dateFrom.getMonth() - 3);
          break;
        case 'year':
          dateFrom.setFullYear(dateFrom.getFullYear() - 1);
          break;
        case 'custom':
          if (startDate) dateFrom = new Date(startDate);
          if (endDate) dateTo = new Date(endDate);
          break;
      }

      // 총 매출 (결제 완료된 주문)
      const totalRevenue = await prisma.order.aggregate({
        where: {
          status: 'paid',
          createdAt: { gte: dateFrom, lte: dateTo }
        },
        _sum: { finalAmount: true }
      });

      // 이전 기간 매출 (트렌드 계산용)
      const prevDateFrom = new Date(dateFrom);
      const prevDateTo = new Date(dateFrom);
      prevDateFrom.setTime(prevDateFrom.getTime() - (dateTo.getTime() - dateFrom.getTime()));

      const prevRevenue = await prisma.order.aggregate({
        where: {
          status: 'paid',
          createdAt: { gte: prevDateFrom, lte: prevDateTo }
        },
        _sum: { finalAmount: true }
      });

      // 신규 가입 회원 수
      const newUsers = await prisma.user.count({
        where: {
          role: { not: 'admin' },
          createdAt: { gte: dateFrom, lte: dateTo }
        }
      });

      const prevNewUsers = await prisma.user.count({
        where: {
          role: { not: 'admin' },
          createdAt: { gte: prevDateFrom, lte: prevDateTo }
        }
      });

      // AI 분석 건수
      const aiReportCount = await prisma.aiReport.count({
        where: {
          createdAt: { gte: dateFrom, lte: dateTo }
        }
      });

      const prevAiReportCount = await prisma.aiReport.count({
        where: {
          createdAt: { gte: prevDateFrom, lte: prevDateTo }
        }
      });

      // 수업 건수
      const classBookingCount = await prisma.classBooking.count({
        where: {
          status: 'completed',
          createdAt: { gte: dateFrom, lte: dateTo }
        }
      });

      const prevClassBookingCount = await prisma.classBooking.count({
        where: {
          status: 'completed',
          createdAt: { gte: prevDateFrom, lte: prevDateTo }
        }
      });

      // 총 회원수
      const totalUsers = await prisma.user.count({
        where: { role: { not: 'admin' } }
      });

      // 월별 매출 추이 (최근 12개월)
      const monthlyRevenue = [];
      for (let i = 11; i >= 0; i--) {
        const monthStart = new Date();
        monthStart.setMonth(monthStart.getMonth() - i);
        monthStart.setDate(1);
        monthStart.setHours(0, 0, 0, 0);

        const monthEnd = new Date(monthStart);
        monthEnd.setMonth(monthEnd.getMonth() + 1);
        monthEnd.setDate(0);
        monthEnd.setHours(23, 59, 59, 999);

        const revenue = await prisma.order.aggregate({
          where: {
            status: 'paid',
            createdAt: { gte: monthStart, lte: monthEnd }
          },
          _sum: { finalAmount: true }
        });

        monthlyRevenue.push({
          month: monthStart.getMonth() + 1,
          year: monthStart.getFullYear(),
          revenue: revenue._sum.finalAmount || 0
        });
      }

      // 인기 강사 TOP 5 (수업 횟수 기준)
      const topInstructors = await prisma.classBooking.groupBy({
        by: ['instructorId'],
        where: {
          createdAt: { gte: dateFrom, lte: dateTo }
        },
        _count: { id: true },
        orderBy: { _count: { id: 'desc' } },
        take: 5
      });

      // 강사 정보 가져오기
      const instructorIds = topInstructors.map(t => t.instructorId);
      const instructors = await prisma.instructor.findMany({
        where: { id: { in: instructorIds } },
        include: { user: { select: { name: true } } }
      });

      const topInstructorsData = topInstructors.map((t, index) => {
        const instructor = instructors.find(i => i.id === t.instructorId);
        return {
          id: t.instructorId,
          rank: index + 1,
          name: instructor?.user?.name || instructor?.displayName || '알 수 없음',
          classCount: t._count.id,
          revenue: 0
        };
      });

      // 서비스별 이용 현황
      const aiUsage = await prisma.aiReport.count({
        where: { createdAt: { gte: dateFrom, lte: dateTo } }
      });

      const classUsage = await prisma.classBooking.count({
        where: {
          status: 'completed',
          createdAt: { gte: dateFrom, lte: dateTo }
        }
      });

      const totalUsage = aiUsage + classUsage;
      const serviceUsage = {
        total: totalUsage,
        ai: { count: aiUsage, percentage: totalUsage > 0 ? Math.round((aiUsage / totalUsage) * 100) : 0 },
        class: { count: classUsage, percentage: totalUsage > 0 ? Math.round((classUsage / totalUsage) * 100) : 0 }
      };

      // 트렌드 계산 함수
      const calcTrend = (current, prev) => {
        if (prev === 0) return current > 0 ? 100 : 0;
        return Math.round(((current - prev) / prev) * 100 * 10) / 10;
      };

      return success(res, {
        summary: {
          totalRevenue: totalRevenue._sum.finalAmount || 0,
          revenueTrend: calcTrend(totalRevenue._sum.finalAmount || 0, prevRevenue._sum.finalAmount || 0),
          newUsers,
          newUsersTrend: calcTrend(newUsers, prevNewUsers),
          aiReportCount,
          aiReportTrend: calcTrend(aiReportCount, prevAiReportCount),
          classBookingCount,
          classBookingTrend: calcTrend(classBookingCount, prevClassBookingCount),
          totalUsers
        },
        monthlyRevenue,
        topInstructors: topInstructorsData,
        serviceUsage,
        dateRange: { from: dateFrom, to: dateTo }
      }, '통계 데이터 조회 성공');
    } catch (err) {
      console.error('Statistics error:', err);
      return error(res, '통계 데이터 조회 중 오류가 발생했습니다.', 500);
    }
  }
}

module.exports = new StatisticsController();
