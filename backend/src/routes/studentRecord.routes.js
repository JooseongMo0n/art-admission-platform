/**
 * 생기부 관련 라우트
 */

const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const studentRecordController = require('../controllers/studentRecord.controller');
const { authMiddleware } = require('../middleware/auth.middleware');

// 임시 업로드 디렉토리 생성
const uploadDir = path.join(__dirname, '../../uploads/temp');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

// PDF 업로드 설정
const pdfUpload = multer({
  storage: multer.diskStorage({
    destination: (req, file, cb) => {
      cb(null, uploadDir);
    },
    filename: (req, file, cb) => {
      const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
      cb(null, `student-record-${uniqueSuffix}.pdf`);
    },
  }),
  fileFilter: (req, file, cb) => {
    // PDF 파일만 허용
    if (file.mimetype === 'application/pdf') {
      cb(null, true);
    } else {
      cb(new Error('PDF 파일만 업로드 가능합니다.'), false);
    }
  },
  limits: {
    fileSize: 20 * 1024 * 1024, // 20MB
  },
});

// multer 에러 핸들링 미들웨어
const handleMulterError = (err, req, res, next) => {
  if (err) {
    if (err.code === 'LIMIT_FILE_SIZE') {
      return res.status(400).json({
        success: false,
        message: '파일 크기가 너무 큽니다. (최대 20MB)',
      });
    }
    return res.status(400).json({
      success: false,
      message: err.message || '파일 업로드에 실패했습니다.',
    });
  }
  next();
};

/**
 * @route   POST /api/v1/student-record/upload
 * @desc    생기부 PDF 업로드 및 데이터 추출
 * @access  Private
 */
router.post(
  '/upload',
  authMiddleware,
  pdfUpload.single('file'),
  handleMulterError,
  studentRecordController.uploadAndExtract
);

module.exports = router;
