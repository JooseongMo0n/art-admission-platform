/**
 * 관리자용 회원 관리 컨트롤러
 */

const prisma = require('../utils/prisma');
const { success, error } = require('../utils/response');
const logger = require('../utils/logger');

/**
 * GET /api/v1/admin/users
 * 전체 회원 목록 조회 (페이지네이션, 필터링)
 */
exports.getUsers = async (req, res) => {
  try {
    const {
      page = 1,
      limit = 10,
      search,
      role,
      status, // active, inactive, suspended
      sortBy = 'createdAt',
      sortOrder = 'desc'
    } = req.query;

    const skip = (parseInt(page) - 1) * parseInt(limit);
    const take = parseInt(limit);

    // 필터 조건 구성
    const where = {
      deletedAt: null, // 탈퇴하지 않은 회원만
      ...(role && { role }),
      ...(status === 'active' && { isActive: true }),
      ...(status === 'inactive' && { isActive: false }),
      ...(status === 'suspended' && { isActive: false }), // suspended도 isActive: false로 처리
      ...(search && {
        OR: [
          { name: { contains: search, mode: 'insensitive' } },
          { email: { contains: search, mode: 'insensitive' } },
          { nickname: { contains: search, mode: 'insensitive' } }
        ]
      })
    };

    // 정렬 조건
    const orderBy = { [sortBy]: sortOrder };

    const [users, total] = await Promise.all([
      prisma.user.findMany({
        where,
        select: {
          id: true,
          email: true,
          name: true,
          nickname: true,
          phone: true,
          role: true,
          profileImageUrl: true,
          isActive: true,
          createdAt: true,
          updatedAt: true,
          student: {
            select: {
              schoolName: true,
              grade: true
            }
          },
          instructor: {
            select: {
              displayName: true,
              isVerified: true
            }
          },
          academy: {
            select: {
              name: true
            }
          },
          teacher: {
            select: {
              displayName: true
            }
          }
        },
        orderBy,
        skip,
        take
      }),
      prisma.user.count({ where })
    ]);

    // 응답 데이터 포맷팅
    const formattedUsers = users.map(user => ({
      id: user.id,
      name: user.name || user.nickname || '(이름 없음)',
      email: user.email,
      phone: user.phone,
      role: user.role,
      profileImageUrl: user.profileImageUrl,
      status: user.isActive ? 'active' : 'suspended',
      createdAt: user.createdAt,
      // 역할별 추가 정보
      ...(user.student && {
        schoolName: user.student.schoolName,
        grade: user.student.grade
      }),
      ...(user.instructor && {
        displayName: user.instructor.displayName,
        isVerified: user.instructor.isVerified
      }),
      ...(user.academy && {
        academyName: user.academy.name
      }),
      ...(user.teacher && {
        displayName: user.teacher.displayName
      })
    }));

    return success(res, {
      users: formattedUsers,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        totalPages: Math.ceil(total / take)
      }
    }, '회원 목록 조회 성공');
  } catch (err) {
    logger.error('Admin get users error:', { message: err.message });
    return error(res, '회원 목록 조회 중 오류가 발생했습니다.', 500, 'GET_USERS_ERROR');
  }
};

/**
 * GET /api/v1/admin/users/:id
 * 회원 상세 조회
 */
exports.getUserDetail = async (req, res) => {
  try {
    const { id } = req.params;

    const user = await prisma.user.findUnique({
      where: { id },
      include: {
        student: true,
        instructor: true,
        academy: true,
        teacher: true,
        snsLogins: {
          select: {
            provider: true,
            createdAt: true
          }
        },
        orders: {
          take: 10,
          orderBy: { createdAt: 'desc' },
          select: {
            id: true,
            totalAmount: true,
            status: true,
            createdAt: true
          }
        },
        _count: {
          select: {
            orders: true,
            communityPosts: true,
            communityComments: true
          }
        }
      }
    });

    if (!user) {
      return error(res, '회원을 찾을 수 없습니다.', 404, 'USER_NOT_FOUND');
    }

    return success(res, {
      ...user,
      status: user.isActive ? 'active' : 'suspended'
    }, '회원 상세 조회 성공');
  } catch (err) {
    logger.error('Admin get user detail error:', { message: err.message });
    return error(res, '회원 상세 조회 중 오류가 발생했습니다.', 500, 'GET_USER_DETAIL_ERROR');
  }
};

/**
 * PUT /api/v1/admin/users/:id/status
 * 회원 상태 변경 (활성화/정지)
 */
