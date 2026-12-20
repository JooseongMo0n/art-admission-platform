/**
 * 관리자 입시결과(Cutline) 컨트롤러
 * PDF/Excel 업로드 → AI 추출 → 저장
 */
const { success, error } = require('../utils/response');
const logger = require('../utils/logger');
const prisma = require('../utils/prisma');
const admissionResultService = require('../services/admissionResult.service');
const claudeVisionService = require('../services/claudeVision.service');

class AdminCutlineController {
  /**
   * POST /api/v1/admin/cutlines/extract
   * PDF/Excel에서 입시결과 추출 (저장 안함, 미리보기용)
   */
  async extractFromFile(req, res) {
    try {
      if (!req.file) {
        return error(res, 'PDF 또는 Excel 파일을 업로드해주세요.', 400, 'FILE_REQUIRED');
      }

      const { universityName, universityId } = req.body;

      // 대학 ID로 대학명 조회
      let univName = universityName;
      let univId = universityId ? parseInt(universityId) : null;
      if (universityId && !universityName) {
        const university = await prisma.university.findUnique({
          where: { id: parseInt(universityId) }
        });
        if (university) {
          univName = university.name;
        }
      }

      // 파일 처리 (PDF/XLSX 자동 감지)
      const result = await admissionResultService.processAdmissionFile(
        req.file.buffer,
        req.file.mimetype,
        univName,
        false // 자동 저장 안함
      );

      if (!result.success) {
        return error(res, result.error || '파일 처리 실패', 400, 'EXTRACT_FAILED');
      }

      // 대학 ID가 있으면 학과 매칭 미리보기 추가
      let resultsWithMatch = result.data?.results || [];
      if (univId && resultsWithMatch.length > 0) {
        const matchPromises = resultsWithMatch.map(async (item) => {
          const matchResult = await admissionResultService.findMatchingDepartment(univId, item.department);
          return {
            ...item,
            matchInfo: {
              matchType: matchResult.matchType,
              matchedDepartment: matchResult.department?.name || null,
              matchedDepartmentId: matchResult.department?.id || null,
              candidates: matchResult.candidates || []
            }
          };
        });
        resultsWithMatch = await Promise.all(matchPromises);
      }

      return success(res, {
        universityName: result.data?.universityName || univName,
        universityId: univId,
        admissionCategory: result.data?.admissionCategory || null,
        results: resultsWithMatch,
        extractionMethod: result.extractionMethod,
        tokensUsed: result.tokensUsed
      }, '파일에서 입시결과를 추출했습니다.');
    } catch (err) {
      logger.error('Extract from file error:', { message: err.message });
      return error(res, '파일 처리 중 오류가 발생했습니다.', 500, 'EXTRACT_ERROR');
    }
  }

  /**
   * POST /api/v1/admin/cutlines/save
   * 추출된 입시결과 저장
   */
  async saveResults(req, res) {
    try {
      const { universityName, admissionCategory, results } = req.body;

      if (!universityName || !results || !Array.isArray(results)) {
        return error(res, '대학명과 결과 데이터가 필요합니다.', 400, 'DATA_REQUIRED');
      }

      const saveResult = await admissionResultService.saveAdmissionResults({
        universityName,
        admissionCategory,
        results
      });

      if (!saveResult.success) {
        return error(res, saveResult.error, 400, 'SAVE_FAILED');
      }

      return success(res, saveResult, '입시결과가 저장되었습니다.');
    } catch (err) {
      logger.error('Save results error:', { message: err.message });
      return error(res, '저장 중 오류가 발생했습니다.', 500, 'SAVE_ERROR');
    }
  }

  /**
   * POST /api/v1/admin/cutlines/upload
   * PDF/Excel 업로드 → 추출 → 저장 (한번에 처리)
   */
  async uploadAndSave(req, res) {
    try {
      if (!req.file) {
        return error(res, 'PDF 또는 Excel 파일을 업로드해주세요.', 400, 'FILE_REQUIRED');
      }

      const { universityName, universityId } = req.body;

      // 대학 ID로 대학명 조회
      let univName = universityName;
      if (universityId && !universityName) {
        const university = await prisma.university.findUnique({
          where: { id: parseInt(universityId) }
        });
        if (university) {
          univName = university.name;
        }
      }

      // 파일 처리 및 자동 저장 (PDF/XLSX 자동 감지)
      const result = await admissionResultService.processAdmissionFile(
        req.file.buffer,
        req.file.mimetype,
        univName,
        true // 자동 저장
      );

      if (!result.success) {
        return error(res, result.error || '파일 처리 실패', 400, 'PROCESS_FAILED');
      }

      return success(res, {
        universityName: result.data?.universityName,
        resultsCount: result.data?.results?.length || 0,
        saveResult: result.saveResult,
        extractionMethod: result.extractionMethod,
        tokensUsed: result.tokensUsed
      }, '파일에서 입시결과를 추출하고 저장했습니다.');
    } catch (err) {
      logger.error('Upload and save error:', { message: err.message });
      return error(res, '처리 중 오류가 발생했습니다.', 500, 'PROCESS_ERROR');
    }
  }

