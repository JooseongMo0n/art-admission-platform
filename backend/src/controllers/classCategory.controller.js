/**
 * 클래스 카테고리 컨트롤러
 */
const prisma = require('../utils/prisma');

class ClassCategoryController {
  /**
   * GET /api/v1/admin/class-categories
   * 카테고리 목록 조회 (어드민)
   */
  async getCategories(req, res) {
    try {
      const categories = await prisma.classCategory.findMany({
        orderBy: { displayOrder: 'asc' },
        include: {
          _count: {
            select: { classes: true }
          }
        }
      });

      res.json({
        success: true,
        data: {
          categories: categories.map(cat => ({
            ...cat,
            classCount: cat._count.classes
          }))
        }
      });
    } catch (error) {
      console.error('카테고리 목록 조회 실패:', error);
      res.status(500).json({
        success: false,
        message: '카테고리 목록 조회에 실패했습니다.'
      });
    }
  }

  /**
   * GET /api/v1/class-categories
   * 카테고리 목록 조회 (공개 - 활성화된 것만)
   */
  async getPublicCategories(req, res) {
    try {
      const categories = await prisma.classCategory.findMany({
        where: { isActive: true },
        orderBy: { displayOrder: 'asc' },
        select: {
          id: true,
          name: true,
          description: true
        }
      });

      res.json({
        success: true,
        data: { categories }
      });
    } catch (error) {
      console.error('카테고리 목록 조회 실패:', error);
      res.status(500).json({
        success: false,
        message: '카테고리 목록 조회에 실패했습니다.'
      });
    }
  }

  /**
   * POST /api/v1/admin/class-categories
   * 카테고리 생성
   */
  async createCategory(req, res) {
    try {
      const { name, description, displayOrder } = req.body;

      if (!name) {
        return res.status(400).json({
          success: false,
          message: '카테고리명은 필수입니다.'
        });
      }

      // 중복 체크
      const existing = await prisma.classCategory.findUnique({
        where: { name }
      });

      if (existing) {
        return res.status(400).json({
          success: false,
          message: '이미 존재하는 카테고리명입니다.'
        });
      }

      // displayOrder가 없으면 가장 마지막으로
      let order = displayOrder;
      if (order === undefined || order === null) {
        const maxOrder = await prisma.classCategory.aggregate({
          _max: { displayOrder: true }
        });
        order = (maxOrder._max.displayOrder || 0) + 1;
      }

      const category = await prisma.classCategory.create({
        data: {
          name,
          description: description || null,
          displayOrder: order
        }
      });

      res.status(201).json({
        success: true,
        message: '카테고리가 생성되었습니다.',
        data: { category }
      });
    } catch (error) {
      console.error('카테고리 생성 실패:', error);
      res.status(500).json({
        success: false,
        message: '카테고리 생성에 실패했습니다.'
      });
    }
  }

  /**
   * PUT /api/v1/admin/class-categories/:id
   * 카테고리 수정
   */
  async updateCategory(req, res) {
    try {
      const { id } = req.params;
      const { name, description, displayOrder, isActive } = req.body;

      const existing = await prisma.classCategory.findUnique({
        where: { id: parseInt(id) }
      });

      if (!existing) {
        return res.status(404).json({
          success: false,
          message: '카테고리를 찾을 수 없습니다.'
        });
      }

      // 이름 변경 시 중복 체크
      if (name && name !== existing.name) {
        const duplicate = await prisma.classCategory.findUnique({
          where: { name }
        });
        if (duplicate) {
          return res.status(400).json({
            success: false,
            message: '이미 존재하는 카테고리명입니다.'
          });
        }
      }

      const updateData = {};
      if (name !== undefined) updateData.name = name;
      if (description !== undefined) updateData.description = description;
      if (displayOrder !== undefined) updateData.displayOrder = displayOrder;
      if (isActive !== undefined) updateData.isActive = isActive;

      const category = await prisma.classCategory.update({
        where: { id: parseInt(id) },
        data: updateData
      });

      res.json({
        success: true,
        message: '카테고리가 수정되었습니다.',
        data: { category }
      });
    } catch (error) {
      console.error('카테고리 수정 실패:', error);
      res.status(500).json({
        success: false,
        message: '카테고리 수정에 실패했습니다.'
      });
    }
  }

  /**
   * PUT /api/v1/admin/class-categories/reorder
   * 카테고리 순서 변경
   */
  async reorderCategories(req, res) {
    try {
      const { orders } = req.body; // [{ id: 1, displayOrder: 0 }, ...]

      if (!Array.isArray(orders)) {
        return res.status(400).json({
          success: false,
          message: '잘못된 요청 형식입니다.'
        });
      }

      await prisma.$transaction(
        orders.map(({ id, displayOrder }) =>
          prisma.classCategory.update({
            where: { id },
            data: { displayOrder }
          })
        )
      );

      res.json({
        success: true,
        message: '순서가 변경되었습니다.'
      });
    } catch (error) {
      console.error('카테고리 순서 변경 실패:', error);
      res.status(500).json({
        success: false,
        message: '순서 변경에 실패했습니다.'
      });
    }
  }

  /**
   * DELETE /api/v1/admin/class-categories/:id
   * 카테고리 삭제
   */
  async deleteCategory(req, res) {
    try {
      const { id } = req.params;

      const existing = await prisma.classCategory.findUnique({
        where: { id: parseInt(id) },
        include: {
          _count: { select: { classes: true } }
        }
      });

      if (!existing) {
        return res.status(404).json({
          success: false,
          message: '카테고리를 찾을 수 없습니다.'
        });
      }

      if (existing._count.classes > 0) {
        return res.status(400).json({
          success: false,
          message: `이 카테고리를 사용 중인 클래스가 ${existing._count.classes}개 있습니다. 먼저 클래스의 카테고리를 변경해주세요.`
        });
      }

      await prisma.classCategory.delete({
        where: { id: parseInt(id) }
      });

      res.json({
        success: true,
        message: '카테고리가 삭제되었습니다.'
      });
    } catch (error) {
      console.error('카테고리 삭제 실패:', error);
      res.status(500).json({
        success: false,
        message: '카테고리 삭제에 실패했습니다.'
      });
    }
  }
}

module.exports = new ClassCategoryController();
