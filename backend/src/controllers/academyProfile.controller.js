/**
 * 학원 프로필 컨트롤러
 * 학원이 자신의 프로필/상세페이지를 관리
 */
const { success, error } = require('../utils/response');
const logger = require('../utils/logger');
const prisma = require('../utils/prisma');

class AcademyProfileController {
  /**
   * GET /api/v1/academy/profile
   * 내 학원 프로필 조회
   */
  async getMyProfile(req, res) {
    try {
      const userId = req.user.userId;

      const academy = await prisma.academy.findUnique({
        where: { userId },
        include: {
          user: {
            select: {
              id: true,
              name: true,
              email: true,
              phone: true
            }
          },
          _count: {
            select: {
              students: true,
              coupons: true
            }
          }
        }
      });

      if (!academy) {
        return error(res, '학원 프로필을 찾을 수 없습니다.', 404);
      }

      return success(res, {
        ...academy,
        canEditDetail: academy.approvalStatus === 'approved', // 승인된 경우만 상세페이지 편집 가능
        studentCount: academy._count.students,
        couponCount: academy._count.coupons
      }, '학원 프로필 조회 성공');
    } catch (err) {
      logger.error('Get academy profile error:', { message: err.message });
      return error(res, '학원 프로필 조회 중 오류가 발생했습니다.', 500);
    }
  }

  /**
   * GET /api/v1/academy/profile/public/:userId
   * 특정 학원의 공개 프로필 조회
   */
  async getPublicProfile(req, res) {
    try {
      const { userId } = req.params;

      const academy = await prisma.academy.findUnique({
        where: { userId },
        include: {
          user: {
            select: {
              id: true,
              nickname: true,
              profileImageUrl: true
            }
          }
        }
      });

      if (!academy) {
        return error(res, '학원 프로필을 찾을 수 없습니다.', 404);
      }

      // 공개 정보만 반환
      return success(res, {
        user: {
          id: academy.user.id,
          nickname: academy.user.nickname || academy.name,
          profileImageUrl: academy.user.profileImageUrl
        },
        academy: {
          name: academy.name,
          address: academy.address,
          description: academy.description,
          websiteUrl: academy.websiteUrl,
          blogUrl: academy.blogUrl,
          youtubeUrl: academy.youtubeUrl,
          instagramUrl: academy.instagramUrl
        }
      }, '학원 프로필 조회 성공');
    } catch (err) {
      logger.error('Get public academy profile error:', { message: err.message });
      return error(res, '학원 프로필 조회 중 오류가 발생했습니다.', 500);
    }
  }

  /**
   * PUT /api/v1/academy/profile
   * 내 학원 기본 프로필 수정
   */
  async updateProfile(req, res) {
    try {
      const userId = req.user.userId;
      const {
        name,
        businessNumber,
        address,
        contactPhone,
        description,
        websiteUrl,
        blogUrl,
        youtubeUrl,
        instagramUrl
      } = req.body;

      const academy = await prisma.academy.findUnique({
        where: { userId }
      });

      if (!academy) {
        return error(res, '학원 프로필을 찾을 수 없습니다.', 404);
      }

      const updatedAcademy = await prisma.academy.update({
        where: { userId },
        data: {
          ...(name && { name }),
          ...(businessNumber !== undefined && { businessNumber }),
          ...(address !== undefined && { address }),
          ...(contactPhone !== undefined && { contactPhone }),
          ...(description !== undefined && { description }),
          ...(websiteUrl !== undefined && { websiteUrl }),
          ...(blogUrl !== undefined && { blogUrl }),
          ...(youtubeUrl !== undefined && { youtubeUrl }),
          ...(instagramUrl !== undefined && { instagramUrl })
        }
      });

      return success(res, updatedAcademy, '학원 프로필이 수정되었습니다.');
    } catch (err) {
      logger.error('Update academy profile error:', { message: err.message });
      return error(res, '학원 프로필 수정 중 오류가 발생했습니다.', 500);
    }
  }

