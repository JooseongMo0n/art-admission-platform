const express = require('express');
const router = express.Router();
const uploadController = require('../controllers/upload.controller');
const { authMiddleware } = require('../middleware/auth.middleware');
const { profileUpload, imageUpload, communityUpload } = require('../config/s3.config');

// multer 에러 핸들링 미들웨어
const handleMulterError = (err, req, res, next) => {
    if (err) {
        console.error('Multer error:', err);
        if (err.code === 'LIMIT_FILE_SIZE') {
            return res.status(400).json({
                success: false,
                message: '파일 크기가 너무 큽니다.',
            });
        }
        if (err.code === 'LIMIT_FILE_COUNT') {
            return res.status(400).json({
                success: false,
                message: '파일 개수가 너무 많습니다.',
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
 * @route   POST /api/v1/uploads/profile
 * @desc    프로필 이미지 업로드
 * @access  Private
 */
router.post(
    '/profile',
    authMiddleware,
    profileUpload.single('file'),
    handleMulterError,
    uploadController.uploadProfile
);

/**
 * @route   POST /api/v1/uploads/image
 * @desc    단일 이미지 업로드
 * @access  Private
 */
router.post(
    '/image',
    authMiddleware,
    imageUpload.single('file'),
    handleMulterError,
    uploadController.uploadImage
);

/**
 * @route   POST /api/v1/uploads/images
 * @desc    다중 이미지 업로드 (최대 5개)
 * @access  Private
 */
router.post(
    '/images',
    authMiddleware,
    imageUpload.array('files', 5),
    handleMulterError,
    uploadController.uploadImages
);

/**
 * @route   POST /api/v1/uploads/file
 * @desc    단일 파일 업로드 (PDF, Word, HWP 등)
 * @access  Private
 */
router.post(
    '/file',
    authMiddleware,
    communityUpload.single('file'),
    handleMulterError,
    uploadController.uploadFile
);

/**
 * @route   DELETE /api/v1/uploads
 * @desc    이미지 삭제
 * @access  Private
 */
router.delete('/', authMiddleware, uploadController.deleteImage);

module.exports = router;
