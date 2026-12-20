const logger = require('../utils/logger');

/**
 * 404 Not Found 핸들러
 */
const notFoundHandler = (req, res, next) => {
  res.status(404).json({
    success: false,
    error: {
      code: 'NOT_FOUND',
      message: `요청한 리소스를 찾을 수 없습니다: ${req.method} ${req.originalUrl}`,
    },
  });
};

/**
 * 전역 에러 핸들러
 */
const errorHandler = (err, req, res, next) => {
  logger.error('Error:', {
    message: err.message,
    stack: process.env.NODE_ENV === 'development' ? err.stack : undefined,
    url: req.originalUrl,
    method: req.method,
  });

  // Prisma 에러 처리
  if (err.code) {
    // 유니크 제약 조건 위반 (중복 데이터)
    if (err.code === 'P2002') {
      return res.status(409).json({
        success: false,
        error: {
          code: 'DUPLICATE_ERROR',
          message: '이미 존재하는 데이터입니다.',
          details: err.meta?.target,
        },
      });
    }

    // 레코드를 찾을 수 없음
    if (err.code === 'P2025') {
      return res.status(404).json({
        success: false,
        error: {
          code: 'NOT_FOUND',
          message: '해당 데이터를 찾을 수 없습니다.',
        },
      });
    }

    // 외래키 제약 조건 위반
    if (err.code === 'P2003') {
      return res.status(400).json({
        success: false,
        error: {
          code: 'FOREIGN_KEY_ERROR',
          message: '참조하는 데이터가 존재하지 않습니다.',
        },
      });
    }
  }

  // 기본 에러 응답
  const statusCode = err.statusCode || 500;
  res.status(statusCode).json({
    success: false,
    error: {
      code: err.code || 'INTERNAL_SERVER_ERROR',
      message: statusCode === 500 && process.env.NODE_ENV === 'production'
        ? '서버 오류가 발생했습니다.'
        : err.message,
    },
  });
};

module.exports = { notFoundHandler, errorHandler };
