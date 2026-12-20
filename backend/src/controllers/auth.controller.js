const authService = require('../services/auth.service');
const { success, error } = require('../utils/response');
const logger = require('../utils/logger');
const prisma = require('../utils/prisma');
const striptags = require('striptags');

class AuthController {
  /**
   * POST /api/v1/auth/sns-login/kakao
   * 카카오 소셜 로그인
   */
  async kakaoLogin(req, res) {
    try {
      const { code } = req.body;

      if (!code) {
        return error(res, '인증 코드가 필요합니다.', 400, 'CODE_REQUIRED');
      }

      const result = await authService.kakaoLogin(code);

      // Refresh Token을 httpOnly 쿠키에 저장
      res.cookie('refreshToken', result.refreshToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: process.env.NODE_ENV === 'production' ? 'strict' : 'lax',
        maxAge: 30 * 24 * 60 * 60 * 1000, // 30일
      });

      return success(res, {
        accessToken: result.accessToken,
        user: result.user,
        isNewUser: result.isNewUser,
      }, '카카오 로그인 성공');
    } catch (err) {
      logger.error('Kakao login controller error:', { message: err.message, code: err.code });
      const statusCode = err.code === 'USER_WITHDRAWN' ? 403 : 500;
      const errorCode = err.code || 'KAKAO_LOGIN_ERROR';
      return error(res, err.message, statusCode, errorCode);
    }
  }

  /**
   * POST /api/v1/auth/sns-login/naver
   * 네이버 소셜 로그인
   */
  async naverLogin(req, res) {
    try {
      const { code, state } = req.body;

      if (!code || !state) {
        return error(res, '인증 코드와 state가 필요합니다.', 400, 'CODE_STATE_REQUIRED');
      }

      const result = await authService.naverLogin(code, state);

      res.cookie('refreshToken', result.refreshToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: process.env.NODE_ENV === 'production' ? 'strict' : 'lax',
        maxAge: 30 * 24 * 60 * 60 * 1000,
      });

      return success(res, {
        accessToken: result.accessToken,
        user: result.user,
        isNewUser: result.isNewUser,
      }, '네이버 로그인 성공');
    } catch (err) {
      logger.error('Naver login controller error:', { message: err.message, code: err.code });
      const statusCode = err.code === 'USER_WITHDRAWN' ? 403 : 500;
      const errorCode = err.code || 'NAVER_LOGIN_ERROR';
      return error(res, err.message, statusCode, errorCode);
    }
  }

  /**
   * POST /api/v1/auth/sns-login/google
   * 구글 소셜 로그인
   */
  async googleLogin(req, res) {
    try {
      const { code } = req.body;

      if (!code) {
        return error(res, '인증 코드가 필요합니다.', 400, 'CODE_REQUIRED');
      }

      const result = await authService.googleLogin(code);

      res.cookie('refreshToken', result.refreshToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: process.env.NODE_ENV === 'production' ? 'strict' : 'lax',
        maxAge: 30 * 24 * 60 * 60 * 1000,
      });

      return success(res, {
        accessToken: result.accessToken,
        user: result.user,
        isNewUser: result.isNewUser,
      }, '구글 로그인 성공');
    } catch (err) {
      logger.error('Google login controller error:', { message: err.message, code: err.code });
      const statusCode = err.code === 'USER_WITHDRAWN' ? 403 : 500;
      const errorCode = err.code || 'GOOGLE_LOGIN_ERROR';
      return error(res, err.message, statusCode, errorCode);
    }
  }

  /**
   * POST /api/v1/auth/refresh-token
   * Access Token 갱신
   */
  async refreshToken(req, res) {
    try {
      const refreshToken = req.cookies.refreshToken;

      if (!refreshToken) {
        return error(res, 'Refresh token이 필요합니다.', 401, 'REFRESH_TOKEN_REQUIRED');
      }

      const result = await authService.refreshAccessToken(refreshToken);

      return success(res, result, '토큰 갱신 성공');
    } catch (err) {
      logger.error('Refresh token controller error:', { message: err.message });

      // 쿠키 삭제 (토큰 무효화)
      res.clearCookie('refreshToken');

      return error(res, err.message, 401, 'REFRESH_TOKEN_ERROR');
    }
  }

  /**
   * POST /api/v1/auth/logout
   * 로그아웃
   */
  async logout(req, res) {
    try {
      res.clearCookie('refreshToken');
      return success(res, null, '로그아웃 성공');
    } catch (err) {
      logger.error('Logout controller error:', { message: err.message });
      return error(res, err.message, 500, 'LOGOUT_ERROR');
    }
  }

  /**
   * GET /api/v1/auth/me
   * 현재 로그인한 사용자 정보 조회
   */
  async getMe(req, res) {
    try {
      const userId = req.user.userId;
      const user = await authService.getMe(userId);

      return success(res, user, '사용자 정보 조회 성공');
    } catch (err) {
      logger.error('Get me controller error:', { message: err.message });
      return error(res, err.message, 500, 'GET_ME_ERROR');
    }
  }

  /**
   * PUT /api/v1/auth/profile
   * 사용자 프로필 업데이트 (회원가입 완료 시)
   */
  async updateProfile(req, res) {
    try {
      const userId = req.user.userId;
      const { role, nickname, name } = req.body;

      if (!role && !nickname && !name) {
        return error(res, '업데이트할 정보가 필요합니다.', 400, 'NO_UPDATE_DATA');
      }

      const user = await authService.updateProfile(userId, { role, nickname, name });

      // 업데이트된 사용자 정보를 반환
      return success(res, { user }, '프로필 업데이트 성공');
    } catch (err) {
      logger.error('Update profile controller error:', { message: err.message });

      if (err.message === '이미 사용 중인 닉네임입니다.') {
        return error(res, err.message, 409, 'NICKNAME_DUPLICATE');
      }
      if (err.message === '유효하지 않은 사용자 유형입니다.') {
        return error(res, err.message, 400, 'INVALID_ROLE');
      }

      return error(res, err.message, 500, 'UPDATE_PROFILE_ERROR');
    }
  }

  /**
   * GET /api/v1/auth/me/posts
   * 내가 쓴 게시글 조회 (board 파라미터로 게시판 지정 가능)
   */
  async getMyPosts(req, res) {
    try {
      const userId = req.user.userId;
      const { page = 1, limit = 10, board: boardSlug = 'free-board' } = req.query;
      const skip = (parseInt(page) - 1) * parseInt(limit);

      // board 찾기
      const board = await prisma.communityBoard.findUnique({
        where: { slug: boardSlug }
      });

      if (!board) {
        return success(res, { posts: [], pagination: { page: 1, limit: 10, total: 0, totalPages: 0 } }, '게시판을 찾을 수 없습니다.');
      }

      const where = {
        authorId: userId,
        boardId: board.id
      };

      const [posts, total] = await Promise.all([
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

      // 사용자가 좋아요한 게시글 목록 조회
      let likedPostIds = [];
      if (posts.length > 0) {
        const postIds = posts.map(p => p.id);
        const userLikes = await prisma.communityPostLike.findMany({
          where: {
            userId: userId,
            postId: { in: postIds }
          },
          select: { postId: true }
        });
        likedPostIds = userLikes.map(like => like.postId);
      }

      const formattedPosts = posts.map(post => ({
        id: post.id,
        title: post.title,
        description: striptags(post.preview || post.content?.substring(0, 100) || ''),
        tags: post.tags || [],
        author: post.author?.nickname || post.author?.name || '익명',
        views: post.viewCount,
        date: new Date(post.createdAt).toLocaleDateString('ko-KR', {
          year: 'numeric',
          month: '2-digit',
          day: '2-digit'
        }).replace(/\. /g, '. '),
        isHot: post.isHot,
        isLiked: likedPostIds.includes(post.id),
        thumbnail: post.thumbnailUrl
      }));

      return success(res, {
        posts: formattedPosts,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          totalPages: Math.ceil(total / parseInt(limit))
        }
      }, '내 게시글 조회 성공');
    } catch (err) {
      logger.error('Get my posts controller error:', { message: err.message });
      return error(res, err.message, 500, 'GET_MY_POSTS_ERROR');
    }
  }

  /**
   * GET /api/v1/auth/me/inquiries
   * 내가 쓴 문의하기 글 조회
   */
  async getMyInquiries(req, res) {
    try {
      const userId = req.user.userId;
      const { page = 1, limit = 10 } = req.query;
      const skip = (parseInt(page) - 1) * parseInt(limit);

      const where = { authorId: userId };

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

      const formattedInquiries = inquiries.map(inquiry => ({
        id: inquiry.id,
        title: inquiry.title,
        category: inquiry.category || '일반',
        author: maskName(inquiry.author?.nickname || inquiry.author?.name || '익명'),
        date: new Date(inquiry.createdAt).toLocaleDateString('ko-KR', {
          year: 'numeric',
          month: '2-digit',
          day: '2-digit'
        }).replace(/\//g, '-'),
        content: inquiry.content,
        answer: inquiry.answer,
        isOpen: false
      }));

      return success(res, {
        posts: formattedInquiries,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          totalPages: Math.ceil(total / parseInt(limit))
        }
      }, '내 문의하기 글 조회 성공');
    } catch (err) {
      logger.error('Get my inquiries controller error:', { message: err.message });
      return error(res, err.message, 500, 'GET_MY_INQUIRIES_ERROR');
    }
  }

  /**
   * GET /api/v1/auth/me/success-stories
   * 내가 쓴 합격후기 글 조회
   */
  async getMySuccessStories(req, res) {
    try {
      const userId = req.user.userId;
      const { page = 1, limit = 10 } = req.query;
      const skip = (parseInt(page) - 1) * parseInt(limit);

      // 합격후기 board 찾기
      const board = await prisma.communityBoard.findUnique({
        where: { slug: 'success-stories' }
      });

      if (!board) {
        return success(res, [], '게시판을 찾을 수 없습니다.');
      }

      const where = {
        authorId: userId,
        boardId: board.id
      };

      const [posts, total] = await Promise.all([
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

      const formattedPosts = posts.map(post => ({
        id: post.id,
        title: post.title,
        description: striptags(post.preview || post.content?.substring(0, 100) || ''),
        tags: post.tags || [],
        author: post.author?.nickname || post.author?.name || '익명',
        views: post.viewCount,
        date: new Date(post.createdAt).toLocaleDateString('ko-KR', {
          year: 'numeric',
          month: '2-digit',
          day: '2-digit'
        }).replace(/\. /g, '. '),
        isHot: post.isHot
      }));

      return success(res, {
        posts: formattedPosts,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          totalPages: Math.ceil(total / parseInt(limit))
        }
      }, '내 합격후기 글 조회 성공');
    } catch (err) {
      logger.error('Get my success stories controller error:', { message: err.message });
      return error(res, err.message, 500, 'GET_MY_SUCCESS_STORIES_ERROR');
    }
  }
}

module.exports = new AuthController();
