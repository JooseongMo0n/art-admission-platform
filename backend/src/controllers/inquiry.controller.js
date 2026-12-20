const prisma = require('../utils/prisma');
const bcrypt = require('bcryptjs');

class InquiryController {
  // ============================================================
  // 사용자용 기능
  // ============================================================

  /**
   * 문의 목록 조회 (본인 글만)
   * GET /api/v1/inquiries
   */
  async getInquiries(req, res) {
    try {
      const userId = req.user?.userId;
      const {
        page = 1,
        limit = 10,
        category
      } = req.query;

      if (!userId) {
        return res.status(401).json({
          success: false,
          message: '로그인이 필요합니다.'
        });
      }

      const where = { authorId: userId };

      if (category && category !== '전체') {
        where.category = category;
      }

      const skip = (parseInt(page) - 1) * parseInt(limit);

      const [inquiries, total] = await Promise.all([
        prisma.inquiry.findMany({
          where,
          orderBy: { createdAt: 'desc' },
          skip,
          take: parseInt(limit),
          select: {
            id: true,
            title: true,
            category: true,
            isSecret: true,
            answer: true,
            answeredAt: true,
            createdAt: true
          }
        }),
        prisma.inquiry.count({ where })
      ]);

      const formattedInquiries = inquiries.map(inquiry => ({
        id: inquiry.id,
        title: inquiry.title,
        category: inquiry.category,
        isSecret: inquiry.isSecret,
        hasAnswer: !!inquiry.answer,
        answeredAt: inquiry.answeredAt,
        date: inquiry.createdAt
      }));

      return res.json({
        success: true,
        data: formattedInquiries,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          totalPages: Math.ceil(total / parseInt(limit))
        }
      });
    } catch (error) {
      console.error('Get inquiries error:', error);
      return res.status(500).json({
        success: false,
        message: '문의 목록 조회 중 오류가 발생했습니다.'
      });
    }
  }

  /**
   * 전체 문의 목록 조회 (모든 글 - 비밀글은 마스킹 처리)
   * GET /api/v1/inquiries/all
   */
  async getAllInquiries(req, res) {
    try {
      const userId = req.user?.userId;
      const {
        page = 1,
        limit = 10,
        category
      } = req.query;

      const where = {};

      if (category && category !== '전체') {
        where.category = category;
      }

      const skip = (parseInt(page) - 1) * parseInt(limit);

      const [inquiries, total] = await Promise.all([
        prisma.inquiry.findMany({
          where,
          orderBy: { createdAt: 'desc' },
          skip,
          take: parseInt(limit),
          include: {
            author: {
              select: {
                id: true,
                name: true,
                nickname: true
              }
            }
          }
        }),
        prisma.inquiry.count({ where })
      ]);

      // 작성자 이름 마스킹 함수
      const maskName = (name) => {
        if (!name || name.length < 2) return '***';
        return name.charAt(0) + '*'.repeat(name.length - 1);
      };

      const formattedInquiries = inquiries.map(inquiry => {
        const isOwner = userId === inquiry.authorId;
        return {
          id: inquiry.id,
          title: (inquiry.isSecret && !isOwner) ? '비밀글입니다.' : inquiry.title,
          category: inquiry.category,
          author: maskName(inquiry.author?.nickname || inquiry.author?.name || '익명'),
          isSecret: inquiry.isSecret,
          isOwner,
          hasAnswer: !!inquiry.answer,
          date: inquiry.createdAt
        };
      });

      return res.json({
        success: true,
        data: formattedInquiries,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          totalPages: Math.ceil(total / parseInt(limit))
        }
      });
    } catch (error) {
      console.error('Get all inquiries error:', error);
      return res.status(500).json({
        success: false,
        message: '문의 목록 조회 중 오류가 발생했습니다.'
      });
    }
  }

  /**
   * 문의 상세 조회
   * GET /api/v1/inquiries/:id
   */
  async getInquiry(req, res) {
    try {
      const { id } = req.params;
      const userId = req.user?.userId;

      const inquiry = await prisma.inquiry.findUnique({
        where: { id: parseInt(id) },
        include: {
          author: {
            select: {
              id: true,
              name: true,
              nickname: true
            }
          },
          answeredBy: {
            select: {
              name: true,
              nickname: true
            }
          }
        }
      });

      if (!inquiry) {
        return res.status(404).json({
          success: false,
          message: '문의를 찾을 수 없습니다.'
        });
      }

      // 비밀글 접근 권한 체크
      if (inquiry.isSecret && inquiry.authorId !== userId) {
        return res.status(403).json({
          success: false,
          message: '비밀글은 작성자만 조회할 수 있습니다.',
          requirePassword: true
        });
      }

      return res.json({
        success: true,
        data: {
          id: inquiry.id,
          title: inquiry.title,
          content: inquiry.content,
          category: inquiry.category,
          author: inquiry.author?.nickname || inquiry.author?.name || '익명',
          authorId: inquiry.authorId,
          isSecret: inquiry.isSecret,
          answer: inquiry.answer,
          answeredAt: inquiry.answeredAt,
          answeredBy: inquiry.answeredBy?.nickname || inquiry.answeredBy?.name,
          date: inquiry.createdAt
        }
      });
    } catch (error) {
      console.error('Get inquiry error:', error);
      return res.status(500).json({
        success: false,
        message: '문의 조회 중 오류가 발생했습니다.'
      });
    }
  }

  /**
   * 비밀글 비밀번호 검증
   * POST /api/v1/inquiries/:id/verify
   */
  async verifyPassword(req, res) {
    try {
      const { id } = req.params;
      const { password } = req.body;

      if (!password) {
        return res.status(400).json({
          success: false,
          message: '비밀번호를 입력해주세요.'
        });
      }

      const inquiry = await prisma.inquiry.findUnique({
        where: { id: parseInt(id) },
        include: {
          author: {
            select: {
              id: true,
              name: true,
              nickname: true
            }
          },
          answeredBy: {
            select: {
              name: true,
              nickname: true
            }
          }
        }
      });

      if (!inquiry) {
        return res.status(404).json({
          success: false,
          message: '문의를 찾을 수 없습니다.'
        });
      }

      if (!inquiry.isSecret || !inquiry.passwordHash) {
        return res.status(400).json({
          success: false,
          message: '비밀글이 아닙니다.'
        });
      }

      const isValid = await bcrypt.compare(password, inquiry.passwordHash);

      if (!isValid) {
        return res.status(401).json({
          success: false,
          message: '비밀번호가 일치하지 않습니다.'
        });
      }

      return res.json({
        success: true,
        data: {
          id: inquiry.id,
          title: inquiry.title,
          content: inquiry.content,
          category: inquiry.category,
          author: inquiry.author?.nickname || inquiry.author?.name || '익명',
          authorId: inquiry.authorId,
          isSecret: inquiry.isSecret,
          answer: inquiry.answer,
          answeredAt: inquiry.answeredAt,
          answeredBy: inquiry.answeredBy?.nickname || inquiry.answeredBy?.name,
          date: inquiry.createdAt
        }
      });
    } catch (error) {
      console.error('Verify password error:', error);
      return res.status(500).json({
        success: false,
        message: '비밀번호 검증 중 오류가 발생했습니다.'
      });
    }
  }

  /**
   * 문의 작성
   * POST /api/v1/inquiries
   */
  async createInquiry(req, res) {
    try {
      const { title, content, category, isSecret, password } = req.body;
      const userId = req.user?.userId;

      if (!userId) {
        return res.status(401).json({
          success: false,
          message: '로그인이 필요합니다.'
        });
      }

      if (!title || !content) {
        return res.status(400).json({
          success: false,
          message: '제목과 내용은 필수입니다.'
        });
      }

      const data = {
        authorId: userId,
        title,
        content,
        category: category || null,
        isSecret: isSecret || false
      };

      // 비밀글인 경우 비밀번호 해시
      if (isSecret && password) {
        data.passwordHash = await bcrypt.hash(password, 10);
      }

      const inquiry = await prisma.inquiry.create({
        data
      });

      return res.status(201).json({
        success: true,
        message: '문의가 등록되었습니다.',
        data: {
          id: inquiry.id
        }
      });
    } catch (error) {
      console.error('Create inquiry error:', error);
      return res.status(500).json({
        success: false,
        message: '문의 등록 중 오류가 발생했습니다.'
      });
    }
  }

  // ============================================================
  // 어드민 기능
  // ============================================================

  /**
   * 어드민 - 문의 목록 조회
   * GET /api/v1/admin/inquiries
   */
  async getAdminInquiries(req, res) {
    try {
      const {
        page = 1,
        limit = 10,
        category,
        hasAnswer,
        search
      } = req.query;

      const where = {};

      if (category && category !== '전체') {
        where.category = category;
      }

      if (hasAnswer === 'true') {
        where.answer = { not: null };
      } else if (hasAnswer === 'false') {
        where.answer = null;
      }

      if (search && search.trim()) {
        where.OR = [
          { title: { contains: search.trim(), mode: 'insensitive' } },
          { content: { contains: search.trim(), mode: 'insensitive' } }
        ];
      }

      const skip = (parseInt(page) - 1) * parseInt(limit);

      const [inquiries, total] = await Promise.all([
        prisma.inquiry.findMany({
          where,
          orderBy: { createdAt: 'desc' },
          skip,
          take: parseInt(limit),
          include: {
            author: {
              select: {
                id: true,
                name: true,
                nickname: true,
                email: true
              }
            }
          }
        }),
        prisma.inquiry.count({ where })
      ]);

      return res.json({
        success: true,
        data: inquiries,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          totalPages: Math.ceil(total / parseInt(limit))
        }
      });
    } catch (error) {
      console.error('Get admin inquiries error:', error);
      return res.status(500).json({
        success: false,
        message: '문의 목록 조회 중 오류가 발생했습니다.'
      });
    }
  }

  /**
   * 어드민 - 문의 상세 조회
   * GET /api/v1/admin/inquiries/:id
   */
  async getAdminInquiry(req, res) {
    try {
      const { id } = req.params;

      const inquiry = await prisma.inquiry.findUnique({
        where: { id: parseInt(id) },
        include: {
          author: {
            select: {
              id: true,
              name: true,
              nickname: true,
              email: true
            }
          },
          answeredBy: {
            select: {
              name: true,
              nickname: true
            }
          }
        }
      });

      if (!inquiry) {
        return res.status(404).json({
          success: false,
          message: '문의를 찾을 수 없습니다.'
        });
      }

      return res.json({
        success: true,
        data: inquiry
      });
    } catch (error) {
      console.error('Get admin inquiry error:', error);
      return res.status(500).json({
        success: false,
        message: '문의 조회 중 오류가 발생했습니다.'
      });
    }
  }

  /**
   * 어드민 - 문의 답변 작성/수정
   * PUT /api/v1/admin/inquiries/:id/answer
   */
  async answerInquiry(req, res) {
    try {
      const { id } = req.params;
      const { answer } = req.body;
      const adminId = req.user?.userId;

      if (!answer) {
        return res.status(400).json({
          success: false,
          message: '답변 내용을 입력해주세요.'
        });
      }

      const inquiry = await prisma.inquiry.findUnique({
        where: { id: parseInt(id) }
      });

      if (!inquiry) {
        return res.status(404).json({
          success: false,
          message: '문의를 찾을 수 없습니다.'
        });
      }

      const updatedInquiry = await prisma.inquiry.update({
        where: { id: parseInt(id) },
        data: {
          answer,
          answeredAt: new Date(),
          answeredById: adminId
        }
      });

      return res.json({
        success: true,
        message: '답변이 등록되었습니다.',
        data: updatedInquiry
      });
    } catch (error) {
      console.error('Answer inquiry error:', error);
      return res.status(500).json({
        success: false,
        message: '답변 등록 중 오류가 발생했습니다.'
      });
    }
  }

  /**
   * 어드민 - 문의 삭제
   * DELETE /api/v1/admin/inquiries/:id
   */
  async deleteInquiry(req, res) {
    try {
      const { id } = req.params;

      const inquiry = await prisma.inquiry.findUnique({
        where: { id: parseInt(id) }
      });

      if (!inquiry) {
        return res.status(404).json({
          success: false,
          message: '문의를 찾을 수 없습니다.'
        });
      }

      await prisma.inquiry.delete({
        where: { id: parseInt(id) }
      });

      return res.json({
        success: true,
        message: '문의가 삭제되었습니다.'
      });
    } catch (error) {
      console.error('Delete inquiry error:', error);
      return res.status(500).json({
        success: false,
        message: '문의 삭제 중 오류가 발생했습니다.'
      });
    }
  }
}

module.exports = new InquiryController();
