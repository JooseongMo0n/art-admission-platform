/**
 * 학생 프로필 컨트롤러
 * 학생 프로필, 성적, 생활기록부 데이터 관리
 */
const { success, error } = require('../utils/response');
const logger = require('../utils/logger');
const prisma = require('../utils/prisma');

class StudentProfileController {
  /**
   * GET /api/v1/student-profile
   * 내 학생 프로필 조회
   */
  async getProfile(req, res) {
    try {
      const userId = req.user.userId;

      const user = await prisma.user.findUnique({
        where: { id: userId },
        include: {
          student: {
            include: {
              grades: true,
              mockExamScores: {
                orderBy: { examDate: 'desc' },
                take: 5
              },
              records: {
                orderBy: [{ year: 'desc' }, { semester: 'desc' }]
              },
              activities: true,
              certifications: true,
              awards: true,
              subjectScores: {
                orderBy: [{ year: 'desc' }, { semester: 'desc' }]
              },
              readingRecords: true,
              targetUniversities: {
                orderBy: { priority: 'asc' }
              }
            }
          }
        }
      });

      if (!user) {
        return error(res, '사용자를 찾을 수 없습니다.', 404, 'USER_NOT_FOUND');
      }

      if (!user.student) {
        return error(res, '학생 프로필이 없습니다.', 404, 'STUDENT_PROFILE_NOT_FOUND');
      }

      return success(res, {
        user: {
          id: user.id,
          email: user.email,
          name: user.name,
          nickname: user.nickname,
          profileImageUrl: user.profileImageUrl,
          role: user.role
        },
        student: user.student
      }, '프로필 조회 성공');
    } catch (err) {
      logger.error('Get student profile error:', { message: err.message });
      return error(res, '프로필 조회 중 오류가 발생했습니다.', 500, 'GET_PROFILE_ERROR');
    }
  }

  /**
   * GET /api/v1/student-profile/:userId
   * 특정 학생의 공개 프로필 조회
   */
  async getPublicProfile(req, res) {
    try {
      const { userId } = req.params;

      const user = await prisma.user.findUnique({
        where: { id: userId },
        include: {
          student: true
        }
      });

      if (!user) {
        return error(res, '사용자를 찾을 수 없습니다.', 404, 'USER_NOT_FOUND');
      }

      if (!user.student) {
        return error(res, '학생 프로필이 없습니다.', 404, 'STUDENT_PROFILE_NOT_FOUND');
      }

      // 공개 정보만 반환
      return success(res, {
        user: {
          id: user.id,
          nickname: user.nickname || user.name,
          profileImageUrl: user.profileImageUrl
        },
        student: {
          schoolName: user.student.schoolName,
          schoolType: user.student.schoolType,
          grade: user.student.grade
        }
      }, '프로필 조회 성공');
    } catch (err) {
      logger.error('Get public student profile error:', { message: err.message });
      return error(res, '프로필 조회 중 오류가 발생했습니다.', 500, 'GET_PROFILE_ERROR');
    }
  }

  /**
   * PUT /api/v1/student-profile
   * 학생 프로필 수정
   */
  async updateProfile(req, res) {
    try {
      const userId = req.user.userId;
      const { schoolName, schoolType, grade, graduationStatus, targetYear, admissionYear } = req.body;

      // 학생 프로필 조회
      const student = await prisma.student.findUnique({
        where: { userId }
      });

      if (!student) {
        return error(res, '학생 프로필이 없습니다.', 404, 'STUDENT_NOT_FOUND');
      }

      // 프로필 업데이트
      const updatedStudent = await prisma.student.update({
        where: { userId },
        data: {
          ...(schoolName !== undefined && { schoolName }),
          ...(schoolType !== undefined && { schoolType }),
          ...(grade !== undefined && { grade }),
          ...(graduationStatus !== undefined && { graduationStatus }),
          ...(targetYear !== undefined && { targetYear }),
          ...(admissionYear !== undefined && { admissionYear })
        }
      });

      return success(res, updatedStudent, '프로필이 수정되었습니다.');
    } catch (err) {
      logger.error('Update student profile error:', { message: err.message });
      return error(res, '프로필 수정 중 오류가 발생했습니다.', 500, 'UPDATE_PROFILE_ERROR');
    }
  }

  /**
   * GET /api/v1/student-profile/grades
   * 성적 데이터 조회
   */
  async getGrades(req, res) {
    try {
      const userId = req.user.userId;

      const student = await prisma.student.findUnique({
        where: { userId },
        include: {
          grades: {
            orderBy: { semester: 'asc' }
          },
          mockExamScores: {
            orderBy: { examDate: 'desc' }
          },
          subjectScores: {
            orderBy: [{ year: 'desc' }, { semester: 'desc' }]
          }
        }
      });

      if (!student) {
        return error(res, '학생 프로필이 없습니다.', 404, 'STUDENT_NOT_FOUND');
      }

      return success(res, {
        grades: student.grades,
        mockExamScores: student.mockExamScores,
        subjectScores: student.subjectScores
      }, '성적 조회 성공');
    } catch (err) {
      logger.error('Get grades error:', { message: err.message });
      return error(res, '성적 조회 중 오류가 발생했습니다.', 500, 'GET_GRADES_ERROR');
    }
  }

