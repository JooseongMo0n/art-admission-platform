const cron = require('node-cron');
const prisma = require('../utils/prisma');
const logger = require('../utils/logger');
const scheduleNotificationService = require('./schedule-notification.service');

/**
 * 정산대상 전환일(eligibleAt) 기준으로 익월 15일 정산일 계산
 * @param {Date} eligibleAt - 정산대상 전환일
 * @returns {Date} - 정산일 (익월 15일)
 */
const calculateSettlementDate = (eligibleAt) => {
  const date = new Date(eligibleAt);
  // 익월 15일
  const nextMonth = new Date(date.getFullYear(), date.getMonth() + 1, 15);
  return nextMonth;
};

/**
 * 진행 상태에 따라 정산 상태 업데이트
 * - 1/3 이상 진행 시: pending → eligible
 * - 1/3 미만으로 내려가면: eligible → pending (confirmed/completed 제외)
 * @param {number} bookingId - 예약 ID
 */
const checkAndUpdateSettlementStatus = async (bookingId) => {
  try {
    const booking = await prisma.classBooking.findUnique({
      where: { id: bookingId }
    });

    if (!booking) return;

    const totalSessions = booking.totalSessions;
    const progressCount = booking.progressCount;
    const threshold = Math.ceil(totalSessions / 3); // 1/3 이상

    // confirmed/completed 상태는 변경하지 않음 (이미 정산 확정/완료됨)
    if (['confirmed', 'completed'].includes(booking.settlementStatus)) {
      return;
    }

    // 1/3 이상 진행 시 eligible로 전환
    if (progressCount >= threshold && booking.settlementStatus === 'pending') {
      const now = new Date();
      const settlementDate = calculateSettlementDate(now);

      await prisma.classBooking.update({
        where: { id: bookingId },
        data: {
          settlementStatus: 'eligible',
          eligibleAt: now  // 정산대상 전환일 기록
        }
      });
      logger.info(`[Settlement] 예약 ${bookingId} 정산대상(eligible)으로 전환 (진행 ${progressCount}/${totalSessions}, 기준 ${threshold}, 정산일 ${settlementDate.toISOString().split('T')[0]})`);
    }
    // 1/3 미만으로 내려가면 pending으로 되돌림
    else if (progressCount < threshold && booking.settlementStatus === 'eligible') {
      await prisma.classBooking.update({
        where: { id: bookingId },
        data: {
          settlementStatus: 'pending',
          eligibleAt: null  // 정산대상 전환일 초기화
        }
      });
      logger.info(`[Settlement] 예약 ${bookingId} 정산대기(pending)로 되돌림 (진행 ${progressCount}/${totalSessions}, 기준 ${threshold})`);
    }
  } catch (err) {
    logger.error(`[Settlement] 정산 상태 체크 오류 (bookingId: ${bookingId}):`, err.message);
  }
};

/**
 * 세션 출결 상태를 기반으로 progressCount와 unexcusedAbsenceCount 재계산
 * - 출석 1회 = 진행 +1
 * - 결석 2회 = 진행 +1
 * - 남은 결석 1회 = unexcusedAbsenceCount에 저장
 * @param {number} bookingId - 예약 ID
 * @param {object} tx - Prisma 트랜잭션 객체 (선택)
 */
const recalculateProgress = async (bookingId, tx = prisma) => {
  try {
    const sessions = await tx.classSession.findMany({
      where: { bookingId },
      select: { attendanceStatus: true }
    });

    const attendedCount = sessions.filter(s => s.attendanceStatus === 'attended').length;
    const absentCount = sessions.filter(s => s.attendanceStatus === 'absent').length;

    // 출석 1회 = 진행 +1, 결석 2회 = 진행 +1
    const progressCount = attendedCount + Math.floor(absentCount / 2);
    const unexcusedAbsenceCount = absentCount % 2;

    await tx.classBooking.update({
      where: { id: bookingId },
      data: { progressCount, unexcusedAbsenceCount }
    });

    logger.info(`[Progress] 재계산 완료 - bookingId: ${bookingId}, 출석: ${attendedCount}, 결석: ${absentCount} → progressCount: ${progressCount}, unexcusedAbsenceCount: ${unexcusedAbsenceCount}`);

    return { progressCount, unexcusedAbsenceCount };
  } catch (err) {
    logger.error(`[Progress] 재계산 오류 (bookingId: ${bookingId}):`, err.message);
    throw err;
  }
};

/**
 * 수업 종료 시간이 지난 세션을 자동으로 출석 처리하는 스케줄러
 */
