/**
 * 클래스 컨트롤러
 * 컨설팅 클래스 CRUD, 검색, 필터링
 */
const { success, error } = require('../utils/response');
const logger = require('../utils/logger');
const prisma = require('../utils/prisma');
const scheduleNotificationService = require('../services/schedule-notification.service');

class ClassController {
  /**
   * GET /api/v1/classes
   * 클래스 목록 조회 (필터링, 페이지네이션)
   */
  async getClasses(req, res) {
    try {
      const { category, search, page = 1, limit = 12, instructorId, targetUniversity } = req.query;
      const userId = req.user?.userId;

      const where = {
        isActive: true,
        ...(category && category !== '전체' && {
          categories: { some: { name: category } }
        }),
        ...(instructorId && { instructors: { some: { id: parseInt(instructorId) } } }),
        ...(targetUniversity && { targetUniversities: { has: targetUniversity } }),
        ...(search && {
          OR: [
            { title: { contains: search, mode: 'insensitive' } },
            { description: { contains: search, mode: 'insensitive' } }
          ]
        })
      };

      // 로그인한 사용자의 찜 목록 조회
      let likedClassIds = new Set();
      if (userId) {
        const userLikes = await prisma.classLike.findMany({
          where: { userId },
          select: { classId: true }
        });
        likedClassIds = new Set(userLikes.map(l => l.classId));
      }

      const [classes, total] = await Promise.all([
        prisma.class.findMany({
          where,
          include: {
            instructors: {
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
            categories: {
              select: { id: true, name: true }
            }
          },
          orderBy: { createdAt: 'desc' },
          skip: (parseInt(page) - 1) * parseInt(limit),
          take: parseInt(limit)
        }),
        prisma.class.count({ where })
      ]);

      // 프론트엔드 형식에 맞게 변환
      const formattedClasses = classes.map(cls => ({
        id: cls.id,
        thumbnail: cls.thumbnailUrl || '/images/default-class.jpg',
        category: cls.categories?.[0]?.name || '',
        categories: cls.categories,
        title: cls.title,
        tags: cls.tags || [],
        price: cls.price,
        description: cls.description,
        totalSessions: cls.totalSessions,
        durationMinutes: cls.durationMinutes,
        maxStudents: cls.maxStudents,
        liked: likedClassIds.has(cls.id),
        instructors: cls.instructors.map(inst => ({
          id: inst.id,
          displayName: inst.displayName || inst.user?.name,
          profileImage: inst.user?.profileImageUrl,
          bio: inst.bio
        }))
      }));

      return success(res, {
        classes: formattedClasses,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          totalPages: Math.ceil(total / parseInt(limit))
        }
      }, '클래스 목록 조회 성공');
    } catch (err) {
      logger.error('Get classes error:', { message: err.message });
      return error(res, '클래스 목록 조회 중 오류가 발생했습니다.', 500, 'GET_CLASSES_ERROR');
    }
  }

