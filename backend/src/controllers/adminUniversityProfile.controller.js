/**
 * 관리자 대학 프로필(인재상/평가요소) 컨트롤러
 * CRUD 및 Claude API 추출 기능
 */
const { success, error } = require('../utils/response');
const logger = require('../utils/logger');
const prisma = require('../utils/prisma');
const universityProfileExtractionService = require('../services/universityProfileExtraction.service');

class AdminUniversityProfileController {
  /**
   * GET /api/v1/admin/university-profiles
   * 목록 조회 (페이지네이션, 검색)
   */
  async getList(req, res) {
    try {
      const { search, page = 1, limit = 20 } = req.query;

      const where = {};
      if (search) {
        where.universityName = { contains: search, mode: 'insensitive' };
      }

      const [profiles, total] = await Promise.all([
        prisma.universityProfile.findMany({
          where,
          orderBy: { universityName: 'asc' },
          skip: (parseInt(page) - 1) * parseInt(limit),
          take: parseInt(limit),
        }),
        prisma.universityProfile.count({ where }),
      ]);

      return success(res, {
        profiles,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          totalPages: Math.ceil(total / parseInt(limit)),
        },
      }, '대학 프로필 목록 조회 성공');
    } catch (err) {
      logger.error('Get university profiles error:', { message: err.message });
      return error(res, '목록 조회 중 오류가 발생했습니다.', 500, 'LIST_ERROR');
    }
  }

  /**
   * GET /api/v1/admin/university-profiles/stats
   * 통계 조회
   */
  async getStats(req, res) {
    try {
      const [
        totalCount,
        withIdealCandidate,
        withEvaluationCriteria,
        recentUpdates,
      ] = await Promise.all([
        prisma.universityProfile.count(),
        prisma.universityProfile.count({
          where: { idealCandidate: { not: null } },
        }),
        prisma.universityProfile.count({
          where: { evaluationCriteria: { not: null } },
        }),
        prisma.universityProfile.findMany({
          orderBy: { updatedAt: 'desc' },
          take: 5,
          select: {
            id: true,
            universityName: true,
            updatedAt: true,
          },
        }),
      ]);

      return success(res, {
        totalCount,
        withIdealCandidate,
        withEvaluationCriteria,
        withBoth: await prisma.universityProfile.count({
          where: {
            AND: [
              { idealCandidate: { not: null } },
              { evaluationCriteria: { not: null } },
            ],
          },
        }),
        recentUpdates,
      }, '통계 조회 성공');
    } catch (err) {
      logger.error('Get stats error:', { message: err.message });
      return error(res, '통계 조회 중 오류가 발생했습니다.', 500, 'STATS_ERROR');
    }
  }

  /**
   * GET /api/v1/admin/university-profiles/:id
   * 단일 조회
   */
  async getOne(req, res) {
    try {
      const { id } = req.params;

      const profile = await prisma.universityProfile.findUnique({
        where: { id: parseInt(id) },
      });

      if (!profile) {
        return error(res, '대학 프로필을 찾을 수 없습니다.', 404, 'NOT_FOUND');
      }

      return success(res, profile, '대학 프로필 조회 성공');
    } catch (err) {
      logger.error('Get university profile error:', { message: err.message });
      return error(res, '조회 중 오류가 발생했습니다.', 500, 'GET_ERROR');
    }
  }

  /**
   * POST /api/v1/admin/university-profiles
   * 생성
   */
  async create(req, res) {
    try {
      const { universityName, idealCandidate, evaluationCriteria } = req.body;

      if (!universityName) {
        return error(res, '대학명은 필수입니다.', 400, 'NAME_REQUIRED');
      }

      // 중복 체크
      const existing = await prisma.universityProfile.findUnique({
        where: { universityName },
      });

      if (existing) {
        return error(res, '이미 등록된 대학입니다.', 400, 'DUPLICATE');
      }

      const profile = await prisma.universityProfile.create({
        data: {
          universityName,
          idealCandidate: idealCandidate || null,
          evaluationCriteria: evaluationCriteria || null,
        },
      });

      return success(res, profile, '대학 프로필이 생성되었습니다.', 201);
    } catch (err) {
      logger.error('Create university profile error:', { message: err.message });
      return error(res, '생성 중 오류가 발생했습니다.', 500, 'CREATE_ERROR');
    }
  }

  /**
   * PUT /api/v1/admin/university-profiles/:id
   * 수정
   */
  async update(req, res) {
    try {
      const { id } = req.params;
      const { universityName, idealCandidate, evaluationCriteria } = req.body;

      const profile = await prisma.universityProfile.findUnique({
        where: { id: parseInt(id) },
      });

      if (!profile) {
        return error(res, '대학 프로필을 찾을 수 없습니다.', 404, 'NOT_FOUND');
      }

      // 대학명 변경 시 중복 체크
      if (universityName && universityName !== profile.universityName) {
        const existing = await prisma.universityProfile.findUnique({
          where: { universityName },
        });
        if (existing) {
          return error(res, '이미 등록된 대학명입니다.', 400, 'DUPLICATE');
        }
      }

      const updated = await prisma.universityProfile.update({
        where: { id: parseInt(id) },
        data: {
          ...(universityName && { universityName }),
          ...(idealCandidate !== undefined && { idealCandidate: idealCandidate || null }),
          ...(evaluationCriteria !== undefined && { evaluationCriteria: evaluationCriteria || null }),
        },
      });

      return success(res, updated, '대학 프로필이 수정되었습니다.');
    } catch (err) {
      logger.error('Update university profile error:', { message: err.message });
      return error(res, '수정 중 오류가 발생했습니다.', 500, 'UPDATE_ERROR');
    }
  }

  /**
   * DELETE /api/v1/admin/university-profiles/:id
   * 삭제
   */
  async delete(req, res) {
    try {
      const { id } = req.params;

      const profile = await prisma.universityProfile.findUnique({
        where: { id: parseInt(id) },
      });

      if (!profile) {
        return error(res, '대학 프로필을 찾을 수 없습니다.', 404, 'NOT_FOUND');
      }

      await prisma.universityProfile.delete({
        where: { id: parseInt(id) },
      });

      return success(res, null, '대학 프로필이 삭제되었습니다.');
    } catch (err) {
      logger.error('Delete university profile error:', { message: err.message });
      return error(res, '삭제 중 오류가 발생했습니다.', 500, 'DELETE_ERROR');
    }
  }

  /**
   * POST /api/v1/admin/university-profiles/extract
   * Claude API로 PDF/이미지에서 인재상/평가요소 추출 (미리보기)
   */
  async extract(req, res) {
    try {
      if (!req.file) {
        return error(res, 'PDF 또는 이미지 파일을 업로드해주세요.', 400, 'FILE_REQUIRED');
      }

      const { universityName } = req.body;

      if (!universityName) {
        return error(res, '대학명이 필요합니다.', 400, 'NAME_REQUIRED');
      }

      const result = await universityProfileExtractionService.extractFromFile(
        req.file.buffer,
        req.file.mimetype,
        universityName
      );

      if (!result.success) {
        return error(res, result.error || '추출 실패', 400, 'EXTRACT_FAILED');
      }

      return success(res, result, 'AI 추출 완료 (미리보기)');
    } catch (err) {
      logger.error('Extract university profile error:', { message: err.message });
      return error(res, '추출 중 오류가 발생했습니다.', 500, 'EXTRACT_ERROR');
    }
  }

  /**
   * POST /api/v1/admin/university-profiles/extract-and-save
   * Claude API로 추출 후 바로 저장
   */
  async extractAndSave(req, res) {
    try {
      if (!req.file) {
        return error(res, 'PDF 또는 이미지 파일을 업로드해주세요.', 400, 'FILE_REQUIRED');
      }

      const { universityName } = req.body;

      if (!universityName) {
        return error(res, '대학명이 필요합니다.', 400, 'NAME_REQUIRED');
      }

      // 1. AI 추출
      const extractResult = await universityProfileExtractionService.extractFromFile(
        req.file.buffer,
        req.file.mimetype,
        universityName
      );

      if (!extractResult.success) {
        return error(res, extractResult.error || '추출 실패', 400, 'EXTRACT_FAILED');
      }

      // 2. DB 저장 (upsert)
      const profile = await prisma.universityProfile.upsert({
        where: { universityName },
        create: {
          universityName,
          idealCandidate: extractResult.data.idealCandidate,
          evaluationCriteria: extractResult.data.evaluationCriteria,
        },
        update: {
          idealCandidate: extractResult.data.idealCandidate,
          evaluationCriteria: extractResult.data.evaluationCriteria,
        },
      });

      return success(res, {
        profile,
        extraction: extractResult,
      }, 'AI 추출 및 저장 완료');
    } catch (err) {
      logger.error('Extract and save error:', { message: err.message });
      return error(res, '처리 중 오류가 발생했습니다.', 500, 'PROCESS_ERROR');
    }
  }

  /**
   * POST /api/v1/admin/university-profiles/save-extracted
   * 추출된 데이터 저장 (미리보기 후 저장용)
   */
  async saveExtracted(req, res) {
    try {
      const { universityName, idealCandidate, evaluationCriteria } = req.body;

      if (!universityName) {
        return error(res, '대학명이 필요합니다.', 400, 'NAME_REQUIRED');
      }

      // upsert: 있으면 업데이트, 없으면 생성
      const profile = await prisma.universityProfile.upsert({
        where: { universityName },
        create: {
          universityName,
          idealCandidate: idealCandidate || null,
          evaluationCriteria: evaluationCriteria || null,
        },
        update: {
          idealCandidate: idealCandidate || null,
          evaluationCriteria: evaluationCriteria || null,
        },
      });

      return success(res, profile, '대학 프로필이 저장되었습니다.');
    } catch (err) {
      logger.error('Save extracted error:', { message: err.message });
      return error(res, '저장 중 오류가 발생했습니다.', 500, 'SAVE_ERROR');
    }
  }
}

module.exports = new AdminUniversityProfileController();
