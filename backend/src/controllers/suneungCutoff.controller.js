const prisma = require('../utils/prisma');

/**
 * 수능 등급컷 컨트롤러
 */
const suneungCutoffController = {
  /**
   * 수능 등급컷 목록 조회 (공개)
   * GET /api/v1/suneung-cutoffs
   */
  async getCutoffs(req, res) {
    try {
      const { year } = req.query;

      const where = {};
      if (year) {
        where.year = parseInt(year);
      }

      const cutoffs = await prisma.suneungCutoff.findMany({
        where,
        orderBy: [
          { year: 'desc' },
          { subject: 'asc' },
          { subjectDetail: 'asc' }
        ]
      });

      // 연도 목록 조회
      const years = await prisma.suneungCutoff.findMany({
        select: { year: true },
        distinct: ['year'],
        orderBy: { year: 'desc' }
      });

      res.json({
        success: true,
        data: {
          cutoffs,
          years: years.map(y => y.year)
        }
      });
    } catch (error) {
      console.error('getCutoffs error:', error);
      res.status(500).json({
        success: false,
        message: '서버 오류가 발생했습니다.'
      });
    }
  },

  /**
   * 연도별 수능 등급컷 조회
   * GET /api/v1/suneung-cutoffs/:year
   */
  async getCutoffsByYear(req, res) {
    try {
      const { year } = req.params;

      const cutoffs = await prisma.suneungCutoff.findMany({
        where: { year: parseInt(year) },
        orderBy: [
          { subject: 'asc' },
          { subjectDetail: 'asc' }
        ]
      });

      // 과목별로 그룹화
      const grouped = {};
      cutoffs.forEach(cutoff => {
        if (!grouped[cutoff.subject]) {
          grouped[cutoff.subject] = [];
        }
        grouped[cutoff.subject].push(cutoff);
      });

      res.json({
        success: true,
        data: {
          year: parseInt(year),
          cutoffs: grouped
        }
      });
    } catch (error) {
      console.error('getCutoffsByYear error:', error);
      res.status(500).json({
        success: false,
        message: '서버 오류가 발생했습니다.'
      });
    }
  },

  /**
   * 표준점수로 등급/백분위 계산 (공개)
   * GET /api/v1/suneung-cutoffs/calculate
   */
  async calculateGrade(req, res) {
    try {
      const { year, subject, subjectDetail, score } = req.query;

      if (!year || !subject || !score) {
        return res.status(400).json({
          success: false,
          message: '연도, 과목, 표준점수를 입력해주세요.'
        });
      }

      const where = {
        year: parseInt(year),
        subject
      };

      if (subjectDetail) {
        where.subjectDetail = subjectDetail;
      } else {
        where.subjectDetail = null;
      }

      const cutoff = await prisma.suneungCutoff.findFirst({ where });

      if (!cutoff) {
        return res.status(404).json({
          success: false,
          message: '해당 연도/과목의 등급컷 데이터가 없습니다.'
        });
      }

      const standardScore = parseInt(score);
      let grade = 9;

      // 등급 계산 (1등급부터 확인)
      if (cutoff.grade1Min && standardScore >= cutoff.grade1Min) {
        grade = 1;
      } else if (cutoff.grade2Min && standardScore >= cutoff.grade2Min) {
        grade = 2;
      } else if (cutoff.grade3Min && standardScore >= cutoff.grade3Min) {
        grade = 3;
      } else if (cutoff.grade4Min && standardScore >= cutoff.grade4Min) {
        grade = 4;
      } else if (cutoff.grade5Min && standardScore >= cutoff.grade5Min) {
        grade = 5;
      } else if (cutoff.grade6Min && standardScore >= cutoff.grade6Min) {
        grade = 6;
      } else if (cutoff.grade7Min && standardScore >= cutoff.grade7Min) {
        grade = 7;
      } else if (cutoff.grade8Min && standardScore >= cutoff.grade8Min) {
        grade = 8;
      }

      // 백분위 추정 (등급별 기준 백분위)
      const gradePercentiles = {
        1: 96, 2: 89, 3: 77, 4: 60, 5: 40, 6: 23, 7: 11, 8: 4, 9: 0
      };

      res.json({
        success: true,
        data: {
          standardScore,
          grade,
          percentile: gradePercentiles[grade],
          cutoffData: {
            grade1Min: cutoff.grade1Min,
            grade2Min: cutoff.grade2Min,
            grade3Min: cutoff.grade3Min,
            grade4Min: cutoff.grade4Min,
            grade5Min: cutoff.grade5Min,
            maxStandardScore: cutoff.maxStandardScore
          }
        }
      });
    } catch (error) {
      console.error('calculateGrade error:', error);
      res.status(500).json({
        success: false,
        message: '서버 오류가 발생했습니다.'
      });
    }
  },

  /**
   * 수능 등급컷 생성 (관리자 전용)
   * POST /api/v1/admin/suneung-cutoffs
   */
  async createCutoff(req, res) {
    try {
      const {
        year,
        subject,
        subjectDetail,
        grade1Min,
        grade2Min,
        grade3Min,
        grade4Min,
        grade5Min,
        grade6Min,
        grade7Min,
        grade8Min,
        grade9Min,
        maxStandardScore
      } = req.body;

      if (!year || !subject) {
        return res.status(400).json({
          success: false,
          message: '연도와 과목은 필수 입력값입니다.'
        });
      }

      // 중복 체크
      const existing = await prisma.suneungCutoff.findFirst({
        where: {
          year: parseInt(year),
          subject,
          subjectDetail: subjectDetail || null
        }
      });

      if (existing) {
        return res.status(400).json({
          success: false,
          message: '이미 해당 연도/과목의 등급컷이 존재합니다.'
        });
      }

      const cutoff = await prisma.suneungCutoff.create({
        data: {
          year: parseInt(year),
          subject,
          subjectDetail: subjectDetail || null,
          grade1Min: grade1Min ? parseInt(grade1Min) : null,
          grade2Min: grade2Min ? parseInt(grade2Min) : null,
          grade3Min: grade3Min ? parseInt(grade3Min) : null,
          grade4Min: grade4Min ? parseInt(grade4Min) : null,
          grade5Min: grade5Min ? parseInt(grade5Min) : null,
          grade6Min: grade6Min ? parseInt(grade6Min) : null,
          grade7Min: grade7Min ? parseInt(grade7Min) : null,
          grade8Min: grade8Min ? parseInt(grade8Min) : null,
          grade9Min: grade9Min ? parseInt(grade9Min) : null,
          maxStandardScore: maxStandardScore ? parseInt(maxStandardScore) : null
        }
      });

      res.status(201).json({
        success: true,
        data: cutoff,
        message: '수능 등급컷이 등록되었습니다.'
      });
    } catch (error) {
      console.error('createCutoff error:', error);
      res.status(500).json({
        success: false,
        message: '서버 오류가 발생했습니다.'
      });
    }
  },

  /**
   * 수능 등급컷 수정 (관리자 전용)
   * PUT /api/v1/admin/suneung-cutoffs/:id
   */
  async updateCutoff(req, res) {
    try {
      const { id } = req.params;
      const {
        grade1Min,
        grade2Min,
        grade3Min,
        grade4Min,
        grade5Min,
        grade6Min,
        grade7Min,
        grade8Min,
        grade9Min,
        maxStandardScore
      } = req.body;

      const cutoff = await prisma.suneungCutoff.findUnique({
        where: { id: parseInt(id) }
      });

      if (!cutoff) {
        return res.status(404).json({
          success: false,
          message: '등급컷을 찾을 수 없습니다.'
        });
      }

      const updatedCutoff = await prisma.suneungCutoff.update({
        where: { id: parseInt(id) },
        data: {
          grade1Min: grade1Min !== undefined ? (grade1Min ? parseInt(grade1Min) : null) : cutoff.grade1Min,
          grade2Min: grade2Min !== undefined ? (grade2Min ? parseInt(grade2Min) : null) : cutoff.grade2Min,
          grade3Min: grade3Min !== undefined ? (grade3Min ? parseInt(grade3Min) : null) : cutoff.grade3Min,
          grade4Min: grade4Min !== undefined ? (grade4Min ? parseInt(grade4Min) : null) : cutoff.grade4Min,
          grade5Min: grade5Min !== undefined ? (grade5Min ? parseInt(grade5Min) : null) : cutoff.grade5Min,
          grade6Min: grade6Min !== undefined ? (grade6Min ? parseInt(grade6Min) : null) : cutoff.grade6Min,
          grade7Min: grade7Min !== undefined ? (grade7Min ? parseInt(grade7Min) : null) : cutoff.grade7Min,
          grade8Min: grade8Min !== undefined ? (grade8Min ? parseInt(grade8Min) : null) : cutoff.grade8Min,
          grade9Min: grade9Min !== undefined ? (grade9Min ? parseInt(grade9Min) : null) : cutoff.grade9Min,
          maxStandardScore: maxStandardScore !== undefined ? (maxStandardScore ? parseInt(maxStandardScore) : null) : cutoff.maxStandardScore
        }
      });

      res.json({
        success: true,
        data: updatedCutoff,
        message: '수능 등급컷이 수정되었습니다.'
      });
    } catch (error) {
      console.error('updateCutoff error:', error);
      res.status(500).json({
        success: false,
        message: '서버 오류가 발생했습니다.'
      });
    }
  },

  /**
   * 수능 등급컷 삭제 (관리자 전용)
   * DELETE /api/v1/admin/suneung-cutoffs/:id
   */
  async deleteCutoff(req, res) {
    try {
      const { id } = req.params;

      const cutoff = await prisma.suneungCutoff.findUnique({
        where: { id: parseInt(id) }
      });

      if (!cutoff) {
        return res.status(404).json({
          success: false,
          message: '등급컷을 찾을 수 없습니다.'
        });
      }

      await prisma.suneungCutoff.delete({
        where: { id: parseInt(id) }
      });

      res.json({
        success: true,
        message: '수능 등급컷이 삭제되었습니다.'
      });
    } catch (error) {
      console.error('deleteCutoff error:', error);
      res.status(500).json({
        success: false,
        message: '서버 오류가 발생했습니다.'
      });
    }
  },

  /**
   * 관리자용 수능 등급컷 목록 조회
   * GET /api/v1/admin/suneung-cutoffs
   */
  async getAdminCutoffs(req, res) {
    try {
      const { page = 1, limit = 20, year, subject } = req.query;
      const skip = (parseInt(page) - 1) * parseInt(limit);

      const where = {};

      if (year) {
        where.year = parseInt(year);
      }

      if (subject) {
        where.subject = subject;
      }

      const [cutoffs, total] = await Promise.all([
        prisma.suneungCutoff.findMany({
          where,
          orderBy: [
            { year: 'desc' },
            { subject: 'asc' },
            { subjectDetail: 'asc' }
          ],
          skip,
          take: parseInt(limit)
        }),
        prisma.suneungCutoff.count({ where })
      ]);

      // 연도 목록
      const years = await prisma.suneungCutoff.findMany({
        select: { year: true },
        distinct: ['year'],
        orderBy: { year: 'desc' }
      });

      // 과목 목록
      const subjects = await prisma.suneungCutoff.findMany({
        select: { subject: true },
        distinct: ['subject'],
        orderBy: { subject: 'asc' }
      });

      res.json({
        success: true,
        data: cutoffs,
        years: years.map(y => y.year),
        subjects: subjects.map(s => s.subject),
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          totalPages: Math.ceil(total / parseInt(limit))
        }
      });
    } catch (error) {
      console.error('getAdminCutoffs error:', error);
      res.status(500).json({
        success: false,
        message: '서버 오류가 발생했습니다.'
      });
    }
  },

  /**
   * 수능 등급컷 일괄 등록 (관리자 전용)
   * POST /api/v1/admin/suneung-cutoffs/bulk
   */
  async bulkCreateCutoffs(req, res) {
    try {
      const { year, cutoffs } = req.body;

      if (!year || !cutoffs || !Array.isArray(cutoffs)) {
        return res.status(400).json({
          success: false,
          message: '연도와 등급컷 배열을 입력해주세요.'
        });
      }

      // 기존 데이터 삭제
      await prisma.suneungCutoff.deleteMany({
        where: { year: parseInt(year) }
      });

      // 새 데이터 일괄 등록
      const data = cutoffs.map(cutoff => ({
        year: parseInt(year),
        subject: cutoff.subject,
        subjectDetail: cutoff.subjectDetail || null,
        grade1Min: cutoff.grade1Min ? parseInt(cutoff.grade1Min) : null,
        grade2Min: cutoff.grade2Min ? parseInt(cutoff.grade2Min) : null,
        grade3Min: cutoff.grade3Min ? parseInt(cutoff.grade3Min) : null,
        grade4Min: cutoff.grade4Min ? parseInt(cutoff.grade4Min) : null,
        grade5Min: cutoff.grade5Min ? parseInt(cutoff.grade5Min) : null,
        grade6Min: cutoff.grade6Min ? parseInt(cutoff.grade6Min) : null,
        grade7Min: cutoff.grade7Min ? parseInt(cutoff.grade7Min) : null,
        grade8Min: cutoff.grade8Min ? parseInt(cutoff.grade8Min) : null,
        grade9Min: cutoff.grade9Min ? parseInt(cutoff.grade9Min) : null,
        maxStandardScore: cutoff.maxStandardScore ? parseInt(cutoff.maxStandardScore) : null
      }));

      await prisma.suneungCutoff.createMany({ data });

      res.status(201).json({
        success: true,
        message: `${data.length}개의 등급컷이 등록되었습니다.`
      });
    } catch (error) {
      console.error('bulkCreateCutoffs error:', error);
      res.status(500).json({
        success: false,
        message: '서버 오류가 발생했습니다.'
      });
    }
  }
};

module.exports = suneungCutoffController;
