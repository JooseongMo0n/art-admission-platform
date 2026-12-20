/**
 * 관리자 합격생 생기부 데이터 컨트롤러
 * 합격생 생기부 데이터 CRUD (전년도 합격생 평균 통계용)
 */
const { success, error } = require('../utils/response');
const logger = require('../utils/logger');
const prisma = require('../utils/prisma');

class AdminAdmittedStudentController {
  /**
   * GET /api/v1/admin/admitted-students
   * 합격생 목록 조회
   */
  async getList(req, res) {
    try {
      const {
        universityId,
        departmentId,
        year,
        admissionType,
        admissionCategory,
        page = 1,
        limit = 20
      } = req.query;

      const where = {};
      if (universityId) where.universityId = parseInt(universityId);
      if (departmentId) where.departmentId = parseInt(departmentId);
      if (year) where.year = parseInt(year);
      if (admissionType) where.admissionType = admissionType;
      if (admissionCategory) where.admissionCategory = admissionCategory;

      const [records, total] = await Promise.all([
        prisma.admittedStudentRecord.findMany({
          where,
          include: {
            university: { select: { id: true, name: true, code: true } },
            department: { select: { id: true, name: true } }
          },
          orderBy: [
            { year: 'desc' },
            { university: { name: 'asc' } },
            { department: { name: 'asc' } }
          ],
          skip: (parseInt(page) - 1) * parseInt(limit),
          take: parseInt(limit)
        }),
        prisma.admittedStudentRecord.count({ where })
      ]);

      return success(res, {
        records,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          totalPages: Math.ceil(total / parseInt(limit))
        }
      }, '합격생 목록 조회 성공');
    } catch (err) {
      logger.error('Get admitted students error:', { message: err.message });
      return error(res, '목록 조회 중 오류가 발생했습니다.', 500, 'LIST_ERROR');
    }
  }

  /**
   * GET /api/v1/admin/admitted-students/:id
   * 합격생 상세 조회
   */
  async getOne(req, res) {
    try {
      const { id } = req.params;

      const record = await prisma.admittedStudentRecord.findUnique({
        where: { id: parseInt(id) },
        include: {
          university: { select: { id: true, name: true, code: true } },
          department: { select: { id: true, name: true } }
        }
      });

      if (!record) {
        return error(res, '합격생 데이터를 찾을 수 없습니다.', 404, 'NOT_FOUND');
      }

      return success(res, record, '합격생 상세 조회 성공');
    } catch (err) {
      logger.error('Get admitted student error:', { message: err.message });
      return error(res, '조회 중 오류가 발생했습니다.', 500, 'GET_ERROR');
    }
  }

  /**
   * POST /api/v1/admin/admitted-students
   * 합격생 데이터 생성
   */
  async create(req, res) {
    try {
      const {
        universityId,
        departmentId,
        year,
        admissionType,
        admissionCategory,
        academicScore,
        careerScore,
        communityScore,
        recordData,
        note
      } = req.body;

      // 필수 필드 검증
      if (!universityId || !year || !admissionType) {
        return error(res, '대학, 입학년도, 전형명은 필수입니다.', 400, 'VALIDATION_ERROR');
      }

      // 대학 존재 확인
      const university = await prisma.university.findUnique({
        where: { id: parseInt(universityId) }
      });
      if (!university) {
        return error(res, '존재하지 않는 대학입니다.', 404, 'UNIVERSITY_NOT_FOUND');
      }

      // 학과 존재 확인 (선택)
      if (departmentId) {
        const department = await prisma.department.findUnique({
          where: { id: parseInt(departmentId) }
        });
        if (!department) {
          return error(res, '존재하지 않는 학과입니다.', 404, 'DEPARTMENT_NOT_FOUND');
        }
      }

      // 총점 계산 (300점 만점)
      const academic = academicScore ? parseFloat(academicScore) : 0;
      const career = careerScore ? parseFloat(careerScore) : 0;
      const community = communityScore ? parseFloat(communityScore) : 0;
      const totalScore = academic + career + community;

      const record = await prisma.admittedStudentRecord.create({
        data: {
          universityId: parseInt(universityId),
          departmentId: departmentId ? parseInt(departmentId) : null,
          year: parseInt(year),
          admissionType,
          admissionCategory: admissionCategory || null,
          academicScore: academicScore ? parseFloat(academicScore) : null,
          careerScore: careerScore ? parseFloat(careerScore) : null,
          communityScore: communityScore ? parseFloat(communityScore) : null,
          totalScore: totalScore > 0 ? totalScore : null,
          recordData: recordData || null,
          note: note || null
        },
        include: {
          university: { select: { id: true, name: true } },
          department: { select: { id: true, name: true } }
        }
      });

      return success(res, record, '합격생 데이터가 생성되었습니다.', 201);
    } catch (err) {
      logger.error('Create admitted student error:', { message: err.message });
      return error(res, '생성 중 오류가 발생했습니다.', 500, 'CREATE_ERROR');
    }
  }

  /**
   * PUT /api/v1/admin/admitted-students/:id
   * 합격생 데이터 수정
   */
  async update(req, res) {
    try {
      const { id } = req.params;
      const {
        universityId,
        departmentId,
        year,
        admissionType,
        admissionCategory,
        academicScore,
        careerScore,
        communityScore,
        recordData,
        note
      } = req.body;

      const existing = await prisma.admittedStudentRecord.findUnique({
        where: { id: parseInt(id) }
      });

      if (!existing) {
        return error(res, '합격생 데이터를 찾을 수 없습니다.', 404, 'NOT_FOUND');
      }

      // 총점 재계산
      const academic = academicScore !== undefined ? parseFloat(academicScore) : parseFloat(existing.academicScore || 0);
      const career = careerScore !== undefined ? parseFloat(careerScore) : parseFloat(existing.careerScore || 0);
      const community = communityScore !== undefined ? parseFloat(communityScore) : parseFloat(existing.communityScore || 0);
      const totalScore = academic + career + community;

      const record = await prisma.admittedStudentRecord.update({
        where: { id: parseInt(id) },
        data: {
          ...(universityId !== undefined && { universityId: parseInt(universityId) }),
          ...(departmentId !== undefined && { departmentId: departmentId ? parseInt(departmentId) : null }),
          ...(year !== undefined && { year: parseInt(year) }),
          ...(admissionType !== undefined && { admissionType }),
          ...(admissionCategory !== undefined && { admissionCategory }),
          ...(academicScore !== undefined && { academicScore: parseFloat(academicScore) }),
          ...(careerScore !== undefined && { careerScore: parseFloat(careerScore) }),
          ...(communityScore !== undefined && { communityScore: parseFloat(communityScore) }),
          totalScore: totalScore > 0 ? totalScore : null,
          ...(recordData !== undefined && { recordData }),
          ...(note !== undefined && { note })
        },
        include: {
          university: { select: { id: true, name: true } },
          department: { select: { id: true, name: true } }
        }
      });

      return success(res, record, '합격생 데이터가 수정되었습니다.');
    } catch (err) {
      logger.error('Update admitted student error:', { message: err.message });
      return error(res, '수정 중 오류가 발생했습니다.', 500, 'UPDATE_ERROR');
    }
  }

  /**
   * DELETE /api/v1/admin/admitted-students/:id
   * 합격생 데이터 삭제
   */
  async delete(req, res) {
    try {
      const { id } = req.params;

      const existing = await prisma.admittedStudentRecord.findUnique({
        where: { id: parseInt(id) }
      });

      if (!existing) {
        return error(res, '합격생 데이터를 찾을 수 없습니다.', 404, 'NOT_FOUND');
      }

      await prisma.admittedStudentRecord.delete({
        where: { id: parseInt(id) }
      });

      return success(res, null, '합격생 데이터가 삭제되었습니다.');
    } catch (err) {
      logger.error('Delete admitted student error:', { message: err.message });
      return error(res, '삭제 중 오류가 발생했습니다.', 500, 'DELETE_ERROR');
    }
  }

  /**
   * GET /api/v1/admin/admitted-students/stats
   * 합격생 통계
   */
  async getStats(req, res) {
    try {
      const [
        totalRecords,
        byYear,
        byUniversity,
        avgScores
      ] = await Promise.all([
        prisma.admittedStudentRecord.count(),
        prisma.admittedStudentRecord.groupBy({
          by: ['year'],
          _count: { id: true },
          orderBy: { year: 'desc' }
        }),
        prisma.admittedStudentRecord.groupBy({
          by: ['universityId'],
          _count: { id: true },
          orderBy: { _count: { id: 'desc' } },
          take: 10
        }),
        prisma.admittedStudentRecord.aggregate({
          _avg: {
            academicScore: true,
            careerScore: true,
            communityScore: true,
            totalScore: true
          }
        })
      ]);

      // 대학명 조회
      const universityIds = byUniversity.map(u => u.universityId);
      const universities = await prisma.university.findMany({
        where: { id: { in: universityIds } },
        select: { id: true, name: true }
      });
      const universityMap = Object.fromEntries(universities.map(u => [u.id, u.name]));

      return success(res, {
        totalRecords,
        byYear: byYear.map(y => ({ year: y.year, count: y._count.id })),
        byUniversity: byUniversity.map(u => ({
          universityId: u.universityId,
          universityName: universityMap[u.universityId] || '알 수 없음',
          count: u._count.id
        })),
        avgScores: {
          academic: avgScores._avg.academicScore ? parseFloat(avgScores._avg.academicScore).toFixed(2) : null,
          career: avgScores._avg.careerScore ? parseFloat(avgScores._avg.careerScore).toFixed(2) : null,
          community: avgScores._avg.communityScore ? parseFloat(avgScores._avg.communityScore).toFixed(2) : null,
          total: avgScores._avg.totalScore ? parseFloat(avgScores._avg.totalScore).toFixed(2) : null
        }
      }, '합격생 통계 조회 성공');
    } catch (err) {
      logger.error('Get admitted students stats error:', { message: err.message });
      return error(res, '통계 조회 중 오류가 발생했습니다.', 500, 'STATS_ERROR');
    }
  }

  /**
   * GET /api/v1/admin/admitted-students/average
   * 특정 대학/학과/전형의 합격생 평균 점수 조회 (리포트용)
   */
  async getAverage(req, res) {
    try {
      const { universityId, departmentId, admissionType, admissionCategory, year } = req.query;

      if (!universityId) {
        return error(res, '대학 ID가 필요합니다.', 400, 'VALIDATION_ERROR');
      }

      const where = {
        universityId: parseInt(universityId)
      };
      if (departmentId) where.departmentId = parseInt(departmentId);
      if (admissionType) where.admissionType = admissionType;
      if (admissionCategory) where.admissionCategory = admissionCategory;
      if (year) where.year = parseInt(year);

      const result = await prisma.admittedStudentRecord.aggregate({
        where,
        _avg: {
          academicScore: true,
          careerScore: true,
          communityScore: true,
          totalScore: true
        },
        _count: { id: true }
      });

      return success(res, {
        count: result._count.id,
        avgScores: {
          academic: result._avg.academicScore ? Math.round(parseFloat(result._avg.academicScore)) : null,
          career: result._avg.careerScore ? Math.round(parseFloat(result._avg.careerScore)) : null,
          community: result._avg.communityScore ? Math.round(parseFloat(result._avg.communityScore)) : null,
          total: result._avg.totalScore ? Math.round(parseFloat(result._avg.totalScore)) : null
        }
      }, '합격생 평균 점수 조회 성공');
    } catch (err) {
      logger.error('Get admitted students average error:', { message: err.message });
      return error(res, '평균 조회 중 오류가 발생했습니다.', 500, 'AVERAGE_ERROR');
    }
  }
}

module.exports = new AdminAdmittedStudentController();
