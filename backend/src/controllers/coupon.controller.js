/**
 * 쿠폰 컨트롤러
 * 결제 페이지에서 쿠폰 적용/검증 처리
 */
const { success, error } = require('../utils/response');
const logger = require('../utils/logger');
const prisma = require('../utils/prisma');

class CouponController {
  /**
   * POST /api/v1/coupons/validate
   * 쿠폰 코드 검증 및 할인 금액 계산
   */
  async validateCoupon(req, res) {
    try {
      const userId = req.user.userId;
      const { code, orderAmount, orderType } = req.body;

      if (!code) {
        return error(res, '쿠폰 코드를 입력해주세요.', 400, 'COUPON_CODE_REQUIRED');
      }

      if (!orderAmount || orderAmount <= 0) {
        return error(res, '주문 금액이 올바르지 않습니다.', 400, 'INVALID_ORDER_AMOUNT');
      }

      // 쿠폰 조회
      const coupon = await prisma.coupon.findUnique({
        where: { code: code.toUpperCase() }
      });

      if (!coupon) {
        return error(res, '유효하지 않은 쿠폰 코드입니다.', 404, 'COUPON_NOT_FOUND');
      }

      // 활성화 상태 확인
      if (!coupon.isActive) {
        return error(res, '비활성화된 쿠폰입니다.', 400, 'COUPON_INACTIVE');
      }

      // 만료일 확인
      if (coupon.expiresAt && new Date() > coupon.expiresAt) {
        return error(res, '만료된 쿠폰입니다.', 400, 'COUPON_EXPIRED');
      }

      // 쿠폰 적용 타입 확인 (이용권/컨설팅 구분)
      if (orderType && coupon.applicableType !== 'all') {
        if (coupon.applicableType !== orderType) {
          const typeNames = {
            credit_pack: '이용권',
            consulting: '컨설팅'
          };
          const couponTypeName = typeNames[coupon.applicableType] || coupon.applicableType;
          return error(
            res,
            `이 쿠폰은 ${couponTypeName} 결제에만 사용할 수 있습니다.`,
            400,
            'COUPON_TYPE_MISMATCH'
          );
        }
      }

      // 총 사용 횟수 확인
      if (coupon.usageLimit && coupon.usedCount >= coupon.usageLimit) {
        return error(res, '쿠폰 사용 한도가 초과되었습니다.', 400, 'COUPON_USAGE_LIMIT_EXCEEDED');
      }

      // 유저별 사용 횟수 확인
      const userUsageCount = await prisma.paymentCouponUsage.count({
        where: {
          couponId: coupon.id,
          userId
        }
      });

      if (userUsageCount >= coupon.userUsageLimit) {
        return error(res, '이미 사용한 쿠폰입니다.', 400, 'COUPON_ALREADY_USED');
      }

      // 최소 주문 금액 확인
      if (coupon.minOrderAmount && orderAmount < coupon.minOrderAmount) {
        return error(
          res,
          `최소 주문 금액 ${coupon.minOrderAmount.toLocaleString()}원 이상부터 사용 가능합니다.`,
          400,
          'MIN_ORDER_AMOUNT_NOT_MET'
        );
      }

      // 할인 금액 계산
      let discountAmount = 0;
      if (coupon.discountType === 'percentage') {
        discountAmount = Math.floor(orderAmount * (coupon.discountValue / 100));
        // 최대 할인 금액 적용
        if (coupon.maxDiscountAmount && discountAmount > coupon.maxDiscountAmount) {
          discountAmount = coupon.maxDiscountAmount;
        }
      } else {
        // fixed
        discountAmount = coupon.discountValue;
      }

      // 할인 금액이 주문 금액을 초과하지 않도록
      if (discountAmount > orderAmount) {
        discountAmount = orderAmount;
      }

      return success(res, {
        coupon: {
          id: coupon.id,
          code: coupon.code,
          name: coupon.name,
          description: coupon.description,
          discountType: coupon.discountType,
          discountValue: coupon.discountValue,
          maxDiscountAmount: coupon.maxDiscountAmount,
          applicableType: coupon.applicableType
        },
        discountAmount,
        finalAmount: orderAmount - discountAmount
      }, '쿠폰이 적용되었습니다.');
    } catch (err) {
      logger.error('Validate coupon error:', { message: err.message });
      return error(res, '쿠폰 검증 중 오류가 발생했습니다.', 500, 'VALIDATE_COUPON_ERROR');
    }
  }

