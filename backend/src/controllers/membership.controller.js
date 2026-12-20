const { success, error } = require('../utils/response');
const prisma = require('../utils/prisma');

/**
 * 이용권(멤버십) 컨트롤러
 */
class MembershipController {
  // =====================
  // 공개 API
  // =====================

  /**
   * GET /api/v1/membership/plans
   * 이용권 상품 목록 조회 (활성화된 것만)
   * isPopular는 DB에 저장된 값 그대로 사용 (수동 설정)
   */
  async getPlans(req, res) {
    try {
      const { target, ticketType } = req.query;

      const where = {
        isActive: true // 활성화된 이용권만 조회
      };

      if (target && ['student', 'academy'].includes(target)) {
        where.target = target;
      }

      if (ticketType && ['single', 'unlimited'].includes(ticketType)) {
        where.ticketType = ticketType;
      }

      const plans = await prisma.membershipPlan.findMany({
        where,
        orderBy: { displayOrder: 'asc' }
      });

      return success(res, plans, '이용권 목록 조회 성공');
    } catch (err) {
      console.error('Get membership plans error:', err);
      return error(res, '서버 오류가 발생했습니다.', 500);
    }
  }

  /**
   * GET /api/v1/membership/plans/:id
   * 이용권 상품 상세 조회
   */
  async getPlanById(req, res) {
    try {
      const { id } = req.params;

      const plan = await prisma.membershipPlan.findUnique({
        where: { id: parseInt(id) }
      });

      if (!plan) {
        return error(res, '이용권을 찾을 수 없습니다.', 404);
      }

      return success(res, plan, '이용권 상세 조회 성공');
    } catch (err) {
      console.error('Get membership plan detail error:', err);
      return error(res, '서버 오류가 발생했습니다.', 500);
    }
  }

  // =====================
  // Admin API
  // =====================

  /**
   * GET /api/v1/admin/membership/plans
   * 전체 이용권 목록 조회 (비활성화 포함, 판매량 포함)
   */
  async getAdminPlans(req, res) {
    try {
      const { target, ticketType } = req.query;

      const where = {};

      if (target && ['student', 'academy'].includes(target)) {
        where.target = target;
      }

      if (ticketType && ['single', 'unlimited'].includes(ticketType)) {
        where.ticketType = ticketType;
      }

      const plans = await prisma.membershipPlan.findMany({
        where,
        orderBy: { displayOrder: 'asc' }
      });

      // 각 플랜별 판매량 조회
      const salesCounts = await prisma.usageCredit.groupBy({
        by: ['planId'],
        _count: {
          planId: true
        },
        where: {
          planId: {
            not: null
          }
        }
      });

      // planId를 key로 하는 판매량 맵 생성
      const salesMap = {};
      salesCounts.forEach(item => {
        salesMap[item.planId] = item._count.planId;
      });

      // 판매량 정보 추가
      const plansWithSales = plans.map(plan => ({
        ...plan,
        salesCount: salesMap[plan.id] || 0
      }));

      return success(res, plansWithSales, '이용권 목록 조회 성공');
    } catch (err) {
      console.error('Get admin membership plans error:', err);
      return error(res, '서버 오류가 발생했습니다.', 500);
    }
  }

  /**
   * POST /api/v1/admin/membership/plans
   * 이용권 상품 생성
   */
  async createPlan(req, res) {
    try {
      const {
        name,
        description,
        target,
        ticketType,
        admissionTypes,
        categories,
        originalPrice,
        discountRate,
        currentPrice,
        creditCount,
        validDays,
        features,
        isFeatured,
        isPopular,
        displayOrder,
        promotionStart,
        promotionEnd
      } = req.body;

      if (!name || !target || !originalPrice || !currentPrice || !creditCount) {
        return error(res, '필수 항목을 입력해주세요.', 400);
      }

      if (!['student', 'academy'].includes(target)) {
        return error(res, '올바른 대상을 선택해주세요.', 400);
      }

      const plan = await prisma.membershipPlan.create({
        data: {
          name,
          description,
          target,
          ticketType: ticketType || 'single',
          admissionTypes: admissionTypes || [],
          categories: categories || [],
          originalPrice,
          discountRate,
          currentPrice,
          creditCount,
          validDays,
          features: features || [],
          isFeatured: isFeatured || false,
          isPopular: isPopular || false,
          displayOrder: displayOrder || 0,
          promotionStart: promotionStart ? new Date(promotionStart) : null,
          promotionEnd: promotionEnd ? new Date(promotionEnd) : null
        }
      });

      return success(res, plan, '이용권이 생성되었습니다.', 201);
    } catch (err) {
      console.error('Create membership plan error:', err);
      return error(res, '서버 오류가 발생했습니다.', 500);
    }
  }