  /**
   * GET /api/v1/admin/cutlines
   * 입시결과 목록 조회
   */
  async getCutlines(req, res) {
    try {
      const { universityId, year, admissionCategory, page = 1, limit = 20 } = req.query;

      const where = {};
      if (universityId) where.universityId = parseInt(universityId);
      if (year) where.year = parseInt(year);
      if (admissionCategory) where.admissionCategory = admissionCategory;

      const [cutlines, total] = await Promise.all([
        prisma.cutline.findMany({
          where,
          include: {
            university: { select: { id: true, name: true, code: true } },
            department: { select: { id: true, name: true } }
          },
          orderBy: [
            { university: { name: 'asc' } },
            { admissionCategory: 'asc' },
            { department: { name: 'asc' } }
          ],
          skip: (parseInt(page) - 1) * parseInt(limit),
          take: parseInt(limit)
        }),
        prisma.cutline.count({ where })
      ]);

      return success(res, {
        cutlines,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          totalPages: Math.ceil(total / parseInt(limit))
        }
      }, '입시결과 목록 조회 성공');
    } catch (err) {
      logger.error('Get cutlines error:', { message: err.message });
      return error(res, '목록 조회 중 오류가 발생했습니다.', 500, 'LIST_ERROR');
    }
  }

  /**
   * PUT /api/v1/admin/cutlines/:id
   * 입시결과 수정
   */
  async updateCutline(req, res) {
    try {
      const { id } = req.params;
      const {
        admissionType,
        admissionQuota,
        competitionRatio,
        minScore,
        avgScore,
        maxScore,
        region,
        admissionRound,
        selectionRatio,
        practicalSubject,
        remarks,
        // 전형 단계 유형 (허수 판정용)
        selectionStageType,
        stageMultiplier,
        isAutoDetected
      } = req.body;

      const cutline = await prisma.cutline.findUnique({
        where: { id: parseInt(id) }
      });

      if (!cutline) {
        return error(res, '입시결과를 찾을 수 없습니다.', 404, 'NOT_FOUND');
      }

      const updated = await prisma.cutline.update({
        where: { id: parseInt(id) },
        data: {
          ...(admissionType && { admissionType }),
          ...(admissionQuota !== undefined && { admissionQuota }),
          ...(competitionRatio !== undefined && { competitionRatio }),
          ...(minScore !== undefined && { minScore }),
          ...(avgScore !== undefined && { avgScore }),
          ...(maxScore !== undefined && { maxScore }),
          ...(region !== undefined && { region }),
          ...(admissionRound !== undefined && { admissionRound }),
          ...(selectionRatio !== undefined && { selectionRatio }),
          ...(practicalSubject !== undefined && { practicalSubject }),
          ...(remarks !== undefined && { remarks }),
          // 전형 단계 유형 필드
          ...(selectionStageType !== undefined && { selectionStageType: selectionStageType || null }),
          ...(stageMultiplier !== undefined && { stageMultiplier }),
          ...(isAutoDetected !== undefined && { isAutoDetected })
        },
        include: {
          university: { select: { name: true } },
          department: { select: { name: true } }
        }
      });

      return success(res, updated, '입시결과가 수정되었습니다.');
    } catch (err) {
      logger.error('Update cutline error:', { message: err.message });
      return error(res, '수정 중 오류가 발생했습니다.', 500, 'UPDATE_ERROR');
    }
  }

  /**
   * DELETE /api/v1/admin/cutlines/:id
   * 입시결과 삭제
   */
  async deleteCutline(req, res) {
    try {
      const { id } = req.params;

      const cutline = await prisma.cutline.findUnique({
        where: { id: parseInt(id) }
      });

      if (!cutline) {
        return error(res, '입시결과를 찾을 수 없습니다.', 404, 'NOT_FOUND');
      }

      await prisma.cutline.delete({
        where: { id: parseInt(id) }
      });

      return success(res, null, '입시결과가 삭제되었습니다.');
    } catch (err) {
      logger.error('Delete cutline error:', { message: err.message });
      return error(res, '삭제 중 오류가 발생했습니다.', 500, 'DELETE_ERROR');
    }
  }

  /**
   * GET /api/v1/admin/cutlines/universities
   * CSV 파일에서 대학 목록 조회
   */
  async getUniversitiesFromCsv(req, res) {
    try {
      const { csvType } = req.query;
      if (!csvType) {
        return error(res, 'csvType 파라미터가 필요합니다.', 400);
      }

      const csvPath = claudeVisionService.CSV_FILES[csvType];
      if (!csvPath) {
        return error(res, `지원하지 않는 CSV 타입: ${csvType}`, 400);
      }

      const fs = require('fs');
      const { parse } = require('csv-parse/sync');
      const content = fs.readFileSync(csvPath, 'utf-8');
      const records = parse(content, { columns: true, skip_empty_lines: true, bom: true });

      // 대학명 목록 추출 (중복 제거)
      const universities = [...new Set(records.map(r => r['대학']))].sort();

      return success(res, { universities, csvType }, '대학 목록 조회 성공');
    } catch (err) {
      logger.error('Get universities error:', { message: err.message });
      return error(res, '대학 목록 조회 실패', 500);
    }
  }

  /**
   * GET /api/v1/admin/cutlines/targets
   * 대학별 추출 대상(전형/학과) 목록 조회
   */
  async getTargets(req, res) {
    try {
      const { universityName, csvType } = req.query;
      if (!universityName || !csvType) {
        return error(res, 'universityName, csvType 파라미터가 필요합니다.', 400);
      }

      const targets = claudeVisionService.getUniversityTargets(universityName, csvType);
      return success(res, { universityName, csvType, targets }, '대상 목록 조회 성공');
    } catch (err) {
      logger.error('Get targets error:', { message: err.message });
      return error(res, err.message, 500);
    }
  }

  /**
   * POST /api/v1/admin/cutlines/extract-vision
   * Claude Vision으로 PDF/이미지에서 특정 데이터 추출
   */
  async extractWithVision(req, res) {
    try {
      if (!req.file) {
        return error(res, 'PDF 또는 이미지 파일을 업로드해주세요.', 400);
      }

      const { universityName, csvType, targets } = req.body;
      if (!universityName) {
        return error(res, '대학명이 필요합니다.', 400);
      }

      let targetList;
      if (targets) {
        // 특정 대상만 추출
        targetList = JSON.parse(targets);
      } else if (csvType) {
        // CSV에서 대상 조회
        targetList = claudeVisionService.getUniversityTargets(universityName, csvType);
      } else {
        return error(res, 'csvType 또는 targets가 필요합니다.', 400);
      }

      if (targetList.length === 0) {
        return error(res, '추출 대상이 없습니다.', 400);
      }

      const result = await claudeVisionService.extractTargetedData(
        req.file.buffer,
        req.file.mimetype,
        universityName,
        targetList,
        csvType || ''
      );

      if (!result.success) {
        return error(res, result.error, 400);
      }

      return success(res, result, 'Claude Vision 추출 완료');
    } catch (err) {
      logger.error('Extract with vision error:', { message: err.message });
      return error(res, '추출 중 오류 발생', 500);
    }
  }

  /**
   * POST /api/v1/admin/cutlines/extract-and-update
   * Claude Vision 추출 + CSV 업데이트
   */
  async extractAndUpdateCsv(req, res) {
    try {
      if (!req.file) {
        return error(res, 'PDF 또는 이미지 파일을 업로드해주세요.', 400);
      }

      const { universityName, csvType } = req.body;
      if (!universityName || !csvType) {
        return error(res, '대학명과 csvType이 필요합니다.', 400);
      }

      const result = await claudeVisionService.extractAndUpdateCsv(
        req.file.buffer,
        req.file.mimetype,
        universityName,
        csvType
      );

      if (!result.success) {
        return error(res, result.error, 400);
      }

      return success(res, result, 'CSV 업데이트 완료');
    } catch (err) {
      logger.error('Extract and update error:', { message: err.message });
      return error(res, '처리 중 오류 발생', 500);
    }
  }

  /**
   * GET /api/v1/admin/cutlines/stats
   * 입시결과 통계
   */
  async getStats(req, res) {
    try {
      const [
        totalCutlines,
        withScores,
        byYear,
        recentUploads
      ] = await Promise.all([
        prisma.cutline.count(),
        prisma.cutline.count({
          where: {
            OR: [
              { minScore: { not: null } },
              { avgScore: { not: null } },
              { competitionRatio: { not: null } }
            ]
          }
        }),
        prisma.cutline.groupBy({
          by: ['year'],
          _count: { id: true },
          orderBy: { year: 'desc' }
        }),
        prisma.cutline.findMany({
          orderBy: { updatedAt: 'desc' },
          take: 10,
          include: {
            university: { select: { name: true } },
            department: { select: { name: true } }
          }
        })
      ]);

      return success(res, {
        totalCutlines,
        withScores,
        withoutScores: totalCutlines - withScores,
        byYear: byYear.map(y => ({ year: y.year, count: y._count.id })),
        recentUploads
      }, '통계 조회 성공');
    } catch (err) {
      logger.error('Get stats error:', { message: err.message });
      return error(res, '통계 조회 중 오류가 발생했습니다.', 500, 'STATS_ERROR');
    }
  }
}

module.exports = new AdminCutlineController();