  /**
   * GET /api/v1/classes/:id
   * 클래스 상세 조회
   */
  async getClassById(req, res) {
    try {
      const { id } = req.params;

      const cls = await prisma.class.findUnique({
        where: { id: parseInt(id) },
        include: {
          instructors: {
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
          categories: {
            select: { id: true, name: true }
          }
        }
      });

      if (!cls) {
        return error(res, '클래스를 찾을 수 없습니다.', 404, 'CLASS_NOT_FOUND');
      }

      // 프론트엔드 ConsultingSubject 형식에 맞게 변환
      const formattedClass = {
        id: cls.id,
        category: cls.category,
        categories: cls.categories,
        title: cls.title,
        thumbnail: cls.thumbnailUrl,
        detailImageUrl: cls.detailImageUrl,
        detailImageMobileUrl: cls.detailImageMobileUrl,
        usageGuideImageUrl: cls.usageGuideImageUrl,
        usageGuideImageMobileUrl: cls.usageGuideImageMobileUrl,
        detailContent: cls.detailContent,
        description: cls.description,
        applicationPeriod: '상시 접수',
        educationTime: cls.totalSessions ? `총 ${cls.totalSessions}회, ${cls.durationMinutes}분/회` : '협의',
        location: '온라인 (Discord)',
        targetAudience: '고등학생, N수생',
        manager: '교육지원부서',
        price: cls.price,
        priceFormatted: cls.price ? `${cls.price.toLocaleString()}원` : '문의',
        tags: cls.tags || [],
        totalSessions: cls.totalSessions,
        durationMinutes: cls.durationMinutes,
        maxStudents: cls.maxStudents,
        instructors: cls.instructors.map(inst => ({
          id: inst.id,
          displayName: inst.user?.name || inst.displayName,
          profileImage: inst.user?.profileImageUrl,
          bio: inst.bio,
          expertise: inst.expertise,
          teachingStyles: inst.teachingStyles,
          youtubeUrl: inst.youtubeUrl,
          instagramUrl: inst.instagramUrl
        }))
      };

      return success(res, formattedClass, '클래스 상세 조회 성공');
    } catch (err) {
      logger.error('Get class by id error:', { message: err.message });
      return error(res, '클래스 조회 중 오류가 발생했습니다.', 500, 'GET_CLASS_ERROR');
    }
  }

  /**
   * GET /api/v1/classes/:id/instructors
   * 클래스 담당 강사 목록 (해당 클래스에 등록된 강사들)
   */
  async getClassInstructors(req, res) {
    try {
      const { id } = req.params;

      const cls = await prisma.class.findUnique({
        where: { id: parseInt(id) },
        include: {
          instructors: {
            include: {
              user: {
                select: {
                  name: true,
                  nickname: true,
                  profileImageUrl: true
                }
              }
            }
          }
        }
      });

      if (!cls) {
        return error(res, '클래스를 찾을 수 없습니다.', 404, 'CLASS_NOT_FOUND');
      }

      // 해당 클래스에 등록된 강사들 반환
      const formattedInstructors = cls.instructors.map(inst => ({
        id: inst.id,
        name: inst.user?.name,
        displayName: inst.user?.name,
        profileImage: inst.user?.profileImageUrl,
        bio: inst.bio,
        expertise: inst.expertise,
        teachingStyles: inst.teachingStyles,
        studentCount: inst.displayStudentCount,
        cardTitleLine1: inst.cardTitleLine1,
        cardTitleLine2: inst.cardTitleLine2
      }));

      return success(res, formattedInstructors, '강사 목록 조회 성공');
    } catch (err) {
      logger.error('Get class instructors error:', { message: err.message });
      return error(res, '강사 목록 조회 중 오류가 발생했습니다.', 500, 'GET_INSTRUCTORS_ERROR');
    }
  }

  /**
   * POST /api/v1/classes
   * 클래스 생성 (강사/관리자)
   */
  async createClass(req, res) {
    try {
      const userId = req.user.userId;
      const {
        title, description, category, thumbnailUrl,
        detailImageUrl, detailContent,
        totalSessions, durationMinutes, price, maxStudents
      } = req.body;

      if (!title) {
        return error(res, '클래스 제목은 필수입니다.', 400, 'TITLE_REQUIRED');
      }

      // 강사 프로필 조회
      const instructor = await prisma.instructor.findUnique({
        where: { userId }
      });

      if (!instructor) {
        return error(res, '강사 프로필이 없습니다.', 403, 'NOT_INSTRUCTOR');
      }

      const cls = await prisma.class.create({
        data: {
          title,
          description,
          category,
          thumbnailUrl,
          detailImageUrl,
          detailContent,
          totalSessions,
          durationMinutes,
          price,
          maxStudents,
          isActive: true,
          instructors: {
            connect: [{ id: instructor.id }]
          }
        }
      });

      return success(res, cls, '클래스가 생성되었습니다.', 201);
    } catch (err) {
      logger.error('Create class error:', { message: err.message });
      return error(res, '클래스 생성 중 오류가 발생했습니다.', 500, 'CREATE_CLASS_ERROR');
    }
  }

  /**
   * PUT /api/v1/classes/:id
   * 클래스 수정
   */
  async updateClass(req, res) {
    try {
      const userId = req.user.userId;
      const { id } = req.params;
      const updateData = req.body;

      // 강사 프로필 조회
      const instructor = await prisma.instructor.findUnique({
        where: { userId }
      });

      // 해당 클래스에 연결된 강사인지 확인
      const cls = await prisma.class.findFirst({
        where: {
          id: parseInt(id),
          instructors: { some: { id: instructor?.id } }
        }
      });

      if (!cls) {
        return error(res, '클래스를 찾을 수 없거나 권한이 없습니다.', 404, 'CLASS_NOT_FOUND');
      }

      const updated = await prisma.class.update({
        where: { id: parseInt(id) },
        data: updateData
      });

      return success(res, updated, '클래스가 수정되었습니다.');
    } catch (err) {
      logger.error('Update class error:', { message: err.message });
      return error(res, '클래스 수정 중 오류가 발생했습니다.', 500, 'UPDATE_CLASS_ERROR');
    }
  }

  /**
   * DELETE /api/v1/classes/:id
   * 클래스 삭제 (비활성화)
   */
  async deleteClass(req, res) {
    try {
      const userId = req.user.userId;
      const { id } = req.params;

      const instructor = await prisma.instructor.findUnique({
        where: { userId }
      });

      // 해당 클래스에 연결된 강사인지 확인
      const cls = await prisma.class.findFirst({
        where: {
          id: parseInt(id),
          instructors: { some: { id: instructor?.id } }
        }
      });

      if (!cls) {
        return error(res, '클래스를 찾을 수 없거나 권한이 없습니다.', 404, 'CLASS_NOT_FOUND');
      }

      // Soft delete
      await prisma.class.update({
        where: { id: parseInt(id) },
        data: { isActive: false }
      });

      return success(res, null, '클래스가 삭제되었습니다.');
    } catch (err) {
      logger.error('Delete class error:', { message: err.message });
      return error(res, '클래스 삭제 중 오류가 발생했습니다.', 500, 'DELETE_CLASS_ERROR');
    }
  }

  /**
   * GET /api/v1/classes/categories
   * 카테고리 목록 조회
   */
  async getCategories(req, res) {
    try {
      const categories = await prisma.classCategory.findMany({
        where: { isActive: true },
        orderBy: { displayOrder: 'asc' },
        select: {
          id: true,
          name: true,
          description: true,
          _count: {
            select: { classes: true }
          }
        }
      });

      const formattedCategories = categories.map(c => ({
        id: c.id,
        name: c.name,
        description: c.description,
        count: c._count.classes
      }));

      return success(res, formattedCategories, '카테고리 목록 조회 성공');
    } catch (err) {
      logger.error('Get categories error:', { message: err.message });
      return error(res, '카테고리 조회 중 오류가 발생했습니다.', 500, 'GET_CATEGORIES_ERROR');
    }
  }

  /**
   * GET /api/v1/classes/main
   * 메인 페이지 표시용 클래스 조회
   */
  async getMainClasses(req, res) {
    try {
      const userId = req.user?.userId;

      const classes = await prisma.class.findMany({
        where: {
          isActive: true,
          displayOnMain: true
        },
        include: {
          instructors: {
            include: {
              user: {
                select: {
                  name: true,
                  profileImageUrl: true
                }
              }
            }
          },
          categories: {
            select: { id: true, name: true }
          },
          _count: {
            select: { likes: true }
          }
        },
        orderBy: { mainDisplayOrder: 'asc' },
        take: 3
      });

      // 사용자가 찜한 클래스인지 확인
      let userLikes = [];
      if (userId) {
        userLikes = await prisma.classLike.findMany({
          where: {
            userId,
            classId: { in: classes.map(c => c.id) }
          },
          select: { classId: true }
        });
      }
      const likedClassIds = new Set(userLikes.map(l => l.classId));

      const formattedClasses = classes.map(cls => ({
        id: cls.id,
        category: cls.categories?.[0]?.name || cls.category,
        categories: cls.categories || [],
        title: cls.title,
        thumbnail: cls.thumbnailUrl,
        likeCount: cls._count.likes,
        isLiked: likedClassIds.has(cls.id),
        instructors: cls.instructors.map(inst => ({
          id: inst.id,
          displayName: inst.user?.name || inst.displayName
        }))
      }));

      return success(res, formattedClasses, '메인 클래스 조회 성공');
    } catch (err) {
      logger.error('Get main classes error:', { message: err.message });
      return error(res, '메인 클래스 조회 중 오류가 발생했습니다.', 500, 'GET_MAIN_CLASSES_ERROR');
    }
  }

  /**
   * POST /api/v1/classes/:id/like
   * 클래스 찜하기
   */
  async likeClass(req, res) {
    try {
      const userId = req.user.userId;
      const classId = parseInt(req.params.id);

      // 클래스 존재 확인
      const cls = await prisma.class.findUnique({
        where: { id: classId }
      });

      if (!cls) {
        return error(res, '클래스를 찾을 수 없습니다.', 404, 'CLASS_NOT_FOUND');
      }

      // 이미 찜했는지 확인
      const existingLike = await prisma.classLike.findUnique({
        where: {
          classId_userId: { classId, userId }
        }
      });

      if (existingLike) {
        return error(res, '이미 찜한 클래스입니다.', 400, 'ALREADY_LIKED');
      }

      await prisma.classLike.create({
        data: { classId, userId }
      });

      const likeCount = await prisma.classLike.count({
        where: { classId }
      });

      return success(res, { likeCount, isLiked: true }, '클래스를 찜했습니다.');
    } catch (err) {
      logger.error('Like class error:', { message: err.message });
      return error(res, '찜하기 중 오류가 발생했습니다.', 500, 'LIKE_CLASS_ERROR');
    }
  }

  /**
   * DELETE /api/v1/classes/:id/like
   * 클래스 찜하기 취소
   */
  async unlikeClass(req, res) {
    try {
      const userId = req.user.userId;
      const classId = parseInt(req.params.id);

      const existingLike = await prisma.classLike.findUnique({
        where: {
          classId_userId: { classId, userId }
        }
      });

      if (!existingLike) {
        return error(res, '찜하지 않은 클래스입니다.', 400, 'NOT_LIKED');
      }

      await prisma.classLike.delete({
        where: {
          classId_userId: { classId, userId }
        }
      });

      const likeCount = await prisma.classLike.count({
        where: { classId }
      });

      return success(res, { likeCount, isLiked: false }, '찜하기를 취소했습니다.');
    } catch (err) {
      logger.error('Unlike class error:', { message: err.message });
      return error(res, '찜하기 취소 중 오류가 발생했습니다.', 500, 'UNLIKE_CLASS_ERROR');
    }
  }

  /**
   * GET /api/v1/classes/my-likes
   * 내가 찜한 클래스 목록
   */
  async getMyLikedClasses(req, res) {
    try {
      const userId = req.user.userId;
      const { page = 1, limit = 12 } = req.query;

      const [likes, total] = await Promise.all([
        prisma.classLike.findMany({
          where: { userId },
          include: {
            class: {
              include: {
                instructors: {
                  include: {
                    user: {
                      select: {
                        name: true,
                        profileImageUrl: true
                      }
                    }
                  }
                },
                _count: {
                  select: { likes: true }
                }
              }
            }
          },
          orderBy: { createdAt: 'desc' },
          skip: (parseInt(page) - 1) * parseInt(limit),
          take: parseInt(limit)
        }),
        prisma.classLike.count({ where: { userId } })
      ]);

      const formattedClasses = likes
        .filter(l => l.class && l.class.isActive)
        .map(l => ({
          id: l.class.id,
          category: l.class.category,
          title: l.class.title,
          thumbnail: l.class.thumbnailUrl,
          price: l.class.price,
          likeCount: l.class._count.likes,
          isLiked: true,
          instructors: l.class.instructors.map(inst => ({
            id: inst.id,
            displayName: inst.displayName || inst.user?.name
          }))
        }));

      return success(res, {
        classes: formattedClasses,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          totalPages: Math.ceil(total / parseInt(limit))
        }
      }, '찜한 클래스 목록 조회 성공');
    } catch (err) {
      logger.error('Get my liked classes error:', { message: err.message });
      return error(res, '찜한 클래스 조회 중 오류가 발생했습니다.', 500, 'GET_LIKED_CLASSES_ERROR');
    }
  }

