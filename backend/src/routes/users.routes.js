/**
 * 사용자 라우트
 */
const express = require('express');
const router = express.Router();
const { success, error } = require('../utils/response');
const logger = require('../utils/logger');
const prisma = require('../utils/prisma');
const { authenticate } = require('../middleware/auth.middleware');

/**
 * GET /api/v1/users/public/:userId
 * 특정 사용자의 공개 프로필 조회 (인증 불필요)
 */
router.get('/public/:userId', async (req, res) => {
  try {
    const { userId } = req.params;

    const user = await prisma.user.findUnique({
      where: { id: userId },
      include: {
        student: true,
        instructor: {
          include: {
            classes: {
              where: { isActive: true },
              orderBy: { createdAt: 'desc' },
              include: {
                categories: true
              }
            }
          }
        },
        teacher: true,
        academy: true
      }
    });

    if (!user) {
      return error(res, '사용자를 찾을 수 없습니다.', 404, 'USER_NOT_FOUND');
    }

    // 공개 프로필 정보
    const profile = {
      id: user.id,
      nickname: user.nickname || user.name || '사용자',
      profileImageUrl: user.profileImageUrl,
      role: user.role
    };

    // role별 공개 정보
    switch (user.role) {
      case 'student':
        if (user.student) {
          profile.student = {
            schoolName: user.student.schoolName,
            schoolType: user.student.schoolType,
            grade: user.student.grade
          };
        }
        break;
      case 'instructor':
        if (user.instructor) {
          profile.instructor = {
            id: user.instructor.id,
            displayName: user.instructor.displayName,
            introduction: user.instructor.introduction,
            bio: user.instructor.bio,
            expertise: user.instructor.expertise,
            educationBackground: user.instructor.educationBackground,
            careerSummary: user.instructor.careerSummary,
            teachingStyles: user.instructor.teachingStyles,
            youtubeUrl: user.instructor.youtubeUrl,
            instagramUrl: user.instructor.instagramUrl,
            blogUrl: user.instructor.blogUrl,
            detailImages: user.instructor.detailImages || [],
            classes: (user.instructor.classes || []).map(cls => ({
              id: cls.id,
              title: cls.title,
              category: cls.category,
              categories: cls.categories || [],
              tags: cls.tags || [],
              price: cls.price,
              thumbnailUrl: cls.thumbnailUrl
            }))
          };
        }
        break;
      case 'teacher':
        if (user.teacher) {
          profile.teacher = {
            displayName: user.teacher.displayName,
            bio: user.teacher.bio,
            careerSummary: user.teacher.careerSummary,
            teachingStyles: user.teacher.teachingStyles,
            youtubeUrl: user.teacher.youtubeUrl,
            instagramUrl: user.teacher.instagramUrl,
            blogUrl: user.teacher.blogUrl
          };
        }
        break;
      case 'academy':
        if (user.academy) {
          profile.academy = {
            name: user.academy.name,
            address: user.academy.address,
            description: user.academy.description,
            websiteUrl: user.academy.websiteUrl,
            blogUrl: user.academy.blogUrl,
            youtubeUrl: user.academy.youtubeUrl,
            instagramUrl: user.academy.instagramUrl
          };
        }
        break;
    }

    return success(res, profile, '프로필 조회 성공');
  } catch (err) {
    logger.error('Get public profile error:', { message: err.message });
    return error(res, '프로필 조회 중 오류가 발생했습니다.', 500, 'GET_PROFILE_ERROR');
  }
});

// 이 아래로는 인증 필요
router.use(authenticate);

/**
 * GET /api/v1/users/me
 * 내 프로필 조회 (role에 따라 다른 정보 반환)
 */
