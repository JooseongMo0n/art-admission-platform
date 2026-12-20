/**
 * 스케줄 알림 서비스
 * 수업 일정 관련 알림을 학생/강사에게 발송
 */

const prisma = require('../utils/prisma');
const { emitToUser } = require('../socket');

const scheduleNotificationService = {
  /**
   * 단일 사용자에게 알림 발송
   */
  async sendNotification({ userId, type, title, content, linkUrl }) {
    try {
      console.log('[Notification] Creating notification:', { userId, type, title });

      if (!userId) {
        console.warn('[Notification] userId is missing, skipping notification');
        return null;
      }

      const notification = await prisma.notification.create({
        data: {
          userId,
          type: type || 'class_notification',
          title,
          content: content || null,
          linkUrl: linkUrl || null
        }
      });

      console.log('[Notification] Created notification:', { id: notification.id, userId });

      // 실시간 알림 발송
      emitToUser(userId, 'new_notification', {
        id: notification.id,
        type: notification.type,
        title: notification.title,
        content: notification.content,
        linkUrl: notification.linkUrl,
        createdAt: notification.createdAt
      });

      return notification;
    } catch (err) {
      console.error('[Notification] sendNotification error:', err.message, err.stack);
      return null;
    }
  },

  /**
   * 수업 시작 알림 (학생에게)
   * @param {Object} session - 세션 정보
   * @param {Object} booking - 예약 정보 (student, class 포함)
   */
  async sendSessionStartNotification(session, booking) {
    const studentUserId = booking.student?.userId;
    if (!studentUserId) return;

    const classTitle = booking.class?.title || '수업';
    const sessionTime = session.startTime || '';

    await this.sendNotification({
      userId: studentUserId,
      type: 'class_notification',
      title: `${classTitle} 수업이 곧 시작됩니다`,
      content: `${sessionTime} 수업이 10분 후 시작됩니다. 수강 준비를 해주세요.`,
      linkUrl: '/student/mypage/courses'
    });
  },

  /**
   * 수업 예약 확정 알림 (학생에게)
   */
  async sendBookingConfirmedNotification(booking) {
    const studentUserId = booking.student?.userId;
    if (!studentUserId) return;

    const classTitle = booking.class?.title || '수업';
    const instructorName = booking.instructor?.displayName || booking.instructor?.user?.name || '강사';

    await this.sendNotification({
      userId: studentUserId,
      type: 'class_notification',
      title: `${classTitle} 수강이 확정되었습니다`,
      content: `${instructorName} 선생님과의 수업이 확정되었습니다. 마이페이지에서 일정을 확인하세요.`,
      linkUrl: '/student/mypage/courses'
    });
  },

  /**
   * 새 학생 매칭 알림 (강사에게)
   */
  async sendNewStudentMatchedNotification(booking) {
    const instructorUserId = booking.instructor?.userId;
    if (!instructorUserId) return;

    const studentName = booking.student?.user?.name || booking.student?.user?.nickname || '학생';
    const classTitle = booking.class?.title || '수업';

    await this.sendNotification({
      userId: instructorUserId,
      type: 'class_notification',
      title: `새로운 학생이 매칭되었습니다`,
      content: `${studentName}님이 ${classTitle} 수업에 등록되었습니다.`,
      linkUrl: '/instructor/mypage/students'
    });
  },

  /**
   * 출결 처리 알림 (학생에게)
   */
  async sendAttendanceNotification(session, booking, attendanceStatus) {
    console.log('[AttendanceNotification] 호출됨:', {
      sessionId: session?.id,
      bookingStudent: booking?.student,
      attendanceStatus
    });

    const studentUserId = booking.student?.userId;
    if (!studentUserId) {
      console.warn('[AttendanceNotification] studentUserId 없음 - 알림 발송 생략');
      return;
    }

    const statusText = {
      'attended': '출석',
      'absent': '결석',
      'late': '지각',
      'excused': '보강'
    };

    const classTitle = booking.class?.title || '수업';

    await this.sendNotification({
      userId: studentUserId,
      type: 'class_notification',
      title: `${classTitle} 출결이 처리되었습니다`,
      content: `${session.sessionNumber}회차 수업이 ${statusText[attendanceStatus] || attendanceStatus} 처리되었습니다.`,
      linkUrl: '/student/mypage/courses'
    });
  },

  /**
   * 보강 일정 알림 (학생에게)
   */
  async sendMakeupScheduledNotification(makeupSession, booking) {
    const studentUserId = booking.student?.userId;
    if (!studentUserId) return;

    const classTitle = booking.class?.title || '수업';
    const makeupDate = new Date(makeupSession.scheduledAt).toLocaleDateString('ko-KR');
    const makeupTime = makeupSession.startTime || '';

    await this.sendNotification({
      userId: studentUserId,
      type: 'class_notification',
      title: `보강 일정이 확정되었습니다`,
      content: `${classTitle} 보강 수업이 ${makeupDate} ${makeupTime}에 예정되었습니다.`,
      linkUrl: '/student/mypage/courses'
    });
  },

  /**
   * 수업 링크 등록 알림 (학생에게)
   */
  async sendDiscordLinkNotification(booking) {
    const studentUserId = booking.student?.userId;
    if (!studentUserId) return;

    const classTitle = booking.class?.title || '수업';

    await this.sendNotification({
      userId: studentUserId,
      type: 'class_notification',
      title: `${classTitle} 수업 링크가 등록되었습니다`,
      content: `강사님이 수업 링크를 등록했습니다. 수업 시간 10분 전부터 입장 가능합니다.`,
      linkUrl: '/student/mypage/courses'
    });
  },

  /**
   * 수업 일정 변경 알림
   */
  async sendScheduleChangeNotification(session, booking, change = 'updated') {
    const studentUserId = booking.student?.userId;
    const instructorUserId = booking.instructor?.userId;

    const classTitle = booking.class?.title || '수업';
    const newDate = new Date(session.scheduledAt).toLocaleDateString('ko-KR');
    const newTime = session.startTime || '';

    const changeText = {
      'updated': '변경',
      'cancelled': '취소'
    };

    const title = `${classTitle} 일정이 ${changeText[change] || '변경'}되었습니다`;
    const content = change === 'cancelled'
      ? `${session.sessionNumber}회차 수업이 취소되었습니다.`
      : `${session.sessionNumber}회차 수업이 ${newDate} ${newTime}으로 변경되었습니다.`;

    // 학생에게 알림
    if (studentUserId) {
      await this.sendNotification({
        userId: studentUserId,
        type: 'class_notification',
        title,
        content,
        linkUrl: '/student/mypage/courses'
      });
    }

    // 강사에게도 알림 (취소된 경우)
    if (instructorUserId && change === 'cancelled') {
      await this.sendNotification({
        userId: instructorUserId,
        type: 'class_notification',
        title,
        content,
        linkUrl: '/instructor/mypage/schedule'
      });
    }
  },

  /**
   * 수업 일정 미등록 알림 (강사에게)
   * 매칭 완료 후 세션이 하나도 없거나 scheduleRegisteredAt이 null인 예약에 대해 강사에게 알림
   */
  async sendMissingScheduleReminders() {
    try {
      // 매칭 완료된 활성 예약 조회 (세션 포함)
      const activeBookings = await prisma.classBooking.findMany({
        where: {
          matchedAt: { not: null },  // 매칭 완료
          status: { in: ['matched', 'in_progress'] },  // 활성 상태
          instructorId: { not: null }  // 강사 배정됨
        },
        include: {
          student: {
            include: {
              user: { select: { id: true, name: true, nickname: true } }
            }
          },
          instructor: {
            include: {
              user: { select: { id: true, name: true } }
            }
          },
          class: { select: { id: true, title: true } },
          sessions: { select: { id: true } }  // 세션 개수 확인용
        }
      });

      // 일정 미등록 조건: 세션이 하나도 없음
      const bookingsWithoutSchedule = activeBookings.filter(booking =>
        booking.sessions.length === 0
      );

      // 강사별로 그룹화
      const instructorBookings = new Map();

      for (const booking of bookingsWithoutSchedule) {
        if (!booking.instructor?.userId) continue;

        const instructorUserId = booking.instructor.userId;
        if (!instructorBookings.has(instructorUserId)) {
          instructorBookings.set(instructorUserId, []);
        }
        instructorBookings.get(instructorUserId).push(booking);
      }

      // 강사별로 알림 발송
      let sentCount = 0;
      for (const [instructorUserId, bookings] of instructorBookings) {
        const bookingCount = bookings.length;
        const firstBooking = bookings[0];
        const studentName = firstBooking.student?.user?.name ||
                           firstBooking.student?.user?.nickname || '학생';
        const classTitle = firstBooking.class?.title || '수업';

        let content;
        if (bookingCount === 1) {
          content = `${studentName}님의 "${classTitle}" 수업 일정을 등록해주세요.`;
        } else {
          content = `${bookingCount}개의 수업에 일정이 등록되지 않았습니다. 수업 일정을 등록해주세요.`;
        }

        await this.sendNotification({
          userId: instructorUserId,
          type: 'class_notification',
          title: '수업 일정을 등록해주세요',
          content,
          linkUrl: '/instructor/mypage/students'
        });

        sentCount++;
      }

      console.log(`[MissingScheduleReminder] Sent ${sentCount} reminders for ${bookingsWithoutSchedule.length} bookings without schedule`);
      return sentCount;
    } catch (err) {
      console.error('[MissingScheduleReminder] error:', err.message, err.stack);
      return 0;
    }
  },

  /**
   * 수업 링크 미등록 알림 (강사에게)
   * 예정된 수업이 있는데 링크를 등록하지 않은 강사에게 알림
   * @param {number} hoursBeforeClass - 수업 몇 시간 전부터 알림 (기본값: 24시간)
   */
  async sendMissingLinkReminders(hoursBeforeClass = 24) {
    const now = new Date();
    const targetTime = new Date(now.getTime() + hoursBeforeClass * 60 * 60 * 1000);

    try {
      // 링크 미등록 + 예정된 수업 조회 (현재~targetTime 사이)
      const sessionsWithoutLink = await prisma.classSession.findMany({
        where: {
          scheduledAt: {
            gte: now,
            lte: targetTime
          },
          status: 'scheduled',
          discordLink: null  // 링크 미등록
        },
        include: {
          booking: {
            include: {
              student: {
                include: {
                  user: { select: { id: true, name: true, nickname: true } }
                }
              },
              instructor: {
                include: {
                  user: { select: { id: true, name: true } }
                }
              },
              class: { select: { id: true, title: true } }
            }
          }
        }
      });

      // 강사별로 그룹화하여 중복 알림 방지
      const instructorSessions = new Map();

      for (const session of sessionsWithoutLink) {
        const booking = session.booking;
        if (!booking || !booking.instructor?.userId) continue;

        const instructorUserId = booking.instructor.userId;
        if (!instructorSessions.has(instructorUserId)) {
          instructorSessions.set(instructorUserId, []);
        }
        instructorSessions.get(instructorUserId).push({
          session,
          booking
        });
      }

      // 강사별로 알림 발송
      let sentCount = 0;
      for (const [instructorUserId, sessions] of instructorSessions) {
        const sessionCount = sessions.length;
        const firstSession = sessions[0];
        const studentName = firstSession.booking.student?.user?.name ||
                           firstSession.booking.student?.user?.nickname || '학생';

        let content;
        if (sessionCount === 1) {
          const scheduledAt = new Date(firstSession.session.scheduledAt);
          const timeStr = scheduledAt.toLocaleString('ko-KR', {
            month: 'long',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
          });
          content = `${studentName}님과의 ${timeStr} 수업 링크를 등록해주세요.`;
        } else {
          content = `${sessionCount}개의 예정된 수업에 링크가 등록되지 않았습니다. 수업 링크를 등록해주세요.`;
        }

        await this.sendNotification({
          userId: instructorUserId,
          type: 'class_notification',
          title: '수업 링크를 등록해주세요',
          content,
          linkUrl: '/instructor/mypage/students'
        });

        sentCount++;
      }

      console.log(`[MissingLinkReminder] Sent ${sentCount} reminders for ${sessionsWithoutLink.length} sessions without links`);
      return sentCount;
    } catch (err) {
      console.error('[MissingLinkReminder] error:', err.message, err.stack);
      return 0;
    }
  },

  /**
   * 오늘 예정된 수업 알림 일괄 발송 (cron job용)
   * 매일 아침 실행하여 오늘 수업이 있는 사람들에게 알림
   */
  async sendDailyScheduleReminders() {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    try {
      const todaySessions = await prisma.classSession.findMany({
        where: {
          scheduledAt: {
            gte: today,
            lt: tomorrow
          },
          status: 'scheduled'
        },
        include: {
          booking: {
            include: {
              student: {
                include: {
                  user: { select: { id: true, name: true } }
                }
              },
              instructor: {
                include: {
                  user: { select: { id: true, name: true } }
                }
              },
              class: { select: { title: true } }
            }
          }
        }
      });

      for (const session of todaySessions) {
        const booking = session.booking;
        if (!booking) continue;

        const classTitle = booking.class?.title || '수업';
        const sessionTime = session.startTime || '';

        // 학생에게 알림
        if (booking.student?.userId) {
          await this.sendNotification({
            userId: booking.student.userId,
            type: 'class_notification',
            title: `오늘 ${classTitle} 수업이 있습니다`,
            content: `오늘 ${sessionTime}에 예정된 수업이 있습니다.`,
            linkUrl: '/student/mypage/courses'
          });
        }

        // 강사에게 알림
        if (booking.instructor?.userId) {
          await this.sendNotification({
            userId: booking.instructor.userId,
            type: 'class_notification',
            title: `오늘 ${classTitle} 수업이 있습니다`,
            content: `오늘 ${sessionTime}에 ${booking.student?.user?.name || '학생'}님과 수업이 있습니다.`,
            linkUrl: '/instructor/mypage/schedule'
          });
        }
      }

      console.log(`Sent daily schedule reminders for ${todaySessions.length} sessions`);
      return todaySessions.length;
    } catch (err) {
      console.error('sendDailyScheduleReminders error:', err);
      return 0;
    }
  }
};

module.exports = scheduleNotificationService;