  /**
   * PUT /api/v1/academy/profile/detail
   * 내 학원 상세페이지 수정 (승인된 학원만 가능)
   */
  async updateDetailPage(req, res) {
    try {
      const userId = req.user.userId;
      const {
        logoUrl,
        coverImageUrl,
        shortIntro,
        detailContent,
        specialties,
        teachingAreas,
        foundedYear,
        studentCount
      } = req.body;

      const academy = await prisma.academy.findUnique({
        where: { userId }
      });

      if (!academy) {
        return error(res, '학원 프로필을 찾을 수 없습니다.', 404);
      }

      if (academy.approvalStatus !== 'approved') {
        return error(res, '승인된 학원만 상세페이지를 등록할 수 있습니다. 관리자 승인을 기다려주세요.', 403);
      }

      const updatedAcademy = await prisma.academy.update({
        where: { userId },
        data: {
          ...(logoUrl !== undefined && { logoUrl }),
          ...(coverImageUrl !== undefined && { coverImageUrl }),
          ...(shortIntro !== undefined && { shortIntro }),
          ...(detailContent !== undefined && { detailContent }),
          ...(specialties !== undefined && { specialties }),
          ...(teachingAreas !== undefined && { teachingAreas }),
          ...(foundedYear !== undefined && { foundedYear }),
          ...(studentCount !== undefined && { studentCount })
        }
      });

      return success(res, {
        id: updatedAcademy.id,
        logoUrl: updatedAcademy.logoUrl,
        coverImageUrl: updatedAcademy.coverImageUrl,
        shortIntro: updatedAcademy.shortIntro,
        detailContent: updatedAcademy.detailContent,
        specialties: updatedAcademy.specialties,
        teachingAreas: updatedAcademy.teachingAreas,
        foundedYear: updatedAcademy.foundedYear,
        studentCount: updatedAcademy.studentCount,
        isDetailPublic: updatedAcademy.isDetailPublic
      }, '상세페이지가 수정되었습니다.');
    } catch (err) {
      logger.error('Update academy detail page error:', { message: err.message });
      return error(res, '상세페이지 수정 중 오류가 발생했습니다.', 500);
    }
  }

  /**
   * PUT /api/v1/academy/profile/publish
   * 상세페이지 공개 설정 (승인된 학원만)
   */
  async publishDetailPage(req, res) {
    try {
      const userId = req.user.userId;
      const { isPublic } = req.body;

      const academy = await prisma.academy.findUnique({
        where: { userId }
      });

      if (!academy) {
        return error(res, '학원 프로필을 찾을 수 없습니다.', 404);
      }

      if (academy.approvalStatus !== 'approved') {
        return error(res, '승인된 학원만 상세페이지를 공개할 수 있습니다.', 403);
      }

      const updatedAcademy = await prisma.academy.update({
        where: { userId },
        data: {
          isDetailPublic: isPublic
        }
      });

      return success(res, {
        id: updatedAcademy.id,
        isDetailPublic: updatedAcademy.isDetailPublic
      }, `상세페이지가 ${isPublic ? '공개' : '비공개'}되었습니다.`);
    } catch (err) {
      logger.error('Publish academy detail page error:', { message: err.message });
      return error(res, '공개 설정 변경 중 오류가 발생했습니다.', 500);
    }
  }

