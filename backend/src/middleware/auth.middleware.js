const { verifyToken } = require('../utils/jwt');
const { error } = require('../utils/response');
const prisma = require('../utils/prisma');
const logger = require('../utils/logger');

/**
 * JWT 인증 미들웨어
 * Authorization: Bearer <token> 헤더 검증
 */
const authMiddleware = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return error(res, '인증 토큰이 필요합니다.', 401, 'AUTH_TOKEN_REQUIRED');
    }

    const token = authHeader.substring(7);

    // 개발 환경 테스트용 - 나중에 제거할 것
    if (process.env.NODE_ENV === 'development' && token === 'test-token-for-dev') {
      const testUser = await prisma.user.findFirst({
        where: { isActive: true },
        select: { id: true, email: true, nickname: true, name: true, role: true }
      });
      if (testUser) {
        req.user = {
          userId: testUser.id,
          id: testUser.id,
          email: testUser.email,
          nickname: testUser.nickname,
          name: testUser.name,
          role: testUser.role,
        };
        return next();
      }
    }

    const decoded = verifyToken(token);

    // 사용자 조회
    const user = await prisma.user.findUnique({
      where: { id: decoded.userId },
      select: {
        id: true,
        email: true,
        nickname: true,
        name: true,
        role: true,
        isActive: true,
      },
    });

    if (!user) {
      return error(res, '사용자를 찾을 수 없습니다.', 404, 'USER_NOT_FOUND');
    }

    if (!user.isActive) {
      return error(res, '비활성화된 계정입니다.', 403, 'USER_INACTIVE');
    }

    // req.user에 사용자 정보 추가
    req.user = {
      userId: user.id,
      email: user.email,
      nickname: user.nickname,
      name: user.name,
      role: user.role,
    };

    next();
  } catch (err) {
    logger.error('Auth middleware error:', { message: err.message });

    if (err.message.includes('만료') || err.message.includes('유효하지')) {
      return error(res, err.message, 401, 'AUTH_TOKEN_INVALID');
    }

    return error(res, '인증 처리 중 오류가 발생했습니다.', 500, 'AUTH_ERROR');
  }
};

/**
 * 역할 기반 접근 제어 미들웨어
 * @param  {...string} roles - 허용된 역할 목록
 */
const roleMiddleware = (...roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return error(res, '인증이 필요합니다.', 401, 'AUTH_REQUIRED');
    }

    if (!roles.includes(req.user.role)) {
      return error(res, '접근 권한이 없습니다.', 403, 'FORBIDDEN');
    }

    next();
  };
};

/**
 * 관리자 전용 미들웨어
 */
const adminOnly = (req, res, next) => {
  if (!req.user) {
    return error(res, '인증이 필요합니다.', 401, 'AUTH_REQUIRED');
  }

  if (req.user.role !== 'admin') {
    return error(res, '관리자 권한이 필요합니다.', 403, 'ADMIN_REQUIRED');
  }

  next();
};

/**
 * 선택적 인증 미들웨어
 * 토큰이 있으면 사용자 정보를 추가하고, 없어도 다음으로 진행
 */
const optionalAuth = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return next();
    }

    const token = authHeader.substring(7);

    // 개발 환경 테스트용
    if (process.env.NODE_ENV === 'development' && token === 'test-token-for-dev') {
      const testUser = await prisma.user.findFirst({
        where: { isActive: true },
        select: { id: true, email: true, nickname: true, name: true, role: true }
      });
      if (testUser) {
        req.user = {
          userId: testUser.id,
          email: testUser.email,
          nickname: testUser.nickname,
          name: testUser.name,
          role: testUser.role,
        };
      }
      return next();
    }

    const decoded = verifyToken(token);

    const user = await prisma.user.findUnique({
      where: { id: decoded.userId },
      select: {
        id: true,
        email: true,
        nickname: true,
        name: true,
        role: true,
        isActive: true,
      },
    });

    if (user && user.isActive) {
      req.user = {
        userId: user.id,
        email: user.email,
        nickname: user.nickname,
        name: user.name,
        role: user.role,
      };
    }

    next();
  } catch (err) {
    // 토큰 에러가 있어도 그냥 진행
    next();
  }
};

module.exports = {
  authMiddleware,
  roleMiddleware,
  authenticate: authMiddleware,
  optionalAuth,
  adminOnly
};
