/**
 * 어드민 - 학과 프로필 관리 컨트롤러
 * 전공가이드북에서 추출한 학과별 상세 정보 관리
 */
const { success, error } = require('../utils/response');
const logger = require('../utils/logger');
const prisma = require('../utils/prisma');
const { upsertDepartmentProfile } = require('../services/part5Profile.service');
const departmentProfileExtractionService = require('../services/departmentProfileExtraction.service');

class AdminDepartmentProfileController {
  /**
   * 통계 조회
   */
  async getStats(req, res) {
    try {
      const [totalProfiles, totalUniversities] = await Promise.all([
        prisma.departmentProfile.count(),
        prisma.departmentProfile.groupBy({
          by: ['universityId'],
          _count: true
        })
      ]);

      // 대학별 학과 수
      const universityStats = await prisma.departmentProfile.groupBy({
        by: ['universityId'],
        _count: { id: true }
      });

      return success(res, {
        totalProfiles,
        totalUniversities: universityStats.length,
        avgDepartmentsPerUniversity: universityStats.length > 0
          ? Math.round(totalProfiles / universityStats.length * 10) / 10
          : 0
      });
    } catch (err) {
      logger.error('DepartmentProfile stats error:', err);
      return error(res, '통계 조회 실패', 500);
    }
  }

