/**
 * Socket.io 설정
 */
const { Server } = require('socket.io');
const jwt = require('jsonwebtoken');
const chatHandler = require('./handlers/chat.handler');
const logger = require('../utils/logger');

let io = null;

/**
 * Socket.io 초기화
 */
function initSocket(server) {
  // 허용된 origin 목록
  const allowedOrigins = [
    process.env.FRONTEND_URL || 'http://localhost:5173',
    'http://localhost:5173',
    'http://localhost:5174',
    'https://www.example.com',
    'https://www.example.com',
  ];

  // 패턴 매칭
  const allowedOriginPatterns = [
    /^https:\/\/[a-z0-9]+\.art-admission\.pages\.dev$/,
    /^https:\/\/.*\.trycloudflare\.com$/,
  ];

  io = new Server(server, {
    cors: {
      origin: function (origin, callback) {
        if (!origin) return callback(null, true);
        if (allowedOrigins.includes(origin)) return callback(null, true);
        if (allowedOriginPatterns.some(pattern => pattern.test(origin))) return callback(null, true);
        callback(new Error('CORS not allowed'));
      },
      methods: ['GET', 'POST'],
      credentials: true
    },
    pingTimeout: 60000,
    pingInterval: 25000
  });

  // 인증 미들웨어
  io.use(async (socket, next) => {
    try {
      const token = socket.handshake.auth.token || socket.handshake.headers.authorization?.split(' ')[1];

      if (!token) {
        return next(new Error('인증 토큰이 필요합니다.'));
      }

      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      socket.userId = decoded.userId;
      socket.userRole = decoded.role;

      logger.info('Socket authenticated', { userId: decoded.userId });
      next();
    } catch (err) {
      logger.error('Socket auth error:', { message: err.message });
      next(new Error('인증에 실패했습니다.'));
    }
  });

  // 연결 이벤트
  io.on('connection', (socket) => {
    logger.info('Socket connected', { socketId: socket.id, userId: socket.userId });

    // 사용자 전용 룸 조인
    socket.join(`user:${socket.userId}`);

    // 채팅 이벤트 핸들러 등록
    chatHandler.registerHandlers(io, socket);

    // 연결 해제
    socket.on('disconnect', (reason) => {
      logger.info('Socket disconnected', { socketId: socket.id, reason });
    });

    // 에러 처리
    socket.on('error', (err) => {
      logger.error('Socket error:', { socketId: socket.id, error: err.message });
    });
  });

  logger.info('Socket.io initialized');
  return io;
}

/**
 * io 인스턴스 가져오기
 */
function getIO() {
  if (!io) {
    throw new Error('Socket.io not initialized');
  }
  return io;
}

/**
 * 특정 사용자에게 이벤트 전송
 */
function emitToUser(userId, event, data) {
  if (io) {
    io.to(`user:${userId}`).emit(event, data);
  }
}

/**
 * 특정 룸에 이벤트 전송
 */
function emitToRoom(room, event, data) {
  if (io) {
    io.to(room).emit(event, data);
  }
}

module.exports = {
  initSocket,
  getIO,
  emitToUser,
  emitToRoom
};