  /**
   * PUT /api/v1/student-profile/grades
   * 성적 데이터 입력/수정 (upsert)
   */
  async updateGrades(req, res) {
    try {
      const userId = req.user.userId;
      const { semester, koreanGrade, englishGrade, mathGrade, totalAverage, classRank, gradeRank, percentile } = req.body;

      if (!semester) {
        return error(res, '학기 정보가 필요합니다.', 400, 'SEMESTER_REQUIRED');
      }

      const student = await prisma.student.findUnique({
        where: { userId }
      });

      if (!student) {
        return error(res, '학생 프로필이 없습니다.', 404, 'STUDENT_NOT_FOUND');
      }

      // 해당 학기 성적 조회
      const existingGrade = await prisma.studentGrade.findFirst({
        where: {
          studentId: student.id,
          semester
        }
      });

      let grade;
      if (existingGrade) {
        // 수정
        grade = await prisma.studentGrade.update({
          where: { id: existingGrade.id },
          data: {
            ...(koreanGrade !== undefined && { koreanGrade }),
            ...(englishGrade !== undefined && { englishGrade }),
            ...(mathGrade !== undefined && { mathGrade }),
            ...(totalAverage !== undefined && { totalAverage }),
            ...(classRank !== undefined && { classRank }),
            ...(gradeRank !== undefined && { gradeRank }),
            ...(percentile !== undefined && { percentile })
          }
        });
      } else {
        // 생성
        grade = await prisma.studentGrade.create({
          data: {
            studentId: student.id,
            semester,
            koreanGrade,
            englishGrade,
            mathGrade,
            totalAverage,
            classRank,
            gradeRank,
            percentile
          }
        });
      }

      return success(res, grade, existingGrade ? '성적이 수정되었습니다.' : '성적이 등록되었습니다.');
    } catch (err) {
      logger.error('Update grades error:', { message: err.message });
      return error(res, '성적 저장 중 오류가 발생했습니다.', 500, 'UPDATE_GRADES_ERROR');
    }
  }

  /**
   * POST /api/v1/student-profile/mock-exams
   * 모의고사 성적 추가
   */
  async addMockExamScore(req, res) {
    try {
      const userId = req.user.userId;
      const {
        examType, examName, examDate, year, grade,
        koreanScore, koreanGrade, koreanPercentile,
        mathScore, mathGrade, mathPercentile,
        englishScore, englishGrade, englishPercentile,
        koreanHistoryGrade,
        elective1Subject, elective1Score, elective1Grade, elective1Percentile,
        elective2Subject, elective2Score, elective2Grade, elective2Percentile,
        secondLanguageGrade
      } = req.body;

      const student = await prisma.student.findUnique({
        where: { userId }
      });

      if (!student) {
        return error(res, '학생 프로필이 없습니다.', 404, 'STUDENT_NOT_FOUND');
      }

      const mockExamScore = await prisma.mockExamScore.create({
        data: {
          studentId: student.id,
          examType: examType || 'pyeongwon',
          examName,
          examDate: new Date(examDate),
          year: year || new Date().getFullYear(),
          grade,
          koreanScore, koreanGrade, koreanPercentile,
          mathScore, mathGrade, mathPercentile,
          englishScore, englishGrade, englishPercentile,
          koreanHistoryGrade,
          elective1Subject, elective1Score, elective1Grade, elective1Percentile,
          elective2Subject, elective2Score, elective2Grade, elective2Percentile,
          secondLanguageGrade
        }
      });

      return success(res, mockExamScore, '모의고사 성적이 등록되었습니다.', 201);
    } catch (err) {
      logger.error('Add mock exam score error:', { message: err.message });
      return error(res, '모의고사 성적 등록 중 오류가 발생했습니다.', 500, 'ADD_MOCK_EXAM_ERROR');
    }
  }

  /**
   * GET /api/v1/student-profile/records
   * 생활기록부 데이터 조회
   */
  async getRecords(req, res) {
    try {
      const userId = req.user.userId;

      const student = await prisma.student.findUnique({
        where: { userId },
        include: {
          records: {
            orderBy: [{ year: 'desc' }, { semester: 'desc' }]
          },
          activities: {
            orderBy: [{ year: 'desc' }]
          },
          certifications: {
            orderBy: { acquisitionDate: 'desc' }
          },
          awards: {
            orderBy: [{ year: 'desc' }]
          },
          readingRecords: {
            orderBy: { year: 'desc' }
          },
          subjectPerformances: {
            orderBy: [{ year: 'desc' }, { semester: 'desc' }]
          }
        }
      });

      if (!student) {
        return error(res, '학생 프로필이 없습니다.', 404, 'STUDENT_NOT_FOUND');
      }

      return success(res, {
        records: student.records,
        activities: student.activities,
        certifications: student.certifications,
        awards: student.awards,
        readingRecords: student.readingRecords,
        subjectPerformances: student.subjectPerformances
      }, '생활기록부 조회 성공');
    } catch (err) {
      logger.error('Get records error:', { message: err.message });
      return error(res, '생활기록부 조회 중 오류가 발생했습니다.', 500, 'GET_RECORDS_ERROR');
    }
  }

