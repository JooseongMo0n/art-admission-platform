/**
 * 결제 컨트롤러
 * 토스페이먼츠 결제 연동
 */
const prisma = require('../utils/prisma');
const tossPayments = require('../utils/tossPayments');

/**
 * 주문 번호 생성
 */
function generateOrderNumber() {
  const now = new Date();
  const dateStr = now.toISOString().slice(0, 10).replace(/-/g, '');
  const randomStr = Math.random().toString(36).substring(2, 8).toUpperCase();
  return `ORD-${dateStr}-${randomStr}`;
}

/**
 * 주문 생성
 * POST /api/v1/payments/orders
 */
exports.createOrder = async (req, res) => {
  try {
    const userId = req.user.userId;
    const { planId, classId, amount, orderType = 'credit_pack', consultingInfo, couponId, discountAmount: couponDiscount } = req.body;

    console.log('[Payment] createOrder request:', { userId, planId, classId, amount, orderType, couponId, couponDiscount });
    console.log('[Payment] consultingInfo:', JSON.stringify(consultingInfo, null, 2));

    let itemName = '';
    let originalPrice = 0;
    let currentPrice = 0;
    let consultingClass = null;
    let plan = null;

    // 컨설팅 클래스 주문인 경우
    if (classId) {
      consultingClass = await prisma.class.findUnique({
        where: { id: parseInt(classId) },
        include: { instructors: { include: { user: true } } }
      });

      if (!consultingClass) {
        return res.status(404).json({
          success: false,
          message: '컨설팅 클래스를 찾을 수 없습니다.',
        });
      }

      itemName = consultingClass.title;
      originalPrice = amount || consultingClass.price;
      currentPrice = amount || consultingClass.price;
    }
    // 이용권 상품 주문인 경우
    else if (planId) {
      plan = await prisma.membershipPlan.findUnique({
        where: { id: parseInt(planId) },
      });

      if (!plan) {
        return res.status(404).json({
          success: false,
          message: '이용권을 찾을 수 없습니다.',
        });
      }

      if (!plan.isActive) {
        return res.status(400).json({
          success: false,
          message: '현재 판매 중인 이용권이 아닙니다.',
        });
      }

      itemName = plan.name;
      originalPrice = plan.originalPrice;
      currentPrice = plan.currentPrice;
    } else {
      return res.status(400).json({
        success: false,
        message: '상품 정보가 필요합니다. (planId 또는 classId)',
      });
    }

    // 쿠폰 검증 (쿠폰이 제공된 경우)
    let validatedCoupon = null;
    let validatedCouponDiscount = 0;
    if (couponId && couponDiscount) {
      const coupon = await prisma.coupon.findUnique({
        where: { id: parseInt(couponId) }
      });

      if (!coupon) {
        return res.status(400).json({
          success: false,
          message: '유효하지 않은 쿠폰입니다.',
        });
      }

      if (!coupon.isActive) {
        return res.status(400).json({
          success: false,
          message: '비활성화된 쿠폰입니다.',
        });
      }

      if (coupon.expiresAt && new Date() > coupon.expiresAt) {
        return res.status(400).json({
          success: false,
          message: '만료된 쿠폰입니다.',
        });
      }

      // 총 사용 횟수 확인
      if (coupon.usageLimit && coupon.usedCount >= coupon.usageLimit) {
        return res.status(400).json({
          success: false,
          message: '쿠폰 사용 한도가 초과되었습니다.',
        });
      }

      // 유저별 사용 횟수 확인
      const userUsageCount = await prisma.paymentCouponUsage.count({
        where: {
          couponId: coupon.id,
          userId
        }
      });

      if (userUsageCount >= coupon.userUsageLimit) {
        return res.status(400).json({
          success: false,
          message: '이미 사용한 쿠폰입니다.',
        });
      }

      validatedCoupon = coupon;
      validatedCouponDiscount = parseInt(couponDiscount);
    }

    // 최종 금액 계산 (상품 할인 + 쿠폰 할인)
    const productDiscount = originalPrice - currentPrice;
    const totalDiscount = productDiscount + validatedCouponDiscount;
    const finalAmount = currentPrice - validatedCouponDiscount;

    // 트랜잭션으로 주문 및 상담 정보 생성
    const orderNumber = generateOrderNumber();
    const actualOrderType = classId ? 'consulting' : orderType;
    const result = await prisma.$transaction(async (tx) => {
      // 주문 생성
      const order = await tx.order.create({
        data: {
          userId,
          orderNumber,
          orderType: actualOrderType,
          totalAmount: originalPrice,
          discountAmount: totalDiscount,
          finalAmount: finalAmount,
          status: 'pending',
          classId: classId ? parseInt(classId) : null,
          planId: planId ? parseInt(planId) : null,
        },
      });

      // 상담 정보 저장 (있으면)
      if (consultingInfo) {
        await tx.consultingInfo.create({
          data: {
            orderId: order.id,
            studentName: consultingInfo.studentName || consultingInfo.name || null,
            studentPhone: consultingInfo.studentPhone || consultingInfo.phone || null,
            infoField1: consultingInfo.schoolName || consultingInfo.region || null,
            infoField2: consultingInfo.grade || null,
            infoField3: consultingInfo.desiredMajor || consultingInfo.admissionType || null,
            infoField4: consultingInfo.targetUniversity || consultingInfo.consultingRequest || null,
            infoField5: consultingInfo.currentStatus || consultingInfo.schedule || null,
            infoField6: consultingInfo.additionalInfo || consultingInfo.message || null,
            infoField7: consultingInfo.infoField7 || (consultingInfo.grades ? JSON.stringify(consultingInfo.grades) : null),
            infoField8: consultingInfo.infoField8 || (consultingInfo.preferredTeacherIds ? JSON.stringify(consultingInfo.preferredTeacherIds) : null),
          },
        });
      }

      // 쿠폰 사용 내역 저장 (쿠폰이 적용된 경우)
      if (validatedCoupon) {
        await tx.paymentCouponUsage.create({
          data: {
            couponId: validatedCoupon.id,
            userId,
            discountAmount: validatedCouponDiscount,
            // paymentId는 결제 완료 시 업데이트
          }
        });

        // 쿠폰 사용 횟수 증가
        await tx.coupon.update({
          where: { id: validatedCoupon.id },
          data: { usedCount: { increment: 1 } }
        });
      }

      return { order, couponApplied: !!validatedCoupon };
    });

    // 응답 데이터 구성
    const responseData = {
      orderId: result.order.id,
      orderNumber: result.order.orderNumber,
      amount: result.order.finalAmount,
      itemName,
      couponApplied: result.couponApplied,
    };

    // 컨설팅 주문인 경우
    if (consultingClass) {
      responseData.class = {
        id: consultingClass.id,
        title: consultingClass.title,
        instructorName: consultingClass.instructors?.[0]?.user?.nickname || consultingClass.instructors?.[0]?.displayName || '',
      };
    }
    // 이용권 주문인 경우
    else if (plan) {
      responseData.plan = {
        id: plan.id,
        name: plan.name,
        creditCount: plan.creditCount,
        validDays: plan.validDays,
      };
    }

    res.status(201).json({
      success: true,
      data: responseData,
    });
  } catch (error) {
    console.error('Create order error:', error);
    console.error('Create order error stack:', error.stack);
    res.status(500).json({
      success: false,
      message: '주문 생성 중 오류가 발생했습니다.',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

/**
 * 결제 승인
 * POST /api/v1/payments/confirm
 */
exports.confirmPayment = async (req, res) => {
  try {
    const userId = req.user.userId;
    const { paymentKey, orderId, amount } = req.body;

    // 주문 조회
    const order = await prisma.order.findUnique({
      where: { orderNumber: orderId },
    });

    if (!order) {
      return res.status(404).json({
        success: false,
        message: '주문을 찾을 수 없습니다.',
      });
    }

    if (order.userId !== userId) {
      return res.status(403).json({
        success: false,
        message: '권한이 없습니다.',
      });
    }

    if (order.finalAmount !== amount) {
      return res.status(400).json({
        success: false,
        message: '결제 금액이 일치하지 않습니다.',
      });
    }

    if (order.status === 'paid') {
      return res.status(400).json({
        success: false,
        message: '이미 결제 완료된 주문입니다.',
      });
    }

    // 토스페이먼츠 결제 승인
    const tossResponse = await tossPayments.confirmPayment({
      paymentKey,
      orderId,
      amount,
    });

    // 트랜잭션으로 결제 및 주문 업데이트
    const result = await prisma.$transaction(async (tx) => {
      // Payment 레코드 생성
      const payment = await tx.payment.create({
        data: {
          orderId: order.id,
          paymentKey,
          method: tossResponse.method,
          amount: tossResponse.totalAmount,
          status: tossResponse.status,
          cardCompany: tossResponse.card?.company || null,
          cardLast4: tossResponse.card?.number?.slice(-4) || null,
          approvedAt: tossResponse.approvedAt ? new Date(tossResponse.approvedAt) : new Date(),
          rawData: tossResponse,
        },
      });

      // 주문 상태 업데이트
      const updatedOrder = await tx.order.update({
        where: { id: order.id },
        data: {
          status: 'paid',
          paidAt: new Date(),
        },
      });

      // 이용권 발급 - planId가 있는 경우
      let plan = null;
      if (order.planId) {
        plan = await tx.membershipPlan.findUnique({
          where: { id: order.planId },
        });
      }

      if (plan) {
        // 이용권 만료일 계산 - 수시/정시에 따라 다르게 계산
        let expiresAt = null;
        const admissionType = plan.admissionTypes && plan.admissionTypes.length > 0 ? plan.admissionTypes[0] : null;

        if (admissionType === '수시') {
          // 수시: 해당 연도 10월 31일까지
          const now = new Date();
          expiresAt = new Date(now.getFullYear(), 9, 31, 23, 59, 59); // 월은 0부터 시작 (9 = 10월)
        } else if (admissionType === '정시') {
          // 정시: 다음 해 1월 31일까지
          const now = new Date();
          expiresAt = new Date(now.getFullYear() + 1, 0, 31, 23, 59, 59); // 0 = 1월
        } else if (plan.validDays) {
          // 기본: validDays 사용
          expiresAt = new Date();
          expiresAt.setDate(expiresAt.getDate() + plan.validDays);
        }

        // validMonths 계산
        let validMonths = null;
        if (expiresAt) {
          const now = new Date();
          const diffTime = expiresAt.getTime() - now.getTime();
          const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
          validMonths = Math.round(diffDays / 30);
        }

        await tx.usageCredit.create({
          data: {
            userId,
            orderId: order.id,
            planId: plan.id,
            creditType: 'ai_report',
            ticketType: plan.ticketType || 'single', // 무제한/1건 분류
            productName: plan.name,
            category: plan.categories && plan.categories.length > 0 ? plan.categories[0] : null,
            totalCount: plan.creditCount,
            usedCount: 0,
            remainingCount: plan.creditCount,
            validMonths,
            expiresAt,
          },
        });
      }

      // 컨설팅 클래스 예약 생성 (강사 미배정 상태)
      let booking = null;
      if (order.classId) {
        // 학생 프로필 조회 또는 생성
        let student = await tx.student.findUnique({
          where: { userId }
        });

        if (!student) {
          const user = await tx.user.findUnique({
            where: { id: userId },
            select: { name: true }
          });

          student = await tx.student.create({
            data: {
              userId,
              displayName: user?.name || '학생'
            }
          });
        }

        // 클래스 정보 조회
        const cls = await tx.class.findUnique({
          where: { id: order.classId }
        });

        if (cls) {
          booking = await tx.classBooking.create({
            data: {
              classId: cls.id,
              studentId: student.id,
              instructorId: null, // 관리자가 강사 배정 시 업데이트
              orderId: order.id,
              status: 'pending',
              totalSessions: cls.totalSessions || 1,
              remainingSessions: cls.totalSessions || 1
            }
          });
        }
      }

      return { order: updatedOrder, payment, booking };
    });

    res.json({
      success: true,
      message: '결제가 완료되었습니다.',
      data: {
        orderId: result.order.id,
        orderNumber: result.order.orderNumber,
        orderType: result.order.orderType,
        paymentKey: result.payment.paymentKey,
        amount: result.payment.amount,
        status: result.order.status,
      },
    });
  } catch (error) {
    console.error('Confirm payment error:', error);
    res.status(500).json({
      success: false,
      message: error.message || '결제 승인 중 오류가 발생했습니다.',
    });
  }
};

/**
 * 테스트 결제 승인 (개발 환경 전용)
 * POST /api/v1/payments/test-confirm
 * 토스 PG를 건너뛰고 바로 결제 성공 처리
 */
exports.testConfirmPayment = async (req, res) => {
  // 개발 환경에서만 허용
  if (process.env.NODE_ENV === 'production') {
    return res.status(403).json({
      success: false,
      message: '프로덕션 환경에서는 테스트 결제를 사용할 수 없습니다.',
    });
  }

  try {
    const userId = req.user.userId;
    const { orderId, amount } = req.body;

    // 주문 조회
    const order = await prisma.order.findUnique({
      where: { orderNumber: orderId },
    });

    if (!order) {
      return res.status(404).json({
        success: false,
        message: '주문을 찾을 수 없습니다.',
      });
    }

    if (order.userId !== userId) {
      return res.status(403).json({
        success: false,
        message: '권한이 없습니다.',
      });
    }

    if (order.finalAmount !== amount) {
      return res.status(400).json({
        success: false,
        message: '결제 금액이 일치하지 않습니다.',
      });
    }

    if (order.status === 'paid') {
      return res.status(400).json({
        success: false,
        message: '이미 결제 완료된 주문입니다.',
      });
    }

    // 테스트용 가짜 paymentKey 생성
    const testPaymentKey = `test_${Date.now()}_${Math.random().toString(36).substring(7)}`;

    // 트랜잭션으로 결제 및 주문 업데이트
    const result = await prisma.$transaction(async (tx) => {
      // Payment 레코드 생성 (테스트 결제)
      const payment = await tx.payment.create({
        data: {
          orderId: order.id,
          paymentKey: testPaymentKey,
          method: '테스트결제',
          amount: order.finalAmount,
          status: 'DONE',
          cardCompany: 'TEST',
          cardLast4: '0000',
          approvedAt: new Date(),
          rawData: { test: true, message: '테스트 결제입니다.' },
        },
      });

      // 주문 상태 업데이트
      const updatedOrder = await tx.order.update({
        where: { id: order.id },
        data: {
          status: 'paid',
          paidAt: new Date(),
        },
      });

      // 이용권 발급 - planId가 있는 경우
      let plan = null;
      if (order.planId) {
        plan = await tx.membershipPlan.findUnique({
          where: { id: order.planId },
        });
      }

      if (plan) {
        // 이용권 만료일 계산 - 수시/정시에 따라 다르게 계산
        let expiresAt = null;
        const admissionType = plan.admissionTypes && plan.admissionTypes.length > 0 ? plan.admissionTypes[0] : null;

        if (admissionType === '수시') {
          // 수시: 해당 연도 10월 31일까지
          const now = new Date();
          expiresAt = new Date(now.getFullYear(), 9, 31, 23, 59, 59); // 월은 0부터 시작 (9 = 10월)
        } else if (admissionType === '정시') {
          // 정시: 다음 해 1월 31일까지
          const now = new Date();
          expiresAt = new Date(now.getFullYear() + 1, 0, 31, 23, 59, 59); // 0 = 1월
        } else if (plan.validDays) {
          // 기본: validDays 사용
          expiresAt = new Date();
          expiresAt.setDate(expiresAt.getDate() + plan.validDays);
        }

        // validMonths 계산
        let validMonths = null;
        if (expiresAt) {
          const now = new Date();
          const diffTime = expiresAt.getTime() - now.getTime();
          const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
          validMonths = Math.round(diffDays / 30);
        }

        await tx.usageCredit.create({
          data: {
            userId,
            orderId: order.id,
            planId: plan.id,
            creditType: 'ai_report',
            ticketType: plan.ticketType || 'single', // 무제한/1건 분류
            productName: plan.name,
            category: plan.categories && plan.categories.length > 0 ? plan.categories[0] : null,
            totalCount: plan.creditCount,
            usedCount: 0,
            remainingCount: plan.creditCount,
            validMonths,
            expiresAt,
          },
        });
      }

      // 컨설팅 클래스 예약 생성 (강사 미배정 상태)
      let booking = null;
      if (order.classId) {
        // 학생 프로필 조회 또는 생성
        let student = await tx.student.findUnique({
          where: { userId }
        });

        if (!student) {
          const user = await tx.user.findUnique({
            where: { id: userId },
            select: { name: true }
          });

          student = await tx.student.create({
            data: {
              userId,
              displayName: user?.name || '학생'
            }
          });
        }

        // 클래스 정보 조회
        const cls = await tx.class.findUnique({
          where: { id: order.classId }
        });

        if (cls) {
          booking = await tx.classBooking.create({
            data: {
              classId: cls.id,
              studentId: student.id,
              instructorId: null, // 관리자가 강사 배정 시 업데이트
              orderId: order.id,
              status: 'pending',
              totalSessions: cls.totalSessions || 1,
              remainingSessions: cls.totalSessions || 1
            }
          });
        }
      }

      return { order: updatedOrder, payment, booking };
    });

    res.json({
      success: true,
      message: '테스트 결제가 완료되었습니다.',
      data: {
        orderId: result.order.id,
        orderNumber: result.order.orderNumber,
        orderType: result.order.orderType,
        paymentKey: result.payment.paymentKey,
        amount: result.payment.amount,
        status: result.order.status,
      },
    });
  } catch (error) {
    console.error('Test confirm payment error:', error);
    res.status(500).json({
      success: false,
      message: error.message || '테스트 결제 승인 중 오류가 발생했습니다.',
    });
  }
};

/**
 * 내 주문 목록 조회
 * GET /api/v1/payments/orders/my
 */
exports.getMyOrders = async (req, res) => {
  try {
    const userId = req.user.userId;
    const { page = 1, limit = 20, status } = req.query;
    const skip = (page - 1) * limit;

    const where = { userId };
    if (status) {
      where.status = status;
    }

    const [orders, total] = await Promise.all([
      prisma.order.findMany({
        where,
        skip,
        take: parseInt(limit),
        orderBy: { createdAt: 'desc' },
        include: {
          payments: true,
        },
      }),
      prisma.order.count({ where }),
    ]);

    res.json({
      success: true,
      data: orders,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error('Get my orders error:', error);
    res.status(500).json({
      success: false,
      message: '주문 목록 조회 중 오류가 발생했습니다.',
    });
  }
};

/**
 * 주문 상세 조회
 * GET /api/v1/payments/orders/:id
 * id는 숫자 ID 또는 주문번호(ORD-...) 모두 가능
 */
exports.getOrderDetail = async (req, res) => {
  try {
    const userId = req.user.userId;
    const { id } = req.params;

    // ID가 숫자인지 주문번호인지 확인
    const isNumericId = /^\d+$/.test(id);

    const order = await prisma.order.findFirst({
      where: isNumericId
        ? { id: parseInt(id), userId }
        : { orderNumber: id, userId },
      include: {
        payments: true,
        usageCredits: true,
        class: { select: { title: true } },
        bookings: { select: { id: true, status: true } }
      },
    });

    if (!order) {
      return res.status(404).json({
        success: false,
        message: '주문을 찾을 수 없습니다.',
      });
    }

    res.json({
      success: true,
      data: order,
    });
  } catch (error) {
    console.error('Get order detail error:', error);
    res.status(500).json({
      success: false,
      message: '주문 상세 조회 중 오류가 발생했습니다.',
    });
  }
};

/**
 * 웹훅 처리
 * POST /api/v1/payments/webhook
 */
exports.handleWebhook = async (req, res) => {
  try {
    const { eventType, data } = req.body;

    console.log(`[Webhook] Event received: ${eventType}`);

    switch (eventType) {
      case 'PAYMENT_STATUS_CHANGED':
        await handlePaymentStatusChanged(data);
        break;
      case 'PAYMENT_CANCELED':
        await handlePaymentCanceled(data);
        break;
      default:
        console.log(`[Webhook] Unknown event type: ${eventType}`);
    }

    res.json({ success: true });
  } catch (error) {
    console.error('Webhook error:', error);
    res.status(500).json({
      success: false,
      message: '웹훅 처리 중 오류가 발생했습니다.',
    });
  }
};

/**
 * 결제 상태 변경 처리
 */
async function handlePaymentStatusChanged(data) {
  const { paymentKey, status } = data;

  const payment = await prisma.payment.findUnique({
    where: { paymentKey },
  });

  if (!payment) {
    console.error(`[Webhook] Payment not found: ${paymentKey}`);
    return;
  }

  await prisma.payment.update({
    where: { id: payment.id },
    data: {
      status: status.toLowerCase(),
      rawData: data,
    },
  });

  console.log(`[Webhook] Payment status updated: ${paymentKey} -> ${status}`);
}

/**
 * 결제 취소 처리
 */
async function handlePaymentCanceled(data) {
  const { paymentKey, cancelReason } = data;

  const payment = await prisma.payment.findUnique({
    where: { paymentKey },
    include: { order: true },
  });

  if (!payment) {
    console.error(`[Webhook] Payment not found: ${paymentKey}`);
    return;
  }

  await prisma.$transaction([
    prisma.payment.update({
      where: { id: payment.id },
      data: {
        status: 'canceled',
        rawData: data,
      },
    }),
    prisma.order.update({
      where: { id: payment.orderId },
      data: {
        status: 'cancelled',
      },
    }),
  ]);

  console.log(`[Webhook] Payment canceled: ${paymentKey}`);
}

/**
 * 내 결제 내역 조회 (마이페이지용)
 * GET /api/v1/payments/my
 */
exports.getMyPayments = async (req, res) => {
  try {
    const userId = req.user.userId;

    const payments = await prisma.payment.findMany({
      where: {
        order: { userId }
      },
      include: {
        order: {
          include: {
            usageCredits: true,
            refunds: {
              orderBy: { requestedAt: 'desc' },
              take: 1
            },
            class: {
              select: {
                id: true,
                title: true,
                thumbnailUrl: true
              }
            },
            bookings: {
              select: {
                id: true,
                settlementStatus: true,
                progressCount: true
              }
            }
          }
        }
      },
      orderBy: { createdAt: 'desc' }
    });

    // 마이페이지 형식에 맞게 변환
    const formattedPayments = payments.map(payment => {
      // 환불 상태 확인
      const latestRefund = payment.order?.refunds?.[0];
      let refundStatus = null;

      if (payment.status === 'canceled') {
        refundStatus = 'completed';
      } else if (latestRefund) {
        // requested, approved → 처리중
        // completed → 완료
        // rejected → 거절됨
        if (latestRefund.status === 'requested' || latestRefund.status === 'approved') {
          refundStatus = 'processing';
        } else if (latestRefund.status === 'completed') {
          refundStatus = 'completed';
        } else if (latestRefund.status === 'rejected') {
          refundStatus = 'rejected';
        }
      }

      // productType 결정: orderType 기반
      const orderType = payment.order?.orderType;
      let productType = 'membership'; // 기본값
      if (orderType === 'consulting') {
        productType = 'consulting_class';
      } else if (orderType === 'ai_report' || orderType === 'credit_pack') {
        productType = 'membership';
      }

      // 환불 가능 여부 계산
      let canRefund = false;
      const isOrderPaid = payment.order?.status === 'paid';
      const isRefundProcessing = refundStatus === 'processing' || refundStatus === 'completed';

      if (isOrderPaid && !isRefundProcessing) {
        if (orderType === 'consulting') {
          // 컨설팅: settlementStatus 확인
          const booking = payment.order?.bookings?.[0];
          if (booking) {
            // 1/3 이상 진행 시 환불 불가
            const notRefundableStatuses = ['eligible', 'confirmed', 'completed'];
            canRefund = !notRefundableStatuses.includes(booking.settlementStatus);
          } else {
            canRefund = true; // 예약 정보 없으면 환불 가능
          }
        } else {
          // AI 리포트: 사용 여부 확인
          const usedCredits = payment.order?.usageCredits?.filter(c => c.usedCount > 0);
          canRefund = !usedCredits || usedCredits.length === 0;
        }
      }

      return {
        id: payment.id,
        paymentKey: payment.paymentKey,
        status: payment.status,
        amount: payment.amount,
        paymentMethod: payment.method,
        cardInfo: payment.cardLast4 || '****',
        paidAt: payment.approvedAt,
        createdAt: payment.createdAt,
        refundStatus,
        refundable: canRefund,
        productType,
        order: {
          id: payment.order?.id,
          orderNumber: payment.order?.orderNumber,
          orderType: payment.order?.orderType,
          status: payment.order?.status
        },
        usageCredits: payment.order?.usageCredits || [],
        class: payment.order?.class || null
      };
    });

    res.json({
      success: true,
      data: formattedPayments
    });
  } catch (error) {
    console.error('Get my payments error:', error);
    res.status(500).json({
      success: false,
      message: '결제 내역 조회 중 오류가 발생했습니다.'
    });
  }
};

/**
 * 내 이용권 목록 조회
 * GET /api/v1/payments/credits
 */
exports.getMyCredits = async (req, res) => {
  try {
    const userId = req.user.userId;

    const credits = await prisma.usageCredit.findMany({
      where: {
        userId,
        remainingCount: { gt: 0 },
        OR: [
          { expiresAt: null },
          { expiresAt: { gt: new Date() } },
        ],
      },
      include: {
        order: true,
      },
      orderBy: { createdAt: 'desc' },
    });

    // 총 이용권 수 계산
    const totalCredits = credits.reduce((sum, credit) => sum + credit.remainingCount, 0);

    res.json({
      success: true,
      data: {
        credits,
        totalCredits,
      },
    });
  } catch (error) {
    console.error('Get my credits error:', error);
    res.status(500).json({
      success: false,
      message: '이용권 조회 중 오류가 발생했습니다.',
    });
  }
};

/**
 * 결제 영수증 조회
 * GET /api/v1/payments/:paymentKey/receipt
 */
exports.getReceipt = async (req, res) => {
  try {
    const userId = req.user.userId;
    const { paymentKey } = req.params;

    const payment = await prisma.payment.findUnique({
      where: { paymentKey },
      include: {
        order: true
      }
    });

    if (!payment) {
      return res.status(404).json({
        success: false,
        message: '결제 정보를 찾을 수 없습니다.',
      });
    }

    // 본인 결제인지 확인
    if (payment.order?.userId !== userId) {
      return res.status(403).json({
        success: false,
        message: '권한이 없습니다.',
      });
    }

    // rawData에서 영수증 URL 추출
    const rawData = payment.rawData;
    const receiptUrl = rawData?.receipt?.url || null;
    const cashReceiptUrl = rawData?.cashReceipt?.receiptUrl || null;

    res.json({
      success: true,
      data: {
        paymentKey,
        receiptUrl,
        cashReceiptUrl,
        method: payment.method,
        amount: payment.amount,
        cardCompany: payment.cardCompany,
        cardLast4: payment.cardLast4,
        approvedAt: payment.approvedAt,
        orderNumber: payment.order?.orderNumber,
      },
    });
  } catch (error) {
    console.error('Get receipt error:', error);
    res.status(500).json({
      success: false,
      message: '영수증 조회 중 오류가 발생했습니다.',
    });
  }
};
