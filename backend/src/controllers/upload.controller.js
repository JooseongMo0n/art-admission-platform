const { DeleteObjectCommand } = require('@aws-sdk/client-s3');
const { s3Client, getCdnUrl } = require('../config/s3.config');

/**
 * 업로드 컨트롤러
 */
const uploadController = {
    /**
     * 프로필 이미지 업로드
     * POST /api/v1/uploads/profile
     */
    async uploadProfile(req, res) {
        try {
            if (!req.file) {
                return res.status(400).json({
                    success: false,
                    message: '파일이 업로드되지 않았습니다.',
                });
            }

            res.json({
                success: true,
                data: {
                    url: getCdnUrl(req.file.key),
                    key: req.file.key,
                },
                message: '프로필 이미지가 업로드되었습니다.',
            });
        } catch (error) {
            console.error('uploadProfile error:', error);
            res.status(500).json({
                success: false,
                message: '서버 오류가 발생했습니다.',
            });
        }
    },

    /**
     * 일반 이미지 업로드 (단일)
     * POST /api/v1/uploads/image
     */
    async uploadImage(req, res) {
        try {
            console.log('uploadImage called, req.file:', req.file);
            console.log('uploadImage req.body:', req.body);

            if (!req.file) {
                console.error('No file in request');
                return res.status(400).json({
                    success: false,
                    message: '파일이 업로드되지 않았습니다.',
                });
            }

            console.log('File uploaded successfully:', req.file.key);
            res.json({
                success: true,
                data: {
                    url: getCdnUrl(req.file.key),
                    key: req.file.key,
                },
                message: '이미지가 업로드되었습니다.',
            });
        } catch (error) {
            console.error('uploadImage error:', error);
            res.status(500).json({
                success: false,
                message: '서버 오류가 발생했습니다.',
            });
        }
    },

    /**
     * 다중 이미지 업로드
     * POST /api/v1/uploads/images
     */
    async uploadImages(req, res) {
        try {
            if (!req.files || req.files.length === 0) {
                return res.status(400).json({
                    success: false,
                    message: '파일이 업로드되지 않았습니다.',
                });
            }

            const uploadedFiles = req.files.map((file) => ({
                url: getCdnUrl(file.key),
                key: file.key,
            }));

            res.json({
                success: true,
                data: uploadedFiles,
                message: `${uploadedFiles.length}개의 이미지가 업로드되었습니다.`,
            });
        } catch (error) {
            console.error('uploadImages error:', error);
            res.status(500).json({
                success: false,
                message: '서버 오류가 발생했습니다.',
            });
        }
    },

    /**
     * 단일 파일 업로드 (PDF, Word, HWP 등)
     * POST /api/v1/uploads/file
     */
    async uploadFile(req, res) {
        try {
            console.log('uploadFile called, req.file:', req.file);
            console.log('uploadFile req.body:', req.body);

            if (!req.file) {
                console.error('No file in request');
                return res.status(400).json({
                    success: false,
                    message: '파일이 업로드되지 않았습니다.',
                });
            }

            console.log('File uploaded successfully:', req.file.key);
            res.json({
                success: true,
                data: {
                    url: getCdnUrl(req.file.key),
                    key: req.file.key,
                    filename: req.file.originalname,
                },
                message: '파일이 업로드되었습니다.',
            });
        } catch (error) {
            console.error('uploadFile error:', error);
            res.status(500).json({
                success: false,
                message: '서버 오류가 발생했습니다.',
            });
        }
    },

    /**
     * 이미지 삭제
     * DELETE /api/v1/uploads
     */
    async deleteImage(req, res) {
        try {
            const { key } = req.body;

            if (!key) {
                return res.status(400).json({
                    success: false,
                    message: '삭제할 파일 키가 필요합니다.',
                });
            }

            await s3Client.send(
                new DeleteObjectCommand({
                    Bucket: process.env.AWS_S3_BUCKET,
                    Key: key,
                })
            );

            res.json({
                success: true,
                message: '이미지가 삭제되었습니다.',
            });
        } catch (error) {
            console.error('deleteImage error:', error);
            res.status(500).json({
                success: false,
                message: '서버 오류가 발생했습니다.',
            });
        }
    },
};

module.exports = uploadController;