const autoAttendanceJob = async () => {
  try {
    const now = new Date();
    logger.info(`[AutoAttendance] 자동 출석 처리 시작: ${now.toISOString()}`);

    // 1. 예정 상태이고 출석 상태가 없는 세션 조회
    const pendingSessions = await prisma.classSession.findMany({
      where: {
        status: 'scheduled',
        attendanceStatus: null
      },
      select: {
        id: true,
        bookingId: true,
        sessionNumber: true,
        scheduledAt: true,
        endTime: true,
        isGroupSession: true,
        booking: {
          select: {
            id: true,
            status: true,
            student: {
              select: { userId: true }
            },
            class: {
              select: { title: true }
            }
          }
        },
        participants: {
          select: {
            id: true,
            bookingId: true,
            attendanceStatus: true
          }
        }
      }
    });

    let updatedCount = 0;
    let updatedParticipantsCount = 0;

    for (const session of pendingSessions) {
      // 세션 종료 시간 계산
      const sessionDate = new Date(session.scheduledAt);
      let sessionEndTime;

      if (session.endTime) {
        // endTime이 "11:00" 형식인 경우
        const [hours, minutes] = session.endTime.split(':').map(Number);
        sessionEndTime = new Date(sessionDate);
        sessionEndTime.setHours(hours, minutes, 0, 0);
      } else {
        // endTime이 없으면 scheduledAt + 1시간을 기본값으로
        sessionEndTime = new Date(sessionDate.getTime() + 60 * 60 * 1000);
      }

      // 종료 시간이 현재 시간보다 이전인 경우 출석 처리
      if (sessionEndTime < now) {
        // 세션 자체 출석 처리
        await prisma.classSession.update({
          where: { id: session.id },
          data: { attendanceStatus: 'attended' }
        });
        updatedCount++;

        // booking 상태가 'matched'이면 'in_progress'로 변경
        if (session.booking?.status === 'matched') {
          await prisma.classBooking.update({
            where: { id: session.booking.id },
            data: {
              status: 'in_progress',
              startedAt: new Date()
            }
          });

          // 진행중 상태로 전환 시 채팅방 자동 생성
          try {
            const existingChat = await prisma.chatConversation.findFirst({
              where: {
                bookingId: session.bookingId,
                type: 'student_instructor',
                isActive: true
              }
            });

            if (!existingChat) {
              await prisma.chatConversation.create({
                data: {
                  type: 'student_instructor',
                  studentId: session.booking.studentId,
                  instructorId: session.booking.instructorId,
                  bookingId: session.bookingId,
                  isActive: true,
                  activatedAt: new Date()
                }
              });
              logger.info(`[AutoAttendance] 진행중 전환 - 채팅방 생성됨 (bookingId: ${session.bookingId})`);
            }
          } catch (chatErr) {
            logger.warn('[AutoAttendance] 채팅방 생성 실패:', chatErr.message);
          }
        }

        // 진행 상태 재계산
        await recalculateProgress(session.bookingId);

        // 정산 상태 체크: 1/3 이상 진행 시 eligible로 전환
        await checkAndUpdateSettlementStatus(session.bookingId);

        // 학생에게 자동 출석 알림 발송
        try {
          const studentUserId = session.booking?.student?.userId;
          if (studentUserId) {
            const classTitle = session.booking?.class?.title || '수업';
            await scheduleNotificationService.sendNotification({
              userId: studentUserId,
              type: 'class_notification',
              title: `${classTitle} 출석 처리`,
              content: `${session.sessionNumber}회차 수업이 출석 처리되었습니다.`,
              linkUrl: '/student/mypage/schedule'
            });
          }
        } catch (notifErr) {
          logger.warn('[AutoAttendance] 알림 발송 실패:', notifErr.message);
        }

        // 그룹 수업인 경우 참여자들도 출석 처리
        if (session.isGroupSession && session.participants.length > 0) {
          const pendingParticipants = session.participants.filter(p => !p.attendanceStatus);

          if (pendingParticipants.length > 0) {
            await prisma.sessionParticipant.updateMany({
              where: {
                sessionId: session.id,
                attendanceStatus: null
              },
              data: { attendanceStatus: 'attended' }
            });
            updatedParticipantsCount += pendingParticipants.length;
          }
        }
      }
    }

    logger.info(`[AutoAttendance] 자동 출석 처리 완료: 세션 ${updatedCount}개, 참여자 ${updatedParticipantsCount}명`);
  } catch (err) {
    logger.error('[AutoAttendance] 자동 출석 처리 오류:', err.message);
  }
};

/**
 * 수강 완료 조건을 충족한 학생을 자동으로 종료 처리하는 스케줄러
 * 조건: 출석 횟수 = 총 횟수 AND 예정 세션 = 0 AND 마지막 출석 후 48시간 경과
 */
