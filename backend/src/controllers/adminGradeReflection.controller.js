/**
 * 수시 성적 반영 방법 관리 컨트롤러
 * GradeReflection CRUD API
 */

const prisma = require('../utils/prisma');
const logger = require('../utils/logger');
const { success, error } = require('../utils/response');

const adminGradeReflectionController = {
  /**
   * 목록 조회 (페이지네이션, 검색)
   * GET /api/v1/admin/grade-reflections
   */
  async getList(req, res) {
    try {
      const { page = 1, limit = 20, search = '', year = '' } = req.query;
      const skip = (parseInt(page) - 1) * parseInt(limit);

      const where = {};

      if (search) {
        where.OR = [
          { universityName: { contains: search } },
          { admissionType: { contains: search } },
          { departmentName: { contains: search } }
        ];
      }

      if (year) {
        where.year = parseInt(year);
      }

      const [items, total] = await Promise.all([
        prisma.gradeReflection.findMany({
          where,
          skip,
          take: parseInt(limit),
          orderBy: [{ universityName: 'asc' }, { admissionType: 'asc' }]
        }),
        prisma.gradeReflection.count({ where })
      ]);

      return success(res, {
        items,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          totalPages: Math.ceil(total / parseInt(limit))
        }
      });
    } catch (err) {
      logger.error('Get grade reflections error:', err);
      return error(res, '조회 실패', 500);
    }
  },

  /**
   * 단일 조회
   * GET /api/v1/admin/grade-reflections/:id
   */
  async getOne(req, res) {
    try {
      const { id } = req.params;

      const item = await prisma.gradeReflection.findUnique({
        where: { id: parseInt(id) }
      });

      if (!item) {
        return error(res, '데이터를 찾을 수 없습니다.', 404);
      }

      return success(res, item);
    } catch (err) {
      logger.error('Get grade reflection error:', err);
      return error(res, '조회 실패', 500);
    }
  },

  /**
   * 생성
   * POST /api/v1/admin/grade-reflections
   */
  async create(req, res) {
    try {
      const {
        universityName,
        admissionType,
        admissionTypeName,
        departmentName,
        reflectionRatio,
        gradeYearRatio,
        elementRatio,
        reflectionMethod,
        usedIndicator,
        gradeScores,
        year
      } = req.body;

      if (!universityName) {
        return error(res, '대학명은 필수입니다.', 400);
      }

      const item = await prisma.gradeReflection.create({
        data: {
          universityName,
          admissionType,
          admissionTypeName,
          departmentName,
          reflectionRatio,
          gradeYearRatio,
          elementRatio,
          reflectionMethod,
          usedIndicator,
          gradeScores: gradeScores ? JSON.parse(gradeScores) : null,
          year: year || new Date().getFullYear()
        }
      });

      logger.info(`Grade reflection created: ${universityName}`);
      return success(res, item, '생성 완료');
    } catch (err) {
      logger.error('Create grade reflection error:', err);
      return error(res, '생성 실패', 500);
    }
  },

  /**
   * 수정
   * PUT /api/v1/admin/grade-reflections/:id
   */
  async update(req, res) {
    try {
      const { id } = req.params;
      const {
        universityName,
        admissionType,
        admissionTypeName,
        departmentName,
        reflectionRatio,
        gradeYearRatio,
        elementRatio,
        reflectionMethod,
        usedIndicator,
        gradeScores,
        year
      } = req.body;

      const existing = await prisma.gradeReflection.findUnique({
        where: { id: parseInt(id) }
      });

      if (!existing) {
        return error(res, '데이터를 찾을 수 없습니다.', 404);
      }

      const item = await prisma.gradeReflection.update({
        where: { id: parseInt(id) },
        data: {
          universityName,
          admissionType,
          admissionTypeName,
          departmentName,
          reflectionRatio,
          gradeYearRatio,
          elementRatio,
          reflectionMethod,
          usedIndicator,
          gradeScores: gradeScores ? (typeof gradeScores === 'string' ? JSON.parse(gradeScores) : gradeScores) : null,
          year
        }
      });

      logger.info(`Grade reflection updated: ${id}`);
      return success(res, item, '수정 완료');
    } catch (err) {
      logger.error('Update grade reflection error:', err);
      return error(res, '수정 실패', 500);
    }
  },

  /**
   * 삭제
   * DELETE /api/v1/admin/grade-reflections/:id
   */
  async delete(req, res) {
    try {
      const { id } = req.params;

      const existing = await prisma.gradeReflection.findUnique({
        where: { id: parseInt(id) }
      });

      if (!existing) {
        return error(res, '데이터를 찾을 수 없습니다.', 404);
      }

      await prisma.gradeReflection.delete({
        where: { id: parseInt(id) }
      });

      logger.info(`Grade reflection deleted: ${id}`);
      return success(res, null, '삭제 완료');
    } catch (err) {
      logger.error('Delete grade reflection error:', err);
      return error(res, '삭제 실패', 500);
    }
  },

  /**
   * 통계
   * GET /api/v1/admin/grade-reflections/stats
   */
  async getStats(req, res) {
    try {
      const [total, byYear, uniqueUniversities] = await Promise.all([
        prisma.gradeReflection.count(),
        prisma.gradeReflection.groupBy({
          by: ['year'],
          _count: true,
          orderBy: { year: 'desc' }
        }),
        prisma.gradeReflection.findMany({
          select: { universityName: true },
          distinct: ['universityName']
        })
      ]);

      return success(res, {
        total,
        byYear: byYear.map(y => ({ year: y.year, count: y._count })),
        uniqueUniversityCount: uniqueUniversities.length
      });
    } catch (err) {
      logger.error('Get grade reflection stats error:', err);
      return error(res, '통계 조회 실패', 500);
    }
  },

  /**
   * 대학 목록 (자동완성용)
   * GET /api/v1/admin/grade-reflections/universities
   */
  async getUniversities(req, res) {
    try {
      const universities = await prisma.gradeReflection.findMany({
        select: { universityName: true },
        distinct: ['universityName'],
        orderBy: { universityName: 'asc' }
      });

      return success(res, universities.map(u => u.universityName));
    } catch (err) {
      logger.error('Get universities error:', err);
      return error(res, '대학 목록 조회 실패', 500);
    }
  },

  /**
   * 연도 목록
   * GET /api/v1/admin/grade-reflections/years
   */
  async getYears(req, res) {
    try {
      const years = await prisma.gradeReflection.findMany({
        select: { year: true },
        distinct: ['year'],
        orderBy: { year: 'desc' }
      });

      return success(res, years.map(y => y.year));
    } catch (err) {
      logger.error('Get years error:', err);
      return error(res, '연도 목록 조회 실패', 500);
    }
  }
};

module.exports = adminGradeReflectionController;