router.get('/me', async (req, res) => {
  try {
    const userId = req.user.userId;

    const user = await prisma.user.findUnique({
      where: { id: userId },
      include: {
        student: true,
        instructor: true,
        teacher: true,
        academy: true
      }
    });

    if (!user) {
      return error(res, '사용자를 찾을 수 없습니다.', 404, 'USER_NOT_FOUND');
    }

    // 기본 프로필 정보
    const profile = {
      id: user.id,
      email: user.email,
      name: user.name,
      nickname: user.nickname,
      phone: user.phone,
      profileImageUrl: user.profileImageUrl,
      role: user.role,
      createdAt: user.createdAt
    };

    // role별 추가 정보
    switch (user.role) {
      case 'student':
        if (user.student) {
          profile.student = {
            schoolName: user.student.schoolName,
            schoolType: user.student.schoolType,
            grade: user.student.grade,
            graduationStatus: user.student.graduationStatus,
            targetYear: user.student.targetYear
          };
        }
        break;
      case 'instructor':
        if (user.instructor) {
          profile.instructor = {
            displayName: user.instructor.displayName,
            bio: user.instructor.bio,
            expertise: user.instructor.expertise,
            educationBackground: user.instructor.educationBackground,
            careerSummary: user.instructor.careerSummary,
            teachingStyles: user.instructor.teachingStyles,
            youtubeUrl: user.instructor.youtubeUrl,
            instagramUrl: user.instructor.instagramUrl,
            isVerified: user.instructor.isVerified,
            isMatchable: user.instructor.isMatchable
          };
        }
        break;
      case 'teacher':
        if (user.teacher) {
          profile.teacher = {
            displayName: user.teacher.displayName,
            bio: user.teacher.bio,
            educationBackground: user.teacher.educationBackground,
            careerSummary: user.teacher.careerSummary,
            teachingStyles: user.teacher.teachingStyles,
            youtubeUrl: user.teacher.youtubeUrl,
            instagramUrl: user.teacher.instagramUrl
          };
        }
        break;
      case 'academy':
        if (user.academy) {
          profile.academy = {
            name: user.academy.name,
            businessNumber: user.academy.businessNumber,
            address: user.academy.address,
            contactPhone: user.academy.contactPhone,
            description: user.academy.description,
            websiteUrl: user.academy.websiteUrl,
            blogUrl: user.academy.blogUrl,
            youtubeUrl: user.academy.youtubeUrl,
            instagramUrl: user.academy.instagramUrl
          };
        }
        break;
    }

    return success(res, profile, '프로필 조회 성공');
  } catch (err) {
    logger.error('Get profile error:', { message: err.message });
    return error(res, '프로필 조회 중 오류가 발생했습니다.', 500, 'GET_PROFILE_ERROR');
  }
});

/**
 * PUT /api/v1/users/me
 * 사용자 정보 수정 (name, nickname, profileImageUrl)
 */
router.put('/me', async (req, res) => {
  try {
    const userId = req.user.userId;
    const { name, nickname, profileImageUrl } = req.body;

    // 닉네임 중복 체크 (본인 제외)
    if (nickname) {
      const existingUser = await prisma.user.findFirst({
        where: {
          nickname,
          NOT: { id: userId }
        }
      });

      if (existingUser) {
        return error(res, '이미 사용 중인 닉네임입니다.', 400, 'NICKNAME_EXISTS');
      }
    }

    const updatedUser = await prisma.user.update({
      where: { id: userId },
      data: {
        ...(name !== undefined && { name }),
        ...(nickname !== undefined && { nickname }),
        ...(profileImageUrl !== undefined && { profileImageUrl })
      }
    });

    return success(res, {
      id: updatedUser.id,
      email: updatedUser.email,
      name: updatedUser.name,
      nickname: updatedUser.nickname,
      profileImageUrl: updatedUser.profileImageUrl,
      role: updatedUser.role
    }, '사용자 정보가 수정되었습니다.');
  } catch (err) {
    logger.error('Update user error:', { message: err.message });
    return error(res, '사용자 정보 수정 중 오류가 발생했습니다.', 500, 'UPDATE_USER_ERROR');
  }
});

/**
 * DELETE /api/v1/users/me
 * 회원 탈퇴 (soft delete)
 */
router.delete('/me', async (req, res) => {
  try {
    const userId = req.user.userId;

    // soft delete - deletedAt 설정
    await prisma.user.update({
      where: { id: userId },
      data: {
        deletedAt: new Date(),
        isActive: false
      }
    });

    return success(res, null, '회원 탈퇴가 완료되었습니다.');
  } catch (err) {
    logger.error('Delete user error:', { message: err.message });
    return error(res, '회원 탈퇴 중 오류가 발생했습니다.', 500, 'DELETE_USER_ERROR');
  }
});

/**
 * PUT /api/v1/users/teacher
 * 강사(teacher) 프로필 수정
 */
