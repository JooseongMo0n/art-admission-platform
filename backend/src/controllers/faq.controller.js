const prisma = require('../utils/prisma');

/**
 * FAQ 컨트롤러
 */
const faqController = {
  /**
   * FAQ 목록 조회 (공개)
   * GET /api/v1/faqs
   */
  async getFaqs(req, res) {
    try {
      const { category } = req.query;

      const where = {
        isActive: true
      };

      if (category && category !== '전체') {
        where.category = category;
      }

      const faqs = await prisma.faq.findMany({
        where,
        orderBy: [
          { displayOrder: 'asc' },
          { createdAt: 'desc' }
        ],
        select: {
          id: true,
          category: true,
          question: true,
          answer: true,
          displayOrder: true
        }
      });

      // 카테고리 목록 조회
      const categories = await prisma.faq.findMany({
        where: { isActive: true },
        select: { category: true },
        distinct: ['category']
      });

      const categoryList = ['전체', ...categories.map(c => c.category).filter(Boolean)];

      res.json({
        success: true,
        data: {
          faqs,
          categories: categoryList
        }
      });
    } catch (error) {
      console.error('getFaqs error:', error);
      res.status(500).json({
        success: false,
        message: '서버 오류가 발생했습니다.'
      });
    }
  },

  /**
   * FAQ 상세 조회
   * GET /api/v1/faqs/:id
   */
  async getFaq(req, res) {
    try {
      const { id } = req.params;

      const faq = await prisma.faq.findUnique({
        where: { id: parseInt(id) }
      });

      if (!faq) {
        return res.status(404).json({
          success: false,
          message: 'FAQ를 찾을 수 없습니다.'
        });
      }

      res.json({
        success: true,
        data: faq
      });
    } catch (error) {
      console.error('getFaq error:', error);
      res.status(500).json({
        success: false,
        message: '서버 오류가 발생했습니다.'
      });
    }
  },

  /**
   * FAQ 작성 (관리자 전용)
   * POST /api/v1/admin/faqs
   */
  async createFaq(req, res) {
    try {
      const { category, question, answer, displayOrder = 0 } = req.body;

      if (!question || !answer) {
        return res.status(400).json({
          success: false,
          message: '질문과 답변을 입력해주세요.'
        });
      }

      const faq = await prisma.faq.create({
        data: {
          category: category || null,
          question,
          answer,
          displayOrder: parseInt(displayOrder),
          isActive: true
        }
      });

      res.status(201).json({
        success: true,
        data: faq,
        message: 'FAQ가 등록되었습니다.'
      });
    } catch (error) {
      console.error('createFaq error:', error);
      res.status(500).json({
        success: false,
        message: '서버 오류가 발생했습니다.'
      });
    }
  },

  /**
   * FAQ 수정 (관리자 전용)
   * PUT /api/v1/admin/faqs/:id
   */
  async updateFaq(req, res) {
    try {
      const { id } = req.params;
      const { category, question, answer, displayOrder, isActive } = req.body;

      const faq = await prisma.faq.findUnique({
        where: { id: parseInt(id) }
      });

      if (!faq) {
        return res.status(404).json({
          success: false,
          message: 'FAQ를 찾을 수 없습니다.'
        });
      }

      const updatedFaq = await prisma.faq.update({
        where: { id: parseInt(id) },
        data: {
          category: category !== undefined ? category : faq.category,
          question: question || faq.question,
          answer: answer || faq.answer,
          displayOrder: displayOrder !== undefined ? parseInt(displayOrder) : faq.displayOrder,
          isActive: isActive !== undefined ? isActive : faq.isActive
        }
      });

      res.json({
        success: true,
        data: updatedFaq,
        message: 'FAQ가 수정되었습니다.'
      });
    } catch (error) {
      console.error('updateFaq error:', error);
      res.status(500).json({
        success: false,
        message: '서버 오류가 발생했습니다.'
      });
    }
  },

  /**
   * FAQ 삭제 (관리자 전용)
   * DELETE /api/v1/admin/faqs/:id
   */
  async deleteFaq(req, res) {
    try {
      const { id } = req.params;

      const faq = await prisma.faq.findUnique({
        where: { id: parseInt(id) }
      });

      if (!faq) {
        return res.status(404).json({
          success: false,
          message: 'FAQ를 찾을 수 없습니다.'
        });
      }

      await prisma.faq.delete({
        where: { id: parseInt(id) }
      });

      res.json({
        success: true,
        message: 'FAQ가 삭제되었습니다.'
      });
    } catch (error) {
      console.error('deleteFaq error:', error);
      res.status(500).json({
        success: false,
        message: '서버 오류가 발생했습니다.'
      });
    }
  },

  /**
   * 관리자용 FAQ 목록 조회
   * GET /api/v1/admin/faqs
   */
  async getAdminFaqs(req, res) {
    try {
      const { page = 1, limit = 20, category, search } = req.query;
      const skip = (parseInt(page) - 1) * parseInt(limit);

      const where = {};

      if (category && category !== '전체') {
        where.category = category;
      }

      if (search) {
        where.OR = [
          { question: { contains: search, mode: 'insensitive' } },
          { answer: { contains: search, mode: 'insensitive' } }
        ];
      }

      const [faqs, total] = await Promise.all([
        prisma.faq.findMany({
          where,
          orderBy: [
            { displayOrder: 'asc' },
            { createdAt: 'desc' }
          ],
          skip,
          take: parseInt(limit)
        }),
        prisma.faq.count({ where })
      ]);

      // 카테고리 목록
      const categories = await prisma.faq.findMany({
        select: { category: true },
        distinct: ['category']
      });

      const categoryList = ['전체', ...categories.map(c => c.category).filter(Boolean)];

      res.json({
        success: true,
        data: faqs,
        categories: categoryList,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          totalPages: Math.ceil(total / parseInt(limit))
        }
      });
    } catch (error) {
      console.error('getAdminFaqs error:', error);
      res.status(500).json({
        success: false,
        message: '서버 오류가 발생했습니다.'
      });
    }
  },

  /**
   * FAQ 순서 일괄 업데이트
   * PUT /api/v1/admin/faqs/reorder
   */
  async reorderFaqs(req, res) {
    try {
      const { orders } = req.body; // [{ id: 1, displayOrder: 0 }, ...]

      if (!orders || !Array.isArray(orders)) {
        return res.status(400).json({
          success: false,
          message: '순서 정보가 필요합니다.'
        });
      }

      await Promise.all(
        orders.map(item =>
          prisma.faq.update({
            where: { id: item.id },
            data: { displayOrder: item.displayOrder }
          })
        )
      );

      res.json({
        success: true,
        message: 'FAQ 순서가 업데이트되었습니다.'
      });
    } catch (error) {
      console.error('reorderFaqs error:', error);
      res.status(500).json({
        success: false,
        message: '서버 오류가 발생했습니다.'
      });
    }
  }
};

module.exports = faqController;
