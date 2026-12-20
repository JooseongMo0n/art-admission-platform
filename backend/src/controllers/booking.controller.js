/**
 * 예약 컨트롤러
 * 클래스 예약, 매칭, 상담 신청
 */
const { success, error } = require('../utils/response');
const logger = require('../utils/logger');
const prisma = require('../utils/prisma');
const scheduleNotificationService = require('../services/schedule-notification.service');

class BookingController {
  /**
   * POST /api/v1/bookings
   * 클래스 예약 생성 (결제 완료 후)
   */
  async createBooking(req, res) {
    try {
      const userId = req.user.userId;
      const { classId, orderId, consultingInfo } = req.body;

      if (!classId || !orderId) {
        return error(res, '클래스 ID와 주문 ID가 필요합니다.', 400, 'MISSING_REQUIRED_FIELDS');
      }

      // 학생 프로필 조회
      const student = await prisma.student.findUnique({
        where: { userId }
      });

      if (!student) {
        return error(res, '학생 프로필이 없습니다.', 404, 'STUDENT_NOT_FOUND');
      }

      // 클래스 조회
      const cls = await prisma.class.findUnique({
        where: { id: parseInt(classId) }
      });

      if (!cls) {
        return error(res, '클래스를 찾을 수 없습니다.', 404, 'CLASS_NOT_FOUND');
      }

      // 주문 확인
      const order = await prisma.order.findFirst({
        where: {
          id: orderId,
          userId,
          status: 'paid'
        }
      });

      if (!order) {
        return error(res, '결제 완료된 주문을 찾을 수 없습니다.', 404, 'ORDER_NOT_FOUND');
      }

      // 예약 생성
      const booking = await prisma.classBooking.create({
        data: {
          classId: parseInt(classId),
          studentId: student.id,
          instructorId: cls.instructorId,
          orderId,
          status: 'pending'
        }
      });

      // 컨설팅 정보 저장
      if (consultingInfo) {
        await prisma.consultingInfo.create({
          data: {
            orderId,
            studentName: consultingInfo.name,
            studentPhone: consultingInfo.phone,
            infoField1: consultingInfo.info1,
            infoField2: consultingInfo.info2,
            infoField3: consultingInfo.info3,
            infoField4: consultingInfo.info4,
            infoField5: consultingInfo.info5,
            infoField6: consultingInfo.info6,
            infoField7: consultingInfo.info7,
            infoField8: consultingInfo.info8
          }
        });
      }

      return success(res, booking, '예약이 생성되었습니다.', 201);
    } catch (err) {
      logger.error('Create booking error:', { message: err.message });
      return error(res, '예약 생성 중 오류가 발생했습니다.', 500, 'CREATE_BOOKING_ERROR');
    }
  }