exports.updateUserStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body; // 'active' or 'suspended'

    if (!['active', 'suspended'].includes(status)) {
      return error(res, '유효하지 않은 상태값입니다.', 400, 'INVALID_STATUS');
    }

    const user = await prisma.user.findUnique({
      where: { id }
    });

    if (!user) {
      return error(res, '회원을 찾을 수 없습니다.', 404, 'USER_NOT_FOUND');
    }

    const updatedUser = await prisma.user.update({
      where: { id },
      data: {
        isActive: status === 'active'
      },
      select: {
        id: true,
        name: true,
        email: true,
        isActive: true
      }
    });

    // 관리자 로그 기록
    await prisma.adminLog.create({
      data: {
        adminId: req.user.userId,
        action: status === 'active' ? 'USER_ACTIVATED' : 'USER_SUSPENDED',
        targetType: 'User',
        targetId: id,
        details: { previousStatus: user.isActive ? 'active' : 'suspended', newStatus: status }
      }
    });

    return success(res, {
      ...updatedUser,
      status: updatedUser.isActive ? 'active' : 'suspended'
    }, `회원이 ${status === 'active' ? '활성화' : '정지'}되었습니다.`);
  } catch (err) {
    logger.error('Admin update user status error:', { message: err.message });
    return error(res, '회원 상태 변경 중 오류가 발생했습니다.', 500, 'UPDATE_STATUS_ERROR');
  }
};

/**
 * PUT /api/v1/admin/users/:id/role
 * 회원 역할 변경 (teacher → instructor)
 */
exports.updateUserRole = async (req, res) => {
  try {
    const { id } = req.params;
    const { newRole } = req.body;

    // 현재는 teacher → instructor 변경만 지원
    if (newRole !== 'instructor') {
      return error(res, '지원하지 않는 역할 변경입니다.', 400, 'INVALID_ROLE_CHANGE');
    }

    const user = await prisma.user.findUnique({
      where: { id },
      include: {
        teacher: true,
        instructor: true
      }
    });

    if (!user) {
      return error(res, '회원을 찾을 수 없습니다.', 404, 'USER_NOT_FOUND');
    }

    if (user.role !== 'teacher') {
      return error(res, 'teacher 역할의 회원만 instructor로 변경할 수 있습니다.', 400, 'INVALID_CURRENT_ROLE');
    }

    if (user.instructor) {
      return error(res, '이미 instructor 프로필이 존재합니다.', 400, 'INSTRUCTOR_EXISTS');
    }

    // 트랜잭션으로 역할 변경 + instructor 프로필 생성
    const result = await prisma.$transaction(async (tx) => {
      // 1. 사용자 역할 변경
      const updatedUser = await tx.user.update({
        where: { id },
        data: { role: 'instructor' }
      });

      // 2. Instructor 프로필 생성 (teacher 정보 기반)
      const instructorData = {
        userId: id,
        displayName: user.teacher?.displayName || user.name || user.nickname,
        bio: user.teacher?.bio || '',
        expertise: user.teacher?.expertise || [],
        isVerified: true, // 관리자가 승인했으므로 검증됨
        isMatchable: true // 계약 강사로 등록
      };

      const instructor = await tx.instructor.create({
        data: instructorData
      });

      return { user: updatedUser, instructor };
    });

    // 관리자 로그 기록
    await prisma.adminLog.create({
      data: {
        adminId: req.user.userId,
        action: 'USER_ROLE_CHANGED',
        targetType: 'User',
        targetId: id,
        details: { previousRole: 'teacher', newRole: 'instructor' }
      }
    });

    logger.info(`User role changed: ${id} from teacher to instructor`);

    return success(res, {
      userId: id,
      previousRole: 'teacher',
      newRole: 'instructor',
      instructorId: result.instructor.id
    }, '역할이 instructor로 변경되었습니다.');
  } catch (err) {
    logger.error('Admin update user role error:', { message: err.message, stack: err.stack });
    return error(res, '역할 변경 중 오류가 발생했습니다.', 500, 'UPDATE_ROLE_ERROR');
  }
};

/**
 * GET /api/v1/admin/users/stats
 * 회원 통계
 */
exports.getUserStats = async (req, res) => {
  try {
    // 전체 회원 수
    const totalUsers = await prisma.user.count({
      where: { deletedAt: null }
    });

    // 역할별 회원 수
    const usersByRole = await prisma.user.groupBy({
      by: ['role'],
      where: { deletedAt: null },
      _count: { id: true }
    });

    // 상태별 회원 수
    const activeUsers = await prisma.user.count({
      where: { deletedAt: null, isActive: true }
    });

    const suspendedUsers = await prisma.user.count({
      where: { deletedAt: null, isActive: false }
    });

    // 최근 가입 회원 (7일)
    const recentSignups = await prisma.user.count({
      where: {
        deletedAt: null,
        createdAt: {
          gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)
        }
      }
    });

    return success(res, {
      total: totalUsers,
      byRole: usersByRole.reduce((acc, item) => {
        acc[item.role] = item._count.id;
        return acc;
      }, {}),
      byStatus: {
        active: activeUsers,
        suspended: suspendedUsers
      },
      recentSignups
    }, '회원 통계 조회 성공');
  } catch (err) {
    logger.error('Admin get user stats error:', { message: err.message });
    return error(res, '회원 통계 조회 중 오류가 발생했습니다.', 500, 'GET_STATS_ERROR');
  }
};
