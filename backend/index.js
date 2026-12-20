require('dotenv').config();

const http = require('http');
const app = require('./src/app');
const prisma = require('./src/utils/prisma');
const logger = require('./src/utils/logger');
const { initSocket } = require('./src/socket');
const { startAttendanceScheduler } = require('./src/services/attendance-scheduler.service');

const PORT = process.env.PORT || 3000;

// 서버 인스턴스를 외부에서 접근 가능하도록
let server = null;

/**
 * 서버 시작
 */
async function main() {
  try {
    // Prisma DB 연결 테스트
    await prisma.$connect();
    logger.info('Database connection established successfully.');

    // HTTP 서버 생성
    server = http.createServer(app);

    // Socket.io 초기화
    initSocket(server);
    logger.info('Socket.io initialized.');

    // 자동 출석 스케줄러 시작
    startAttendanceScheduler();

    // 서버 시작
    server.listen(PORT, () => {
      logger.info(`Server is running on port ${PORT}`);
      logger.info(`Environment: ${process.env.NODE_ENV}`);
      logger.info(`Health check: http://localhost:${PORT}/health`);
      logger.info(`API base: http://localhost:${PORT}/api/v1`);
      logger.info('WebSocket: ws://localhost:' + PORT);
      logger.info('');
      logger.info('Available endpoints:');
      logger.info('  POST /api/v1/auth/sns-login/kakao');
      logger.info('  POST /api/v1/auth/sns-login/naver');
      logger.info('  POST /api/v1/auth/sns-login/google');
      logger.info('  POST /api/v1/auth/refresh-token');
      logger.info('  POST /api/v1/auth/logout');
      logger.info('  GET  /api/v1/auth/me (requires Bearer token)');
    });
  } catch (error) {
    logger.error('Unable to start server:', { message: error.message });
    process.exit(1);
  }
}

/**
 * Graceful Shutdown - 서버를 제대로 닫아야 포트가 해제됨
 */
async function gracefulShutdown(signal) {
  logger.info(`${signal} signal received: closing HTTP server`);

  if (server) {
    server.close(async () => {
      logger.info('HTTP server closed');
      await prisma.$disconnect();
      logger.info('Database disconnected');
      process.exit(0);
    });

    // 5초 후 강제 종료 (연결이 끊어지지 않을 경우)
    setTimeout(() => {
      logger.warn('Forcing shutdown after timeout');
      process.exit(1);
    }, 5000);
  } else {
    await prisma.$disconnect();
    process.exit(0);
  }
}

process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
process.on('SIGINT', () => gracefulShutdown('SIGINT'));

// 예기치 않은 에러 처리
process.on('uncaughtException', (error) => {
  logger.error('Uncaught Exception:', { message: error.message, stack: error.stack });
  process.exit(1);
});

process.on('unhandledRejection', (reason, promise) => {
  logger.error('Unhandled Rejection:', { reason });
});

main();
