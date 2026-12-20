/**
 * 성공 응답 헬퍼
 * @param {Object} res - Express response 객체
 * @param {*} data - 응답 데이터
 * @param {string} message - 성공 메시지
 * @param {number} statusCode - HTTP 상태 코드
 */
const success = (res, data, message = '성공', statusCode = 200) => {
  return res.status(statusCode).json({
    success: true,
    data,
    message,
  });
};

/**
 * 에러 응답 헬퍼
 * @param {Object} res - Express response 객체
 * @param {string} message - 에러 메시지
 * @param {number} statusCode - HTTP 상태 코드
 * @param {string} errorCode - 에러 코드
 * @param {*} details - 상세 정보
 */
const error = (res, message, statusCode = 400, errorCode = null, details = null) => {
  return res.status(statusCode).json({
    success: false,
    error: {
      code: errorCode,
      message,
      details,
    },
  });
};

module.exports = { success, error };
