const axios = require('axios');
const prisma = require('../utils/prisma');
const { generateAccessToken, generateRefreshToken, verifyToken } = require('../utils/jwt');
const logger = require('../utils/logger');

class AuthService {
  /**
   * 카카오 로그인
   * @param {string} code - 카카오 인증 코드
   * @returns {Object} { accessToken, refreshToken, user, isNewUser }
   */
  async kakaoLogin(code) {
    try {
      // 1. 카카오 Access Token 획득
      const tokenResponse = await axios.post(
        'https://kauth.kakao.com/oauth/token',
        null,
        {
          params: {
            grant_type: 'authorization_code',
            client_id: process.env.KAKAO_CLIENT_ID,
            client_secret: process.env.KAKAO_CLIENT_SECRET,
            redirect_uri: process.env.KAKAO_REDIRECT_URI,
            code,
          },
          headers: {
            'Content-Type': 'application/x-www-form-urlencoded;charset=utf-8',
          },
        }
      );

      const { access_token, refresh_token } = tokenResponse.data;

      // 2. 카카오 사용자 정보 조회
      const userInfoResponse = await axios.get('https://kapi.kakao.com/v2/user/me', {
        headers: { Authorization: `Bearer ${access_token}` },
      });

      const kakaoUser = userInfoResponse.data;
      const providerId = String(kakaoUser.id);
      const email = kakaoUser.kakao_account?.email;
      const nickname = kakaoUser.properties?.nickname || kakaoUser.kakao_account?.profile?.nickname;
      const profileImage = kakaoUser.properties?.profile_image || kakaoUser.kakao_account?.profile?.profile_image_url;
      // 카카오에서 실명 가져오기 (동의 항목에서 '이름' 활성화 필요)
      const name = kakaoUser.kakao_account?.name || nickname;
      // 전화번호 가져오기 (동의 항목에서 '전화번호' 활성화 필요)
      const phone = kakaoUser.kakao_account?.phone_number?.replace(/[^0-9]/g, '');

      // 3. 사용자 조회 또는 생성
      const result = await this._findOrCreateUser({
        provider: 'kakao',
        providerId,
        email: email || `kakao_${providerId}@oauth.local`,
        nickname,
        name,
        phone,
        profileImageUrl: profileImage,
        accessToken: access_token,
        refreshToken: refresh_token,
      });

      logger.info(`Kakao login success: ${result.user.email}`);
      return result;
    } catch (error) {
      logger.error('Kakao login error:', {
        message: error.message,
        response: error.response?.data,
      });
      throw new Error('카카오 로그인 처리 중 오류가 발생했습니다.');
    }
  }

  /**
   * 네이버 로그인
   * @param {string} code - 네이버 인증 코드
   * @param {string} state - CSRF 방지용 state
   * @returns {Object} { accessToken, refreshToken, user, isNewUser }
   */
  async naverLogin(code, state) {
    try {
      // 1. 네이버 Access Token 획득
      const tokenResponse = await axios.post(
        'https://nid.naver.com/oauth2.0/token',
        null,
        {
          params: {
            grant_type: 'authorization_code',
            client_id: process.env.NAVER_CLIENT_ID,
            client_secret: process.env.NAVER_CLIENT_SECRET,
            redirect_uri: process.env.NAVER_REDIRECT_URI,
            code,
            state,
          },
        }
      );

      const { access_token, refresh_token } = tokenResponse.data;

      // 2. 네이버 사용자 정보 조회
      const userInfoResponse = await axios.get('https://openapi.naver.com/v1/nid/me', {
        headers: { Authorization: `Bearer ${access_token}` },
      });

      const naverUser = userInfoResponse.data.response;
      const providerId = naverUser.id;
      const email = naverUser.email;
      const nickname = naverUser.nickname || naverUser.name;
      const profileImage = naverUser.profile_image;
      const phone = naverUser.mobile?.replace(/-/g, '');

      // 3. 사용자 조회 또는 생성
      const result = await this._findOrCreateUser({
        provider: 'naver',
        providerId,
        email: email || `naver_${providerId}@oauth.local`,
        nickname,
        name: naverUser.name,
        phone,
        profileImageUrl: profileImage,
        accessToken: access_token,
        refreshToken: refresh_token,
      });

      logger.info(`Naver login success: ${result.user.email}`);
      return result;
    } catch (error) {
      logger.error('Naver login error:', {
        message: error.message,
        response: error.response?.data,
      });
      throw new Error('네이버 로그인 처리 중 오류가 발생했습니다.');
    }
  }

