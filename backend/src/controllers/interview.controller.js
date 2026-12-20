const prisma = require('../utils/prisma');

class InterviewController {
  // ============================================================
  // 공개 API
  // ============================================================

  /**
   * 면접 기출 목록 조회
   * GET /api/v1/interviews
   */
  async getInterviews(req, res) {
    try {
      const {
        page = 1,
        limit = 10,
        university,
        year,
        sort = 'latest',
        search
      } = req.query;

      const where = {};

      if (university && university !== '전체') {
        where.universityName = { contains: university, mode: 'insensitive' };
      }

      if (year) {
        where.year = parseInt(year);
      }

      if (search && search.trim()) {
        where.OR = [
          { universityName: { contains: search.trim(), mode: 'insensitive' } },
          { department: { contains: search.trim(), mode: 'insensitive' } }
        ];
      }

      const orderBy = [];
      switch (sort) {
        case 'views':
          orderBy.push({ viewCount: 'desc' });
          break;
        case 'year':
          orderBy.push({ year: 'desc' });
          break;
        default: // latest
          orderBy.push({ createdAt: 'desc' });
      }

      const skip = (parseInt(page) - 1) * parseInt(limit);

      const [interviews, total] = await Promise.all([
        prisma.interviewArchive.findMany({
          where,
          orderBy,
          skip,
          take: parseInt(limit)
        }),
        prisma.interviewArchive.count({ where })
      ]);

      const formattedInterviews = interviews.map(interview => ({
        id: interview.id,
        universityName: interview.universityName,
        department: interview.department,
        year: interview.year,
        questionsCount: Array.isArray(interview.questions) ? interview.questions.length : 0,
        viewCount: interview.viewCount,
        date: interview.createdAt
      }));

      return res.json({
        success: true,
        data: formattedInterviews,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          totalPages: Math.ceil(total / parseInt(limit))
        }
      });
    } catch (error) {
      console.error('Get interviews error:', error);
      return res.status(500).json({
        success: false,
        message: '면접 기출 목록 조회 중 오류가 발생했습니다.'
      });
    }
  }

  /**
   * 면접 기출 상세 조회
   * GET /api/v1/interviews/:id
   */
  async getInterview(req, res) {
    try {
      const { id } = req.params;

      const interview = await prisma.interviewArchive.findUnique({
        where: { id: parseInt(id) }
      });

      if (!interview) {
        return res.status(404).json({
          success: false,
          message: '면접 기출을 찾을 수 없습니다.'
        });
      }

      // 조회수 증가
      await prisma.interviewArchive.update({
        where: { id: interview.id },
        data: { viewCount: { increment: 1 } }
      });

      return res.json({
        success: true,
        data: {
          id: interview.id,
          universityName: interview.universityName,
          department: interview.department,
          year: interview.year,
          questions: interview.questions,
          viewCount: interview.viewCount + 1,
          date: interview.createdAt
        }
      });
    } catch (error) {
      console.error('Get interview error:', error);
      return res.status(500).json({
        success: false,
        message: '면접 기출 조회 중 오류가 발생했습니다.'
      });
    }
  }

  /**
   * 면접 기출 등록 (일반 사용자도 가능)
   * POST /api/v1/interviews
   */
  async createInterview(req, res) {
    try {
      const { universityName, department, year, questions } = req.body;
      const userId = req.user?.userId;

      if (!universityName || !year || !questions) {
        return res.status(400).json({
          success: false,
          message: '대학명, 연도, 질문은 필수입니다.'
        });
      }

      const interview = await prisma.interviewArchive.create({
        data: {
          universityName,
          department: department || null,
          year: parseInt(year),
          questions: Array.isArray(questions) ? questions : [questions],
          uploaderId: userId || null
        }
      });

      return res.status(201).json({
        success: true,
        message: '면접 기출이 등록되었습니다.',
        data: {
          id: interview.id
        }
      });
    } catch (error) {
      console.error('Create interview error:', error);
      return res.status(500).json({
        success: false,
        message: '면접 기출 등록 중 오류가 발생했습니다.'
      });
    }
  }

  // ============================================================
  // 어드민 기능
  // ============================================================

  /**
   * 어드민 - 면접 기출 목록 조회
   * GET /api/v1/admin/interviews
   */
  async getAdminInterviews(req, res) {
    try {
      const {
        page = 1,
        limit = 10,
        university,
        year,
        search
      } = req.query;

      const where = {};

      if (university && university !== '전체') {
        where.universityName = { contains: university, mode: 'insensitive' };
      }

      if (year) {
        where.year = parseInt(year);
      }

      if (search && search.trim()) {
        where.OR = [
          { universityName: { contains: search.trim(), mode: 'insensitive' } },
          { department: { contains: search.trim(), mode: 'insensitive' } }
        ];
      }

      const skip = (parseInt(page) - 1) * parseInt(limit);

      const [interviews, total] = await Promise.all([
        prisma.interviewArchive.findMany({
          where,
          orderBy: { createdAt: 'desc' },
          skip,
          take: parseInt(limit)
        }),
        prisma.interviewArchive.count({ where })
      ]);

      return res.json({
        success: true,
        data: interviews,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          totalPages: Math.ceil(total / parseInt(limit))
        }
      });
    } catch (error) {
      console.error('Get admin interviews error:', error);
      return res.status(500).json({
        success: false,
        message: '면접 기출 목록 조회 중 오류가 발생했습니다.'
      });
    }
  }

  /**
   * 어드민 - 면접 기출 수정
   * PUT /api/v1/admin/interviews/:id
   */
  async updateInterview(req, res) {
    try {
      const { id } = req.params;
      const { universityName, department, year, questions } = req.body;

      const interview = await prisma.interviewArchive.findUnique({
        where: { id: parseInt(id) }
      });

      if (!interview) {
        return res.status(404).json({
          success: false,
          message: '면접 기출을 찾을 수 없습니다.'
        });
      }

      const updateData = {};
      if (universityName) updateData.universityName = universityName;
      if (department !== undefined) updateData.department = department;
      if (year) updateData.year = parseInt(year);
      if (questions) updateData.questions = Array.isArray(questions) ? questions : [questions];

      const updatedInterview = await prisma.interviewArchive.update({
        where: { id: interview.id },
        data: updateData
      });

      return res.json({
        success: true,
        message: '면접 기출이 수정되었습니다.',
        data: updatedInterview
      });
    } catch (error) {
      console.error('Update interview error:', error);
      return res.status(500).json({
        success: false,
        message: '면접 기출 수정 중 오류가 발생했습니다.'
      });
    }
  }

  /**
   * 어드민 - 면접 기출 삭제
   * DELETE /api/v1/admin/interviews/:id
   */
  async deleteInterview(req, res) {
    try {
      const { id } = req.params;

      const interview = await prisma.interviewArchive.findUnique({
        where: { id: parseInt(id) }
      });

      if (!interview) {
        return res.status(404).json({
          success: false,
          message: '면접 기출을 찾을 수 없습니다.'
        });
      }

      await prisma.interviewArchive.delete({
        where: { id: interview.id }
      });

      return res.json({
        success: true,
        message: '면접 기출이 삭제되었습니다.'
      });
    } catch (error) {
      console.error('Delete interview error:', error);
      return res.status(500).json({
        success: false,
        message: '면접 기출 삭제 중 오류가 발생했습니다.'
      });
    }
  }

  /**
   * 대학 목록 조회 (필터용)
   * GET /api/v1/interviews/universities
   */
  async getUniversities(req, res) {
    try {
      const universities = await prisma.interviewArchive.findMany({
        select: { universityName: true },
        distinct: ['universityName'],
        orderBy: { universityName: 'asc' }
      });

      return res.json({
        success: true,
        data: universities.map(u => u.universityName)
      });
    } catch (error) {
      console.error('Get universities error:', error);
      return res.status(500).json({
        success: false,
        message: '대학 목록 조회 중 오류가 발생했습니다.'
      });
    }
  }

  /**
   * 연도 목록 조회 (필터용)
   * GET /api/v1/interviews/years
   */
  async getYears(req, res) {
    try {
      const years = await prisma.interviewArchive.findMany({
        select: { year: true },
        distinct: ['year'],
        orderBy: { year: 'desc' }
      });

      return res.json({
        success: true,
        data: years.map(y => y.year)
      });
    } catch (error) {
      console.error('Get years error:', error);
      return res.status(500).json({
        success: false,
        message: '연도 목록 조회 중 오류가 발생했습니다.'
      });
    }
  }

  /**
   * 인기 태그 조회 (인터뷰 수 기준 상위 대학)
   * GET /api/v1/interviews/popular-tags
   */
  async getPopularTags(req, res) {
    try {
      const { limit = 10 } = req.query;

      // 인터뷰 수 기준 상위 대학 조회 (커뮤니티 태그 집계와 동일한 방식)
      const popularUniversities = await prisma.interviewArchive.groupBy({
        by: ['universityName'],
        _count: {
          id: true
        },
        orderBy: {
          _count: {
            id: 'desc'
          }
        },
        take: parseInt(limit)
      });

      // 커뮤니티와 동일한 형식: 태그명 배열만 반환
      const tags = popularUniversities.map(item => item.universityName);

      return res.json({
        success: true,
        data: tags
      });
    } catch (error) {
      console.error('Get popular tags error:', error);
      return res.status(500).json({
        success: false,
        message: '인기 태그 조회 중 오류가 발생했습니다.'
      });
    }
  }
}

module.exports = new InterviewController();