const autoCompletionJob = async () => {
  try {
    const now = new Date();
    const COMPLETION_DELAY_HOURS = 48;
    const completionThreshold = new Date(now.getTime() - COMPLETION_DELAY_HOURS * 60 * 60 * 1000);

    logger.info(`[AutoCompletion] 자동 수강 종료 처리 시작: ${now.toISOString()}`);

    // 진행중인 예약 조회
    const inProgressBookings = await prisma.classBooking.findMany({
      where: {
        status: 'in_progress'
      },
      include: {
        sessions: {
          select: {
            id: true,
            status: true,
            attendanceStatus: true,
            scheduledAt: true
          }
        }
      }
    });

    let completedCount = 0;

    for (const booking of inProgressBookings) {
      const totalSessions = booking.totalSessions;
      const attendedSessions = booking.sessions.filter(s => s.attendanceStatus === 'attended');
      const scheduledSessions = booking.sessions.filter(s => s.status === 'scheduled' && !s.attendanceStatus);

      // 조건 1: 출석 횟수 = 총 횟수
      // 조건 2: 예정된 세션 = 0
      if (attendedSessions.length >= totalSessions && scheduledSessions.length === 0) {
        // 마지막 출석 세션의 updatedAt 확인
        const lastAttendedSession = attendedSessions.sort((a, b) =>
          new Date(b.updatedAt) - new Date(a.updatedAt)
        )[0];

        // 조건 3: 마지막 출석 후 48시간 경과
        if (lastAttendedSession && new Date(lastAttendedSession.updatedAt) < completionThreshold) {
          await prisma.classBooking.update({
            where: { id: booking.id },
            data: {
              status: 'completed',
              completedAt: new Date()
            }
          });

          // 채팅방 비활성화 (수업 완료 시)
          await prisma.chatConversation.updateMany({
            where: { bookingId: booking.id },
            data: { isActive: false }
          });

          completedCount++;
          logger.info(`[AutoCompletion] 예약 ${booking.id} 수강 완료 처리됨 (채팅방 비활성화)`);
        }
      }
    }

    logger.info(`[AutoCompletion] 자동 수강 종료 처리 완료: ${completedCount}건`);
  } catch (err) {
    logger.error('[AutoCompletion] 자동 수강 종료 처리 오류:', err.message);
  }
};

/**
 * 수업 링크 미등록 알림 Job
 * 24시간 내 예정된 수업 중 링크 미등록 건에 대해 강사에게 알림
 */
/**
 * 수업 일정 미등록 알림 Job
 * 매칭 완료 후 일정 미등록 건에 대해 강사에게 알림
 */
const missingScheduleReminderJob = async () => {
  try {
    logger.info('[MissingScheduleReminder] 수업 일정 미등록 알림 Job 시작');
    const sentCount = await scheduleNotificationService.sendMissingScheduleReminders();
    logger.info(`[MissingScheduleReminder] ${sentCount}명의 강사에게 알림 발송 완료`);
  } catch (err) {
    logger.error('[MissingScheduleReminder] 수업 일정 미등록 알림 오류:', err.message);
  }
};

/**
 * 수업 링크 미등록 알림 Job
 * 48시간 내 예정된 수업 중 링크 미등록 건에 대해 강사에게 알림
 */
const missingLinkReminderJob = async () => {
  try {
    logger.info('[MissingLinkReminder] 수업 링크 미등록 알림 Job 시작');
    // 48시간 내 수업 체크 (전날 + 당일 알림)
    const sentCount = await scheduleNotificationService.sendMissingLinkReminders(48);
    logger.info(`[MissingLinkReminder] ${sentCount}명의 강사에게 알림 발송 완료`);
  } catch (err) {
    logger.error('[MissingLinkReminder] 수업 링크 미등록 알림 오류:', err.message);
  }
};

/**
 * 스케줄러 시작
 * 매 시간 정각에 실행 (0 * * * *)
 */
const startAttendanceScheduler = () => {
  // 매 시간 정각에 실행
  cron.schedule('0 * * * *', async () => {
    await autoAttendanceJob();
    await autoCompletionJob();
  }, {
    scheduled: true,
    timezone: 'Asia/Seoul'
  });

  // 매일 아침 9시에 수업 일정/링크 미등록 알림 발송
  cron.schedule('0 9 * * *', async () => {
    await missingScheduleReminderJob();
    await missingLinkReminderJob();
  }, {
    scheduled: true,
    timezone: 'Asia/Seoul'
  });

  logger.info('[AutoAttendance] 자동 출석/수강종료 스케줄러 시작됨 (매 시간 정각 실행)');
  logger.info('[MissingScheduleReminder] 수업 일정 미등록 알림 스케줄러 시작됨 (매일 아침 9시 실행)');
  logger.info('[MissingLinkReminder] 수업 링크 미등록 알림 스케줄러 시작됨 (매일 아침 9시 실행)');

  // 서버 시작 시 즉시 한 번 실행 (선택사항)
  autoAttendanceJob();
  autoCompletionJob();
};

module.exports = {
  startAttendanceScheduler,
  autoAttendanceJob,
  autoCompletionJob,
  missingScheduleReminderJob,
  missingLinkReminderJob,
  checkAndUpdateSettlementStatus,
  calculateSettlementDate,
  recalculateProgress
};
