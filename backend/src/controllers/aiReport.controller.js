/**
 * AI 리포트 컨트롤러
 * AI 분석 리포트 생성, 조회, PDF 다운로드, 챗봇
 */
const crypto = require('crypto');
const { success, error } = require('../utils/response');
const logger = require('../utils/logger');
const prisma = require('../utils/prisma');
const geminiService = require('../services/gemini.service');
const aiAnalysisService = require('../services/aiAnalysis.service');
const pdfService = require('../services/pdf.service');
const aladinService = require('../services/aladin.service');
const { emitToUser } = require('../socket');
const {
  STAGE_TYPES,
  getEffectiveStageType,
  calculateDummyStatus,
  filterCompetitorInfo
} = require('../services/competitorVisibility.service');
const { getPart5Profile } = require('../services/part5Profile.service');
const notificationService = require('../services/notification.service');
const {
  getMajorSubjects,
  getSubjectInterpretation,
  getSubjectGroup
} = require('../utils/majorSubjectMapping');
const { calculateStudentGradeForUniversity } = require('../services/gradeCalculation.service');

class AiReportController {
  /**
   * 학생의 성적/생기부 데이터로 해시 생성
   * 데이터 변경 감지용
   */
  async calculateScoreHash(studentId) {
    const [grades, subjectScores, activities, records] = await Promise.all([
      prisma.studentGrade.findMany({ where: { studentId }, orderBy: { id: 'asc' } }),
      prisma.studentSubjectScore.findMany({ where: { studentId }, orderBy: { id: 'asc' } }),
      prisma.studentActivity.findMany({ where: { studentId }, orderBy: { id: 'asc' } }),
      prisma.studentRecord.findMany({ where: { studentId }, orderBy: { id: 'asc' } })
    ]);

    const dataString = JSON.stringify({ grades, subjectScores, activities, records });
    return crypto.createHash('md5').update(dataString).digest('hex');
  }

