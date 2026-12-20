const prisma = require('../utils/prisma');
const scoreConversionExtractionService = require('../services/scoreConversionExtraction.service');

/**
 * 대학별 수능 점수 환산 설정 컨트롤러
 */
const scoreConversionController = {
  /**
   * 환산설정 목록 조회 (공개)
   * GET /api/v1/score-conversions
   */
  async getConversions(req, res) {
    try {
      const { year, conversionType } = req.query;

      const where = {};
      if (year) {
        where.year = parseInt(year);
      }
      if (conversionType) {
        where.conversionType = conversionType;
      }

      const conversions = await prisma.universityScoreConversion.findMany({
        where,
        include: {
          university: {
            select: {
              id: true,
              name: true,
              shortName: true,
              region: true
            }
          }
        },
        orderBy: [
          { year: 'desc' },
          { university: { name: 'asc' } }
        ]
      });

      res.json({
        success: true,
        data: conversions
      });
    } catch (error) {
      console.error('getConversions error:', error);
      res.status(500).json({
        success: false,
        message: '서버 오류가 발생했습니다.'
      });
    }
  },

  /**
   * 대학별 환산설정 조회
   * GET /api/v1/score-conversions/university/:universityId
   */
  async getConversionByUniversity(req, res) {
    try {
      const { universityId } = req.params;
      const { year } = req.query;

      const where = {
        universityId: parseInt(universityId)
      };

      if (year) {
        where.year = parseInt(year);
      }

      const conversions = await prisma.universityScoreConversion.findMany({
        where,
        include: {
          university: {
            select: {
              id: true,
              name: true,
              shortName: true,
              region: true
            }
          }
        },
        orderBy: { year: 'desc' }
      });

      res.json({
        success: true,
        data: conversions
      });
    } catch (error) {
      console.error('getConversionByUniversity error:', error);
      res.status(500).json({
        success: false,
        message: '서버 오류가 발생했습니다.'
      });
    }
  },

  /**
   * 환산설정 생성 (관리자 전용)
   * POST /api/v1/admin/score-conversions
   */
  async createConversion(req, res) {
    try {
      const {
        universityId,
        year,
        conversionType,
        koreanMaxScore,
        mathMaxScore,
        inquiryMaxScore,
        inquiryConversionTable,
        englishBonusTable,
        historyPenaltyTable
      } = req.body;

      if (!universityId || !year || !conversionType) {
        return res.status(400).json({
          success: false,
          message: '대학, 연도, 환산유형은 필수 입력값입니다.'
        });
      }

      // 유효한 환산유형 검사
      const validTypes = ['STANDARD_RAW', 'CONVERTED_STANDARD', 'STANDARD_MAX'];
      if (!validTypes.includes(conversionType)) {
        return res.status(400).json({
          success: false,
          message: '유효하지 않은 환산유형입니다. (STANDARD_RAW, CONVERTED_STANDARD, STANDARD_MAX)'
        });
      }

      // 중복 체크
      const existing = await prisma.universityScoreConversion.findFirst({
        where: {
          universityId: parseInt(universityId),
          year: parseInt(year)
        }
      });

      if (existing) {
        return res.status(400).json({
          success: false,
          message: '이미 해당 대학/연도의 환산설정이 존재합니다.'
        });
      }

      const conversion = await prisma.universityScoreConversion.create({
        data: {
          universityId: parseInt(universityId),
          year: parseInt(year),
          conversionType,
          koreanMaxScore: koreanMaxScore ? parseInt(koreanMaxScore) : null,
          mathMaxScore: mathMaxScore ? parseInt(mathMaxScore) : null,
          inquiryMaxScore: inquiryMaxScore ? parseInt(inquiryMaxScore) : null,
          inquiryConversionTable: inquiryConversionTable || null,
          englishBonusTable: englishBonusTable || null,
          historyPenaltyTable: historyPenaltyTable || null
        },
        include: {
          university: {
            select: {
              id: true,
              name: true,
              shortName: true
            }
          }
        }
      });

      res.status(201).json({
        success: true,
        data: conversion,
        message: '환산설정이 등록되었습니다.'
      });
    } catch (error) {
      console.error('createConversion error:', error);
      res.status(500).json({
        success: false,
        message: '서버 오류가 발생했습니다.'
      });
    }
  },

  /**
   * 환산설정 수정 (관리자 전용)
   * PUT /api/v1/admin/score-conversions/:id
   */
  async updateConversion(req, res) {
    try {
      const { id } = req.params;
      const {
        conversionType,
        koreanMaxScore,
        mathMaxScore,
        inquiryMaxScore,
        inquiryConversionTable,
        englishBonusTable,
        historyPenaltyTable
      } = req.body;

      const conversion = await prisma.universityScoreConversion.findUnique({
        where: { id: parseInt(id) }
      });

      if (!conversion) {
        return res.status(404).json({
          success: false,
          message: '환산설정을 찾을 수 없습니다.'
        });
      }

      const updatedConversion = await prisma.universityScoreConversion.update({
        where: { id: parseInt(id) },
        data: {
          conversionType: conversionType || conversion.conversionType,
          koreanMaxScore: koreanMaxScore !== undefined ? (koreanMaxScore ? parseInt(koreanMaxScore) : null) : conversion.koreanMaxScore,
          mathMaxScore: mathMaxScore !== undefined ? (mathMaxScore ? parseInt(mathMaxScore) : null) : conversion.mathMaxScore,
          inquiryMaxScore: inquiryMaxScore !== undefined ? (inquiryMaxScore ? parseInt(inquiryMaxScore) : null) : conversion.inquiryMaxScore,
          inquiryConversionTable: inquiryConversionTable !== undefined ? inquiryConversionTable : conversion.inquiryConversionTable,
          englishBonusTable: englishBonusTable !== undefined ? englishBonusTable : conversion.englishBonusTable,
          historyPenaltyTable: historyPenaltyTable !== undefined ? historyPenaltyTable : conversion.historyPenaltyTable
        },
        include: {
          university: {
            select: {
              id: true,
              name: true,
              shortName: true
            }
          }
        }
      });

      res.json({
        success: true,
        data: updatedConversion,
        message: '환산설정이 수정되었습니다.'
      });
    } catch (error) {
      console.error('updateConversion error:', error);
      res.status(500).json({
        success: false,
        message: '서버 오류가 발생했습니다.'
      });
    }
  },

  /**
   * 환산설정 삭제 (관리자 전용)
   * DELETE /api/v1/admin/score-conversions/:id
   */
  async deleteConversion(req, res) {
    try {
      const { id } = req.params;

      const conversion = await prisma.universityScoreConversion.findUnique({
        where: { id: parseInt(id) }
      });

      if (!conversion) {
        return res.status(404).json({
          success: false,
          message: '환산설정을 찾을 수 없습니다.'
        });
      }

      await prisma.universityScoreConversion.delete({
        where: { id: parseInt(id) }
      });

      res.json({
        success: true,
        message: '환산설정이 삭제되었습니다.'
      });
    } catch (error) {
      console.error('deleteConversion error:', error);
      res.status(500).json({
        success: false,
        message: '서버 오류가 발생했습니다.'
      });
    }
  },

  /**
   * 관리자용 환산설정 목록 조회
   * GET /api/v1/admin/score-conversions
   */
  async getAdminConversions(req, res) {
    try {
      const { page = 1, limit = 20, year, conversionType, universityName } = req.query;
      const skip = (parseInt(page) - 1) * parseInt(limit);

      const where = {};

      if (year) {
        where.year = parseInt(year);
      }

      if (conversionType) {
        where.conversionType = conversionType;
      }

      if (universityName) {
        where.university = {
          OR: [
            { name: { contains: universityName, mode: 'insensitive' } },
            { shortName: { contains: universityName, mode: 'insensitive' } }
          ]
        };
      }

      const [conversions, total] = await Promise.all([
        prisma.universityScoreConversion.findMany({
          where,
          include: {
            university: {
              select: {
                id: true,
                name: true,
                shortName: true,
                region: true
              }
            }
          },
          orderBy: [
            { year: 'desc' },
            { university: { name: 'asc' } }
          ],
          skip,
          take: parseInt(limit)
        }),
        prisma.universityScoreConversion.count({ where })
      ]);

      // 연도 목록
      const years = await prisma.universityScoreConversion.findMany({
        select: { year: true },
        distinct: ['year'],
        orderBy: { year: 'desc' }
      });

      res.json({
        success: true,
        data: conversions,
        years: years.map(y => y.year),
        conversionTypes: ['STANDARD_RAW', 'CONVERTED_STANDARD', 'STANDARD_MAX'],
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          totalPages: Math.ceil(total / parseInt(limit))
        }
      });
    } catch (error) {
      console.error('getAdminConversions error:', error);
      res.status(500).json({
        success: false,
        message: '서버 오류가 발생했습니다.'
      });
    }
  },

  /**
   * 변환표준점수 대학 일괄 초기화 (관리자 전용)
   * POST /api/v1/admin/score-conversions/init
   */
  async initConversionTypes(req, res) {
    try {
      const { year } = req.body;

      if (!year) {
        return res.status(400).json({
          success: false,
          message: '연도를 입력해주세요.'
        });
      }

      // 변환표준점수 대학 목록
      const CONVERTED_STANDARD_UNIVERSITIES = [
        '건국대학교', '경북대학교', '경희대학교', '고려대학교', '동국대학교',
        '부산대학교', '서강대학교', '서울대학교', '서울시립대학교', '성균관대학교',
        '세종대학교', '연세대학교', '이화여자대학교', '인하대학교', '전남대학교',
        '전북대학교', '중앙대학교', '한양대학교'
      ];

      const STANDARD_MAX_UNIVERSITIES = [
        '경상국립대학교', '고려대학교(세종)', '부경대학교', '서울과학기술대학교',
        '연세대학교(미래)', '전남대학교(여수)', '전북대학교(익산)', '충남대학교',
        '충북대학교', '한국교통대학교', '홍익대학교(세종)'
      ];

      let created = 0;
      let skipped = 0;

      // CONVERTED_STANDARD 대학 처리
      for (const uniName of CONVERTED_STANDARD_UNIVERSITIES) {
        const university = await prisma.university.findFirst({
          where: {
            OR: [
              { name: { contains: uniName, mode: 'insensitive' } },
              { shortName: { contains: uniName, mode: 'insensitive' } }
            ]
          }
        });

        if (university) {
          const existing = await prisma.universityScoreConversion.findFirst({
            where: { universityId: university.id, year: parseInt(year) }
          });

          if (!existing) {
            await prisma.universityScoreConversion.create({
              data: {
                universityId: university.id,
                year: parseInt(year),
                conversionType: 'CONVERTED_STANDARD'
              }
            });
            created++;
          } else {
            skipped++;
          }
        }
      }

      // STANDARD_MAX 대학 처리
      for (const uniName of STANDARD_MAX_UNIVERSITIES) {
        const university = await prisma.university.findFirst({
          where: {
            OR: [
              { name: { contains: uniName, mode: 'insensitive' } },
              { shortName: { contains: uniName, mode: 'insensitive' } }
            ]
          }
        });

        if (university) {
          const existing = await prisma.universityScoreConversion.findFirst({
            where: { universityId: university.id, year: parseInt(year) }
          });

          if (!existing) {
            await prisma.universityScoreConversion.create({
              data: {
                universityId: university.id,
                year: parseInt(year),
                conversionType: 'STANDARD_MAX'
              }
            });
            created++;
          } else {
            skipped++;
          }
        }
      }

      res.status(201).json({
        success: true,
        message: `환산유형이 초기화되었습니다. (생성: ${created}개, 건너뜀: ${skipped}개)`
      });
    } catch (error) {
      console.error('initConversionTypes error:', error);
      res.status(500).json({
        success: false,
        message: '서버 오류가 발생했습니다.'
      });
    }
  },

  /**
   * Claude API로 PDF에서 환산식 추출 (미리보기)
   * POST /api/v1/admin/score-conversions/extract
   */
  async extractConversion(req, res) {
    try {
      if (!req.file) {
        return res.status(400).json({
          success: false,
          message: 'PDF 또는 이미지 파일을 업로드해주세요.'
        });
      }

      const { universityId, year } = req.body;

      if (!universityId) {
        return res.status(400).json({
          success: false,
          message: '대학을 선택해주세요.'
        });
      }

      // 대학 정보 조회
      const university = await prisma.university.findUnique({
        where: { id: parseInt(universityId) },
        select: { id: true, name: true }
      });

      if (!university) {
        return res.status(404).json({
          success: false,
          message: '대학을 찾을 수 없습니다.'
        });
      }

      // Claude API 추출
      const result = await scoreConversionExtractionService.extractFromFile(
        req.file.buffer,
        req.file.mimetype,
        university.name
      );

      if (!result.success) {
        return res.status(400).json({
          success: false,
          message: result.error || '추출 실패'
        });
      }

      res.json({
        success: true,
        data: {
          ...result.data,
          universityId: university.id,
          universityName: university.name,
          year: year ? parseInt(year) : new Date().getFullYear()
        },
        tokensUsed: result.tokensUsed,
        message: 'AI 추출 완료 (미리보기)'
      });
    } catch (error) {
      console.error('extractConversion error:', error);
      res.status(500).json({
        success: false,
        message: '추출 중 오류가 발생했습니다.'
      });
    }
  },

  /**
   * Claude API로 추출 후 바로 저장
   * POST /api/v1/admin/score-conversions/extract-and-save
   */
  async extractAndSave(req, res) {
    try {
      if (!req.file) {
        return res.status(400).json({
          success: false,
          message: 'PDF 또는 이미지 파일을 업로드해주세요.'
        });
      }

      const { universityId, year } = req.body;

      if (!universityId || !year) {
        return res.status(400).json({
          success: false,
          message: '대학과 연도를 선택해주세요.'
        });
      }

      // 대학 정보 조회
      const university = await prisma.university.findUnique({
        where: { id: parseInt(universityId) },
        select: { id: true, name: true }
      });

      if (!university) {
        return res.status(404).json({
          success: false,
          message: '대학을 찾을 수 없습니다.'
        });
      }

      // 1. Claude API 추출
      const extractResult = await scoreConversionExtractionService.extractFromFile(
        req.file.buffer,
        req.file.mimetype,
        university.name
      );

      if (!extractResult.success) {
        return res.status(400).json({
          success: false,
          message: extractResult.error || '추출 실패'
        });
      }

      const data = extractResult.data;

      // 2. DB 저장 (upsert)
      const conversion = await prisma.universityScoreConversion.upsert({
        where: {
          universityId_year: {
            universityId: parseInt(universityId),
            year: parseInt(year)
          }
        },
        create: {
          universityId: parseInt(universityId),
          year: parseInt(year),
          conversionType: data.conversionType || 'STANDARD_RAW',
          suneungRatio: data.suneungRatio ?? null,
          practicalRatio: data.practicalRatio ?? null,
          koreanWeight: data.koreanWeight ?? null,
          mathWeight: data.mathWeight ?? null,
          englishWeight: data.englishWeight ?? null,
          inquiryWeight: data.inquiryWeight ?? null,
          koreanMaxScore: data.koreanMaxScore ?? null,
          mathMaxScore: data.mathMaxScore ?? null,
          inquiryMaxScore: data.inquiryMaxScore ?? null,
          englishBonusTable: data.englishBonusTable || null,
          historyPenaltyTable: data.historyPenaltyTable || null,
          inquiryConversionTable: data.inquiryConversionTable || null,
          conversionFormula: data.conversionFormula || null,
          extractedAt: new Date(),
          sourceDocument: req.file.originalname || null
        },
        update: {
          conversionType: data.conversionType || 'STANDARD_RAW',
          suneungRatio: data.suneungRatio ?? null,
          practicalRatio: data.practicalRatio ?? null,
          koreanWeight: data.koreanWeight ?? null,
          mathWeight: data.mathWeight ?? null,
          englishWeight: data.englishWeight ?? null,
          inquiryWeight: data.inquiryWeight ?? null,
          koreanMaxScore: data.koreanMaxScore ?? null,
          mathMaxScore: data.mathMaxScore ?? null,
          inquiryMaxScore: data.inquiryMaxScore ?? null,
          englishBonusTable: data.englishBonusTable || null,
          historyPenaltyTable: data.historyPenaltyTable || null,
          inquiryConversionTable: data.inquiryConversionTable || null,
          conversionFormula: data.conversionFormula || null,
          extractedAt: new Date(),
          sourceDocument: req.file.originalname || null
        },
        include: {
          university: {
            select: { id: true, name: true, shortName: true }
          }
        }
      });

      res.json({
        success: true,
        data: conversion,
        extraction: extractResult,
        message: 'AI 추출 및 저장 완료'
      });
    } catch (error) {
      console.error('extractAndSave error:', error);
      res.status(500).json({
        success: false,
        message: '처리 중 오류가 발생했습니다.'
      });
    }
  },

  /**
   * 추출된 데이터 저장 (미리보기 후 저장용)
   * POST /api/v1/admin/score-conversions/save-extracted
   */
  async saveExtracted(req, res) {
    try {
      const {
        universityId,
        year,
        conversionType,
        suneungRatio,
        practicalRatio,
        koreanWeight,
        mathWeight,
        englishWeight,
        inquiryWeight,
        koreanMaxScore,
        mathMaxScore,
        inquiryMaxScore,
        englishBonusTable,
        historyPenaltyTable,
        inquiryConversionTable,
        conversionFormula,
        sourceDocument
      } = req.body;

      if (!universityId || !year) {
        return res.status(400).json({
          success: false,
          message: '대학과 연도를 선택해주세요.'
        });
      }

      // upsert: 있으면 업데이트, 없으면 생성
      const conversion = await prisma.universityScoreConversion.upsert({
        where: {
          universityId_year: {
            universityId: parseInt(universityId),
            year: parseInt(year)
          }
        },
        create: {
          universityId: parseInt(universityId),
          year: parseInt(year),
          conversionType: conversionType || 'STANDARD_RAW',
          suneungRatio: suneungRatio ?? null,
          practicalRatio: practicalRatio ?? null,
          koreanWeight: koreanWeight ?? null,
          mathWeight: mathWeight ?? null,
          englishWeight: englishWeight ?? null,
          inquiryWeight: inquiryWeight ?? null,
          koreanMaxScore: koreanMaxScore ?? null,
          mathMaxScore: mathMaxScore ?? null,
          inquiryMaxScore: inquiryMaxScore ?? null,
          englishBonusTable: englishBonusTable || null,
          historyPenaltyTable: historyPenaltyTable || null,
          inquiryConversionTable: inquiryConversionTable || null,
          conversionFormula: conversionFormula || null,
          extractedAt: new Date(),
          sourceDocument: sourceDocument || null
        },
        update: {
          conversionType: conversionType || 'STANDARD_RAW',
          suneungRatio: suneungRatio ?? null,
          practicalRatio: practicalRatio ?? null,
          koreanWeight: koreanWeight ?? null,
          mathWeight: mathWeight ?? null,
          englishWeight: englishWeight ?? null,
          inquiryWeight: inquiryWeight ?? null,
          koreanMaxScore: koreanMaxScore ?? null,
          mathMaxScore: mathMaxScore ?? null,
          inquiryMaxScore: inquiryMaxScore ?? null,
          englishBonusTable: englishBonusTable || null,
          historyPenaltyTable: historyPenaltyTable || null,
          inquiryConversionTable: inquiryConversionTable || null,
          conversionFormula: conversionFormula || null,
          extractedAt: new Date(),
          sourceDocument: sourceDocument || null
        },
        include: {
          university: {
            select: { id: true, name: true, shortName: true }
          }
        }
      });

      res.json({
        success: true,
        data: conversion,
        message: '환산설정이 저장되었습니다.'
      });
    } catch (error) {
      console.error('saveExtracted error:', error);
      res.status(500).json({
        success: false,
        message: '저장 중 오류가 발생했습니다.'
      });
    }
  }
};

module.exports = scoreConversionController;
