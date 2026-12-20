/**
 * 개발용 인증 컨트롤러
 * NODE_ENV=development 환경에서만 작동
 */
const prisma = require('../utils/prisma');
const { generateAccessToken, generateRefreshToken } = require('../utils/jwt');
const { success, error } = require('../utils/response');

class DevAuthController {
  /**
   * GET /api/v1/auth/dev-login
   * 개발용 빠른 로그인 (개발 환경에서만 작동)
   */
  async devLogin(req, res) {
    // Toss PG 테스트를 위해 프로덕션에서도 허용 (임시)
    // if (process.env.NODE_ENV === 'production') {
    //   return error(res, '프로덕션 환경에서는 사용할 수 없습니다.', 403, 'NOT_ALLOWED_IN_PRODUCTION');
    // }

    const { email } = req.query;

    if (!email) {
      return error(res, '이메일이 필요합니다.', 400, 'EMAIL_REQUIRED');
    }

    try {
      // 사용자 조회
      const user = await prisma.user.findUnique({
        where: { email },
        include: {
          student: true,
          instructor: true,
          academy: true
        }
      });

      if (!user) {
        return error(res, '해당 이메일의 사용자가 없습니다.', 404, 'USER_NOT_FOUND');
      }

      // JWT 토큰 생성
      const accessToken = generateAccessToken({
        userId: user.id,
        role: user.role
      });

      const refreshToken = generateRefreshToken({
        userId: user.id
      });

      // 사용자 정보 구성
      const userData = {
        id: user.id,
        email: user.email,
        name: user.name,
        nickname: user.nickname,
        role: user.role,
        profileImageUrl: user.profileImageUrl
      };

      return success(res, {
        accessToken,
        refreshToken,
        user: userData,
        isNewUser: false
      }, '개발용 로그인 성공');
    } catch (err) {
      console.error('Dev login error:', err);
      return error(res, '로그인 처리 중 오류가 발생했습니다.', 500, 'DEV_LOGIN_ERROR');
    }
  }

  /**
   * GET /api/v1/auth/dev-accounts
   * 테스트 계정 목록 조회 (개발 환경에서만 작동)
   */
  async getDevAccounts(req, res) {
    // Toss PG 테스트를 위해 프로덕션에서도 허용 (임시)
    // if (process.env.NODE_ENV === 'production') {
    //   return error(res, '프로덕션 환경에서는 사용할 수 없습니다.', 403, 'NOT_ALLOWED_IN_PRODUCTION');
    // }

    try {
      // 테스트 계정들 조회
      const testAccounts = await prisma.user.findMany({
        where: {
          email: {
            in: [
              'student@test.com',
              'instructor@test.com',
              'instructor2@test.com',
              'academy@test.com'
            ]
          }
        },
        select: {
          id: true,
          email: true,
          name: true,
          nickname: true,
          role: true,
          profileImageUrl: true,
          instructor: {
            select: {
              isMatchable: true
            }
          }
        }
      });

      // 역할별로 정렬
      const sortedAccounts = testAccounts.sort((a, b) => {
        const order = { student: 1, instructor: 2, academy: 3 };
        return (order[a.role] || 99) - (order[b.role] || 99);
      });

      return success(res, {
        accounts: sortedAccounts,
        isDevelopment: process.env.NODE_ENV !== 'production'
      }, '테스트 계정 목록 조회 성공');
    } catch (err) {
      console.error('Get dev accounts error:', err);
      return error(res, '계정 목록 조회 중 오류가 발생했습니다.', 500, 'GET_DEV_ACCOUNTS_ERROR');
    }
  }
}

module.exports = new DevAuthController();
