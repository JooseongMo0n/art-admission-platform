/**
 * PDF 생성 서비스
 * Puppeteer를 사용하여 AI 리포트 페이지를 PDF로 변환
 */
const puppeteer = require('puppeteer');
const { PDFDocument } = require('pdf-lib');
const fs = require('fs');
const path = require('path');
const logger = require('../utils/logger');
const prisma = require('../utils/prisma');
const notificationService = require('./notification.service');

class PdfService {
  constructor() {
    // PDF 전용 단일 페이지 경로 (모든 Part 포함)
    this.reportPages = [
      '/analysis-report-pdf'
    ];
  }

  /**
   * Chrome/Chromium 실행 경로 찾기
   */
  getExecutablePath() {
    // 환경변수 우선
    if (process.env.PUPPETEER_EXECUTABLE_PATH) {
      return process.env.PUPPETEER_EXECUTABLE_PATH;
    }

    // macOS Chrome 경로
    const fs = require('fs');
    const macOSChrome = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
    if (fs.existsSync(macOSChrome)) {
      return macOSChrome;
    }

    // Linux Chromium 경로 (Docker Alpine)
    const linuxChromium = '/usr/bin/chromium-browser';
    if (fs.existsSync(linuxChromium)) {
      return linuxChromium;
    }

    // Puppeteer 기본 다운로드 Chrome 사용
    return undefined;
  }

  /**
   * Puppeteer 브라우저 인스턴스 생성
   */
  async createBrowser() {
    const executablePath = this.getExecutablePath();
    logger.info('Puppeteer browser path:', { executablePath });

    return await puppeteer.launch({
      headless: true,
      executablePath,
      args: [
        '--no-sandbox',
        '--disable-setuid-sandbox',
        '--disable-dev-shm-usage',
        '--disable-gpu',
        '--disable-web-security',
        '--disable-features=IsolateOrigins,site-per-process'
      ]
    });
  }