  /**
   * PUT /api/v1/student-profile/records
   * 생활기록부 데이터 저장 (수동 입력)
   */
  async updateRecords(req, res) {
    try {
      const userId = req.user.userId;
      const { year, semester, ...recordData } = req.body;

      if (!year) {
        return error(res, '연도 정보가 필요합니다.', 400, 'YEAR_REQUIRED');
      }

      const student = await prisma.student.findUnique({
        where: { userId }
      });

      if (!student) {
        return error(res, '학생 프로필이 없습니다.', 404, 'STUDENT_NOT_FOUND');
      }

      // 해당 연도/학기 기록 조회
      const existingRecord = await prisma.studentRecord.findFirst({
        where: {
          studentId: student.id,
          year,
          ...(semester && { semester })
        }
      });

      let record;
      if (existingRecord) {
        record = await prisma.studentRecord.update({
          where: { id: existingRecord.id },
          data: recordData
        });
      } else {
        record = await prisma.studentRecord.create({
          data: {
            studentId: student.id,
            year,
            semester,
            ...recordData
          }
        });
      }

      return success(res, record, '생활기록부가 저장되었습니다.');
    } catch (err) {
      logger.error('Update records error:', { message: err.message });
      return error(res, '생활기록부 저장 중 오류가 발생했습니다.', 500, 'UPDATE_RECORDS_ERROR');
    }
  }

  /**
   * POST /api/v1/student-profile/activities
   * 창의적 체험활동 추가
   */
  async addActivity(req, res) {
    try {
      const userId = req.user.userId;
      const { year, activityType, activityName, hours, content, achievement, teacher } = req.body;

      const student = await prisma.student.findUnique({
        where: { userId }
      });

      if (!student) {
        return error(res, '학생 프로필이 없습니다.', 404, 'STUDENT_NOT_FOUND');
      }

      const activity = await prisma.studentActivity.create({
        data: {
          studentId: student.id,
          year,
          activityType: activityType || 'autonomous',
          activityName,
          hours,
          content,
          achievement,
          teacher
        }
      });

      return success(res, activity, '활동이 등록되었습니다.', 201);
    } catch (err) {
      logger.error('Add activity error:', { message: err.message });
      return error(res, '활동 등록 중 오류가 발생했습니다.', 500, 'ADD_ACTIVITY_ERROR');
    }
  }