  /**
   * PUT /api/v1/admin/membership/plans/:id
   * 이용권 상품 수정
   */
  async updatePlan(req, res) {
    try {
      const { id } = req.params;
      const {
        name,
        description,
        target,
        ticketType,
        admissionTypes,
        categories,
        originalPrice,
        discountRate,
        currentPrice,
        creditCount,
        validDays,
        features,
        isFeatured,
        isPopular,
        isActive,
        displayOrder,
        promotionStart,
        promotionEnd
      } = req.body;

      const existingPlan = await prisma.membershipPlan.findUnique({
        where: { id: parseInt(id) }
      });

      if (!existingPlan) {
        return error(res, '이용권을 찾을 수 없습니다.', 404);
      }

      const updateData = {};

      if (name !== undefined) updateData.name = name;
      if (description !== undefined) updateData.description = description;
      if (target !== undefined) {
        if (!['student', 'academy'].includes(target)) {
          return error(res, '올바른 대상을 선택해주세요.', 400);
        }
        updateData.target = target;
      }
      if (ticketType !== undefined) updateData.ticketType = ticketType;
      if (admissionTypes !== undefined) updateData.admissionTypes = admissionTypes;
      if (categories !== undefined) updateData.categories = categories;
      if (originalPrice !== undefined) updateData.originalPrice = originalPrice;
      if (discountRate !== undefined) updateData.discountRate = discountRate;
      if (currentPrice !== undefined) updateData.currentPrice = currentPrice;
      if (creditCount !== undefined) updateData.creditCount = creditCount;
      if (validDays !== undefined) updateData.validDays = validDays;
      if (features !== undefined) updateData.features = features;
      if (isFeatured !== undefined) updateData.isFeatured = isFeatured;
      if (isPopular !== undefined) updateData.isPopular = isPopular;
      if (isActive !== undefined) updateData.isActive = isActive;
      if (displayOrder !== undefined) updateData.displayOrder = displayOrder;
      if (promotionStart !== undefined) {
        updateData.promotionStart = promotionStart ? new Date(promotionStart) : null;
      }
      if (promotionEnd !== undefined) {
        updateData.promotionEnd = promotionEnd ? new Date(promotionEnd) : null;
      }

      const plan = await prisma.membershipPlan.update({
        where: { id: parseInt(id) },
        data: updateData
      });

      return success(res, plan, '이용권이 수정되었습니다.');
    } catch (err) {
      console.error('Update membership plan error:', err);
      return error(res, '서버 오류가 발생했습니다.', 500);
    }
  }

  /**
   * DELETE /api/v1/admin/membership/plans/:id
   * 이용권 상품 삭제
   */
  async deletePlan(req, res) {
    try {
      const { id } = req.params;

      const existingPlan = await prisma.membershipPlan.findUnique({
        where: { id: parseInt(id) }
      });

      if (!existingPlan) {
        return error(res, '이용권을 찾을 수 없습니다.', 404);
      }

      await prisma.membershipPlan.delete({
        where: { id: parseInt(id) }
      });

      return success(res, null, '이용권이 삭제되었습니다.');
    } catch (err) {
      console.error('Delete membership plan error:', err);
      return error(res, '서버 오류가 발생했습니다.', 500);
    }
  }

  /**
   * PUT /api/v1/admin/membership/plans/:id/toggle
   * 이용권 활성화/비활성화 토글
   */
  async togglePlan(req, res) {
    try {
      const { id } = req.params;

      const existingPlan = await prisma.membershipPlan.findUnique({
        where: { id: parseInt(id) }
      });

      if (!existingPlan) {
        return error(res, '이용권을 찾을 수 없습니다.', 404);
      }

      const plan = await prisma.membershipPlan.update({
        where: { id: parseInt(id) },
        data: { isActive: !existingPlan.isActive }
      });

      return success(res, plan, `이용권이 ${plan.isActive ? '활성화' : '비활성화'}되었습니다.`);
    } catch (err) {
      console.error('Toggle membership plan error:', err);
      return error(res, '서버 오류가 발생했습니다.', 500);
    }
  }

  /**
   * PUT /api/v1/admin/membership/plans/reorder
   * 이용권 순서 변경
   */
  async reorderPlans(req, res) {
    try {
      const { orders } = req.body;

      if (!orders || !Array.isArray(orders)) {
        return error(res, '순서 정보를 입력해주세요.', 400);
      }

      // 트랜잭션으로 순서 일괄 업데이트
      await prisma.$transaction(
        orders.map(({ id, displayOrder }) =>
          prisma.membershipPlan.update({
            where: { id },
            data: { displayOrder }
          })
        )
      );

      return success(res, null, '순서가 변경되었습니다.');
    } catch (err) {
      console.error('Reorder membership plans error:', err);
      return error(res, '서버 오류가 발생했습니다.', 500);
    }
  }

}


module.exports = new MembershipController();
