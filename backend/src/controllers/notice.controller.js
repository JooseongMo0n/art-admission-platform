const prisma = require('../utils/prisma');

/**
 * 공지사항 컨트롤러
 * CommunityBoard/CommunityPost를 활용하여 공지사항 관리
 */
const noticeController = {
  /**
   * 공지사항 게시판 ID 가져오기 (없으면 생성)
   */
  async getNoticeBoardId() {
    let board = await prisma.communityBoard.findUnique({
      where: { slug: 'notice' }
    });

    if (!board) {
      board = await prisma.communityBoard.create({
        data: {
          name: '공지사항',
          slug: 'notice',
          description: '공지사항 게시판',
          isActive: true
        }
      });
    }

    return board.id;
  },

  /**
   * 공지사항 목록 조회 (공개)
   * GET /api/v1/notices
   */
  async getNotices(req, res) {
    try {
      const { page = 1, limit = 10, category, sort = 'latest', search, dateFilter } = req.query;
      const skip = (parseInt(page) - 1) * parseInt(limit);

      const boardId = await noticeController.getNoticeBoardId();

      const where = {
        boardId,
        isHidden: false
      };

      // 카테고리 필터 (tags에서 검색)
      if (category && category !== '전체') {
        where.tags = { has: category };
      }

      // 날짜 필터
      if (dateFilter && dateFilter !== 'all') {
        const now = new Date();
        let startDate;

        if (dateFilter === 'today') {
          startDate = new Date(now.getFullYear(), now.getMonth(), now.getDate());
        } else if (dateFilter === '7days') {
          startDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
        } else if (dateFilter === '30days') {
          startDate = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
        }

        if (startDate) {
          where.createdAt = { gte: startDate };
        }
      }

      // 검색 필터
      if (search && search.trim()) {
        where.OR = [
          { title: { contains: search.trim(), mode: 'insensitive' } },
          { content: { contains: search.trim(), mode: 'insensitive' } }
        ];
      }

      // 정렬 설정
      let orderBy = [{ isPinned: 'desc' }];
      switch (sort) {
        case 'popular':
          orderBy.push({ likeCount: 'desc' }, { createdAt: 'desc' });
          break;
        case 'views':
          orderBy.push({ viewCount: 'desc' }, { createdAt: 'desc' });
          break;
        case 'latest':
        default:
          orderBy.push({ createdAt: 'desc' });
          break;
      }

      const [notices, total] = await Promise.all([
        prisma.communityPost.findMany({
          where,
          orderBy,
          skip,
          take: parseInt(limit),
          select: {
            id: true,
            title: true,
            content: true,
            preview: true,
            category: true,
            viewCount: true,
            likeCount: true,
            isPinned: true,
            createdAt: true,
            author: {
              select: {
                id: true,
                name: true,
                nickname: true
              }
            }
          }
        }),
        prisma.communityPost.count({ where })
      ]);

      // 날짜 포맷팅 및 번호 계산
      const formattedNotices = notices.map((notice, index) => ({
        ...notice,
        number: total - skip - index,
        label: notice.isPinned ? '공지' : null,
        date: new Date(notice.createdAt).toLocaleDateString('ko-KR', {
          year: 'numeric',
          month: '2-digit',
          day: '2-digit'
        }).replace(/\. /g, '. '),
        views: notice.viewCount.toLocaleString()
      }));

      res.json({
        success: true,
        data: formattedNotices,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          totalPages: Math.ceil(total / parseInt(limit))
        }
      });
    } catch (error) {
      console.error('getNotices error:', error);
      res.status(500).json({
        success: false,
        message: '서버 오류가 발생했습니다.'
      });
    }
  },

  /**
   * 공지사항 상세 조회
   * GET /api/v1/notices/:id
   */
  async getNotice(req, res) {
    try {
      const { id } = req.params;

      const notice = await prisma.communityPost.findUnique({
        where: { id: parseInt(id) },
        include: {
          author: {
            select: {
              id: true,
              name: true,
              nickname: true
            }
          }
        }
      });

      if (!notice) {
        return res.status(404).json({
          success: false,
          message: '공지사항을 찾을 수 없습니다.'
        });
      }

      // 조회수 증가
      await prisma.communityPost.update({
        where: { id: parseInt(id) },
        data: { viewCount: { increment: 1 } }
      });

      res.json({
        success: true,
        data: notice
      });
    } catch (error) {
      console.error('getNotice error:', error);
      res.status(500).json({
        success: false,
        message: '서버 오류가 발생했습니다.'
      });
    }
  },

  /**
   * 공지사항 작성 (관리자 전용)
   * POST /api/v1/admin/notices
   */
  async createNotice(req, res) {
    try {
      const { title, content, category, isPinned = false } = req.body;
      const authorId = req.user.userId;

      if (!title || !content) {
        return res.status(400).json({
          success: false,
          message: '제목과 내용을 입력해주세요.'
        });
      }

      const boardId = await noticeController.getNoticeBoardId();

      const tags = ['공지사항'];
      if (category) {
        tags.push(category);
      }

      const notice = await prisma.communityPost.create({
        data: {
          boardId,
          authorId,
          title,
          content,
          preview: content.substring(0, 200),
          isPinned,
          tags
        }
      });

      res.status(201).json({
        success: true,
        data: notice,
        message: '공지사항이 등록되었습니다.'
      });
    } catch (error) {
      console.error('createNotice error:', error);
      res.status(500).json({
        success: false,
        message: '서버 오류가 발생했습니다.'
      });
    }
  },

  /**
   * 공지사항 수정 (관리자 전용)
   * PUT /api/v1/admin/notices/:id
   */
  async updateNotice(req, res) {
    try {
      const { id } = req.params;
      const { title, content, category, isPinned } = req.body;

      const notice = await prisma.communityPost.findUnique({
        where: { id: parseInt(id) }
      });

      if (!notice) {
        return res.status(404).json({
          success: false,
          message: '공지사항을 찾을 수 없습니다.'
        });
      }

      const updateData = {
          title: title || notice.title,
          content: content || notice.content,
          preview: content ? content.substring(0, 200) : notice.preview,
          isPinned: isPinned !== undefined ? isPinned : notice.isPinned
        };

      // 카테고리가 변경되면 tags 업데이트
      if (category !== undefined) {
        const tags = ['공지사항'];
        if (category) {
          tags.push(category);
        }
        updateData.tags = tags;
      }

      const updatedNotice = await prisma.communityPost.update({
        where: { id: parseInt(id) },
        data: updateData
      });

      res.json({
        success: true,
        data: updatedNotice,
        message: '공지사항이 수정되었습니다.'
      });
    } catch (error) {
      console.error('updateNotice error:', error);
      res.status(500).json({
        success: false,
        message: '서버 오류가 발생했습니다.'
      });
    }
  },

  /**
   * 공지사항 삭제 (관리자 전용)
   * DELETE /api/v1/admin/notices/:id
   */
  async deleteNotice(req, res) {
    try {
      const { id } = req.params;

      const notice = await prisma.communityPost.findUnique({
        where: { id: parseInt(id) }
      });

      if (!notice) {
        return res.status(404).json({
          success: false,
          message: '공지사항을 찾을 수 없습니다.'
        });
      }

      await prisma.communityPost.delete({
        where: { id: parseInt(id) }
      });

      res.json({
        success: true,
        message: '공지사항이 삭제되었습니다.'
      });
    } catch (error) {
      console.error('deleteNotice error:', error);
      res.status(500).json({
        success: false,
        message: '서버 오류가 발생했습니다.'
      });
    }
  },

  /**
   * 관리자용 공지사항 목록 조회
   * GET /api/v1/admin/notices
   */
  async getAdminNotices(req, res) {
    try {
      const { page = 1, limit = 10, search } = req.query;
      const skip = (parseInt(page) - 1) * parseInt(limit);

      const boardId = await noticeController.getNoticeBoardId();

      const where = { boardId };

      if (search) {
        where.OR = [
          { title: { contains: search, mode: 'insensitive' } },
          { content: { contains: search, mode: 'insensitive' } }
        ];
      }

      const [notices, total] = await Promise.all([
        prisma.communityPost.findMany({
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
        prisma.communityPost.count({ where })
      ]);

      res.json({
        success: true,
        data: notices,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          totalPages: Math.ceil(total / parseInt(limit))
        }
      });
    } catch (error) {
      console.error('getAdminNotices error:', error);
      res.status(500).json({
        success: false,
        message: '서버 오류가 발생했습니다.'
      });
    }
  }
};

module.exports = noticeController;