  /**
   * GET /api/v1/admin/classes
   * 관리자용 클래스 전체 목록
   */
  async getAdminClasses(req, res) {
    try {
      const { page = 1, limit = 20, search, category, categoryId, instructorId } = req.query;

      const where = {};
      if (search) {
        where.OR = [
          { title: { contains: search, mode: 'insensitive' } },
          { description: { contains: search, mode: 'insensitive' } }
        ];
      }
      // categoryId로 필터링 (다대다 관계)
      if (categoryId) {
        where.categories = {
          some: { id: parseInt(categoryId) }
        };
      } else if (category) {
        // 하위호환: 문자열 category 필드
        where.category = category;
      }
      // instructorId로 필터링 (다대다 관계)
      if (instructorId) {
        where.instructors = {
          some: { id: parseInt(instructorId) }
        };
      }

      const [classes, total] = await Promise.all([
        prisma.class.findMany({
          where,
          include: {
            instructors: {
              include: {
                user: { select: { name: true, nickname: true } }
              }
            },
            categories: {
              select: { id: true, name: true }
            }
          },
          orderBy: { createdAt: 'desc' },
          skip: (parseInt(page) - 1) * parseInt(limit),
          take: parseInt(limit)
        }),
        prisma.class.count({ where })
      ]);

      // instructors의 displayName을 user.name으로 대체
      const formattedClasses = classes.map(cls => ({
        ...cls,
        instructors: cls.instructors.map(inst => ({
          ...inst,
          displayName: inst.user?.name || inst.displayName
        }))
      }));

      return success(res, {
        classes: formattedClasses,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          totalPages: Math.ceil(total / parseInt(limit))
        }
      }, '관리자 클래스 목록 조회 성공');
    } catch (err) {
      logger.error('Get admin classes error:', { message: err.message });
      return error(res, '클래스 목록 조회 중 오류가 발생했습니다.', 500, 'GET_ADMIN_CLASSES_ERROR');
    }
  }

  /**
   * POST /api/v1/admin/classes
   * 관리자용 클래스 생성
   */
  async adminCreateClass(req, res) {
    try {
      const {
        title, description, category, categoryIds, thumbnailUrl,
        detailImageUrl, detailImageMobileUrl, detailContent,
        usageGuideImageUrl, usageGuideImageMobileUrl,
        totalSessions, durationMinutes, price, maxStudents,
        instructorIds, isActive, displayOnMain, mainDisplayOrder, tags,
        targetUniversities,
        applicationPeriod, educationLocation, targetAudience, contactPerson, vatIncluded
      } = req.body;

      if (!title) {
        return error(res, '클래스 제목은 필수입니다.', 400, 'TITLE_REQUIRED');
      }

      // 메인 노출 최대 3개 제한
      if (displayOnMain) {
        const mainDisplayCount = await prisma.class.count({
          where: { displayOnMain: true }
        });
        if (mainDisplayCount >= 3) {
          return error(res, '메인 페이지 노출은 최대 3개까지만 가능합니다.', 400, 'MAX_MAIN_DISPLAY_EXCEEDED');
        }
      }

      // categoryIds 배열을 connect 형식으로 변환
      const categoriesConnect = categoryIds && categoryIds.length > 0
        ? { connect: categoryIds.map(id => ({ id: parseInt(id) })) }
        : undefined;

      // instructorIds 배열을 connect 형식으로 변환
      const instructorsConnect = instructorIds && instructorIds.length > 0
        ? { connect: instructorIds.map(id => ({ id: parseInt(id) })) }
        : undefined;

      const cls = await prisma.class.create({
        data: {
          title,
          description,
          category,
          thumbnailUrl,
          detailImageUrl,
          detailImageMobileUrl,
          usageGuideImageUrl,
          usageGuideImageMobileUrl,
          detailContent,
          totalSessions: totalSessions ? parseInt(totalSessions) : null,
          durationMinutes: durationMinutes ? parseInt(durationMinutes) : null,
          price: price ? parseInt(price) : null,
          maxStudents: maxStudents ? parseInt(maxStudents) : null,
          isActive: isActive !== false,
          displayOnMain: displayOnMain || false,
          mainDisplayOrder: mainDisplayOrder || 0,
          targetUniversities: targetUniversities || [],
          applicationPeriod: applicationPeriod || null,
          educationLocation: educationLocation || null,
          targetAudience: targetAudience || null,
          contactPerson: contactPerson || null,
          vatIncluded: vatIncluded !== false,
          tags: tags || [],
          categories: categoriesConnect,
          instructors: instructorsConnect
        },
        include: {
          instructors: { include: { user: { select: { name: true } } } },
          categories: { select: { id: true, name: true } }
        }
      });

      return success(res, cls, '클래스가 생성되었습니다.', 201);
    } catch (err) {
      logger.error('Admin create class error:', { message: err.message });
      return error(res, '클래스 생성 중 오류가 발생했습니다.', 500, 'ADMIN_CREATE_CLASS_ERROR');
    }
  }

  /**
   * PUT /api/v1/admin/classes/:id
   * 관리자용 클래스 수정
   */
  async adminUpdateClass(req, res) {
    try {
      const { id } = req.params;
      const {
        title, description, category, categoryIds, thumbnailUrl,
        detailImageUrl, detailImageMobileUrl, detailContent,
        usageGuideImageUrl, usageGuideImageMobileUrl,
        totalSessions, durationMinutes, price, maxStudents,
        instructorIds, isActive, displayOnMain, mainDisplayOrder, tags,
        targetUniversities,
        applicationPeriod, educationLocation, targetAudience, contactPerson, vatIncluded
      } = req.body;

      const cls = await prisma.class.findUnique({
        where: { id: parseInt(id) }
      });

      if (!cls) {
        return error(res, '클래스를 찾을 수 없습니다.', 404, 'CLASS_NOT_FOUND');
      }

      // 메인 노출 최대 3개 제한 (기존에 displayOnMain이 아닌 클래스가 true로 바뀌는 경우)
      if (displayOnMain && !cls.displayOnMain) {
        const mainDisplayCount = await prisma.class.count({
          where: { displayOnMain: true }
        });
        if (mainDisplayCount >= 3) {
          return error(res, '메인 페이지 노출은 최대 3개까지만 가능합니다.', 400, 'MAX_MAIN_DISPLAY_EXCEEDED');
        }
      }

      const updateData = {};
      if (title !== undefined) updateData.title = title;
      if (description !== undefined) updateData.description = description;
      if (category !== undefined) updateData.category = category;
      if (thumbnailUrl !== undefined) updateData.thumbnailUrl = thumbnailUrl;
      if (detailImageUrl !== undefined) updateData.detailImageUrl = detailImageUrl;
      if (detailImageMobileUrl !== undefined) updateData.detailImageMobileUrl = detailImageMobileUrl;
      if (usageGuideImageUrl !== undefined) updateData.usageGuideImageUrl = usageGuideImageUrl;
      if (usageGuideImageMobileUrl !== undefined) updateData.usageGuideImageMobileUrl = usageGuideImageMobileUrl;
      if (detailContent !== undefined) updateData.detailContent = detailContent;
      if (totalSessions !== undefined) updateData.totalSessions = totalSessions ? parseInt(totalSessions) : null;
      if (durationMinutes !== undefined) updateData.durationMinutes = durationMinutes ? parseInt(durationMinutes) : null;
      if (price !== undefined) updateData.price = price ? parseInt(price) : null;
      if (maxStudents !== undefined) updateData.maxStudents = maxStudents ? parseInt(maxStudents) : null;
      if (isActive !== undefined) updateData.isActive = isActive;
      if (displayOnMain !== undefined) updateData.displayOnMain = displayOnMain;
      if (mainDisplayOrder !== undefined) updateData.mainDisplayOrder = mainDisplayOrder;
      if (targetUniversities !== undefined) updateData.targetUniversities = targetUniversities || [];
      if (applicationPeriod !== undefined) updateData.applicationPeriod = applicationPeriod || null;
      if (educationLocation !== undefined) updateData.educationLocation = educationLocation || null;
      if (targetAudience !== undefined) updateData.targetAudience = targetAudience || null;
      if (contactPerson !== undefined) updateData.contactPerson = contactPerson || null;
      if (vatIncluded !== undefined) updateData.vatIncluded = vatIncluded;
      if (tags !== undefined) updateData.tags = tags;

      // categoryIds가 전달되면 카테고리 관계 업데이트 (기존 연결 해제 후 새로 연결)
      if (categoryIds !== undefined) {
        updateData.categories = {
          set: [], // 기존 연결 모두 해제
          connect: categoryIds.map(catId => ({ id: parseInt(catId) }))
        };
      }

      // instructorIds가 전달되면 강사 관계 업데이트 (기존 연결 해제 후 새로 연결)
      if (instructorIds !== undefined) {
        updateData.instructors = {
          set: [], // 기존 연결 모두 해제
          connect: instructorIds.map(instId => ({ id: parseInt(instId) }))
        };
      }

      const updated = await prisma.class.update({
        where: { id: parseInt(id) },
        data: updateData,
        include: {
          instructors: { include: { user: { select: { name: true } } } },
          categories: { select: { id: true, name: true } }
        }
      });

      return success(res, updated, '클래스가 수정되었습니다.');
    } catch (err) {
      logger.error('Admin update class error:', { message: err.message });
      return error(res, '클래스 수정 중 오류가 발생했습니다.', 500, 'ADMIN_UPDATE_CLASS_ERROR');
    }
  }

  /**
   * DELETE /api/v1/admin/classes/:id
   * 관리자용 클래스 삭제
   */
  async adminDeleteClass(req, res) {
    try {
      const { id } = req.params;

      const cls = await prisma.class.findUnique({
        where: { id: parseInt(id) }
      });

      if (!cls) {
        return error(res, '클래스를 찾을 수 없습니다.', 404, 'CLASS_NOT_FOUND');
      }

      await prisma.class.delete({
        where: { id: parseInt(id) }
      });

      return success(res, null, '클래스가 삭제되었습니다.');
    } catch (err) {
      logger.error('Admin delete class error:', { message: err.message });
      return error(res, '클래스 삭제 중 오류가 발생했습니다.', 500, 'ADMIN_DELETE_CLASS_ERROR');
    }
  }

  /**
   * POST /api/v1/classes/:id/consulting-request
   * 클래스 상담 신청 생성
   */
  async createConsultingRequest(req, res) {
    try {
      const { id } = req.params;
      const userId = req.user?.userId; // 로그인 선택
      const {
        name,
        phone,
        grade,
        region,
        admissionType,
        susiDetail,
        susiDetailEtcText,
        consultingRequest,
        grades,
        preferredTeacherIds,
        schedule,
        message
      } = req.body;

      // 클래스 존재 확인
      const cls = await prisma.class.findUnique({
        where: { id: parseInt(id) }
      });

      if (!cls) {
        return error(res, '클래스를 찾을 수 없습니다.', 404, 'CLASS_NOT_FOUND');
      }

      // 필수 필드 검증
      if (!name || !phone || !grade || !region || !admissionType || !consultingRequest || !schedule) {
        return error(res, '필수 정보를 모두 입력해주세요.', 400, 'REQUIRED_FIELDS_MISSING');
      }

      const consultingRequestRecord = await prisma.classConsultingRequest.create({
        data: {
          classId: parseInt(id),
          userId: userId || null,
          name,
          phone,
          grade,
          region,
          admissionType,
          susiDetail: susiDetail || null,
          susiDetailEtcText: susiDetailEtcText || null,
          consultingRequest,
          grades: grades || null,
          preferredTeacherIds: preferredTeacherIds || [],
          schedule,
          message: message || null,
          status: 'pending'
        }
      });

      return success(res, { id: consultingRequestRecord.id }, '상담 신청이 접수되었습니다.', 201);
    } catch (err) {
      logger.error('Create consulting request error:', { message: err.message });
      return error(res, '상담 신청 중 오류가 발생했습니다.', 500, 'CREATE_CONSULTING_REQUEST_ERROR');
    }
  }

  /**
   * GET /api/v1/admin/classes/consulting-requests
   * 관리자용 상담 신청 목록 조회
   */
  async getAdminConsultingRequests(req, res) {
    try {
      const { page = 1, limit = 20, status, classId, search } = req.query;

      const where = {};
      if (status) where.status = status;
      if (classId) where.classId = parseInt(classId);
      if (search) {
        where.OR = [
          { name: { contains: search, mode: 'insensitive' } },
          { phone: { contains: search, mode: 'insensitive' } }
        ];
      }

      const [requests, total] = await Promise.all([
        prisma.classConsultingRequest.findMany({
          where,
          include: {
            class: {
              select: { id: true, title: true, price: true }
            },
            user: {
              select: { id: true, name: true, email: true }
            },
            order: {
              select: { id: true, status: true, finalAmount: true, paidAt: true }
            },
            matchedInstructor: {
              select: { id: true, displayName: true, user: { select: { name: true } } }
            },
            booking: {
              select: { id: true, status: true }
            }
          },
          orderBy: { createdAt: 'desc' },
          skip: (parseInt(page) - 1) * parseInt(limit),
          take: parseInt(limit)
        }),
        prisma.classConsultingRequest.count({ where })
      ]);

      return success(res, {
        requests,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          totalPages: Math.ceil(total / parseInt(limit))
        }
      }, '상담 신청 목록 조회 성공');
    } catch (err) {
      logger.error('Get admin consulting requests error:', { message: err.message });
      return error(res, '상담 신청 목록 조회 중 오류가 발생했습니다.', 500, 'GET_CONSULTING_REQUESTS_ERROR');
    }
  }

  /**
   * GET /api/v1/admin/classes/consulting-requests/:requestId
   * 관리자용 상담 신청 상세 조회
   */
  async getAdminConsultingRequestById(req, res) {
    try {
      const { requestId } = req.params;

      const request = await prisma.classConsultingRequest.findUnique({
        where: { id: parseInt(requestId) },
        include: {
          class: {
            select: { id: true, title: true, price: true, categories: true }
          },
          user: {
            select: { id: true, name: true, email: true, phone: true }
          },
          order: {
            select: { id: true, orderNumber: true, status: true, finalAmount: true, paidAt: true }
          },
          matchedInstructor: {
            select: { id: true, displayName: true, user: { select: { name: true, email: true } } }
          },
          booking: {
            select: { id: true, status: true, totalSessions: true, remainingSessions: true }
          }
        }
      });

      if (!request) {
        return error(res, '상담 신청을 찾을 수 없습니다.', 404, 'CONSULTING_REQUEST_NOT_FOUND');
      }

      return success(res, request, '상담 신청 조회 성공');
    } catch (err) {
      logger.error('Get consulting request by id error:', { message: err.message });
      return error(res, '상담 신청 조회 중 오류가 발생했습니다.', 500, 'GET_CONSULTING_REQUEST_ERROR');
    }
  }

  /**
   * PUT /api/v1/admin/classes/consulting-requests/:requestId
   * 관리자용 상담 신청 상태 업데이트
   */
  async updateConsultingRequestStatus(req, res) {
    try {
      const { requestId } = req.params;
      const { status, adminNote, matchedInstructorId } = req.body;

      const request = await prisma.classConsultingRequest.findUnique({
        where: { id: parseInt(requestId) },
        include: { class: true }
      });

      if (!request) {
        return error(res, '상담 신청을 찾을 수 없습니다.', 404, 'CONSULTING_REQUEST_NOT_FOUND');
      }

      // 확장된 상태값: pending, contacted, paid, matched, completed, cancelled
      const validStatuses = ['pending', 'contacted', 'paid', 'matched', 'completed', 'cancelled'];
      if (status && !validStatuses.includes(status)) {
        return error(res, '유효하지 않은 상태입니다.', 400, 'INVALID_STATUS');
      }

      const updateData = {};
      if (status) updateData.status = status;
      if (adminNote !== undefined) updateData.adminNote = adminNote;
      if (matchedInstructorId !== undefined) {
        updateData.matchedInstructorId = matchedInstructorId ? parseInt(matchedInstructorId) : null;
      }

      const updated = await prisma.classConsultingRequest.update({
        where: { id: parseInt(requestId) },
        data: updateData,
        include: {
          order: { select: { id: true, status: true } },
          matchedInstructor: { select: { id: true, displayName: true } },
          booking: { select: { id: true, status: true } }
        }
      });

      return success(res, updated, '상담 신청이 업데이트되었습니다.');
    } catch (err) {
      logger.error('Update consulting request status error:', { message: err.message });
      return error(res, '상담 신청 업데이트 중 오류가 발생했습니다.', 500, 'UPDATE_CONSULTING_REQUEST_ERROR');
    }
  }

  /**
   * POST /api/v1/admin/classes/consulting-requests/:requestId/match
   * 강사 매칭 및 ClassBooking 생성
   */
  async matchInstructor(req, res) {
    try {
      const { requestId } = req.params;
      const { instructorId, totalSessions = 1 } = req.body;

      if (!instructorId) {
        return error(res, '강사 ID가 필요합니다.', 400, 'INSTRUCTOR_ID_REQUIRED');
      }

      const request = await prisma.classConsultingRequest.findUnique({
        where: { id: parseInt(requestId) },
        include: { class: true, order: true, user: true }
      });

      if (!request) {
        return error(res, '상담 신청을 찾을 수 없습니다.', 404, 'CONSULTING_REQUEST_NOT_FOUND');
      }

      // 결제 확인 (order가 있고 paid 상태인지)
      if (!request.order || request.order.status !== 'paid') {
        return error(res, '결제가 완료되지 않은 상담 신청입니다.', 400, 'PAYMENT_NOT_COMPLETED');
      }

      // 이미 매칭된 경우
      if (request.bookingId) {
        return error(res, '이미 매칭이 완료된 상담 신청입니다.', 400, 'ALREADY_MATCHED');
      }

      // 강사 확인
      const instructor = await prisma.instructor.findUnique({
        where: { id: parseInt(instructorId) }
      });

      if (!instructor) {
        return error(res, '강사를 찾을 수 없습니다.', 404, 'INSTRUCTOR_NOT_FOUND');
      }

      // Student 찾기 또는 생성
      let student = null;
      if (request.userId) {
        student = await prisma.student.findUnique({
          where: { userId: request.userId }
        });
      }

      if (!student) {
        // userId가 없거나 Student가 없으면 에러
        return error(res, '학생 정보를 찾을 수 없습니다. 회원 가입이 필요합니다.', 400, 'STUDENT_NOT_FOUND');
      }

      // 트랜잭션으로 ClassBooking 생성 및 ConsultingRequest 업데이트
      const result = await prisma.$transaction(async (tx) => {
        // ClassBooking 생성
        const booking = await tx.classBooking.create({
          data: {
            classId: request.classId,
            studentId: student.id,
            instructorId: parseInt(instructorId),
            orderId: request.order.id,
            status: 'matched',
            matchedAt: new Date(),
            totalSessions: parseInt(totalSessions),
            remainingSessions: parseInt(totalSessions)
          }
        });

        // ConsultingRequest 업데이트
        const updatedRequest = await tx.classConsultingRequest.update({
          where: { id: parseInt(requestId) },
          data: {
            status: 'matched',
            matchedInstructorId: parseInt(instructorId),
            bookingId: booking.id
          },
          include: {
            matchedInstructor: { select: { id: true, displayName: true } },
            booking: { select: { id: true, status: true } }
          }
        });

        return { booking, consultingRequest: updatedRequest };
      });

      // 매칭 완료 알림 발송 (트랜잭션 외부)
      try {
        // 강사에게 알림
        if (instructor.userId) {
          await scheduleNotificationService.sendNotification({
            userId: instructor.userId,
            type: 'class_notification',
            title: '[매칭 완료 안내]',
            content: `학생 (${student.id})와의 컨설팅 매칭이 완료되었습니다.\n\n강사 마이페이지 > 캘린더에서\n고정 수업 일정 또는\n회차별 수업 일정(매 수업 전 입력)을 등록해 주세요.\n\n등록한 수업 일정은 학생 캘린더에도 반영됩니다.`,
            linkUrl: '/instructor/mypage/calendar'
          });
        }

        // 학생에게 알림
        if (request.userId) {
          const instructorName = instructor.displayName || '담당 강사';
          await scheduleNotificationService.sendNotification({
            userId: request.userId,
            type: 'class_notification',
            title: '[매칭 완료 안내]',
            content: `${instructorName} 강사와의 컨설팅 매칭이 완료되었습니다.\n\n강사가 수업 일정을 등록하면\n마이페이지 > 캘린더에서\n수업 일정을 확인하실 수 있습니다.`,
            linkUrl: '/student/mypage/calendar'
          });
        }

        logger.info('[Matching] 매칭 완료 알림 발송', {
          bookingId: result.booking.id,
          instructorId,
          studentId: student.id
        });
      } catch (notifErr) {
        logger.warn('Failed to send matching notification:', { message: notifErr.message });
        // 알림 실패해도 매칭은 성공으로 처리
      }

      return success(res, result, '강사 매칭이 완료되었습니다.');
    } catch (err) {
      logger.error('Match instructor error:', { message: err.message });
      return error(res, '강사 매칭 중 오류가 발생했습니다.', 500, 'MATCH_INSTRUCTOR_ERROR');
    }
  }

  /**
   * POST /api/v1/admin/classes/consulting-requests/:requestId/link-order
   * 상담 신청에 결제(Order) 연결
   */
  async linkOrderToConsultingRequest(req, res) {
    try {
      const { requestId } = req.params;
      const { orderId } = req.body;

      if (!orderId) {
        return error(res, '주문 ID가 필요합니다.', 400, 'ORDER_ID_REQUIRED');
      }

      const request = await prisma.classConsultingRequest.findUnique({
        where: { id: parseInt(requestId) }
      });

      if (!request) {
        return error(res, '상담 신청을 찾을 수 없습니다.', 404, 'CONSULTING_REQUEST_NOT_FOUND');
      }

      if (request.orderId) {
        return error(res, '이미 결제가 연결된 상담 신청입니다.', 400, 'ORDER_ALREADY_LINKED');
      }

      const order = await prisma.order.findUnique({
        where: { id: parseInt(orderId) }
      });

      if (!order) {
        return error(res, '주문을 찾을 수 없습니다.', 404, 'ORDER_NOT_FOUND');
      }

      const updated = await prisma.classConsultingRequest.update({
        where: { id: parseInt(requestId) },
        data: {
          orderId: parseInt(orderId),
          status: order.status === 'PAID' ? 'paid' : request.status
        },
        include: {
          order: { select: { id: true, orderNumber: true, status: true, finalAmount: true } }
        }
      });

      return success(res, updated, '결제가 연결되었습니다.');
    } catch (err) {
      logger.error('Link order error:', { message: err.message });
      return error(res, '결제 연결 중 오류가 발생했습니다.', 500, 'LINK_ORDER_ERROR');
    }
  }

  /**
   * DELETE /api/v1/admin/classes/consulting-requests/:requestId
   * 관리자용 상담 신청 삭제
   */
  async deleteConsultingRequest(req, res) {
    try {
      const { requestId } = req.params;

      const request = await prisma.classConsultingRequest.findUnique({
        where: { id: parseInt(requestId) }
      });

      if (!request) {
        return error(res, '상담 신청을 찾을 수 없습니다.', 404, 'CONSULTING_REQUEST_NOT_FOUND');
      }

      await prisma.classConsultingRequest.delete({
        where: { id: parseInt(requestId) }
      });

      return success(res, null, '상담 신청이 삭제되었습니다.');
    } catch (err) {
      logger.error('Delete consulting request error:', { message: err.message });
      return error(res, '상담 신청 삭제 중 오류가 발생했습니다.', 500, 'DELETE_CONSULTING_REQUEST_ERROR');
    }
  }

  /**
   * POST /api/v1/admin/classes/consulting-requests/:requestId/match
   * 상담 신청에 강사 매칭 (Booking 생성)
   */
  async matchInstructorToRequest(req, res) {
    try {
      const { requestId } = req.params;
      const { instructorId, totalSessions = 1, price } = req.body;

      if (!instructorId) {
        return error(res, '강사를 선택해주세요.', 400, 'INSTRUCTOR_REQUIRED');
      }

      // 상담 신청 조회
      const request = await prisma.classConsultingRequest.findUnique({
        where: { id: parseInt(requestId) },
        include: {
          class: true,
          user: {
            include: {
              student: true
            }
          }
        }
      });

      if (!request) {
        return error(res, '상담 신청을 찾을 수 없습니다.', 404, 'CONSULTING_REQUEST_NOT_FOUND');
      }

      // 강사 확인
      const instructor = await prisma.instructor.findUnique({
        where: { id: parseInt(instructorId) }
      });

      if (!instructor) {
        return error(res, '강사를 찾을 수 없습니다.', 404, 'INSTRUCTOR_NOT_FOUND');
      }

      // 학생 프로필 필요 (booking에서 studentId는 Student의 id)
      if (!request.user?.student) {
        return error(res, '학생 프로필이 없어 매칭할 수 없습니다. 회원가입한 사용자만 매칭 가능합니다.', 400, 'STUDENT_PROFILE_REQUIRED');
      }

      // 트랜잭션으로 Booking 생성 및 상태 업데이트
      const result = await prisma.$transaction(async (tx) => {
        // Booking 생성
        const booking = await tx.classBooking.create({
          data: {
            classId: request.classId,
            studentId: request.user.student.id,
            instructorId: parseInt(instructorId),
            status: 'matched',
            matchedAt: new Date(),
            totalSessions: parseInt(totalSessions),
            remainingSessions: parseInt(totalSessions),
            paidAmount: price ? parseInt(price) : request.class.price || 0
          }
        });

        // 상담 신청 상태 업데이트
        await tx.classConsultingRequest.update({
          where: { id: parseInt(requestId) },
          data: {
            status: 'completed',
            adminNote: `강사 매칭 완료 - 강사ID: ${instructorId}, BookingID: ${booking.id}`
          }
        });

        return booking;
      });

      return success(res, result, '강사 매칭이 완료되었습니다.', 201);
    } catch (err) {
      logger.error('Match instructor error:', { message: err.message });
      return error(res, '강사 매칭 중 오류가 발생했습니다.', 500, 'MATCH_INSTRUCTOR_ERROR');
    }
  }
}

module.exports = new ClassController();