  /**
   * 구글 로그인
   * @param {string} code - 구글 인증 코드
   * @returns {Object} { accessToken, refreshToken, user, isNewUser }
   */
  async googleLogin(code) {
    try {
      // 1. 구글 Access Token 획득
      const tokenResponse = await axios.post('https://oauth2.googleapis.com/token', {
        code,
        client_id: process.env.GOOGLE_CLIENT_ID,
        client_secret: process.env.GOOGLE_CLIENT_SECRET,
        redirect_uri: process.env.GOOGLE_REDIRECT_URI,
        grant_type: 'authorization_code',
      });

      const { access_token, refresh_token } = tokenResponse.data;

      // 2. 구글 사용자 정보 조회
      const userInfoResponse = await axios.get(
        'https://www.googleapis.com/oauth2/v2/userinfo',
        {
          headers: { Authorization: `Bearer ${access_token}` },
        }
      );

      const googleUser = userInfoResponse.data;
      const providerId = googleUser.id;
      const email = googleUser.email;
      const nickname = googleUser.name;
      const profileImage = googleUser.picture;

      // 3. 사용자 조회 또는 생성
      const result = await this._findOrCreateUser({
        provider: 'google',
        providerId,
        email: email || `google_${providerId}@oauth.local`,
        nickname,
        name: googleUser.name,
        profileImageUrl: profileImage,
        accessToken: access_token,
        refreshToken: refresh_token,
      });

      logger.info(`Google login success: ${result.user.email}`);
      return result;
    } catch (error) {
      logger.error('Google login error:', {
        message: error.message,
        response: error.response?.data,
      });
      throw new Error('구글 로그인 처리 중 오류가 발생했습니다.');
    }
  }

  /**
   * 사용자 조회 또는 생성 (공통 로직)
   * @private
   */
  async _findOrCreateUser(data) {
    const {
      provider,
      providerId,
      email,
      nickname,
      name,
      phone,
      profileImageUrl,
      accessToken,
      refreshToken,
    } = data;

    let isNewUser = false;

    // 기존 SNS 로그인 정보 조회
    let snsLogin = await prisma.snsLogin.findUnique({
      where: {
        provider_providerId: {
          provider,
          providerId,
        },
      },
      include: { user: true },
    });

    let user;

    if (snsLogin) {
      // 기존 사용자
      user = snsLogin.user;

      // 비활성화된(탈퇴한) 계정인 경우 - 재가입 처리
      if (!user.isActive) {
        // 기존 학생 데이터 삭제 (Cascade로 성적, 활동, AI리포트 등 모두 삭제됨)
        await prisma.student.deleteMany({
          where: { userId: user.id },
        });

        // 기존 강사 데이터 삭제
        await prisma.instructor.deleteMany({
          where: { userId: user.id },
        });

        // 기존 학원 데이터 삭제
        await prisma.academy.deleteMany({
          where: { userId: user.id },
        });

        // 계정 재활성화 및 프로필 초기화
        user = await prisma.user.update({
          where: { id: user.id },
          data: {
            isActive: true,
            deletedAt: null,
            name: name || nickname || null,
            nickname: null, // 닉네임은 다시 설정하도록
            profileImageUrl: profileImageUrl || null,
            role: 'student', // 역할 초기화
          },
        });

        // 새 학생 프로필 생성 (기본 고교유형: 일반고, 입학연도: 현재연도)
        await prisma.student.create({
          data: { userId: user.id, schoolType: '일반고', admissionYear: new Date().getFullYear() },
        });

        isNewUser = true; // 회원가입 플로우로 이동
        logger.info(`User reactivated with data reset: ${user.email}`);
      }

      await prisma.snsLogin.update({
        where: { id: snsLogin.id },
        data: {
          accessToken,
          refreshToken,
        },
      });

      // 프로필이 불완전하면 (name도 없고 nickname도 없으면) 신규 사용자로 처리
      // temp 이메일은 상관없이 이름이나 닉네임이 있으면 기존 사용자
      if (!user.name && !user.nickname) {
        isNewUser = true;
      }
    } else {
      // 신규 사용자 생성
      isNewUser = true;
      user = await prisma.user.create({
        data: {
          email,
          nickname: null, // 회원가입 완료 시 사용자가 직접 설정
          name: name || nickname || null,
          phone: phone || null,
          profileImageUrl: profileImageUrl || null,
          role: 'student', // 기본 역할은 학생
          snsLogins: {
            create: {
              provider,
              providerId,
              accessToken,
              refreshToken,
            },
          },
          // 학생 프로필도 함께 생성 (기본 고교유형: 일반고, 입학연도: 현재연도)
          student: {
            create: { schoolType: '일반고', admissionYear: new Date().getFullYear() },
          },
        },
      });
    }

    // JWT 토큰 생성
    const jwtAccessToken = generateAccessToken({
      userId: user.id,
      role: user.role,
    });

    const jwtRefreshToken = generateRefreshToken({
      userId: user.id,
    });

    return {
      accessToken: jwtAccessToken,
      refreshToken: jwtRefreshToken,
      user: {
        id: user.id,
        email: user.email,
        nickname: user.nickname,
        name: user.name,
        role: user.role,
        profileImageUrl: user.profileImageUrl,
        provider: provider,
      },
      isNewUser,
    };
  }

