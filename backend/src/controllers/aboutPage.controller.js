/**
 * 회사소개 페이지 이미지 컨트롤러
 */

const prisma = require('../utils/prisma');
const { success, error } = require('../utils/response');
const logger = require('../utils/logger');

class AboutPageController {
  /**
   * GET /api/v1/about/images
   * 활성화된 회사소개 이미지 목록 조회 (공개 API)
   */
  async getActiveImages(req, res) {
    try {
      const images = await prisma.aboutPageImage.findMany({
        where: {
          isActive: true
        },
        orderBy: { order: 'asc' },
        select: {
          id: true,
          title: true,
          imageUrl: true,
          order: true
        }
      });

      return success(res, images, '회사소개 이미지 조회 성공');
    } catch (err) {
      logger.error('Get about page images error:', { message: err.message });
      return error(res, '회사소개 이미지 조회 중 오류가 발생했습니다.', 500, 'GET_IMAGES_ERROR');
    }
  }

  /**
   * GET /api/v1/admin/about/images
   * 전체 회사소개 이미지 목록 조회 (관리자용)
   */
  async getAllImages(req, res) {
    try {
      const images = await prisma.aboutPageImage.findMany({
        orderBy: { order: 'asc' }
      });

      return success(res, images, '회사소개 이미지 목록 조회 성공');
    } catch (err) {
      logger.error('Admin get all about images error:', { message: err.message });
      return error(res, '회사소개 이미지 조회 중 오류가 발생했습니다.', 500, 'GET_IMAGES_ERROR');
    }
  }

  /**
   * POST /api/v1/admin/about/images
   * 회사소개 이미지 생성
   */
  async createImage(req, res) {
    try {
      const { title, imageUrl, order, isActive } = req.body;

      if (!imageUrl) {
        return error(res, '이미지 URL은 필수입니다.', 400, 'MISSING_REQUIRED_FIELDS');
      }

      // order가 없으면 마지막 순서로 설정
      let imageOrder = order;
      if (imageOrder === undefined || imageOrder === null) {
        const lastImage = await prisma.aboutPageImage.findFirst({
          orderBy: { order: 'desc' }
        });
        imageOrder = lastImage ? lastImage.order + 1 : 0;
      }

      const image = await prisma.aboutPageImage.create({
        data: {
          title: title || null,
          imageUrl,
          order: imageOrder,
          isActive: isActive !== undefined ? isActive : true
        }
      });

      logger.info(`About page image created: ${image.id}`);

      return success(res, image, '회사소개 이미지가 생성되었습니다.', 201);
    } catch (err) {
      logger.error('Create about image error:', { message: err.message });
      return error(res, '회사소개 이미지 생성 중 오류가 발생했습니다.', 500, 'CREATE_IMAGE_ERROR');
    }
  }

  /**
   * PUT /api/v1/admin/about/images/:id
   * 회사소개 이미지 수정
   */
  async updateImage(req, res) {
    try {
      const { id } = req.params;
      const { title, imageUrl, order, isActive } = req.body;

      const existing = await prisma.aboutPageImage.findUnique({
        where: { id: parseInt(id) }
      });

      if (!existing) {
        return error(res, '이미지를 찾을 수 없습니다.', 404, 'IMAGE_NOT_FOUND');
      }

      const image = await prisma.aboutPageImage.update({
        where: { id: parseInt(id) },
        data: {
          ...(title !== undefined && { title }),
          ...(imageUrl !== undefined && { imageUrl }),
          ...(order !== undefined && { order }),
          ...(isActive !== undefined && { isActive })
        }
      });

      logger.info(`About page image updated: ${id}`);

      return success(res, image, '회사소개 이미지가 수정되었습니다.');
    } catch (err) {
      logger.error('Update about image error:', { message: err.message });
      return error(res, '회사소개 이미지 수정 중 오류가 발생했습니다.', 500, 'UPDATE_IMAGE_ERROR');
    }
  }

  /**
   * DELETE /api/v1/admin/about/images/:id
   * 회사소개 이미지 삭제
   */
  async deleteImage(req, res) {
    try {
      const { id } = req.params;

      const existing = await prisma.aboutPageImage.findUnique({
        where: { id: parseInt(id) }
      });

      if (!existing) {
        return error(res, '이미지를 찾을 수 없습니다.', 404, 'IMAGE_NOT_FOUND');
      }

      await prisma.aboutPageImage.delete({
        where: { id: parseInt(id) }
      });

      logger.info(`About page image deleted: ${id}`);

      return success(res, null, '회사소개 이미지가 삭제되었습니다.');
    } catch (err) {
      logger.error('Delete about image error:', { message: err.message });
      return error(res, '회사소개 이미지 삭제 중 오류가 발생했습니다.', 500, 'DELETE_IMAGE_ERROR');
    }
  }

  /**
   * PUT /api/v1/admin/about/images/reorder
   * 회사소개 이미지 순서 변경
   */
  async reorderImages(req, res) {
    try {
      const { orders } = req.body; // [{ id: 1, order: 0 }, { id: 2, order: 1 }, ...]

      if (!Array.isArray(orders) || orders.length === 0) {
        return error(res, '순서 정보가 필요합니다.', 400, 'MISSING_ORDERS');
      }

      await prisma.$transaction(
        orders.map(item =>
          prisma.aboutPageImage.update({
            where: { id: item.id },
            data: { order: item.order }
          })
        )
      );

      logger.info('About page images reordered');

      return success(res, null, '이미지 순서가 변경되었습니다.');
    } catch (err) {
      logger.error('Reorder about images error:', { message: err.message });
      return error(res, '이미지 순서 변경 중 오류가 발생했습니다.', 500, 'REORDER_IMAGES_ERROR');
    }
  }

  /**
   * PUT /api/v1/admin/about/images/:id/toggle
   * 회사소개 이미지 활성화/비활성화 토글
   */
  async toggleImage(req, res) {
    try {
      const { id } = req.params;

      const existing = await prisma.aboutPageImage.findUnique({
        where: { id: parseInt(id) }
      });

      if (!existing) {
        return error(res, '이미지를 찾을 수 없습니다.', 404, 'IMAGE_NOT_FOUND');
      }

      const image = await prisma.aboutPageImage.update({
        where: { id: parseInt(id) },
        data: { isActive: !existing.isActive }
      });

      logger.info(`About page image toggled: ${id}, isActive: ${image.isActive}`);

      return success(res, image, `이미지가 ${image.isActive ? '활성화' : '비활성화'}되었습니다.`);
    } catch (err) {
      logger.error('Toggle about image error:', { message: err.message });
      return error(res, '이미지 상태 변경 중 오류가 발생했습니다.', 500, 'TOGGLE_IMAGE_ERROR');
    }
  }
}

module.exports = new AboutPageController();
