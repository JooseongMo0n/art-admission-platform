# Node.js 22 LTS (ARM64 지원)
FROM node:22-alpine

# Chromium 및 의존성 설치 (Puppeteer PDF 생성용)
RUN apk add --no-cache \
    chromium \
    nss \
    freetype \
    harfbuzz \
    ca-certificates \
    ttf-freefont \
    font-noto-cjk

# Puppeteer 환경변수 설정
ENV PUPPETEER_SKIP_CHROMIUM_DOWNLOAD=true \
    PUPPETEER_EXECUTABLE_PATH=/usr/bin/chromium-browser

# 작업 디렉토리 설정
WORKDIR /app

# package.json 먼저 복사 (캐싱 활용)
COPY package*.json ./

# 의존성 설치
RUN npm ci --only=production

# Prisma 스키마 복사 및 클라이언트 생성
COPY prisma ./prisma
RUN npx prisma generate

# 소스 코드 복사
COPY . .

# 포트 노출
EXPOSE 3000

# 헬스체크
HEALTHCHECK --interval=30s --timeout=10s --start-period=5s --retries=3 \
  CMD wget --no-verbose --tries=1 --spider http://localhost:3000/health || exit 1

# 시작 스크립트 실행 권한 부여
RUN chmod +x scripts/start.sh

# 애플리케이션 실행 (마이그레이션 + seed + 앱 시작)
CMD ["sh", "scripts/start.sh"]
