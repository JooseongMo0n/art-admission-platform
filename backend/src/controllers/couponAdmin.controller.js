/**
 * 어드민 쿠폰 관리 컨트롤러
 */
const prisma = require('../utils/prisma');
const logger = require('../utils/logger');

class CouponAdminController {
  /**
   * GET /api/v1/admin/coupons
   * 쿠폰 목록 조회 (페이지네이션, 필터링)
   */
  async getCoupons(req, res) {
    try {
      const { page = 1, limit = 20, search, isActive, discountType } = req.query;
      const skip = (parseInt(page) - 1) * parseInt(limit);

      const where = {};

      if (search) {
        where.OR = [
          { code: { contains: search, mode: 'insensitive' } },
          { name: { contains: search, mode: 'insensitive' } },
        ];
      }

      if (isActive !== undefined) {
        where.isActive = isActive === 'true';
      }

      if (discountType) {
        where.discountType = discountType;
      }

      const [coupons, total] = await Promise.all([
        prisma.coupon.findMany({
          where,
          orderBy: { createdAt: 'desc' },
          skip,
          take: parseInt(limit),
          include: {
            _count: {
              select: { paymentCouponUsages: true }
            }
          }
        }),
        prisma.coupon.count({ where }),
      ]);

      // 쿠폰 데이터에 사용 횟수 추가
      const couponsWithUsage = coupons.map(coupon => ({
        ...coupon,
        actualUsedCount: coupon._count.paymentCouponUsages,
        _count: undefined
      }));

      res.json({
        success: true,
        data: {
          coupons: couponsWithUsage,
          pagination: {
            page: parseInt(page),
            limit: parseInt(limit),
            total,
            totalPages: Math.ceil(total / parseInt(limit)),
          },
        },
      });
    } catch (error) {
      logger.error('Get admin coupons error:', { message: error.message });
      res.status(500).json({
        success: false,
        message: '쿠폰 목록 조회 중 오류가 발생했습니다.',
      });
    }
  }

  /**
   * GET /api/v1/admin/coupons/:id
   * 쿠폰 상세 조회
   */
  async getCouponDetail(req, res) {
    try {
      const { id } = req.params;

      const coupon = await prisma.coupon.findUnique({
        where: { id: parseInt(id) },
        include: {
          paymentCouponUsages: {
            include: {
              user: {
                select: { id: true, email: true, name: true, nickname: true }
              },
              payment: {
                select: { id: true, amount: true, status: true, createdAt: true }
              }
            },
            orderBy: { usedAt: 'desc' },
            take: 50
          }
        }
      });

      if (!coupon) {
        return res.status(404).json({
          success: false,
          message: '쿠폰을 찾을 수 없습니다.',
        });
      }

      res.json({
        success: true,
        data: coupon,
      });
    } catch (error) {
      logger.error('Get coupon detail error:', { message: error.message });
      res.status(500).json({
        success: false,
        message: '쿠폰 상세 조회 중 오류가 발생했습니다.',
      });
    }
  }

  /**
   * POST /api/v1/admin/coupons
   * 쿠폰 생성
   */
  async createCoupon(req, res) {
    try {
      const {
        code,
        name,
        description,
        discountType,
        discountValue,
        minOrderAmount,
        maxDiscountAmount,
        usageLimit,
        userUsageLimit = 1,
        expiresAt,
        isActive = true,
      } = req.body;

      // 필수 필드 검증
      if (!code || !name || !discountType || !discountValue) {
        return res.status(400).json({
          success: false,
          message: '필수 필드를 입력해주세요. (code, name, discountType, discountValue)',
        });
      }

      // 쿠폰 코드 중복 확인
      const existingCoupon = await prisma.coupon.findUnique({
        where: { code: code.toUpperCase() },
      });

      if (existingCoupon) {
        return res.status(400).json({
          success: false,
          message: '이미 존재하는 쿠폰 코드입니다.',
        });
      }

      // 할인 타입 검증
      if (!['percentage', 'fixed'].includes(discountType)) {
        return res.status(400).json({
          success: false,
          message: '할인 타입은 percentage 또는 fixed만 가능합니다.',
        });
      }

      // 퍼센트 할인 검증
      if (discountType === 'percentage' && (discountValue < 1 || discountValue > 100)) {
        return res.status(400).json({
          success: false,
          message: '할인율은 1~100 사이의 값이어야 합니다.',
        });
      }

      const coupon = await prisma.coupon.create({
        data: {
          code: code.toUpperCase(),
          name,
          description,
          discountType,
          discountValue: parseInt(discountValue),
          minOrderAmount: minOrderAmount ? parseInt(minOrderAmount) : null,
          maxDiscountAmount: maxDiscountAmount ? parseInt(maxDiscountAmount) : null,
          usageLimit: usageLimit ? parseInt(usageLimit) : null,
          userUsageLimit: parseInt(userUsageLimit),
          expiresAt: expiresAt ? new Date(expiresAt) : null,
          isActive,
        },
      });

      res.status(201).json({
        success: true,
        message: '쿠폰이 생성되었습니다.',
        data: coupon,
      });
    } catch (error) {
      logger.error('Create coupon error:', { message: error.message });
      res.status(500).json({
        success: false,
        message: '쿠폰 생성 중 오류가 발생했습니다.',
      });
    }
  }