  /**
   * GET /api/v1/academies (공개)
   * 공개된 학원 목록 조회
   */
  async getPublicAcademies(req, res) {
    try {
      const { page = 1, limit = 20, search, specialty, area } = req.query;

      const where = {
        isDetailPublic: true,
        approvalStatus: 'approved'
      };

      if (search) {
        where.OR = [
          { name: { contains: search, mode: 'insensitive' } },
          { shortIntro: { contains: search, mode: 'insensitive' } }
        ];
      }

      if (specialty) {
        where.specialties = { has: specialty };
      }

      if (area) {
        where.teachingAreas = { has: area };
      }

      const [academies, total] = await Promise.all([
        prisma.academy.findMany({
          where,
          select: {
            id: true,
            name: true,
            logoUrl: true,
            shortIntro: true,
            address: true,
            specialties: true,
            teachingAreas: true,
            foundedYear: true,
            studentCount: true,
            websiteUrl: true
          },
          orderBy: { name: 'asc' },
          skip: (parseInt(page) - 1) * parseInt(limit),
          take: parseInt(limit)
        }),
        prisma.academy.count({ where })
      ]);

      return success(res, {
        academies,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          totalPages: Math.ceil(total / parseInt(limit))
        }
      }, '학원 목록 조회 성공');
    } catch (err) {
      logger.error('Get public academies error:', { message: err.message });
      return error(res, '학원 목록 조회 중 오류가 발생했습니다.', 500);
    }
  }

  /**
   * GET /api/v1/academies/:id (공개)
   * 학원 상세페이지 조회
   */
  async getAcademyDetail(req, res) {
    try {
      const { id } = req.params;

      const academy = await prisma.academy.findFirst({
        where: {
          id: parseInt(id),
          isDetailPublic: true,
          approvalStatus: 'approved'
        },
        select: {
          id: true,
          name: true,
          logoUrl: true,
          coverImageUrl: true,
          shortIntro: true,
          detailContent: true,
          description: true,
          address: true,
          contactPhone: true,
          specialties: true,
          teachingAreas: true,
          foundedYear: true,
          studentCount: true,
          websiteUrl: true,
          blogUrl: true,
          youtubeUrl: true,
          instagramUrl: true
        }
      });

      if (!academy) {
        return error(res, '학원을 찾을 수 없습니다.', 404);
      }

      return success(res, academy, '학원 상세 조회 성공');
    } catch (err) {
      logger.error('Get academy detail error:', { message: err.message });
      return error(res, '학원 상세 조회 중 오류가 발생했습니다.', 500);
    }
  }

  /**
   * GET /api/v1/academy/students
   * 내 학원 학생 목록 조회
   */
  async getMyStudents(req, res) {
    try {
      const userId = req.user.userId;
      const { page = 1, limit = 20, search } = req.query;

      const academy = await prisma.academy.findUnique({
        where: { userId }
      });

      if (!academy) {
        return error(res, '학원 프로필을 찾을 수 없습니다.', 404);
      }

      const where = {
        academyId: academy.id,
        ...(search && {
          student: {
            user: {
              OR: [
                { name: { contains: search, mode: 'insensitive' } },
                { nickname: { contains: search, mode: 'insensitive' } }
              ]
            }
          }
        })
      };

      const [academyStudents, total] = await Promise.all([
        prisma.academyStudent.findMany({
          where,
          include: {
            student: {
              include: {
                user: {
                  select: { name: true, nickname: true, profileImageUrl: true }
                }
              }
            }
          },
          orderBy: { createdAt: 'desc' },
          skip: (parseInt(page) - 1) * parseInt(limit),
          take: parseInt(limit)
        }),
        prisma.academyStudent.count({ where })
      ]);

      const formattedStudents = academyStudents.map(as => ({
        id: as.student.id,
        name: as.student.user?.name || as.student.user?.nickname,
        profileImage: as.student.user?.profileImageUrl,
        schoolName: as.student.schoolName,
        grade: as.grade || as.student.grade,
        admissionYear: as.admissionYear,
        createdAt: as.createdAt
      }));

      return success(res, {
        students: formattedStudents,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          totalPages: Math.ceil(total / parseInt(limit))
        }
      }, '학생 목록 조회 성공');
    } catch (err) {
      logger.error('Get academy students error:', { message: err.message });
      return error(res, '학생 목록 조회 중 오류가 발생했습니다.', 500);
    }
  }

  /**
   * GET /api/v1/academy/students/:studentId/reports
   * 담당 학생의 AI 리포트 목록 조회
   */
  async getStudentReports(req, res) {
    try {
      const userId = req.user.userId;
      const { studentId } = req.params;
      const { admissionType, page = 1, limit = 10 } = req.query;

      const academy = await prisma.academy.findUnique({
        where: { userId }
      });

      if (!academy) {
        return error(res, '학원 프로필을 찾을 수 없습니다.', 404);
      }

      // 해당 학생과의 관계 확인
      const academyStudent = await prisma.academyStudent.findFirst({
        where: {
          academyId: academy.id,
          studentId: parseInt(studentId)
        }
      });

      if (!academyStudent) {
        return error(res, '해당 학생에 대한 접근 권한이 없습니다.', 403);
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
      return error(res, '학생 리포트 조회 중 오류가 발생했습니다.', 500);
    }
  }

  /**
   * GET /api/v1/academy/students/:studentId/reports/:reportId
   * 담당 학생의 AI 리포트 상세 조회
   */
  async getStudentReportDetail(req, res) {
    try {
      const userId = req.user.userId;
      const { studentId, reportId } = req.params;

      const academy = await prisma.academy.findUnique({
        where: { userId }
      });

      if (!academy) {
        return error(res, '학원 프로필을 찾을 수 없습니다.', 404);
      }

      // 해당 학생과의 관계 확인
      const academyStudent = await prisma.academyStudent.findFirst({
        where: {
          academyId: academy.id,
          studentId: parseInt(studentId)
        }
      });

      if (!academyStudent) {
        return error(res, '해당 학생에 대한 접근 권한이 없습니다.', 403);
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
        return error(res, '리포트를 찾을 수 없습니다.', 404);
      }

      return success(res, report, '학생 리포트 조회 성공');
    } catch (err) {
      logger.error('Get student report detail error:', { message: err.message });
      return error(res, '학생 리포트 조회 중 오류가 발생했습니다.', 500);
    }
  }

  /**
   * GET /api/v1/academy/students/:studentId/records
   * 담당 학생의 성적/생활기록부 조회
   */
  async getStudentRecords(req, res) {
    try {
      const userId = req.user.userId;
      const { studentId } = req.params;

      const academy = await prisma.academy.findUnique({
        where: { userId }
      });

      if (!academy) {
        return error(res, '학원 프로필을 찾을 수 없습니다.', 404);
      }

      // 해당 학생과의 관계 확인
      const academyStudent = await prisma.academyStudent.findFirst({
        where: {
          academyId: academy.id,
          studentId: parseInt(studentId)
        }
      });

      if (!academyStudent) {
        return error(res, '해당 학생에 대한 접근 권한이 없습니다.', 403);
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
        return error(res, '학생을 찾을 수 없습니다.', 404);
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
      return error(res, '학생 기록 조회 중 오류가 발생했습니다.', 500);
    }
  }

  /**
   * GET /api/v1/academy/approval-status
   * 내 승인 상태 확인
   */
  async getApprovalStatus(req, res) {
    try {
      const userId = req.user.userId;

      const academy = await prisma.academy.findUnique({
        where: { userId },
        select: {
          id: true,
          name: true,
          approvalStatus: true,
          hasPurchasedPlan: true,
          approvedAt: true,
          rejectedReason: true,
          isDetailPublic: true
        }
      });

      if (!academy) {
        return error(res, '학원 프로필을 찾을 수 없습니다.', 404);
      }

      let statusMessage = '';
      switch (academy.approvalStatus) {
        case 'pending':
          statusMessage = academy.hasPurchasedPlan
            ? '이용권 구매가 확인되었습니다. 관리자 승인을 기다려주세요.'
            : '이용권을 구매하면 승인 심사가 진행됩니다.';
          break;
        case 'approved':
          statusMessage = '승인되었습니다. 상세페이지를 등록/수정할 수 있습니다.';
          break;
        case 'rejected':
          statusMessage = `승인이 거절되었습니다. 사유: ${academy.rejectedReason || '관리자에게 문의해주세요.'}`;
          break;
      }

      return success(res, {
        ...academy,
        statusMessage,
        canEditDetail: academy.approvalStatus === 'approved'
      }, '승인 상태 조회 성공');
    } catch (err) {
      logger.error('Get approval status error:', { message: err.message });
      return error(res, '승인 상태 조회 중 오류가 발생했습니다.', 500);
    }
  }
}

module.exports = new AcademyProfileController();