router.put('/teacher', async (req, res) => {
  try {
    const userId = req.user.userId;
    const { bio, educationBackground, careerSummary, teachingStyles, youtubeUrl, instagramUrl } = req.body;

    // 사용자 역할 확인
    const user = await prisma.user.findUnique({
      where: { id: userId },
      include: { teacher: true }
    });

    if (!user) {
      return error(res, '사용자를 찾을 수 없습니다.', 404, 'USER_NOT_FOUND');
    }

    if (user.role !== 'teacher') {
      return error(res, '강사만 접근 가능합니다.', 403, 'FORBIDDEN');
    }

    // teacher 프로필이 없으면 생성
    let teacher = user.teacher;
    if (!teacher) {
      teacher = await prisma.teacher.create({
        data: { userId }
      });
    }

    // 프로필 업데이트
    const updatedTeacher = await prisma.teacher.update({
      where: { userId },
      data: {
        ...(bio !== undefined && { bio }),
        ...(educationBackground !== undefined && { educationBackground }),
        ...(careerSummary !== undefined && { careerSummary }),
        ...(teachingStyles !== undefined && { teachingStyles }),
        ...(youtubeUrl !== undefined && { youtubeUrl }),
        ...(instagramUrl !== undefined && { instagramUrl })
      }
    });

    return success(res, updatedTeacher, '강사 프로필이 수정되었습니다.');
  } catch (err) {
    logger.error('Update teacher profile error:', { message: err.message });
    return error(res, '강사 프로필 수정 중 오류가 발생했습니다.', 500, 'UPDATE_TEACHER_ERROR');
  }
});

/**
 * PUT /api/v1/users/academy
 * 학원(academy) 프로필 수정
 */
router.put('/academy', async (req, res) => {
  try {
    const userId = req.user.userId;
    const {
      name,
      description,
      address,
      contactPhone,
      websiteUrl,
      blogUrl,
      youtubeUrl,
      instagramUrl
    } = req.body;

    // 사용자 역할 확인
    const user = await prisma.user.findUnique({
      where: { id: userId },
      include: { academy: true }
    });

    if (!user) {
      return error(res, '사용자를 찾을 수 없습니다.', 404, 'USER_NOT_FOUND');
    }

    if (user.role !== 'academy') {
      return error(res, '학원 관리자만 접근 가능합니다.', 403, 'FORBIDDEN');
    }

    // academy 프로필이 없으면 생성
    let academy = user.academy;
    if (!academy) {
      academy = await prisma.academy.create({
        data: { userId }
      });
    }

    // 프로필 업데이트
    const updatedAcademy = await prisma.academy.update({
      where: { userId },
      data: {
        ...(name !== undefined && { name }),
        ...(description !== undefined && { description }),
        ...(address !== undefined && { address }),
        ...(contactPhone !== undefined && { contactPhone }),
        ...(websiteUrl !== undefined && { websiteUrl }),
        ...(blogUrl !== undefined && { blogUrl }),
        ...(youtubeUrl !== undefined && { youtubeUrl }),
        ...(instagramUrl !== undefined && { instagramUrl })
      }
    });

    return success(res, updatedAcademy, '학원 프로필이 수정되었습니다.');
  } catch (err) {
    logger.error('Update academy profile error:', { message: err.message });
    return error(res, '학원 프로필 수정 중 오류가 발생했습니다.', 500, 'UPDATE_ACADEMY_ERROR');
  }
});

/**
 * GET /api/v1/users/academy/students
 * 학원 소속 학생 목록 조회 (이용권별 그룹화 포함)
 */
router.get('/academy/students', async (req, res) => {
  try {
    const userId = req.user.userId;
    const { search, grade, page = 1, limit = 20 } = req.query;

    // 학원 프로필 조회
    const academy = await prisma.academy.findUnique({
      where: { userId }
    });

    if (!academy) {
      return error(res, '학원 프로필이 없습니다.', 404, 'ACADEMY_NOT_FOUND');
    }

    const where = {
      academyId: academy.id,
      ...(grade && { grade }),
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
                select: {
                  name: true,
                  nickname: true,
                  email: true,
                  phone: true,
                  profileImageUrl: true
                }
              },
              targetUniversities: {
                orderBy: { priority: 'asc' },
                take: 3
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
      id: as.id,
      studentId: as.studentId,
      name: as.student.user?.name || '',
      nickname: as.student.user?.nickname || '',
      email: as.student.user?.email,
      phone: as.student.user?.phone,
      profileImage: as.student.user?.profileImageUrl,
      grade: as.grade || as.student.grade || '',
      school: as.student.schoolName || '',
      schoolType: as.student.schoolType || '',
      admissionYear: as.admissionYear || '',
      targetUniversities: as.student.targetUniversities.map(tu => ({
        universityName: tu.universityName,
        department: tu.department,
        priority: tu.priority
      })),
      createdAt: as.createdAt
    }));

    // 학원의 이용권 조회
    const tickets = await prisma.usageCredit.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' }
    });

    // 이용권별 통계 계산
    let susiTotal = 0, susiRemaining = 0;
    let jeongsiTotal = 0, jeongsiRemaining = 0;

    tickets.forEach(ticket => {
      // category 기준으로 분류 (category가 없으면 수시로 기본 처리)
      const isJeongsi = ticket.category === '정시';
      const isSusi = ticket.category === '수시' || (!ticket.category && ticket.creditType === 'ai_report');

      if (isJeongsi) {
        jeongsiTotal += ticket.totalCount;
        jeongsiRemaining += ticket.remainingCount;
      } else if (isSusi) {
        susiTotal += ticket.totalCount;
        susiRemaining += ticket.remainingCount;
      }
    });

    // 프론트엔드 기대 구조: ticketGroups
    const ticketGroups = [
      {
        id: 'susi',
        type: 'AI 수시 분석 이용권',
        total: susiTotal,
        remaining: susiRemaining,
        students: formattedStudents
      },
      {
        id: 'jeongsi',
        type: 'AI 정시 분석 이용권',
        total: jeongsiTotal,
        remaining: jeongsiRemaining,
        students: formattedStudents
      }
    ];

    // 학년별 통계
    const gradeStats = await prisma.academyStudent.groupBy({
      by: ['grade'],
      where: { academyId: academy.id },
      _count: { id: true }
    });

    return success(res, {
      ticketGroups,
      students: formattedStudents,
      stats: {
        total,
        susiTotal,
        susiRemaining,
        jeongsiTotal,
        jeongsiRemaining,
        byGrade: gradeStats.reduce((acc, g) => {
          acc[g.grade || 'unknown'] = g._count.id;
          return acc;
        }, {})
      },
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        totalPages: Math.ceil(total / parseInt(limit))
      }
    }, '학생 목록 조회 성공');
  } catch (err) {
    logger.error('Get academy students error:', { message: err.message });
    return error(res, '학생 목록 조회 중 오류가 발생했습니다.', 500, 'GET_STUDENTS_ERROR');
  }
});