  /**
   * GET /api/v1/coupons/available
   * 내가 사용 가능한 쿠폰 목록 조회
   * @query orderType - 'credit_pack' | 'consulting' (선택적, 해당 타입에 맞는 쿠폰만 반환)
   */
  async getAvailableCoupons(req, res) {
    try {
      const userId = req.user.userId;
      const { orderType } = req.query;

      // 기본 조건: 활성화된 쿠폰 중 만료되지 않은 것들
      const whereCondition = {
        isActive: true,
        OR: [
          { expiresAt: null },
          { expiresAt: { gt: new Date() } }
        ]
      };

      // orderType이 있으면 해당 타입 또는 'all' 쿠폰만 조회
      if (orderType) {
        whereCondition.applicableType = { in: [orderType, 'all'] };
      }

      const coupons = await prisma.coupon.findMany({
        where: whereCondition,
        orderBy: { createdAt: 'desc' }
      });

      // 유저별 사용 횟수 조회해서 필터링
      const availableCoupons = [];
      for (const coupon of coupons) {
        // 총 사용 한도 체크
        if (coupon.usageLimit && coupon.usedCount >= coupon.usageLimit) {
          continue;
        }

        // 유저별 사용 횟수 체크
        const userUsageCount = await prisma.paymentCouponUsage.count({
          where: {
            couponId: coupon.id,
            userId
          }
        });

        if (userUsageCount < coupon.userUsageLimit) {
          availableCoupons.push({
            id: coupon.id,
            code: coupon.code,
            name: coupon.name,
            description: coupon.description,
            discountType: coupon.discountType,
            discountValue: coupon.discountValue,
            minOrderAmount: coupon.minOrderAmount,
            maxDiscountAmount: coupon.maxDiscountAmount,
            expiresAt: coupon.expiresAt,
            applicableType: coupon.applicableType
          });
        }
      }

      return success(res, availableCoupons, '사용 가능한 쿠폰 목록 조회 성공');
    } catch (err) {
      logger.error('Get available coupons error:', { message: err.message });
      return error(res, '쿠폰 목록 조회 중 오류가 발생했습니다.', 500, 'GET_COUPONS_ERROR');
    }
  }

  /**
   * POST /api/v1/coupons/redeem
   * 학원 쿠폰 등록 (학생용) - 이용권 획득
   */
  async redeemCoupon(req, res) {
    try {
      const userId = req.user.userId;
      const { code } = req.body;

      if (!code) {
        return error(res, '쿠폰 코드를 입력해주세요.', 400, 'COUPON_CODE_REQUIRED');
      }

      // 학생 정보 조회
      const user = await prisma.user.findUnique({
        where: { id: userId },
        include: { student: true }
      });

      if (!user || !user.student) {
        return error(res, '학생 계정만 쿠폰을 등록할 수 있습니다.', 403, 'STUDENT_ONLY');
      }

      // 학원 쿠폰 조회
      const coupon = await prisma.academyCoupon.findUnique({
        where: { couponCode: code.toUpperCase() },
        include: { academy: true }
      });

      if (!coupon) {
        return error(res, '유효하지 않은 쿠폰 코드입니다.', 404, 'COUPON_NOT_FOUND');
      }

      // 활성화 상태 확인
      if (!coupon.isActive) {
        return error(res, '비활성화된 쿠폰입니다.', 400, 'COUPON_INACTIVE');
      }

      // 만료일 확인
      if (coupon.expiresAt && new Date() > coupon.expiresAt) {
        return error(res, '만료된 쿠폰입니다.', 400, 'COUPON_EXPIRED');
      }

      // 사용 가능 횟수 확인
      if (coupon.usedCount >= coupon.quantity) {
        return error(res, '쿠폰이 모두 소진되었습니다.', 400, 'COUPON_EXHAUSTED');
      }

      // 이미 사용한 쿠폰인지 확인
      const existingUsage = await prisma.couponUsage.findFirst({
        where: {
          couponId: coupon.id,
          studentId: user.student.id
        }
      });

      if (existingUsage) {
        return error(res, '이미 등록한 쿠폰입니다.', 400, 'COUPON_ALREADY_USED');
      }

      // 트랜잭션으로 처리
      const result = await prisma.$transaction(async (tx) => {
        // 1. 쿠폰 사용 횟수 증가
        await tx.academyCoupon.update({
          where: { id: coupon.id },
          data: { usedCount: { increment: 1 } }
        });

        // 2. 쿠폰 사용 내역 기록
        await tx.couponUsage.create({
          data: {
            couponId: coupon.id,
            studentId: user.student.id
          }
        });

        // 3. 이용권(UsageCredit) 지급
        const credit = await tx.usageCredit.create({
          data: {
            userId: userId,
            academyCouponId: coupon.id, // 어떤 학원 쿠폰으로 받았는지 추적
            creditType: coupon.creditType,
            ticketType: 'single', // 쿠폰은 1건 분석
            productName: `${coupon.academy?.name || '학원'} 쿠폰`,
            totalCount: 1,
            remainingCount: 1,
            expiresAt: coupon.expiresAt
          }
        });

        return credit;
      });

      return success(res, {
        creditType: result.creditType,
        quantity: 1,
        academyName: coupon.academy?.name || '학원'
      }, '이용권이 등록되었습니다!');
    } catch (err) {
      logger.error('Redeem coupon error:', { message: err.message });
      return error(res, '쿠폰 등록 중 오류가 발생했습니다.', 500, 'REDEEM_COUPON_ERROR');
    }
  }