  /**
   * 단일 페이지를 PDF로 변환
   * @param {string} url - 페이지 URL
   * @param {string} authToken - 인증 토큰
   * @param {object} userData - 사용자 정보 (role, nickname 등)
   * @returns {Promise<Buffer>} PDF 버퍼
   */
  async generatePagePdf(url, authToken, userData = null) {
    const browser = await this.createBrowser();

    try {
      const page = await browser.newPage();

      // 뷰포트 설정 (프론트엔드 레이아웃과 일치: 1920px)
      await page.setViewport({
        width: 1920,
        height: 2714,
        deviceScaleFactor: 2 // 고해상도 (PDF 품질 향상)
      });

      // 인증 토큰과 사용자 정보를 localStorage에 설정
      await page.evaluateOnNewDocument((token, user) => {
        localStorage.setItem('accessToken', token);
        if (user) {
          localStorage.setItem('user', JSON.stringify(user));
        }
      }, authToken, userData);

      // 페이지 로드 (네트워크 요청이 완료될 때까지 대기)
      await page.goto(url, {
        waitUntil: ['load', 'networkidle0'],
        timeout: 90000
      });

      // 폰트 및 이미지 로딩 대기
      await page.evaluate(() => {
        return Promise.all([
          // 폰트 로딩 대기
          document.fonts.ready,
          // 모든 이미지 로딩 대기
          ...Array.from(document.images).map(img => {
            if (img.complete) return Promise.resolve();
            return new Promise(resolve => {
              img.addEventListener('load', resolve);
              img.addEventListener('error', resolve);
              setTimeout(resolve, 3000); // 타임아웃
            });
          })
        ]);
      });

      // 차트 및 동적 콘텐츠 렌더링 대기
      await page.evaluate(() => {
        return new Promise(resolve => {
          // Vue/React의 렌더링 완료 감지
          let checkCount = 0;
          const checkInterval = setInterval(() => {
            checkCount++;
            // 로딩 인디케이터가 없고, 차트/이미지가 모두 로드되었는지 확인
            const hasLoading = document.querySelector('.loading, .spinner, [class*="loading"]');
            const charts = document.querySelectorAll('canvas');
            const allChartsRendered = Array.from(charts).every(canvas => {
              const ctx = canvas.getContext('2d');
              return ctx && canvas.width > 0 && canvas.height > 0;
            });

            if (!hasLoading && (charts.length === 0 || allChartsRendered) || checkCount > 20) {
              clearInterval(checkInterval);
              resolve();
            }
          }, 500); // 0.5초마다 체크
        });
      });

      // 최종 렌더링 대기
      await new Promise(resolve => setTimeout(resolve, 2000));

      // PDF에서 제외할 요소 숨기기 및 스타일 개선
      await page.addStyleTag({
        content: `
          /* 헤더, 네비게이션, 푸터 숨기기 */
          header,
          nav,
          .page-title,
          .profile-section,
          .profile-section-wrapper,
          .tab-section,
          .navigation-buttons,
          .btn-back,
          .sticky-header,
          [class*="header"],
          [class*="navigation"],
          [class*="footer"] {
            display: none !important;
          }

          /* 페이지 여백 조정 */
          body {
            margin: 0 !important;
            padding: 0 !important;
            background: white !important;
          }

          /* 배경색 및 색상 유지 */
          * {
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
            color-adjust: exact !important;
          }

          /* 페이지 브레이크 제어 */
          .section,
          .card,
          .chart-container {
            page-break-inside: avoid !important;
            break-inside: avoid !important;
          }

          /* 폰트 렌더링 개선 */
          * {
            -webkit-font-smoothing: antialiased !important;
            -moz-osx-font-smoothing: grayscale !important;
            text-rendering: optimizeLegibility !important;
          }

          /* 이미지 렌더링 개선 */
          img, svg {
            max-width: 100% !important;
            height: auto !important;
            image-rendering: -webkit-optimize-contrast !important;
          }

          /* 테이블 깨짐 방지 */
          table {
            page-break-inside: avoid !important;
            break-inside: avoid !important;
          }

          /* 차트/캔버스 요소 */
          canvas {
            max-width: 100% !important;
          }
        `
      });

      // PDF 생성
      const pdfBuffer = await page.pdf({
        format: 'A4',
        printBackground: true,
        margin: {
          top: '0mm',
          bottom: '0mm',
          left: '0mm',
          right: '0mm'
        },
        preferCSSPageSize: false,
        scale: 0.41, // 1920px를 A4(210mm)에 맞춤
        displayHeaderFooter: false,
        timeout: 120000 // PDF 생성 타임아웃 2분
      });

      return pdfBuffer;
    } catch (err) {
      logger.error('Page PDF generation error:', { url, message: err.message });
      throw err;
    } finally {
      await browser.close();
    }
  }

  /**
   * 전체 리포트 PDF 생성 (모든 Part 병합)
   * @param {string} reportId - 리포트 ID
   * @param {string} authToken - 인증 토큰
   * @param {string} baseUrl - 프론트엔드 기본 URL
   * @param {object} userData - 사용자 정보 (role, nickname 등)
   * @returns {Promise<Uint8Array>} 병합된 PDF
   */
  async generateReportPdf(reportId, authToken, baseUrl, userData = null) {
    logger.info('Starting PDF generation:', { reportId });

    // PDF 전용 단일 페이지 URL 생성
    const url = `${baseUrl}/analysis-report-pdf/${reportId}`;
    logger.info('Generating PDF from URL:', { url });

    try {
      const pdfBuffer = await this.generatePagePdf(url, authToken, userData);
      logger.info('PDF generation completed:', { reportId });
      return pdfBuffer;
    } catch (err) {
      logger.error('PDF generation failed:', { reportId, message: err.message });
      throw err;
    }
  }

