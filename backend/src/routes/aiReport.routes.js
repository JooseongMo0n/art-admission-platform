/**
 * AI 리포트 라우트
 */
const express = require('express');
const router = express.Router();
const aiReportController = require('../controllers/aiReport.controller');
const { authenticate } = require('../middleware/auth.middleware');

// 모든 라우트에 인증 필요
router.use(authenticate);

// 리포트 생성
router.post('/', aiReportController.createReport.bind(aiReportController));

// 리포트 목록 조회
router.get('/', aiReportController.getReports.bind(aiReportController));

// 수정 가능 여부 조회 (유료 리포트 수정 1회 제한)
router.get('/modify-status', aiReportController.getModifyStatus.bind(aiReportController));

// 수정 횟수 사용 (생활기록부/성적 수정 시 호출)
router.post('/use-modify', aiReportController.useModifyCount.bind(aiReportController));

// 목표대학별 리포트 상태 조회
router.get('/status-by-target', aiReportController.getStatusByTarget.bind(aiReportController));

// 리포트 상세 조회
router.get('/:id', aiReportController.getReportById.bind(aiReportController));

// 즐겨찾기 토글
router.put('/:id/pin', aiReportController.togglePin.bind(aiReportController));

// PDF 다운로드 (백그라운드 생성)
router.get('/:id/pdf', aiReportController.generatePdf.bind(aiReportController));

// PDF 생성 상태 조회
router.get('/:id/pdf-status', aiReportController.getPdfStatus.bind(aiReportController));

// 모의지원자 비교 데이터
router.get('/:id/comparison', aiReportController.getComparison.bind(aiReportController));

// 리포트 전체 데이터 조회 (Part1-Part5용 통합 API)
router.get('/:id/full-data', aiReportController.getFullReportData.bind(aiReportController));

// AI 챗봇
router.post('/:id/chat', aiReportController.askChatbot.bind(aiReportController));
router.get('/:id/chat', aiReportController.getChatHistory.bind(aiReportController));

// 리포트 삭제
router.delete('/:id', aiReportController.deleteReport.bind(aiReportController));

module.exports = router;