  /**
   * 목록 조회
   */
  async getList(req, res) {
    try {
      const { page = 1, limit = 20, search = '', universityId } = req.query;
      const skip = (parseInt(page) - 1) * parseInt(limit);

      const where = {};

      if (search) {
        where.OR = [
          { departmentName: { contains: search, mode: 'insensitive' } },
          { collegeName: { contains: search, mode: 'insensitive' } }
        ];
      }

      if (universityId) {
        where.universityId = parseInt(universityId);
      }

      const [profiles, total] = await Promise.all([
        prisma.departmentProfile.findMany({
          where,
          include: {
            university: {
              select: { id: true, name: true }
            }
          },
          orderBy: [
            { university: { name: 'asc' } },
            { departmentName: 'asc' }
          ],
          skip,
          take: parseInt(limit)
        }),
        prisma.departmentProfile.count({ where })
      ]);

      return success(res, {
        profiles,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          totalPages: Math.ceil(total / parseInt(limit))
        }
      });
    } catch (err) {
      logger.error('DepartmentProfile list error:', err);
      return error(res, '목록 조회 실패', 500);
    }
  }

  /**
   * 단일 조회
   */
  async getOne(req, res) {
    try {
      const { id } = req.params;

      const profile = await prisma.departmentProfile.findUnique({
        where: { id },
        include: {
          university: {
            select: { id: true, name: true }
          }
        }
      });

      if (!profile) {
        return error(res, '프로필을 찾을 수 없습니다', 404);
      }

      return success(res, profile);
    } catch (err) {
      logger.error('DepartmentProfile getOne error:', err);
      return error(res, '조회 실패', 500);
    }
  }

  /**
   * 생성
   */
  async create(req, res) {
    try {
      const {
        universityId,
        departmentName,
        collegeName,
        departmentIntro,
        idealCandidates,
        curriculum,
        studyConnectionTips,
        careerPaths,
        evaluationPoints,
        recommendedKeywords,
        bonusFactors,
        source
      } = req.body;

      if (!universityId || !departmentName) {
        return error(res, '대학과 학과명은 필수입니다', 400);
      }

      // 중복 체크
      const existing = await prisma.departmentProfile.findUnique({
        where: {
          universityId_departmentName: {
            universityId: parseInt(universityId),
            departmentName
          }
        }
      });

      if (existing) {
        return error(res, '이미 등록된 학과입니다', 400);
      }

      const profile = await prisma.departmentProfile.create({
        data: {
          universityId: parseInt(universityId),
          departmentName,
          collegeName,
          departmentIntro,
          idealCandidates,
          curriculum,
          studyConnectionTips,
          careerPaths,
          evaluationPoints,
          recommendedKeywords: recommendedKeywords || [],
          bonusFactors: bonusFactors || [],
          source: source || '수동입력'
        },
        include: {
          university: {
            select: { id: true, name: true }
          }
        }
      });

      return success(res, profile, '학과 프로필 생성 완료');
    } catch (err) {
      logger.error('DepartmentProfile create error:', err);
      return error(res, '생성 실패', 500);
    }
  }

  /**
   * 수정
   */
  async update(req, res) {
    try {
      const { id } = req.params;
      const {
        departmentName,
        collegeName,
        departmentIntro,
        idealCandidates,
        curriculum,
        studyConnectionTips,
        careerPaths,
        evaluationPoints,
        recommendedKeywords,
        bonusFactors,
        source
      } = req.body;

      const profile = await prisma.departmentProfile.update({
        where: { id },
        data: {
          departmentName,
          collegeName,
          departmentIntro,
          idealCandidates,
          curriculum,
          studyConnectionTips,
          careerPaths,
          evaluationPoints,
          recommendedKeywords: recommendedKeywords || [],
          bonusFactors: bonusFactors || [],
          source
        },
        include: {
          university: {
            select: { id: true, name: true }
          }
        }
      });

      return success(res, profile, '학과 프로필 수정 완료');
    } catch (err) {
      logger.error('DepartmentProfile update error:', err);
      return error(res, '수정 실패', 500);
    }
  }

  /**
   * 삭제
   */
  async delete(req, res) {
    try {
      const { id } = req.params;

      await prisma.departmentProfile.delete({
        where: { id }
      });

      return success(res, null, '학과 프로필 삭제 완료');
    } catch (err) {
      logger.error('DepartmentProfile delete error:', err);
      return error(res, '삭제 실패', 500);
    }
  }

  /**
   * 대학 목록 조회 (드롭다운용)
   */
  async getUniversities(req, res) {
    try {
      const universities = await prisma.university.findMany({
        where: { isActive: true },
        select: { id: true, name: true },
        orderBy: { name: 'asc' }
      });

      return success(res, universities);
    } catch (err) {
      logger.error('Universities list error:', err);
      return error(res, '대학 목록 조회 실패', 500);
    }
  }

  /**
   * 특정 대학의 학과 프로필 목록
   */
  async getByUniversity(req, res) {
    try {
      const { universityId } = req.params;

      const profiles = await prisma.departmentProfile.findMany({
        where: { universityId: parseInt(universityId) },
        orderBy: { departmentName: 'asc' }
      });

      return success(res, profiles);
    } catch (err) {
      logger.error('DepartmentProfile by university error:', err);
      return error(res, '조회 실패', 500);
    }
  }

  /**
   * 일괄 저장 (추출 스크립트 결과 저장용)
   */
  async bulkSave(req, res) {
    try {
      const { universityName, departments } = req.body;

      if (!universityName || !departments || !Array.isArray(departments)) {
        return error(res, '대학명과 학과 목록이 필요합니다', 400);
      }

      const results = [];
      for (const dept of departments) {
        try {
          const saved = await upsertDepartmentProfile(universityName, dept);
          results.push({ departmentName: dept.departmentName, success: true });
        } catch (e) {
          results.push({ departmentName: dept.departmentName, success: false, error: e.message });
        }
      }

      const successCount = results.filter(r => r.success).length;

      return success(res, {
        results,
        summary: {
          total: departments.length,
          success: successCount,
          failed: departments.length - successCount
        }
      }, `${successCount}개 학과 프로필 저장 완료`);
    } catch (err) {
      logger.error('DepartmentProfile bulkSave error:', err);
      return error(res, '일괄 저장 실패', 500);
    }
  }

  /**
   * POST /api/v1/admin/department-profiles/extract
   * 전공가이드북 PDF에서 학과 프로필 추출 (미리보기용)
   */
  async extract(req, res) {
    try {
      if (!req.file) {
        return error(res, 'PDF 파일을 업로드해주세요.', 400, 'FILE_REQUIRED');
      }

      const { universityId } = req.body;

      if (!universityId) {
        return error(res, '대학을 선택해주세요.', 400, 'UNIVERSITY_REQUIRED');
      }

      // 대학 정보 조회
      const university = await prisma.university.findUnique({
        where: { id: parseInt(universityId) },
        include: {
          departments: {
            select: { id: true, name: true }
          }
        }
      });

      if (!university) {
        return error(res, '대학을 찾을 수 없습니다.', 404, 'UNIVERSITY_NOT_FOUND');
      }

      // AI 추출
      const result = await departmentProfileExtractionService.extractFromFile(
        req.file.buffer,
        req.file.mimetype,
        university.name
      );

      if (!result.success) {
        return error(res, result.error || '추출 실패', 400, 'EXTRACT_FAILED');
      }

      // 학과 매칭 정보 추가
      const departmentsWithMatch = (result.data.departments || []).map(dept => {
        const matchedDept = university.departments.find(d =>
          d.name === dept.departmentName ||
          d.name.includes(dept.departmentName) ||
          dept.departmentName.includes(d.name)
        );

        return {
          ...dept,
          matchInfo: {
            matchType: matchedDept ? (matchedDept.name === dept.departmentName ? 'exact' : 'partial') : 'none',
            matchedDepartment: matchedDept?.name || null,
            matchedDepartmentId: matchedDept?.id || null
          }
        };
      });

      return success(res, {
        universityId: parseInt(universityId),
        universityName: university.name,
        departments: departmentsWithMatch,
        totalExtracted: departmentsWithMatch.length,
        matchSummary: {
          exact: departmentsWithMatch.filter(d => d.matchInfo.matchType === 'exact').length,
          partial: departmentsWithMatch.filter(d => d.matchInfo.matchType === 'partial').length,
          none: departmentsWithMatch.filter(d => d.matchInfo.matchType === 'none').length
        }
      }, 'AI 추출 완료 (미리보기)');
    } catch (err) {
      logger.error('DepartmentProfile extract error:', err);
      return error(res, '추출 중 오류가 발생했습니다.', 500, 'EXTRACT_ERROR');
    }
  }

  /**
   * POST /api/v1/admin/department-profiles/save-extracted
   * 추출된 학과 프로필 저장 (미리보기 후 저장용)
   */
  async saveExtracted(req, res) {
    try {
      const { universityId, departments } = req.body;

      if (!universityId || !departments || !Array.isArray(departments)) {
        return error(res, '대학과 학과 목록이 필요합니다', 400);
      }

      // 대학명 조회
      const university = await prisma.university.findUnique({
        where: { id: parseInt(universityId) }
      });

      if (!university) {
        return error(res, '대학을 찾을 수 없습니다.', 404);
      }

      const results = [];
      for (const dept of departments) {
        // 제외된 항목 스킵
        if (dept.excluded) {
          results.push({ departmentName: dept.departmentName, success: false, error: '제외됨' });
          continue;
        }

        try {
          await prisma.departmentProfile.upsert({
            where: {
              universityId_departmentName: {
                universityId: parseInt(universityId),
                departmentName: dept.departmentName
              }
            },
            update: {
              collegeName: dept.collegeName,
              departmentIntro: dept.departmentIntro,
              idealCandidates: dept.idealCandidates,
              curriculum: dept.curriculum,
              studyConnectionTips: dept.studyConnectionTips,
              careerPaths: dept.careerPaths,
              evaluationPoints: dept.evaluationPoints,
              recommendedKeywords: dept.recommendedKeywords || [],
              bonusFactors: dept.bonusFactors || [],
              source: '전공가이드북',
              updatedAt: new Date()
            },
            create: {
              universityId: parseInt(universityId),
              departmentName: dept.departmentName,
              collegeName: dept.collegeName,
              departmentIntro: dept.departmentIntro,
              idealCandidates: dept.idealCandidates,
              curriculum: dept.curriculum,
              studyConnectionTips: dept.studyConnectionTips,
              careerPaths: dept.careerPaths,
              evaluationPoints: dept.evaluationPoints,
              recommendedKeywords: dept.recommendedKeywords || [],
              bonusFactors: dept.bonusFactors || [],
              source: '전공가이드북'
            }
          });
          results.push({ departmentName: dept.departmentName, success: true });
        } catch (e) {
          results.push({ departmentName: dept.departmentName, success: false, error: e.message });
        }
      }

      const successCount = results.filter(r => r.success).length;

      return success(res, {
        results,
        summary: {
          total: departments.length,
          success: successCount,
          failed: departments.length - successCount
        }
      }, `${successCount}개 학과 프로필 저장 완료`);
    } catch (err) {
      logger.error('DepartmentProfile saveExtracted error:', err);
      return error(res, '저장 중 오류가 발생했습니다.', 500);
    }
  }
}

module.exports = new AdminDepartmentProfileController();