  /**
   * POST /api/v1/student-profile/bulk-save
   * 생활기록부 전체 데이터 일괄 저장 (PDF 추출 후 저장용)
   */
  async bulkSaveRecords(req, res) {
    try {
      const userId = req.user.userId;
      const { attendance, certificates, awards, activities, volunteer, behavior, scores, ability, subjectDetails, readingRecords } = req.body;

      const student = await prisma.student.findUnique({
        where: { userId }
      });

      if (!student) {
        return error(res, '학생 프로필이 없습니다.', 404, 'STUDENT_NOT_FOUND');
      }

      // 트랜잭션으로 모든 데이터 일괄 저장
      await prisma.$transaction(async (tx) => {
        // 1. 출결상황 저장 (StudentRecord)
        // 두 형식 지원: PDF 추출 형식 (classDays, absenceSick, lateSick, ...)
        //              DB 형식 (attendanceDays, absenceDaysDisease, tardinessDisease, ...)
        if (attendance && Array.isArray(attendance)) {
          // 기존 출결 데이터 삭제
          await tx.studentRecord.deleteMany({
            where: { studentId: student.id }
          });

          for (const att of attendance) {
            if (att.grade) {
              await tx.studentRecord.create({
                data: {
                  studentId: student.id,
                  year: att.grade, // grade를 year로 사용 (1, 2, 3학년)
                  attendanceDays: att.attendanceDays ?? att.classDays ? parseInt(att.attendanceDays ?? att.classDays) : null,
                  absenceDaysDisease: att.absenceDaysDisease ?? att.absenceSick ?? 0,
                  absenceDaysUnauthorized: att.absenceDaysUnauthorized ?? att.absenceUnauthorized ?? 0,
                  absenceDaysEtc: att.absenceDaysEtc ?? att.absenceOther ?? 0,
                  tardinessDisease: att.tardinessDisease ?? att.lateSick ?? 0,
                  tardinessUnauthorized: att.tardinessUnauthorized ?? att.lateUnauthorized ?? 0,
                  tardinessEtc: att.tardinessEtc ?? att.lateOther ?? 0,
                  earlyLeaveDisease: att.earlyLeaveDisease ?? att.earlyLeaveSick ?? 0,
                  earlyLeaveUnauthorized: att.earlyLeaveUnauthorized ?? 0,
                  earlyLeaveEtc: att.earlyLeaveEtc ?? att.earlyLeaveOther ?? 0,
                  absenceDuringClassDisease: att.absenceDuringClassDisease ?? att.resultSick ?? 0,
                  absenceDuringClassUnauthorized: att.absenceDuringClassUnauthorized ?? att.resultUnauthorized ?? 0,
                  absenceDuringClassEtc: att.absenceDuringClassEtc ?? att.resultOther ?? 0,
                  attendanceNote: att.attendanceNote ?? att.note ?? null
                }
              });
            }
          }
        }

        // 2. 자격증 저장 (StudentCertification)
        // 두 형식 지원: PDF 추출 형식 (category, name, number, date, issuer)
        //              DB 형식 (certificationType, certificationName, certificationNumber, acquisitionDate, issuingOrganization)
        if (certificates && Array.isArray(certificates)) {
          await tx.studentCertification.deleteMany({
            where: { studentId: student.id }
          });

          for (const cert of certificates) {
            const certName = cert.certificationName || cert.name;
            if (certName) {
              const dateValue = cert.acquisitionDate || cert.date;
              await tx.studentCertification.create({
                data: {
                  studentId: student.id,
                  year: new Date().getFullYear(),
                  certificationType: cert.certificationType || cert.category || null,
                  certificationName: certName,
                  certificationNumber: cert.certificationNumber || cert.number || null,
                  acquisitionDate: dateValue ? new Date(dateValue) : null,
                  issuingOrganization: cert.issuingOrganization || cert.issuer || null
                }
              });
            }
          }
        }

        // 3. 수상경력 저장 (StudentAward)
        if (awards && Array.isArray(awards)) {
          await tx.studentAward.deleteMany({
            where: { studentId: student.id }
          });

          for (const award of awards) {
            if (award.수상명 || award.awardName) {
              // 수여기관으로 교내/교외 판단
              const org = award.수여기관 || award.awardingOrganization || '';
              // 학교 내부 기관 키워드 (교장, 학교장, 학교, 원장 등)
              const isInternal = /교장|학교장|학교|원장|학장|총장/.test(org);

              await tx.studentAward.create({
                data: {
                  studentId: student.id,
                  year: award.학년 || award.year || new Date().getFullYear(),
                  semester: award.학기 || award.semester || null,
                  awardName: award.수상명 || award.awardName,
                  awardGrade: award.등급 || award.awardGrade || null,
                  awardingOrganization: org || null,
                  awardDate: award.수상연월일 || award.awardDate
                    ? new Date(award.수상연월일 || award.awardDate)
                    : null,
                  awardType: isInternal ? 'internal' : 'external',
                  participants: award.참가대상 || award.participants || null
                }
              });
            }
          }
        }

        // 4. 창의적 체험활동 저장 (StudentActivity)
        if (activities && Array.isArray(activities) && activities.length > 0) {
          // 봉사활동 제외하고 삭제 (봉사는 별도 처리)
          await tx.studentActivity.deleteMany({
            where: {
              studentId: student.id,
              activityType: { in: ['autonomous', 'club', 'career'] }
            }
          });

          // 데이터 형식 감지: flattened ({ grade, type, hours, content }) vs nested ({ grade, autonomous: {...}, ... })
          const isFlattened = activities[0] && activities[0].type && typeof activities[0].type === 'string';

          if (isFlattened) {
            // Flattened 형식 (StudentRecord.vue)
            for (const act of activities) {
              // hours > 0 이거나 content가 있으면 유효한 데이터
              const hours = parseInt(act.hours, 10) || 0;
              const hasContent = act.content && act.content.trim() !== '';
              if (act.grade && act.type && (hours > 0 || hasContent)) {
                await tx.studentActivity.create({
                  data: {
                    studentId: student.id,
                    year: act.grade,
                    activityType: act.type,
                    activityHours: hours,
                    activityContent: act.content || null,
                    activityName: act.extra || null  // 자율동아리 등 추가 정보
                  }
                });
              }
            }
          } else {
            // Nested 형식 (StudentRecordRegister.vue)
            for (const act of activities) {
              if (act.grade) {
                const activityTypes = ['autonomous', 'club', 'career'];
                for (const type of activityTypes) {
                  const actData = act[type];
                  if (!actData) continue;
                  // time > 0 이거나 detail이 있으면 유효한 데이터
                  const hours = parseInt(actData.time, 10) || 0;
                  const hasDetail = actData.detail && actData.detail.trim() !== '';
                  if (hours > 0 || hasDetail) {
                    await tx.studentActivity.create({
                      data: {
                        studentId: student.id,
                        year: act.grade,
                        activityType: type,
                        activityHours: hours,
                        activityContent: actData.detail || null,
                        activityName: actData.extra || actData.hope || null  // 자율동아리/희망분야
                      }
                    });
                  }
                }
              }
            }
          }
        }

        // 5. 봉사활동 저장 (StudentActivity - volunteer type)
        if (volunteer && Array.isArray(volunteer)) {
          // 봉사활동만 삭제
          await tx.studentActivity.deleteMany({
            where: { studentId: student.id, activityType: 'volunteer' }
          });

          for (const vol of volunteer) {
            await tx.studentActivity.create({
              data: {
                studentId: student.id,
                year: vol.grade || 1,
                activityType: 'volunteer',
                activityContent: vol.place || null,   // 장소 또는 주관기관명
                activityName: vol.content || null,    // 활동 내용
                activityHours: vol.hours ? parseInt(vol.hours, 10) || null : null,
                activityPeriod: vol.dateOrPeriod || null
              }
            });
          }
        }

        // 6. 행동특성 및 종합의견 저장 (StudentRecord - teacherComment)
        if (behavior && Array.isArray(behavior)) {
          for (const beh of behavior) {
            if (beh.grade && beh.opinion) {
              await tx.studentRecord.updateMany({
                where: { studentId: student.id, year: beh.grade },
                data: { teacherComment: beh.opinion }
              });
            }
          }
        }

        // 7. 교과 성적 저장 (StudentSubjectScore)
        if (scores) {
          await tx.studentSubjectScore.deleteMany({
            where: { studentId: student.id }
          });

          // 학기별 성적 수집용 (StudentGrade 계산용)
          const semesterGrades = {}; // { "1-1": [...], "1-2": [...], "2-1": [...], ... }

          const saveScores = async (gradeScores, year) => {
            if (!gradeScores) return;

            const processScoreList = async (scoreList, category) => {
              if (!Array.isArray(scoreList)) return;
              for (const score of scoreList) {
                if (score.subjectName) {
                  const semester = score.semester || 1;
                  const rankNum = score.rank ? parseInt(score.rank) : null;

                  // 등급 계산: rank가 1-9이면 등급, 9보다 크면 석차에서 계산
                  let gradeLevel = null;
                  let classRank = null;

                  if (rankNum) {
                    if (rankNum >= 1 && rankNum <= 9) {
                      // 1-9 사이면 이미 등급 (생기부 PDF에서 등급이 직접 제공됨)
                      gradeLevel = rankNum;
                    } else if (rankNum > 9 && score.numStudents) {
                      // 9보다 크면 석차로 간주
                      classRank = rankNum;
                      // 석차에서 등급 계산
                      const percentile = (rankNum / parseInt(score.numStudents)) * 100;
                      if (percentile <= 4) gradeLevel = 1;
                      else if (percentile <= 11) gradeLevel = 2;
                      else if (percentile <= 23) gradeLevel = 3;
                      else if (percentile <= 40) gradeLevel = 4;
                      else if (percentile <= 60) gradeLevel = 5;
                      else if (percentile <= 77) gradeLevel = 6;
                      else if (percentile <= 89) gradeLevel = 7;
                      else if (percentile <= 96) gradeLevel = 8;
                      else gradeLevel = 9;
                    }
                  }

                  await tx.studentSubjectScore.create({
                    data: {
                      studentId: student.id,
                      year,
                      semester,
                      subjectCategory: category,
                      subjectDivision: score.subject || null,
                      subjectName: score.subjectName,
                      credits: score.unit ? parseFloat(score.unit) : null,
                      achievementLevel: score.achievement !== '선택' ? score.achievement : null,
                      gradeLevel,
                      rawScore: score.rawScore ? parseInt(score.rawScore) : null,
                      subjectAverage: score.avgScore ? parseFloat(score.avgScore) : null,
                      standardDeviation: score.stdDev ? parseFloat(score.stdDev) : null,
                      classRank,
                      totalStudents: score.numStudents ? parseInt(score.numStudents) : null,
                      achievementLevelDistributionA: score.ratioA ? parseFloat(score.ratioA) : null,
                      achievementLevelDistributionB: score.ratioB ? parseFloat(score.ratioB) : null,
                      achievementLevelDistributionC: score.ratioC ? parseFloat(score.ratioC) : null
                    }
                  });

                  // 학기별 성적 수집 (등급 계산용) - 일반선택과목만
                  if (category === 'general' && gradeLevel) {
                    const semesterKey = `${year}-${semester}`;
                    if (!semesterGrades[semesterKey]) {
                      semesterGrades[semesterKey] = [];
                    }

                    const unit = score.unit ? parseFloat(score.unit) : 1;
                    semesterGrades[semesterKey].push({ grade: gradeLevel, unit });
                  }
                }
              }
            };

            await processScoreList(gradeScores.generalSubjects, 'general');
            await processScoreList(gradeScores.careerSubjects, 'career');
            await processScoreList(gradeScores.peArtsSubjects, 'arts');
          };

          if (scores.grade1) await saveScores(scores.grade1, 1);
          if (scores.grade2) await saveScores(scores.grade2, 2);
          if (scores.grade3) await saveScores(scores.grade3, 3);

          // 8. 학기별 평균 등급 저장 (StudentGrade)
          await tx.studentGrade.deleteMany({
            where: { studentId: student.id }
          });

          for (const [semesterKey, grades] of Object.entries(semesterGrades)) {
            if (grades.length > 0) {
              // 단위수 가중 평균 계산
              const totalUnits = grades.reduce((sum, g) => sum + g.unit, 0);
              const weightedSum = grades.reduce((sum, g) => sum + (g.grade * g.unit), 0);
              const avgGrade = totalUnits > 0 ? weightedSum / totalUnits : null;

              await tx.studentGrade.create({
                data: {
                  studentId: student.id,
                  semester: semesterKey,
                  totalAverage: avgGrade ? parseFloat(avgGrade.toFixed(2)) : null
                }
              });
            }
          }
        }

        // 9. 세부능력 및 특기사항 저장 (StudentSubjectPerformance)
        if (ability) {
          await tx.studentSubjectPerformance.deleteMany({
            where: { studentId: student.id }
          });

          // 카테고리 매핑: 일반/진로/체육예술 -> general/career/arts
          const categoryMap = {
            '일반': 'general',
            '진로': 'career',
            '체육예술': 'arts'
          };

          // ability 구조: { "1": {"일반": {과목: 내용}, "진로": {...}, "체육예술": {...}}, "2": {...}, "3": {...} }
          for (const [gradeStr, categories] of Object.entries(ability)) {
            const year = parseInt(gradeStr, 10);
            if (isNaN(year)) continue;

            for (const [categoryKr, subjects] of Object.entries(categories || {})) {
              const category = categoryMap[categoryKr];
              if (!category) continue;

              for (const [subject, content] of Object.entries(subjects || {})) {
                if (subject && content) {
                  await tx.studentSubjectPerformance.create({
                    data: {
                      studentId: student.id,
                      year,
                      subjectCategory: category,
                      subject,
                      performanceDetails: content
                    }
                  });
                }
              }
            }
          }
        }

        // 10. 독서활동 저장 (StudentReadingRecord)
        if (readingRecords && Array.isArray(readingRecords)) {
          await tx.studentReadingRecord.deleteMany({
            where: { studentId: student.id }
          });

          for (const reading of readingRecords) {
            if (reading.bookTitle) {
              await tx.studentReadingRecord.create({
                data: {
                  studentId: student.id,
                  year: reading.year || 1,
                  bookTitle: reading.bookTitle,
                  author: reading.author || null
                }
              });
            }
          }
        }
      });

      return success(res, { message: '생활기록부가 저장되었습니다.' }, '생활기록부 저장 성공');
    } catch (err) {
      logger.error('Bulk save records error:', { message: err.message, stack: err.stack });
      return error(res, '생활기록부 저장 중 오류가 발생했습니다.', 500, 'BULK_SAVE_ERROR');
    }
  }

