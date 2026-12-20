const prisma = require('../utils/prisma');

/**
 * 홈페이지 컨트롤러
 * 홈페이지에 필요한 통계 및 데이터 제공
 */
const homeController = {
  /**
   * 홈페이지 통계 데이터
   * GET /api/v1/home/stats
   */
  async getStats(req, res) {
    try {
      // 누적 생기부 분석 수
      const totalRecords = await prisma.studentRecord.count();

      // 총 회원 수
      const totalUsers = await prisma.user.count({
        where: { role: 'student' }
      });

      // 총 강사 수
      const totalInstructors = await prisma.user.count({
        where: { role: 'instructor' }
      });

      // 오늘 날짜
      const today = new Date();
      const formattedDate = today.toLocaleDateString('ko-KR', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit'
      }).replace(/\. /g, '. ');

      res.json({
        success: true,
        data: {
          totalRecords,
          totalUsers,
          totalInstructors,
          date: formattedDate
        }
      });
    } catch (error) {
      console.error('getStats error:', error);
      res.status(500).json({
        success: false,
        message: '서버 오류가 발생했습니다.'
      });
    }
  },

  /**
   * 대학별 컨설팅 현황
   * GET /api/v1/home/university-stats
   */
  async getUniversityStats(req, res) {
    try {
      // 홈페이지에 표시할 대학 코드 목록
      const universitySlugMap = {
        'snu': '서울대학교',
        'hongik': '홍익대학교',
        'kookmin': '국민대학교',
        'korea': '고려대학교',
        'ewha': '이화여자대학교',
        'kyunghee': '경희대학교'
      };

      // 대학 정보 조회 (consultingCount 포함)
      const universities = await prisma.university.findMany({
        where: {
          name: {
            in: Object.values(universitySlugMap)
          },
          isActive: true
        },
        select: {
          id: true,
          code: true,
          name: true,
          consultingCount: true,
          logoUrl: true
        }
      });

      // slug 매핑 추가
      const stats = Object.entries(universitySlugMap).map(([slug, name]) => {
        const uni = universities.find(u => u.name === name);
        return {
          id: uni?.id || null,
          name,
          slug,
          code: uni?.code || slug,
          count: uni?.consultingCount || 0,
          logoUrl: uni?.logoUrl || null
        };
      });

      res.json({
        success: true,
        data: stats
      });
    } catch (error) {
      console.error('getUniversityStats error:', error);
      res.status(500).json({
        success: false,
        message: '서버 오류가 발생했습니다.'
      });
    }
  },

  /**
   * 추천 강사 목록 (메인 페이지 노출 강사)
   * GET /api/v1/home/featured-instructors
   */
  async getFeaturedInstructors(req, res) {
    try {
      const { limit = 8 } = req.query;

      // displayOnMain이 true인 강사만 조회 (mainDisplayOrder 순)
      const instructors = await prisma.instructor.findMany({
        where: {
          displayOnMain: true,
          isVerified: true
        },
        take: parseInt(limit),
        orderBy: {
          mainDisplayOrder: 'asc'
        },
        include: {
          user: {
            select: {
              id: true,
              name: true,
              profileImageUrl: true
            }
          }
        }
      });

      const formattedInstructors = instructors.map((inst) => ({
        id: inst.id,
        userId: inst.user?.id,
        name: inst.displayName || inst.user?.name,
        title: inst.bio?.split('\n')[0] || '', // 첫 줄을 타이틀로 사용
        bio: inst.bio || '',
        careerSummary: inst.careerSummary || '',
        specialties: inst.expertise || [],
        teachingStyles: inst.teachingStyles || [],
        profileImage: inst.user?.profileImageUrl || null,
        studentCount: inst.displayStudentCount || 0
      }));

      res.json({
        success: true,
        data: formattedInstructors
      });
    } catch (error) {
      console.error('getFeaturedInstructors error:', error);
      res.status(500).json({
        success: false,
        message: '서버 오류가 발생했습니다.'
      });
    }
  },

  /**
   * 최신 공지사항
   * GET /api/v1/home/recent-notices
   */
  async getRecentNotices(req, res) {
    try {
      const { limit = 5 } = req.query;

      // 공지사항 게시판 찾기
      const board = await prisma.communityBoard.findUnique({
        where: { slug: 'notice' }
      });

      if (!board) {
        return res.json({
          success: true,
          data: []
        });
      }

      const notices = await prisma.communityPost.findMany({
        where: {
          boardId: board.id,
          isHidden: false
        },
        take: parseInt(limit),
        orderBy: [
          { isPinned: 'desc' },
          { createdAt: 'desc' }
        ],
        select: {
          id: true,
          title: true,
          category: true,
          createdAt: true
        }
      });

      const formattedNotices = notices.map((notice) => ({
        id: notice.id,
        title: notice.title,
        category: notice.category || '공지',
        date: new Date(notice.createdAt).toLocaleDateString('ko-KR', {
          year: 'numeric',
          month: '2-digit',
          day: '2-digit'
        }).replace(/\. /g, '.')
      }));

      res.json({
        success: true,
        data: formattedNotices
      });
    } catch (error) {
      console.error('getRecentNotices error:', error);
      res.status(500).json({
        success: false,
        message: '서버 오류가 발생했습니다.'
      });
    }
  },

  /**
   * 최신 면접 기출
   * GET /api/v1/home/recent-interviews
   */
  async getRecentInterviews(req, res) {
    try {
      const { limit = 3, sort = 'popular' } = req.query;

      // 면접 기출 게시판에서 글 가져오기
      const board = await prisma.communityBoard.findUnique({
        where: { slug: 'past-papers-2' }
      });

      if (!board) {
        return res.json({ success: true, data: [] });
      }

      const boardIds = [board.id];

      const posts = await prisma.communityPost.findMany({
        where: {
          boardId: { in: boardIds },
          isHidden: false
        },
        take: parseInt(limit),
        orderBy: sort === 'popular' ? { likeCount: 'desc' } : { createdAt: 'desc' },
        select: {
          id: true,
          title: true,
          thumbnailUrl: true,
          universityName: true,
          department: true,
          viewCount: true,
          likeCount: true,
          createdAt: true,
          boardId: true
        }
      });

      const formattedPosts = posts.map((post) => ({
        id: post.id,
        title: post.title,
        subtitle: post.universityName ? `${post.universityName} ${post.department || ''}`.trim() : '',
        thumbnail: post.thumbnailUrl,
        viewCount: post.viewCount,
        likeCount: post.likeCount,
        date: new Date(post.createdAt).toLocaleDateString('ko-KR', {
          year: 'numeric',
          month: '2-digit',
          day: '2-digit'
        }).replace(/\. /g, '.')
      }));

      res.json({
        success: true,
        data: formattedPosts
      });
    } catch (error) {
      console.error('getRecentInterviews error:', error);
      res.status(500).json({
        success: false,
        message: '서버 오류가 발생했습니다.'
      });
    }
  },

  /**
   * 최신 실기 기출
   * GET /api/v1/home/recent-practical-exams
   * @query admissionType - 'early' (수시) 또는 'regular' (정시)
   */
  async getRecentPracticalExams(req, res) {
    try {
      const { limit = 3, admissionType, sort = 'popular' } = req.query;

      // past-papers 게시판에서 글 가져오기
      const board = await prisma.communityBoard.findUnique({
        where: { slug: 'past-papers' }
      });

      if (!board) {
        return res.json({ success: true, data: [] });
      }

      const whereClause = {
        boardId: board.id,
        isHidden: false
      };

      // 수시/정시 필터링 (category 필드 사용) - 데이터가 있을 때만
      if (admissionType) {
        // category가 있는 게시글 먼저 확인
        const hasCategory = await prisma.communityPost.count({
          where: { boardId: board.id, category: admissionType, isHidden: false }
        });
        if (hasCategory > 0) {
          whereClause.category = admissionType;
        }
      }

      const posts = await prisma.communityPost.findMany({
        where: whereClause,
        take: parseInt(limit),
        orderBy: sort === 'popular' ? { likeCount: 'desc' } : { createdAt: 'desc' },
        select: {
          id: true,
          title: true,
          thumbnailUrl: true,
          universityName: true,
          department: true,
          category: true,
          viewCount: true,
          likeCount: true,
          createdAt: true
        }
      });

      const formattedPosts = posts.map((post) => ({
        id: post.id,
        title: post.title,
        subtitle: post.universityName ? `${post.universityName} ${post.department || ''}`.trim() : '',
        thumbnail: post.thumbnailUrl,
        admissionType: post.category,
        viewCount: post.viewCount,
        likeCount: post.likeCount,
        date: new Date(post.createdAt).toLocaleDateString('ko-KR', {
          year: 'numeric',
          month: '2-digit',
          day: '2-digit'
        }).replace(/\. /g, '.')
      }));

      res.json({
        success: true,
        data: formattedPosts
      });
    } catch (error) {
      console.error('getRecentPracticalExams error:', error);
      res.status(500).json({
        success: false,
        message: '서버 오류가 발생했습니다.'
      });
    }
  }
};

module.exports = homeController;