  /**
   * Access Token 갱신
   * @param {string} refreshToken - Refresh Token
   * @returns {Object} { accessToken }
   */
  async refreshAccessToken(refreshToken) {
    try {
      const decoded = verifyToken(refreshToken);

      const user = await prisma.user.findUnique({
        where: { id: decoded.userId },
        select: { id: true, role: true, isActive: true },
      });

      if (!user) {
        throw new Error('사용자를 찾을 수 없습니다.');
      }

      if (!user.isActive) {
        throw new Error('비활성화된 계정입니다.');
      }

      const newAccessToken = generateAccessToken({
        userId: user.id,
        role: user.role,
      });

      return { accessToken: newAccessToken };
    } catch (error) {
      logger.error('Refresh token error:', { message: error.message });
      throw error;
    }
  }

  /**
   * 사용자 프로필 업데이트 (회원가입 완료 시)
   * @param {string} userId - 사용자 ID (UUID)
   * @param {Object} data - 업데이트할 데이터 { role, nickname }
   * @returns {Object} 업데이트된 사용자 정보
   */
  async updateProfile(userId, data) {
    const { role, nickname, name } = data;

    // 유효한 역할인지 확인
    const validRoles = ['student', 'teacher', 'academy'];
    if (role && !validRoles.includes(role)) {
      throw new Error('유효하지 않은 사용자 유형입니다.');
    }

    // 닉네임 중복 체크 (본인 제외)
    if (nickname) {
      const existingUser = await prisma.user.findFirst({
        where: {
          nickname,
          NOT: { id: userId },
        },
      });

      if (existingUser) {
        throw new Error('이미 사용 중인 닉네임입니다.');
      }
    }

    // 사용자 업데이트
    const updatedUser = await prisma.user.update({
      where: { id: userId },
      data: {
        ...(role && { role }),
        ...(nickname && { nickname }),
        ...(name && { name }),
      },
    });

    // 역할에 따른 프로필 생성 (기존에 없는 경우)
    if (role === 'teacher') {
      const existingTeacher = await prisma.teacher.findUnique({
        where: { userId },
      });
      if (!existingTeacher) {
        await prisma.teacher.create({
          data: { userId },
        });
      }
    } else if (role === 'academy') {
      const existingAcademy = await prisma.academy.findUnique({
        where: { userId },
      });
      if (!existingAcademy) {
        await prisma.academy.create({
          data: {
            userId,
            name: nickname || '학원명 미입력',
          },
        });
      }
    }
    // student는 이미 SNS 로그인 시 생성됨

    logger.info(`Profile updated for user: ${userId}`);

    return {
      id: updatedUser.id,
      email: updatedUser.email,
      nickname: updatedUser.nickname,
      name: updatedUser.name,
      role: updatedUser.role,
      profileImageUrl: updatedUser.profileImageUrl,
    };
  }

  /**
   * 현재 사용자 정보 조회
   * @param {string} userId - 사용자 ID (UUID)
   * @returns {Object} 사용자 정보
   */
  async getMe(userId) {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        email: true,
        nickname: true,
        name: true,
        phone: true,
        role: true,
        profileImageUrl: true,
        createdAt: true,
        student: {
          select: {
            id: true,
            schoolName: true,
            grade: true,
            targetYear: true,
          },
        },
        instructor: {
          select: {
            id: true,
            displayName: true,
            isMatchable: true,
            isVerified: true,
            expertise: true,
            bio: true,
          },
        },
        academy: {
          select: {
            id: true,
            name: true,
            businessNumber: true,
            address: true,
          },
        },
        teacher: {
          select: {
            id: true,
            displayName: true,
            bio: true,
            educationBackground: true,
            careerSummary: true,
            teachingStyles: true,
            youtubeUrl: true,
            instagramUrl: true,
          },
        },
      },
    });

    if (!user) {
      throw new Error('사용자를 찾을 수 없습니다.');
    }

    // 학생인 경우 이용 가능 상태 체크
    if (user.student) {
      const studentId = user.student.id;

      // 현재 수강 중인 강의 확인 (matched, in_progress만)
      const hasActiveClass = await prisma.classBooking.findFirst({
        where: {
          studentId,
          status: {
            in: ['matched', 'in_progress']
          }
        }
      });

      // 현재 이용 가능한 리포트권 확인
      const now = new Date();
      const hasAvailableTicket = await prisma.usageCredit.findFirst({
        where: {
          userId: user.id,
          isActive: true,
          remainingCount: { gt: 0 },
          OR: [
            { expiresAt: null },
            { expiresAt: { gt: now } }
          ]
        }
      });

      user.hasActiveClass = !!hasActiveClass;
      user.hasAvailableTicket = !!hasAvailableTicket;
    }

    return user;
  }
}

module.exports = new AuthService();