  /**
   * GET /api/v1/student-profile/schedule
   * 내 수업 일정 조회 (캘린더용)
   */
  async getSchedule(req, res) {
    try {
      const userId = req.user.userId;
      const { startDate, endDate } = req.query;

      const student = await prisma.student.findUnique({
        where: { userId }
      });

      if (!student) {
        return error(res, '학생 프로필이 없습니다.', 404, 'STUDENT_NOT_FOUND');
      }

      // 날짜 범위 필터 설정
      let dateFilter = {};
      if (startDate && endDate) {
        dateFilter = {
          scheduledAt: {
            gte: new Date(startDate),
            lte: new Date(endDate)
          }
        };
      }

      // 학생의 수업 세션 조회
      const sessions = await prisma.classSession.findMany({
        where: {
          booking: {
            studentId: student.id,
            status: { in: ['matched', 'in_progress'] }
          },
          ...dateFilter
        },
        include: {
          booking: {
            include: {
              class: {
                select: { id: true, title: true, thumbnailUrl: true }
              },
              instructor: {
                include: {
                  user: { select: { name: true, nickname: true, profileImageUrl: true } }
                }
              }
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
        class: {
          id: session.booking.class?.id,
          title: session.booking.class?.title,
          thumbnail: session.booking.class?.thumbnailUrl
        },
        instructor: {
          id: session.booking.instructor?.id,
          name: session.booking.instructor?.displayName ||
                session.booking.instructor?.user?.name ||
                session.booking.instructor?.user?.nickname,
          profileImage: session.booking.instructor?.user?.profileImageUrl
        }
      }));

      return success(res, formattedSessions, '일정 조회 성공');
    } catch (err) {
      logger.error('Get student schedule error:', { message: err.message });
      return error(res, '일정 조회 중 오류가 발생했습니다.', 500, 'GET_SCHEDULE_ERROR');
    }
  }

  /**
   * GET /api/v1/student-profile/schedule/classes
   * 내 수강 중인 강의 목록 조회
   */
  async getScheduleClasses(req, res) {
    try {
      const userId = req.user.userId;

      const student = await prisma.student.findUnique({
        where: { userId }
      });

      if (!student) {
        return error(res, '학생 프로필이 없습니다.', 404, 'STUDENT_NOT_FOUND');
      }

      // 학생의 수강 중인 강의 조회
      const bookings = await prisma.classBooking.findMany({
        where: {
          studentId: student.id,
          status: { in: ['matched', 'in_progress'] }
        },
        include: {
          class: {
            select: { id: true, title: true, thumbnailUrl: true }
          },
          instructor: {
            include: {
              user: { select: { name: true, nickname: true, profileImageUrl: true } }
            }
          },
          sessions: {
            orderBy: { sessionNumber: 'desc' }
          }
        },
        orderBy: { matchedAt: 'desc' }
      });

      const formattedBookings = bookings.map(booking => ({
        bookingId: booking.id,
        classId: booking.class?.id,
        title: booking.class?.title,
        thumbnail: booking.class?.thumbnailUrl,
        instructor: {
          id: booking.instructor?.id,
          name: booking.instructor?.displayName ||
                booking.instructor?.user?.name ||
                booking.instructor?.user?.nickname,
          profileImage: booking.instructor?.user?.profileImageUrl
        },
        status: booking.status,
        totalSessions: booking.totalSessions,
        completedSessions: booking.sessions?.filter(s => s.attendanceStatus === 'attended').length || 0,
        scheduledSessions: booking.sessions?.filter(s => s.status === 'scheduled' && !s.attendanceStatus).length || 0
      }));

      return success(res, formattedBookings, '강의 목록 조회 성공');
    } catch (err) {
      logger.error('Get student schedule classes error:', { message: err.message });
      return error(res, '강의 목록 조회 중 오류가 발생했습니다.', 500, 'GET_SCHEDULE_CLASSES_ERROR');
    }
  }

  /**
   * GET /api/v1/student-profile/summary
   * 생활기록부 AI 요약 조회
   */
  async getSummary(req, res) {
    try {
      const userId = req.user.userId;

      const student = await prisma.student.findUnique({
        where: { userId },
        include: {
          summary: true,
          records: true,
          activities: true,
          subjectPerformances: true
        }
      });

      if (!student) {
        return error(res, '학생 프로필이 없습니다.', 404, 'STUDENT_NOT_FOUND');
      }

      // 생기부 데이터가 없으면 요약 불필요
      if (!student.records.length && !student.activities.length && !student.subjectPerformances.length) {
        return success(res, {
          needsGeneration: false,
          noData: true,
          summary: null
        }, '생활기록부 데이터 없음');
      }

      // 현재 생기부 데이터 해시 계산
      const currentHash = this._calculateRecordHash(student);

      // 요약이 없거나 해시가 다르면 재생성 필요
      if (!student.summary || student.summary.recordHash !== currentHash) {
        return success(res, {
          needsGeneration: true,
          summary: null
        }, '요약 재생성 필요');
      }

      return success(res, {
        needsGeneration: false,
        summary: student.summary
      }, '요약 조회 성공');
    } catch (err) {
      logger.error('Get summary error:', { message: err.message });
      return error(res, '요약 조회 중 오류가 발생했습니다.', 500, 'GET_SUMMARY_ERROR');
    }
  }

  /**
   * POST /api/v1/student-profile/summary/generate
   * 생활기록부 AI 요약 생성
   */
  async generateSummary(req, res) {
    try {
      const userId = req.user.userId;

      const student = await prisma.student.findUnique({
        where: { userId },
        include: {
          records: true,
          activities: true,
          subjectPerformances: true
        }
      });

      if (!student) {
        return error(res, '학생 프로필이 없습니다.', 404, 'STUDENT_NOT_FOUND');
      }

      // 생기부 데이터가 없으면 에러
      if (!student.records.length && !student.activities.length && !student.subjectPerformances.length) {
        return error(res, '등록된 생활기록부 데이터가 없습니다.', 400, 'NO_RECORD_DATA');
      }

      // Gemini로 요약 생성
      const summaryData = await this._generateSummaryWithAI(student);

      // 해시 계산
      const recordHash = this._calculateRecordHash(student);

      // 저장 (upsert)
      const summary = await prisma.studentSummary.upsert({
        where: { studentId: student.id },
        create: {
          studentId: student.id,
          recordHash,
          ...summaryData,
          generatedAt: new Date()
        },
        update: {
          recordHash,
          ...summaryData,
          generatedAt: new Date()
        }
      });

      return success(res, { summary }, '요약 생성 완료');
    } catch (err) {
      logger.error('Generate summary error:', { message: err.message, stack: err.stack });
      return error(res, '요약 생성 중 오류가 발생했습니다.', 500, 'GENERATE_SUMMARY_ERROR');
    }
  }

  /**
   * 생기부 데이터 해시 계산
   */
  _calculateRecordHash(student) {
    const crypto = require('crypto');
    const data = {
      records: student.records?.map(r => ({
        year: r.year,
        teacherComment: r.teacherComment,
        attendanceDays: r.attendanceDays
      })) || [],
      activities: student.activities?.map(a => ({
        year: a.year,
        activityType: a.activityType,
        activityContent: a.activityContent
      })) || [],
      subjectPerformances: student.subjectPerformances?.map(s => ({
        year: s.year,
        subject: s.subject,
        performanceDetails: s.performanceDetails
      })) || []
    };
    return crypto.createHash('sha256').update(JSON.stringify(data)).digest('hex').substring(0, 64);
  }

  /**
   * 디버그 데이터 저장 (개발 환경 전용)
   */
  _saveSummaryDebugData(type, data, debugId) {
    const isDevelopment = process.env.NODE_ENV !== 'production';
    if (!isDevelopment) return;

    try {
      const fs = require('fs');
      const path = require('path');
      const tempDir = path.join(__dirname, '../../temp/summary');

      if (!fs.existsSync(tempDir)) {
        fs.mkdirSync(tempDir, { recursive: true });
      }

      const filename = `${debugId}_${type}.json`;
      const filepath = path.join(tempDir, filename);

      const content = typeof data === 'string' ? data : JSON.stringify(data, null, 2);
      fs.writeFileSync(filepath, content);

      logger.info(`[Summary Debug] 저장: ${filename}`);
    } catch (err) {
      logger.error(`[Summary Debug] 저장 실패: ${err.message}`);
    }
  }

  /**
   * Gemini AI로 요약 생성 (JSON 스키마 모드)
   */
  async _generateSummaryWithAI(student) {
    const { GoogleGenerativeAI, SchemaType } = require('@google/generative-ai');

    if (!process.env.GEMINI_API_KEY) {
      throw new Error('GEMINI_API_KEY 환경변수가 설정되지 않았습니다.');
    }

    const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
    const model = genAI.getGenerativeModel({ model: 'gemini-2.0-flash' });

    // 디버그 ID 생성
    const debugId = `${new Date().toISOString().replace(/[:.]/g, '-')}_student${student.id}`;

    // 창의적 체험활동 데이터
    const creativeActivities = student.activities
      ?.filter(a => ['club', 'autonomous', 'career'].includes(a.activityType))
      .map(a => `[${a.year}학년] ${a.activityContent || a.activityName || ''}`)
      .join('\n') || '데이터 없음';

    // 과목별 세부능력특기사항
    const subjectPerformances = student.subjectPerformances
      ?.map(s => `[${s.year}학년 ${s.subject}] ${s.performanceDetails || ''}`)
      .join('\n') || '데이터 없음';

    // 행동특성 및 종합의견
    const behaviorOpinions = student.records
      ?.filter(r => r.teacherComment)
      .map(r => `[${r.year}학년] ${r.teacherComment}`)
      .join('\n') || '데이터 없음';

    const prompt = `다음은 한 학생의 생활기록부 데이터입니다. 각 항목을 한국어로 요약해주세요.

## 창의적 체험활동 (동아리/자율/진로)
${creativeActivities}

## 교과별 세부능력 및 특기사항
${subjectPerformances}

## 행동특성 및 종합의견
${behaviorOpinions}

---
- creativeActivitySummary: 창의적 체험활동을 주요 활동별로 나누어 문자열 배열로 반환 (예: ["탄소 배출 문제 해결 프로젝트", "수어 동아리 활동", "진로 독서 활동"])
- 나머지 항목은 간결하게 한 문장으로 요약
- 데이터가 없는 항목은 빈 문자열 또는 빈 배열로 응답`;

    // JSON 스키마 정의
    const responseSchema = {
      type: SchemaType.OBJECT,
      properties: {
        creativeActivitySummary: {
          type: SchemaType.ARRAY,
          items: {
            type: SchemaType.STRING
          },
          description: '창의적 체험활동을 주요 활동별로 나눈 문자열 배열'
        },
        subjectSummaries: {
          type: SchemaType.OBJECT,
          properties: {
            korean: { type: SchemaType.STRING, description: '국어 관련 특기사항 한 줄 요약' },
            english: { type: SchemaType.STRING, description: '영어 관련 특기사항 한 줄 요약' },
            math: { type: SchemaType.STRING, description: '수학 관련 특기사항 한 줄 요약' },
            science: { type: SchemaType.STRING, description: '과학 관련 특기사항 한 줄 요약' }
          }
        },
        behaviorOpinionSummary: {
          type: SchemaType.STRING,
          description: '1,2,3학년 종합의견을 한 문장으로 통합 요약'
        },
        diligenceSummary: {
          type: SchemaType.STRING,
          description: '성실성 관련 특징 한 줄 (출결, 과제 수행 등)'
        },
        cooperationSummary: {
          type: SchemaType.STRING,
          description: '협동심 관련 특징 한 줄 (팀 활동, 배려 등)'
        },
        leadershipSummary: {
          type: SchemaType.STRING,
          description: '리더십 관련 특징 한 줄 (주도적 역할, 영향력 등)'
        }
      },
      required: ['creativeActivitySummary', 'behaviorOpinionSummary', 'diligenceSummary', 'cooperationSummary', 'leadershipSummary']
    };

    // 디버그: 프롬프트 저장
    this._saveSummaryDebugData('prompt', prompt, debugId);
    // 디버그: 스키마 저장
    this._saveSummaryDebugData('schema', responseSchema, debugId);

    try {
      const result = await model.generateContent({
        contents: [{ role: 'user', parts: [{ text: prompt }] }],
        generationConfig: {
          responseMimeType: 'application/json',
          responseSchema,
          temperature: 0.3,
          maxOutputTokens: 2048
        }
      });

      const text = result.response.text();

      // 디버그: 응답 저장
      this._saveSummaryDebugData('response', text, debugId);

      const parsed = JSON.parse(text);

      // 디버그: 파싱된 결과 저장
      this._saveSummaryDebugData('parsed', parsed, debugId);

      // creativeActivitySummary: 문자열이면 배열로 변환
      let creativeActivitySummary = parsed.creativeActivitySummary;
      if (typeof creativeActivitySummary === 'string' && creativeActivitySummary.length > 0) {
        creativeActivitySummary = [creativeActivitySummary];
      } else if (!Array.isArray(creativeActivitySummary)) {
        creativeActivitySummary = null;
      }

      return {
        creativeActivitySummary,
        subjectSummaries: parsed.subjectSummaries || null,
        behaviorOpinionSummary: parsed.behaviorOpinionSummary || null,
        diligenceSummary: parsed.diligenceSummary || null,
        cooperationSummary: parsed.cooperationSummary || null,
        leadershipSummary: parsed.leadershipSummary || null
      };
    } catch (err) {
      // 디버그: 에러 저장
      this._saveSummaryDebugData('error', { message: err.message, stack: err.stack }, debugId);
      logger.error('AI summary generation failed:', { message: err.message });
      throw err;
    }
  }
}

module.exports = new StudentProfileController();
