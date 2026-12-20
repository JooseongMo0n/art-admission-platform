/**
 * 광고 배너 컨트롤러
 */

const prisma = require('../utils/prisma');
const { success, error } = require('../utils/response');
const logger = require('../utils/logger');

class AdBannerController {
  /**
   * GET /api/v1/ads/banners
   * 활성화된 광고 배너 목록 조회 (공개 API)
   */
  async getActiveBanners(req, res) {
    try {
      const now = new Date();

      const banners = await prisma.adBanner.findMany({
        where: {
          isActive: true,
          OR: [
            // 시작일/종료일이 없는 경우 (항상 노출)
            { startDate: null, endDate: null },
            // 현재 날짜가 노출 기간 내인 경우
            {
              AND: [
                { OR: [{ startDate: null }, { startDate: { lte: now } }] },
                { OR: [{ endDate: null }, { endDate: { gte: now } }] }
              ]
            }
          ]
        },
        orderBy: { order: 'asc' },
        select: {
          id: true,
          title: true,
          imageUrl: true,
          link: true,
          buttonText: true,
          order: true
        }
      });

      return success(res, banners, '광고 배너 목록 조회 성공');
    } catch (err) {
      logger.error('Get active banners error:', { message: err.message });
      return error(res, '광고 배너 조회 중 오류가 발생했습니다.', 500, 'GET_BANNERS_ERROR');
    }
  }

  /**
   * GET /api/v1/admin/ads/banners
   * 전체 광고 배너 목록 조회 (관리자용)
   */
  async getAllBanners(req, res) {
    try {
      const banners = await prisma.adBanner.findMany({
        orderBy: { order: 'asc' }
      });

      return success(res, banners, '광고 배너 목록 조회 성공');
    } catch (err) {
      logger.error('Admin get all banners error:', { message: err.message });
      return error(res, '광고 배너 조회 중 오류가 발생했습니다.', 500, 'GET_BANNERS_ERROR');
    }
  }

  /**
   * POST /api/v1/admin/ads/banners
   * 광고 배너 생성
   */
  async createBanner(req, res) {
    try {
      const { title, imageUrl, link, buttonText, order, isActive, startDate, endDate } = req.body;

      if (!title || !imageUrl) {
        return error(res, '제목과 이미지 URL은 필수입니다.', 400, 'MISSING_REQUIRED_FIELDS');
      }

      // order가 없으면 마지막 순서로 설정
      let bannerOrder = order;
      if (bannerOrder === undefined || bannerOrder === null) {
        const lastBanner = await prisma.adBanner.findFirst({
          orderBy: { order: 'desc' }
        });
        bannerOrder = lastBanner ? lastBanner.order + 1 : 0;
      }

      const banner = await prisma.adBanner.create({
        data: {
          title,
          imageUrl,
          link: link || null,
          buttonText: buttonText || null,
          order: bannerOrder,
          isActive: isActive !== undefined ? isActive : true,
          startDate: startDate ? new Date(startDate) : null,
          endDate: endDate ? new Date(endDate) : null
        }
      });

      logger.info(`Ad banner created: ${banner.id}`);

      return success(res, banner, '광고 배너가 생성되었습니다.', 201);
    } catch (err) {
      logger.error('Create banner error:', { message: err.message });
      return error(res, '광고 배너 생성 중 오류가 발생했습니다.', 500, 'CREATE_BANNER_ERROR');
    }
  }

