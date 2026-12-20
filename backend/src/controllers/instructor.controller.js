/**
 * 강사 컨트롤러
 * 강사 목록, 상세, 프로필 관리
 */
const { success, error } = require('../utils/response');
const logger = require('../utils/logger');
const prisma = require('../utils/prisma');
const scheduleNotificationService = require('../services/schedule-notification.service');
const { checkAndUpdateSettlementStatus, recalculateProgress } = require('../services/attendance-scheduler.service');

class InstructorController {
  /**
   * GET /api/v1/instructors
   * 강사 목록 조회
   */
  async getInstructors(req, res) {
    try {
      const { search, expertise, page = 1, limit = 10 } = req.query;

      const where = {
        isVerified: true,
        ...(search && {
          OR: [
            { displayName: { contains: search, mode: 'insensitive' } },
            { bio: { contains: search, mode: 'insensitive' } }
          ]
        }),
        ...(expertise && {
          expertise: { has: expertise }
        })
      };

      const [instructors, total] = await Promise.all([
        prisma.instructor.findMany({
          where,
          include: {
            user: {
              select: {
                name: true,
                nickname: true,
                profileImageUrl: true
              }
            },
            classes: {
              where: { isActive: true },
              take: 3
            }
          },
          orderBy: [
            { displayOnMain: 'desc' },
            { mainDisplayOrder: 'asc' },
            { createdAt: 'desc' }
          ],
          skip: (parseInt(page) - 1) * parseInt(limit),
          take: parseInt(limit)
        }),
        prisma.instructor.count({ where })
      ]);

      // 프론트엔드 형식에 맞게 변환
      const formattedInstructors = instructors.map(inst => ({
        id: inst.id,
        name: inst.user?.name,
        displayName: inst.user?.name,
        profileImage: inst.user?.profileImageUrl || '/images/default-instructor.jpg',
        bio: inst.bio,
        expertise: inst.expertise,
        introduction: inst.introduction,
        teachingStyles: inst.teachingStyles,
        studentCount: inst.displayStudentCount,
        youtubeUrl: inst.youtubeUrl,
        instagramUrl: inst.instagramUrl,
        classCount: inst.classes.length,
        isMatchable: inst.isMatchable,
        cardTitleLine1: inst.cardTitleLine1,
        cardTitleLine2: inst.cardTitleLine2
      }));

      return success(res, {
        instructors: formattedInstructors,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          totalPages: Math.ceil(total / parseInt(limit))
        }
      }, '강사 목록 조회 성공');
    } catch (err) {
      logger.error('Get instructors error:', { message: err.message });
      return error(res, '강사 목록 조회 중 오류가 발생했습니다.', 500, 'GET_INSTRUCTORS_ERROR');
    }
  }

  /**
   * GET /api/v1/instructors/:id
   * 강사 상세 조회
   */
  async getInstructorById(req, res) {
    try {
      const { id } = req.params;

      const instructor = await prisma.instructor.findUnique({
        where: { id: parseInt(id) },
        include: {
          user: {
            select: {
              name: true,
              nickname: true,
              profileImageUrl: true
            }
          },
          classes: {
            where: { isActive: true },
            orderBy: { createdAt: 'desc' },
            include: {
              categories: true
            }
          }
        }
      });

      if (!instructor) {
        return error(res, '강사를 찾을 수 없습니다.', 404, 'INSTRUCTOR_NOT_FOUND');
      }

      const formattedInstructor = {
        id: instructor.id,
        name: instructor.user?.name || instructor.displayName,
        nickname: instructor.user?.nickname || instructor.user?.name || instructor.displayName,
        displayName: instructor.displayName || instructor.user?.name,
        profileImage: instructor.user?.profileImageUrl,
        introduction: instructor.introduction,
        bio: instructor.bio,
        expertise: instructor.expertise,
        educationBackground: instructor.educationBackground,
        careerSummary: instructor.careerSummary,
        teachingStyles: instructor.teachingStyles,
        youtubeUrl: instructor.youtubeUrl,
        instagramUrl: instructor.instagramUrl,
        blogUrl: instructor.blogUrl,
        studentCount: instructor.displayStudentCount,
        isMatchable: instructor.isMatchable,
        classes: instructor.classes.map(cls => ({
          id: cls.id,
          title: cls.title,
          category: cls.category,
          categories: cls.categories || [],
          tags: cls.tags || [],
          price: cls.price,
          thumbnailUrl: cls.thumbnailUrl
        }))
      };

      return success(res, formattedInstructor, '강사 상세 조회 성공');
    } catch (err) {
      logger.error('Get instructor by id error:', { message: err.message });
      return error(res, '강사 조회 중 오류가 발생했습니다.', 500, 'GET_INSTRUCTOR_ERROR');
    }
  }

  /**
   * GET /api/v1/instructors/main
   * 메인 페이지 노출 강사 조회
   */
  async getMainInstructors(req, res) {
    try {
      const instructors = await prisma.instructor.findMany({
        where: { displayOnMain: true },
        include: {
          user: {
            select: {
              name: true,
              nickname: true,
              profileImageUrl: true
            }
          }
        },
        orderBy: [
          { mainDisplayOrder: 'asc' },
          { createdAt: 'desc' }
        ],
        take: 8
      });

      const formattedInstructors = instructors.map(inst => ({
        id: inst.id,
        name: inst.user?.name || inst.displayName,
        displayName: inst.displayName,
        profileImage: inst.user?.profileImageUrl || '/images/default-instructor.jpg',
        bio: inst.bio,
        expertise: inst.expertise,
        specialty: inst.expertise?.join(' · ') || '',
        teachingStyles: inst.teachingStyles,
        studentCount: inst.displayStudentCount,
        introduction: inst.introduction,
        careerSummary: inst.careerSummary,
        careerHighlights: inst.careerHighlights || []
      }));

      return success(res, { instructors: formattedInstructors }, '메인 노출 강사 조회 성공');
    } catch (err) {
      logger.error('Get main instructors error:', { message: err.message });
      return error(res, '강사 조회 중 오류가 발생했습니다.', 500, 'GET_MAIN_INSTRUCTORS_ERROR');
    }
  }

  /**
   * GET /api/v1/instructors/me
   * 내 강사 프로필 조회
   */
  async getMyProfile(req, res) {
    try {
      const userId = req.user.userId;

      const instructor = await prisma.instructor.findUnique({
        where: { userId },
        include: {
          user: {
            select: {
              name: true,
              nickname: true,
              email: true,
              profileImageUrl: true
            }
          },
          classes: {
            where: { isActive: true }
          },
          classBookings: {
            where: {
              status: { in: ['matched', 'in_progress'] }
            },
            include: {
              student: {
                include: {
                  user: {
                    select: { name: true, nickname: true }
                  }
                }
              }
            }
          }
        }
      });

      if (!instructor) {
        return error(res, '강사 프로필이 없습니다.', 404, 'INSTRUCTOR_NOT_FOUND');
      }

      return success(res, {
        instructor,
        stats: {
          totalClasses: instructor.classes.length,
          activeStudents: instructor.classBookings.length
        }
      }, '내 프로필 조회 성공');
    } catch (err) {
      logger.error('Get my instructor profile error:', { message: err.message });
      return error(res, '프로필 조회 중 오류가 발생했습니다.', 500, 'GET_PROFILE_ERROR');
    }
  }

  /**
   * PUT /api/v1/instructors/me
   * 내 강사 프로필 수정
   */
  async updateMyProfile(req, res) {
    try {
      const userId = req.user.userId;
      const {
        displayName, bio, expertise, educationBackground,
        careerSummary, teachingStyles, youtubeUrl, instagramUrl, bankAccount, introduction,
        cardTitleLine1, cardTitleLine2, detailImages
      } = req.body;

      const instructor = await prisma.instructor.findUnique({
        where: { userId }
      });

      if (!instructor) {
        return error(res, '강사 프로필이 없습니다.', 404, 'INSTRUCTOR_NOT_FOUND');
      }

      const updated = await prisma.instructor.update({
        where: { userId },
        data: {
          ...(displayName !== undefined && { displayName }),
          ...(bio !== undefined && { bio }),
          ...(expertise !== undefined && { expertise }),
          ...(educationBackground !== undefined && { educationBackground }),
          ...(careerSummary !== undefined && { careerSummary }),
          ...(teachingStyles !== undefined && { teachingStyles }),
          ...(youtubeUrl !== undefined && { youtubeUrl }),
          ...(instagramUrl !== undefined && { instagramUrl }),
          ...(bankAccount !== undefined && { bankAccount }),
          ...(introduction !== undefined && { introduction }),
          ...(cardTitleLine1 !== undefined && { cardTitleLine1 }),
          ...(cardTitleLine2 !== undefined && { cardTitleLine2 }),
          ...(detailImages !== undefined && { detailImages })
        }
      });

      return success(res, updated, '프로필이 수정되었습니다.');
    } catch (err) {
      logger.error('Update instructor profile error:', { message: err.message });
      return error(res, '프로필 수정 중 오류가 발생했습니다.', 500, 'UPDATE_PROFILE_ERROR');
    }
  }

  /**
   * GET /api/v1/instructors/me/students
   * 담당 학생 목록 조회
   */
  async getMyStudents(req, res) {
    try {
      const userId = req.user.userId;
      const { status, page = 1, limit = 10, startDate, endDate } = req.query;

      const instructor = await prisma.instructor.findUnique({
        where: { userId }
      });

      if (!instructor) {
        return error(res, '강사 프로필이 없습니다.', 404, 'INSTRUCTOR_NOT_FOUND');
      }

      // 기본 where 조건 (환불된 수업은 항상 제외)
      const where = {
        instructorId: instructor.id,
        AND: [
          { status: { not: 'refunded' } },
          ...(status ? [{ status }] : [])
        ]
      };

      // 날짜 필터가 있으면 해당 기간에 세션이 있는 booking만 조회
      if (startDate || endDate) {
        where.sessions = {
          some: {
            scheduledAt: {
              ...(startDate && { gte: new Date(startDate) }),
              ...(endDate && { lte: new Date(new Date(endDate).setHours(23, 59, 59, 999)) })
            }
          }
        };
      }

      const [bookings, total] = await Promise.all([
        prisma.classBooking.findMany({
          where,
          include: {
            student: {
              include: {
                user: {
                  select: {
                    name: true,
                    nickname: true,
                    profileImageUrl: true
                  }
                }
              }
            },
            class: {
              select: { title: true, category: true, thumbnailUrl: true }
            },
            sessions: {
              orderBy: { sessionNumber: 'asc' }
            }
          },
          orderBy: { matchedAt: 'desc' },
          skip: (parseInt(page) - 1) * parseInt(limit),
          take: parseInt(limit)
        }),
        prisma.classBooking.count({ where })
      ]);

      const formattedBookings = bookings.map(booking => {
        // 세션에서 일정 정보 가져오기
        const firstSession = booking.sessions[0];
        const schedule = firstSession ?
          `${firstSession.dayOfWeek || ''} ${firstSession.startTime || ''}-${firstSession.endTime || ''}`.trim() : '';
        // booking에 저장된 discordLink 우선 사용, 없으면 세션에서 가져오기
        const discordLink = booking.discordLink || firstSession?.discordLink || '';

        return {
          id: booking.id,
          student: {
            id: booking.student.id,
            name: booking.student.user?.name,
            nickname: booking.student.user?.nickname,
            profileImage: booking.student.user?.profileImageUrl,
            school: booking.student.schoolName || '',
            schoolType: booking.student.schoolType || '',
            grade: booking.student.grade || '',
            enrollmentYear: booking.student.admissionYear || ''
          },
          class: {
            ...booking.class,
            thumbnail: booking.class?.thumbnailUrl
          },
          status: booking.status,
          matchedAt: booking.matchedAt,
          schedule,
          discordLink,
          completedSessions: booking.progressCount || 0,
          totalSessions: booking.totalSessions
        };
      });

      return success(res, {
        students: formattedBookings,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          totalPages: Math.ceil(total / parseInt(limit))
        }
      }, '학생 목록 조회 성공');
    } catch (err) {
      logger.error('Get my students error:', { message: err.message });
      return error(res, '학생 목록 조회 중 오류가 발생했습니다.', 500, 'GET_STUDENTS_ERROR');
    }
  }

  /**
   * GET /api/v1/instructors/me/classes
   * 내 강의 목록 조회 (진행 중 + 종료)
   */
  async getMyClasses(req, res) {
    try {
      const userId = req.user.userId;

      const instructor = await prisma.instructor.findUnique({
        where: { userId }
      });

      if (!instructor) {
        return error(res, '강사 프로필이 없습니다.', 404, 'INSTRUCTOR_NOT_FOUND');
      }

      // 진행 중인 강의 (수강생이 있는)
      const activeClasses = await prisma.class.findMany({
        where: {
          instructors: {
            some: { id: instructor.id }
          },
          isActive: true
        },
        include: {
          bookings: {
            where: {
              instructorId: instructor.id,
              status: { in: ['matched', 'in_progress'] }
            },
            include: {
              student: {
                include: {
                  user: {
                    select: { name: true, nickname: true, profileImageUrl: true }
                  }
                }
              },
              sessions: {
                orderBy: { sessionNumber: 'asc' }
              },
              settlement: {
                select: { id: true, year: true, month: true, status: true, paidAt: true }
              }
            }
          }
        },
        orderBy: { createdAt: 'desc' }
      });

      // 종료된 강의
      const completedClasses = await prisma.class.findMany({
        where: {
          instructors: {
            some: { id: instructor.id }
          },
          isActive: false
        },
        include: {
          bookings: {
            where: {
              instructorId: instructor.id,
              status: 'completed'
            },
            include: {
              settlement: {
                select: { id: true, year: true, month: true, status: true, paidAt: true }
              }
            }
          }
        },
        orderBy: { createdAt: 'desc' }
      });

      const formattedActive = activeClasses.map(cls => {
        // 클래스의 정산 정보 요약
        const settledBookings = cls.bookings.filter(b => b.settlement && b.settlement.status === 'paid');
        const latestSettlement = settledBookings.length > 0
          ? settledBookings.reduce((latest, b) => {
              if (!latest || (b.settlement.paidAt && new Date(b.settlement.paidAt) > new Date(latest.paidAt))) {
                return b.settlement;
              }
              return latest;
            }, null)
          : null;

        return {
          id: cls.id,
          thumbnail: cls.thumbnailUrl,
          title: cls.title,
          studentCount: cls.bookings.length,
          settlementInfo: {
            settledCount: settledBookings.length,
            totalCount: cls.bookings.length,
            latestSettlement: latestSettlement ? {
              year: latestSettlement.year,
              month: latestSettlement.month,
              paidAt: latestSettlement.paidAt
            } : null
          },
          students: cls.bookings.map(booking => ({
            id: booking.student?.id,
            profileImage: booking.student?.user?.profileImageUrl,
            nickname: booking.student?.user?.nickname,
            name: booking.student?.user?.name,
            startDate: booking.matchedAt,
            packageTitle: cls.title,
            schedule: booking.scheduleDescription,
            progress: booking.progressCount || 0,
            total: booking.totalSessions || (booking.sessions || []).length,
            settlementInfo: booking.settlement ? {
              year: booking.settlement.year,
              month: booking.settlement.month,
              status: booking.settlement.status,
              paidAt: booking.settlement.paidAt
            } : null
          }))
        };
      });

      const formattedCompleted = completedClasses.map(cls => {
        // 클래스의 정산 정보 요약
        const settledBookings = cls.bookings.filter(b => b.settlement && b.settlement.status === 'paid');
        const latestSettlement = settledBookings.length > 0
          ? settledBookings.reduce((latest, b) => {
              if (!latest || (b.settlement.paidAt && new Date(b.settlement.paidAt) > new Date(latest.paidAt))) {
                return b.settlement;
              }
              return latest;
            }, null)
          : null;

        return {
          id: cls.id,
          title: cls.title,
          thumbnail: cls.thumbnailUrl,
          endDate: cls.updatedAt,
          studentCount: cls.bookings.length,
          settlementInfo: {
            settledCount: settledBookings.length,
            totalCount: cls.bookings.length,
            latestSettlement: latestSettlement ? {
              year: latestSettlement.year,
              month: latestSettlement.month,
              paidAt: latestSettlement.paidAt
            } : null
          }
        };
      });

      return success(res, {
        activeCourses: formattedActive,
        completedCourses: formattedCompleted
      }, '강의 목록 조회 성공');
    } catch (err) {
      logger.error('Get my classes error:', { message: err.message });
      return error(res, '강의 목록 조회 중 오류가 발생했습니다.', 500, 'GET_CLASSES_ERROR');
    }
  }

  /**
   * GET /api/v1/instructors/me/sales
   * 판매 관리 (정산, 환불 등) 조회
   */
  async getMySales(req, res) {
    try {
      const userId = req.user.userId;

      const instructor = await prisma.instructor.findUnique({
        where: { userId }
      });

      if (!instructor) {
        return error(res, '강사 프로필이 없습니다.', 404, 'INSTRUCTOR_NOT_FOUND');
      }

      // 통계 정보
      const activeClassCount = await prisma.class.count({
        where: {
          instructors: { some: { id: instructor.id } },
          isActive: true
        }
      });

      const completedClassCount = await prisma.class.count({
        where: {
          instructors: { some: { id: instructor.id } },
          isActive: false
        }
      });

      const refundCount = await prisma.refund.count({
        where: {
          order: {
            bookings: {
              some: {
                instructorId: instructor.id
              }
            }
          }
        }
      });

      // 정산 내역
      const settlements = await prisma.settlement.findMany({
        where: { instructorId: instructor.id },
        orderBy: [{ year: 'desc' }, { month: 'desc' }],
        take: 12
      });

      // 환불 내역
      const refunds = await prisma.refund.findMany({
        where: {
          order: {
            bookings: {
              some: {
                instructorId: instructor.id
              }
            }
          }
        },
        include: {
          order: {
            include: {
              bookings: {
                where: {
                  instructorId: instructor.id
                },
                include: {
                  student: {
                    include: {
                      user: { select: { name: true } }
                    }
                  },
                  class: { select: { title: true } },
                  sessions: {
                    where: { attendanceStatus: { not: null } },
                    select: { id: true }
                  }
                },
                take: 1
              }
            }
          }
        },
        orderBy: { requestedAt: 'desc' },
        take: 20
      });

      // 이번 달 정산 정보
      const now = new Date();
      const currentYear = now.getFullYear();
      const currentMonthNum = now.getMonth() + 1;
      const currentSettlement = settlements.find(s => s.year === currentYear && s.month === currentMonthNum);

      // 누적 지급액 (completed로 변경)
      const totalPaid = settlements
        .filter(s => s.status === 'completed')
        .reduce((sum, s) => sum + (s.netAmount || 0), 0);

      // 이번 달 환불 통계 (환불률 계산용)
      const startOfMonth = new Date(currentYear, currentMonthNum - 1, 1);
      const endOfMonth = new Date(currentYear, currentMonthNum, 0, 23, 59, 59);

      const monthlyRefunds = refunds.filter(r => {
        const refundDate = new Date(r.requestedAt);
        return refundDate >= startOfMonth && refundDate <= endOfMonth;
      });
      const monthlyRefundAmount = monthlyRefunds.reduce((sum, r) => sum + (r.refundAmount || 0), 0);
      const monthlyRevenue = currentSettlement?.totalRevenue || 0;
      const monthlyRefundRate = monthlyRevenue > 0
        ? Math.round((monthlyRefundAmount / monthlyRevenue) * 100 * 10) / 10
        : 0;

      return success(res, {
        summary: {
          expectedPayment: currentSettlement?.netAmount || 0,
          totalPaid,
          paymentDate: 25
        },
        refundStats: {
          monthlyCount: monthlyRefunds.length,
          monthlyAmount: monthlyRefundAmount,
          monthlyRevenue,
          refundRate: monthlyRefundRate
        },
        stats: {
          activeClasses: activeClassCount,
          completedClasses: completedClassCount,
          refundCount,
          settledCount: settlements.filter(s => s.status === 'completed').length
        },
        // 메가스터디 모델: 강사에게는 본인 지급액만 표시 (총 매출, 플랫폼 수수료 숨김)
        settlements: settlements.map(s => {
          const netAmount = s.netAmount || 0;
          const taxRate = 0.033; // 프리랜서 세금 3.3%
          const taxAmount = Math.round(netAmount * taxRate);
          const finalPayment = netAmount - taxAmount;

          let statusLabel = s.status;
          if (s.status === 'completed') statusLabel = '지급완료';
          else if (s.status === 'pending') statusLabel = '정산대기';
          else if (s.status === 'eligible') statusLabel = '정산대상';
          else if (s.status === 'confirmed') statusLabel = '지급대기';
          else if (s.status === 'hold') statusLabel = '보류중';

          return {
            id: s.id,
            month: `${s.year}.${String(s.month).padStart(2, '0')}`,
            beforeTax: netAmount,      // 세전 금액 (강사 몫)
            tax: taxAmount,            // 프리랜서 세금 3.3%
            finalAmount: finalPayment, // 실수령액
            status: statusLabel,
            paymentDate: s.paidAt
          };
        }),
        refunds: refunds.map(r => {
          const booking = r.order?.bookings?.[0];
          return {
            id: r.id,
            date: r.requestedAt,
            student: booking?.student?.user?.name,
            className: booking?.class?.title,
            completedSessions: booking?.progressCount || 0,
            totalSessions: booking?.totalSessions || 0,
            amount: r.refundAmount,
            reason: r.refundReason,
            status: r.status
          };
        }),
        account: instructor.bankAccount
      }, '판매 정보 조회 성공');
    } catch (err) {
      logger.error('Get my sales error:', { message: err.message });
      return error(res, '판매 정보 조회 중 오류가 발생했습니다.', 500, 'GET_SALES_ERROR');
    }
  }

  /**
   * GET /api/v1/instructors/me/classes/:classId/refunds
   * 특정 클래스의 환불 내역 조회
   */
  async getClassRefunds(req, res) {
    try {
      const userId = req.user.userId;
      const { classId } = req.params;

      const instructor = await prisma.instructor.findUnique({
        where: { userId }
      });

      if (!instructor) {
        return error(res, '강사 프로필이 없습니다.', 404, 'INSTRUCTOR_NOT_FOUND');
      }

      // 해당 클래스가 본인 담당인지 확인
      const classData = await prisma.class.findFirst({
        where: {
          id: parseInt(classId),
          instructors: { some: { id: instructor.id } }
        }
      });

      if (!classData) {
        return error(res, '해당 클래스에 대한 권한이 없습니다.', 403, 'FORBIDDEN');
      }

      // 해당 클래스의 환불 내역 조회
      const refunds = await prisma.refund.findMany({
        where: {
          order: {
            classId: parseInt(classId),
            bookings: {
              some: {
                instructorId: instructor.id
              }
            }
          }
        },
        include: {
          order: {
            include: {
              bookings: {
                where: {
                  instructorId: instructor.id,
                  classId: parseInt(classId)
                },
                include: {
                  student: {
                    include: {
                      user: { select: { id: true, name: true, nickname: true } }
                    }
                  },
                  sessions: {
                    where: { attendanceStatus: { not: null } },
                    select: { id: true }
                  }
                },
                take: 1
              }
            }
          }
        },
        orderBy: { requestedAt: 'desc' }
      });

      const formattedRefunds = refunds.map(r => {
        const booking = r.order?.bookings?.[0];
        return {
          id: r.id,
          requestedAt: r.requestedAt,
          studentName: booking?.student?.user?.name || '-',
          completedSessions: booking?.progressCount || 0,
          totalSessions: booking?.totalSessions || 0,
          refundCount: 1,
          refundAmount: r.refundAmount,
          refundReason: r.refundReason || '-',
          status: r.status
        };
      });

      return success(res, {
        className: classData.title,
        refunds: formattedRefunds
      }, '환불 내역 조회 성공');
    } catch (err) {
      logger.error('Get class refunds error:', { message: err.message });
      return error(res, '환불 내역 조회 중 오류가 발생했습니다.', 500, 'GET_CLASS_REFUNDS_ERROR');
    }
  }

  /**
   * GET /api/v1/instructors/me/students/:studentId/reports
   * 담당 학생의 AI 리포트 목록 조회
   */
  async getStudentReports(req, res) {
    try {
      const userId = req.user.userId;
      const { studentId } = req.params;
      const { admissionType, page = 1, limit = 10 } = req.query;

      const instructor = await prisma.instructor.findUnique({
        where: { userId }
      });

      if (!instructor) {
        return error(res, '강사 프로필이 없습니다.', 404, 'INSTRUCTOR_NOT_FOUND');
      }

      // 해당 학생과의 매칭 관계 확인 (환불된 수업 제외)
      const booking = await prisma.classBooking.findFirst({
        where: {
          instructorId: instructor.id,
          studentId: parseInt(studentId),
          status: { in: ['matched', 'in_progress', 'completed'] },
          NOT: { status: 'refunded' }
        }
      });

      if (!booking) {
        return error(res, '해당 학생에 대한 접근 권한이 없습니다.', 403, 'ACCESS_DENIED');
      }

      const where = {
        studentId: parseInt(studentId),
        ...(admissionType && { admissionType })
      };

      const [reports, total] = await Promise.all([
        prisma.aiReport.findMany({
          where,
          orderBy: [
            { isPinned: 'desc' },
            { createdAt: 'desc' }
          ],
          skip: (parseInt(page) - 1) * parseInt(limit),
          take: parseInt(limit)
        }),
        prisma.aiReport.count({ where })
      ]);

      return success(res, {
        reports,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          totalPages: Math.ceil(total / parseInt(limit))
        }
      }, '학생 리포트 목록 조회 성공');
    } catch (err) {
      logger.error('Get student reports error:', { message: err.message });
      return error(res, '학생 리포트 조회 중 오류가 발생했습니다.', 500, 'GET_STUDENT_REPORTS_ERROR');
    }
  }

  /**
   * GET /api/v1/instructors/me/students/:studentId/reports/:reportId
   * 담당 학생의 AI 리포트 상세 조회
   */
  async getStudentReportDetail(req, res) {
    try {
      const userId = req.user.userId;
      const { studentId, reportId } = req.params;

      const instructor = await prisma.instructor.findUnique({
        where: { userId }
      });

      if (!instructor) {
        return error(res, '강사 프로필이 없습니다.', 404, 'INSTRUCTOR_NOT_FOUND');
      }

      // 해당 학생과의 매칭 관계 확인 (환불된 수업 제외)
      const booking = await prisma.classBooking.findFirst({
        where: {
          instructorId: instructor.id,
          studentId: parseInt(studentId),
          status: { in: ['matched', 'in_progress', 'completed'] },
          NOT: { status: 'refunded' }
        }
      });

      if (!booking) {
        return error(res, '해당 학생에 대한 접근 권한이 없습니다.', 403, 'ACCESS_DENIED');
      }

      const report = await prisma.aiReport.findFirst({
        where: {
          id: reportId,
          studentId: parseInt(studentId)
        },
        include: {
          evaluationScores: true
        }
      });

      if (!report) {
        return error(res, '리포트를 찾을 수 없습니다.', 404, 'REPORT_NOT_FOUND');
      }

      return success(res, report, '학생 리포트 조회 성공');
    } catch (err) {
      logger.error('Get student report detail error:', { message: err.message });
      return error(res, '학생 리포트 조회 중 오류가 발생했습니다.', 500, 'GET_STUDENT_REPORT_ERROR');
    }
  }

  /**
   * GET /api/v1/instructors/me/students/:studentId/records
   * 담당 학생의 성적/생활기록부 조회
   */
  async getStudentRecords(req, res) {
    try {
      const userId = req.user.userId;
      const { studentId } = req.params;

      const instructor = await prisma.instructor.findUnique({
        where: { userId }
      });

      if (!instructor) {
        return error(res, '강사 프로필이 없습니다.', 404, 'INSTRUCTOR_NOT_FOUND');
      }

      // 해당 학생과의 매칭 관계 확인 (환불된 수업 제외)
      const booking = await prisma.classBooking.findFirst({
        where: {
          instructorId: instructor.id,
          studentId: parseInt(studentId),
          status: { in: ['matched', 'in_progress', 'completed'] },
          NOT: { status: 'refunded' }
        }
      });

      if (!booking) {
        return error(res, '해당 학생에 대한 접근 권한이 없습니다.', 403, 'ACCESS_DENIED');
      }

      // 학생 기본 정보
      const student = await prisma.student.findUnique({
        where: { id: parseInt(studentId) },
        include: {
          user: {
            select: { name: true, nickname: true, profileImageUrl: true }
          }
        }
      });

      if (!student) {
        return error(res, '학생을 찾을 수 없습니다.', 404, 'STUDENT_NOT_FOUND');
      }

      // 학생의 모든 기록 조회
      const [grades, records, activities, awards, certifications, subjects, performances, readings, mockExams] = await Promise.all([
        prisma.studentGrade.findMany({
          where: { studentId: parseInt(studentId) },
          orderBy: { semester: 'desc' }
        }),
        prisma.studentRecord.findMany({
          where: { studentId: parseInt(studentId) },
          orderBy: [{ year: 'desc' }, { semester: 'desc' }]
        }),
        prisma.studentActivity.findMany({
          where: { studentId: parseInt(studentId) },
          orderBy: [{ year: 'desc' }, { semester: 'desc' }]
        }),
        prisma.studentAward.findMany({
          where: { studentId: parseInt(studentId) },
          orderBy: [{ year: 'desc' }]
        }),
        prisma.studentCertification.findMany({
          where: { studentId: parseInt(studentId) },
          orderBy: [{ year: 'desc' }]
        }),
        prisma.studentSubjectScore.findMany({
          where: { studentId: parseInt(studentId) },
          orderBy: [{ year: 'desc' }, { semester: 'desc' }]
        }),
        prisma.studentSubjectPerformance.findMany({
          where: { studentId: parseInt(studentId) },
          orderBy: [{ year: 'desc' }, { semester: 'desc' }]
        }),
        prisma.studentReadingRecord.findMany({
          where: { studentId: parseInt(studentId) },
          orderBy: [{ year: 'desc' }]
        }),
        prisma.mockExamScore.findMany({
          where: { studentId: parseInt(studentId) },
          orderBy: [{ examDate: 'desc' }]
        })
      ]);

      return success(res, {
        student: {
          id: student.id,
          name: student.user?.name || student.user?.nickname,
          profileImage: student.user?.profileImageUrl,
          schoolName: student.schoolName,
          schoolType: student.schoolType,
          grade: student.grade,
          targetYear: student.targetYear
        },
        grades,
        records,
        activities,
        awards,
        certifications,
        subjects,
        performances,
        readings,
        mockExams
      }, '학생 기록 조회 성공');
    } catch (err) {
      logger.error('Get student records error:', { message: err.message });
      return error(res, '학생 기록 조회 중 오류가 발생했습니다.', 500, 'GET_STUDENT_RECORDS_ERROR');
    }
  }

  /**
   * PATCH /api/v1/instructors/me/bookings/:bookingId/discord-link
   * 예약(booking)의 디스코드 링크 업데이트
   */
  async updateBookingDiscordLink(req, res) {
    try {
      const userId = req.user.userId;
      const { bookingId } = req.params;
      const { discordLink } = req.body;

      const instructor = await prisma.instructor.findUnique({
        where: { userId }
      });

      if (!instructor) {
        return error(res, '강사 프로필이 없습니다.', 404, 'INSTRUCTOR_NOT_FOUND');
      }

      // 해당 booking이 이 강사의 것인지 확인
      const booking = await prisma.classBooking.findFirst({
        where: {
          id: parseInt(bookingId),
          instructorId: instructor.id
        },
        include: {
          sessions: true,
          student: {
            include: { user: { select: { id: true } } }
          },
          class: { select: { title: true } }
        }
      });

      if (!booking) {
        return error(res, '예약을 찾을 수 없거나 접근 권한이 없습니다.', 404, 'BOOKING_NOT_FOUND');
      }

      // 이전에 링크가 없었고 새로 등록되는 경우에만 알림 발송
      const shouldNotify = !booking.discordLink && discordLink;

      // ClassBooking에 discordLink 저장 (세션 유무와 관계없이)
      await prisma.classBooking.update({
        where: { id: parseInt(bookingId) },
        data: { discordLink: discordLink || '' }
      });

      // 세션이 있으면 세션에도 업데이트
      if (booking.sessions.length > 0) {
        await prisma.classSession.updateMany({
          where: {
            bookingId: parseInt(bookingId)
          },
          data: {
            discordLink: discordLink || ''
          }
        });
      }

      // 학생에게 알림 발송 (링크 신규 등록 시에만)
      if (shouldNotify) {
        try {
          await scheduleNotificationService.sendDiscordLinkNotification({
            student: { userId: booking.student?.userId },
            class: booking.class
          });
        } catch (notifErr) {
          logger.warn('Failed to send discord link notification:', { message: notifErr.message });
        }
      }

      return success(res, { discordLink }, '디스코드 링크가 저장되었습니다.');
    } catch (err) {
      logger.error('Update booking discord link error:', { message: err.message });
      return error(res, '디스코드 링크 저장 중 오류가 발생했습니다.', 500, 'UPDATE_DISCORD_LINK_ERROR');
    }
  }

  /**
   * GET /api/v1/instructors/me/schedule
   * 내 강의 일정 조회
   */
  async getMySchedule(req, res) {
    try {
      const userId = req.user.userId;
      const { startDate, endDate } = req.query;

      const instructor = await prisma.instructor.findUnique({
        where: { userId }
      });

      if (!instructor) {
        return error(res, '강사 프로필이 없습니다.', 404, 'INSTRUCTOR_NOT_FOUND');
      }

      const where = {
        booking: {
          instructorId: instructor.id,
          status: { in: ['matched', 'in_progress'] }
        },
        status: { in: ['scheduled', 'completed'] },
        ...(startDate && endDate && {
          scheduledAt: {
            gte: new Date(startDate),
            lte: new Date(endDate)
          }
        })
      };

      const sessions = await prisma.classSession.findMany({
        where,
        include: {
          booking: {
            include: {
              student: {
                include: {
                  user: { select: { name: true, nickname: true } }
                }
              },
              class: { select: { title: true } }
            }
          }
        },
        orderBy: { scheduledAt: 'asc' }
      });

      const formattedSessions = sessions.map(session => ({
        id: session.id,
        date: session.scheduledAt,
        dayOfWeek: session.dayOfWeek,
        startTime: session.startTime,
        endTime: session.endTime,
        status: session.status,
        sessionNumber: session.sessionNumber,
        student: session.booking.student?.user?.name || session.booking.student?.user?.nickname,
        classTitle: session.booking.class?.title
      }));

      return success(res, formattedSessions, '일정 조회 성공');
    } catch (err) {
      logger.error('Get my schedule error:', { message: err.message });
      return error(res, '일정 조회 중 오류가 발생했습니다.', 500, 'GET_SCHEDULE_ERROR');
    }
  }

  /**
   * GET /api/v1/instructors/me/sessions
   * 캘린더용 세션 목록 조회 (날짜 범위)
   */
  async getMySessions(req, res) {
    try {
      const userId = req.user.userId;
      const { startDate, endDate, date } = req.query;

      const instructor = await prisma.instructor.findUnique({
        where: { userId }
      });

      if (!instructor) {
        return error(res, '강사 프로필이 없습니다.', 404, 'INSTRUCTOR_NOT_FOUND');
      }

      // 날짜 범위 필터 설정
      let dateFilter = {};
      if (date) {
        // 특정 날짜의 세션만 조회
        const targetDate = new Date(date);
        const nextDate = new Date(targetDate);
        nextDate.setDate(nextDate.getDate() + 1);
        dateFilter = {
          scheduledAt: {
            gte: targetDate,
            lt: nextDate
          }
        };
      } else if (startDate && endDate) {
        dateFilter = {
          scheduledAt: {
            gte: new Date(startDate),
            lte: new Date(endDate)
          }
        };
      }

      const sessions = await prisma.classSession.findMany({
        where: {
          booking: {
            instructorId: instructor.id,
            status: { in: ['matched', 'in_progress'] }
          },
          ...dateFilter
        },
        include: {
          booking: {
            include: {
              student: {
                include: {
                  user: { select: { name: true, nickname: true, profileImageUrl: true } }
                }
              },
              class: { select: { id: true, title: true, thumbnailUrl: true } }
            }
          }
        },
        orderBy: { scheduledAt: 'asc' }
      });

      const formattedSessions = sessions.map(session => ({
        id: session.id,
        bookingId: session.bookingId,
        sessionNumber: session.sessionNumber,
        scheduledAt: session.scheduledAt,
        dayOfWeek: session.dayOfWeek,
        startTime: session.startTime,
        endTime: session.endTime,
        status: session.status,
        attendanceStatus: session.attendanceStatus,
        discordLink: session.discordLink,
        instructorNote: session.instructorNote,
        student: {
          id: session.booking.student?.id,
          name: session.booking.student?.user?.name || session.booking.student?.user?.nickname,
          profileImage: session.booking.student?.user?.profileImageUrl
        },
        class: {
          id: session.booking.class?.id,
          title: session.booking.class?.title,
          thumbnail: session.booking.class?.thumbnailUrl
        }
      }));

      return success(res, formattedSessions, '세션 목록 조회 성공');
    } catch (err) {
      logger.error('Get my sessions error:', { message: err.message });
      return error(res, '세션 목록 조회 중 오류가 발생했습니다.', 500, 'GET_SESSIONS_ERROR');
    }
  }

  /**
   * PUT /api/v1/instructors/me/sessions/:sessionId/attendance
   * 출결 처리 (출석, 결석, 지각, 보강 처리)
   */
  async updateSessionAttendance(req, res) {
    try {
      const userId = req.user.userId;
      const { sessionId } = req.params;
      const { attendanceStatus, note, deductSession = true } = req.body;

      // 유효한 출결 상태인지 확인
      const validStatuses = ['attended', 'absent', 'late', 'excused'];
      if (!validStatuses.includes(attendanceStatus)) {
        return error(res, '유효하지 않은 출결 상태입니다.', 400, 'INVALID_ATTENDANCE_STATUS');
      }

      const instructor = await prisma.instructor.findUnique({
        where: { userId }
      });

      if (!instructor) {
        return error(res, '강사 프로필이 없습니다.', 404, 'INSTRUCTOR_NOT_FOUND');
      }

      // 해당 세션이 이 강사의 것인지 확인
      const session = await prisma.classSession.findFirst({
        where: {
          id: parseInt(sessionId),
          booking: {
            instructorId: instructor.id
          }
        },
        include: {
          booking: {
            include: {
              student: true,
              class: { select: { title: true } },
              sessions: true
            }
          }
        }
      });

      if (!session) {
        return error(res, '세션을 찾을 수 없거나 접근 권한이 없습니다.', 404, 'SESSION_NOT_FOUND');
      }

      // 출석 처리 시 세션 제한 검증 (이미 출석 처리된 세션이 아닌 경우에만)
      if (attendanceStatus === 'attended' && session.attendanceStatus !== 'attended') {
        const booking = session.booking;
        const currentAttendedCount = booking.sessions.filter(s => s.attendanceStatus === 'attended').length;
        const afterAttendedCount = currentAttendedCount + 1;

        if (booking.totalSessions && afterAttendedCount > booking.totalSessions) {
          return error(res, `수업 횟수를 초과합니다. (출석 처리 시: ${afterAttendedCount}/${booking.totalSessions}회)`, 400, 'SESSION_LIMIT_EXCEEDED');
        }
      }

      // 트랜잭션으로 출결 처리
      const result = await prisma.$transaction(async (tx) => {
        // 1. 세션 상태 업데이트
        const updatedSession = await tx.classSession.update({
          where: { id: parseInt(sessionId) },
          data: {
            attendanceStatus,
            status: 'completed',
            instructorNote: note || session.instructorNote
          }
        });

        // 2. 기존 출결 기록 확인 후 업데이트 또는 생성
        const existingRecord = await tx.attendanceRecord.findFirst({
          where: {
            sessionId: parseInt(sessionId),
            studentId: session.booking.studentId
          }
        });

        if (existingRecord) {
          await tx.attendanceRecord.update({
            where: { id: existingRecord.id },
            data: {
              status: attendanceStatus,
              checkedAt: new Date(),
              note
            }
          });
        } else {
          await tx.attendanceRecord.create({
            data: {
              sessionId: parseInt(sessionId),
              studentId: session.booking.studentId,
              status: attendanceStatus,
              checkedAt: new Date(),
              note
            }
          });
        }

        // 3. 첫 출석 처리 시 예약 상태를 in_progress로 자동 변경 (세션 번호와 관계없이)
        if (session.booking.status === 'matched' && attendanceStatus === 'attended') {
          await tx.classBooking.update({
            where: { id: session.booking.id },
            data: {
              status: 'in_progress',
              startedAt: new Date()
            }
          });

          // 진행중 상태로 전환 시 채팅방 자동 생성
          try {
            const existingChat = await tx.chatConversation.findFirst({
              where: {
                bookingId: session.bookingId,
                type: 'student_instructor',
                isActive: true
              }
            });

            if (!existingChat) {
              await tx.chatConversation.create({
                data: {
                  type: 'student_instructor',
                  studentId: session.booking.studentId,
                  instructorId: instructor.id,
                  bookingId: session.bookingId,
                  isActive: true,
                  activatedAt: new Date()
                }
              });
              logger.info(`[Chat] 진행중 전환 - 채팅방 생성됨 (bookingId: ${session.bookingId})`);
            }
          } catch (chatErr) {
            logger.warn('Failed to create chat conversation:', { message: chatErr.message });
          }
        }

        // 4. 출석 횟수가 0이 되면 matched로 되돌리기
        if (session.booking.status === 'in_progress' && attendanceStatus !== 'attended') {
          // 현재 출석 횟수 확인 (방금 변경한 세션 제외)
          const attendedCount = await tx.classSession.count({
            where: {
              bookingId: session.bookingId,
              attendanceStatus: 'attended',
              id: { not: session.id }
            }
          });

          if (attendedCount === 0) {
            await tx.classBooking.update({
              where: { id: session.booking.id },
              data: {
                status: 'matched',
                startedAt: null
              }
            });
          }
        }

        // 5. 진행 상태 재계산 (출석/결석 개수 기반)
        await recalculateProgress(session.booking.id, tx);

        return updatedSession;
      });

      // 학생에게 출결 알림 발송
      try {
        logger.info('[Attendance] 출결 알림 발송 시도', {
          sessionId: session.id,
          studentUserId: session.booking.student?.userId,
          className: session.booking.class?.title,
          attendanceStatus
        });

        await scheduleNotificationService.sendAttendanceNotification(
          { ...session, ...result },
          {
            student: { userId: session.booking.student?.userId },
            class: session.booking.class
          },
          attendanceStatus
        );
      } catch (notifErr) {
        logger.error('Failed to send attendance notification:', { message: notifErr.message, stack: notifErr.stack });
      }

      // 정산 상태 체크 (1/3 기준 eligible ↔ pending 전환)
      await checkAndUpdateSettlementStatus(session.bookingId);

      return success(res, {
        id: result.id,
        attendanceStatus: result.attendanceStatus,
        status: result.status,
        note: result.instructorNote
      }, '출결이 처리되었습니다.');
    } catch (err) {
      logger.error('Update session attendance error:', { message: err.message });
      return error(res, '출결 처리 중 오류가 발생했습니다.', 500, 'UPDATE_ATTENDANCE_ERROR');
    }
  }

  /**
   * POST /api/v1/instructors/me/sessions/:sessionId/makeup
   * 보강 세션 생성 (원래 세션은 차감하지 않고 새 일정 추가)
   */
  async createMakeupSession(req, res) {
    try {
      const userId = req.user.userId;
      const { sessionId } = req.params;
      const { scheduledAt, startTime, endTime, note } = req.body;

      if (!scheduledAt) {
        return error(res, '보강 일시를 입력해주세요.', 400, 'SCHEDULED_AT_REQUIRED');
      }

      const instructor = await prisma.instructor.findUnique({
        where: { userId }
      });

      if (!instructor) {
        return error(res, '강사 프로필이 없습니다.', 404, 'INSTRUCTOR_NOT_FOUND');
      }

      // 원래 세션 조회
      const originalSession = await prisma.classSession.findFirst({
        where: {
          id: parseInt(sessionId),
          booking: {
            instructorId: instructor.id
          }
        },
        include: {
          booking: {
            include: {
              sessions: true
            }
          }
        }
      });

      if (!originalSession) {
        return error(res, '세션을 찾을 수 없거나 접근 권한이 없습니다.', 404, 'SESSION_NOT_FOUND');
      }

      const booking = originalSession.booking;

      // 트랜잭션으로 보강 처리
      const result = await prisma.$transaction(async (tx) => {
        // 1. 원래 세션의 세션 번호 저장
        const originalSessionNumber = originalSession.sessionNumber;

        // 2. 원래 세션 삭제
        await tx.classSession.delete({
          where: { id: parseInt(sessionId) }
        });

        // 3. 새 보강 세션 생성 (원래 세션 번호 유지)
        const makeupDate = new Date(scheduledAt);
        const dayNames = ['일', '월', '화', '수', '목', '금', '토'];
        const dayOfWeek = dayNames[makeupDate.getDay()];

        const makeupSession = await tx.classSession.create({
          data: {
            bookingId: originalSession.bookingId,
            sessionNumber: originalSessionNumber,
            scheduledAt: makeupDate,
            dayOfWeek,
            startTime: startTime || originalSession.startTime,
            endTime: endTime || originalSession.endTime,
            status: 'scheduled',
            discordLink: originalSession.discordLink,
            instructorNote: note || `${originalSessionNumber}회차 보강`
          }
        });

        // 4. 진행 상태 재계산 (기존 세션 삭제 반영)
        await recalculateProgress(booking.id, tx);

        return makeupSession;
      });

      // 학생에게 보강 일정 알림 발송
      try {
        const bookingWithDetails = await prisma.classBooking.findUnique({
          where: { id: originalSession.bookingId },
          include: {
            student: {
              include: { user: { select: { id: true } } }
            },
            class: { select: { title: true } }
          }
        });

        if (bookingWithDetails) {
          await scheduleNotificationService.sendMakeupScheduledNotification(
            result,
            {
              student: { userId: bookingWithDetails.student?.userId },
              class: bookingWithDetails.class
            }
          );
        }
      } catch (notifErr) {
        logger.warn('Failed to send makeup notification:', { message: notifErr.message });
      }

      // 정산 상태 체크 (1/3 기준 eligible ↔ pending 전환)
      await checkAndUpdateSettlementStatus(originalSession.bookingId);

      return success(res, {
        id: result.id,
        sessionNumber: result.sessionNumber,
        scheduledAt: result.scheduledAt,
        startTime: result.startTime,
        endTime: result.endTime,
        status: result.status
      }, '보강 세션이 생성되었습니다.');
    } catch (err) {
      logger.error('Create makeup session error:', { message: err.message });
      return error(res, '보강 세션 생성 중 오류가 발생했습니다.', 500, 'CREATE_MAKEUP_ERROR');
    }
  }

  /**
   * DELETE /api/v1/instructors/me/sessions/:sessionId
   * 세션 삭제
   */
  async deleteSession(req, res) {
    try {
      const userId = req.user.userId;
      const { sessionId } = req.params;

      const instructor = await prisma.instructor.findUnique({
        where: { userId }
      });

      if (!instructor) {
        return error(res, '강사 프로필이 없습니다.', 404, 'INSTRUCTOR_NOT_FOUND');
      }

      // 해당 세션이 이 강사의 것인지 확인
      const session = await prisma.classSession.findFirst({
        where: {
          id: parseInt(sessionId),
          booking: {
            instructorId: instructor.id
          }
        },
        include: {
          booking: true
        }
      });

      if (!session) {
        return error(res, '세션을 찾을 수 없거나 접근 권한이 없습니다.', 404, 'SESSION_NOT_FOUND');
      }

      const bookingId = session.bookingId;
      const bookingStatus = session.booking.status;

      // 삭제 전 세션 정보 저장 (알림용)
      const sessionNumber = session.sessionNumber;
      const scheduledAt = session.scheduledAt;

      // 세션 삭제
      await prisma.classSession.delete({
        where: { id: parseInt(sessionId) }
      });

      // 진행 상태 재계산
      await recalculateProgress(bookingId);

      // 학생에게 일정 취소 알림 발송
      try {
        const bookingWithStudent = await prisma.classBooking.findUnique({
          where: { id: bookingId },
          include: {
            student: { select: { userId: true } },
            class: { select: { title: true } }
          }
        });

        if (bookingWithStudent?.student?.userId) {
          const classTitle = bookingWithStudent.class?.title || '수업';
          const dateStr = new Date(scheduledAt).toLocaleDateString('ko-KR');
          await scheduleNotificationService.sendNotification({
            userId: bookingWithStudent.student.userId,
            type: 'class_notification',
            title: `${classTitle} 일정 취소`,
            content: `${sessionNumber}회차 수업(${dateStr})이 취소되었습니다.`,
            linkUrl: '/student/mypage/schedule'
          });
        }
      } catch (notifErr) {
        logger.warn('Failed to send session delete notification:', { message: notifErr.message });
      }

      // booking이 in_progress였다면 출석 횟수 확인 후 matched로 되돌리기
      if (bookingStatus === 'in_progress') {
        const remainingAttendedCount = await prisma.classSession.count({
          where: {
            bookingId: bookingId,
            attendanceStatus: 'attended'
          }
        });

        // 출석 횟수가 0이면 matched로 되돌리기
        if (remainingAttendedCount === 0) {
          await prisma.classBooking.update({
            where: { id: bookingId },
            data: {
              status: 'matched',
              startedAt: null
            }
          });
        }
      }

      // 정산 상태 체크 (1/3 기준 eligible ↔ pending 전환)
      await checkAndUpdateSettlementStatus(bookingId);

      return success(res, null, '세션이 삭제되었습니다.');
    } catch (err) {
      logger.error('Delete session error:', { message: err.message });
      return error(res, '세션 삭제 중 오류가 발생했습니다.', 500, 'DELETE_SESSION_ERROR');
    }
  }

  /**
   * DELETE /api/v1/instructors/me/bookings/:bookingId/sessions
   * 해당 예약의 모든 세션 삭제 (일정 초기화)
   */
  async deleteAllSessionsForBooking(req, res) {
    try {
      const userId = req.user.userId;
      const { bookingId } = req.params;

      const instructor = await prisma.instructor.findUnique({
        where: { userId }
      });

      if (!instructor) {
        return error(res, '강사 프로필이 없습니다.', 404, 'INSTRUCTOR_NOT_FOUND');
      }

      // 해당 booking이 이 강사의 것인지 확인 (세션 ID 목록도 함께 조회)
      const booking = await prisma.classBooking.findFirst({
        where: {
          id: parseInt(bookingId),
          instructorId: instructor.id
        },
        include: {
          sessions: { select: { id: true } }
        }
      });

      if (!booking) {
        return error(res, '예약을 찾을 수 없거나 접근 권한이 없습니다.', 404, 'BOOKING_NOT_FOUND');
      }

      const sessionIds = booking.sessions.map(s => s.id);

      // 트랜잭션으로 관련 데이터 삭제
      const result = await prisma.$transaction(async (tx) => {
        // 1. 세션 참여자(SessionParticipant) 삭제
        if (sessionIds.length > 0) {
          await tx.sessionParticipant.deleteMany({
            where: { sessionId: { in: sessionIds } }
          });

          // 2. 출결 기록(AttendanceRecord) 삭제
          await tx.attendanceRecord.deleteMany({
            where: { sessionId: { in: sessionIds } }
          });
        }

        // 3. 해당 booking의 모든 세션 삭제
        const deleteResult = await tx.classSession.deleteMany({
          where: { bookingId: parseInt(bookingId) }
        });

        // 4. 진행 상태 재계산 (세션이 모두 삭제되어 0이 됨)
        await recalculateProgress(parseInt(bookingId), tx);

        // 5. booking 상태 업데이트
        const updateData = {
          scheduleRegisteredAt: new Date()
        };
        if (booking.status === 'in_progress') {
          updateData.status = 'matched';
          updateData.startedAt = null;
        }
        // 정산 상태가 pending/eligible이면 pending으로 초기화 (confirmed/completed는 유지)
        if (['pending', 'eligible'].includes(booking.settlementStatus)) {
          updateData.settlementStatus = 'pending';
          updateData.eligibleAt = null;
        }
        await tx.classBooking.update({
          where: { id: parseInt(bookingId) },
          data: updateData
        });

        return deleteResult;
      });

      return success(res, { deletedCount: result.count }, `${result.count}개의 세션이 삭제되었습니다.`);
    } catch (err) {
      logger.error('Delete all sessions for booking error:', { message: err.message, stack: err.stack });
      return error(res, '세션 삭제 중 오류가 발생했습니다.', 500, 'DELETE_SESSIONS_ERROR');
    }
  }

  /**
   * PUT /api/v1/instructors/me/sessions/:sessionId
   * 세션 정보 수정 (일정 변경, 메모 등)
   */
  async updateSession(req, res) {
    try {
      const userId = req.user.userId;
      const { sessionId } = req.params;
      const { scheduledAt, startTime, endTime, discordLink, instructorNote } = req.body;

      const instructor = await prisma.instructor.findUnique({
        where: { userId }
      });

      if (!instructor) {
        return error(res, '강사 프로필이 없습니다.', 404, 'INSTRUCTOR_NOT_FOUND');
      }

      // 해당 세션이 이 강사의 것인지 확인
      const session = await prisma.classSession.findFirst({
        where: {
          id: parseInt(sessionId),
          booking: {
            instructorId: instructor.id
          }
        }
      });

      if (!session) {
        return error(res, '세션을 찾을 수 없거나 접근 권한이 없습니다.', 404, 'SESSION_NOT_FOUND');
      }

      // 업데이트 데이터 준비
      const updateData = {};
      if (scheduledAt !== undefined) {
        updateData.scheduledAt = new Date(scheduledAt);
        const dayNames = ['일', '월', '화', '수', '목', '금', '토'];
        updateData.dayOfWeek = dayNames[new Date(scheduledAt).getDay()];
      }
      if (startTime !== undefined) updateData.startTime = startTime;
      if (endTime !== undefined) updateData.endTime = endTime;
      if (discordLink !== undefined) updateData.discordLink = discordLink;
      if (instructorNote !== undefined) updateData.instructorNote = instructorNote;

      const updatedSession = await prisma.classSession.update({
        where: { id: parseInt(sessionId) },
        data: updateData
      });

      // 일정이 변경된 경우 학생에게 알림 발송
      if (scheduledAt !== undefined || startTime !== undefined) {
        try {
          const bookingWithStudent = await prisma.classBooking.findUnique({
            where: { id: session.bookingId },
            include: {
              student: { select: { userId: true } },
              class: { select: { title: true } }
            }
          });

          if (bookingWithStudent?.student?.userId) {
            const classTitle = bookingWithStudent.class?.title || '수업';
            const newDate = new Date(updatedSession.scheduledAt).toLocaleDateString('ko-KR');
            const newTime = updatedSession.startTime || '';
            await scheduleNotificationService.sendNotification({
              userId: bookingWithStudent.student.userId,
              type: 'class_notification',
              title: `${classTitle} 일정 변경`,
              content: `${updatedSession.sessionNumber}회차 수업 일정이 ${newDate} ${newTime}으로 변경되었습니다.`,
              linkUrl: '/student/mypage/schedule'
            });
          }
        } catch (notifErr) {
          logger.warn('Failed to send session update notification:', { message: notifErr.message });
        }
      }

      return success(res, updatedSession, '세션 정보가 수정되었습니다.');
    } catch (err) {
      logger.error('Update session error:', { message: err.message });
      return error(res, '세션 수정 중 오류가 발생했습니다.', 500, 'UPDATE_SESSION_ERROR');
    }
  }

  /**
   * GET /api/v1/instructors/me/schedule/students
   * 스케줄 관리용 강의별 학생 목록 조회
   */
  async getScheduleStudents(req, res) {
    try {
      const userId = req.user.userId;

      const instructor = await prisma.instructor.findUnique({
        where: { userId }
      });

      if (!instructor) {
        return error(res, '강사 프로필이 없습니다.', 404, 'INSTRUCTOR_NOT_FOUND');
      }

      // 강사의 모든 활성 강의와 해당 강의의 학생들 조회
      const classes = await prisma.class.findMany({
        where: {
          instructors: {
            some: { id: instructor.id }
          },
          isActive: true
        },
        include: {
          bookings: {
            where: {
              instructorId: instructor.id,
              status: { in: ['matched', 'in_progress'] }
            },
            include: {
              student: {
                include: {
                  user: {
                    select: { name: true, nickname: true, profileImageUrl: true }
                  }
                }
              },
              sessions: {
                orderBy: { sessionNumber: 'desc' }
              }
            },
            orderBy: { matchedAt: 'desc' }
          }
        },
        orderBy: { createdAt: 'desc' }
      });

      // 프론트엔드 형식에 맞게 변환
      const formattedClasses = classes
        .filter(cls => cls.bookings.length > 0) // 학생이 있는 강의만
        .map(cls => ({
          id: cls.id,
          title: cls.title,
          thumbnail: cls.thumbnailUrl,
          students: cls.bookings.map(booking => ({
            bookingId: booking.id,
            studentId: booking.student?.id,
            name: booking.student?.user?.name || booking.student?.user?.nickname || '학생',
            profileImage: booking.student?.user?.profileImageUrl,
            status: booking.status,
            totalSessions: booking.totalSessions,
            completedSessions: booking.progressCount || 0,
            scheduledSessions: booking.sessions?.filter(s => s.status === 'scheduled' && !s.attendanceStatus).length || 0,
            lastSessionNumber: booking.sessions?.[0]?.sessionNumber || 0,
            scheduleRegisteredAt: booking.scheduleRegisteredAt
          }))
        }));

      return success(res, formattedClasses, '스케줄 학생 목록 조회 성공');
    } catch (err) {
      logger.error('Get schedule students error:', { message: err.message });
      return error(res, '학생 목록 조회 중 오류가 발생했습니다.', 500, 'GET_SCHEDULE_STUDENTS_ERROR');
    }
  }

  /**
   * GET /api/v1/instructors/me/schedule/sessions
   * 특정 booking의 세션 목록 조회 (스케줄 관리용)
   */
  async getScheduleSessions(req, res) {
    try {
      const userId = req.user.userId;
      const { bookingId, bookingIds, classId } = req.query;

      const instructor = await prisma.instructor.findUnique({
        where: { userId }
      });

      if (!instructor) {
        return error(res, '강사 프로필이 없습니다.', 404, 'INSTRUCTOR_NOT_FOUND');
      }

      // 기본 where 조건: 이 강사의 활성 booking 세션
      const where = {
        booking: {
          instructorId: instructor.id,
          status: { in: ['matched', 'in_progress'] }
        }
      };

      // 1. bookingIds가 있으면 여러 학생의 세션 (다중 선택)
      if (bookingIds) {
        const ids = bookingIds.split(',').map(id => parseInt(id.trim())).filter(id => !isNaN(id));
        if (ids.length > 0) {
          where.bookingId = { in: ids };
        }
      }
      // 2. bookingId가 있으면 해당 booking의 세션만
      else if (bookingId) {
        const booking = await prisma.classBooking.findFirst({
          where: {
            id: parseInt(bookingId),
            instructorId: instructor.id
          }
        });

        if (!booking) {
          return error(res, '예약을 찾을 수 없거나 접근 권한이 없습니다.', 404, 'BOOKING_NOT_FOUND');
        }

        where.bookingId = parseInt(bookingId);
      }
      // 3. classId가 있으면 해당 클래스의 모든 학생 세션
      else if (classId) {
        where.booking.classId = parseInt(classId);
      }
      // 4. 둘 다 없으면 전체 세션 (기본 where 그대로 사용)

      const sessions = await prisma.classSession.findMany({
        where,
        include: {
          booking: {
            include: {
              student: {
                include: {
                  user: { select: { name: true, nickname: true } }
                }
              },
              class: { select: { id: true, title: true } }
            }
          }
        },
        orderBy: { scheduledAt: 'asc' }
      });

      const formattedSessions = sessions.map(session => ({
        id: session.id,
        bookingId: session.bookingId,
        sessionNumber: session.sessionNumber,
        scheduledAt: session.scheduledAt,
        dayOfWeek: session.dayOfWeek,
        startTime: session.startTime,
        endTime: session.endTime,
        status: session.status,
        attendanceStatus: session.attendanceStatus,
        studentName: session.booking.student?.user?.name || session.booking.student?.user?.nickname,
        classTitle: session.booking.class?.title,
        classId: session.booking.class?.id,
        isGroupSession: session.isGroupSession || false
      }));

      return success(res, formattedSessions, '세션 목록 조회 성공');
    } catch (err) {
      logger.error('Get schedule sessions error:', { message: err.message });
      return error(res, '세션 목록 조회 중 오류가 발생했습니다.', 500, 'GET_SCHEDULE_SESSIONS_ERROR');
    }
  }

  /**
   * POST /api/v1/instructors/me/bookings/:bookingId/sessions
   * 새 세션 추가 (booking에 세션이 없거나 추가 세션 필요 시)
   */
  async createSession(req, res) {
    try {
      const userId = req.user.userId;
      const { bookingId } = req.params;
      const { scheduledAt, startTime, endTime, discordLink, note, isGroupSession } = req.body;

      if (!scheduledAt) {
        return error(res, '수업 일시를 입력해주세요.', 400, 'SCHEDULED_AT_REQUIRED');
      }

      const instructor = await prisma.instructor.findUnique({
        where: { userId }
      });

      if (!instructor) {
        return error(res, '강사 프로필이 없습니다.', 404, 'INSTRUCTOR_NOT_FOUND');
      }

      // 해당 booking이 이 강사의 것인지 확인
      const booking = await prisma.classBooking.findFirst({
        where: {
          id: parseInt(bookingId),
          instructorId: instructor.id
        },
        include: {
          sessions: true
        }
      });

      if (!booking) {
        return error(res, '예약을 찾을 수 없거나 접근 권한이 없습니다.', 404, 'BOOKING_NOT_FOUND');
      }

      // 출석 + 예정 세션 수 검증 (결석 제외)
      const attendedCount = booking.sessions.filter(s => s.attendanceStatus === 'attended').length;
      const scheduledCount = booking.sessions.filter(s => s.status === 'scheduled' && !s.attendanceStatus).length;
      const currentCount = attendedCount + scheduledCount;
      const afterAddCount = currentCount + 1;

      if (booking.totalSessions && afterAddCount > booking.totalSessions) {
        return error(res, `수업 횟수를 초과합니다. (추가 시: ${afterAddCount}/${booking.totalSessions}회)`, 400, 'SESSION_LIMIT_EXCEEDED');
      }

      // 새 세션 생성
      const lastSessionNumber = booking.sessions.length > 0
        ? Math.max(...booking.sessions.map(s => s.sessionNumber))
        : 0;
      const sessionDate = new Date(scheduledAt);
      const dayNames = ['일', '월', '화', '수', '목', '금', '토'];
      const dayOfWeek = dayNames[sessionDate.getDay()];

      const newSession = await prisma.classSession.create({
        data: {
          bookingId: parseInt(bookingId),
          sessionNumber: lastSessionNumber + 1,
          scheduledAt: sessionDate,
          dayOfWeek,
          startTime: startTime || null,
          endTime: endTime || null,
          status: 'scheduled',
          discordLink: discordLink || booking.discordLink || '',
          instructorNote: note || null,
          isGroupSession: isGroupSession || false
        }
      });

      // 학생에게 새 일정 알림 발송
      try {
        const bookingWithStudent = await prisma.classBooking.findUnique({
          where: { id: parseInt(bookingId) },
          include: {
            student: { select: { userId: true } },
            class: { select: { title: true } }
          }
        });

        if (bookingWithStudent?.student?.userId) {
          const classTitle = bookingWithStudent.class?.title || '수업';
          const dateStr = sessionDate.toLocaleDateString('ko-KR');
          const timeStr = startTime || '';
          await scheduleNotificationService.sendNotification({
            userId: bookingWithStudent.student.userId,
            type: 'class_notification',
            title: `${classTitle} 새 일정 등록`,
            content: `${newSession.sessionNumber}회차 수업이 ${dateStr} ${timeStr}에 예정되었습니다.`,
            linkUrl: '/student/mypage/schedule'
          });
        }
      } catch (notifErr) {
        logger.warn('Failed to send session create notification:', { message: notifErr.message });
      }

      return success(res, {
        id: newSession.id,
        sessionNumber: newSession.sessionNumber,
        scheduledAt: newSession.scheduledAt,
        dayOfWeek: newSession.dayOfWeek,
        startTime: newSession.startTime,
        endTime: newSession.endTime,
        status: newSession.status,
        isGroupSession: newSession.isGroupSession
      }, '세션이 생성되었습니다.');
    } catch (err) {
      logger.error('Create session error:', { message: err.message });
      return error(res, '세션 생성 중 오류가 발생했습니다.', 500, 'CREATE_SESSION_ERROR');
    }
  }

  // ==================== 그룹 수업 기능 ====================

  /**
   * POST /api/v1/instructors/me/sessions/:sessionId/participants
   * 그룹 세션에 참여자 추가
   */
  async addSessionParticipant(req, res) {
    try {
      const userId = req.user.userId;
      const { sessionId } = req.params;
      const { bookingIds } = req.body; // 배열로 받음

      if (!bookingIds || !Array.isArray(bookingIds) || bookingIds.length === 0) {
        return error(res, '참여자를 선택해주세요.', 400, 'BOOKING_IDS_REQUIRED');
      }

      const instructor = await prisma.instructor.findUnique({
        where: { userId }
      });

      if (!instructor) {
        return error(res, '강사 프로필이 없습니다.', 404, 'INSTRUCTOR_NOT_FOUND');
      }

      // 세션 조회 및 권한 확인
      const session = await prisma.classSession.findFirst({
        where: {
          id: parseInt(sessionId),
          booking: {
            instructorId: instructor.id
          }
        },
        include: {
          participants: true
        }
      });

      if (!session) {
        return error(res, '세션을 찾을 수 없거나 접근 권한이 없습니다.', 404, 'SESSION_NOT_FOUND');
      }

      // 추가할 booking들이 모두 이 강사의 것인지 확인
      const bookings = await prisma.classBooking.findMany({
        where: {
          id: { in: bookingIds.map(id => parseInt(id)) },
          instructorId: instructor.id,
          status: { in: ['matched', 'in_progress'] }
        },
        include: {
          student: {
            include: {
              user: { select: { name: true, nickname: true } }
            }
          },
          sessions: true
        }
      });

      if (bookings.length !== bookingIds.length) {
        return error(res, '일부 학생을 찾을 수 없거나 접근 권한이 없습니다.', 400, 'INVALID_BOOKINGS');
      }

      // 각 참여자의 세션 제한 검증
      for (const booking of bookings) {
        const attendedCount = booking.sessions.filter(s => s.attendanceStatus === 'attended').length;
        const scheduledCount = booking.sessions.filter(s => s.status === 'scheduled' && !s.attendanceStatus).length;
        // 그룹 세션 참여도 카운트에 포함
        const participantCount = await prisma.sessionParticipant.count({
          where: {
            bookingId: booking.id,
            session: { status: 'scheduled' }
          }
        });
        const afterAddCount = attendedCount + scheduledCount + participantCount + 1;

        if (booking.totalSessions && afterAddCount > booking.totalSessions) {
          const studentName = booking.student?.user?.name || booking.student?.user?.nickname || '학생';
          return error(res, `${studentName}의 수업 횟수를 초과합니다. (${afterAddCount}/${booking.totalSessions}회)`, 400, 'SESSION_LIMIT_EXCEEDED');
        }
      }

      // 이미 참여 중인 학생 제외
      const existingParticipantIds = session.participants.map(p => p.bookingId);
      const newBookingIds = bookingIds.filter(id => !existingParticipantIds.includes(parseInt(id)));

      if (newBookingIds.length === 0) {
        return error(res, '이미 모든 학생이 참여 중입니다.', 400, 'ALREADY_PARTICIPATING');
      }

      // 참여자 추가
      const participants = await prisma.$transaction(async (tx) => {
        // 세션을 그룹 세션으로 표시
        await tx.classSession.update({
          where: { id: parseInt(sessionId) },
          data: { isGroupSession: true }
        });

        // 참여자 생성
        const created = await Promise.all(
          newBookingIds.map(bookingId =>
            tx.sessionParticipant.create({
              data: {
                sessionId: parseInt(sessionId),
                bookingId: parseInt(bookingId)
              },
              include: {
                booking: {
                  include: {
                    student: {
                      include: {
                        user: { select: { name: true, nickname: true } }
                      }
                    }
                  }
                }
              }
            })
          )
        );

        return created;
      });

      return success(res, {
        sessionId: parseInt(sessionId),
        participants: participants.map(p => ({
          id: p.id,
          bookingId: p.bookingId,
          studentName: p.booking.student?.user?.name || p.booking.student?.user?.nickname
        }))
      }, `${participants.length}명의 참여자가 추가되었습니다.`);
    } catch (err) {
      logger.error('Add session participant error:', { message: err.message });
      return error(res, '참여자 추가 중 오류가 발생했습니다.', 500, 'ADD_PARTICIPANT_ERROR');
    }
  }

  /**
   * DELETE /api/v1/instructors/me/sessions/:sessionId/participants/:bookingId
   * 그룹 세션에서 참여자 제거
   */
  async removeSessionParticipant(req, res) {
    try {
      const userId = req.user.userId;
      const { sessionId, bookingId } = req.params;

      const instructor = await prisma.instructor.findUnique({
        where: { userId }
      });

      if (!instructor) {
        return error(res, '강사 프로필이 없습니다.', 404, 'INSTRUCTOR_NOT_FOUND');
      }

      // 세션 조회 및 권한 확인
      const session = await prisma.classSession.findFirst({
        where: {
          id: parseInt(sessionId),
          booking: {
            instructorId: instructor.id
          }
        },
        include: {
          participants: true
        }
      });

      if (!session) {
        return error(res, '세션을 찾을 수 없거나 접근 권한이 없습니다.', 404, 'SESSION_NOT_FOUND');
      }

      // 참여자 찾기
      const participant = session.participants.find(p => p.bookingId === parseInt(bookingId));
      if (!participant) {
        return error(res, '해당 참여자를 찾을 수 없습니다.', 404, 'PARTICIPANT_NOT_FOUND');
      }

      // 이미 출석 처리된 경우 제거 불가
      if (participant.attendanceStatus) {
        return error(res, '이미 출결 처리된 참여자는 제거할 수 없습니다.', 400, 'CANNOT_REMOVE_ATTENDED');
      }

      await prisma.$transaction(async (tx) => {
        // 참여자 삭제
        await tx.sessionParticipant.delete({
          where: { id: participant.id }
        });

        // 참여자가 없으면 그룹 세션 해제
        const remainingCount = session.participants.length - 1;
        if (remainingCount === 0) {
          await tx.classSession.update({
            where: { id: parseInt(sessionId) },
            data: { isGroupSession: false }
          });
        }
      });

      return success(res, null, '참여자가 제거되었습니다.');
    } catch (err) {
      logger.error('Remove session participant error:', { message: err.message });
      return error(res, '참여자 제거 중 오류가 발생했습니다.', 500, 'REMOVE_PARTICIPANT_ERROR');
    }
  }

  /**
   * PUT /api/v1/instructors/me/sessions/:sessionId/participants/:bookingId/attendance
   * 그룹 세션 참여자 개별 출결 처리
   */
  async updateParticipantAttendance(req, res) {
    try {
      const userId = req.user.userId;
      const { sessionId, bookingId } = req.params;
      const { attendanceStatus, note } = req.body;

      const validStatuses = ['attended', 'absent', 'late', 'excused'];
      if (!validStatuses.includes(attendanceStatus)) {
        return error(res, '유효하지 않은 출결 상태입니다.', 400, 'INVALID_ATTENDANCE_STATUS');
      }

      const instructor = await prisma.instructor.findUnique({
        where: { userId }
      });

      if (!instructor) {
        return error(res, '강사 프로필이 없습니다.', 404, 'INSTRUCTOR_NOT_FOUND');
      }

      // 세션 조회
      const session = await prisma.classSession.findFirst({
        where: {
          id: parseInt(sessionId),
          booking: {
            instructorId: instructor.id
          }
        },
        include: {
          participants: {
            include: {
              booking: {
                include: {
                  sessions: true,
                  student: true
                }
              }
            }
          }
        }
      });

      if (!session) {
        return error(res, '세션을 찾을 수 없거나 접근 권한이 없습니다.', 404, 'SESSION_NOT_FOUND');
      }

      // 참여자 찾기
      const participant = session.participants.find(p => p.bookingId === parseInt(bookingId));
      if (!participant) {
        return error(res, '해당 참여자를 찾을 수 없습니다.', 404, 'PARTICIPANT_NOT_FOUND');
      }

      // 출석 처리 시 세션 제한 검증
      if (attendanceStatus === 'attended' && participant.attendanceStatus !== 'attended') {
        const booking = participant.booking;
        const currentAttendedCount = booking.sessions.filter(s => s.attendanceStatus === 'attended').length;
        // 다른 그룹 세션에서 출석한 것도 포함
        const groupAttendedCount = await prisma.sessionParticipant.count({
          where: {
            bookingId: booking.id,
            attendanceStatus: 'attended'
          }
        });
        const afterAttendedCount = currentAttendedCount + groupAttendedCount + 1;

        if (booking.totalSessions && afterAttendedCount > booking.totalSessions) {
          return error(res, `수업 횟수를 초과합니다. (출석 처리 시: ${afterAttendedCount}/${booking.totalSessions}회)`, 400, 'SESSION_LIMIT_EXCEEDED');
        }
      }

      // 출결 처리
      const updated = await prisma.sessionParticipant.update({
        where: { id: participant.id },
        data: {
          attendanceStatus,
          note: note || participant.note
        }
      });

      return success(res, {
        id: updated.id,
        bookingId: updated.bookingId,
        attendanceStatus: updated.attendanceStatus
      }, '출결이 처리되었습니다.');
    } catch (err) {
      logger.error('Update participant attendance error:', { message: err.message });
      return error(res, '출결 처리 중 오류가 발생했습니다.', 500, 'UPDATE_PARTICIPANT_ATTENDANCE_ERROR');
    }
  }

  /**
   * GET /api/v1/instructors/me/sessions/:sessionId/participants
   * 그룹 세션 참여자 목록 조회
   */
  async getSessionParticipants(req, res) {
    try {
      const userId = req.user.userId;
      const { sessionId } = req.params;

      const instructor = await prisma.instructor.findUnique({
        where: { userId }
      });

      if (!instructor) {
        return error(res, '강사 프로필이 없습니다.', 404, 'INSTRUCTOR_NOT_FOUND');
      }

      const session = await prisma.classSession.findFirst({
        where: {
          id: parseInt(sessionId),
          booking: {
            instructorId: instructor.id
          }
        },
        include: {
          booking: {
            include: {
              student: {
                include: {
                  user: { select: { name: true, nickname: true, profileImageUrl: true } }
                }
              }
            }
          },
          participants: {
            include: {
              booking: {
                include: {
                  student: {
                    include: {
                      user: { select: { name: true, nickname: true, profileImageUrl: true } }
                    }
                  }
                }
              }
            }
          }
        }
      });

      if (!session) {
        return error(res, '세션을 찾을 수 없거나 접근 권한이 없습니다.', 404, 'SESSION_NOT_FOUND');
      }

      // 원래 세션 소유자 + 추가 참여자 합치기
      const allParticipants = [
        {
          bookingId: session.bookingId,
          studentId: session.booking.student?.id,
          name: session.booking.student?.user?.name || session.booking.student?.user?.nickname,
          profileImage: session.booking.student?.user?.profileImageUrl,
          attendanceStatus: session.attendanceStatus,
          isOwner: true
        },
        ...session.participants.map(p => ({
          bookingId: p.bookingId,
          studentId: p.booking.student?.id,
          name: p.booking.student?.user?.name || p.booking.student?.user?.nickname,
          profileImage: p.booking.student?.user?.profileImageUrl,
          attendanceStatus: p.attendanceStatus,
          isOwner: false
        }))
      ];

      return success(res, {
        sessionId: session.id,
        isGroupSession: session.isGroupSession,
        participants: allParticipants
      }, '참여자 목록 조회 성공');
    } catch (err) {
      logger.error('Get session participants error:', { message: err.message });
      return error(res, '참여자 목록 조회 중 오류가 발생했습니다.', 500, 'GET_PARTICIPANTS_ERROR');
    }
  }

  // ==================== 관리자 기능 ====================

  /**
   * GET /api/v1/admin/instructors
   * 관리자용 강사 전체 목록
   */
  async getAdminInstructors(req, res) {
    try {
      const { page = 1, limit = 20, search, isVerified, displayOnMain } = req.query;

      const where = {};
      if (search) {
        where.OR = [
          { displayName: { contains: search, mode: 'insensitive' } },
          { bio: { contains: search, mode: 'insensitive' } },
          { user: { name: { contains: search, mode: 'insensitive' } } }
        ];
      }
      if (isVerified !== undefined) where.isVerified = isVerified === 'true';
      if (displayOnMain !== undefined) where.displayOnMain = displayOnMain === 'true';

      const [instructors, total] = await Promise.all([
        prisma.instructor.findMany({
          where,
          include: {
            user: {
              select: { id: true, name: true, email: true, profileImageUrl: true }
            },
            _count: { select: { classes: true } },
            // 이 강사에게 직접 배정된 예약의 고유 학생 수 (환불 제외)
            classBookings: {
              where: {
                status: { in: ['matched', 'in_progress', 'completed'] },
                NOT: { status: 'refunded' }
              },
              select: { studentId: true }
            }
          },
          orderBy: [
            { displayOnMain: 'desc' },
            { mainDisplayOrder: 'asc' },
            { createdAt: 'desc' }
          ],
          skip: (parseInt(page) - 1) * parseInt(limit),
          take: parseInt(limit)
        }),
        prisma.instructor.count({ where })
      ]);

      // displayName을 user.name으로 대체하고 예약 수 계산
      const formattedInstructors = instructors.map(inst => {
        const { classBookings, ...rest } = inst;
        return {
          ...rest,
          displayName: inst.user?.name || inst.displayName,
          studentCount: classBookings?.length || 0
        };
      });

      return success(res, {
        instructors: formattedInstructors,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          totalPages: Math.ceil(total / parseInt(limit))
        }
      }, '관리자 강사 목록 조회 성공');
    } catch (err) {
      logger.error('Get admin instructors error:', { message: err.message });
      return error(res, '강사 목록 조회 중 오류가 발생했습니다.', 500, 'GET_ADMIN_INSTRUCTORS_ERROR');
    }
  }

  /**
   * PUT /api/v1/admin/instructors/:id
   * 관리자용 강사 정보 수정
   */
  async adminUpdateInstructor(req, res) {
    try {
      const { id } = req.params;
      const {
        displayName, bio, expertise, careerSummary, educationBackground,
        teachingStyles, isVerified, isMatchable,
        displayOnMain, mainDisplayOrder, displayStudentCount,
        introduction, careerHighlights
      } = req.body;

      const instructor = await prisma.instructor.findUnique({
        where: { id: parseInt(id) }
      });

      if (!instructor) {
        return error(res, '강사를 찾을 수 없습니다.', 404, 'INSTRUCTOR_NOT_FOUND');
      }

      const updateData = {};
      if (displayName !== undefined) updateData.displayName = displayName;
      if (bio !== undefined) updateData.bio = bio;
      if (expertise !== undefined) updateData.expertise = expertise;
      if (careerSummary !== undefined) updateData.careerSummary = careerSummary;
      if (educationBackground !== undefined) updateData.educationBackground = educationBackground;
      if (teachingStyles !== undefined) updateData.teachingStyles = teachingStyles;
      if (isVerified !== undefined) updateData.isVerified = isVerified;
      if (isMatchable !== undefined) updateData.isMatchable = isMatchable;
      if (displayOnMain !== undefined) updateData.displayOnMain = displayOnMain;
      if (mainDisplayOrder !== undefined) updateData.mainDisplayOrder = parseInt(mainDisplayOrder);
      if (displayStudentCount !== undefined) updateData.displayStudentCount = parseInt(displayStudentCount);
      if (introduction !== undefined) updateData.introduction = introduction;
      if (careerHighlights !== undefined) updateData.careerHighlights = careerHighlights;

      const updated = await prisma.instructor.update({
        where: { id: parseInt(id) },
        data: updateData,
        include: {
          user: { select: { id: true, name: true, email: true, profileImageUrl: true } }
        }
      });

      return success(res, updated, '강사 정보가 수정되었습니다.');
    } catch (err) {
      logger.error('Admin update instructor error:', { message: err.message });
      return error(res, '강사 수정 중 오류가 발생했습니다.', 500, 'ADMIN_UPDATE_INSTRUCTOR_ERROR');
    }
  }

  /**
   * PUT /api/v1/admin/instructors/main-display
   * 메인 페이지 노출 강사 일괄 설정
   */
  async updateMainDisplayInstructors(req, res) {
    try {
      const { instructorIds } = req.body; // [{ id: 1, order: 0 }, { id: 2, order: 1 }, ...]

      if (!Array.isArray(instructorIds)) {
        return error(res, 'instructorIds 배열이 필요합니다.', 400, 'INVALID_INPUT');
      }

      // 기존 메인 노출 모두 해제
      await prisma.instructor.updateMany({
        where: { displayOnMain: true },
        data: { displayOnMain: false, mainDisplayOrder: 0 }
      });

      // 새로운 메인 노출 설정
      for (const item of instructorIds) {
        await prisma.instructor.update({
          where: { id: item.id },
          data: {
            displayOnMain: true,
            mainDisplayOrder: item.order || 0
          }
        });
      }

      return success(res, null, '메인 페이지 노출 강사가 설정되었습니다.');
    } catch (err) {
      logger.error('Update main display instructors error:', { message: err.message });
      return error(res, '설정 중 오류가 발생했습니다.', 500, 'UPDATE_MAIN_DISPLAY_ERROR');
    }
  }
}

module.exports = new InstructorController();