  /**
   * POST /api/v1/ai-reports
   * AI 리포트 생성 요청
   */
  async createReport(req, res) {
    try {
      const userId = req.user.userId;
      // 프론트엔드에서 universityId, isPaid 형식으로 보냄
      const { universityId, isPaid, universityCode, universityName, department, admissionType, admissionCategory } = req.body;
      const reportType = isPaid ? 'paid' : 'free';

      // 학생 프로필 조회
      const student = await prisma.student.findUnique({
        where: { userId }
      });

      if (!student) {
        return error(res, '학생 프로필이 없습니다.', 404, 'STUDENT_NOT_FOUND');
      }

      // 대학 정보 조회 (universityId로 조회)
      let universityData = { universityCode, universityName, department };
      if (universityId) {
        // TargetUniversity에서 조회 (universityCode, universityName, department는 scalar 필드)
        const targetUniv = await prisma.targetUniversity.findFirst({
          where: {
            id: parseInt(universityId),
            studentId: student.id
          }
        });

        if (targetUniv) {
          universityData = {
            universityCode: targetUniv.universityCode || universityCode,
            universityName: targetUniv.universityName || universityName,
            department: targetUniv.department || department,
            // admissionCategory가 수시/정시(early/regular) 구분
            // admissionType은 전형명(학생부종합, 교과전형 등)
            admissionType: targetUniv.admissionCategory || admissionType,
            admissionCategory: targetUniv.admissionType || admissionCategory
          };
        }
      }

      // 현재 점수/생기부 해시 계산
      const currentScoreHash = await this.calculateScoreHash(student.id);

      // 기존 리포트 중복 검사 (동일 조건 + 완료된 리포트)
      const existingReport = await prisma.aiReport.findFirst({
        where: {
          studentId: student.id,
          universityName: universityData.universityName,
          department: universityData.department,
          admissionType: universityData.admissionType || admissionType || 'early',
          reportType,
          status: 'completed'
        },
        orderBy: { createdAt: 'desc' }
      });

      // 중복이고 데이터 변경 없으면 기존 리포트 반환 (이용권 차감 안함)
      if (existingReport && existingReport.scoreHash === currentScoreHash) {
        logger.info('Returning existing report (duplicate detected):', {
          reportId: existingReport.id,
          studentId: student.id,
          universityName: universityData.universityName
        });
        return success(res, {
          id: existingReport.id,
          status: 'completed',
          isExisting: true,
          message: '이미 분석된 리포트입니다.'
        }, '기존 리포트가 있습니다.', 200);
      }

      // 유료 리포트인 경우 이용권 확인 (중복 검사 후)
      if (reportType === 'paid') {
        const credit = await prisma.usageCredit.findFirst({
          where: {
            userId,
            creditType: 'ai_report',
            remainingCount: { gt: 0 },
            expiresAt: { gt: new Date() }
          },
          orderBy: { expiresAt: 'asc' }
        });

        if (!credit) {
          return error(res, 'AI 분석 이용권이 없습니다.', 403, 'NO_CREDIT');
        }

        // 이용권 차감
        await prisma.usageCredit.update({
          where: { id: credit.id },
          data: {
            remainingCount: credit.remainingCount - 1,
            usedCount: credit.usedCount + 1
          }
        });
      }

      // 리포트 생성 (processing 상태로)
      const report = await prisma.aiReport.create({
        data: {
          studentId: student.id,
          universityCode: universityData.universityCode,
          universityName: universityData.universityName,
          department: universityData.department,
          // admissionType: 수시/정시(early/regular), admissionCategory: 전형명(학생부종합 등)
          admissionType: universityData.admissionType || admissionType || 'early',
          admissionCategory: universityData.admissionCategory || admissionCategory,
          reportType,
          status: 'processing',
          scoreHash: currentScoreHash, // 점수 해시 저장
          expiresAt: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000) // 1년 후 만료
        }
      });

      // 분석 시작 알림 발송
      const notificationTitle = 'AI 분석이 시작되었습니다';
      const notificationContent = `${universityData.universityName || '대학'} ${universityData.department || ''} ${reportType === 'paid' ? '유료' : '무료'} 분석이 시작되었습니다. 약 3~4분 소요됩니다.`;

      await prisma.notification.create({
        data: {
          userId,
          type: 'report',
          title: notificationTitle,
          content: notificationContent,
          linkUrl: null
        }
      });

      // 실시간 알림 발송 (소켓)
      emitToUser(userId, 'new_notification', {
        type: 'report',
        title: notificationTitle,
        content: notificationContent,
        linkUrl: null,
        createdAt: new Date()
      });

      // 비동기로 AI 분석 처리 시작 (백그라운드)
      this.processAiAnalysis(report.id, userId, universityData, reportType);

      return success(res, { id: report.id, status: 'processing' }, 'AI 분석이 시작되었습니다.', 201);
    } catch (err) {
      logger.error('Create AI report error:', { message: err.message });
      return error(res, 'AI 리포트 생성 중 오류가 발생했습니다.', 500, 'CREATE_REPORT_ERROR');
    }
  }

  /**
   * AI 분석 처리 (비동기 백그라운드)
   */
  async processAiAnalysis(reportId, userId, universityData, reportType) {
    try {
      // 리포트에서 studentId 조회
      const report = await prisma.aiReport.findUnique({
        where: { id: reportId },
        select: { studentId: true, admissionType: true, admissionCategory: true }
      });

      if (!report) {
        throw new Error('리포트를 찾을 수 없습니다.');
      }

      // AI 종합평가 서비스 호출
      const universityInfo = {
        universityName: universityData.universityName,
        department: universityData.department,
        admissionType: report.admissionType || 'early',
        admissionCategory: report.admissionCategory || '학생부종합'
      };

      // 무료/유료에 따라 다른 AI 분석 함수 호출
      const aiResult = reportType === 'free'
        ? await aiAnalysisService.runFreeReportEvaluation(report.studentId, universityInfo)
        : await aiAnalysisService.runComprehensiveEvaluation(report.studentId, universityInfo);

      if (!aiResult.success) {
        throw new Error(aiResult.error || 'AI 분석 실패');
      }

      const analysisData = aiResult.data;

      // 토큰 사용량 로깅
      if (aiResult.tokensUsed) {
        logger.info(`[AI 리포트] 토큰 사용: ${aiResult.tokensUsed.total} (입력: ${aiResult.tokensUsed.input}, 출력: ${aiResult.tokensUsed.output}) - ${reportType === 'free' ? '무료 리포트' : '유료 리포트'}`);
      }

      // 도서 추천 데이터 검증 (알라딘 API) - 유료 리포트만
      if (reportType === 'paid') {
        try {
          // Part4: 세특 기반 독서 추천
          if (analysisData.bookRecommendations && Array.isArray(analysisData.bookRecommendations)) {
            console.log('[AiReport] Part4 도서 추천 검증 시작...');
            analysisData.bookRecommendations = await aladinService.verifyBookRecommendations(
              analysisData.bookRecommendations
            );
            console.log('[AiReport] Part4 도서 추천 검증 완료');
          }

          // Part3: 진로활동 기반 독서 추천
          if (analysisData.careerActivityAnalysis?.bookRecommendations &&
              Array.isArray(analysisData.careerActivityAnalysis.bookRecommendations)) {
            console.log('[AiReport] Part3 도서 추천 검증 시작...');
            analysisData.careerActivityAnalysis.bookRecommendations = await aladinService.verifyBookRecommendations(
              analysisData.careerActivityAnalysis.bookRecommendations
            );
            console.log('[AiReport] Part3 도서 추천 검증 완료');
          }
        } catch (bookError) {
          console.error('[AiReport] 도서 검증 오류 (무시하고 계속):', bookError.message);
        }
      }

      // 전공연계 과목 이수 현황 데이터 생성 (리포트 저장 시점에 고정)
      const subjectScoresForReport = await prisma.studentSubjectScore.findMany({
        where: { studentId: report.studentId },
        orderBy: [{ year: 'asc' }, { semester: 'asc' }]
      });

      const majorSubjectsForReport = getMajorSubjects(universityData.department);
      // 분류용: coreSubjectsForClassification 사용 (사회는 권장과목이 우선)
      const coreSetForReport = new Set(majorSubjectsForReport.coreSubjectsForClassification);
      const recommendedSetForReport = new Set(majorSubjectsForReport.recommendedSubjects);

      // 전공연계 과목 매칭
      const majorTrackStatusForSave = subjectScoresForReport.filter(score => {
        const group = getSubjectGroup(score.subjectName);
        return group && (coreSetForReport.has(group) || recommendedSetForReport.has(group));
      }).map(score => {
        const group = getSubjectGroup(score.subjectName);
        let importance = '보조';
        if (coreSetForReport.has(group)) importance = '핵심';
        else if (recommendedSetForReport.has(group)) importance = '권장';

        return {
          grade: score.year,
          semester: score.semester,
          subjectName: score.subjectName,
          importance,
          units: score.credits ? parseFloat(score.credits) : null,
          rank: score.gradeLevel,
          achievement: score.achievementLevel,
          interpretation: getSubjectInterpretation(score.subjectName),
          subjectGroup: group
        };
      });

      // 전공연계 과목 통계 계산
      const subjectsWithGradeForSave = majorTrackStatusForSave.filter(s => s.rank != null);
      const avgGradeForSave = subjectsWithGradeForSave.length > 0
        ? (subjectsWithGradeForSave.reduce((sum, s) => sum + s.rank, 0) / subjectsWithGradeForSave.length).toFixed(1)
        : null;

      const subjectCompletionForSave = {
        department: universityData.department,
        subjectCount: `${majorTrackStatusForSave.length}`,
        averageGrade: avgGradeForSave
      };

      // 분석 결과로 리포트 업데이트
      await prisma.aiReport.update({
        where: { id: reportId },
        data: {
          status: 'completed',
          // Part2 데이터 저장 (전공연계 과목 이수 현황 포함)
          part2Data: {
            majorTrackStatus: majorTrackStatusForSave,
            subjectCompletion: subjectCompletionForSave,
            majorRelevance: {
              coreSubjects: majorSubjectsForReport.coreSubjects,
              recommendedSubjects: majorSubjectsForReport.recommendedSubjects,
              category: majorSubjectsForReport.category,
              descriptions: majorSubjectsForReport.descriptions
            },
            // AI 분석 데이터도 포함
            analysisPoint: analysisData.analysisPoint || null,
            // AI가 반환하는 consultantComment를 totalReview로 저장 (프론트엔드 호환)
            totalReview: analysisData.consultantComment || null
          },
          quantitativeAnalysis: {
            acceptanceProbability: analysisData.acceptanceProbability,
            predictionRationale: analysisData.predictionRationale,
            awardsSummary: analysisData.awardsSummary,
            volunteersSummary: analysisData.volunteersSummary
          },
          qualitativeAnalysis: {
            studentPersona: analysisData.studentPersona,
            coreCompetencies: analysisData.coreCompetencies,
            // Part3: 자율활동 분석
            autonomousActivityAnalysis: analysisData.autonomousActivityAnalysis,
            // Part3: 동아리활동 분석
            clubActivityAnalysis: analysisData.clubActivityAnalysis,
            // Part3: 진로활동 분석
            careerActivityAnalysis: analysisData.careerActivityAnalysis,
            subjectScoreList: analysisData.subjectScoreList,
            overallReview: analysisData.overallReview,
            // Part4: 세특 비판적 컨설팅
            subjectPerformanceConsulting: analysisData.subjectPerformanceConsulting,
            // Part4: 세특 기록 작성 가이드
            subjectWritingGuide: analysisData.subjectWritingGuide,
            // Part4: 독서추천
            bookRecommendations: analysisData.bookRecommendations,
            // Part4: 행동유형 진단
            behavioralDiagnosis: analysisData.behavioralDiagnosis,
            // Part4: 총평 섹션
            overallEvaluationSection: analysisData.overallEvaluationSection,
            // Part5: 지원학교별 맞춤 심화 분석
            schoolSpecificAnalysis: analysisData.schoolSpecificAnalysis,
            // 평가 등급 필드 (무결점, 우수, 양호, 보완필요)
            attendanceGrade: analysisData.attendanceGrade,
            leadershipGrade: analysisData.leadershipGrade,
            autonomousActivityGrade: analysisData.autonomousActivityGrade,
            clubActivityGrade: analysisData.clubActivityGrade,
            careerActivityGrade: analysisData.careerActivityGrade,
            specialAbilityGrade: analysisData.specialAbilityGrade
          },
          recommendation: {
            studentRecordScore: analysisData.studentRecordScore,
            previousYearAccepted: analysisData.previousYearAccepted,
            currentApplications: analysisData.currentApplications
          },
          passibilityRank: (() => {
            const prob = analysisData.acceptanceProbability;
            if (prob === undefined || prob === null || isNaN(prob)) return '가능 (합격률 분석중)';
            if (prob >= 80) return `원활 (합격률 ${prob}%)`;
            if (prob >= 60) return `적정 (합격률 ${prob}%)`;
            if (prob >= 30) return `가능 (합격률 ${prob}%)`;
            if (prob >= 10) return `불안 (합격률 ${prob}%)`;
            return `위험 (합격률 ${prob}%)`;
          })()
        }
      });

      // 평가 점수 저장 (StudentEvaluationScore 테이블)
      const scoreData = analysisData.studentRecordScore;
      if (scoreData) {
        // AdmissionZone enum: pink(도전), yellow(가능), skyblue(안정), fail(불합격)
        const admissionZone = analysisData.acceptanceProbability >= 70 ? 'skyblue' : analysisData.acceptanceProbability >= 40 ? 'yellow' : 'pink';
        // totalScore는 AI 값 대신 학업+진로+공동체 합계로 직접 계산
        const calculatedTotalScore = (scoreData.academicCompetency || 0) + (scoreData.careerCompetency || 0) + (scoreData.communityCompetency || 0);

        await prisma.studentEvaluationScore.upsert({
          where: { reportId },
          create: {
            reportId,
            studentId: report.studentId,
            academicScore: scoreData.academicCompetency,
            careerScore: scoreData.careerCompetency,
            communityScore: scoreData.communityCompetency,
            totalScore: calculatedTotalScore,
            studentType: analysisData.studentPersona,
            admissionZone,
            // 레이더 차트용 세부 역량 점수 (6개 항목)
            gradeScore: scoreData.gradeScore,
            majorScore: scoreData.majorScore,
            attendanceScore: scoreData.attendanceScore,
            creativeActivityScore: scoreData.creativeActivityScore,
            leadershipScore: scoreData.leadershipScore,
            subjectPerformanceScore: scoreData.subjectPerformanceScore
          },
          update: {
            academicScore: scoreData.academicCompetency,
            careerScore: scoreData.careerCompetency,
            communityScore: scoreData.communityCompetency,
            totalScore: calculatedTotalScore,
            studentType: analysisData.studentPersona,
            admissionZone,
            // 레이더 차트용 세부 역량 점수 (6개 항목)
            gradeScore: scoreData.gradeScore,
            majorScore: scoreData.majorScore,
            attendanceScore: scoreData.attendanceScore,
            creativeActivityScore: scoreData.creativeActivityScore,
            leadershipScore: scoreData.leadershipScore,
            subjectPerformanceScore: scoreData.subjectPerformanceScore
          }
        });
      }

      // 과목별 역량 점수 저장 (SubjectCompetencyScore 테이블)
      const subjectScores = analysisData.subjectCompetencyScores;
      if (subjectScores && Array.isArray(subjectScores) && subjectScores.length > 0) {
        // 유효한 과목만 필터링 (subjectName이 있는 항목만)
        const validScores = subjectScores.filter(score =>
          score && score.subjectName && typeof score.subjectName === 'string'
        );

        if (validScores.length > 0) {
          // 기존 과목별 점수 삭제 (재분석 시)
          await prisma.subjectCompetencyScore.deleteMany({
            where: { reportId }
          });

          // 새로운 과목별 점수 저장
          await prisma.subjectCompetencyScore.createMany({
            data: validScores.map(score => ({
              reportId,
              subjectName: score.subjectName,
              semester: score.semester || null,
              academicScore: score.academicScore ?? null,
              academicQuantitative: score.academicQuantitative ?? null,
              academicQualitative: score.academicQualitative ?? null,
              careerScore: score.careerScore ?? null,
              careerQuantitative: score.careerQuantitative ?? null,
              careerQualitative: score.careerQualitative ?? null,
              communityScore: score.communityScore ?? null,
              communityQuantitative: score.communityQuantitative ?? null,
              communityQualitative: score.communityQualitative ?? null,
              summary: score.summary || null,
              analysisComment: score.analysisComment || null
            }))
          });

          logger.info('Subject competency scores saved:', { reportId, count: validScores.length });
        } else {
          logger.warn('No valid subject scores to save:', { reportId, originalCount: subjectScores.length });
        }
      }

      // 분석 완료 알림 발송 (DB + 웹 푸시)
      const completeTitle = 'AI 분석이 완료되었습니다';
      const completeContent = `${universityData.universityName || '대학'} ${universityData.department || ''} 분석이 완료되었습니다. 지금 바로 확인해보세요!`;
      const completeLinkUrl = `/analysis-report/intro?reportId=${reportId}`;

      await notificationService.createNotification({
        userId,
        type: 'report',
        title: completeTitle,
        content: completeContent,
        linkUrl: completeLinkUrl
      });

      // 실시간 알림 발송 (소켓)
      emitToUser(userId, 'new_notification', {
        type: 'report',
        title: completeTitle,
        content: completeContent,
        linkUrl: completeLinkUrl,
        createdAt: new Date()
      });

      logger.info('AI analysis completed:', { reportId });
    } catch (err) {
      logger.error('AI analysis failed:', { reportId, message: err.message });

      // 실패 처리
      await prisma.aiReport.update({
        where: { id: reportId },
        data: { status: 'failed' }
      });

      // 실패 알림 (DB + 웹 푸시)
      const failTitle = 'AI 분석 실패';
      const failContent = `${universityData.universityName || '대학'} 분석 중 오류가 발생했습니다. 다시 시도해주세요.`;

      await notificationService.createNotification({
        userId,
        type: 'report',
        title: failTitle,
        content: failContent,
        linkUrl: null
      });

      // 실시간 알림 발송 (소켓)
      emitToUser(userId, 'new_notification', {
        type: 'report',
        title: failTitle,
        content: failContent,
        linkUrl: null,
        createdAt: new Date()
      });
    }
  }

  /**
   * GET /api/v1/ai-reports
   * 내 리포트 목록 조회
   */
  async getReports(req, res) {
    try {
      const userId = req.user.userId;
      const { admissionType, page = 1, limit = 10 } = req.query;

      const student = await prisma.student.findUnique({
        where: { userId }
      });

      if (!student) {
        return error(res, '학생 프로필이 없습니다.', 404, 'STUDENT_NOT_FOUND');
      }

      const where = {
        studentId: student.id,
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
      }, '리포트 목록 조회 성공');
    } catch (err) {
      logger.error('Get AI reports error:', { message: err.message });
      return error(res, '리포트 목록 조회 중 오류가 발생했습니다.', 500, 'GET_REPORTS_ERROR');
    }
  }

  /**
   * GET /api/v1/ai-reports/status-by-target
   * 목표대학별 리포트 상태 조회 (분석중/완료/실패) - 무료/유료 분리
   */
  async getStatusByTarget(req, res) {
    try {
      const userId = req.user.userId;

      const student = await prisma.student.findUnique({
        where: { userId }
      });

      if (!student) {
        return success(res, { statuses: {} }, '학생 프로필이 없습니다.');
      }

      // 10분 이상 processing 상태인 리포트를 failed로 변경 (타임아웃 처리)
      const tenMinutesAgo = new Date(Date.now() - 10 * 60 * 1000);
      const stuckReports = await prisma.aiReport.updateMany({
        where: {
          studentId: student.id,
          status: 'processing',
          createdAt: { lt: tenMinutesAgo }
        },
        data: { status: 'failed' }
      });

      if (stuckReports.count > 0) {
        logger.info('Cleaned up stuck processing reports:', { count: stuckReports.count, studentId: student.id });
      }

      // 목표대학 목록 조회
      const targetUniversities = await prisma.targetUniversity.findMany({
        where: { studentId: student.id }
      });

      if (targetUniversities.length === 0) {
        return success(res, { statuses: {} }, '목표대학이 없습니다.');
      }

      // 각 목표대학에 대한 최신 리포트 상태 조회 (무료/유료 분리)
      const statuses = {};

      for (const target of targetUniversities) {
        // 무료 리포트 최신 상태 (대학명 + 학과 + 전형유형으로 매칭)
        const freeReport = await prisma.aiReport.findFirst({
          where: {
            studentId: student.id,
            universityName: target.universityName,
            department: target.department,
            admissionType: target.admissionType,
            reportType: 'free'
          },
          orderBy: { createdAt: 'desc' },
          select: {
            id: true,
            status: true,
            createdAt: true
          }
        });

        // 유료 리포트 최신 상태 (대학명 + 학과 + 전형유형으로 매칭)
        const paidReport = await prisma.aiReport.findFirst({
          where: {
            studentId: student.id,
            universityName: target.universityName,
            department: target.department,
            admissionType: target.admissionType,
            reportType: 'paid'
          },
          orderBy: { createdAt: 'desc' },
          select: {
            id: true,
            status: true,
            createdAt: true
          }
        });

        if (freeReport || paidReport) {
          statuses[target.id] = {
            free: freeReport ? {
              reportId: freeReport.id,
              status: freeReport.status,
              createdAt: freeReport.createdAt
            } : null,
            paid: paidReport ? {
              reportId: paidReport.id,
              status: paidReport.status,
              createdAt: paidReport.createdAt
            } : null
          };
        }
      }

      return success(res, { statuses }, '목표대학별 리포트 상태 조회 성공');
    } catch (err) {
      logger.error('Get status by target error:', { message: err.message });
      return error(res, '리포트 상태 조회 중 오류가 발생했습니다.', 500, 'GET_STATUS_ERROR');
    }
  }

  /**
   * GET /api/v1/ai-reports/:id
   * 리포트 상세 조회
   */
  async getReportById(req, res) {
    try {
      const userId = req.user.userId;
      const { id } = req.params;

      const student = await prisma.student.findUnique({
        where: { userId }
      });

      if (!student) {
        return error(res, '학생 프로필이 없습니다.', 404, 'STUDENT_NOT_FOUND');
      }

      const report = await prisma.aiReport.findFirst({
        where: {
          id,
          studentId: student.id
        },
        include: {
          evaluationScores: true,
          chatHistories: {
            orderBy: { questionNumber: 'asc' }
          }
        }
      });

      if (!report) {
        return error(res, '리포트를 찾을 수 없습니다.', 404, 'REPORT_NOT_FOUND');
      }

      return success(res, report, '리포트 조회 성공');
    } catch (err) {
      logger.error('Get AI report by id error:', { message: err.message });
      return error(res, '리포트 조회 중 오류가 발생했습니다.', 500, 'GET_REPORT_ERROR');
    }
  }

  /**
   * PUT /api/v1/ai-reports/:id/pin
   * 리포트 즐겨찾기 토글
   */
  async togglePin(req, res) {
    try {
      const userId = req.user.userId;
      const { id } = req.params;

      const student = await prisma.student.findUnique({
        where: { userId }
      });

      if (!student) {
        return error(res, '학생 프로필이 없습니다.', 404, 'STUDENT_NOT_FOUND');
      }

      const report = await prisma.aiReport.findFirst({
        where: {
          id,
          studentId: student.id
        }
      });

      if (!report) {
        return error(res, '리포트를 찾을 수 없습니다.', 404, 'REPORT_NOT_FOUND');
      }

      const updatedReport = await prisma.aiReport.update({
        where: { id },
        data: { isPinned: !report.isPinned }
      });

      return success(res, updatedReport, updatedReport.isPinned ? '즐겨찾기에 추가되었습니다.' : '즐겨찾기가 해제되었습니다.');
    } catch (err) {
      logger.error('Toggle pin error:', { message: err.message });
      return error(res, '즐겨찾기 변경 중 오류가 발생했습니다.', 500, 'TOGGLE_PIN_ERROR');
    }
  }

  /**
   * DELETE /api/v1/ai-reports/:id
   * 리포트 삭제
   */
  async deleteReport(req, res) {
    try {
      const userId = req.user.userId;
      const { id } = req.params;

      const student = await prisma.student.findUnique({
        where: { userId }
      });

      if (!student) {
        return error(res, '학생 프로필이 없습니다.', 404, 'STUDENT_NOT_FOUND');
      }

      const report = await prisma.aiReport.findFirst({
        where: {
          id,
          studentId: student.id
        }
      });

      if (!report) {
        return error(res, '리포트를 찾을 수 없습니다.', 404, 'REPORT_NOT_FOUND');
      }

      await prisma.aiReport.delete({
        where: { id }
      });

      return success(res, null, '리포트가 삭제되었습니다.');
    } catch (err) {
      logger.error('Delete report error:', { message: err.message });
      return error(res, '리포트 삭제 중 오류가 발생했습니다.', 500, 'DELETE_REPORT_ERROR');
    }
  }

  /**
   * POST /api/v1/ai-reports/:id/reanalyze
   * 리포트 재분석 (AI 분석 다시 실행)
   */
  async reanalyzeReport(req, res) {
    try {
      const userId = req.user.userId;
      const { id } = req.params;

      const student = await prisma.student.findUnique({
        where: { userId }
      });

      if (!student) {
        return error(res, '학생 프로필이 없습니다.', 404, 'STUDENT_NOT_FOUND');
      }

      const report = await prisma.aiReport.findFirst({
        where: {
          id,
          studentId: student.id
        },
        include: {
          university: true
        }
      });

      if (!report) {
        return error(res, '리포트를 찾을 수 없습니다.', 404, 'REPORT_NOT_FOUND');
      }

      // 상태를 processing으로 변경
      await prisma.aiReport.update({
        where: { id },
        data: { status: 'processing' }
      });

      // 대학 정보 구성
      const universityData = {
        universityName: report.university?.name || report.universityCode,
        department: report.department
      };

      // reportType 가져오기 (기존 리포트의 reportType 사용)
      const reportType = report.reportType || 'free';

      // 비동기로 AI 분석 재실행
      this.processAiAnalysis(id, userId, universityData, reportType);

      return success(res, { id, status: 'processing' }, 'AI 재분석이 시작되었습니다.');
    } catch (err) {
      logger.error('Reanalyze report error:', { message: err.message });
      return error(res, '리포트 재분석 중 오류가 발생했습니다.', 500, 'REANALYZE_REPORT_ERROR');
    }
  }

  /**
   * GET /api/v1/ai-reports/:id/pdf
   * PDF 다운로드 (Puppeteer로 실시간 생성)
   */
  async generatePdf(req, res) {
    try {
      const userId = req.user.userId;
      const { id } = req.params;
      const authToken = req.headers.authorization?.replace('Bearer ', '');

      const student = await prisma.student.findUnique({
        where: { userId },
        include: {
          user: {
            select: {
              id: true,
              name: true,
              nickname: true,
              role: true,
              email: true,
              profileImageUrl: true
            }
          }
        }
      });

      if (!student) {
        return error(res, '학생 프로필이 없습니다.', 404, 'STUDENT_NOT_FOUND');
      }

      // PDF 생성을 위한 사용자 정보 (라우터 가드 통과용)
      const userData = {
        id: student.user.id,
        name: student.user.name,
        nickname: student.user.nickname,
        role: student.user.role,
        email: student.user.email,
        profileImageUrl: student.user.profileImageUrl
      };

      const report = await prisma.aiReport.findFirst({
        where: {
          id,
          studentId: student.id
        }
      });

      if (!report) {
        return error(res, '리포트를 찾을 수 없습니다.', 404, 'REPORT_NOT_FOUND');
      }

      // 무료 버전은 PDF 다운로드 불가
      if (report.reportType === 'free') {
        return error(res, '유료 리포트만 PDF 다운로드가 가능합니다.', 403, 'FREE_REPORT_NO_PDF');
      }

      logger.info('PDF download requested:', { reportId: id, userId, pdfStatus: report.pdfStatus });

      // PDF가 이미 완료된 경우 → 바로 다운로드
      if (report.pdfStatus === 'completed' && report.pdfUrl) {
        try {
          const pdfBuffer = await pdfService.readPdfFile(report.pdfUrl);
          const fileName = `AI리포트_${report.universityName || 'report'}_${new Date().toISOString().slice(0, 10)}.pdf`;
          const encodedFileName = encodeURIComponent(fileName);

          res.setHeader('Content-Type', 'application/pdf');
          res.setHeader('Content-Disposition', `attachment; filename*=UTF-8''${encodedFileName}`);
          res.setHeader('Content-Length', pdfBuffer.length);
          return res.send(pdfBuffer);
        } catch (fileErr) {
          logger.error('PDF file read error, regenerating:', { message: fileErr.message });
          // 파일이 없으면 재생성
        }
      }

      // PDF 생성 중인 경우 → 상태 반환
      if (report.pdfStatus === 'generating') {
        return success(res, {
          status: 'generating',
          message: 'PDF 생성 중입니다. 완료되면 알림을 보내드립니다.'
        });
      }

      // PDF 생성 시작 (백그라운드)
      const baseUrl = process.env.FRONTEND_URL || 'http://localhost:5173';
      await pdfService.generatePdfInBackground(id, authToken, baseUrl, userData, userId);

      return success(res, {
        status: 'generating',
        message: 'PDF 생성이 시작되었습니다. 완료되면 알림을 보내드립니다.'
      });
    } catch (err) {
      logger.error('Generate PDF error:', { message: err.message, stack: err.stack });
      return error(res, 'PDF 생성 중 오류가 발생했습니다.', 500, 'GENERATE_PDF_ERROR');
    }
  }

  /**
   * GET /api/v1/ai-reports/:id/pdf-status
   * PDF 생성 상태 확인
   */
  async getPdfStatus(req, res) {
    try {
      const userId = req.user.userId;
      const { id } = req.params;

      const student = await prisma.student.findUnique({
        where: { userId }
      });

      if (!student) {
        return error(res, '학생 프로필이 없습니다.', 404, 'STUDENT_NOT_FOUND');
      }

      const report = await prisma.aiReport.findFirst({
        where: {
          id,
          studentId: student.id
        },
        select: {
          id: true,
          pdfStatus: true,
          pdfUrl: true,
          pdfGeneratedAt: true
        }
      });

      if (!report) {
        return error(res, '리포트를 찾을 수 없습니다.', 404, 'REPORT_NOT_FOUND');
      }

      return success(res, {
        status: report.pdfStatus || 'none',
        pdfUrl: report.pdfUrl,
        generatedAt: report.pdfGeneratedAt
      });
    } catch (err) {
      logger.error('Get PDF status error:', { message: err.message });
      return error(res, 'PDF 상태 조회 중 오류가 발생했습니다.', 500, 'PDF_STATUS_ERROR');
    }
  }

  /**
   * POST /api/v1/ai-reports/:id/chat
   * AI 챗봇 질문
   */
  async askChatbot(req, res) {
    try {
      const userId = req.user.userId;
      const { id } = req.params;
      const { question } = req.body;

      if (!question || question.trim().length === 0) {
        return error(res, '질문을 입력해주세요.', 400, 'QUESTION_REQUIRED');
      }

      // 질문 길이 제한 (1000자)
      if (question.trim().length > 1000) {
        return error(res, '질문은 1000자 이내로 입력해주세요.', 400, 'QUESTION_TOO_LONG');
      }

      const student = await prisma.student.findUnique({
        where: { userId }
      });

      if (!student) {
        return error(res, '학생 프로필이 없습니다.', 404, 'STUDENT_NOT_FOUND');
      }

      const report = await prisma.aiReport.findFirst({
        where: {
          id,
          studentId: student.id
        }
      });

      if (!report) {
        return error(res, '리포트를 찾을 수 없습니다.', 404, 'REPORT_NOT_FOUND');
      }

      if (report.reportType !== 'paid') {
        return error(res, '유료 리포트에서만 챗봇을 사용할 수 있습니다.', 403, 'PAID_ONLY');
      }

      // 기존 대화 내역 조회 (컨텍스트용 + 횟수 확인)
      const chatHistories = await prisma.aiChatHistory.findMany({
        where: { reportId: id },
        orderBy: { questionNumber: 'asc' }
      });

      if (chatHistories.length >= 10) {
        return error(res, '질문 횟수(10회)를 모두 사용했습니다.', 403, 'CHAT_LIMIT_EXCEEDED');
      }

      // 대학명 조회
      let universityName = null;
      if (report.universityCode) {
        const university = await prisma.university.findUnique({
          where: { code: report.universityCode },
          select: { name: true }
        });
        universityName = university?.name;
      }

      // 리포트 분석 데이터 구성
      const reportData = {
        universityName: universityName || report.universityCode,
        department: report.department,
        admissionType: report.admissionType,
        admissionCategory: report.admissionCategory,
        analysisData: {
          quantitativeAnalysis: report.quantitativeAnalysis,
          qualitativeAnalysis: report.qualitativeAnalysis,
          recommendation: report.recommendation
        }
      };

      let answer;
      let tokensUsed = 0;

      try {
        // Gemini AI 서비스 호출
        const result = await geminiService.generateChatResponse(
          reportData,
          chatHistories,
          question.trim()
        );

        answer = result.answer;
        tokensUsed = result.tokensUsed.total || 0;

        // 토큰 사용량 비동기 로깅
        geminiService.logAiRequest(userId, result.tokensUsed).catch(() => {});
      } catch (aiError) {
        logger.error('Gemini API error:', { message: aiError.message });

        // API 키 오류
        if (aiError.message.includes('API key')) {
          return error(res, 'AI 서비스 설정에 문제가 있습니다.', 500, 'AI_CONFIG_ERROR');
        }

        // Rate Limit 오류
        if (aiError.message.includes('429') || aiError.message.includes('quota')) {
          return error(res, '요청이 너무 많습니다. 잠시 후 다시 시도해주세요.', 429, 'AI_RATE_LIMIT');
        }

        // 기타 오류
        return error(res, 'AI 응답 생성 중 오류가 발생했습니다.', 500, 'AI_RESPONSE_ERROR');
      }

      const chat = await prisma.aiChatHistory.create({
        data: {
          reportId: id,
          studentId: student.id,
          question: question.trim(),
          answer,
          questionNumber: chatHistories.length + 1,
          tokensUsed
        }
      });

      return success(res, {
        chat,
        remainingQuestions: 10 - (chatHistories.length + 1)
      }, '답변이 생성되었습니다.');
    } catch (err) {
      logger.error('Ask chatbot error:', { message: err.message });
      return error(res, '챗봇 질문 중 오류가 발생했습니다.', 500, 'CHATBOT_ERROR');
    }
  }

  /**
   * GET /api/v1/ai-reports/:id/chat
   * 채팅 내역 조회
   */
  async getChatHistory(req, res) {
    try {
      const userId = req.user.userId;
      const { id } = req.params;

      const student = await prisma.student.findUnique({
        where: { userId }
      });

      if (!student) {
        return error(res, '학생 프로필이 없습니다.', 404, 'STUDENT_NOT_FOUND');
      }

      const report = await prisma.aiReport.findFirst({
        where: {
          id,
          studentId: student.id
        }
      });

      if (!report) {
        return error(res, '리포트를 찾을 수 없습니다.', 404, 'REPORT_NOT_FOUND');
      }

      const chatHistories = await prisma.aiChatHistory.findMany({
        where: { reportId: id },
        orderBy: { questionNumber: 'asc' }
      });

      return success(res, {
        chatHistories,
        remainingQuestions: 10 - chatHistories.length
      }, '채팅 내역 조회 성공');
    } catch (err) {
      logger.error('Get chat history error:', { message: err.message });
      return error(res, '채팅 내역 조회 중 오류가 발생했습니다.', 500, 'GET_CHAT_ERROR');
    }
  }

  /**
   * GET /api/v1/ai-reports/modify-status
   * 수정 가능 여부 확인 (유료 리포트의 경우 1회만 수정 가능)
   */
  async getModifyStatus(req, res) {
    try {
      const userId = req.user.userId;

      const student = await prisma.student.findUnique({
        where: { userId }
      });

      if (!student) {
        return error(res, '학생 프로필이 없습니다.', 404, 'STUDENT_NOT_FOUND');
      }

      // 가장 최근 유료 리포트 조회
      const latestPaidReport = await prisma.aiReport.findFirst({
        where: {
          studentId: student.id,
          reportType: 'paid'
        },
        orderBy: { createdAt: 'desc' }
      });

      if (!latestPaidReport) {
        // 유료 리포트가 없으면 수정 제한 없음
        return success(res, {
          canModify: true,
          modifyCount: 0,
          maxModifyCount: 1,
          hasPaidReport: false,
          message: '유료 리포트가 없습니다. 수정 제한이 없습니다.'
        }, '수정 상태 조회 성공');
      }

      const canModify = latestPaidReport.modifyCount < 1;

      return success(res, {
        canModify,
        modifyCount: latestPaidReport.modifyCount,
        maxModifyCount: 1,
        hasPaidReport: true,
        reportId: latestPaidReport.id,
        message: canModify
          ? '수정 가능합니다. (남은 수정 횟수: 1회)'
          : '수정 횟수를 모두 사용했습니다. 무료 버전만 제공됩니다.'
      }, '수정 상태 조회 성공');
    } catch (err) {
      logger.error('Get modify status error:', { message: err.message });
      return error(res, '수정 상태 조회 중 오류가 발생했습니다.', 500, 'GET_MODIFY_STATUS_ERROR');
    }
  }

  /**
   * GET /api/v1/ai-reports/:id/comparison
   * 모의지원자 비교 데이터 조회 (내 등수, 동점자 수, 총 인원)
   */
  async getComparison(req, res) {
    try {
      const userId = req.user.userId;
      const { id } = req.params;

      const student = await prisma.student.findUnique({
        where: { userId }
      });

      if (!student) {
        return error(res, '학생 프로필이 없습니다.', 404, 'STUDENT_NOT_FOUND');
      }

      // 현재 리포트 조회
      const report = await prisma.aiReport.findFirst({
        where: {
          id,
          studentId: student.id
        },
        include: {
          evaluationScores: true
        }
      });

      if (!report) {
        return error(res, '리포트를 찾을 수 없습니다.', 404, 'REPORT_NOT_FOUND');
      }

      // 현재 리포트의 환산점수
      const myEvalScore = report.evaluationScores?.[0];
      const myTotalScore = myEvalScore?.totalScore ? parseFloat(myEvalScore.totalScore) : 0;

      // 대학별 환산등급 계산 (gradeCalculation.service 사용)
      let myGrade = null;
      let gradeDetails = null;
      try {
        const gradeResult = await calculateStudentGradeForUniversity(
          student.id,
          report.universityName,
          report.admissionCategory, // 전형유형
          report.department
        );
        if (gradeResult) {
          myGrade = parseFloat(gradeResult.preciseGrade);
          gradeDetails = {
            score: gradeResult.score,
            academicScore: gradeResult.academicScore,
            yearDetails: gradeResult.yearDetails,
            reflectionInfo: gradeResult.reflectionInfo
          };
        }
      } catch (gradeError) {
        logger.warn('대학별 환산등급 계산 실패, 기본값 사용:', gradeError.message);
      }

      // 환산등급 계산 실패 시 fallback (단순 평균)
      if (myGrade === null) {
        const grades = await prisma.studentGrade.findMany({
          where: { studentId: student.id }
        });
        const validGrades = grades.filter(g => g.totalAverage != null);
        myGrade = validGrades.length > 0
          ? parseFloat((validGrades.reduce((acc, g) => acc + parseFloat(g.totalAverage), 0) / validGrades.length).toFixed(2))
          : null;
      }

      // 같은 대학/학과/전형으로 리포트를 돌린 모든 사용자 조회
      const allReportsForSameTarget = await prisma.aiReport.findMany({
        where: {
          universityCode: report.universityCode,
          department: report.department,
          admissionType: report.admissionType,
          admissionCategory: report.admissionCategory,
          status: 'completed'
        },
        include: {
          evaluationScores: {
            select: {
              totalScore: true
            }
          }
        }
      });

      // 모든 점수 추출 및 정렬 (내림차순)
      const allScores = allReportsForSameTarget
        .filter(r => r.evaluationScores?.[0]?.totalScore != null)
        .map(r => parseFloat(r.evaluationScores[0].totalScore))
        .sort((a, b) => b - a);

      const totalApplicants = allScores.length;

      if (totalApplicants === 0) {
        // 비교 대상이 없는 경우 (본인만 있거나 점수 데이터 없음)
        return success(res, {
          totalApplicants: 1,
          myRank: 1,
          tieCount: 0,
          percentile: 0,  // 상위 0% = 1등
          comparisonRank: '비교 대상 없음',
          passibilityRank: '비교 대상 없음',  // 하위 호환
          myScore: myTotalScore,
          myGrade
        }, '모의지원자 비교 데이터 조회 성공');
      }

      // 내 등수 계산 (같은 점수보다 높은 점수가 몇 개인지 + 1)
      const myRank = allScores.filter(score => score > myTotalScore).length + 1;

      // 동점자 수 계산 (본인 제외 - 나와 같은 점수인 다른 사람 수)
      const tieCount = Math.max(0, allScores.filter(score => score === myTotalScore).length - 1);

      // 상위 퍼센트 계산
      const percentile = Math.round((myRank / totalApplicants) * 100);
      // 모의지원자 대비 percentile 기반 등급 (AI 예측과 별개)
      const comparisonRank = (() => {
        if (percentile <= 20) return `원활 (상위 ${percentile}%)`;
        if (percentile <= 40) return `적정 (상위 ${percentile}%)`;
        if (percentile <= 70) return `가능 (상위 ${percentile}%)`;
        if (percentile <= 90) return `불안 (상위 ${percentile}%)`;
        return `위험 (상위 ${percentile}%)`;
      })();

      // 주의: 리포트의 passibilityRank는 AI가 예측한 합격률 기반이므로 여기서 업데이트하지 않음
      // getComparison은 모의지원자 대비 순위만 반환 (comparisonRank)

      return success(res, {
        totalApplicants,
        myRank,
        tieCount,
        percentile,
        comparisonRank,  // 모의지원자 대비 순위 (프론트에서 별도 표시용)
        passibilityRank: comparisonRank,  // 하위 호환성 유지
        myScore: myTotalScore,
        myGrade,  // 대학별 환산등급
        gradeDetails  // 환산 상세 정보 (score, academicScore, yearDetails, reflectionInfo)
      }, '모의지원자 비교 데이터 조회 성공');
    } catch (err) {
      logger.error('Get comparison error:', { message: err.message });
      return error(res, '모의지원자 비교 조회 중 오류가 발생했습니다.', 500, 'GET_COMPARISON_ERROR');
    }
  }

  /**
   * POST /api/v1/ai-reports/use-modify
   * 수정 횟수 사용 (생활기록부/성적 수정 시 호출)
   */
  async useModifyCount(req, res) {
    try {
      const userId = req.user.userId;

      const student = await prisma.student.findUnique({
        where: { userId }
      });

      if (!student) {
        return error(res, '학생 프로필이 없습니다.', 404, 'STUDENT_NOT_FOUND');
      }

      // 가장 최근 유료 리포트 조회
      const latestPaidReport = await prisma.aiReport.findFirst({
        where: {
          studentId: student.id,
          reportType: 'paid'
        },
        orderBy: { createdAt: 'desc' }
      });

      if (!latestPaidReport) {
        // 유료 리포트가 없으면 수정 횟수 차감 불필요
        return success(res, {
          used: false,
          message: '유료 리포트가 없어 수정 횟수 차감이 필요하지 않습니다.'
        }, '처리 완료');
      }

      if (latestPaidReport.modifyCount >= 1) {
        return error(res, '수정 횟수를 모두 사용했습니다. 이후 분석은 무료 버전만 제공됩니다.', 403, 'MODIFY_LIMIT_EXCEEDED');
      }

      // 수정 횟수 증가
      await prisma.aiReport.update({
        where: { id: latestPaidReport.id },
        data: { modifyCount: latestPaidReport.modifyCount + 1 }
      });

      return success(res, {
        used: true,
        modifyCount: latestPaidReport.modifyCount + 1,
        maxModifyCount: 1,
        remainingModifyCount: 0,
        message: '수정 횟수가 차감되었습니다. 이후 분석은 무료 버전만 제공됩니다.'
      }, '수정 횟수 사용 완료');
    } catch (err) {
      logger.error('Use modify count error:', { message: err.message });
      return error(res, '수정 횟수 사용 중 오류가 발생했습니다.', 500, 'USE_MODIFY_ERROR');
    }
  }

  /**
   * GET /api/v1/ai-reports/:id/full-data
   * 리포트 전체 데이터 조회 (Part1-Part5용 통합 API)
   */
  async getFullReportData(req, res) {
    try {
      const userId = req.user.userId;
      const { id } = req.params;

      const student = await prisma.student.findUnique({
        where: { userId },
        include: { user: true }
      });

      if (!student) {
        return error(res, '학생 프로필이 없습니다.', 404, 'STUDENT_NOT_FOUND');
      }

      logger.debug('[getFullReportData] Student:', { userId, studentId: student.id, name: student.user?.name });

      // 리포트 기본 정보 조회
      const report = await prisma.aiReport.findFirst({
        where: {
          id,
          studentId: student.id
        },
        include: {
          evaluationScores: true,
          subjectCompetencyScores: {
            orderBy: { subjectName: 'asc' }
          },
          chatHistories: {
            orderBy: { questionNumber: 'asc' }
          }
        }
      });

      if (!report) {
        return error(res, '리포트를 찾을 수 없습니다.', 404, 'REPORT_NOT_FOUND');
      }

      // 모의지원자 비교 데이터 계산
      const myEvalScore = report.evaluationScores?.[0];
      const myTotalScore = myEvalScore?.totalScore ? parseFloat(myEvalScore.totalScore) : 0;

      const allReportsForSameTarget = await prisma.aiReport.findMany({
        where: {
          universityCode: report.universityCode,
          department: report.department,
          admissionType: report.admissionType,
          admissionCategory: report.admissionCategory,
          status: 'completed'
        },
        include: {
          evaluationScores: {
            select: {
              totalScore: true,
              academicScore: true,
              careerScore: true,
              communityScore: true
            }
          }
        }
      });

      const allScores = allReportsForSameTarget
        .filter(r => r.evaluationScores?.[0]?.totalScore != null)
        .map(r => parseFloat(r.evaluationScores[0].totalScore))
        .sort((a, b) => b - a);

      const totalApplicants = allScores.length || 1;
      const myRank = allScores.filter(score => score > myTotalScore).length + 1;
      // 동점자 수 계산 (본인 제외 - 나와 같은 점수인 다른 사람 수)
      const tieCount = Math.max(0, allScores.filter(score => score === myTotalScore).length - 1);
      const percentile = Math.round((myRank / totalApplicants) * 100);

      // 현재 모의지원자 평균 생기부 점수 계산
      const applicantsWithScores = allReportsForSameTarget.filter(r => r.evaluationScores?.[0]);
      const currentApplicantAvgScore = applicantsWithScores.length > 0 ? (() => {
        const academic = Math.round(applicantsWithScores.reduce((sum, r) => sum + (parseFloat(r.evaluationScores[0].academicScore) || 0), 0) / applicantsWithScores.length);
        const career = Math.round(applicantsWithScores.reduce((sum, r) => sum + (parseFloat(r.evaluationScores[0].careerScore) || 0), 0) / applicantsWithScores.length);
        const community = Math.round(applicantsWithScores.reduce((sum, r) => sum + (parseFloat(r.evaluationScores[0].communityScore) || 0), 0) / applicantsWithScores.length);
        const total = academic + career + community;  // 합산 (300점 만점)
        return {
          total,
          average: Math.round(total / 3),  // 평균 (100점 만점)
          academic,
          career,
          community
        };
      })() : null;

      // 경쟁자 정보 구성 (Part5용)
      // 각 경쟁자의 다른 지원 대학 정보 조회를 위한 studentIds
      const competitorStudentIds = allReportsForSameTarget
        .filter(r => r.evaluationScores?.[0]?.totalScore != null)
        .map(r => r.studentId);

      // 각 경쟁자의 다른 지원 대학 목록 조회
      const otherApplicationsMap = {};
      if (competitorStudentIds.length > 0) {
        const otherReports = await prisma.aiReport.findMany({
          where: {
            studentId: { in: competitorStudentIds },
            status: 'completed',
            NOT: {
              AND: [
                { universityCode: report.universityCode },
                { department: report.department },
                { admissionType: report.admissionType }
              ]
            }
          },
          select: {
            studentId: true,
            universityName: true,
            department: true
          }
        });

        // studentId별로 그룹화
        otherReports.forEach(r => {
          if (!otherApplicationsMap[r.studentId]) {
            otherApplicationsMap[r.studentId] = [];
          }
          otherApplicationsMap[r.studentId].push({
            universityName: r.universityName,
            department: r.department
          });
        });
      }

      // 대학 정보 조회 (커트라인용)
      const university = await prisma.university.findUnique({
        where: { code: report.universityCode },
        include: {
          departments: {
            where: { name: report.department }
          }
        }
      });

      // 디버그 로그
      logger.debug('Cutline lookup:', {
        universityCode: report.universityCode,
        department: report.department,
        admissionType: report.admissionType,
        admissionCategory: report.admissionCategory,
        universityFound: !!university,
        universityId: university?.id,
        departmentsCount: university?.departments?.length || 0,
        departmentId: university?.departments?.[0]?.id
      });

      // 학생 관련 데이터 조회
      const [grades, subjectScores, activities, subjectPerformances, records, awards, certifications, readingRecords, cutline, previousAdmittedAvg] = await Promise.all([
        prisma.studentGrade.findMany({
          where: { studentId: student.id },
          orderBy: { semester: 'asc' }
        }),
        prisma.studentSubjectScore.findMany({
          where: { studentId: student.id },
          orderBy: [{ year: 'asc' }, { semester: 'asc' }]
        }),
        prisma.studentActivity.findMany({
          where: { studentId: student.id },
          orderBy: [{ year: 'asc' }, { semester: 'asc' }]
        }),
        prisma.studentSubjectPerformance.findMany({
          where: { studentId: student.id },
          orderBy: [{ year: 'asc' }, { semester: 'asc' }]
        }),
        prisma.studentRecord.findMany({
          where: { studentId: student.id },
          orderBy: { year: 'asc' }
        }),
        prisma.studentAward.findMany({
          where: { studentId: student.id },
          orderBy: [{ year: 'asc' }, { awardDate: 'asc' }]
        }),
        prisma.studentCertification.findMany({
          where: { studentId: student.id },
          orderBy: { acquisitionDate: 'asc' }
        }),
        prisma.studentReadingRecord.findMany({
          where: { studentId: student.id },
          orderBy: [{ year: 'asc' }]
        }),
        // 전년도 커트라인 데이터 조회
        // cutline: admissionCategory = 수시/정시 구분, admissionType = 전형명
        // report: admissionType = 수시/정시 구분, admissionCategory = 전형유형
        university && university.departments?.[0] ? prisma.cutline.findFirst({
          where: {
            universityId: university.id,
            departmentId: university.departments[0].id,
            admissionCategory: report.admissionType  // 'early' 또는 'regular'
          },
          orderBy: { year: 'desc' }
        }) : Promise.resolve(null),
        // 전년도 합격생 평균 생기부 점수 조회
        university ? prisma.admittedStudentRecord.aggregate({
          where: {
            universityId: university.id,
            ...(university.departments?.[0] && { departmentId: university.departments[0].id }),
            admissionCategory: report.admissionType  // 'early' 또는 'regular'
          },
          _avg: {
            academicScore: true,
            careerScore: true,
            communityScore: true,
            totalScore: true
          },
          _count: { id: true }
        }) : Promise.resolve(null)
      ]);

      // grades, subjectScores 조회 결과 로깅
      logger.debug('[getFullReportData] Data counts:', {
        gradesCount: grades.length,
        subjectScoresCount: subjectScores.length,
        sampleGrade: grades[0]?.semester,
        sampleSubjectScore: subjectScores[0]?.subjectName
      });

      // cutline 조회 결과 로깅
      logger.debug('Cutline result:', {
        cutlineFound: !!cutline,
        cutlineYear: cutline?.year,
        maxScore: cutline?.maxScore,
        avgScore: cutline?.avgScore,
        minScore: cutline?.minScore
      });

      // 경쟁자 정보 필터링 (Part5용)
      const stageType = getEffectiveStageType(cutline);
      const avgScore = cutline?.avgScore ? parseFloat(cutline.avgScore) : null;
      const practicalRatio = cutline?.practicalExamRatio ? parseFloat(cutline.practicalExamRatio) : 0;

      // 경쟁자 배열 생성 (점수 내림차순 정렬)
      const rawCompetitors = allReportsForSameTarget
        .filter(r => r.evaluationScores?.[0]?.totalScore != null)
        .map(r => {
          const evalScore = r.evaluationScores[0];
          const academicScore = parseFloat(evalScore.academicScore || 0);
          const totalScore = parseFloat(evalScore.totalScore || 0);

          // 허수 판정 (SINGLE_STAGE + avgScore 있을 때만)
          let isDummy = false;
          let theoreticalMaxScore = null;
          if (stageType === STAGE_TYPES.SINGLE_STAGE && avgScore) {
            const dummyResult = calculateDummyStatus(academicScore, practicalRatio, avgScore);
            isDummy = dummyResult.isDummy;
            theoreticalMaxScore = dummyResult.theoreticalMaxScore;
          }

          return {
            studentId: r.studentId,
            reportId: r.id,
            nickname: `지원자`,  // 익명화
            totalScore,
            academicScore,
            careerScore: parseFloat(evalScore.careerScore || 0),
            communityScore: parseFloat(evalScore.communityScore || 0),
            otherApplications: otherApplicationsMap[r.studentId] || [],
            isDummy,
            theoreticalMaxScore
          };
        })
        .sort((a, b) => b.totalScore - a.totalScore);

      // 경쟁자 정보 가시성 필터링 적용
      const filteredCompetitors = filterCompetitorInfo(rawCompetitors, stageType, student.id);

      // ======= 성적 분포 계산 (Part5 성적 분포 심화 그래프용) =======
      // 등급 구간 정의: 세분화된 10개 구간
      const gradeRanges = [
        { min: 1.0, max: 1.3, label: '1.0~1.3등급' },
        { min: 1.4, max: 1.6, label: '1.4~1.6등급' },
        { min: 1.7, max: 1.9, label: '1.7~1.9등급' },
        { min: 2.0, max: 2.3, label: '2.0~2.3등급' },
        { min: 2.4, max: 2.9, label: '2.4~2.9등급' },
        { min: 3.0, max: 3.9, label: '3.0~3.9등급' },
        { min: 4.0, max: 5.0, label: '4.0~5.0등급' },
        { min: 5.1, max: 6.0, label: '5.1~6.0등급' },
        { min: 6.1, max: 7.0, label: '6.1~7.0등급' },
        { min: 7.1, max: 9.0, label: '7.1~9.0등급' }
      ];

      // 나의 대학별 환산등급 계산
      let myAvgGrade = null;
      let myGradeDetails = null;
      try {
        const gradeResult = await calculateStudentGradeForUniversity(
          student.id,
          report.universityName,
          report.admissionCategory,
          report.department
        );
        if (gradeResult && gradeResult.preciseGrade) {
          myAvgGrade = parseFloat(gradeResult.preciseGrade);
          myGradeDetails = {
            score: gradeResult.score,
            academicScore: gradeResult.academicScore,
            yearDetails: gradeResult.yearDetails,
            reflectionInfo: gradeResult.reflectionInfo
          };
        }
      } catch (gradeError) {
        logger.warn('대학별 환산등급 계산 실패 (gradeDistribution):', gradeError.message);
      }

      // 환산등급 계산 실패 시 fallback (단순 평균)
      if (myAvgGrade === null) {
        const myGradesWithLevel = subjectScores.filter(s => s.gradeLevel != null);
        myAvgGrade = myGradesWithLevel.length > 0
          ? myGradesWithLevel.reduce((sum, s) => sum + s.gradeLevel, 0) / myGradesWithLevel.length
          : null;
      }

      // 경쟁자들의 평균 등급 조회
      const competitorStudentIdsForGrade = rawCompetitors
        .filter(c => c.studentId !== student.id)
        .map(c => c.studentId);

      let competitorAvgGrades = [];
      const gradeByStudent = {}; // 학생별 평균 등급 (competitor에 병합용)
      if (competitorStudentIdsForGrade.length > 0) {
        const competitorGrades = await prisma.studentSubjectScore.findMany({
          where: {
            studentId: { in: competitorStudentIdsForGrade },
            gradeLevel: { not: null }
          },
          select: { studentId: true, gradeLevel: true }
        });

        // 학생별 평균 등급 계산
        competitorGrades.forEach(g => {
          if (!gradeByStudent[g.studentId]) {
            gradeByStudent[g.studentId] = { sum: 0, count: 0 };
          }
          gradeByStudent[g.studentId].sum += g.gradeLevel;
          gradeByStudent[g.studentId].count += 1;
        });

        competitorAvgGrades = Object.values(gradeByStudent)
          .filter(g => g.count > 0)
          .map(g => g.sum / g.count);
      }

      // 경쟁자들에게 내신 등급 정보 추가 (수시 테이블용)
      filteredCompetitors.forEach(c => {
        if (c.studentId === student.id) {
          c.avgGrade = myAvgGrade; // 본인의 내신 등급
        } else if (gradeByStudent[c.studentId]) {
          const g = gradeByStudent[c.studentId];
          c.avgGrade = g.count > 0 ? g.sum / g.count : null;
        } else {
          c.avgGrade = null;
        }
      });

      // 나의 등급도 분포에 포함
      const allGrades = myAvgGrade != null ? [...competitorAvgGrades, myAvgGrade] : competitorAvgGrades;

      // 등급 구간별 분포 계산
      const gradeDistribution = gradeRanges.map(range => ({
        ...range,
        count: allGrades.filter(g => g >= range.min && g <= range.max).length
      }));

      // 나의 등급이 속한 구간 인덱스 (0-based)
      const myGradeRangeIndex = myAvgGrade != null
        ? gradeRanges.findIndex(r => myAvgGrade >= r.min && myAvgGrade <= r.max)
        : -1;

      // 전년도 합격선 구간 (cutline 데이터 활용)
      const cutlineAvg = cutline?.avgScore ? parseFloat(cutline.avgScore) : null;
      const cutlineGradeRangeIndices = [];
      if (cutlineAvg != null) {
        // avgScore를 등급으로 변환 (가정: avgScore가 등급 형식이면 그대로 사용)
        // 실제로는 점수→등급 변환 로직 필요할 수 있음
        const cutlineGradeIndex = gradeRanges.findIndex(r => cutlineAvg >= r.min && cutlineAvg <= r.max);
        if (cutlineGradeIndex >= 0) {
          cutlineGradeRangeIndices.push(cutlineGradeIndex);
          // 인접 구간도 포함 (합격선 범위)
          if (cutlineGradeIndex > 0) cutlineGradeRangeIndices.push(cutlineGradeIndex - 1);
          if (cutlineGradeIndex < gradeRanges.length - 1) cutlineGradeRangeIndices.push(cutlineGradeIndex + 1);
        }
      }

      const gradeDistributionResult = {
        labels: gradeRanges.map(r => r.label),
        distribution: gradeDistribution.map(d => d.count),
        myGrade: myAvgGrade != null ? parseFloat(myAvgGrade.toFixed(2)) : null,
        myGradeRangeIndex,
        cutlineGradeRangeIndices,
        totalApplicants: allGrades.length,
        gradeDetails: myGradeDetails  // 대학별 환산 상세 정보
      };

      // 활동 데이터를 유형별로 분류 (description을 summary로 매핑)
      const mapActivityWithSummary = (a) => ({
        ...a,
        summary: a.description || a.content || ''  // description을 summary로 매핑
      });
      const activitiesByType = {
        autonomous: activities.filter(a => a.activityType === 'autonomous').map(mapActivityWithSummary),
        career: activities.filter(a => a.activityType === 'career').map(mapActivityWithSummary),
        club: activities.filter(a => a.activityType === 'club').map(mapActivityWithSummary),
        volunteer: activities.filter(a => a.activityType === 'volunteer').map(mapActivityWithSummary)
      };

      // 봉사활동 총 시간 계산
      const volunteerTotalHours = activitiesByType.volunteer.reduce(
        (sum, v) => sum + (v.activityHours || 0), 0
      );

      // Part4 1단계: 과목별 세특 기록과 역량 해석용 통합 데이터 생성
      // subjectPerformances(세특) + subjectScores(성적) + subjectCompetencyScores(역량) 결합
      const subjectCompetencyMap = {};
      (report.subjectCompetencyScores || []).forEach(sc => {
        // 원본 키 저장
        subjectCompetencyMap[sc.subjectName] = sc;
        // "X학년 과목명" 형식에서 과목명만 추출하여 추가 키 생성
        const yearMatch = sc.subjectName?.match(/^\d학년\s*(.+)$/);
        if (yearMatch) {
          subjectCompetencyMap[yearMatch[1]] = sc;  // 과목명만 키로 추가
        }
        // "학년-학기_과목명" 형식도 추가 (예: "1_국어", "1-1_국어")
        if (sc.semester && sc.subjectName) {
          const pureSubject = yearMatch ? yearMatch[1] : sc.subjectName;
          subjectCompetencyMap[`${sc.semester}_${pureSubject}`] = sc;
        }
      });

      // 점수를 ○/△/× 기호로 변환 (70점 이상 우수, 40~69점 양호, 40점 미만 미흡)
      const scoreToSymbol = (score) => {
        if (score === null || score === undefined) return '-';
        if (score >= 70) return '○';  // 우수
        if (score >= 40) return '△';  // 양호
        return '×';  // 미흡
      };

      // 세특 요약 생성 (첫 100자)
      const truncateSummary = (text, maxLength = 100) => {
        if (!text) return '';
        return text.length > maxLength ? text.substring(0, maxLength) + '...' : text;
      };

      const subjectPerformancesWithDetails = subjectPerformances.map(perf => {
        // 같은 학년/학기/과목의 성적 데이터 찾기
        // 세특의 semester가 null이면 학년만 비교 (같은 학년의 첫 번째 학기 성적 사용)
        const matchingScore = subjectScores.find(
          ss => ss.year === perf.year &&
                (perf.semester === null || ss.semester === perf.semester) &&
                (ss.subjectName === perf.subject || ss.subjectName?.includes(perf.subject) || perf.subject?.includes(ss.subjectName))
        );
        // 역량 점수 찾기 (여러 키 형식 시도)
        const competencyScore =
          subjectCompetencyMap[perf.subject] ||  // 과목명만
          subjectCompetencyMap[`${perf.year}학년 ${perf.subject}`] ||  // "1학년 국어" 형식
          subjectCompetencyMap[`${perf.year}학년_${perf.subject}`] ||  // "1학년_국어" 형식
          subjectCompetencyMap[`${perf.year}-${perf.semester || 1}_${perf.subject}`];  // "1-1_국어" 형식

        return {
          id: perf.id,
          semester: `${perf.year}-${perf.semester || 1}`,  // "1-1" 형식
          subject: perf.subject,
          grade: matchingScore?.achievementLevel || '-',  // A, B, C, D, E
          scores: matchingScore
            ? `${matchingScore.rawScore || '-'} / ${matchingScore.subjectAverage ? parseFloat(matchingScore.subjectAverage).toFixed(0) : '-'} / ${matchingScore.totalStudents || '-'}`
            : '- / - / -',
          rank: matchingScore?.gradeLevel || '-',  // 등급 (1-9)
          // AI 생성 요약 우선 사용, 없으면 원문 truncate
          summary: competencyScore?.summary || truncateSummary(perf.performanceDetails),
          // 역량 기호 (점수 기반)
          academic: competencyScore ? scoreToSymbol(competencyScore.academicScore) : '-',
          career: competencyScore ? scoreToSymbol(competencyScore.careerScore) : '-',
          community: competencyScore ? scoreToSymbol(competencyScore.communityScore) : '-',
          comment: competencyScore?.analysisComment || ''
        };
      });

      // 무료/유료에 따른 데이터 필터링
      const isPaid = report.reportType === 'paid';

      const responseData = {
        // 학생 정보
        student: {
          id: student.id,
          name: student.user?.name || '학생'
        },
        // 기본 리포트 정보
        report: {
          id: report.id,
          universityCode: report.universityCode,
          universityName: report.universityName,
          department: report.department,
          admissionType: report.admissionType,
          admissionCategory: report.admissionCategory,
          reportType: report.reportType,
          status: report.status,
          // DEBUG: coreCompetencies 데이터 확인
          _debug_coreCompetencies: report.qualitativeAnalysis?.coreCompetencies,
          passibilityRank: (() => {
            // 기존 값이 NaN 포함하거나 없으면 percentile 기반으로 재계산
            // percentile = 상위 X% (낮을수록 좋음)
            if (!report.passibilityRank || report.passibilityRank.includes('NaN')) {
              const prob = 100 - percentile; // 합격 확률로 변환
              if (percentile <= 20) return `원활 (상위 ${percentile}%)`;
              if (percentile <= 40) return `적정 (상위 ${percentile}%)`;
              if (percentile <= 70) return `가능 (상위 ${percentile}%)`;
              if (percentile <= 90) return `불안 (상위 ${percentile}%)`;
              return `위험 (상위 ${percentile}%)`;
            }
            return report.passibilityRank;
          })(),
          quantitativeAnalysis: report.quantitativeAnalysis,
          qualitativeAnalysis: report.qualitativeAnalysis,
          recommendation: report.recommendation,
          createdAt: report.createdAt,
          expiresAt: report.expiresAt
        },

        // Part1: 통합평가
        evaluationScore: myEvalScore ? (() => {
          const academic = parseFloat(myEvalScore.academicScore) || 0;
          const career = parseFloat(myEvalScore.careerScore) || 0;
          const community = parseFloat(myEvalScore.communityScore) || 0;
          const total = academic + career + community;  // 합산 (300점 만점)
          const average = Math.round(total / 3);        // 평균 (100점 만점)
          return {
            academicScore: academic,
            careerScore: career,
            communityScore: community,
            totalScore: total,
            averageScore: average,
            studentType: myEvalScore.studentType,
            admissionZone: myEvalScore.admissionZone,
            // 레이더 차트용 세부 역량 점수 (6개 항목)
            gradeScore: myEvalScore.gradeScore,
            majorScore: myEvalScore.majorScore,
            attendanceScore: myEvalScore.attendanceScore,
            creativeActivityScore: myEvalScore.creativeActivityScore,
            leadershipScore: myEvalScore.leadershipScore,
            subjectPerformanceScore: myEvalScore.subjectPerformanceScore
          };
        })() : null,
        comparison: {
          myRank,
          totalApplicants,
          tieCount,
          percentile,
          passibilityRank: (() => {
            // 본인만 지원한 경우 비교 불가
            if (totalApplicants <= 1) return '비교 대상 없음';
            if (percentile <= 20) return `원활 (상위 ${percentile}%)`;
            if (percentile <= 40) return `적정 (상위 ${percentile}%)`;
            if (percentile <= 70) return `가능 (상위 ${percentile}%)`;
            if (percentile <= 90) return `불안 (상위 ${percentile}%)`;
            return `위험 (상위 ${percentile}%)`;
          })(),
          myScore: myTotalScore,
          // 대학별 환산등급 사용 (gradeDistribution에서 계산된 값)
          myGrade: myAvgGrade != null ? parseFloat(myAvgGrade.toFixed(2)) : null,
          gradeDetails: myGradeDetails,  // 환산 상세 정보
          // 현재 모의지원자 평균 생기부 점수
          currentApplicantAvgScore
        },
        // 전년도 합격생 커트라인 데이터
        previousYear: cutline ? {
          year: cutline.year,
          maxScore: cutline.maxScore ? parseFloat(cutline.maxScore) : null,
          avgScore: cutline.avgScore ? parseFloat(cutline.avgScore) : null,
          minScore: cutline.minScore ? parseFloat(cutline.minScore) : null,
          // 최저 점수 라벨용 퍼센트 추출 (예: "70%", "80%" 등)
          minScorePercent: cutline.remarks?.match(/(\d+)%/)?.[1] || null,
          competitionRatio: cutline.competitionRatio ? parseFloat(cutline.competitionRatio) : null,
          admissionQuota: cutline.admissionQuota
        } : null,
        // 전년도 합격생 평균 생기부 점수 (300점 만점)
        // DB에 데이터가 있으면 사용, 없으면 AI가 생성한 데이터 사용
        previousAdmittedAvgScore: previousAdmittedAvg && previousAdmittedAvg._count.id > 0 ? (() => {
          const academic = previousAdmittedAvg._avg.academicScore ? Math.round(parseFloat(previousAdmittedAvg._avg.academicScore)) : 0;
          const career = previousAdmittedAvg._avg.careerScore ? Math.round(parseFloat(previousAdmittedAvg._avg.careerScore)) : 0;
          const community = previousAdmittedAvg._avg.communityScore ? Math.round(parseFloat(previousAdmittedAvg._avg.communityScore)) : 0;
          const total = academic + career + community;  // 합산 (300점 만점)
          return {
            count: previousAdmittedAvg._count.id,
            total,
            average: Math.round(total / 3),  // 평균 (100점 만점)
            academic,
            career,
            community
          };
        })() : (report.recommendation?.previousYearAccepted ? (() => {
          // AI가 생성한 전년도 합격생 점수 사용
          const ai = report.recommendation.previousYearAccepted;
          const academic = ai.academicCompetency || 0;
          const career = ai.careerCompetency || 0;
          const community = ai.communityCompetency || 0;
          const total = academic + career + community;  // 합산 (300점 만점)
          return {
            count: 0, // AI 생성 데이터임을 표시
            total,
            average: Math.round(total / 3),  // 평균 (100점 만점)
            academic,
            career,
            community,
            isAiGenerated: true
          };
        })() : null),
        awards,
        volunteer: {
          totalHours: volunteerTotalHours,
          records: activitiesByType.volunteer
        },

        // Part2: 과목분석 (무료/유료 모두 제공)
        grades,
        subjectScores,
        // 전공연계 권장 과목 (저장된 데이터 우선, 없으면 동적 계산)
        recommendedSubjects: (() => {
          // 저장된 데이터가 있으면 사용
          if (report.part2Data?.majorRelevance) {
            const saved = report.part2Data.majorRelevance;
            return {
              core: Array.isArray(saved.coreSubjects) ? saved.coreSubjects.join(', ') : '',
              recommended: Array.isArray(saved.recommendedSubjects) ? saved.recommendedSubjects.join(', ') : '',
              category: saved.category,
              descriptions: saved.descriptions
            };
          }
          // 폴백: 동적 계산 (구버전 리포트 호환)
          const majorSubjects = getMajorSubjects(report.department);
          return {
            core: majorSubjects.coreSubjects.join(', '),
            recommended: majorSubjects.recommendedSubjects.join(', '),
            category: majorSubjects.category,
            descriptions: majorSubjects.descriptions
          };
        })(),
        // 전공연계 과목 이수 현황 (저장된 데이터 우선, 없으면 동적 계산)
        majorTrackStatus: (() => {
          // 저장된 데이터가 있으면 사용 (리포트 생성 시점 고정)
          if (report.part2Data?.majorTrackStatus && Array.isArray(report.part2Data.majorTrackStatus)) {
            return report.part2Data.majorTrackStatus;
          }
          // 폴백: 동적 계산 (구버전 리포트 호환)
          const majorSubjects = getMajorSubjects(report.department);
          // 분류용: coreSubjectsForClassification 사용 (사회는 권장과목이 우선)
          const coreSet = new Set(majorSubjects.coreSubjectsForClassification);
          const recommendedSet = new Set(majorSubjects.recommendedSubjects);

          return subjectScores.filter(score => {
            const group = getSubjectGroup(score.subjectName);
            return group && (coreSet.has(group) || recommendedSet.has(group));
          }).map(score => {
            const group = getSubjectGroup(score.subjectName);
            let importance = '보조';
            if (coreSet.has(group)) importance = '핵심';
            else if (recommendedSet.has(group)) importance = '권장';

            return {
              grade: score.year,
              semester: score.semester,
              subjectName: score.subjectName,
              importance,
              units: score.credits ? parseFloat(score.credits) : null,
              rank: score.gradeLevel,
              achievement: score.achievementLevel,
              interpretation: getSubjectInterpretation(score.subjectName),
              subjectGroup: group
            };
          });
        })(),
        // 전공연계 과목 이수 현황 통계 (저장된 데이터 우선)
        subjectCompletion: (() => {
          // 저장된 데이터가 있으면 사용
          if (report.part2Data?.subjectCompletion) {
            return report.part2Data.subjectCompletion;
          }
          // 폴백: 동적 계산 (구버전 리포트 호환)
          const majorSubjects = getMajorSubjects(report.department);
          // 분류용: coreSubjectsForClassification 사용 (사회는 권장과목이 우선)
          const coreSet = new Set(majorSubjects.coreSubjectsForClassification);
          const recommendedSet = new Set(majorSubjects.recommendedSubjects);

          const majorRelatedSubjects = subjectScores.filter(score => {
            const group = getSubjectGroup(score.subjectName);
            return group && (coreSet.has(group) || recommendedSet.has(group));
          });

          const subjectsWithGrade = majorRelatedSubjects.filter(s => s.gradeLevel != null);
          const avgGrade = subjectsWithGrade.length > 0
            ? (subjectsWithGrade.reduce((sum, s) => sum + s.gradeLevel, 0) / subjectsWithGrade.length).toFixed(1)
            : null;

          return {
            department: report.department,
            subjectCount: `${majorRelatedSubjects.length}`,
            averageGrade: avgGrade
          };
        })(),
        // 과목별 분석 포인트
        analysisPoints: report.part2Data?.analysisPoint || null,
        // Part2 컨설턴트 코멘트 (totalReview)
        part2TotalReview: report.part2Data?.totalReview || null,

        // Part3-5: 유료만 제공
        ...(isPaid ? {
          // Part3: 활동분석
          activities: activitiesByType,
          // 자율활동 유형 분석 (AI 분석 결과)
          autonomousActivityAnalysis: report.qualitativeAnalysis?.autonomousActivityAnalysis || null,
          // 동아리활동 분석 (AI 분석 결과)
          clubActivityAnalysis: report.qualitativeAnalysis?.clubActivityAnalysis || null,
          // 진로활동 분석 (AI 분석 결과)
          careerActivityAnalysis: report.qualitativeAnalysis?.careerActivityAnalysis || null,

          // Part4: 세특/행동분석 (통합 데이터)
          subjectPerformances: subjectPerformancesWithDetails,
          subjectCompetencyScores: report.subjectCompetencyScores || [],
          // 과목별 역량 점수 종합 평균
          subjectCompetencySummary: (() => {
            const scores = report.subjectCompetencyScores || [];
            if (scores.length === 0) return { academic: null, career: null, community: null };

            const calcAvg = (key) => {
              const values = scores.map(s => s[key]).filter(v => v !== null && v !== undefined);
              if (values.length === 0) return null;
              return parseFloat((values.reduce((a, b) => a + b, 0) / values.length).toFixed(1));
            };

            return {
              academic: calcAvg('academicScore'),
              career: calcAvg('careerScore'),
              community: calcAvg('communityScore')
            };
          })(),
          // Part4 3단계: 세특 비판적 컨설팅
          subjectPerformanceConsulting: report.qualitativeAnalysis?.subjectPerformanceConsulting || null,
          // Part4 4단계: 세특 기록 작성 가이드
          subjectWritingGuide: report.qualitativeAnalysis?.subjectWritingGuide || null,
          // Part4 행동유형 종합 진단: 독서추천
          bookRecommendations: report.qualitativeAnalysis?.bookRecommendations || null,
          // Part4 행동유형 종합 진단: 행동유형 진단
          behavioralDiagnosis: report.qualitativeAnalysis?.behavioralDiagnosis || null,
          // Part4 행동유형 종합 진단: 총평 섹션
          overallEvaluationSection: report.qualitativeAnalysis?.overallEvaluationSection || null,
          records,
          readingRecords,

          // 평가 등급 필드 (무결점, 우수, 양호, 보완필요)
          evaluationGrades: {
            attendanceGrade: report.qualitativeAnalysis?.attendanceGrade || null,
            leadershipGrade: report.qualitativeAnalysis?.leadershipGrade || null,
            autonomousActivityGrade: report.qualitativeAnalysis?.autonomousActivityGrade || null,
            clubActivityGrade: report.qualitativeAnalysis?.clubActivityGrade || null,
            careerActivityGrade: report.qualitativeAnalysis?.careerActivityGrade || null,
            specialAbilityGrade: report.qualitativeAnalysis?.specialAbilityGrade || null
          },

          // Part5: 대학상세분석 (지원학교별 맞춤 심화 분석)
          // DB 프로필 데이터와 AI 분석 데이터 병합
          schoolSpecificAnalysis: await (async () => {
            try {
              // DB에서 대학/학과 프로필 조회
              const dbProfile = await getPart5Profile(report.universityName, report.department);
              // AI 분석 데이터
              const aiData = report.qualitativeAnalysis?.schoolSpecificAnalysis || {};
              // 병합: DB 데이터 우선, 없으면 AI 데이터
              return {
                ...dbProfile,
                // AI 분석 데이터로 덮어쓰기 (AI가 생성한 개인 맞춤 데이터 우선)
                mentorComment: aiData.mentorComment || dbProfile.mentorComment,
                // passGradeLevel은 percentile 기반으로 통일 (Part1과 동일한 기준)
                passGradeLevel: (() => {
                  if (percentile <= 20) return '원활';
                  if (percentile <= 40) return '적정';
                  if (percentile <= 70) return '가능';
                  if (percentile <= 90) return '불안';
                  return '위험';
                })(),
                gradeAnalysisComment: aiData.gradeAnalysisComment || dbProfile.gradeAnalysisComment,
                radarChart: aiData.radarChart || dbProfile.radarChart,
                admittedRadarChart: aiData.admittedRadarChart || dbProfile.admittedRadarChart,
                comparisonScores: aiData.comparisonScores || dbProfile.comparisonScores,
                scoreAnalysisComment: aiData.scoreAnalysisComment || dbProfile.scoreAnalysisComment,
                // coreEvaluationComparison: AI 데이터로 모든 필드 업데이트 (DB는 구조만 제공)
                coreEvaluationComparison: (dbProfile.coreEvaluationComparison || []).map((item, idx) => {
                  const aiItem = aiData.coreEvaluationComparison?.[idx];
                  return {
                    category: item.category,  // DB 카테고리 유지
                    criteria: aiItem?.criteria || item.criteria,  // AI 데이터 우선
                    admittedPattern: aiItem?.admittedPattern || item.admittedPattern,  // AI 데이터 우선
                    myAnalysis: aiItem?.myAnalysis || item.myAnalysis  // AI 데이터 우선
                  };
                }),
                // admittedPatterns: DB 데이터가 있으면 사용, 없으면 AI 데이터 사용
                admittedPatterns: (() => {
                  const dbPatterns = dbProfile.admittedPatterns;
                  const hasDbPatterns = dbPatterns && (dbPatterns.setak || dbPatterns.club || dbPatterns.autonomous || dbPatterns.commonPoint);
                  if (hasDbPatterns) {
                    return dbPatterns;
                  }
                  // DB 데이터 없으면 AI 데이터 사용
                  return aiData.admittedPatterns || { setak: '', club: '', autonomous: '', commonPoint: '' };
                })(),
                // admittedCommonTraits: AI 데이터로 모든 필드 업데이트 (DB는 구조만 제공)
                admittedCommonTraits: dbProfile.admittedCommonTraits?.length > 0
                  ? dbProfile.admittedCommonTraits.map((item, idx) => {
                      const aiItem = aiData.admittedCommonTraits?.[idx];
                      return {
                        trait: item.trait,  // DB trait 유지
                        criteria: aiItem?.criteria || item.criteria,  // AI 데이터 우선
                        admittedPattern: aiItem?.admittedPattern || item.admittedPattern,  // AI 데이터 우선
                        myAnalysis: aiItem?.myAnalysis || item.myAnalysis  // AI 데이터 우선
                      };
                    })
                  : aiData.admittedCommonTraits || [],
                // curriculum: DB 데이터에 실제 내용이 있으면 사용, 없으면 AI 데이터 변환
                curriculum: (() => {
                  const dbCurr = dbProfile.curriculum;
                  // DB 데이터에 실제 내용이 있는지 체크
                  const hasDbContent = dbCurr && (
                    dbCurr.departmentIntro ||
                    dbCurr.modules?.basic ||
                    dbCurr.modules?.advanced ||
                    dbCurr.careerPaths?.length > 0
                  );

                  if (hasDbContent) {
                    return dbCurr;
                  }

                  // AI 데이터 사용
                  const aiCurr = aiData.curriculum;
                  if (!aiCurr) return null;

                  // modules 처리: 배열이면 객체로 변환, 객체면 그대로 사용
                  let modulesObj;
                  if (Array.isArray(aiCurr.modules)) {
                    // 레거시: 배열에서 title로 매칭하여 객체로 변환
                    const findModule = (keywords) => {
                      const found = aiCurr.modules.find(m =>
                        keywords.some(kw => m.title?.includes(kw))
                      );
                      return found?.description || '';
                    };
                    modulesObj = {
                      basic: findModule(['기초', '입문', '개론']),
                      advanced: findModule(['심화', '전공', '고급', '전문']),
                      relatedModules: findModule(['연계', '융합', '협업', '통합']),
                      setak: findModule(['세특', '탐구', '실습', '프로젝트'])
                    };
                  } else {
                    // 새 구조: 이미 객체
                    modulesObj = aiCurr.modules || {};
                  }

                  return {
                    departmentIntro: aiCurr.departmentIntro || '',
                    modules: modulesObj,
                    careerPaths: Array.isArray(aiCurr.careerPaths)
                      ? aiCurr.careerPaths.map(cp => {
                          // 문자열인 경우: "직업명: 설명" 형식을 파싱
                          if (typeof cp === 'string') {
                            const colonIndex = cp.indexOf(':');
                            if (colonIndex > 0) {
                              return {
                                title: cp.substring(0, colonIndex).trim(),
                                description: cp.substring(colonIndex + 1).trim()
                              };
                            }
                            return { title: cp, description: '' };
                          }
                          // 객체인 경우
                          return {
                            title: cp.title || '',
                            description: cp.description || (
                              cp.setekExample && cp.activityExample
                                ? `세특: ${cp.setekExample}\n자율/동아리: ${cp.activityExample}`
                                : (cp.setekExample || cp.activityExample || '')
                            )
                          };
                        })
                      : [],
                    evaluationPoints: typeof aiCurr.evaluationPoints === 'string'
                      ? aiCurr.evaluationPoints
                      : aiCurr.evaluationPoints?.overview || '',
                    mentorSummary: aiCurr.mentorSummary || ''
                  };
                })(),
                // extracurricularComparison: AI 데이터로 모든 필드 업데이트 (DB는 구조만 제공)
                extracurricularComparison: dbProfile.extracurricularComparison?.length > 0
                  ? dbProfile.extracurricularComparison.map((item, idx) => {
                      const aiItem = aiData.extracurricularComparison?.[idx];
                      return {
                        category: item.category,  // DB 카테고리 유지
                        criteria: aiItem?.criteria || item.criteria,  // AI 데이터 우선
                        admittedPattern: aiItem?.admittedPattern || item.admittedPattern,  // AI 데이터 우선
                        myAnalysis: aiItem?.myAnalysis || item.myAnalysis  // AI 데이터 우선
                      };
                    })
                  : aiData.extracurricularComparison || [],
                // recommendedKeywords: DB 우선, AI fallback
                recommendedKeywords: dbProfile.recommendedKeywords?.length > 0
                  ? dbProfile.recommendedKeywords
                  : aiData.recommendedKeywords || [],
                // keywordGuideExamples: AI 전용 (학생 맞춤형)
                keywordGuideExamples: aiData.keywordGuideExamples || []
              };
            } catch (e) {
              logger.warn('[getFullReportData] Part5 프로필 병합 실패:', e.message);
              return report.qualitativeAnalysis?.schoolSpecificAnalysis || null;
            }
          })(),
          // 경쟁자 정보 (Part5 - 모의지원자 경쟁 분석)
          competitors: filteredCompetitors,
          competitorMeta: {
            stageType,
            totalCompetitors: filteredCompetitors.length,
            dummyCount: filteredCompetitors.filter(c => c.isDummy).length,
            isMultiStage: stageType === STAGE_TYPES.MULTI_STAGE_SCORE
          },
          // 성적 분포 데이터 (Part5 성적 분포 심화 그래프용)
          gradeDistribution: gradeDistributionResult,
          certifications,
          chatHistories: report.chatHistories,
          remainingQuestions: 10 - (report.chatHistories?.length || 0)
        } : {
          // 무료 사용자에게는 잠금 표시
          activities: null,
          subjectPerformances: null,
          subjectCompetencyScores: null,
          records: null,
          readingRecords: null,
          certifications: null,
          chatHistories: null,
          remainingQuestions: 0,
          lockedParts: ['Part3', 'Part4', 'Part5']
        })
      };

      return success(res, responseData, '리포트 전체 데이터 조회 성공');
    } catch (err) {
      logger.error('Get full report data error:', { message: err.message });
      return error(res, '리포트 데이터 조회 중 오류가 발생했습니다.', 500, 'GET_FULL_REPORT_ERROR');
    }
  }
}

module.exports = new AiReportController();
