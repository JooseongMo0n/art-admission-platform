const prisma = require('../utils/prisma');

/**
 * 실기 기출문제 컨트롤러
 */
const practicalExamController = {
  /**
   * 실기 기출문제 목록 조회
   * GET /api/v1/practical-exams
   */
  async getPracticalExams(req, res) {
    try {
      const {
        page = 1,
        limit = 10,
        sort = 'latest',
        admissionType,
        university,
        year,
        search
      } = req.query;
      const skip = (parseInt(page) - 1) * parseInt(limit);

      const where = {};

      // 전형 유형 필터 (수시/정시)
      if (admissionType && admissionType !== '전체') {
        // 한글 → enum 변환
        const admissionTypeMap = {
          '수시': 'early',
          '정시': 'regular',
          'early': 'early',
          'regular': 'regular'
        };
        where.admissionType = admissionTypeMap[admissionType] || admissionType;
      }

      // 대학 필터
      if (university) {
        where.universityName = { contains: university, mode: 'insensitive' };
      }

      // 연도 필터
      if (year) {
        where.year = parseInt(year);
      }

      // 검색
      if (search && search.trim()) {
        where.OR = [
          { universityName: { contains: search.trim(), mode: 'insensitive' } },
          { department: { contains: search.trim(), mode: 'insensitive' } },
          { examTitle: { contains: search.trim(), mode: 'insensitive' } },
          { examDescription: { contains: search.trim(), mode: 'insensitive' } }
        ];
      }

      // 정렬
      let orderBy = [];
      switch (sort) {
        case 'popular':
        case 'views':
          orderBy = [{ viewCount: 'desc' }, { createdAt: 'desc' }];
          break;
        case 'latest':
        default:
          orderBy = [{ createdAt: 'desc' }];
          break;
      }

      const [exams, total] = await Promise.all([
        prisma.practicalExamArchive.findMany({
          where,
          orderBy,
          skip,
          take: parseInt(limit),
          select: {
            id: true,
            universityName: true,
            department: true,
            year: true,
            admissionType: true,
            examTitle: true,
            examDescription: true,
            referenceImages: true,
            pdfUrl: true,
            viewCount: true,
            createdAt: true
          }
        }),
        prisma.practicalExamArchive.count({ where })
      ]);

      const formattedExams = exams.map((exam) => {
        // referenceImages에서 첫 번째 이미지 가져오기
        let imageUrl = null;
        if (exam.referenceImages) {
          if (Array.isArray(exam.referenceImages) && exam.referenceImages.length > 0) {
            imageUrl = exam.referenceImages[0];
          } else if (typeof exam.referenceImages === 'string') {
            imageUrl = exam.referenceImages;
          }
        }

        return {
          id: exam.id,
          title: exam.examTitle || `[${exam.year}학년도] ${exam.universityName} 실기 기출문제`,
          university: exam.universityName,
          department: exam.department,
          year: exam.year,
          admissionType: exam.admissionType,
          date: new Date(exam.createdAt).toLocaleDateString('ko-KR', {
            year: 'numeric',
            month: '2-digit',
            day: '2-digit'
          }).replace(/\. /g, '. '),
          views: exam.viewCount,
          image: imageUrl,
          pdfUrl: exam.pdfUrl
        };
      });

      res.json({
        success: true,
        data: formattedExams,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          totalPages: Math.ceil(total / parseInt(limit))
        }
      });
    } catch (error) {
      console.error('getPracticalExams error:', error);
      res.status(500).json({
        success: false,
        message: '서버 오류가 발생했습니다.'
      });
    }
  },

  /**
   * 인기 실기 기출문제 조회 (캐러셀용)
   * GET /api/v1/practical-exams/popular
   */
  async getPopularPracticalExams(req, res) {
    try {
      const { limit = 5 } = req.query;

      const exams = await prisma.practicalExamArchive.findMany({
        orderBy: { viewCount: 'desc' },
        take: parseInt(limit),
        select: {
          id: true,
          universityName: true,
          department: true,
          year: true,
          examTitle: true,
          referenceImages: true,
          pdfUrl: true,
          viewCount: true,
          createdAt: true
        }
      });

      const formattedExams = exams.map((exam) => {
        let imageUrl = null;
        if (exam.referenceImages) {
          if (Array.isArray(exam.referenceImages) && exam.referenceImages.length > 0) {
            imageUrl = exam.referenceImages[0];
          } else if (typeof exam.referenceImages === 'string') {
            imageUrl = exam.referenceImages;
          }
        }

        return {
          id: exam.id,
          title: exam.examTitle || `[${exam.year}학년도] ${exam.universityName} 실기 기출문제`,
          date: new Date(exam.createdAt).toLocaleDateString('ko-KR', {
            year: 'numeric',
            month: '2-digit',
            day: '2-digit'
          }).replace(/\. /g, '. '),
          views: exam.viewCount,
          image: imageUrl
        };
      });

      res.json({
        success: true,
        data: formattedExams
      });
    } catch (error) {
      console.error('getPopularPracticalExams error:', error);
      res.status(500).json({
        success: false,
        message: '서버 오류가 발생했습니다.'
      });
    }
  },

  /**
   * 실기 기출문제 상세 조회
   * GET /api/v1/practical-exams/:id
   */
  async getPracticalExam(req, res) {
    try {
      const { id } = req.params;

      const exam = await prisma.practicalExamArchive.findUnique({
        where: { id: parseInt(id) }
      });

      if (!exam) {
        return res.status(404).json({
          success: false,
          message: '기출문제를 찾을 수 없습니다.'
        });
      }

      // 조회수 증가
      await prisma.practicalExamArchive.update({
        where: { id: parseInt(id) },
        data: { viewCount: { increment: 1 } }
      });

      res.json({
        success: true,
        data: exam
      });
    } catch (error) {
      console.error('getPracticalExam error:', error);
      res.status(500).json({
        success: false,
        message: '서버 오류가 발생했습니다.'
      });
    }
  },

  /**
   * 대학 목록 조회 (필터용)
   * GET /api/v1/practical-exams/universities
   */
  async getUniversities(req, res) {
    try {
      const universities = await prisma.practicalExamArchive.findMany({
        select: { universityName: true },
        distinct: ['universityName'],
        orderBy: { universityName: 'asc' }
      });

      res.json({
        success: true,
        data: universities.map(u => u.universityName)
      });
    } catch (error) {
      console.error('getUniversities error:', error);
      res.status(500).json({
        success: false,
        message: '서버 오류가 발생했습니다.'
      });
    }
  },

  /**
   * 연도 목록 조회 (필터용)
   * GET /api/v1/practical-exams/years
   */
  async getYears(req, res) {
    try {
      const years = await prisma.practicalExamArchive.findMany({
        select: { year: true },
        distinct: ['year'],
        orderBy: { year: 'desc' }
      });

      res.json({
        success: true,
        data: years.map(y => y.year)
      });
    } catch (error) {
      console.error('getYears error:', error);
      res.status(500).json({
        success: false,
        message: '서버 오류가 발생했습니다.'
      });
    }
  },

  /**
   * 실기 기출문제 등록 (관리자)
   * POST /api/v1/admin/practical-exams
   */
  async createPracticalExam(req, res) {
    try {
      const { universityName, department, year, admissionType, examTitle, examDescription, examRequirements, referenceImages, pdfUrl } = req.body;

      if (!universityName || !year || !admissionType) {
        return res.status(400).json({
          success: false,
          message: '대학명, 연도, 전형유형은 필수입니다.'
        });
      }

      const exam = await prisma.practicalExamArchive.create({
        data: {
          universityName,
          department: department || null,
          year: parseInt(year),
          admissionType,
          examTitle: examTitle || null,
          examDescription: examDescription || null,
          examRequirements: examRequirements || null,
          referenceImages: referenceImages || null,
          pdfUrl: pdfUrl || null
        }
      });

      res.status(201).json({
        success: true,
        data: exam,
        message: '실기 기출문제가 등록되었습니다.'
      });
    } catch (error) {
      console.error('createPracticalExam error:', error);
      res.status(500).json({
        success: false,
        message: '서버 오류가 발생했습니다.'
      });
    }
  },

  /**
   * 실기 기출문제 수정 (관리자)
   * PUT /api/v1/admin/practical-exams/:id
   */
  async updatePracticalExam(req, res) {
    try {
      const { id } = req.params;
      const { universityName, department, year, admissionType, examTitle, examDescription, examRequirements, referenceImages, pdfUrl } = req.body;

      const exam = await prisma.practicalExamArchive.findUnique({
        where: { id: parseInt(id) }
      });

      if (!exam) {
        return res.status(404).json({
          success: false,
          message: '기출문제를 찾을 수 없습니다.'
        });
      }

      const updatedExam = await prisma.practicalExamArchive.update({
        where: { id: parseInt(id) },
        data: {
          universityName: universityName || exam.universityName,
          department: department !== undefined ? department : exam.department,
          year: year ? parseInt(year) : exam.year,
          admissionType: admissionType || exam.admissionType,
          examTitle: examTitle !== undefined ? examTitle : exam.examTitle,
          examDescription: examDescription !== undefined ? examDescription : exam.examDescription,
          examRequirements: examRequirements !== undefined ? examRequirements : exam.examRequirements,
          referenceImages: referenceImages !== undefined ? referenceImages : exam.referenceImages,
          pdfUrl: pdfUrl !== undefined ? pdfUrl : exam.pdfUrl
        }
      });

      res.json({
        success: true,
        data: updatedExam,
        message: '실기 기출문제가 수정되었습니다.'
      });
    } catch (error) {
      console.error('updatePracticalExam error:', error);
      res.status(500).json({
        success: false,
        message: '서버 오류가 발생했습니다.'
      });
    }
  },

  /**
   * 실기 기출문제 삭제 (관리자)
   * DELETE /api/v1/admin/practical-exams/:id
   */
  async deletePracticalExam(req, res) {
    try {
      const { id } = req.params;

      const exam = await prisma.practicalExamArchive.findUnique({
        where: { id: parseInt(id) }
      });

      if (!exam) {
        return res.status(404).json({
          success: false,
          message: '기출문제를 찾을 수 없습니다.'
        });
      }

      await prisma.practicalExamArchive.delete({
        where: { id: parseInt(id) }
      });

      res.json({
        success: true,
        message: '실기 기출문제가 삭제되었습니다.'
      });
    } catch (error) {
      console.error('deletePracticalExam error:', error);
      res.status(500).json({
        success: false,
        message: '서버 오류가 발생했습니다.'
      });
    }
  },

  /**
   * 관리자용 실기 기출문제 목록
   * GET /api/v1/admin/practical-exams
   */
  async getAdminPracticalExams(req, res) {
    try {
      const { page = 1, limit = 10, search, year } = req.query;
      const skip = (parseInt(page) - 1) * parseInt(limit);

      const where = {};

      if (search) {
        where.OR = [
          { universityName: { contains: search, mode: 'insensitive' } },
          { department: { contains: search, mode: 'insensitive' } }
        ];
      }

      if (year) {
        where.year = parseInt(year);
      }

      const [exams, total] = await Promise.all([
        prisma.practicalExamArchive.findMany({
          where,
          orderBy: { createdAt: 'desc' },
          skip,
          take: parseInt(limit)
        }),
        prisma.practicalExamArchive.count({ where })
      ]);

      res.json({
        success: true,
        data: exams,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          totalPages: Math.ceil(total / parseInt(limit))
        }
      });
    } catch (error) {
      console.error('getAdminPracticalExams error:', error);
      res.status(500).json({
        success: false,
        message: '서버 오류가 발생했습니다.'
      });
    }
  }
};

module.exports = practicalExamController;