  /**
   * GET /api/v1/bookings/my
   * 내 예약 목록 조회 (학생)
   */
  async getMyBookings(req, res) {
    try {
      const userId = req.user.userId;
      const { status, page = 1, limit = 10 } = req.query;

      const student = await prisma.student.findUnique({
        where: { userId }
      });

      if (!student) {
        return error(res, '학생 프로필이 없습니다.', 404, 'STUDENT_NOT_FOUND');
      }

      // 환불된 수업은 항상 제외
      const where = {
        studentId: student.id,
        AND: [
          { status: { not: 'refunded' } },
          ...(status ? [{ status }] : [])
        ]
      };

      const [bookings, total] = await Promise.all([
        prisma.classBooking.findMany({
          where,
          include: {
            class: true,
            instructor: {
              include: {
                user: {
                  select: { name: true, nickname: true, profileImageUrl: true }
                }
              }
            },
            order: {
              select: { finalAmount: true }
            },
            sessions: {
              orderBy: { sessionNumber: 'asc' }
            }
          },
          orderBy: { createdAt: 'desc' },
          skip: (parseInt(page) - 1) * parseInt(limit),
          take: parseInt(limit)
        }),
        prisma.classBooking.count({ where })
      ]);

      // 프론트엔드 MyPageCourses 형식에 맞게 변환
      const now = new Date();
      const formattedBookings = bookings.map(booking => {
        const completedSessions = booking.sessions.filter(s => s.attendanceStatus === 'attended').length;
        const totalSessions = booking.totalSessions || booking.class?.totalSessions || 0;

        // 다음 예정된 세션 찾기 (아직 완료되지 않은 가장 빠른 세션)
        const scheduledSessions = booking.sessions
          .filter(s => s.status === 'scheduled' && s.scheduledAt)
          .sort((a, b) => new Date(a.scheduledAt) - new Date(b.scheduledAt));
        const nextSession = scheduledSessions[0] || null;

        // 첫 번째 세션에서 스케줄 정보 추출
        const firstSession = booking.sessions[0];
        const schedule = firstSession
          ? `${firstSession.dayOfWeek || ''} ${firstSession.startTime || ''}-${firstSession.endTime || ''}`.trim()
          : '';

        // 컨설팅 기간 계산 (첫 세션 ~ 마지막 세션)
        const sessionsWithDate = booking.sessions.filter(s => s.scheduledAt);
        let period = '';
        if (sessionsWithDate.length > 0) {
          const sortedByDate = [...sessionsWithDate].sort((a, b) => new Date(a.scheduledAt) - new Date(b.scheduledAt));
          const firstDate = new Date(sortedByDate[0].scheduledAt);
          const lastDate = new Date(sortedByDate[sortedByDate.length - 1].scheduledAt);
          period = `${firstDate.getMonth() + 1}/${firstDate.getDate()} ~ ${lastDate.getMonth() + 1}/${lastDate.getDate()}`;
        }

        // 수강 가능 상태 계산 (수업 시작 10분 전부터 활성화)
        let canTakeCourse = false;
        let minutesUntilActive = null;
        if (nextSession && nextSession.scheduledAt) {
          const sessionTime = new Date(nextSession.scheduledAt);
          const activeFromTime = new Date(sessionTime.getTime() - 10 * 60 * 1000); // 10분 전
          canTakeCourse = now >= activeFromTime;
          if (!canTakeCourse) {
            minutesUntilActive = Math.ceil((activeFromTime - now) / (60 * 1000));
          }
        }

        return {
          id: booking.id,
          status: booking.status,
          thumbnail: booking.class?.thumbnailUrl,
          orderDate: booking.createdAt,
          title: booking.class?.title,
          category: booking.class?.category,
          paidAmount: booking.order?.finalAmount || 0,
          instructor: booking.instructor ? {
            name: booking.instructor.displayName || booking.instructor.user?.name,
            profileImage: booking.instructor.user?.profileImageUrl
          } : null,
          progress: {
            current: completedSessions,
            total: totalSessions,
            percentage: totalSessions > 0 ? Math.round((completedSessions / totalSessions) * 100) : 0
          },
          sessions: {
            completed: completedSessions,
            remaining: totalSessions - completedSessions,
            total: totalSessions
          },
          // 다음 수업 세션 정보
          nextSession: nextSession ? {
            id: nextSession.id,
            scheduledAt: nextSession.scheduledAt,
            sessionNumber: nextSession.sessionNumber,
            dayOfWeek: nextSession.dayOfWeek,
            startTime: nextSession.startTime,
            endTime: nextSession.endTime
          } : null,
          // 디스코드 링크 (booking 또는 session에서)
          discordLink: booking.discordLink || nextSession?.discordLink || '',
          // 수강 가능 여부 (10분 전부터)
          canTakeCourse,
          minutesUntilActive,
          // 스케줄 및 기간
          schedule: schedule || '협의',
          period: period || '협의',
          matchedAt: booking.matchedAt,
          startedAt: booking.startedAt,
          completedAt: booking.completedAt
        };
      });

      // 상태별 통계 (환불된 수업 제외)
      const allBookings = await prisma.classBooking.findMany({
        where: {
          studentId: student.id,
          status: { not: 'refunded' }
        },
        select: { status: true }
      });

      const stats = {
        waiting: allBookings.filter(b => b.status === 'pending').length,
        matched: allBookings.filter(b => b.status === 'matched').length,
        inProgress: allBookings.filter(b => b.status === 'in_progress' || b.status === 'matched').length,
        completed: allBookings.filter(b => b.status === 'completed').length,
        cancelled: allBookings.filter(b => b.status === 'cancelled').length
      };

      return success(res, {
        bookings: formattedBookings,
        stats,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          totalPages: Math.ceil(total / parseInt(limit))
        }
      }, '예약 목록 조회 성공');
    } catch (err) {
      logger.error('Get my bookings error:', { message: err.message });
      return error(res, '예약 목록 조회 중 오류가 발생했습니다.', 500, 'GET_BOOKINGS_ERROR');
    }
  }

  /**
   * GET /api/v1/bookings/:id
   * 예약 상세 조회
   */
  async getBookingById(req, res) {
    try {
      const userId = req.user.userId;
      const { id } = req.params;

      const student = await prisma.student.findUnique({
        where: { userId }
      });

      const booking = await prisma.classBooking.findFirst({
        where: {
          id: parseInt(id),
          studentId: student?.id
        },
        include: {
          class: true,
          instructor: {
            include: {
              user: { select: { name: true, nickname: true, profileImageUrl: true } }
            }
          },
          sessions: {
            orderBy: { sessionNumber: 'asc' },
            include: {
              attendanceRecords: true
            }
          },
          conversations: true
        }
      });

      if (!booking) {
        return error(res, '예약을 찾을 수 없습니다.', 404, 'BOOKING_NOT_FOUND');
      }

      return success(res, booking, '예약 상세 조회 성공');
    } catch (err) {
      logger.error('Get booking by id error:', { message: err.message });
      return error(res, '예약 조회 중 오류가 발생했습니다.', 500, 'GET_BOOKING_ERROR');
    }
  }

  /**
   * PUT /api/v1/bookings/:id/status
   * 예약 상태 변경 (관리자/강사)
   */
  async updateBookingStatus(req, res) {
    try {
      const { id } = req.params;
      const { status } = req.body;

      const validStatuses = ['pending', 'matched', 'in_progress', 'completed', 'cancelled'];
      if (!validStatuses.includes(status)) {
        return error(res, '유효하지 않은 상태입니다.', 400, 'INVALID_STATUS');
      }

      const booking = await prisma.classBooking.findUnique({
        where: { id: parseInt(id) },
        include: {
          student: { include: { user: { select: { id: true } } } },
          instructor: { include: { user: { select: { id: true } } } }
        }
      });

      if (!booking) {
        return error(res, '예약을 찾을 수 없습니다.', 404, 'BOOKING_NOT_FOUND');
      }

      const updateData = { status };

      // 상태별 타임스탬프 업데이트
      if (status === 'matched') {
        updateData.matchedAt = new Date();
      } else if (status === 'in_progress') {
        updateData.startedAt = new Date();
      } else if (status === 'completed') {
        updateData.completedAt = new Date();
      }

      const updated = await prisma.classBooking.update({
        where: { id: parseInt(id) },
        data: updateData,
        include: {
          instructor: { select: { displayName: true } }
        }
      });

      // 매칭 시 세션 자동 생성 및 알림 발송
      if (status === 'matched') {
        const cls = await prisma.class.findUnique({
          where: { id: booking.classId }
        });

        if (cls?.totalSessions) {
          const sessions = [];
          for (let i = 1; i <= cls.totalSessions; i++) {
            sessions.push({
              bookingId: booking.id,
              sessionNumber: i,
              status: 'scheduled'
            });
          }

          await prisma.classSession.createMany({
            data: sessions
          });
        }

        // 매칭 완료 알림 발송
        try {
          // 강사에게 알림
          if (booking.instructor?.user?.id) {
            await scheduleNotificationService.sendNotification({
              userId: booking.instructor.user.id,
              type: 'class_notification',
              title: '[매칭 완료 안내]',
              content: `학생 (${booking.studentId})와의 컨설팅 매칭이 완료되었습니다.\n\n강사 마이페이지 > 캘린더에서\n고정 수업 일정 또는\n회차별 수업 일정(매 수업 전 입력)을 등록해 주세요.\n\n등록한 수업 일정은 학생 캘린더에도 반영됩니다.`,
              linkUrl: '/instructor/mypage/calendar'
            });
          }

          // 학생에게 알림
          if (booking.student?.user?.id) {
            const instructorName = updated.instructor?.displayName || '담당 강사';
            await scheduleNotificationService.sendNotification({
              userId: booking.student.user.id,
              type: 'class_notification',
              title: '[매칭 완료 안내]',
              content: `${instructorName} 강사와의 컨설팅 매칭이 완료되었습니다.\n\n강사가 수업 일정을 등록하면\n마이페이지 > 캘린더에서\n수업 일정을 확인하실 수 있습니다.`,
              linkUrl: '/student/mypage/calendar'
            });
          }

          logger.info('[Matching] 매칭 완료 알림 발송 (상태변경)', { bookingId: booking.id });
        } catch (notifErr) {
          logger.warn('Failed to send matching notification:', { message: notifErr.message });
        }
      }

      return success(res, updated, '예약 상태가 변경되었습니다.');
    } catch (err) {
      logger.error('Update booking status error:', { message: err.message });
      return error(res, '상태 변경 중 오류가 발생했습니다.', 500, 'UPDATE_STATUS_ERROR');
    }
  }

  /**
   * POST /api/v1/bookings/consult
   * 상담 신청 (결제 전 문의)
   */
  async requestConsultation(req, res) {
    try {
      const userId = req.user.userId;
      const { classId, name, phone, message, preferredDates } = req.body;

      if (!classId || !name || !phone) {
        return error(res, '필수 정보를 입력해주세요.', 400, 'MISSING_REQUIRED_FIELDS');
      }

      // 문의 생성 (Inquiry 모델 활용)
      const inquiry = await prisma.inquiry.create({
        data: {
          authorId: userId,
          category: '상담신청',
          title: `[상담신청] ${name}님의 상담 요청`,
          content: JSON.stringify({
            classId,
            name,
            phone,
            message,
            preferredDates
          }),
          isSecret: true
        }
      });

      return success(res, { inquiryId: inquiry.id }, '상담 신청이 완료되었습니다.', 201);
    } catch (err) {
      logger.error('Request consultation error:', { message: err.message });
      return error(res, '상담 신청 중 오류가 발생했습니다.', 500, 'CONSULTATION_ERROR');
    }
  }

  /**
   * GET /api/v1/bookings/my/schedule
   * 내 수업 일정 조회 (학생)
   */
  async getMySchedule(req, res) {
    try {
      const userId = req.user.userId;
      const { startDate, endDate, month } = req.query;

      const student = await prisma.student.findUnique({
        where: { userId }
      });

      if (!student) {
        return error(res, '학생 프로필이 없습니다.', 404, 'STUDENT_NOT_FOUND');
      }

      // 활성 예약 조회
      const bookings = await prisma.classBooking.findMany({
        where: {
          studentId: student.id,
          status: { in: ['matched', 'in_progress'] }
        },
        include: {
          class: true,
          instructor: {
            include: {
              user: { select: { name: true, nickname: true, profileImageUrl: true } }
            }
          },
          sessions: {
            where: {
              status: { in: ['scheduled', 'completed'] },
              ...(startDate && endDate && {
                scheduledAt: {
                  gte: new Date(startDate),
                  lte: new Date(endDate)
                }
              })
            },
            orderBy: { scheduledAt: 'asc' }
          }
        }
      });

      // 세션들을 일정 형태로 변환
      const schedules = [];
      bookings.forEach(booking => {
        booking.sessions.forEach(session => {
          schedules.push({
            id: session.id,
            bookingId: booking.id,
            date: session.scheduledAt,
            dayOfWeek: session.dayOfWeek,
            startTime: session.startTime,
            endTime: session.endTime,
            sessionNumber: session.sessionNumber,
            totalSessions: booking.class?.totalSessions || booking.sessions.length,
            status: session.status,
            className: booking.class?.title,
            category: booking.class?.category,
            instructor: {
              name: booking.instructor?.displayName || booking.instructor?.user?.name,
              profileImage: booking.instructor?.user?.profileImageUrl
            },
            discordLink: session.discordLink,
            linkActiveFrom: session.linkActiveFrom,
            note: session.instructorNote
          });
        });
      });

      // 날짜순 정렬
      schedules.sort((a, b) => new Date(a.date) - new Date(b.date));

      // 월별 그룹화 (선택적)
      const groupedByMonth = {};
      schedules.forEach(schedule => {
        if (schedule.date) {
          const monthKey = new Date(schedule.date).toISOString().slice(0, 7); // YYYY-MM
          if (!groupedByMonth[monthKey]) {
            groupedByMonth[monthKey] = [];
          }
          groupedByMonth[monthKey].push(schedule);
        }
      });

      return success(res, {
        schedules,
        groupedByMonth,
        summary: {
          total: schedules.length,
          upcoming: schedules.filter(s => s.status === 'scheduled').length,
          completed: schedules.filter(s => s.attendanceStatus === 'attended').length
        }
      }, '일정 조회 성공');
    } catch (err) {
      logger.error('Get my schedule error:', { message: err.message });
      return error(res, '일정 조회 중 오류가 발생했습니다.', 500, 'GET_SCHEDULE_ERROR');
    }
  }

  /**
   * GET /api/v1/bookings/admin
   * 전체 예약 목록 (관리자)
   */
  async getAllBookings(req, res) {
    try {
      const { status, instructorId, page = 1, limit = 20 } = req.query;

      const where = {
        ...(status && { status }),
        ...(instructorId && { instructorId: parseInt(instructorId) })
      };

      const [bookings, total] = await Promise.all([
        prisma.classBooking.findMany({
          where,
          include: {
            class: { select: { title: true, category: true } },
            student: {
              include: {
                user: { select: { name: true, email: true } }
              }
            },
            instructor: {
              include: {
                user: { select: { name: true } }
              }
            }
          },
          orderBy: { createdAt: 'desc' },
          skip: (parseInt(page) - 1) * parseInt(limit),
          take: parseInt(limit)
        }),
        prisma.classBooking.count({ where })
      ]);

      return success(res, {
        bookings,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          totalPages: Math.ceil(total / parseInt(limit))
        }
      }, '예약 목록 조회 성공');
    } catch (err) {
      logger.error('Get all bookings error:', { message: err.message });
      return error(res, '예약 목록 조회 중 오류가 발생했습니다.', 500, 'GET_BOOKINGS_ERROR');
    }
  }
}

module.exports = new BookingController();
