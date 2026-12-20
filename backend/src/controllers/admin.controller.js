const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { success, error } = require('../utils/response');
const prisma = require('../utils/prisma');

/**
 * 어드민 인증 컨트롤러
 * 관리자는 아이디/비밀번호로 로그인
 */
class AdminController {
  /**
   * POST /api/v1/admin/auth/register
   * 관리자 계정 등록 (최초 등록 또는 슈퍼어드민만 가능)
   */
  async register(req, res) {
    try {
      const { username, password, name } = req.body;

      if (!username || !password || !name) {
        return error(res, '아이디, 비밀번호, 이름을 모두 입력해주세요.', 400);
      }

      // 아이디 중복 확인
      const existingCredential = await prisma.adminCredential.findUnique({
        where: { username }
      });

      if (existingCredential) {
        return error(res, '이미 사용 중인 아이디입니다.', 400);
      }

      // 비밀번호 해시
      const hashedPassword = await bcrypt.hash(password, 12);

      // 관리자 계정 생성
      const admin = await prisma.user.create({
        data: {
          email: `${username}@admin.example.com`,
          name,
          nickname: username,
          role: 'admin',
          adminCredential: {
            create: {
              username,
              passwordHash: hashedPassword
            }
          }
        },
        include: {
          adminCredential: true
        }
      });

      return success(res, {
        id: admin.id,
        username: admin.adminCredential.username,
        name: admin.name,
        role: admin.role
      }, '관리자 계정이 생성되었습니다.');
    } catch (err) {
      console.error('Admin register error:', err);
      return error(res, '서버 오류가 발생했습니다.', 500);
    }
  }

  /**
   * POST /api/v1/admin/auth/login
   * 관리자 로그인 (아이디/비밀번호)
   */
  async login(req, res) {
    try {
      const { username, password } = req.body;

      if (!username || !password) {
        return error(res, '아이디와 비밀번호를 입력해주세요.', 400);
      }

      // 관리자 자격증명 조회
      const credential = await prisma.adminCredential.findUnique({
        where: { username },
        include: {
          user: true
        }
      });

      if (!credential) {
        return error(res, '관리자 계정을 찾을 수 없습니다.', 401);
      }

      if (!credential.user.isActive) {
        return error(res, '비활성화된 계정입니다.', 401);
      }

      if (credential.user.role !== 'admin') {
        return error(res, '관리자 권한이 없습니다.', 401);
      }

      // 비밀번호 검증
      const validPassword = await bcrypt.compare(password, credential.passwordHash);

      if (!validPassword) {
        return error(res, '비밀번호가 일치하지 않습니다.', 401);
      }

      const admin = credential.user;

      // JWT 토큰 생성
      const accessToken = jwt.sign(
        {
          userId: admin.id,
          username: credential.username,
          role: admin.role
        },
        process.env.JWT_SECRET,
        { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
      );

      const refreshToken = jwt.sign(
        { userId: admin.id },
        process.env.JWT_SECRET,
        { expiresIn: '30d' }
      );

      // Refresh Token 쿠키 설정
      res.cookie('adminRefreshToken', refreshToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'strict',
        maxAge: 30 * 24 * 60 * 60 * 1000 // 30일
      });

      return success(res, {
        accessToken,
        user: {
          id: admin.id,
          username: credential.username,
          name: admin.name,
          role: admin.role
        }
      }, '로그인 성공');
    } catch (err) {
      console.error('Admin login error:', err);
      return error(res, '서버 오류가 발생했습니다.', 500);
    }
  }

  /**
   * POST /api/v1/admin/auth/logout
   * 관리자 로그아웃
   */
  async logout(req, res) {
    try {
      res.clearCookie('adminRefreshToken');
      return success(res, null, '로그아웃 성공');
    } catch (err) {
      console.error('Admin logout error:', err);
      return error(res, '서버 오류가 발생했습니다.', 500);
    }
  }

  /**
   * GET /api/v1/admin/auth/me
   * 현재 로그인한 관리자 정보
   */
  async getMe(req, res) {
    try {
      const userId = req.user.userId;

      const admin = await prisma.user.findUnique({
        where: { id: userId },
        select: {
          id: true,
          email: true,
          name: true,
          nickname: true,
          role: true,
          profileImageUrl: true,
          createdAt: true
        }
      });

      if (!admin || admin.role !== 'admin') {
        return error(res, '관리자 권한이 없습니다.', 403);
      }

      return success(res, admin, '관리자 정보 조회 성공');
    } catch (err) {
      console.error('Admin getMe error:', err);
      return error(res, '서버 오류가 발생했습니다.', 500);
    }
  }