  /**
   * PUT /api/v1/admin/ads/banners/:id
   * 광고 배너 수정
   */
  async updateBanner(req, res) {
    try {
      const { id } = req.params;
      const { title, imageUrl, link, buttonText, order, isActive, startDate, endDate } = req.body;

      const existing = await prisma.adBanner.findUnique({
        where: { id: parseInt(id) }
      });

      if (!existing) {
        return error(res, '광고 배너를 찾을 수 없습니다.', 404, 'BANNER_NOT_FOUND');
      }

      const banner = await prisma.adBanner.update({
        where: { id: parseInt(id) },
        data: {
          ...(title !== undefined && { title }),
          ...(imageUrl !== undefined && { imageUrl }),
          ...(link !== undefined && { link }),
          ...(buttonText !== undefined && { buttonText }),
          ...(order !== undefined && { order }),
          ...(isActive !== undefined && { isActive }),
          ...(startDate !== undefined && { startDate: startDate ? new Date(startDate) : null }),
          ...(endDate !== undefined && { endDate: endDate ? new Date(endDate) : null })
        }
      });

      logger.info(`Ad banner updated: ${id}`);

      return success(res, banner, '광고 배너가 수정되었습니다.');
    } catch (err) {
      logger.error('Update banner error:', { message: err.message });
      return error(res, '광고 배너 수정 중 오류가 발생했습니다.', 500, 'UPDATE_BANNER_ERROR');
    }
  }

  /**
   * DELETE /api/v1/admin/ads/banners/:id
   * 광고 배너 삭제
   */
  async deleteBanner(req, res) {
    try {
      const { id } = req.params;

      const existing = await prisma.adBanner.findUnique({
        where: { id: parseInt(id) }
      });

      if (!existing) {
        return error(res, '광고 배너를 찾을 수 없습니다.', 404, 'BANNER_NOT_FOUND');
      }

      await prisma.adBanner.delete({
        where: { id: parseInt(id) }
      });

      logger.info(`Ad banner deleted: ${id}`);

      return success(res, null, '광고 배너가 삭제되었습니다.');
    } catch (err) {
      logger.error('Delete banner error:', { message: err.message });
      return error(res, '광고 배너 삭제 중 오류가 발생했습니다.', 500, 'DELETE_BANNER_ERROR');
    }
  }

  /**
   * PUT /api/v1/admin/ads/banners/reorder
   * 광고 배너 순서 변경
   */
  async reorderBanners(req, res) {
    try {
      const { orders } = req.body; // [{ id: 1, order: 0 }, { id: 2, order: 1 }, ...]

      if (!Array.isArray(orders) || orders.length === 0) {
        return error(res, '순서 정보가 필요합니다.', 400, 'MISSING_ORDERS');
      }

      await prisma.$transaction(
        orders.map(item =>
          prisma.adBanner.update({
            where: { id: item.id },
            data: { order: item.order }
          })
        )
      );

      logger.info('Ad banners reordered');

      return success(res, null, '광고 배너 순서가 변경되었습니다.');
    } catch (err) {
      logger.error('Reorder banners error:', { message: err.message });
      return error(res, '광고 배너 순서 변경 중 오류가 발생했습니다.', 500, 'REORDER_BANNERS_ERROR');
    }
  }

  /**
   * PUT /api/v1/admin/ads/banners/:id/toggle
   * 광고 배너 활성화/비활성화 토글
   */
  async toggleBanner(req, res) {
    try {
      const { id } = req.params;

      const existing = await prisma.adBanner.findUnique({
        where: { id: parseInt(id) }
      });

      if (!existing) {
        return error(res, '광고 배너를 찾을 수 없습니다.', 404, 'BANNER_NOT_FOUND');
      }

      const banner = await prisma.adBanner.update({
        where: { id: parseInt(id) },
        data: { isActive: !existing.isActive }
      });

      logger.info(`Ad banner toggled: ${id}, isActive: ${banner.isActive}`);

      return success(res, banner, `광고 배너가 ${banner.isActive ? '활성화' : '비활성화'}되었습니다.`);
    } catch (err) {
      logger.error('Toggle banner error:', { message: err.message });
      return error(res, '광고 배너 상태 변경 중 오류가 발생했습니다.', 500, 'TOGGLE_BANNER_ERROR');
    }
  }
}

module.exports = new AdBannerController();
