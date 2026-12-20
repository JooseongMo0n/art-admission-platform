const jwt = require('jsonwebtoken');

const JWT_SECRET = process.env.JWT_SECRET;
const ACCESS_EXPIRATION = process.env.JWT_ACCESS_EXPIRATION || '1h';
const REFRESH_EXPIRATION = process.env.JWT_REFRESH_EXPIRATION || '30d';

/**
 * Access Token 생성
 * @param {Object} payload - { userId, role }
 * @returns {string} JWT 토큰
 */
const generateAccessToken = (payload) => {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: ACCESS_EXPIRATION });
};

/**
 * Refresh Token 생성
 * @param {Object} payload - { userId }
 * @returns {string} JWT 토큰
 */
const generateRefreshToken = (payload) => {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: REFRESH_EXPIRATION });
};

/**
 * 토큰 검증
 * @param {string} token - JWT 토큰
 * @returns {Object} 디코딩된 페이로드
 * @throws {Error} 유효하지 않은 토큰
 */
const verifyToken = (token) => {
  try {
    return jwt.verify(token, JWT_SECRET);
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      throw new Error('토큰이 만료되었습니다.');
    }
    throw new Error('유효하지 않은 토큰입니다.');
  }
};

module.exports = {
  generateAccessToken,
  generateRefreshToken,
  verifyToken,
};