  /**
   * GET /api/v1/admin/dashboard
   * 대시보드 통계 데이터
   */
  async getDashboardStats(req, res) {
    try {
      // 총 회원수
      const totalUsers = await prisma.user.count({
        where: { role: { not: 'admin' } }
      });

      // 이번 달 신규 회원수
      const startOfMonth = new Date();
      startOfMonth.setDate(1);
      startOfMonth.setHours(0, 0, 0, 0);

      const newUsersThisMonth = await prisma.user.count({
        where: {
          role: { not: 'admin' },
          createdAt: { gte: startOfMonth }
        }
      });

      // 강사 수
      const totalInstructors = await prisma.instructor.count();

      // 승인 대기 강사
      const pendingInstructors = await prisma.instructor.findMany({
        where: { status: 'pending' },
        orderBy: { createdAt: 'desc' },
        take: 5,
        include: {
          user: { select: { name: true } }
        }
      });

      // 이번 달 매출 (결제 완료된 주문)
      const monthlyRevenue = await prisma.order.aggregate({
        where: {
          status: 'completed',
          createdAt: { gte: startOfMonth }
        },
        _sum: { totalAmount: true }
      });

      // 처리 대기 건수 (환불 대기 + 정산 대기)
      const pendingRefunds = await prisma.refund.count({
        where: { status: 'pending' }
      });

      const pendingSettlements = await prisma.settlement.count({
        where: { status: 'pending' }
      });

      const pendingCount = pendingRefunds + pendingSettlements;

      // 최근 가입 회원
      const recentUsers = await prisma.user.findMany({
        where: { role: { not: 'admin' } },
        orderBy: { createdAt: 'desc' },
        take: 5,
        select: {
          id: true,
          name: true,
          email: true,
          role: true,
          createdAt: true
        }
      });

      // 최근 환불 요청
      const recentRefunds = await prisma.refund.findMany({
        orderBy: { createdAt: 'desc' },
        take: 5,
        include: {
          order: { select: { id: true } },
          user: { select: { name: true } }
        }
      });

      return success(res, {
        stats: {
          totalUsers,
          newUsersThisMonth,
          totalInstructors,
          monthlyRevenue: monthlyRevenue._sum.totalAmount || 0,
          pendingCount
        },
        recentUsers: recentUsers.map(user => ({
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role,
          createdAt: user.createdAt.toISOString().split('T')[0]
        })),
        pendingInstructors: pendingInstructors.map(inst => ({
          id: inst.id,
          name: inst.user?.name || inst.displayName || '이름 없음',
          expertise: inst.expertise || '미입력',
          appliedAt: inst.createdAt.toISOString().split('T')[0]
        })),
        recentRefunds: recentRefunds.map(refund => ({
          id: refund.id,
          orderId: `ORD-${refund.orderId}`,
          userName: refund.user?.name || '알 수 없음',
          amount: refund.amount,
          status: refund.status
        }))
      }, '대시보드 데이터 조회 성공');
    } catch (err) {
      console.error('Dashboard stats error:', err);
      return error(res, '대시보드 데이터 조회 실패', 500);
    }
  }

  /**
   * POST /api/v1/admin/auth/refresh-token
   * 토큰 갱신
   */
  async refreshToken(req, res) {
    try {
      const refreshToken = req.cookies.adminRefreshToken;

      if (!refreshToken) {
        return error(res, 'Refresh token이 필요합니다.', 401);
      }

      const decoded = jwt.verify(refreshToken, process.env.JWT_SECRET);

      const admin = await prisma.user.findFirst({
        where: {
          id: decoded.userId,
          role: 'admin',
          isActive: true
        }
      });

      if (!admin) {
        res.clearCookie('adminRefreshToken');
        return error(res, '관리자 계정을 찾을 수 없습니다.', 401);
      }

      const newAccessToken = jwt.sign(
        {
          userId: admin.id,
          email: admin.email,
          role: admin.role
        },
        process.env.JWT_SECRET,
        { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
      );

      return success(res, { accessToken: newAccessToken }, '토큰 갱신 성공');
    } catch (err) {
      console.error('Admin refresh token error:', err);
      res.clearCookie('adminRefreshToken');
      return error(res, '토큰이 만료되었습니다. 다시 로그인해주세요.', 401);
    }
  }
}

module.exports = new AdminController();