/**
 * POST /api/v1/users/academy/students
 * 학원에 학생 등록
 */
router.post('/academy/students', async (req, res) => {
  try {
    const userId = req.user.userId;
    const { studentEmail, grade, admissionYear } = req.body;

    if (!studentEmail) {
      return error(res, '학생 이메일을 입력해주세요.', 400, 'MISSING_EMAIL');
    }

    const academy = await prisma.academy.findUnique({
      where: { userId }
    });

    if (!academy) {
      return error(res, '학원 프로필이 없습니다.', 404, 'ACADEMY_NOT_FOUND');
    }

    // 학생 조회
    const studentUser = await prisma.user.findUnique({
      where: { email: studentEmail },
      include: { student: true }
    });

    if (!studentUser || !studentUser.student) {
      return error(res, '해당 이메일의 학생을 찾을 수 없습니다.', 404, 'STUDENT_NOT_FOUND');
    }

    // 이미 등록되어 있는지 확인
    const existing = await prisma.academyStudent.findFirst({
      where: {
        academyId: academy.id,
        studentId: studentUser.student.id
      }
    });

    if (existing) {
      return error(res, '이미 등록된 학생입니다.', 400, 'ALREADY_REGISTERED');
    }

    const academyStudent = await prisma.academyStudent.create({
      data: {
        academyId: academy.id,
        studentId: studentUser.student.id,
        grade,
        admissionYear
      },
      include: {
        student: {
          include: {
            user: { select: { name: true, nickname: true } }
          }
        }
      }
    });

    return success(res, academyStudent, '학생이 등록되었습니다.', 201);
  } catch (err) {
    logger.error('Add academy student error:', { message: err.message });
    return error(res, '학생 등록 중 오류가 발생했습니다.', 500, 'ADD_STUDENT_ERROR');
  }
});

/**
 * DELETE /api/v1/users/academy/students/:studentId
 * 학원에서 학생 삭제
 */
router.delete('/academy/students/:studentId', async (req, res) => {
  try {
    const userId = req.user.userId;
    const { studentId } = req.params;

    const academy = await prisma.academy.findUnique({
      where: { userId }
    });

    if (!academy) {
      return error(res, '학원 프로필이 없습니다.', 404, 'ACADEMY_NOT_FOUND');
    }

    const academyStudent = await prisma.academyStudent.findFirst({
      where: {
        academyId: academy.id,
        studentId: parseInt(studentId)
      }
    });

    if (!academyStudent) {
      return error(res, '등록된 학생을 찾을 수 없습니다.', 404, 'STUDENT_NOT_FOUND');
    }

    await prisma.academyStudent.delete({
      where: { id: academyStudent.id }
    });

    return success(res, null, '학생이 삭제되었습니다.');
  } catch (err) {
    logger.error('Delete academy student error:', { message: err.message });
    return error(res, '학생 삭제 중 오류가 발생했습니다.', 500, 'DELETE_STUDENT_ERROR');
  }
});

module.exports = router;