  /**
   * POST /api/v1/coupons/save
   * 쿠폰을 보관함에 저장 (즉시 사용하지 않고 보관)
   */
  async saveCoupon(req, res) {
    try {
      const userId = req.user.userId;
      const { code } = req.body;

      if (!code) {
        return error(res, '쿠폰 코드를 입력해주세요.', 400, 'COUPON_CODE_REQUIRED');
      }

      // 쿠폰 조회
      const coupon = await prisma.coupon.findUnique({
        where: { code: code.toUpperCase() }
      });

      if (!coupon) {
        return error(res, '유효하지 않은 쿠폰 코드입니다.', 404, 'COUPON_NOT_FOUND');
      }

      // 활성화 상태 확인
      if (!coupon.isActive) {
        return error(res, '비활성화된 쿠폰입니다.', 400, 'COUPON_INACTIVE');
      }

      // 만료일 확인
      if (coupon.expiresAt && new Date() > coupon.expiresAt) {
        return error(res, '만료된 쿠폰입니다.', 400, 'COUPON_EXPIRED');
      }

      // 이미 보관함에 있는지 확인
      const existingUserCoupon = await prisma.userCoupon.findUnique({
        where: {
          userId_couponId: {
            userId,
            couponId: coupon.id
          }
        }
      });

      if (existingUserCoupon) {
        return error(res, '이미 보관함에 있는 쿠폰입니다.', 400, 'COUPON_ALREADY_SAVED');
      }

      // 보관함에 저장
      const userCoupon = await prisma.userCoupon.create({
        data: {
          userId,
          couponId: coupon.id,
          status: 'saved'
        },
        include: {
          coupon: true
        }
      });

      return success(res, {
        id: userCoupon.id,
        coupon: {
          id: coupon.id,
          code: coupon.code,
          name: coupon.name,
          description: coupon.description,
          discountType: coupon.discountType,
          discountValue: coupon.discountValue,
          maxDiscountAmount: coupon.maxDiscountAmount,
          expiresAt: coupon.expiresAt
        },
        savedAt: userCoupon.savedAt,
        status: userCoupon.status
      }, '쿠폰이 보관함에 저장되었습니다.');
    } catch (err) {
      logger.error('Save coupon error:', { message: err.message });
      return error(res, '쿠폰 저장 중 오류가 발생했습니다.', 500, 'SAVE_COUPON_ERROR');
    }
  }

  /**
   * GET /api/v1/coupons/my
   * 내 보관함 쿠폰 목록 조회
   */
  async getMyCoupons(req, res) {
    try {
      const userId = req.user.userId;

      // 보관함의 모든 쿠폰 조회
      const userCoupons = await prisma.userCoupon.findMany({
        where: { userId },
        include: {
          coupon: true
        },
        orderBy: { savedAt: 'desc' }
      });

      // 유저별 쿠폰 사용 횟수 조회
      const couponIds = userCoupons.map(uc => uc.couponId);
      const usageCounts = await prisma.paymentCouponUsage.groupBy({
        by: ['couponId'],
        where: {
          couponId: { in: couponIds },
          userId
        },
        _count: { id: true }
      });
      const usageMap = new Map(usageCounts.map(u => [u.couponId, u._count.id]));

      // 만료된 쿠폰은 상태 업데이트
      const now = new Date();
      const couponsWithStatus = await Promise.all(
        userCoupons
          .filter(uc => {
            // 유저당 사용 횟수 초과한 쿠폰 제외
            const usedCount = usageMap.get(uc.couponId) || 0;
            const userLimit = uc.coupon.userUsageLimit || 1;
            return usedCount < userLimit;
          })
          .map(async (uc) => {
            // 만료 상태 체크 및 업데이트
            if (uc.status === 'saved' && uc.coupon.expiresAt && new Date(uc.coupon.expiresAt) < now) {
              await prisma.userCoupon.update({
                where: { id: uc.id },
                data: { status: 'expired' }
              });
              uc.status = 'expired';
            }

            return {
              id: uc.id,
              coupon: {
                id: uc.coupon.id,
                code: uc.coupon.code,
                name: uc.coupon.name,
                description: uc.coupon.description,
                discountType: uc.coupon.discountType,
                discountValue: uc.coupon.discountValue,
                minOrderAmount: uc.coupon.minOrderAmount,
                maxDiscountAmount: uc.coupon.maxDiscountAmount,
                expiresAt: uc.coupon.expiresAt,
                isEventCoupon: uc.coupon.isEventCoupon,
                applicableType: uc.coupon.applicableType
              },
              savedAt: uc.savedAt,
              usedAt: uc.usedAt,
              status: uc.status
            };
          })
      );

      // 상태별 분류
      const saved = couponsWithStatus.filter(c => c.status === 'saved');
      const used = couponsWithStatus.filter(c => c.status === 'used');
      const expired = couponsWithStatus.filter(c => c.status === 'expired');

      return success(res, {
        coupons: couponsWithStatus,
        counts: {
          saved: saved.length,
          used: used.length,
          expired: expired.length,
          total: couponsWithStatus.length
        }
      }, '보관함 쿠폰 목록 조회 성공');
    } catch (err) {
      logger.error('Get my coupons error:', { message: err.message });
      return error(res, '쿠폰 목록 조회 중 오류가 발생했습니다.', 500, 'GET_MY_COUPONS_ERROR');
    }
  }