  /**
   * PUT /api/v1/admin/coupons/:id
   * 쿠폰 수정
   */
  async updateCoupon(req, res) {
    try {
      const { id } = req.params;
      const {
        code,
        name,
        description,
        discountType,
        discountValue,
        minOrderAmount,
        maxDiscountAmount,
        usageLimit,
        userUsageLimit,
        expiresAt,
        isActive,
      } = req.body;

      const existingCoupon = await prisma.coupon.findUnique({
        where: { id: parseInt(id) },
      });

      if (!existingCoupon) {
        return res.status(404).json({
          success: false,
          message: '쿠폰을 찾을 수 없습니다.',
        });
      }

      // 코드 변경 시 중복 확인
      if (code && code.toUpperCase() !== existingCoupon.code) {
        const duplicateCoupon = await prisma.coupon.findUnique({
          where: { code: code.toUpperCase() },
        });

        if (duplicateCoupon) {
          return res.status(400).json({
            success: false,
            message: '이미 존재하는 쿠폰 코드입니다.',
          });
        }
      }

      const updateData = {};

      if (code !== undefined) updateData.code = code.toUpperCase();
      if (name !== undefined) updateData.name = name;
      if (description !== undefined) updateData.description = description;
      if (discountType !== undefined) updateData.discountType = discountType;
      if (discountValue !== undefined) updateData.discountValue = parseInt(discountValue);
      if (minOrderAmount !== undefined) updateData.minOrderAmount = minOrderAmount ? parseInt(minOrderAmount) : null;
      if (maxDiscountAmount !== undefined) updateData.maxDiscountAmount = maxDiscountAmount ? parseInt(maxDiscountAmount) : null;
      if (usageLimit !== undefined) updateData.usageLimit = usageLimit ? parseInt(usageLimit) : null;
      if (userUsageLimit !== undefined) updateData.userUsageLimit = parseInt(userUsageLimit);
      if (expiresAt !== undefined) updateData.expiresAt = expiresAt ? new Date(expiresAt) : null;
      if (isActive !== undefined) updateData.isActive = isActive;

      const coupon = await prisma.coupon.update({
        where: { id: parseInt(id) },
        data: updateData,
      });

      res.json({
        success: true,
        message: '쿠폰이 수정되었습니다.',
        data: coupon,
      });
    } catch (error) {
      logger.error('Update coupon error:', { message: error.message });
      res.status(500).json({
        success: false,
        message: '쿠폰 수정 중 오류가 발생했습니다.',
      });
    }
  }

  /**
   * PUT /api/v1/admin/coupons/:id/toggle
   * 쿠폰 활성화/비활성화 토글
   */
  async toggleCoupon(req, res) {
    try {
      const { id } = req.params;

      const existingCoupon = await prisma.coupon.findUnique({
        where: { id: parseInt(id) },
      });

      if (!existingCoupon) {
        return res.status(404).json({
          success: false,
          message: '쿠폰을 찾을 수 없습니다.',
        });
      }

      const coupon = await prisma.coupon.update({
        where: { id: parseInt(id) },
        data: { isActive: !existingCoupon.isActive },
      });

      res.json({
        success: true,
        message: coupon.isActive ? '쿠폰이 활성화되었습니다.' : '쿠폰이 비활성화되었습니다.',
        data: coupon,
      });
    } catch (error) {
      logger.error('Toggle coupon error:', { message: error.message });
      res.status(500).json({
        success: false,
        message: '쿠폰 상태 변경 중 오류가 발생했습니다.',
      });
    }
  }

  /**
   * DELETE /api/v1/admin/coupons/:id
   * 쿠폰 삭제
   */
  async deleteCoupon(req, res) {
    try {
      const { id } = req.params;

      const existingCoupon = await prisma.coupon.findUnique({
        where: { id: parseInt(id) },
        include: {
          _count: {
            select: { paymentCouponUsages: true }
          }
        }
      });

      if (!existingCoupon) {
        return res.status(404).json({
          success: false,
          message: '쿠폰을 찾을 수 없습니다.',
        });
      }

      // 사용 내역이 있는 쿠폰은 삭제 대신 비활성화 권장
      if (existingCoupon._count.paymentCouponUsages > 0) {
        return res.status(400).json({
          success: false,
          message: `이 쿠폰은 ${existingCoupon._count.paymentCouponUsages}회 사용되었습니다. 삭제 대신 비활성화를 권장합니다.`,
        });
      }

      await prisma.coupon.delete({
        where: { id: parseInt(id) },
      });

      res.json({
        success: true,
        message: '쿠폰이 삭제되었습니다.',
      });
    } catch (error) {
      logger.error('Delete coupon error:', { message: error.message });
      res.status(500).json({
        success: false,
        message: '쿠폰 삭제 중 오류가 발생했습니다.',
      });
    }
  }

  /**
   * GET /api/v1/admin/coupons/stats
   * 쿠폰 통계
   */
  async getCouponStats(req, res) {
    try {
      const [totalCoupons, activeCoupons, totalUsages, recentUsages] = await Promise.all([
        prisma.coupon.count(),
        prisma.coupon.count({ where: { isActive: true } }),
        prisma.paymentCouponUsage.count(),
        prisma.paymentCouponUsage.findMany({
          orderBy: { usedAt: 'desc' },
          take: 10,
          include: {
            coupon: { select: { code: true, name: true } },
            user: { select: { email: true, name: true } }
          }
        })
      ]);

      // 총 할인 금액 계산
      const totalDiscountResult = await prisma.paymentCouponUsage.aggregate({
        _sum: { discountAmount: true }
      });

      res.json({
        success: true,
        data: {
          totalCoupons,
          activeCoupons,
          inactiveCoupons: totalCoupons - activeCoupons,
          totalUsages,
          totalDiscountAmount: totalDiscountResult._sum.discountAmount || 0,
          recentUsages
        },
      });
    } catch (error) {
      logger.error('Get coupon stats error:', { message: error.message });
      res.status(500).json({
        success: false,
        message: '쿠폰 통계 조회 중 오류가 발생했습니다.',
      });
    }
  }
}

module.exports = new CouponAdminController();