  /**
   * PDF를 파일로 저장
   * @param {string} reportId - 리포트 ID
   * @param {Uint8Array} pdfBuffer - PDF 데이터
   * @returns {string} 저장된 파일 경로
   */
  async savePdfToFile(reportId, pdfBuffer) {
    const uploadDir = path.join(__dirname, '../../uploads/pdfs');

    // 디렉토리가 없으면 생성
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }

    const fileName = `report_${reportId}_${Date.now()}.pdf`;
    const filePath = path.join(uploadDir, fileName);

    fs.writeFileSync(filePath, Buffer.from(pdfBuffer));
    logger.info('PDF saved to file:', { reportId, filePath });

    return `/uploads/pdfs/${fileName}`;
  }

  /**
   * 백그라운드에서 PDF 생성 (비동기)
   * @param {string} reportId - 리포트 ID
   * @param {string} authToken - 인증 토큰
   * @param {string} baseUrl - 프론트엔드 기본 URL
   * @param {object} userData - 사용자 정보
   * @param {number} userId - 알림 받을 사용자 ID
   */
  async generatePdfInBackground(reportId, authToken, baseUrl, userData, userId) {
    // 상태를 'generating'으로 업데이트
    await prisma.aiReport.update({
      where: { id: reportId },
      data: { pdfStatus: 'generating' }
    });

    // 비동기로 PDF 생성 시작 (await 하지 않음, 에러는 _processBackgroundPdf 내부에서 처리)
    this._processBackgroundPdf(reportId, authToken, baseUrl, userData, userId).catch(err => {
      logger.error('Unhandled error in background PDF generation:', { reportId, message: err.message, stack: err.stack });
    });
  }

  /**
   * 백그라운드 PDF 생성 처리 (내부 메서드)
   */
  async _processBackgroundPdf(reportId, authToken, baseUrl, userData, userId) {
    try {
      logger.info('Background PDF generation started:', { reportId });

      // PDF 생성
      const pdfBuffer = await this.generateReportPdf(reportId, authToken, baseUrl, userData);

      // 파일로 저장
      const pdfUrl = await this.savePdfToFile(reportId, pdfBuffer);

      // DB 업데이트
      await prisma.aiReport.update({
        where: { id: reportId },
        data: {
          pdfStatus: 'completed',
          pdfUrl: pdfUrl,
          pdfGeneratedAt: new Date()
        }
      });

      // 알림 발송
      if (userId) {
        await notificationService.createNotification({
          userId,
          type: 'system',
          title: 'PDF 다운로드 준비 완료',
          message: 'AI 리포트 PDF가 준비되었습니다. 다운로드 버튼을 눌러 다운로드하세요.',
          linkUrl: '/my-admission/ai-report-history'
        });
      }

      logger.info('Background PDF generation completed:', { reportId, pdfUrl });
    } catch (err) {
      logger.error('Background PDF generation failed:', { reportId, message: err.message, stack: err.stack });

      // 실패 상태 업데이트
      await prisma.aiReport.update({
        where: { id: reportId },
        data: { pdfStatus: 'failed' }
      });

      // 실패 알림
      if (userId) {
        await notificationService.createNotification({
          userId,
          type: 'system',
          title: 'PDF 생성 실패',
          message: 'AI 리포트 PDF 생성에 실패했습니다. 다시 시도해주세요.',
          linkUrl: '/my-admission/ai-report-history'
        });
      }
    }
  }

  /**
   * 저장된 PDF 파일 읽기
   * @param {string} pdfUrl - PDF 파일 경로
   * @returns {Buffer} PDF 버퍼
   */
  async readPdfFile(pdfUrl) {
    const filePath = path.join(__dirname, '../..', pdfUrl);

    if (!fs.existsSync(filePath)) {
      throw new Error('PDF file not found');
    }

    return fs.readFileSync(filePath);
  }
}

module.exports = new PdfService();