  /**
   * DELETE /api/v1/coupons/my/:id
   * 보관함에서 쿠폰 삭제
   */
  async deleteMyCoupon(req, res) {
    try {
      const userId = req.user.userId;
      const { id } = req.params;

      const userCoupon = await prisma.userCoupon.findFirst({
        where: {
          id: parseInt(id),
          userId
        }
      });

      if (!userCoupon) {
        return error(res, '쿠폰을 찾을 수 없습니다.', 404, 'COUPON_NOT_FOUND');
      }

      if (userCoupon.status === 'used') {
        return error(res, '이미 사용한 쿠폰은 삭제할 수 없습니다.', 400, 'COUPON_ALREADY_USED');
      }

      await prisma.userCoupon.delete({
        where: { id: parseInt(id) }
      });

      return success(res, null, '쿠폰이 보관함에서 삭제되었습니다.');
    } catch (err) {
      logger.error('Delete my coupon error:', { message: err.message });
      return error(res, '쿠폰 삭제 중 오류가 발생했습니다.', 500, 'DELETE_COUPON_ERROR');
    }
  }

  /**
   * POST /api/v1/coupons/event/claim
   * 이벤트 쿠폰 자동 발급 (홈페이지 카드 클릭 시)
   */
  async claimEventCoupon(req, res) {
    try {
      const userId = req.user.userId;
      const { eventType } = req.body;

      if (!eventType) {
        return error(res, '이벤트 타입이 필요합니다.', 400, 'EVENT_TYPE_REQUIRED');
      }

      // 해당 이벤트 타입의 쿠폰 조회
      const eventCoupon = await prisma.coupon.findFirst({
        where: {
          isEventCoupon: true,
          eventType,
          isActive: true,
          OR: [
            { expiresAt: null },
            { expiresAt: { gt: new Date() } }
          ]
        }
      });

      if (!eventCoupon) {
        return error(res, '발급 가능한 이벤트 쿠폰이 없습니다.', 404, 'EVENT_COUPON_NOT_FOUND');
      }

      // 이미 발급받았는지 확인
      const existingUserCoupon = await prisma.userCoupon.findUnique({
        where: {
          userId_couponId: {
            userId,
            couponId: eventCoupon.id
          }
        }
      });

      if (existingUserCoupon) {
        return success(res, {
          alreadyClaimed: true,
          coupon: {
            id: eventCoupon.id,
            name: eventCoupon.name,
            discountType: eventCoupon.discountType,
            discountValue: eventCoupon.discountValue
          }
        }, '이미 발급받은 쿠폰입니다.');
      }

      // 쿠폰 발급 (보관함에 저장)
      const userCoupon = await prisma.userCoupon.create({
        data: {
          userId,
          couponId: eventCoupon.id,
          status: 'saved'
        }
      });

      return success(res, {
        alreadyClaimed: false,
        userCouponId: userCoupon.id,
        coupon: {
          id: eventCoupon.id,
          code: eventCoupon.code,
          name: eventCoupon.name,
          description: eventCoupon.description,
          discountType: eventCoupon.discountType,
          discountValue: eventCoupon.discountValue,
          maxDiscountAmount: eventCoupon.maxDiscountAmount,
          expiresAt: eventCoupon.expiresAt
        }
      }, '쿠폰이 발급되었습니다!');
    } catch (err) {
      logger.error('Claim event coupon error:', { message: err.message });
      return error(res, '쿠폰 발급 중 오류가 발생했습니다.', 500, 'CLAIM_COUPON_ERROR');
    }
  }
}

module.exports = new CouponController();
