/**
 * 어드민 - 대학 데이터 통합 관리 컨트롤러
 * 입시요강(UniversityProfile) + 전공가이드북(DepartmentProfile) 통합 조회
 */
const { success, error } = require('../utils/response');
const logger = require('../utils/logger');
const prisma = require('../utils/prisma');

class AdminUniversityDataController {
  /**
   * GET /api/v1/admin/university-data/stats
   * 전체 통계 조회
   */
  async getStats(req, res) {
    try {
      const [
        totalUniversities,
        universityProfileCount,
        departmentProfileCount,
        universitiesWithBoth
      ] = await Promise.all([
        // 전체 대학 수
        prisma.university.count({ where: { isActive: true } }),
        // 입시요강 등록된 대학 수
        prisma.universityProfile.count(),
        // 학과 프로필 총 개수
        prisma.departmentProfile.count(),
        // 둘 다 등록된 대학 수 (서브쿼리로 계산)
        prisma.$queryRaw`
          SELECT COUNT(DISTINCT u.id) as count
          FROM universities u
          INNER JOIN university_profiles up ON u.name = up.university_name
          INNER JOIN department_profiles dp ON u.id = dp.university_id
          WHERE u.is_active = true
        `
      ]);

      // 학과 프로필이 있는 대학 수
      const universitiesWithDepartments = await prisma.departmentProfile.groupBy({
        by: ['universityId'],
        _count: true
      });

      return success(res, {
        totalUniversities,
        withUniversityProfile: universityProfileCount,
        withDepartmentProfile: universitiesWithDepartments.length,
        totalDepartmentProfiles: departmentProfileCount,
        withBoth: Number(universitiesWithBoth[0]?.count || 0),
        completionRate: totalUniversities > 0
          ? Math.round((Number(universitiesWithBoth[0]?.count || 0) / totalUniversities) * 100)
          : 0
      });
    } catch (err) {
      logger.error('UniversityData stats error:', err);
      return error(res, '통계 조회 실패', 500);
    }
  }

  /**
   * GET /api/v1/admin/university-data
   * 대학별 진행 상황 목록 조회
   */
  async getList(req, res) {
    try {
      const { page = 1, limit = 20, search = '', status = '' } = req.query;
      const skip = (parseInt(page) - 1) * parseInt(limit);

      // 기본 대학 목록 조회
      const where = { isActive: true };
      if (search) {
        where.name = { contains: search, mode: 'insensitive' };
      }

      const universities = await prisma.university.findMany({
        where,
        select: {
          id: true,
          name: true,
          shortName: true,
          departments: {
            select: { id: true, name: true }
          }
        },
        orderBy: { name: 'asc' }
      });

      // 입시요강 데이터 조회
      const universityProfiles = await prisma.universityProfile.findMany({
        select: {
          universityName: true,
          idealCandidate: true,
          evaluationCriteria: true,
          updatedAt: true
        }
      });
      const profileMap = new Map(universityProfiles.map(p => [p.universityName, p]));

      // 학과 프로필 데이터 조회 (대학별 개수)
      const departmentCounts = await prisma.departmentProfile.groupBy({
        by: ['universityId'],
        _count: { id: true }
      });
      const deptCountMap = new Map(departmentCounts.map(d => [d.universityId, d._count.id]));

      // 데이터 병합
      let result = universities.map(univ => {
        const profile = profileMap.get(univ.name);
        const deptCount = deptCountMap.get(univ.id) || 0;
        const totalDepts = univ.departments.length;

        // 상태 계산
        let univStatus = 'none'; // 미등록
        const hasProfile = !!profile;
        const hasIdeal = !!(profile?.idealCandidate);
        const hasEval = !!(profile?.evaluationCriteria);
        const hasDepts = deptCount > 0;

        if (hasProfile && hasDepts && deptCount >= totalDepts * 0.5) {
          univStatus = 'complete'; // 완료
        } else if (hasProfile || hasDepts) {
          univStatus = 'partial'; // 일부 완료
        }

        return {
          id: univ.id,
          name: univ.name,
          shortName: univ.shortName,
          totalDepartments: totalDepts,
          universityProfile: {
            exists: hasProfile,
            hasIdealCandidate: hasIdeal,
            hasEvaluationCriteria: hasEval,
            updatedAt: profile?.updatedAt || null
          },
          departmentProfile: {
            count: deptCount,
            total: totalDepts,
            percentage: totalDepts > 0 ? Math.round((deptCount / totalDepts) * 100) : 0
          },
          status: univStatus
        };
      });

      // 상태 필터링
      if (status === 'complete') {
        result = result.filter(r => r.status === 'complete');
      } else if (status === 'partial') {
        result = result.filter(r => r.status === 'partial');
      } else if (status === 'none') {
        result = result.filter(r => r.status === 'none');
      }

      const total = result.length;
      const paged = result.slice(skip, skip + parseInt(limit));

      return success(res, {
        universities: paged,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          totalPages: Math.ceil(total / parseInt(limit))
        }
      });
    } catch (err) {
      logger.error('UniversityData list error:', err);
      return error(res, '목록 조회 실패', 500);
    }
  }

  /**
   * GET /api/v1/admin/university-data/:universityId
   * 특정 대학의 상세 정보 조회
   */
  async getDetail(req, res) {
    try {
      const { universityId } = req.params;

      // 대학 기본 정보
      const university = await prisma.university.findUnique({
        where: { id: parseInt(universityId) },
        include: {
          departments: {
            select: { id: true, name: true }
          }
        }
      });

      if (!university) {
        return error(res, '대학을 찾을 수 없습니다.', 404);
      }

      // 입시요강 조회
      const universityProfile = await prisma.universityProfile.findUnique({
        where: { universityName: university.name }
      });

      // 학과 프로필 목록 조회
      const departmentProfiles = await prisma.departmentProfile.findMany({
        where: { universityId: parseInt(universityId) },
        orderBy: { departmentName: 'asc' }
      });

      // 등록된 학과 프로필의 학과명 Set
      const registeredDepts = new Set(departmentProfiles.map(dp => dp.departmentName));

      // 미등록 학과 목록
      const unregisteredDepartments = university.departments
        .filter(d => !registeredDepts.has(d.name))
        .map(d => ({ id: d.id, name: d.name }));

      return success(res, {
        university: {
          id: university.id,
          name: university.name,
          shortName: university.shortName,
          totalDepartments: university.departments.length
        },
        universityProfile: universityProfile || null,
        departmentProfiles: departmentProfiles.map(dp => ({
          id: dp.id,
          departmentName: dp.departmentName,
          collegeName: dp.collegeName,
          hasIdealCandidates: !!(dp.idealCandidates && dp.idealCandidates.length > 0),
          hasCurriculum: !!dp.curriculum,
          hasCareerPaths: !!(dp.careerPaths && dp.careerPaths.length > 0),
          hasRecommendedKeywords: !!(dp.recommendedKeywords && dp.recommendedKeywords.length > 0),
          source: dp.source,
          updatedAt: dp.updatedAt
        })),
        unregisteredDepartments,
        summary: {
          universityProfileComplete: !!(universityProfile?.idealCandidate && universityProfile?.evaluationCriteria),
          departmentProfilesRegistered: departmentProfiles.length,
          departmentProfilesTotal: university.departments.length,
          completionPercentage: university.departments.length > 0
            ? Math.round((departmentProfiles.length / university.departments.length) * 100)
            : 0
        }
      });
    } catch (err) {
      logger.error('UniversityData detail error:', err);
      return error(res, '상세 조회 실패', 500);
    }
  }
}

module.exports = new AdminUniversityDataController();
