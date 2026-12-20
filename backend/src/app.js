const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const cookieParser = require('cookie-parser');
const path = require('path');
const { notFoundHandler, errorHandler } = require('./middleware/error.middleware');
const routes = require('./routes');
const logger = require('./utils/logger');

const app = express();

// ===========================================
// Security Middleware
// ===========================================

// Helmet - 보안 관련 HTTP 헤더 설정
app.use(helmet());

// CORS 설정
const allowedOrigins = [
  process.env.FRONTEND_URL || 'http://localhost:5173',
  'http://localhost:5173',
  'http://localhost:5174',
  'https://www.example.com',
  'https://www.example.com',
];

// Cloudflare Pages 도메인 패턴
const allowedOriginPatterns = [
  /^https:\/\/[a-z0-9]+\.art-admission\.pages\.dev$/,
  /^https:\/\/.*\.trycloudflare\.com$/,
];

app.use(cors({
  origin: function (origin, callback) {
    // 서버 간 요청 (origin이 없는 경우) 허용
    if (!origin) return callback(null, true);

    // 정확한 매칭
    if (allowedOrigins.includes(origin)) {
      return callback(null, true);
    }

    // 패턴 매칭 (Cloudflare Pages, Tunnel 등)
    if (allowedOriginPatterns.some(pattern => pattern.test(origin))) {
      return callback(null, true);
    }

    logger.warn(`CORS blocked: ${origin}`);
    callback(null, false);
  },
  credentials: true, // 쿠키 전송 허용
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
}));

// ===========================================
// Rate Limiting
// ===========================================

// API 요청 제한 (1분에 100회)
const apiLimiter = rateLimit({
  windowMs: 60 * 1000, // 1분
  max: 100,
  message: {
    success: false,
    error: {
      code: 'TOO_MANY_REQUESTS',
      message: '요청이 너무 많습니다. 잠시 후 다시 시도해주세요.',
    },
  },
  standardHeaders: true,
  legacyHeaders: false,
});

// 인증 관련 API는 더 엄격하게 제한 (1분에 10회)
const authLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 10,
  message: {
    success: false,
    error: {
      code: 'TOO_MANY_AUTH_REQUESTS',
      message: '인증 요청이 너무 많습니다. 잠시 후 다시 시도해주세요.',
    },
  },
});

// 개발 환경에서는 rate limiting 비활성화
if (process.env.NODE_ENV !== 'development') {
  app.use('/api/', apiLimiter);
  app.use('/api/v1/auth/', authLimiter);
}

// ===========================================
// Body Parser & Cookie Parser
// ===========================================

app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));
app.use(cookieParser());

// ===========================================
// Static Files (이미지 등)
// ===========================================

app.use('/images', express.static(path.join(__dirname, '../public/images')));
app.use('/uploads', express.static(path.join(__dirname, '../uploads')));

// ===========================================
// Request Logging (Development)
// ===========================================

if (process.env.NODE_ENV === 'development') {
  app.use((req, res, next) => {
    logger.debug(`${req.method} ${req.originalUrl}`);
    next();
  });
}

// ===========================================
// Health Check
// ===========================================

app.get('/health', (req, res) => {
  res.json({
    success: true,
    data: {
      status: 'OK',
      timestamp: new Date().toISOString(),
      uptime: process.uptime(),
      environment: process.env.NODE_ENV,
    },
    message: '서버가 정상 작동 중입니다.',
  });
});

// ===========================================
// API Routes
// ===========================================

app.use('/api/v1', routes);

// ===========================================
// Error Handling
// ===========================================

// 404 Not Found Handler
app.use(notFoundHandler);

// Global Error Handler
app.use(errorHandler);

module.exports = app;
